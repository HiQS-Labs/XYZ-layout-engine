---
gh_issue: 126
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/126
title: "Support Gemini Nano Banana 3 (gemini-nano-banana-3) native alpha, hard-mask editing, and layered asset workflows"
goal: "Add an offline-verified, runtime-agnostic Gemini Nano Banana 3 provider core, USD spend-gated Node CLI adapter, and strict PNG critical-chunk normalizer/alpha-bbox pipeline under tools/asset-gen-spike/ without mutating catalog-pinned renderer files or raising test-budget.json."
owner: Antigravity
status: "Active — integration plan in Codex 6.1 Plan QA"
updated: 2026-12-08
created: 2026-12-08
doc_type: feature
reversibility: "Easy — additive modules under tools/asset-gen-spike/, one red-control assertion in existing canaries.test.mjs, and documentation updates; catalog-pinned files (tools/spike/assets.mjs, tools/request.mjs, tools/recipes/*), Dockerfile, package.json, and test-budget.json remain untouched."
---

# GH-126 · Gemini Nano Banana 3 (`gemini-nano-banana-3`) Asset Provider & PNG Ingest Pipeline

Capture of [#126](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/126) (downstream sibling tracking: `BinoidCBD/LTVera-Pandas#1511`). Standalone Layout Engine changes land first; LTVera Pandas updates follow in a separate PR after merge.

## Status

| What was just completed | What's next |
|---|---|
| Provisioned fresh sibling clone (`feat/XYZ-layout-engine-gh126-gemini-nano-banana-3-2026-12-08`), verified live Google AI Studio docs (`gemini-3-pro-image`, `gemini-nano-banana-3`, `/docs/image-generation`), completed 3-agent parallel architecture recon and reconciled all API/repo facts. | Run Codex 6.1 Plan QA (`relay-system/2026-12-08/gh126-plan-qa.md`), then promote to `PROJECT/2-WORKING/`, implement Phase 0/1 offline foundation, run full verification + smoke receipts, and complete Codex 6.1 Final QA. |

## Asks

1. Support **Gemini Nano Banana 3 (`gemini-nano-banana-3`)** authoring workflows on the asset-generation side (`tools/asset-gen-spike/`), keeping rendering 100% offline, deterministic, and zero-network:
   - Native RGBA transparency (`response_format: { type: "image", background: "transparent"|"opaque"|"auto", mime_type: "image/png"|"image/jpeg", aspect_ratio, image_size }`).
   - Full-canvas registered **layer decomposition** (`steps[]` extraction of 3–6 PNGs with `generation_config.thinking_level: "high"`).
   - **Hard mask-based editing** (`annotations: [{ type: "image_metadata", reference_type: "base_image" | "mask" }]`, lossless PNG mask matching base pixel dimensions, white `> 127` editable, black `<= 127` preserved).
   - **Direct upsampling** (`generation_config.image_config.task: "upscale"` to `2K`, `4K`, or `8K` with image-only input and strict patch/dimension validation).
   - Full Nano Banana 3 **aspect ratios** (`1:1, 1:4, 1:8, 2:3, 3:2, 3:4, 4:1, 4:3, 4:5, 5:4, 8:1, 9:16, 16:9, 21:9`) and **resolutions** (`1K, 2K, 4K, 8K`).
2. Bridge Gemini-generated PNGs cleanly into the strict renderer contract (`tools/spike/assets.mjs` `inspectPng` requires exactly 3-chunk `IHDR`/`IDAT`/`IEND`, 8-bit non-interlaced RGBA) without mutating any catalog-pinned file (`tools/catalog.sql`).
3. Measure and report Nano Banana 3's documented trace-alpha pixels (`alpha 1..5`, docs recommend `alpha < 16` empty threshold) so tight-bbox and alpha verification are deterministic and honest.
4. Enforce fail-closed USD spend gating (integer micro-USD ledger, explicit `--live` + `--cap-usd` + `--ledger` + `GEMINI_API_KEY`, pre-fetch reserve, zero auto-retry on ambiguous timeout, exclusive `O_EXCL` lock, secret/inline-base64 redaction).
5. Document the new provider honestly in `SOP.md`, `tools/asset-gen-spike/REPORT.md`, and `CHANGELOG.md` without prematurely claiming live pixel proof.

## Deferred / Out of Scope (Explicit Non-Goals)

- **Zero live paid Gemini API calls in this PR:** Phase 0/1 ships an offline-verified code foundation only. `SOP.md` explicitly records `gemini-nano-banana-3` as `UNVERIFIED (offline code only; live pixel proof pending)` until an operator-authorized live spike proves real RGBA alpha via `inspect-alpha.mjs` / `decodeRgba8`.
- **No `skills/gemini-image/SKILL.md` in this PR:** Deferred until after a live pixel spike passes, matching `SOP.md`'s rule ("The setting is not proof") and the `higgsfield-cli` precedent.
- **No edits to catalog-pinned files or immutable contracts:** `tools/spike/assets.mjs` (SHA-256 pinned in 23 `tools/catalog.sql` rows across all 4 published recipes), `tools/request.mjs`, `tools/recipes/*`, `tools/catalog.sql`, `Dockerfile`, `package.json`, and `test-budget.json` remain untouched.
- **No `test-budget.json` ratchet raise and no new `*.test.mjs` / `test()` calls:** `testFiles` stays `1`, `tests` stays `4`, `maxSeconds` stays `120`, `ciWorkflows` stays `1`.
- **Deferred Nano Banana 3 features:** Batch API (`50%` discount async batches), `svg_layering` / `SVG_LAYERING`, dense visual perception (`media_resolution`), multi-turn `previous_interaction_id` chaining, Google Search grounding tools, and `gemini-3-pro-image` (legacy Nano Banana Pro, no native alpha).
- **LTVera Pandas downstream sync:** Tracked separately in `BinoidCBD/LTVera-Pandas#1511`; no files outside this repo are modified.

## Rating (2026-12-08)

`rated 60/30/50/55` —
- **Priority (`pri: 60`):** Operator requested standalone Layout Engine implementation now to unblock native RGBA / layer / mask authoring workflows and the subsequent LTVera Pandas `#1511` sync.
- **Severity (`sev: 30`):** Additive provider & pre-ingest PNG normalization capability; no defect or regression in existing offline renderer or Higgsfield CLI / OpenAI paths.
- **Appeal (`appeal: 50`):** Neutral (no explicit numeric score supplied by operator).
- **Effort/cheapness (`effort: 55`):** Medium-bounded additive change (~900–1,100 LOC across pure Web-Standard `core/` modules, Node 22 CLI + PNG normalizer adapters, offline red/green controls in `verify.mjs`, 1 assertion in `canaries.test.mjs`, and governance docs).
- **Recurrence:** 0 prior issues in the last 14 days vs preceding 14 days for Gemini Nano Banana 3 in this repo (new Dec 2026 model release; builds directly on GH-8 Higgsfield spike and GH-85 JS asset-gen spike).

## Grounded Recon (Base `c76f48b`)

### Repository Constraints Verified
1. **Catalog immutability (`tools/catalog.sql`, `tools/catalog.mjs`):**
   - `tools/spike/assets.mjs` (`inspectPng`) is SHA-256 pinned in 23 rows across all 4 published recipes (`nutrition`, `solar-system`, `recursive-process`, `design-intake`), protected by `versions_no_update` SQLite trigger.
   - `inspectPng` strictly accepts only 8-bit, colorType 6 (RGBA), non-interlaced PNGs containing ONLY `IHDR`, `IDAT`, `IEND` chunks (any ancillary chunk like `sRGB`, `pHYs`, `tEXt`, `caBX` throws `Unexpected PNG chunk`).
   - Therefore, PNG normalization must happen at **pre-ingest** (`tools/asset-gen-spike/core/png.mjs` + `node/png-ingest.mjs`) to produce strict 3-chunk derivatives that pass unchanged `inspectPng()`.
2. **Zero-Node Static Scan (`tools/asset-gen-spike/verify.mjs:21-40`):**
   - Every `.mjs` file under `tools/asset-gen-spike/core/` is scanned line-by-line and fails if any non-comment line contains `node:*`, unadorned Node built-in imports, `require(`, `process.`, or `Buffer` (including in inline trailing comments).
   - Pure core modules must use only Web Standards (`Uint8Array`, `DataView`, `TextEncoder`, `DecompressionStream('deflate')`, `atob`/`btoa`, `crypto.subtle`, `URL`).
3. **Test Budget Ratchet (`test-budget.json` & `tools/spike/test/run.mjs`):**
   - `testFiles: 1`, `tests: 4`, `maxSeconds: 120`, `ciWorkflows: 1`.
   - Offline unit/red-control verification belongs in `tools/asset-gen-spike/verify.mjs` (which is neither `*.test.mjs` nor under `test/`).
   - Existing `tools/spike/test/canaries.test.mjs:279-283` already validates `inspectPng`; adding one assertion inside that existing `test()` block adds 0 new tests while proving `inspectPng` still rejects ancillary `sRGB` chunks.
4. **Existing Asset-Gen Spike Patterns (`tools/asset-gen-spike/`):**
   - `core/json.mjs` (`parseJsonText`, `canonicalJson`, `sha256Sync`), `core/redact.mjs`, `core/png.mjs` (`inspectPngHeader`, `crc32`, `inspectAlphaFromImageData`), `core/spend-gate.mjs`, `node/lock.mjs` (`acquireLock`, `updateLock`, `releaseLock` with atomic `O_EXCL` `'wx'`), `node/higgsfield-cli.mjs` (`selftest` pattern).
5. **LTVera Downstream Seam:**
   - LTVera's `scripts/sync_xyz_layout_engine.sh` mirrors `tools/` wholesale and patches exact lines in `Dockerfile`. Keeping `Dockerfile`, `tools/spike/assets.mjs`, and existing exports intact guarantees a clean downstream sync for `#1511`.

### Verified Gemini Nano Banana 3 API Contract (Fetched 2026-12-08)
Source docs: `https://aistudio.google.com/docs/models/gemini-nano-banana-3` and `https://aistudio.google.com/docs/image-generation`.
- **Endpoint & headers:** `POST https://generativelanguage.googleapis.com/v1beta/interactions`, headers `x-goog-api-key: $GEMINI_API_KEY`, `Content-Type: application/json`, `Api-Revision: 2026-05-20`.
- **Model ID:** `gemini-nano-banana-3`.
- **Image output format (`response_format`):**
  ```json
  {
    "type": "image",
    "background": "transparent | opaque | auto",
    "mime_type": "image/png | image/jpeg",
    "aspect_ratio": "1:1 | 1:4 | 1:8 | 2:3 | 3:2 | 3:4 | 4:1 | 4:3 | 4:5 | 5:4 | 8:1 | 9:16 | 16:9 | 21:9",
    "image_size": "1K | 2K | 4K | 8K"
  }
  ```
  - `background: "transparent"` + `mime_type: "image/jpeg"` is invalid (`400 INVALID_ARGUMENT`); reject locally before any network call.
  - Empty areas in transparent PNGs can carry trace alpha (`1..5`); docs recommend thresholding `alpha < 16` as empty for tight bounding boxes.
- **Thinking level (`generation_config.thinking_level`):** `"minimal" | "medium" | "high"` (default `"medium"`). Always placed inside `generation_config` (never top-level).
- **Forbidden / unsupported parameters:** Reject `max_output_tokens` (unsupported on Interactions image generation, causes failures), `temperature`, and `top_p`.
- **Layer decomposition (`mode: "layers"`):**
  - Omit `background` or use `"auto"`, require `mime_type: "image/png"`, set `generation_config: { thinking_level: "high" }`, client timeout `>= 300s`.
  - Response returns 3–6 full-canvas registered PNGs across `steps[]` entries where `step.type === "model_output"` and `content[]` items have `type === "image"`.
- **Hard mask-based editing (`mode: "mask_edit"`):**
  - `input` array includes base image with `annotations: [{ type: "image_metadata", reference_type: "base_image" }]`, mask PNG with `annotations: [{ type: "image_metadata", reference_type: "mask" }]`, plus text instruction.
  - Local preflight enforces: lossless PNG mask, exact pixel dimensions matching base image, base dimensions `>= 512x512` and within 2K patch budget (`<= 4096` patches of `32x32`, i.e., `ceil(w/32) * ceil(h/32) <= 4096` and long side `<= 4096`), aspect ratio `<= 8:1`, and mask decoded pixels contain at least one editable pixel (`> 127`, using luminance/red channel on opaque/RGBA mask; transparent mask pixels rejected or treated strictly — require opaque grayscale/RGB/RGBA PNG mask with non-empty white region `> 127`).
- **Direct upsampling (`mode: "upscale"`):**
  - `generation_config: { image_config: { task: "upscale" } }`, image-only `input` (1–14 images, NO text prompt, NO `aspect_ratio`, NO tools/thinking effect).
  - Target `image_size`: `"2K" | "4K" | "8K"`.
  - Input limits: each side `16..16384` px, total pixels `<= 8192 * 8192`, aspect ratio `1:8..8:1`.
  - `8K` upscale requires `2K`-tier input: `ceil(w/32) * ceil(h/32) > 2048` OR `Math.max(w, h) >= 4096`; smaller inputs must upscale to `2K` first.
  - Client timeout `>= 300s` for `4K` and `8K`.
- **Standard-tier USD pricing (exact integer micro-USD, `1 USD = 1_000_000 µUSD`):**
  - Input: `$1.50 / 1M` tokens (`3 µUSD` per 2 tokens, exact `Math.ceil(tokens * 1.5)` µUSD).
  - Text & thinking output: `$7.50 / 1M` tokens (`Math.ceil(tokens * 7.5)` µUSD).
  - Image output: `$30.00 / 1M` tokens (`30 µUSD` per token):
    - `1K`: `1,120` tokens = `33,600 µUSD` (`$0.0336`)
    - `2K`: `1,680` tokens = `50,400 µUSD` (`$0.0504`)
    - `4K`: `3,780` tokens = `113,400 µUSD` (`$0.1134`; conservative exact token math vs rounded `$0.113` prose)
    - `8K`: `11,340` tokens = `340,200 µUSD` (`$0.3402`)
  - Upscale input image: `1,120` input tokens per image (`1,680 µUSD`).
  - Conservative pre-call reserve estimation includes requested image output count (default `1` for `generate`/`mask_edit`, `N` inputs for `upscale`, configurable `max_layers` default `6` for `layers`) plus worst-case text/thinking overhead margin so a call never silently exceeds `--cap-usd`.

## Detailed Design & File Plan

### 1. `tools/asset-gen-spike/core/png.mjs` (Extend existing pure Web-Standard ESM)
Preserve existing `inspectPngHeader`, `crc32`, `inspectAlphaFromImageData` exports unchanged (backwards-compatible), and extend with:
- `inspectPngHeader(bytes)`: also populate `hasTrns: boolean` by scanning chunks for `tRNS` (while preserving all existing fields).
- `readPngChunks(bytes, { maxBytes = 64 * 1024 * 1024 } = {})`: strict signature check, bounds-checked chunk walking, per-chunk CRC-32 verification, `IHDR` first, `IEND` last, no trailing garbage.
- `normalizeCriticalChunks(bytes)`:
  - Validates 8-bit, colorType `6` (RGBA), compression `0`, filter `0`, interlace `0`, `width > 0`, `height > 0`, at least one `IDAT`.
  - **Refuses** `iCCP` (ICC color profile — stripping silently shifts colors) and `tRNS` on colorType `6` (invalid per PNG spec) and any unrecognized **critical** chunk (bit 5 of first type byte is 0).
  - **Strips** safe ancillary metadata chunks (`sRGB`, `gAMA`, `cHRM`, `pHYs`, `tEXt`, `iTXt`, `zTXt`, `tIME`, `bKGD`, `caBX`, `eXIf`, etc. — any chunk where bit 5 of byte 0 is 1, except `iCCP` which is refused).
  - Re-emits a canonical 3-chunk-type PNG (`IHDR`, original `IDAT` chunk(s) verbatim, `IEND`) with freshly verified CRCs and returns `{ bytes, strippedChunks, width, height }`.
- `async decodeRgba8(bytes, { maxPixels = 67_108_864, maxInflatedBytes = 270_000_000 } = {})`:
  - Uses Web-Standard `DecompressionStream('deflate')` (zero `node:zlib`, zero `Buffer`) with streaming byte-cap enforcement to defeat zlib decompression bombs BEFORE full buffer materialization.
  - Concatenates `IDAT` payloads, verifies exact decompressed length `height * (1 + width * 4)`, reconstructs all 5 PNG scanline filters (`0: None`, `1: Sub`, `2: Up`, `3: Average`, `4: Paeth`), and returns `{ width, height, data: Uint8ClampedArray }`.
  - Also supports `decodeMaskPixels(bytes)` (8-bit grayscale colorType 0, RGB colorType 2, or RGBA colorType 6, non-interlaced) for local `mask_edit` validation without needing Chromium or resvg.
- `alphaBBox(imageData, { emptyBelow = 16 } = {})`:
  - Scans RGBA pixels and computes `{ width, height, totalPixels, emptyBelow, emptyCount, traceCount, partialCount, opaqueCount, minAlpha, maxAlpha, realAlpha, transparentPixelRatio, bbox }` where:
    - `emptyCount`: `a < emptyBelow`
    - `traceCount`: `a > 0 && a < emptyBelow` (surfaces Nano Banana 3's documented `1..5` trace alpha)
    - `partialCount`: `a >= emptyBelow && a < 255`
    - `opaqueCount`: `a === 255`
    - `bbox`: `{ x, y, width, height }` over pixels with `a >= emptyBelow`, or `null` if all pixels are below threshold.
    - `realAlpha`: `minAlpha < 255`.

### 2. `tools/asset-gen-spike/core/redact.mjs` (Extend existing pure Web-Standard ESM)
Preserve all existing exports and add:
- `GEMINI_KEY_RE = /AIza[0-9A-Za-z_-]{30,}/g` and include it in `redactSecrets(text)` so Gemini API keys are scrubbed everywhere (CLI stderr, receipts, ledgers, error excerpts).
- `stripInlineData(obj)`: recursively clones JSON-like values, replacing large base64 `data` fields (when sibling `mime_type` is `image/*` or `type === "image"` and `typeof data === "string"` and `data.length > 64`) with `{ redacted: 'inline_image_base64', byteLength }` (plus `sha256` if caller provides a hash fn) while keeping all non-image metadata intact.

### 3. `tools/asset-gen-spike/core/spend-usd.mjs` (New pure Web-Standard ESM)
Integer micro-USD (`µUSD`) pricing and spend-gate ledger evaluation (zero floating-point drift, zero `node:*`):
- Pricing table constants for `gemini-nano-banana-3` (Standard tier):
  - `INPUT_MICRO_USD_PER_M = 1_500_000` (`$1.50 / 1M`)
  - `TEXT_OUT_MICRO_USD_PER_M = 7_500_000` (`$7.50 / 1M`)
  - `IMAGE_OUT_MICRO_USD_PER_M = 30_000_000` (`$30.00 / 1M`)
  - `IMAGE_OUTPUT_TOKENS = { '1K': 1120, '2K': 1680, '4K': 3780, '8K': 11340 }`
  - `UPSCALE_INPUT_TOKENS = 1120`
  - `THINKING_RESERVE_TOKENS = { minimal: 256, medium: 2048, high: 8192 }` (conservative upper-bound reserve for pre-call budgeting; actual spend is computed from response `usage` when available).
- `estimateJobMicroUsd(job)`: deterministic integer micro-USD upper-bound reserve for `generate`, `layers`, `mask_edit`, `upscale`.
- `actualUsageMicroUsd(usage, { fallbackImageSize, imageCount })`: computes integer micro-USD from API `usage` metadata (falling back conservatively to requested tier when `usage` is omitted).
- `usdToMicroUsd(usd)`: strict finite positive number parser (`"1.50"` or `1.5` -> `1_500_000`), rejects `NaN`, `Infinity`, `<= 0`, booleans.
- `evaluateUsdLedger(rows, capMicroUsd, nextReserveMicroUsd)`:
  - Scans JSONL ledger rows (`event: 'reserve' | 'result' | 'manual_reconcile'`).
  - **Fail-closed on unresolved reserves:** if any `reserve` `attempt_id` has neither a matching `result` nor a matching `manual_reconcile`, returns `{ allowed: false, reason: 'unresolved_reserve', unresolvedAttemptIds }` (blocks all further paid calls until explicitly reconciled).
  - Computes total committed micro-USD = sum of `actual_micro_usd` (or `max(reserve_micro_usd, actual_micro_usd)` when reconciled without actual) for completed attempts + `nextReserveMicroUsd`.
  - Rejects if `projectedMicroUsd > capMicroUsd`.

### 4. `tools/asset-gen-spike/core/nano-banana.mjs` (New pure Web-Standard ESM)
Pure job admission, request builder, and response parser for `gemini-nano-banana-3`:
- Constants: `NANO_BANANA_MODEL = 'gemini-nano-banana-3'`, `INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'`, `API_REVISION = '2026-05-20'`, `ASPECT_RATIOS` (all 14), `IMAGE_SIZES` (`1K, 2K, 4K, 8K`), `UPSCALE_SIZES` (`2K, 4K, 8K`), `THINKING_LEVELS` (`minimal, medium, high`), `FORBIDDEN_KEYS` (`max_output_tokens, temperature, top_p`).
- `validateJob(job, { inputMeta } = {})`:
  - Rejects unknown modes (only `generate`, `layers`, `mask_edit`, `upscale`), forbidden keys (top-level or nested under `generation_config`), unsafe job `id` (same strict `^[a-zA-Z0-9._-]+$` / no path traversal rule as `core/jobs.mjs`), invalid `aspect_ratio`, invalid `image_size`, invalid `thinking_level`.
  - Mode-specific admission rules:
    - `generate`: non-empty `prompt`; rejects `background: "transparent"` with `mime_type: "image/jpeg"`.
    - `layers`: non-empty `prompt`; requires `mime_type: "image/png"` (default); forbids `background: "opaque"` or `"transparent"` (allows omitted or `"auto"`); forces `thinking_level: "high"`; requires `max_layers` integer in `1..8` (default `6`).
    - `mask_edit`: non-empty `prompt`, `base_image` path, `mask_image` path; validates `inputMeta.base` and `inputMeta.mask` (mask is PNG, exact width/height match with base, base `>= 512x512`, `<= 4096` patches of `32x32`, aspect ratio `<= 8:1`, mask has `>= 1` white editable pixel `> 127` and `>= 1` black preserved pixel `<= 127` — wait: docs require `>= 1` white pixel; all-white mask is valid per docs, all-black mask `0` white pixels is rejected!).
    - `upscale`: `images` array length `1..14`, FORBIDS `prompt` and `aspect_ratio`, requires `image_size` in `['2K', '4K', '8K']`, validates each input image dimensions (`16..16384` per side, total pixels `<= 8192*8192`, aspect ratio `1:8..8:1`), and for `8K` enforces `ceil(w/32) * ceil(h/32) > 2048 || Math.max(w, h) >= 4096`.
- `buildInteractionRequest(job, { encodedInputs = [] } = {})`:
  - Emits exact `v1beta` Interactions API JSON body and required headers (`Content-Type`, `Api-Revision: 2026-05-20`; `x-goog-api-key` injected ONLY in the Node transport layer so core never handles secrets).
  - Places `thinking_level` strictly inside `generation_config`.
  - Computes recommended `timeoutMs` (`>= 300_000` for `layers` and `4K`/`8K` `upscale`, `180_000` otherwise).
- `parseInteractionResponse(doc, { mode, expectedMimeType } = {})`:
  - Extracts images from `steps[]` (`type === 'model_output'` -> `content[]` `type === 'image'`) and also handles single-image convenience shape `output_image` if returned.
  - Validates non-empty base64 payload, MIME type match (if PNG requested, rejects JPEG), extracts `interaction_id`, `usage`, and any text notes.
  - For `layers`, enforces `>= 2` returned PNGs (warns if outside 3–6) and checks all layers share identical width/height once decoded.
- `decodeBase64Bytes(b64)`: pure Web-Standard strict base64 decoder (`atob` + `Uint8Array`, rejects whitespace/corrupt padding).

### 5. `tools/asset-gen-spike/node/png-ingest.mjs` (New Node 22 Adapter)
Pre-ingest derivative pipeline bridging Gemini/external PNGs into strict `inspectPng()` compatibility:
- Exports `ingestPngFile({ inputPath, outputPath, emptyBelow = 16, requireAlpha = false })` and CLI entrypoint (`node tools/asset-gen-spike/node/png-ingest.mjs --in <raw.png> --out <clean.png> [--require-alpha] [--empty-below 16]`).
- Rejects symlink escapes / oversized files (`> 64 MiB`), runs `normalizeCriticalChunks(rawBytes)`, verifies the normalized bytes against **unchanged** `inspectPng` imported from `../../spike/assets.mjs`, decodes RGBA via `decodeRgba8`, computes `alphaBBox(..., { emptyBelow })`, refuses if `requireAlpha && !bbox.realAlpha`, writes atomically (`tmp` + `renameSync`), and returns structured provenance metadata (`rawSha256`, `normalizedSha256`, `strippedChunks`, `width`, `height`, `alphaStats`).

### 6. `tools/asset-gen-spike/node/nano-banana.mjs` (New Node 22 CLI Adapter)
Fail-closed CLI supporting 4 subcommands: `plan`, `run`, `reconcile`, `selftest`:
- **Offline by default:** `plan` validates jobs, checks local `base_image`/`mask_image`/`upscale` inputs, prints exact request shape (with base64 stripped) and integer µUSD cost estimate, and makes **zero** network calls.
- **Strict live gate (`run`):** refuses (exit `4`) unless ALL of `--live`, `--cap-usd <N>`, `--ledger <path>`, and non-empty `process.env.GEMINI_API_KEY` are provided.
- **Concurrency & spend discipline:**
  - Acquires exclusive `O_EXCL` lock via existing `node/lock.mjs` (`acquireLock`/`updateLock`/`releaseLock`) next to the ledger before reading ledger or dispatching.
  - Refuses if ledger has any unresolved `reserve` row (exit `4`, pointing operator to `reconcile`).
  - Appends `reserve` JSONL row (fsynced / flushed) BEFORE calling `fetch(INTERACTIONS_ENDPOINT, { signal: AbortSignal.timeout(timeoutMs), headers: { 'x-goog-api-key': apiKey, ... } })`.
  - **Zero automatic retries:** on timeout/network ambiguity, keeps the `reserve` unresolved so subsequent invocations fail closed until operator explicitly runs `reconcile --ledger <path> --attempt <id> --note "..." [--actual-usd <N>]`.
  - On HTTP response: scrubs secrets & inline base64 before writing redacted receipt JSON; decodes returned PNGs; for PNG outputs runs `normalizeCriticalChunks` + unchanged `inspectPng` + `decodeRgba8` + `alphaBBox`; writes outputs atomically; records `result` JSONL row with actual/estimated µUSD and `provenance.json` entry.
- **`selftest`:** runs completely offline with an injected fake `fetchFn` (zero network, zero real `GEMINI_API_KEY` required) covering 17+ red/green controls + 3 mutation checks (verifying a broken guard actually flips the control red).

### 7. Verification & Regression Suites (Zero Test-Budget Raise)
- **`tools/asset-gen-spike/verify.mjs`:**
  - Existing Step 1 automatically scans all new `core/*.mjs` files (`spend-usd.mjs`, `nano-banana.mjs`, updated `png.mjs`, `redact.mjs`) for zero `node:*` / `Buffer` / `process.` / `require(`.
  - Extend Step 2b with **R1–R15 PNG/Alpha/Normalizer red & green controls**:
    - Synthesized valid 3-chunk RGBA PNG passes `normalizeCriticalChunks` + `inspectPng`.
    - PNG with `sRGB` + `pHYs` + `tEXt` + `caBX` fails raw `inspectPng`, succeeds after `normalizeCriticalChunks`, and normalized output passes unchanged `inspectPng`.
    - PNG with `iCCP` is **refused** by `normalizeCriticalChunks`.
    - PNG with `tRNS` on colorType 6 is **refused** by `normalizeCriticalChunks`; `tRNS` on indexed/RGB is detected by `inspectPngHeader().hasTrns`.
    - PNG with corrupted chunk CRC or truncated `IDAT` or interlaced (`interlaceMethod === 1`) or non-RGBA (`colorType === 2`) is **refused**.
    - All 5 PNG scanline filters (`None`, `Sub`, `Up`, `Average`, `Paeth`) decode pixel-identically to known RGBA test matrices.
    - Decompression bomb (highly compressible zero-filled stream exceeding `maxInflatedBytes`) is **refused** before allocating runaway memory.
    - `alphaBBox` with `emptyBelow = 16` counts trace alpha (`1..5`) in `traceCount` and excludes it from `bbox`, while keeping pixels `>= 16` inside `bbox`, and reports `realAlpha: false` on opaque-only RGBA.
    - `GEMINI_KEY_RE` and `stripInlineData` scrub keys and base64 payloads without leaking into receipts.
  - Add Step 5 calling `runSelftest()` from `node/nano-banana.mjs`:
    - All 4 modes (`generate`, `layers`, `mask_edit`, `upscale`) request-schema verification (exact `generation_config.thinking_level`, no top-level `thinking_level`, no forbidden keys).
    - Red controls: `background: "transparent"` + `image/jpeg` refused; `max_output_tokens`/`temperature`/`top_p` refused; `upscale` with `prompt` or `aspect_ratio` refused; `upscale` to `8K` from `1024x1024` (below 2048-patch threshold) refused while `2048x2048` (4096 patches) allowed; `mask_edit` dimension mismatch or all-black mask refused; missing `--live` / `--cap-usd` / `GEMINI_API_KEY` refused with 0 fetch calls; cap exceeded refused with 0 fetch calls; unresolved reserve blocks next run until `reconcile`; timeout leaves reserve unresolved and blocks retry; opaque PNG returned for `background: "transparent"` flagged/failed (`realAlpha: false`); lock contention fails closed; key & base64 never appear in ledger or receipt; 3 self-check mutation tests proving broken guards fail.
- **`tools/spike/test/canaries.test.mjs`:**
  - Add 1 assertion inside existing PNG validation block (around line 283, 0 new `test()` calls) verifying `inspectPng` still rejects a PNG carrying an ancillary `sRGB` chunk (proving the immutable renderer boundary stays strict).

### 8. Documentation & Governance
- **`SOP.md`:** Add a row to the method table for `Gemini Interactions API (gemini-nano-banana-3, tools/asset-gen-spike/node/nano-banana.mjs)` with status **`UNVERIFIED (offline code only; live pixel proof pending)`**, noting native RGBA `background: "transparent"`, `alpha < 16` trace-alpha guidance, integer µUSD spend gate, and explicit requirement to pass live pixel proof before switching status to `GO` or authoring `skills/gemini-image/SKILL.md`.
- **`tools/asset-gen-spike/REPORT.md`:** Document the Nano Banana 3 modules, PNG critical-chunk normalizer, pure-ESM `DecompressionStream` RGBA decoder, and offline verification evidence.
- **`CHANGELOG.md`:** Append dated entry under `Unreleased` summarizing GH-126.

## Alternatives Rejected & Rollback / Containment

- **Rejected Alternative 1 — Relaxing `tools/spike/assets.mjs` `inspectPng` to ignore ancillary chunks:** Rejected because `tools/spike/assets.mjs` is SHA-256 pinned in 23 immutable `tools/catalog.sql` rows; editing it breaks `node tools/catalog.mjs verify` and forces version bumps across all 4 published recipes. Pre-ingest normalization preserves catalog immutability and guarantees strict 3-chunk PNGs everywhere.
- **Rejected Alternative 2 — Adding `@google/genai` npm dependency:** Rejected per `/ponytail` and `package.json` hygiene. Node 22 ships native `fetch` + `AbortSignal.timeout`, and the `v1beta/interactions` REST schema is 1 endpoint with 3 headers. Zero new dependencies keeps `pnpm-lock.yaml`, `Dockerfile`, and LTVera sync surface untouched.
- **Rejected Alternative 3 — Using `@resvg/resvg-js` or Playwright Chromium to inspect PNG alpha inside `core/`:** Rejected because `core/` must have zero Node/native dependencies for browser/Vite portability; Web-Standard `DecompressionStream('deflate')` + 5-filter PNG decoder is ~110 lines, deterministic, bomb-guarded, and works identically in Node 22 and browsers.
- **Rollback / Containment:** Reverting the single feature branch (or deleting the additive files under `tools/asset-gen-spike/` and reverting the 1-line canary assertion + doc edits) restores base `c76f48b` with zero data migration or catalog impact.

## Acceptance Criteria (Falsifiable)

1. `node tools/asset-gen-spike/verify.mjs` exits `0` offline (zero network, zero API key):
   - Step 1 confirms 0 `node:*` / `Buffer` / `process.` / `require(` violations across all `core/*.mjs` files (including new `spend-usd.mjs` and `nano-banana.mjs`).
   - Step 2b passes R1–R15 PNG/normalizer/filter/bomb/alphaBBox/redaction controls, proving a raw PNG with `sRGB`/`pHYs`/`tEXt` fails `inspectPng` before normalization and passes unchanged `inspectPng` after `normalizeCriticalChunks`.
   - Step 5 passes all `nano-banana.mjs selftest` controls and mutation checks, proving every invalid request, cap overrun, unresolved reserve, timeout, opaque-when-transparent response, and secret/base64 leak is rejected.
2. `node tools/catalog.mjs verify` exits `0` (all 23 catalog-pinned hashes unchanged).
3. `pnpm test` exits `0` with `test-budget.json` untouched (`testFiles: 1`, `tests: 4`, `maxSeconds: 120`, `ciWorkflows: 1`).
4. `utils/pdda/pdda.sh run` exits `0` and `releases_app.py check` passes clean.
5. Public repo hygiene: `git grep -I "$HOME"` is empty; no API keys, emails, or signed URLs committed; `git diff -- tools/spike/assets.mjs tools/request.mjs tools/catalog.sql Dockerfile package.json test-budget.json` is empty.
