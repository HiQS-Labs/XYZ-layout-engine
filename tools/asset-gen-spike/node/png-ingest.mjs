// Node 22 pre-ingest PNG normalization & strict renderer-compatibility adapter.
// Preserves catalog-pinned tools/spike/assets.mjs unchanged by normalizing
// ancillary chunks into a strict 3-chunk (IHDR/IDAT/IEND) derivative and
// reporting renderer compatibility honestly without silent downsampling.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { normalizeCriticalChunks, decodeRgba8, alphaBBox } from '../core/png.mjs';
import { sha256Sync } from '../core/json.mjs';
import { RENDERER_MAX_PIXELS, RENDERER_MAX_BYTES } from '../core/nano-banana.mjs';
import { inspectPng } from '../../spike/assets.mjs';

const MAX_READ_BYTES = 64 * 1024 * 1024;

export function atomicWriteBytes(destPath, bytes) {
  const dir = path.dirname(destPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `.${path.basename(destPath)}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const fd = fs.openSync(tmpPath, 'wx', 0o644);
  try {
    fs.writeSync(fd, bytes);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, destPath);
}

export async function ingestPngBytes(
  rawBytes,
  {
    emptyBelow = 16,
    requireAlpha = false,
    requireRendererCompatible = false
  } = {}
) {
  const rawU8 = rawBytes instanceof Uint8Array
    ? rawBytes
    : new Uint8Array(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength);

  const rawSha256 = sha256Sync(rawU8);
  const normalized = normalizeCriticalChunks(rawU8, { maxBytes: MAX_READ_BYTES });
  const normalizedSha256 = sha256Sync(normalized.bytes);
  const rgba = await decodeRgba8(normalized.bytes, { maxBytes: MAX_READ_BYTES });
  const alphaStats = alphaBBox(rgba, { emptyBelow });

  if (requireAlpha && !alphaStats.realAlpha) {
    throw new Error('PNG failed transparency check: realAlpha=false (opaque_when_transparent)');
  }

  const pixelCount = normalized.width * normalized.height;
  let rendererCompatible = false;
  let rendererIncompatibilityReason = null;

  if (pixelCount > RENDERER_MAX_PIXELS) {
    rendererIncompatibilityReason = `pixel_count_exceeds_renderer_limit (${pixelCount} > ${RENDERER_MAX_PIXELS}; no silent downsampling)`;
  } else if (normalized.bytes.byteLength > RENDERER_MAX_BYTES) {
    rendererIncompatibilityReason = `byte_size_exceeds_renderer_limit (${normalized.bytes.byteLength} > ${RENDERER_MAX_BYTES}; no silent downsampling)`;
  } else {
    const inspected = inspectPng(Buffer.from(normalized.bytes.buffer, normalized.bytes.byteOffset, normalized.bytes.byteLength));
    if (inspected.width !== normalized.width || inspected.height !== normalized.height) {
      throw new Error(`inspectPng dimension mismatch (${inspected.width}x${inspected.height} vs ${normalized.width}x${normalized.height})`);
    }
    rendererCompatible = true;
  }

  if (requireRendererCompatible && !rendererCompatible) {
    throw new Error(`PNG is not renderer-compatible: ${rendererIncompatibilityReason}`);
  }

  return {
    bytes: normalized.bytes,
    width: normalized.width,
    height: normalized.height,
    byteLength: normalized.bytes.byteLength,
    strippedChunks: normalized.strippedChunks,
    rawSha256,
    normalizedSha256,
    rendererCompatible,
    rendererIncompatibilityReason,
    alphaStats
  };
}

export async function ingestPngFile({
  inputPath,
  outputPath,
  emptyBelow = 16,
  requireAlpha = false,
  requireRendererCompatible = false
}) {
  if (!inputPath || !outputPath) {
    throw new Error('ingestPngFile requires inputPath and outputPath');
  }
  const st = fs.lstatSync(inputPath);
  if (st.isSymbolicLink()) {
    throw new Error(`Refusing symlink PNG input: ${inputPath}`);
  }
  if (!st.isFile()) {
    throw new Error(`PNG input is not a regular file: ${inputPath}`);
  }
  if (st.size > MAX_READ_BYTES) {
    throw new Error(`PNG input size ${st.size} exceeds limit ${MAX_READ_BYTES}`);
  }
  const raw = fs.readFileSync(inputPath);
  const result = await ingestPngBytes(raw, {
    emptyBelow,
    requireAlpha,
    requireRendererCompatible
  });
  atomicWriteBytes(outputPath, result.bytes);
  return {
    inputPath: path.basename(inputPath),
    outputPath: path.basename(outputPath),
    width: result.width,
    height: result.height,
    byteLength: result.byteLength,
    strippedChunks: result.strippedChunks,
    rawSha256: result.rawSha256,
    normalizedSha256: result.normalizedSha256,
    rendererCompatible: result.rendererCompatible,
    rendererIncompatibilityReason: result.rendererIncompatibilityReason,
    alphaStats: result.alphaStats
  };
}

function parseCliArgs(argv) {
  const opts = { emptyBelow: 16, requireAlpha: false, requireRendererCompatible: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--in') opts.inputPath = argv[++i];
    else if (a === '--out') opts.outputPath = argv[++i];
    else if (a === '--empty-below') opts.emptyBelow = Number(argv[++i]);
    else if (a === '--require-alpha') opts.requireAlpha = true;
    else if (a === '--require-renderer-compatible') opts.requireRendererCompatible = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help || !opts.inputPath || !opts.outputPath) {
      console.log('Usage: node tools/asset-gen-spike/node/png-ingest.mjs --in <raw.png> --out <clean.png> [--empty-below 16] [--require-alpha] [--require-renderer-compatible]');
      process.exit(opts.help ? 0 : 2);
    }
    const receipt = await ingestPngFile(opts);
    console.log(JSON.stringify(receipt, null, 2));
  } catch (err) {
    console.error(`png-ingest error: ${err.message}`);
    process.exit(4);
  }
}
