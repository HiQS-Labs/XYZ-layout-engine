// Node 22 fail-closed CLI adapter for Gemini Nano Banana 3 (gemini-nano-banana-3).
// Subcommands: plan | run | reconcile | selftest
//
// Budget honesty: --cap-usd enforces a local pre-call planning reserve and
// post-call reconciliation ledger. Because the Interactions API does not accept
// max_output_tokens for image generation, thinking tokens and returned layer
// counts are NOT provider-capped; actual usage is recorded after every call and
// blocks subsequent dispatches if the cap is reached or exceeded.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';

import {
  NANO_BANANA_MODEL,
  API_REVISION,
  validateJob,
  buildInteractionRequest,
  parseInteractionResponse,
  encodeBase64Bytes
} from '../core/nano-banana.mjs';
import {
  estimateJobMicroUsd,
  actualUsageMicroUsd,
  usdToMicroUsd,
  formatMicroUsd,
  evaluateUsdLedger
} from '../core/spend-usd.mjs';
import {
  inspectPngHeader,
  decodeMaskPng,
  crc32,
  PNG_SIG
} from '../core/png.mjs';
import {
  redactSecrets,
  scrubObj,
  stripInlineData
} from '../core/redact.mjs';
import { sha256Sync } from '../core/json.mjs';
import { acquireLock } from './lock.mjs';
import { ingestPngBytes, atomicWriteBytes } from './png-ingest.mjs';
import { readBounded } from '../../request.mjs';

const MAX_INPUT_IMAGE_BYTES = 64 * 1024 * 1024;
const CLEAN_PREBILLING_HTTP = new Set([400, 401, 402, 403, 404]);

function scrubProjection(value, literalSecrets = []) {
  return scrubObj(stripInlineData(value, { sha256Fn: sha256Sync }), { literalSecrets });
}

function assertSafeJobId(id, literalSecrets = []) {
  if (redactSecrets(id, { literalSecrets }) !== id) {
    throw new Error('Refusing job id containing a secret-like token or configured API key');
  }
}

function summarizeHttpErrorBody(rawText, literalSecrets = []) {
  const rawBytes = new TextEncoder().encode(rawText);
  try {
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed === 'object') {
      const scrubbed = scrubProjection(parsed, literalSecrets);
      const serialized = JSON.stringify(scrubbed);
      const diagnostic = serialized.length > 1000 ? `${serialized.slice(0, 1000)}…` : serialized;
      return { parsed: true, body: scrubbed, diagnostic };
    }
  } catch {
    // Non-JSON non-2xx body: withhold raw text to avoid persisting credentials or inline payloads.
  }
  const withheld = {
    withheld: true,
    reason: 'unparseable_non_2xx_body',
    byteLength: rawBytes.length,
    sha256: sha256Sync(rawBytes)
  };
  return {
    parsed: false,
    body: withheld,
    diagnostic: `withheld unparseable body (bytes=${withheld.byteLength}, sha256=${withheld.sha256})`
  };
}

function resolveCanonicalLedgerPath(ledgerPath) {
  if (typeof ledgerPath !== 'string' || ledgerPath.trim().length === 0) {
    throw new Error('ledgerPath must be a non-empty path');
  }
  const abs = path.resolve(ledgerPath);
  let st = null;
  try {
    st = fs.lstatSync(abs);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  if (st) {
    if (st.isSymbolicLink()) {
      throw new Error(`Refusing symlink ledger path: ${ledgerPath}`);
    }
    if (!st.isFile()) {
      throw new Error(`Ledger path is not a regular file: ${ledgerPath}`);
    }
  }

  let cursor = path.dirname(abs);
  const missingParts = [];
  let canonicalParent = cursor;
  while (true) {
    try {
      const realCursor = fs.realpathSync(cursor);
      canonicalParent = missingParts.length > 0
        ? path.join(realCursor, ...missingParts.reverse())
        : realCursor;
      break;
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
      const next = path.dirname(cursor);
      if (next === cursor) {
        canonicalParent = path.dirname(abs);
        break;
      }
      missingParts.push(path.basename(cursor));
      cursor = next;
    }
  }

  const canonicalLedger = path.join(canonicalParent, path.basename(abs));
  const lockPath = `${canonicalLedger}.lock`;
  try {
    const lockSt = fs.lstatSync(lockPath);
    if (lockSt.isSymbolicLink()) {
      throw new Error(`Refusing symlink ledger lock path: ${lockPath}`);
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  return { canonicalLedger, lockPath };
}

function ledgerLockPath(ledgerPath) {
  return resolveCanonicalLedgerPath(ledgerPath).lockPath;
}

function describeExistingLock(lockPath) {
  try {
    const raw = fs.readFileSync(lockPath, 'utf8');
    const doc = JSON.parse(raw);
    return `parentPid=${doc.parentPid ?? 'unknown'} inFlightAttempts=${JSON.stringify(doc.inFlightAttempts ?? [])} timestamp=${doc.timestamp ?? 'unknown'}`;
  } catch {
    return 'unreadable lock payload';
  }
}

function lockRefusalMessage(lockPath, op) {
  return (
    `Refusing ${op}: ledger lock already held at ${lockPath} (${describeExistingLock(lockPath)}). ` +
    `Lock is never auto-broken or renamed by CLI. ` +
    `Quiescent recovery: confirm no nano-banana process is running, inspect the ledger, ` +
    `manually archive/remove the stale lock file while quiescent, then run 'reconcile'.`
  );
}

function readLedgerRows(ledgerPath) {
  const { canonicalLedger } = resolveCanonicalLedgerPath(ledgerPath);
  if (!fs.existsSync(canonicalLedger)) return [];
  const raw = fs.readFileSync(canonicalLedger, 'utf8');
  const rows = [];
  const lines = raw.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      rows.push(JSON.parse(line));
    } catch (err) {
      throw new Error(`Corrupt JSONL ledger at line ${i + 1}: ${err.message}`);
    }
  }
  return rows;
}

function appendLedgerRow(ledgerPath, row, literalSecrets = []) {
  const { canonicalLedger } = resolveCanonicalLedgerPath(ledgerPath);
  fs.mkdirSync(path.dirname(canonicalLedger), { recursive: true });
  const safeRow = scrubProjection(row, literalSecrets);
  const fd = fs.openSync(canonicalLedger, 'a', 0o600);
  try {
    fs.writeSync(fd, `${JSON.stringify(safeRow)}\n`);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  return safeRow;
}

async function detectImageMimeAndDims(filePath) {
  const bytes = await readBounded(filePath, MAX_INPUT_IMAGE_BYTES, 'inputImage');
  if (bytes.length >= 8 && PNG_SIG.every((b, idx) => bytes[idx] === b)) {
    const hdr = inspectPngHeader(bytes);
    return { mimeType: 'image/png', width: hdr.width, height: hdr.height, bytes };
  }
  // Minimal JPEG SOF0/SOF2 dimension reader for upscale/base inputs
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let off = 2;
    while (off + 9 < bytes.length) {
      if (bytes[off] !== 0xff) break;
      const marker = bytes[off + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const segLen = bytes.readUInt16BE(off + 2);
      if (segLen < 2 || off + 2 + segLen > bytes.length) break;
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        const height = bytes.readUInt16BE(off + 5);
        const width = bytes.readUInt16BE(off + 7);
        return { mimeType: 'image/jpeg', width, height, bytes };
      }
      off += 2 + segLen;
    }
    throw new Error(`Unable to parse JPEG dimensions for ${filePath}`);
  }
  throw new Error(`Unsupported input image format (expected PNG or JPEG): ${filePath}`);
}

async function loadJobInputs(job, baseDir) {
  const resolveAsset = p => path.isAbsolute(p) ? p : path.resolve(baseDir, p);
  const mode = job.mode || 'generate';
  const encodedInputs = [];
  let inputMeta = null;

  if (mode === 'generate' || mode === 'layers') {
    if (Array.isArray(job.references)) {
      for (const refPath of job.references) {
        const info = await detectImageMimeAndDims(resolveAsset(refPath));
        encodedInputs.push({
          role: 'reference',
          mimeType: info.mimeType,
          base64: encodeBase64Bytes(info.bytes)
        });
      }
    }
  } else if (mode === 'mask_edit') {
    const baseInfo = await detectImageMimeAndDims(resolveAsset(job.base_image));
    const maskPath = resolveAsset(job.mask_image);
    const maskBytes = await readBounded(maskPath, MAX_INPUT_IMAGE_BYTES, 'mask_image');
    const maskDecoded = await decodeMaskPng(maskBytes);
    inputMeta = {
      base: { width: baseInfo.width, height: baseInfo.height },
      mask: maskDecoded
    };
    encodedInputs.push(
      { role: 'base_image', mimeType: baseInfo.mimeType, base64: encodeBase64Bytes(baseInfo.bytes) },
      { role: 'mask', mimeType: 'image/png', base64: encodeBase64Bytes(maskBytes) }
    );
  } else if (mode === 'upscale') {
    const metas = [];
    for (const imgPath of job.images || []) {
      const info = await detectImageMimeAndDims(resolveAsset(imgPath));
      metas.push({ width: info.width, height: info.height });
      encodedInputs.push({
        role: 'upscale_input',
        mimeType: info.mimeType,
        base64: encodeBase64Bytes(info.bytes)
      });
    }
    inputMeta = { images: metas };
  }

  return { inputMeta, encodedInputs };
}

function assertNoBatchOutputCollisions(validJobs) {
  const seenIds = new Set();
  const multiPrefixes = [];
  const singleJobs = [];

  for (const job of validJobs) {
    if (seenIds.has(job.id)) {
      throw new Error(`Duplicate job id "${job.id}" in batch would overwrite outputs and provenance`);
    }
    seenIds.add(job.id);
    const isMulti = job.mode === 'layers' || (job.mode === 'upscale' && job.images.length > 1);
    if (isMulti) {
      multiPrefixes.push(job);
    } else {
      singleJobs.push(job);
    }
  }

  for (const single of singleJobs) {
    for (const multi of multiPrefixes) {
      const prefix = `${multi.id}-layer-`;
      if (single.id.startsWith(prefix) && /^\d+$/.test(single.id.slice(prefix.length))) {
        throw new Error(
          `Output filename collision in batch: single-output job "${single.id}" overlaps multi-output job "${multi.id}" (${multi.id}-layer-*)`
        );
      }
    }
  }
}

function safeWriteReceipt(receiptPath, bytes) {
  try {
    atomicWriteBytes(receiptPath, bytes);
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err };
  }
}

export async function planJobs(jobs, { baseDir = process.cwd() } = {}) {
  if (!Array.isArray(jobs) || jobs.length === 0) {
    throw new Error('jobs must be a non-empty array');
  }
  const planned = [];
  const validJobs = [];
  let totalReserveMicroUsd = 0;
  const planEnvKey = process.env.GEMINI_API_KEY || '';
  const planSecrets = planEnvKey ? [planEnvKey] : [];

  for (const rawJob of jobs) {
    const preValid = validateJob(rawJob);
    assertSafeJobId(preValid.id, planSecrets);
    const { inputMeta, encodedInputs } = await loadJobInputs(preValid, baseDir);
    const valid = validateJob(preValid, { inputMeta });
    validJobs.push(valid);
    const req = buildInteractionRequest(valid, { encodedInputs });
    const estimate = estimateJobMicroUsd(valid);
    totalReserveMicroUsd += estimate.reserveMicroUsd;
    planned.push({
      job: valid,
      estimate,
      requestPreview: {
        endpoint: req.endpoint,
        method: req.method,
        headers: req.headers,
        timeoutMs: req.timeoutMs,
        body: stripInlineData(req.body, { sha256Fn: sha256Sync })
      }
    });
  }
  assertNoBatchOutputCollisions(validJobs);

  const envKey = process.env.GEMINI_API_KEY || '';
  return scrubProjection({
    model: NANO_BANANA_MODEL,
    apiRevision: API_REVISION,
    totalReserveMicroUsd,
    totalReserveUsd: formatMicroUsd(totalReserveMicroUsd),
    isHardProviderCap: false,
    budgetNote: 'Local planning estimate only; Interactions API does not support max_output_tokens.',
    jobs: planned
  }, envKey ? [envKey] : []);
}

export async function runJobs({
  jobs,
  outDir,
  ledgerPath,
  capUsd,
  live = false,
  apiKey = process.env.GEMINI_API_KEY || '',
  baseDir = process.cwd(),
  fetchFn = globalThis.fetch,
  emptyBelow = 16
}) {
  if (!live) {
    throw new Error('Refusing live dispatch without explicit --live flag (zero network calls made)');
  }
  if (!ledgerPath) {
    throw new Error('Refusing live dispatch without --ledger <path>');
  }
  if (!outDir) {
    throw new Error('Refusing live dispatch without --out-dir <dir>');
  }
  if (typeof apiKey !== 'string' || apiKey.trim().length === 0) {
    throw new Error('Refusing live dispatch: GEMINI_API_KEY is missing or empty');
  }
  const capMicroUsd = usdToMicroUsd(capUsd);

  if (!Array.isArray(jobs) || jobs.length === 0) {
    throw new Error('jobs must be a non-empty array');
  }

  // Validate ALL jobs structurally before reading inputs, taking lock, or spending anything.
  const prepared = [];
  for (const rawJob of jobs) {
    const preValid = validateJob(rawJob);
    assertSafeJobId(preValid.id, [apiKey]);
    const { inputMeta, encodedInputs } = await loadJobInputs(preValid, baseDir);
    const valid = validateJob(preValid, { inputMeta });
    const req = buildInteractionRequest(valid, { encodedInputs });
    const estimate = estimateJobMicroUsd(valid);
    prepared.push({ valid, req, estimate, encodedInputs });
  }
  assertNoBatchOutputCollisions(prepared.map(p => p.valid));

  // Pre-validate output and receipts directories BEFORE locking or dispatching any paid call.
  const receiptsDir = path.join(outDir, 'receipts');
  fs.mkdirSync(receiptsDir, { recursive: true });
  if (!fs.statSync(outDir).isDirectory() || !fs.statSync(receiptsDir).isDirectory()) {
    throw new Error(`outDir and receipts path must be directories: ${outDir}`);
  }

  const { canonicalLedger, lockPath } = resolveCanonicalLedgerPath(ledgerPath);
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const lock = acquireLock(lockPath);
  if (!lock) {
    throw new Error(lockRefusalMessage(lockPath, 'run'));
  }

  const literalSecrets = [apiKey];
  const results = [];

  try {
    for (const item of prepared) {
      const { valid, req, estimate, encodedInputs } = item;
      const rows = readLedgerRows(canonicalLedger);
      const gate = evaluateUsdLedger(rows, capMicroUsd, estimate.reserveMicroUsd);
      if (!gate.allowed) {
        if (gate.reason === 'unresolved_reserve') {
          throw new Error(
            `Refusing dispatch for "${valid.id}": unresolved ledger reserve(s) ${JSON.stringify(gate.unresolvedAttemptIds)} — run 'reconcile' first`
          );
        }
        throw new Error(
          `Refusing dispatch for "${valid.id}": projected spend ${formatMicroUsd(gate.projectedMicroUsd)} exceeds cap ${formatMicroUsd(capMicroUsd)} (committed=${formatMicroUsd(gate.committedMicroUsd)}, reserve=${formatMicroUsd(estimate.reserveMicroUsd)})`
        );
      }

      const attemptId = `${valid.id}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      lock.registerAttempt(attemptId);
      appendLedgerRow(canonicalLedger, {
        event: 'reserve',
        attempt_id: attemptId,
        job_id: valid.id,
        mode: valid.mode,
        model: NANO_BANANA_MODEL,
        image_size: valid.image_size,
        reserve_micro_usd: estimate.reserveMicroUsd,
        is_hard_provider_cap: false,
        at: new Date().toISOString()
      }, literalSecrets);

      let response;
      try {
        response = await fetchFn(req.endpoint, {
          method: req.method,
          headers: { ...req.headers, 'x-goog-api-key': apiKey },
          body: JSON.stringify(req.body),
          signal: AbortSignal.timeout(req.timeoutMs)
        });
      } catch (err) {
        // Ambiguous timeout / network failure: NEVER auto-retry; leave reserve unresolved.
        const safeMsg = redactSecrets(String(err?.message || err), { literalSecrets });
        throw new Error(
          `Ambiguous network/timeout failure for attempt ${attemptId} (${safeMsg}). ` +
          `Reserve remains unresolved in ${ledgerPath}; verify billing and run 'reconcile --ledger ${ledgerPath} --attempt ${attemptId} --note "..."' before retrying.`
        );
      }

      const rawText = await response.text();
      const receiptPath = path.join(receiptsDir, `${attemptId}.json`);

      if (!response.ok) {
        const errSummary = summarizeHttpErrorBody(rawText, literalSecrets);
        safeWriteReceipt(
          receiptPath,
          new TextEncoder().encode(JSON.stringify(scrubProjection({
            attempt_id: attemptId,
            job_id: valid.id,
            status: response.status,
            error_body: errSummary.body,
            error_diagnostic: errSummary.diagnostic
          }, literalSecrets), null, 2))
        );
        if (CLEAN_PREBILLING_HTTP.has(response.status)) {
          appendLedgerRow(canonicalLedger, {
            event: 'result',
            attempt_id: attemptId,
            job_id: valid.id,
            status: `http_${response.status}`,
            actual_micro_usd: 0,
            estimated: false,
            at: new Date().toISOString()
          }, literalSecrets);
          throw new Error(redactSecrets(`Gemini API rejected "${valid.id}" with HTTP ${response.status}: ${errSummary.diagnostic}`, { literalSecrets }));
        }
        // 5xx / 429 or other ambiguous HTTP failure: leave reserve unresolved fail-closed.
        throw new Error(redactSecrets(
          `Ambiguous HTTP ${response.status} for attempt ${attemptId}: ${errSummary.diagnostic}. ` +
          `Reserve remains unresolved in ${canonicalLedger}; run 'reconcile' after verifying status.`,
          { literalSecrets }
        ));
      }

      let parsedDoc;
      try {
        parsedDoc = JSON.parse(rawText);
      } catch (err) {
        // Unparseable 200 OK is ambiguous — leave reserve unresolved and withhold raw body.
        const safeHash = sha256Sync(new TextEncoder().encode(rawText));
        safeWriteReceipt(
          receiptPath,
          new TextEncoder().encode(JSON.stringify({
            attempt_id: attemptId,
            job_id: valid.id,
            status: 'unparseable_200',
            bytes: rawText.length,
            sha256: safeHash
          }, null, 2))
        );
        throw new Error(`Unparseable HTTP 200 response for attempt ${attemptId} (${err.message}); reserve left unresolved.`);
      }

      const redactedReceipt = scrubObj(
        stripInlineData(parsedDoc, { sha256Fn: sha256Sync }),
        { literalSecrets }
      );
      const receiptWrite = safeWriteReceipt(
        receiptPath,
        new TextEncoder().encode(JSON.stringify(scrubProjection({
          attempt_id: attemptId,
          job_id: valid.id,
          http_status: response.status,
          response: redactedReceipt
        }, literalSecrets), null, 2))
      );

      let parsed;
      let usageCalc;
      try {
        parsed = parseInteractionResponse(parsedDoc, {
          mode: valid.mode,
          expectedMimeType: valid.mime_type,
          expectedImageCount: valid.mode === 'upscale' ? valid.images.length : undefined
        });
      } catch (err) {
        const safeDoc = parsedDoc && typeof parsedDoc === 'object' && !Array.isArray(parsedDoc) ? parsedDoc : null;
        usageCalc = actualUsageMicroUsd(safeDoc?.usage, {
          reserveMicroUsd: estimate.reserveMicroUsd,
          fallbackImageSize: valid.image_size,
          imageCount: Math.max(1, Number.isInteger(err?.validImageCount) ? err.validImageCount : 0),
          inputImageCount: encodedInputs.length,
          promptChars: valid.prompt ? valid.prompt.length : 0
        });
        appendLedgerRow(canonicalLedger, {
          event: 'result',
          attempt_id: attemptId,
          job_id: valid.id,
          interaction_id: typeof safeDoc?.id === 'string' ? safeDoc.id : null,
          status: 'parse_error',
          actual_micro_usd: usageCalc.actualMicroUsd,
          estimated: usageCalc.estimated,
          at: new Date().toISOString()
        }, literalSecrets);
        throw new Error(redactSecrets(String(err?.message || err), { literalSecrets }));
      }

      usageCalc = actualUsageMicroUsd(parsed.usage, {
        reserveMicroUsd: estimate.reserveMicroUsd,
        fallbackImageSize: valid.image_size,
        imageCount: parsed.images.length,
        inputImageCount: encodedInputs.length,
        promptChars: valid.prompt ? valid.prompt.length : 0
      });

      const stagedOutputs = [];
      const savedOutputs = [];
      let postProcessError = null;
      let expectedLayerDims = null;

      try {
        // Stage and validate EVERY image in memory before publishing any file to outDir.
        for (let i = 0; i < parsed.images.length; i++) {
          const img = parsed.images[i];
          const ext = img.mimeType === 'image/png' ? 'png' : 'jpg';
          const outName = parsed.images.length === 1
            ? `${valid.id}.${ext}`
            : `${valid.id}-layer-${i}.${ext}`;
          const outPath = path.join(outDir, outName);

          if (img.mimeType === 'image/png') {
            const ingested = await ingestPngBytes(img.bytes, {
              emptyBelow,
              requireAlpha: valid.background === 'transparent',
              requireRendererCompatible: Boolean(valid.require_renderer_compatible)
            });
            if (valid.mode === 'layers') {
              if (!expectedLayerDims) {
                expectedLayerDims = { width: ingested.width, height: ingested.height };
              } else if (
                ingested.width !== expectedLayerDims.width ||
                ingested.height !== expectedLayerDims.height
              ) {
                throw new Error(
                  `layers dimension mismatch: layer ${i} is ${ingested.width}x${ingested.height}, expected ${expectedLayerDims.width}x${expectedLayerDims.height}`
                );
              }
            }
            stagedOutputs.push({
              outPath,
              bytes: ingested.bytes,
              meta: {
                file: outName,
                mimeType: img.mimeType,
                width: ingested.width,
                height: ingested.height,
                byteLength: ingested.byteLength,
                strippedChunks: ingested.strippedChunks,
                rawSha256: ingested.rawSha256,
                normalizedSha256: ingested.normalizedSha256,
                rendererCompatible: ingested.rendererCompatible,
                rendererIncompatibilityReason: ingested.rendererIncompatibilityReason,
                alphaStats: ingested.alphaStats
              }
            });
          } else {
            stagedOutputs.push({
              outPath,
              bytes: img.bytes,
              meta: {
                file: outName,
                mimeType: img.mimeType,
                byteLength: img.bytes.byteLength,
                rawSha256: sha256Sync(img.bytes),
                rendererCompatible: false,
                rendererIncompatibilityReason: 'jpeg_not_supported_by_strict_png_renderer'
              }
            });
          }
        }
        if (!receiptWrite.ok) {
          throw new Error(`Receipt write failed after response: ${receiptWrite.error?.message || receiptWrite.error}`);
        }
        for (const item of stagedOutputs) {
          atomicWriteBytes(item.outPath, item.bytes);
          savedOutputs.push(item.meta);
        }
      } catch (err) {
        postProcessError = err;
      }

      // Always settle actual spend once HTTP 200 response was received.
      appendLedgerRow(canonicalLedger, {
        event: 'result',
        attempt_id: attemptId,
        job_id: valid.id,
        interaction_id: parsed.interactionId,
        status: postProcessError ? 'validation_failed' : 'completed',
        image_count: parsed.images.length,
        actual_micro_usd: usageCalc.actualMicroUsd,
        estimated: usageCalc.estimated,
        usage_source: usageCalc.source,
        at: new Date().toISOString()
      }, literalSecrets);

      if (postProcessError) {
        throw new Error(redactSecrets(String(postProcessError?.message || postProcessError), { literalSecrets }));
      }

      const provenance = scrubProjection({
        provider: 'google-gemini-interactions',
        model: NANO_BANANA_MODEL,
        apiRevision: API_REVISION,
        attemptId,
        interactionId: parsed.interactionId,
        job: valid,
        outputs: savedOutputs,
        warnings: parsed.warnings,
        actualMicroUsd: usageCalc.actualMicroUsd,
        actualUsd: formatMicroUsd(usageCalc.actualMicroUsd),
        usageEstimated: usageCalc.estimated,
        receipt: path.relative(outDir, receiptPath),
        recordedAt: new Date().toISOString()
      }, literalSecrets);
      atomicWriteBytes(
        path.join(outDir, `${valid.id}.provenance.json`),
        new TextEncoder().encode(JSON.stringify(provenance, null, 2))
      );
      results.push(provenance);
    }
  } finally {
    lock.release();
  }

  return results;
}

export function reconcileAttempt({
  ledgerPath,
  attemptId,
  note,
  actualUsd = undefined
}) {
  if (!ledgerPath) throw new Error('reconcile requires --ledger <path>');
  if (!attemptId) throw new Error('reconcile requires --attempt <attempt_id>');
  if (typeof note !== 'string' || note.trim().length === 0) {
    throw new Error('reconcile requires non-empty --note "<reason>"');
  }

  const { canonicalLedger, lockPath } = resolveCanonicalLedgerPath(ledgerPath);
  const lock = acquireLock(lockPath);
  if (!lock) {
    throw new Error(lockRefusalMessage(lockPath, 'reconcile'));
  }

  try {
    const rows = readLedgerRows(canonicalLedger);
    const reserveRow = rows.find(r => r.event === 'reserve' && r.attempt_id === attemptId);
    if (!reserveRow) {
      throw new Error(`No reserve row found in ${canonicalLedger} for attempt_id "${attemptId}"`);
    }
    const alreadySettled = rows.some(
      r => (r.event === 'result' || r.event === 'manual_reconcile') && r.attempt_id === attemptId
    );
    if (alreadySettled) {
      throw new Error(`Attempt "${attemptId}" is already settled in ${canonicalLedger}`);
    }

    let actualMicroUsd;
    if (actualUsd === undefined) {
      actualMicroUsd = reserveRow.reserve_micro_usd;
    } else if (
      actualUsd === 0 ||
      (typeof actualUsd === 'string' && actualUsd.trim() !== '' && Number(actualUsd.trim()) === 0 && !Object.is(Number(actualUsd.trim()), -0))
    ) {
      actualMicroUsd = 0;
    } else {
      actualMicroUsd = usdToMicroUsd(actualUsd, { rounding: 'ceil' });
    }

    const row = {
      event: 'manual_reconcile',
      attempt_id: attemptId,
      job_id: reserveRow.job_id || null,
      actual_micro_usd: actualMicroUsd,
      note: note.trim(),
      at: new Date().toISOString()
    };
    const envKey = process.env.GEMINI_API_KEY || '';
    return appendLedgerRow(canonicalLedger, row, envKey ? [envKey] : []);
  } finally {
    lock.release();
  }
}

// --- Synthetic PNG encoder helper for offline selftest (zero external deps) ---
function makeChunk(type, data) {
  const buf = Buffer.alloc(12 + data.length);
  buf.writeUInt32BE(data.length, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const crc = crc32(buf.subarray(4, 8 + data.length));
  buf.writeUInt32BE(crc, 8 + data.length);
  return buf;
}

function encodeTestPng({ width, height, colorType = 6, pixels, extraChunks = [], splitIdat = false }) {
  const bpp = colorType === 0 ? 1 : (colorType === 2 ? 3 : 4);
  const stride = width * bpp;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(pixels.subarray(y * stride, (y + 1) * stride)).copy(raw, y * (stride + 1) + 1);
  }
  const compressed = zlib.deflateSync(raw);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = colorType;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idatChunks = [];
  if (splitIdat && compressed.length > 4) {
    const mid = Math.floor(compressed.length / 2);
    idatChunks.push(makeChunk('IDAT', compressed.subarray(0, mid)));
    idatChunks.push(makeChunk('IDAT', compressed.subarray(mid)));
  } else {
    idatChunks.push(makeChunk('IDAT', compressed));
  }

  return Buffer.concat([
    Buffer.from(PNG_SIG),
    makeChunk('IHDR', ihdr),
    ...extraChunks.map(([t, d]) => makeChunk(t, d)),
    ...idatChunks,
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function makeSolidRgbaPng(width, height, [r, g, b, a], extraChunks = []) {
  const px = new Uint8Array(width * height * 4);
  for (let i = 0; i < px.length; i += 4) {
    px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = a;
  }
  return encodeTestPng({ width, height, colorType: 6, pixels: px, extraChunks });
}

function makeTransparentSubjectPng(width = 8, height = 8, extraChunks = []) {
  const px = new Uint8Array(width * height * 4);
  // Leave border alpha=0, add trace alpha=3 at (1,1), opaque subject at (3..5, 3..5)
  px[(1 * width + 1) * 4 + 3] = 3;
  for (let y = 3; y <= 5; y++) {
    for (let x = 3; x <= 5; x++) {
      const off = (y * width + x) * 4;
      px[off] = 200; px[off + 1] = 100; px[off + 2] = 50; px[off + 3] = 255;
    }
  }
  return encodeTestPng({ width, height, colorType: 6, pixels: px, extraChunks });
}

export async function runSelftest() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nano-banana-selftest-'));
  const fakeKey = 'AIza' + '-'.repeat(35);
  const altKey = 'AIzaSyTestKey0123456789abcdefghijklm';
  const passedControls = [];
  const mutationReceipts = [];

  try {
    // 1. All 4 modes request schema checks + nested generation_config.thinking_level
    const genReq = buildInteractionRequest({
      id: 'gen-1', mode: 'generate', prompt: 'isolated oak leaf',
      aspect_ratio: '4:1', image_size: '2K', background: 'transparent', thinking_level: 'high'
    });
    assert.equal(genReq.headers['Api-Revision'], API_REVISION);
    assert.equal(genReq.body.model, NANO_BANANA_MODEL);
    assert.equal(genReq.body.generation_config.thinking_level, 'high');
    assert.equal('thinking_level' in genReq.body, false, 'thinking_level must not be top-level');
    assert.equal(genReq.body.response_format.background, 'transparent');
    assert.equal(genReq.body.response_format.aspect_ratio, '4:1');
    passedControls.push('C1:generate-request-schema');

    const layerReq = buildInteractionRequest({
      id: 'lay-1', mode: 'layers', prompt: 'decompose botanical diagram into layers'
    });
    assert.equal(layerReq.body.generation_config.thinking_level, 'high');
    assert.equal('thinking_level' in layerReq.body, false);
    assert.equal(layerReq.body.response_format.mime_type, 'image/png');
    assert.equal('background' in layerReq.body.response_format, false);
    assert(layerReq.timeoutMs >= 300_000);
    passedControls.push('C2:layers-request-schema');

    // 2. Forbidden keys & invalid transparent+jpeg & invalid max_layers
    for (const badKey of ['max_output_tokens', 'temperature', 'top_p']) {
      assert.throws(
        () => validateJob({ id: 'bad-k', mode: 'generate', prompt: 'x', [badKey]: 1 }),
        /Forbidden parameter/
      );
      assert.throws(
        () => validateJob({ id: 'bad-nested', mode: 'generate', prompt: 'x', generation_config: { [badKey]: 1 } }),
        /Forbidden parameter/
      );
    }
    assert.throws(
      () => validateJob({ id: 'bad-jpeg', mode: 'generate', prompt: 'x', background: 'transparent', mime_type: 'image/jpeg' }),
      /cannot be combined/
    );
    assert.throws(
      () => validateJob({ id: 'bad-layers', mode: 'layers', prompt: 'x', max_layers: 1 }),
      /integer 2\.\.8/
    );
    const layerEst2 = estimateJobMicroUsd({ id: 'l2', mode: 'layers', prompt: 'split', max_layers: 2, image_size: '1K' });
    assert.equal(layerEst2.breakdown.expectedImages, 2);
    assert.equal(layerEst2.isHardProviderCap, false);
    passedControls.push('C3:forbidden-keys-transparent-jpeg-layers-bounds');

    // 3. Mask admission controls: all-white admitted; all-black, colored, transparent, tRNS, mismatch refused
    const basePng = makeSolidRgbaPng(512, 512, [120, 130, 140, 255]);
    const whiteMaskPng = makeSolidRgbaPng(512, 512, [255, 255, 255, 255]);
    const blackMaskPng = makeSolidRgbaPng(512, 512, [0, 0, 0, 255]);
    const coloredMaskPng = makeSolidRgbaPng(512, 512, [255, 0, 0, 255]);
    const alphaMaskPng = makeSolidRgbaPng(512, 512, [255, 255, 255, 200]);
    const grayTrnsMaskPng = encodeTestPng({
      width: 512,
      height: 512,
      colorType: 0,
      pixels: new Uint8Array(512 * 512).fill(255),
      extraChunks: [['tRNS', Buffer.from([0x00, 0x00])]]
    });
    const wrongSizeMaskPng = makeSolidRgbaPng(256, 256, [255, 255, 255, 255]);

    const basePath = path.join(tmpDir, 'base.png');
    const whiteMaskPath = path.join(tmpDir, 'mask-white.png');
    const blackMaskPath = path.join(tmpDir, 'mask-black.png');
    const coloredMaskPath = path.join(tmpDir, 'mask-colored.png');
    const alphaMaskPath = path.join(tmpDir, 'mask-alpha.png');
    const trnsMaskPath = path.join(tmpDir, 'mask-trns.png');
    const wrongMaskPath = path.join(tmpDir, 'mask-wrong.png');
    fs.writeFileSync(basePath, basePng);
    fs.writeFileSync(whiteMaskPath, whiteMaskPng);
    fs.writeFileSync(blackMaskPath, blackMaskPng);
    fs.writeFileSync(coloredMaskPath, coloredMaskPng);
    fs.writeFileSync(alphaMaskPath, alphaMaskPng);
    fs.writeFileSync(trnsMaskPath, grayTrnsMaskPng);
    fs.writeFileSync(wrongMaskPath, wrongSizeMaskPng);

    const whitePlan = await planJobs([{
      id: 'mask-ok', mode: 'mask_edit', prompt: 'add brass trim',
      base_image: basePath, mask_image: whiteMaskPath
    }]);
    assert.equal(whitePlan.jobs[0].requestPreview.body.input[0].annotations[0].reference_type, 'base_image');
    assert.equal(whitePlan.jobs[0].requestPreview.body.input[1].annotations[0].reference_type, 'mask');
    assert.equal(whitePlan.jobs[0].requestPreview.body.input[0].data.redacted, 'inline_image_base64');

    await assert.rejects(
      () => planJobs([{ id: 'mask-black', mode: 'mask_edit', prompt: 'x', base_image: basePath, mask_image: blackMaskPath }]),
      /all-black mask rejected/
    );
    await assert.rejects(
      () => planJobs([{ id: 'mask-color', mode: 'mask_edit', prompt: 'x', base_image: basePath, mask_image: coloredMaskPath }]),
      /non-grayscale/
    );
    await assert.rejects(
      () => planJobs([{ id: 'mask-alpha', mode: 'mask_edit', prompt: 'x', base_image: basePath, mask_image: alphaMaskPath }]),
      /non-opaque/
    );
    await assert.rejects(
      () => planJobs([{ id: 'mask-trns', mode: 'mask_edit', prompt: 'x', base_image: basePath, mask_image: trnsMaskPath }]),
      /tRNS transparency chunk rejected/
    );
    await assert.rejects(
      () => planJobs([{ id: 'mask-dim', mode: 'mask_edit', prompt: 'x', base_image: basePath, mask_image: wrongMaskPath }]),
      /must exactly match base_image/
    );
    passedControls.push('C4:mask-edit-unambiguous-predicate');

    // 4. Upscale controls: forbids prompt/aspect_ratio, 8K 2K-tier patch threshold (1024x1024 refused, 2048x2048 admitted)
    assert.throws(
      () => validateJob({ id: 'up-p', mode: 'upscale', images: ['a.png'], prompt: 'sharp', image_size: '2K' }),
      /forbids prompt/
    );
    assert.throws(
      () => validateJob({ id: 'up-ar', mode: 'upscale', images: ['a.png'], aspect_ratio: '1:1', image_size: '2K' }),
      /forbids aspect_ratio/
    );
    assert.throws(
      () => validateJob(
        { id: 'up-8k-small', mode: 'upscale', images: ['a.png'], image_size: '8K' },
        { inputMeta: { images: [{ width: 1024, height: 1024 }] } }
      ),
      /upscale to 8K requires 2K-tier input/
    );
    const up8kValid = validateJob(
      { id: 'up-8k-ok', mode: 'upscale', images: ['a.png'], image_size: '8K' },
      { inputMeta: { images: [{ width: 2048, height: 2048 }] } }
    );
    const upReq = buildInteractionRequest(up8kValid, {
      encodedInputs: [{ role: 'upscale_input', mimeType: 'image/png', base64: 'AAAA' }]
    });
    assert.equal(upReq.body.generation_config.image_config.task, 'upscale');
    assert.equal(upReq.timeoutMs, 300_000);
    passedControls.push('C5:upscale-schema-and-8k-patch-threshold');

    // 5. Offline fail-closed gates: missing --live, missing --cap-usd, missing API key -> 0 fetch calls
    let fetchCount = 0;
    const countingFetch = async () => { fetchCount++; throw new Error('should not be called'); };
    const ledgerA = path.join(tmpDir, 'ledger-a.jsonl');
    const outA = path.join(tmpDir, 'out-a');
    const simpleJob = { id: 'leaf', mode: 'generate', prompt: 'oak leaf', image_size: '1K', background: 'transparent' };

    await assert.rejects(
      () => runJobs({ jobs: [simpleJob], outDir: outA, ledgerPath: ledgerA, capUsd: 1, live: false, apiKey: fakeKey, fetchFn: countingFetch }),
      /--live/
    );
    await assert.rejects(
      () => runJobs({ jobs: [simpleJob], outDir: outA, ledgerPath: ledgerA, capUsd: 0, live: true, apiKey: fakeKey, fetchFn: countingFetch }),
      /finite positive/
    );
    await assert.rejects(
      () => runJobs({ jobs: [simpleJob], outDir: outA, ledgerPath: ledgerA, capUsd: 1, live: true, apiKey: '', fetchFn: countingFetch }),
      /GEMINI_API_KEY/
    );
    // Cap exceeded before dispatch -> 0 fetch calls
    await assert.rejects(
      () => runJobs({ jobs: [simpleJob], outDir: outA, ledgerPath: ledgerA, capUsd: 0.01, live: true, apiKey: fakeKey, fetchFn: countingFetch }),
      /exceeds cap/
    );
    assert.equal(fetchCount, 0, 'refused gates must make 0 fetch calls');
    passedControls.push('C6:fail-closed-live-cap-key-guards');

    // 6. Successful mock generate with ancillary sRGB chunk + trace alpha + missing usage fallback + redaction check
    const rawRespPng = makeTransparentSubjectPng(8, 8, [['sRGB', Buffer.from([0])]]);
    const rawRespB64 = rawRespPng.toString('base64');
    const ledgerOk = path.join(tmpDir, 'ledger-ok.jsonl');
    const outOk = path.join(tmpDir, 'out-ok');

    const okFetch = async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        id: 'inter-ok-1',
        status: 'completed',
        note: `leaked key ${fakeKey} and ${altKey}`,
        steps: [{
          type: 'model_output',
          content: [{ type: 'image', mime_type: 'image/png', data: rawRespB64 }]
        }]
        // Intentionally omit usage to verify reserve-floor fallback
      })
    });
    const okRes = await runJobs({
      jobs: [simpleJob], outDir: outOk, ledgerPath: ledgerOk, capUsd: 1.0, live: true, apiKey: fakeKey, fetchFn: okFetch
    });
    assert.equal(okRes.length, 1);
    assert.equal(okRes[0].outputs[0].rendererCompatible, true);
    assert.deepEqual(okRes[0].outputs[0].strippedChunks, ['sRGB']);
    assert.equal(okRes[0].outputs[0].alphaStats.traceCount, 1);
    assert.deepEqual(okRes[0].outputs[0].alphaStats.bbox, { x: 3, y: 3, width: 3, height: 3 });
    // Verify missing usage retained reserve floor
    const estLeaf = estimateJobMicroUsd(simpleJob).reserveMicroUsd;
    assert(okRes[0].actualMicroUsd >= estLeaf, 'missing usage must retain reserve floor');
    assert.equal(okRes[0].usageEstimated, true);
    // Verify zero key / base64 leakage in receipt & ledger
    const receiptText = fs.readFileSync(path.join(outOk, okRes[0].receipt), 'utf8');
    const ledgerText = fs.readFileSync(ledgerOk, 'utf8');
    assert(!receiptText.includes(fakeKey), 'hyphen Gemini key leaked in receipt');
    assert(!receiptText.includes(altKey), 'alphanumeric Gemini key leaked in receipt');
    assert(!receiptText.includes(rawRespB64), 'inline base64 leaked in receipt');
    assert(!ledgerText.includes(fakeKey), 'Gemini key leaked in ledger');

    // F1: echoed key in response id + plan prompt must be scrubbed in ledger, provenance, return, receipt, and planJobs
    const ledgerIdLeak = path.join(tmpDir, 'ledger-id-leak.jsonl');
    const outIdLeak = path.join(tmpDir, 'out-id-leak');
    const idLeakRes = await runJobs({
      jobs: [simpleJob],
      outDir: outIdLeak,
      ledgerPath: ledgerIdLeak,
      capUsd: 1.0,
      live: true,
      apiKey: fakeKey,
      fetchFn: async () => ({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          id: fakeKey,
          steps: [{ type: 'model_output', content: [{ type: 'image', mime_type: 'image/png', data: rawRespB64 }] }]
        })
      })
    });
    assert(!fs.readFileSync(ledgerIdLeak, 'utf8').includes(fakeKey), 'F1: response id key leaked to ledger');
    assert(!fs.readFileSync(path.join(outIdLeak, 'leaf.provenance.json'), 'utf8').includes(fakeKey), 'F1: response id key leaked to provenance');
    assert(!JSON.stringify(idLeakRes).includes(fakeKey), 'F1: response id key leaked to returned results');
    assert(!fs.readFileSync(path.join(outIdLeak, idLeakRes[0].receipt), 'utf8').includes(fakeKey), 'F1: response id key leaked to receipt');
    const planWithKey = await planJobs([{ id: 'plan-key', prompt: `draw ${fakeKey}` }]);
    assert(!JSON.stringify(planWithKey).includes(fakeKey), 'F1: Gemini key leaked in planJobs projection');
    // F1 identifier admission guard: refuse secret-bearing job.id before lock, ledger, output files, or fetch
    const outSecretId = path.join(tmpDir, 'out-secret-id');
    const ledgerSecretId = path.join(tmpDir, 'ledger-secret-id.jsonl');
    let secretIdFetchCalls = 0;
    await assert.rejects(
      () => runJobs({
        jobs: [{ id: fakeKey, prompt: 'leaf' }],
        outDir: outSecretId,
        ledgerPath: ledgerSecretId,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => { secretIdFetchCalls++; throw new Error('must not dispatch for secret-bearing job id'); }
      }),
      err => {
        assert.match(err.message, /Refusing job id containing/);
        assert(!err.message.includes(fakeKey), 'F1: secret-bearing job id leaked in refusal error');
        return true;
      }
    );
    assert.equal(secretIdFetchCalls, 0, 'F1: secret-bearing job id must not dispatch fetch');
    assert.equal(fs.existsSync(ledgerSecretId), false, 'F1: secret-bearing job id must not create ledger');
    assert.equal(fs.existsSync(outSecretId), false, 'F1: secret-bearing job id must not create output files');
    await assert.rejects(
      () => planJobs([{ id: fakeKey, prompt: 'leaf' }]),
      /Refusing job id containing/
    );

    // F2: HTTP 400 echoing inline image JSON and unparseable non-2xx body must withhold raw payloads
    const outHttp400 = path.join(tmpDir, 'out-http400');
    const ledgerHttp400 = path.join(tmpDir, 'ledger-http400.jsonl');
    const inlinePayload = 'A'.repeat(120);
    await assert.rejects(
      () => runJobs({
        jobs: [simpleJob],
        outDir: outHttp400,
        ledgerPath: ledgerHttp400,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({
          ok: false,
          status: 400,
          text: async () => JSON.stringify({ type: 'image', mime_type: 'image/png', data: inlinePayload })
        })
      }),
      err => {
        assert.match(err.message, /HTTP 400/);
        assert(!err.message.includes(inlinePayload), 'F2: inline payload leaked in HTTP 400 error');
        return true;
      }
    );
    const http400Receipts = fs.readdirSync(path.join(outHttp400, 'receipts'));
    assert.equal(http400Receipts.length, 1);
    const http400ReceiptText = fs.readFileSync(path.join(outHttp400, 'receipts', http400Receipts[0]), 'utf8');
    assert(!http400ReceiptText.includes(inlinePayload), 'F2: inline payload leaked in HTTP 400 receipt');
    assert(http400ReceiptText.includes('inline_image_base64'), 'F2: structured redaction marker missing in HTTP 400 receipt');

    const outHttp500Raw = path.join(tmpDir, 'out-http500-raw');
    const ledgerHttp500Raw = path.join(tmpDir, 'ledger-http500-raw.jsonl');
    const rawSecretBody = `<html>raw unparseable ${inlinePayload} ${fakeKey}</html>`;
    await assert.rejects(
      () => runJobs({
        jobs: [simpleJob],
        outDir: outHttp500Raw,
        ledgerPath: ledgerHttp500Raw,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({ ok: false, status: 502, text: async () => rawSecretBody })
      }),
      err => {
        assert.match(err.message, /withheld unparseable body/);
        assert(!err.message.includes(inlinePayload), 'F2: raw unparseable payload leaked in error');
        assert(!err.message.includes(fakeKey), 'F2: key leaked in unparseable error');
        return true;
      }
    );
    const http500ReceiptText = fs.readFileSync(
      path.join(outHttp500Raw, 'receipts', fs.readdirSync(path.join(outHttp500Raw, 'receipts'))[0]),
      'utf8'
    );
    assert(!http500ReceiptText.includes(inlinePayload), 'F2: raw unparseable payload leaked in receipt');
    assert(http500ReceiptText.includes('unparseable_non_2xx_body'), 'F2: withheld marker missing in unparseable receipt');

    // F3: partial usage without text/thinking accounting falls back to reserve floor; explicit zeros allow exact lower cost
    const partialUsage = actualUsageMicroUsd(
      { total_input_tokens: 100, output_image_tokens: 1120 },
      { reserveMicroUsd: 95200 }
    );
    assert.equal(partialUsage.estimated, true, 'F3: partial usage without text/thinking must be estimated');
    assert(partialUsage.actualMicroUsd >= 95200, 'F3: partial usage must preserve reserve floor');
    const partialTextOnly = actualUsageMicroUsd(
      { total_input_tokens: 100, output_image_tokens: 1120, output_text_tokens: 0 },
      { reserveMicroUsd: 95200 }
    );
    assert.equal(partialTextOnly.estimated, true, 'F3: text without thought count must remain estimated');
    assert(partialTextOnly.actualMicroUsd >= 95200, 'F3: text-only partial usage must preserve reserve floor');
    const explicitZeroUsage = actualUsageMicroUsd(
      { total_input_tokens: 100, output_image_tokens: 1120, output_text_tokens: 0, total_thought_tokens: 0 },
      { reserveMicroUsd: 95200 }
    );
    assert.equal(explicitZeroUsage.estimated, false, 'F3: explicit zero text+thought usage must allow exact accounting');
    assert.equal(explicitZeroUsage.actualMicroUsd, 33750);
    const totalOutUsage = actualUsageMicroUsd(
      { total_input_tokens: 100, output_image_tokens: 1120, total_output_tokens: 1120 },
      { reserveMicroUsd: 95200 }
    );
    assert.equal(totalOutUsage.estimated, false, 'F3: total_output_tokens === image tokens must allow exact accounting');
    assert.equal(totalOutUsage.actualMicroUsd, 33750);

    passedControls.push('C7:generate-normalize-alpha-usage-floor-redaction');

    // 7. Opaque PNG returned when background="transparent" -> fails transparently & settles actual spend
    const opaquePngB64 = makeSolidRgbaPng(8, 8, [10, 20, 30, 255]).toString('base64');
    const ledgerOpaque = path.join(tmpDir, 'ledger-opaque.jsonl');
    const outOpaque = path.join(tmpDir, 'out-opaque');
    await assert.rejects(
      () => runJobs({
        jobs: [simpleJob],
        outDir: outOpaque,
        ledgerPath: ledgerOpaque,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            id: 'inter-opaque',
            steps: [{ type: 'model_output', content: [{ type: 'image', mime_type: 'image/png', data: opaquePngB64 }] }]
          })
        })
      }),
      /opaque_when_transparent/
    );
    const opaqueRows = readLedgerRows(ledgerOpaque);
    assert.equal(opaqueRows.length, 2, 'opaque 200 OK must record reserve + settled validation_failed result');
    assert.equal(opaqueRows[1].status, 'validation_failed');
    passedControls.push('C8:opaque-when-transparent-rejected');

    // 8. Timeout leaves reserve unresolved, releases lock cleanly, blocks retry until reconcile
    const ledgerTimeout = path.join(tmpDir, 'ledger-timeout.jsonl');
    const outTimeout = path.join(tmpDir, 'out-timeout');
    await assert.rejects(
      () => runJobs({
        jobs: [simpleJob],
        outDir: outTimeout,
        ledgerPath: ledgerTimeout,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => { throw new Error(`timeout hitting ${fakeKey}`); }
      }),
      err => {
        assert.match(err.message, /Ambiguous network\/timeout failure/);
        assert(!err.message.includes(fakeKey), 'key leaked in timeout error message');
        return true;
      }
    );
    assert.equal(fs.existsSync(ledgerLockPath(ledgerTimeout)), false, 'normal timeout must release lock cleanly');
    // Second run must be blocked with 0 fetch calls
    let retryCalls = 0;
    await assert.rejects(
      () => runJobs({
        jobs: [simpleJob],
        outDir: outTimeout,
        ledgerPath: ledgerTimeout,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => { retryCalls++; throw new Error('must not dispatch'); }
      }),
      /unresolved ledger reserve/
    );
    assert.equal(retryCalls, 0);
    // Reconcile settles the unresolved attempt cleanly under the same lock
    const timeoutAttemptId = readLedgerRows(ledgerTimeout)[0].attempt_id;
    const recRow = reconcileAttempt({
      ledgerPath: ledgerTimeout,
      attemptId: timeoutAttemptId,
      note: 'verified no charge on provider console',
      actualUsd: 0
    });
    assert.equal(recRow.event, 'manual_reconcile');
    assert.equal(recRow.actual_micro_usd, 0);
    assert.equal(fs.existsSync(ledgerLockPath(ledgerTimeout)), false);
    passedControls.push('C9:timeout-unresolved-block-and-reconcile');

    // 9. Stale/crashed lock blocks BOTH run AND reconcile without deleting or renaming lock;
    //    after quiescent manual removal, reconcile succeeds cleanly.
    const ledgerStale = path.join(tmpDir, 'ledger-stale.jsonl');
    const outStale = path.join(tmpDir, 'out-stale');
    appendLedgerRow(ledgerStale, {
      event: 'reserve', attempt_id: 'crashed-1', job_id: 'leaf', reserve_micro_usd: 50000, at: new Date().toISOString()
    });
    const staleLock = ledgerLockPath(ledgerStale);
    fs.writeFileSync(staleLock, JSON.stringify({ parentPid: 99999999, inFlightAttempts: ['crashed-1'], timestamp: Date.now() }));
    const staleIno = fs.statSync(staleLock).ino;

    let staleFetchCalls = 0;
    await assert.rejects(
      () => runJobs({
        jobs: [simpleJob], outDir: outStale, ledgerPath: ledgerStale, capUsd: 1.0, live: true, apiKey: fakeKey,
        fetchFn: async () => { staleFetchCalls++; throw new Error('must not dispatch'); }
      }),
      /ledger lock already held/
    );
    assert.equal(staleFetchCalls, 0);
    assert.throws(
      () => reconcileAttempt({ ledgerPath: ledgerStale, attemptId: 'crashed-1', note: 'attempting while locked' }),
      /ledger lock already held/
    );
    assert.equal(fs.existsSync(staleLock), true, 'stale lock must never be deleted by CLI');
    assert.equal(fs.statSync(staleLock).ino, staleIno, 'stale lock must never be replaced/renamed by CLI');
    // Simulate quiescent operator maintenance removing stale lock
    fs.unlinkSync(staleLock);
    const settledAfterManual = reconcileAttempt({
      ledgerPath: ledgerStale,
      attemptId: 'crashed-1',
      note: 'quiescent manual recovery after confirmed SIGKILL'
    });
    assert.equal(settledAfterManual.actual_micro_usd, 50000, 'default reconcile keeps conservative reserve');
    // F4: symlink ledger alias must be refused before lock/read/write/fetch in both runJobs and reconcileAttempt
    const canonicalLedger = path.join(tmpDir, 'canonical-ledger.jsonl');
    const aliasLedger = path.join(tmpDir, 'alias-ledger.jsonl');
    fs.writeFileSync(canonicalLedger, '');
    fs.symlinkSync(canonicalLedger, aliasLedger);
    const heldCanonicalLock = acquireLock(`${canonicalLedger}.lock`);
    assert(heldCanonicalLock, 'expected to acquire canonical ledger lock');
    let aliasFetchCalls = 0;
    try {
      await assert.rejects(
        () => runJobs({
          jobs: [simpleJob],
          outDir: path.join(tmpDir, 'out-alias'),
          ledgerPath: aliasLedger,
          capUsd: 1.0,
          live: true,
          apiKey: fakeKey,
          fetchFn: async () => { aliasFetchCalls++; throw new Error('must not dispatch via symlink alias'); }
        }),
        /Refusing symlink ledger path/
      );
      assert.equal(aliasFetchCalls, 0, 'F4: symlink ledger alias must not dispatch fetch');
      assert.equal(fs.readFileSync(canonicalLedger, 'utf8'), '', 'F4: symlink alias must not write canonical ledger');
      assert.equal(fs.existsSync(`${canonicalLedger}.lock`), true, 'F4: canonical lock must remain held');
      assert.throws(
        () => reconcileAttempt({ ledgerPath: aliasLedger, attemptId: 'x', note: 'via symlink' }),
        /Refusing symlink ledger path/
      );
    } finally {
      heldCanonicalLock.release();
    }
    passedControls.push('C10:stale-lock-blocks-run-and-reconcile-until-quiescent-removal');

    // 10. Layers response verification: 3 registered layers pass; mismatched layer dimensions rejected
    const layerPngA = makeTransparentSubjectPng(8, 8).toString('base64');
    const layerPngMismatch = makeTransparentSubjectPng(16, 16).toString('base64');
    const ledgerLayers = path.join(tmpDir, 'ledger-layers.jsonl');
    const outLayers = path.join(tmpDir, 'out-layers');
    const layersJob = { id: 'botanical', mode: 'layers', prompt: 'split into 3 layers', max_layers: 3 };
    const layersOk = await runJobs({
      jobs: [layersJob],
      outDir: outLayers,
      ledgerPath: ledgerLayers,
      capUsd: 1.0,
      live: true,
      apiKey: fakeKey,
      fetchFn: async () => ({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          id: 'inter-layers-1',
          usage: { input_tokens: 100, output_image_tokens: 3360, total_output_tokens: 3560 },
          steps: [{
            type: 'model_output',
            content: [
              { type: 'image', mime_type: 'image/png', data: layerPngA },
              { type: 'image', mime_type: 'image/png', data: layerPngA },
              { type: 'image', mime_type: 'image/png', data: layerPngA }
            ]
          }]
        })
      })
    });
    assert.equal(layersOk[0].outputs.length, 3);
    assert.equal(layersOk[0].usageEstimated, false);

    await assert.rejects(
      () => runJobs({
        jobs: [{ ...layersJob, id: 'botanical-bad' }],
        outDir: outLayers,
        ledgerPath: ledgerLayers,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            id: 'inter-layers-bad',
            steps: [{
              type: 'model_output',
              content: [
                { type: 'image', mime_type: 'image/png', data: layerPngA },
                { type: 'image', mime_type: 'image/png', data: layerPngMismatch }
              ]
            }]
          })
        })
      }),
      /layers dimension mismatch/
    );
    // P5b: staged publication leaves zero orphaned layer-0 files on dimension mismatch
    assert.equal(fs.existsSync(path.join(outLayers, 'botanical-bad-layer-0.png')), false, 'P5b: failed layers attempt must not publish orphaned layer-0.png');
    passedControls.push('C11:layers-extraction-and-dimension-registration');

    // 10b. Remediation controls (P1, P2a/b, P3, P5a, P6a/b, P7, P8, P9b/c, batch collisions, USD floor)
    // P1: stripInlineData redacts output_image.data even without type/mime_type
    const strippedOutImg = stripInlineData({ output_image: { data: 'QUJDRA==' } }, { sha256Fn: sha256Sync });
    assert.equal(strippedOutImg.output_image.data.redacted, 'inline_image_base64');
    assert.equal(strippedOutImg.output_image.data.base64Length, 8);

    // P2a: output_tokens_by_modality + additive total_thought_tokens
    const p2a = actualUsageMicroUsd(
      {
        total_input_tokens: 100,
        total_output_tokens: 1143,
        output_tokens_by_modality: [
          { modality: 'image', tokens: 1120 },
          { modality: 'text', tokens: 23 }
        ],
        total_thought_tokens: 10000
      },
      { reserveMicroUsd: 50000 }
    );
    assert.equal(p2a.estimated, false);
    assert.equal(p2a.actualMicroUsd, 108923);

    // P2b: additive total_thought_tokens alongside total_output_tokens
    const p2b = actualUsageMicroUsd(
      { total_input_tokens: 100, output_image_tokens: 1120, total_output_tokens: 1220, total_thought_tokens: 50 },
      { reserveMicroUsd: 50000 }
    );
    assert.equal(p2b.estimated, false);
    assert.equal(p2b.actualMicroUsd, 34875);

    // USD cap floor without IEEE-754 drift
    assert.equal(usdToMicroUsd('0.29'), 290000);
    assert.equal(usdToMicroUsd(0.29), 290000);
    assert.equal(usdToMicroUsd('1.0000009'), 1000000);
    assert.throws(() => usdToMicroUsd('0.0000009'), /out of safe micro-USD range/);

    // P3: require_renderer_compatible preserved & validated
    assert.equal(validateJob({ id: 'rc-ok', mode: 'generate', prompt: 'x', require_renderer_compatible: true }).require_renderer_compatible, true);
    assert.throws(() => validateJob({ id: 'rc-bad', mode: 'generate', prompt: 'x', require_renderer_compatible: 'yes' }), /must be a boolean/);
    assert.throws(() => validateJob({ id: 'mode-false', mode: false, prompt: 'x' }), /Unsupported mode/);
    assert.throws(() => validateJob({ id: 'me-refs', mode: 'mask_edit', prompt: 'x', base_image: 'a.png', mask_image: 'b.png', references: ['c.png'] }), /does not support references/);

    // P5a: layers Layer 0 opaque RGB (colorType 2) + Layer 1 RGBA (colorType 6) succeeds
    const rgbLayer0Pixels = new Uint8Array(8 * 8 * 3).fill(180);
    const rgbLayer0B64 = encodeTestPng({ width: 8, height: 8, colorType: 2, pixels: rgbLayer0Pixels }).toString('base64');
    const outRgbLayers = path.join(tmpDir, 'out-rgb-layers');
    const ledgerRgbLayers = path.join(tmpDir, 'ledger-rgb-layers.jsonl');
    const rgbLayersRes = await runJobs({
      jobs: [{ id: 'rgb-scene', mode: 'layers', prompt: 'split', max_layers: 2, image_size: '1K', require_renderer_compatible: true }],
      outDir: outRgbLayers,
      ledgerPath: ledgerRgbLayers,
      capUsd: 1.0,
      live: true,
      apiKey: fakeKey,
      fetchFn: async () => ({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          id: 'inter-rgb-layers',
          usage: {
            total_input_tokens: 100,
            total_output_tokens: 2240,
            output_tokens_by_modality: [{ modality: 'image', tokens: 2240 }],
            total_thought_tokens: 200
          },
          steps: [{
            type: 'model_output',
            content: [
              { type: 'image', mime_type: 'image/png', data: rgbLayer0B64 },
              { type: 'image', mime_type: 'image/png', data: layerPngA }
            ]
          }]
        })
      })
    });
    assert.equal(rgbLayersRes[0].outputs.length, 2);
    assert.equal(rgbLayersRes[0].outputs[0].rendererCompatible, true);

    // P6a: JSON null 200 settles cleanly via parse_error without TypeError leaving unresolved reserve
    const ledgerNull = path.join(tmpDir, 'ledger-null.jsonl');
    await assert.rejects(
      () => runJobs({
        jobs: [{ id: 'null-200', mode: 'generate', prompt: 'x', image_size: '1K' }],
        outDir: path.join(tmpDir, 'out-null'),
        ledgerPath: ledgerNull,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({ ok: true, status: 200, text: async () => 'null' })
      }),
      /must be a JSON object/
    );
    const nullRows = readLedgerRows(ledgerNull);
    assert.equal(nullRows.some(r => r.event === 'result' && r.status === 'parse_error'), true, 'P6a: JSON null 200 must settle parse_error');

    // P6b: outDir pointing to existing regular file refused BEFORE fetch or ledger write
    const badOutFile = path.join(tmpDir, 'not-a-dir');
    fs.writeFileSync(badOutFile, 'blocker');
    const ledgerBadOut = path.join(tmpDir, 'ledger-bad-out.jsonl');
    let badOutFetches = 0;
    await assert.rejects(
      () => runJobs({
        jobs: [{ id: 'bad-out', mode: 'generate', prompt: 'x', image_size: '1K' }],
        outDir: badOutFile,
        ledgerPath: ledgerBadOut,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => { badOutFetches++; return { ok: true, status: 200, text: async () => '{}' }; }
      })
    );
    assert.equal(badOutFetches, 0, 'P6b: invalid outDir must fail before fetch');
    assert.equal(fs.existsSync(ledgerBadOut), false, 'P6b: invalid outDir must fail before reserving ledger');

    // P7: multi-image upscale count mismatch rejected
    const upInput1 = path.join(tmpDir, 'up1.png');
    const upInput2 = path.join(tmpDir, 'up2.png');
    fs.writeFileSync(upInput1, makeTransparentSubjectPng(32, 32));
    fs.writeFileSync(upInput2, makeTransparentSubjectPng(32, 32));
    const ledgerUpCount = path.join(tmpDir, 'ledger-up-count.jsonl');
    await assert.rejects(
      () => runJobs({
        jobs: [{ id: 'up-2', mode: 'upscale', images: [upInput1, upInput2], image_size: '2K' }],
        outDir: path.join(tmpDir, 'out-up-count'),
        ledgerPath: ledgerUpCount,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            id: 'inter-up-short',
            steps: [{ type: 'model_output', content: [{ type: 'image', mime_type: 'image/png', data: layerPngA }] }]
          })
        })
      }),
      /expected 2 image output/
    );

    // P8: literal secret scrubbed BEFORE heuristic GEMINI_KEY_RE (no leaked suffix)
    const compoundKey = 'AIza' + 'B'.repeat(35) + '.extraSecretSuffix999';
    const scrubbedCompound = redactSecrets(`failed with ${compoundKey}`, { literalSecrets: [compoundKey] });
    assert(!scrubbedCompound.includes('extraSecretSuffix999'), 'P8: compound key suffix leaked');
    assert.equal(scrubbedCompound, 'failed with ***');

    // P9b: secret job id rejected BEFORE touching nonexistent input file
    await assert.rejects(
      () => planJobs([{ id: 'AIza' + 'Z'.repeat(35), mode: 'upscale', images: ['/nonexistent/p9b.png'], image_size: '2K' }]),
      /Refusing job id containing a secret-like token/
    );

    // P9c: missing flag value throws in parseArgs
    assert.throws(() => parseArgs(['reconcile', '--ledger', 'x.jsonl', '--attempt', 'a1', '--note', 'ok', '--actual-usd']), /Missing value for --actual-usd/);

    // Batch stem collision rejected before lock/fetch
    await assert.rejects(
      () => planJobs([
        { id: 'leaf', mode: 'layers', prompt: 'split', max_layers: 2 },
        { id: 'leaf-layer-0', mode: 'generate', prompt: 'single' }
      ]),
      /Output filename collision/
    );
    // HTTP 402 payment_required (observed live on depleted prepayment credits) settles cleanly at 0 micro-USD
    const ledger402 = path.join(tmpDir, 'ledger-402.jsonl');
    await assert.rejects(
      () => runJobs({
        jobs: [{ id: 'prepay-402', mode: 'generate', prompt: 'x', image_size: '1K' }],
        outDir: path.join(tmpDir, 'out-402'),
        ledgerPath: ledger402,
        capUsd: 1.0,
        live: true,
        apiKey: fakeKey,
        fetchFn: async () => ({
          ok: false,
          status: 402,
          text: async () => JSON.stringify({ error: { code: 'payment_required', message: 'Your prepayment credits are depleted.' } })
        })
      }),
      /HTTP 402/
    );
    const rows402 = readLedgerRows(ledger402);
    assert.equal(rows402.some(r => r.event === 'result' && r.status === 'http_402' && r.actual_micro_usd === 0), true, 'HTTP 402 must settle cleanly at 0 micro-USD');
    passedControls.push('C12:remediation-probes-p1-p9-and-batch-collisions');

    // 11. Three real source-mutation sensitivity checks against temp copies of core modules
    //     (mutate real source -> import mutated copy -> observe real control failure -> verify real module passes)
    const coreDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../core');
    const mutDir = path.join(tmpDir, 'mutations');
    fs.mkdirSync(mutDir, { recursive: true });
    // Copy json.mjs so relative import './json.mjs' in mutated redact.mjs resolves cleanly
    fs.copyFileSync(path.join(coreDir, 'json.mjs'), path.join(mutDir, 'json.mjs'));

    // Mutation 1: Real source mutation of core/spend-usd.mjs cap comparator (projectedMicroUsd > capMicroUsd -> <)
    {
      const src = fs.readFileSync(path.join(coreDir, 'spend-usd.mjs'), 'utf8');
      const target = 'if (projectedMicroUsd > capMicroUsd)';
      assert(src.includes(target), 'spend-usd.mjs cap comparator anchor missing');
      const mutFile = path.join(mutDir, 'spend-usd-m1.mjs');
      fs.writeFileSync(mutFile, src.replace(target, 'if (projectedMicroUsd < capMicroUsd)'));
      const mutMod = await import(pathToFileURL(mutFile).href);
      const checkCap = fn => {
        const res = fn([], 50_000, 60_000);
        assert.equal(res.allowed, false, 'cap guard failed to refuse 60000 > 50000');
        assert.equal(res.reason, 'cap_exceeded');
      };
      let observedFailure = null;
      try {
        checkCap(mutMod.evaluateUsdLedger);
      } catch (err) {
        observedFailure = err.message;
      }
      assert(observedFailure, 'M1 mutated spend-usd.mjs should have failed cap check');
      checkCap(evaluateUsdLedger);
      mutationReceipts.push({
        id: 'M1-spend-cap-comparator',
        mutatedFile: 'tools/asset-gen-spike/core/spend-usd.mjs',
        mutatedGuard: 'if (projectedMicroUsd > capMicroUsd) -> if (projectedMicroUsd < capMicroUsd)',
        observedMutationFailure: observedFailure,
        restoredPass: true
      });
    }

    // Mutation 2: Real source mutation of core/spend-usd.mjs unresolved-reserve guard
    {
      const src = fs.readFileSync(path.join(coreDir, 'spend-usd.mjs'), 'utf8');
      const target = 'if (unresolvedAttemptIds.length > 0)';
      assert(src.includes(target), 'spend-usd.mjs unresolved guard anchor missing');
      const mutFile = path.join(mutDir, 'spend-usd-m2.mjs');
      fs.writeFileSync(mutFile, src.replace(target, 'if (false && unresolvedAttemptIds.length > 0)'));
      const mutMod = await import(pathToFileURL(mutFile).href);
      const rows = [{ event: 'reserve', attempt_id: 'stuck-1', reserve_micro_usd: 33600 }];
      const checkUnresolved = fn => {
        const res = fn(rows, 1_000_000, 33600);
        assert.equal(res.allowed, false, 'unresolved guard failed to block blind retry');
        assert.equal(res.reason, 'unresolved_reserve');
      };
      let observedFailure = null;
      try {
        checkUnresolved(mutMod.evaluateUsdLedger);
      } catch (err) {
        observedFailure = err.message;
      }
      assert(observedFailure, 'M2 mutated spend-usd.mjs should have failed unresolved-reserve check');
      checkUnresolved(evaluateUsdLedger);
      mutationReceipts.push({
        id: 'M2-unresolved-reserve-block',
        mutatedFile: 'tools/asset-gen-spike/core/spend-usd.mjs',
        mutatedGuard: 'if (unresolvedAttemptIds.length > 0) -> if (false && ...)',
        observedMutationFailure: observedFailure,
        restoredPass: true
      });
    }

    // Mutation 3: Real source mutation of core/redact.mjs GEMINI_KEY_RE (lookarounds -> trailing \b)
    {
      const src = fs.readFileSync(path.join(coreDir, 'redact.mjs'), 'utf8');
      const target = 'export const GEMINI_KEY_RE = /(?<![0-9A-Za-z_-])AIza[0-9A-Za-z_-]{30,}(?![0-9A-Za-z_-])/g;';
      assert(src.includes(target), 'redact.mjs GEMINI_KEY_RE anchor missing');
      const mutFile = path.join(mutDir, 'redact-m3.mjs');
      fs.writeFileSync(mutFile, src.replace(target, 'export const GEMINI_KEY_RE = /\\bAIza[0-9A-Za-z_-]{30,}\\b/g;'));
      const mutMod = await import(pathToFileURL(mutFile).href);
      const hyphenKey = 'AIza' + '-'.repeat(35);
      const checkRedact = fn => {
        assert.equal(fn(`err ${hyphenKey}`), 'err ***', 'redactor failed to scrub hyphen-terminated Gemini key');
      };
      let observedFailure = null;
      try {
        checkRedact(mutMod.redactSecrets);
      } catch (err) {
        observedFailure = err.message;
      }
      assert(observedFailure, 'M3 mutated redact.mjs should have failed hyphen-key redaction check');
      checkRedact(redactSecrets);
      mutationReceipts.push({
        id: 'M3-gemini-key-lookaround-regex',
        mutatedFile: 'tools/asset-gen-spike/core/redact.mjs',
        mutatedGuard: 'GEMINI_KEY_RE lookarounds -> trailing \\b',
        observedMutationFailure: observedFailure,
        restoredPass: true
      });
    }

    return { ok: true, passedControls, mutationReceipts };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function takeArgValue(argv, i, flag) {
  if (i + 1 >= argv.length) {
    throw new Error(`Missing value for ${flag}`);
  }
  return argv[i + 1];
}

function parseArgs(argv) {
  const cmd = argv[0];
  const opts = { live: false, emptyBelow: 16 };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--jobs') { opts.jobsPath = takeArgValue(argv, i, a); i++; }
    else if (a === '--out-dir') { opts.outDir = takeArgValue(argv, i, a); i++; }
    else if (a === '--ledger') { opts.ledgerPath = takeArgValue(argv, i, a); i++; }
    else if (a === '--cap-usd') { opts.capUsd = takeArgValue(argv, i, a); i++; }
    else if (a === '--live') opts.live = true;
    else if (a === '--attempt') { opts.attemptId = takeArgValue(argv, i, a); i++; }
    else if (a === '--note') { opts.note = takeArgValue(argv, i, a); i++; }
    else if (a === '--actual-usd') { opts.actualUsd = takeArgValue(argv, i, a); i++; }
    else if (a === '--empty-below') {
      const v = Number(takeArgValue(argv, i, a));
      i++;
      if (!Number.isInteger(v) || v < 1 || v > 255) {
        throw new Error(`Invalid --empty-below value: ${v} (expected integer 1..255)`);
      }
      opts.emptyBelow = v;
    }
    else if (a === '-h' || a === '--help') opts.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return { cmd, opts };
}

export async function main(argv = process.argv.slice(2)) {
  const { cmd, opts } = parseArgs(argv);
  if (!cmd || cmd === '-h' || cmd === '--help' || opts.help) {
    console.log([
      'Usage: node tools/asset-gen-spike/node/nano-banana.mjs <subcommand> [options]',
      'Subcommands:',
      '  plan      --jobs <jobs.json>',
      '  run       --jobs <jobs.json> --out-dir <dir> --ledger <ledger.jsonl> --cap-usd <usd> --live',
      '  reconcile --ledger <ledger.jsonl> --attempt <id> --note "<reason>" [--actual-usd <usd>]',
      '  selftest',
      '',
      'Note: --cap-usd is a local planning & post-call reconciliation budget, not a provider-enforced billing cap.'
    ].join('\n'));
    return 0;
  }

  if (cmd === 'selftest') {
    const res = await runSelftest();
    console.log(JSON.stringify(res, null, 2));
    return 0;
  }

  if (cmd === 'plan') {
    if (!opts.jobsPath) throw new Error('plan requires --jobs <jobs.json>');
    const raw = JSON.parse(fs.readFileSync(opts.jobsPath, 'utf8'));
    const jobs = Array.isArray(raw) ? raw : [raw];
    const plan = await planJobs(jobs, { baseDir: path.dirname(path.resolve(opts.jobsPath)) });
    console.log(JSON.stringify(plan, null, 2));
    return 0;
  }

  if (cmd === 'run') {
    if (!opts.jobsPath) throw new Error('run requires --jobs <jobs.json>');
    const raw = JSON.parse(fs.readFileSync(opts.jobsPath, 'utf8'));
    const jobs = Array.isArray(raw) ? raw : [raw];
    const results = await runJobs({
      jobs,
      outDir: opts.outDir,
      ledgerPath: opts.ledgerPath,
      capUsd: opts.capUsd,
      live: opts.live,
      baseDir: path.dirname(path.resolve(opts.jobsPath)),
      emptyBelow: opts.emptyBelow
    });
    console.log(JSON.stringify(results, null, 2));
    return 0;
  }

  if (cmd === 'reconcile') {
    const row = reconcileAttempt({
      ledgerPath: opts.ledgerPath,
      attemptId: opts.attemptId,
      note: opts.note,
      actualUsd: opts.actualUsd
    });
    console.log(JSON.stringify(row, null, 2));
    return 0;
  }

  throw new Error(`Unknown subcommand "${cmd}" (expected: plan, run, reconcile, selftest)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().then(
    code => process.exit(code),
    err => {
      const envKey = process.env.GEMINI_API_KEY || '';
      const safe = redactSecrets(String(err?.message || err), { literalSecrets: envKey ? [envKey] : [] });
      console.error(`nano-banana error: ${safe}`);
      process.exit(4);
    }
  );
}
