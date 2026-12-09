---
gh_issue: 126
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/126
title: "Support Gemini Nano Banana 3 (gemini-nano-banana-3) native alpha, hard-mask editing, and layered asset workflows"
goal: "Add an offline-verified, runtime-agnostic Gemini Nano Banana 3 provider core, USD budget-gated Node CLI adapter, and strict PNG critical-chunk normalizer/alpha-bbox pipeline under tools/asset-gen-spike/ without mutating catalog-pinned renderer files or raising test-budget.json."
owner: Antigravity
status: "Completed — Phase 0/1 merged (PR #127) and live pixel spike passed; SOP.md graduated to GO & skills/gemini-image/SKILL.md shipped"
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
| PR #127 merged into `main` (`2b152fa`); 4-call live pixel spike passed ($0.231847 / $0.50 cap; 6/6 `caBX`-normalized PNGs passed `inspectPng`, `inspect-alpha.mjs`, and dark/light visual halo review); graduated `SOP.md` to **GO**, authored `skills/gemini-image/SKILL.md`, and recorded receipts in `TESTS-RESULTS/2026-12-08+GH-126/live-spike.md`. | Close #126 on PR merge and execute downstream vendored sync in `BinoidCBD/LTVera-Pandas#1511`. |

## Asks

1. Support **Gemini Nano Banana 3 (`gemini-nano-banana-3`)** authoring workflows on the asset-generation side (`tools/asset-gen-spike/`), keeping rendering 100% offline, deterministic, and zero-network:
   - Native RGBA transparency (`response_format: { type: "image", background: "transparent"|"opaque"|"auto", mime_type: "image/png"|"image/jpeg", aspect_ratio, image_size }`).
   - Full-canvas registered **layer decomposition** (`steps[]` extraction of 2–8 PNGs, expected 3–6, with `generation_config.thinking_level: "high"`).
   - **Hard mask-based editing** (`annotations: [{ type: "image_metadata", reference_type: "base_image" | "mask" }]`, lossless opaque-grayscale PNG mask matching base pixel dimensions, white `> 127` editable, black `<= 127` preserved).
   - **Direct upsampling** (`generation_config.image_config.task: "upscale"` to `2K`, `4K`, or `8K` with image-only input and strict patch/dimension validation).
   - Full Nano Banana 3 **aspect ratios** (`1:1, 1:4, 1:8, 2:3, 3:2, 3:4, 4:1, 4:3, 4:5, 5:4, 8:1, 9:16, 16:9, 21:9`) and **resolutions** (`1K, 2K, 4K, 8K`).
2. Bridge Gemini-generated PNGs cleanly into the strict renderer contract (`tools/spike/assets.mjs` `inspectPng` requires exactly 3-chunk `IHDR`/`IDAT`/`IEND`, 8-bit non-interlaced RGBA, `width * height <= 16,777,216`, and file size `<= 5 MiB`) without mutating any catalog-pinned file (`tools/catalog.sql`), while separating raw authoring output (`<= 8192x8192`) from optional renderer-compatible derivatives (`<= 4096x4096`, `<= 5 MiB`).
3. Measure and report Nano Banana 3's documented trace-alpha pixels (`alpha 1..5`, docs recommend `alpha < 16` empty threshold) so tight-bbox and alpha verification are deterministic and honest.
4. Enforce fail-closed USD budget gating (integer micro-USD ledger, explicit `--live` + `--cap-usd` + `--ledger` + `GEMINI_API_KEY`, pre-fetch reserve, zero auto-retry on ambiguous timeout, exclusive `O_EXCL` lock (strict fail-closed; quiescent manual dead-lock maintenance), secret/inline-base64 redaction).
5. Document the new provider honestly in `SOP.md`, `tools/asset-gen-spike/REPORT.md`, and `CHANGELOG.md` without prematurely claiming live pixel proof or provider-enforced thinking-token caps.

## Deferred / Out of Scope (Explicit Non-Goals)

- **Zero live paid Gemini API calls in this PR:** Phase 0/1 ships an offline-verified code foundation only. `SOP.md` explicitly records `gemini-nano-banana-3` as `UNVERIFIED (offline code only; live pixel proof pending)` until an operator-authorized live spike proves real RGBA alpha via `inspect-alpha.mjs` / `decodeRgba8`.
- **No `skills/gemini-image/SKILL.md` in this PR:** Deferred until after a live pixel spike passes, matching `SOP.md`'s rule ("The setting is not proof") and the `higgsfield-cli` precedent.
- **No edits to catalog-pinned files or immutable contracts:** `tools/spike/assets.mjs` (SHA-256 pinned in 23 `tools/catalog.sql` rows across all 4 published recipes), `tools/request.mjs`, `tools/recipes/*`, `tools/catalog.sql`, `Dockerfile`, `package.json`, and `test-budget.json` remain untouched.
- **No `test-budget.json` ratchet raise and no new `*.test.mjs` / `test()` calls:** `testFiles` stays `1`, `tests` stays `4`, `maxSeconds` stays `120`, `ciWorkflows` stays `1`.
- **No silent downsampling:** Outputs exceeding renderer limits (`> 16,777,216` px such as square `8K` `8192x8192`, or `> 5 MiB`) are preserved as valid raw authoring outputs with `rendererCompatible: false` rather than silently resized.
- **Deferred Nano Banana 3 features:** Batch API (`50%` discount async batches), `svg_layering` / `SVG_LAYERING`, dense visual perception (`media_resolution`), multi-turn `previous_interaction_id` chaining, Google Search grounding tools, and `gemini-3-pro-image` (legacy Nano Banana Pro, no native alpha).
- **LTVera Pandas downstream sync:** Tracked separately in `BinoidCBD/LTVera-Pandas#1511`; no files outside this repo are modified.

## Rating (2026-12-08)

`rated 60/30/50/55` —
- **Priority (`pri: 60`):** Operator requested standalone Layout Engine implementation now to unblock native RGBA / layer / mask authoring workflows and the subsequent LTVera Pandas `#1511` sync.
- **Severity (`sev: 30`):** Additive provider & pre-ingest PNG normalization capability; no defect or regression in existing offline renderer or Higgsfield CLI / OpenAI paths.
- **Appeal (`appeal: 50`):** Neutral (no explicit numeric score supplied by operator).
- **Effort/cheapness (`effort: 55`):** Medium-bounded additive change (~950–1,150 LOC across pure Web-Standard `core/` modules, Node 22 CLI + PNG normalizer adapters, offline red/green controls in `verify.mjs`, 1 assertion in `canaries.test.mjs`, and governance docs).
- **Recurrence:** Verified via `gh issue list -R HiQS-Labs/XYZ-layout-engine --state all --limit 50` (querying `gemini|nano.?banana`): 0 prior issues in the last 14 days vs preceding 14 days (only `#126`, created `2026-12-08T23:08:54Z`).

## Grounded Recon (Base `c76f48b`)

### Repository Constraints Verified
1. **Catalog immutability (`tools/catalog.sql`, `tools/catalog.mjs`):**
   - `tools/spike/assets.mjs` (`inspectPng`) is SHA-256 pinned in 23 rows across all 4 published recipes (`nutrition`, `solar-system`, `recursive-process`, `design-intake`), protected by `files_no_update` SQLite trigger (`tools/catalog.sql:12-13`).
   - `inspectPng` (`tools/spike/assets.mjs:10-38`) strictly accepts only 8-bit, colorType 6 (RGBA), non-interlaced PNGs containing ONLY `IHDR`, `IDAT`, `IEND` chunks, with `width * height <= LIMITS.assetPixels` (`16,777,216` at `tools/request.mjs:7`), and `assets.mjs:52` enforces a `5 MiB` read cap.
   - Therefore, PNG normalization happens at **pre-ingest** (`tools/asset-gen-spike/core/png.mjs` + `node/png-ingest.mjs`) without editing `tools/spike/assets.mjs`, and explicitly distinguishes **raw authoring outputs** (up to `8192x8192`) from **renderer-compatible derivatives** (`<= 16,777,216` px and `<= 5 MiB`).
2. **Zero-Node Static Scan (`tools/asset-gen-spike/verify.mjs:21-40`):**
   - Every top-level `.mjs` file under `tools/asset-gen-spike/core/` is scanned line-by-line and fails if any non-comment line contains `node:*`, unadorned Node built-in imports, `require(`, `process.`, or `Buffer` (including in inline trailing comments).
   - Pure core modules use only Web Standards (`Uint8Array`, `DataView`, `TextEncoder`, `DecompressionStream('deflate')`, `atob`/`btoa`, `crypto.subtle`, `URL`).
3. **Test Budget Ratchet (`test-budget.json` & `tools/spike/test/run.mjs`):**
   - `testFiles: 1`, `tests: 4`, `maxSeconds: 120`, `ciWorkflows: 1`.
   - Offline verification belongs in `tools/asset-gen-spike/verify.mjs` (neither `*.test.mjs` nor under `test/`).
   - Existing `tools/spike/test/canaries.test.mjs:279-283` validates `inspectPng`; adding one assertion inside that existing `test()` block adds 0 new tests while proving `inspectPng` rejects ancillary `sRGB` chunks.
4. **Existing Asset-Gen Spike Patterns (`tools/asset-gen-spike/`):**
   - `core/json.mjs`, `core/redact.mjs`, `core/png.mjs`, `core/spend-gate.mjs`, `node/higgsfield-cli.mjs`.
   - `node/lock.mjs:4` exports **only** `acquireLock(lockPath)`, returning a handle `{ lockPath, registerAttempt(attemptId), release() }` (or `null` on `EEXIST`). Verified by clone probe: `SIGKILL` leaves `<lockPath>` on disk and blocks contenders fail-closed.
5. **LTVera Downstream Seam:**
   - LTVera's `scripts/sync_xyz_layout_engine.sh` mirrors `tools/` wholesale and patches exact lines in `Dockerfile`. Keeping `Dockerfile`, `tools/spike/assets.mjs`, and existing exports intact preserves clean downstream sync for `#1511`.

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
  - `background: "transparent"` + `mime_type: "image/jpeg"` is invalid (`400 INVALID_ARGUMENT`); rejected locally before any network call.
  - Empty areas in transparent PNGs can carry trace alpha (`1..5`); docs recommend thresholding `alpha < 16` as empty for tight bounding boxes.
- **Thinking level (`generation_config.thinking_level`):** `"minimal" | "medium" | "high"` (default `"medium"`). Always placed inside `generation_config` (never top-level).
- **Forbidden / unsupported parameters:** Reject `max_output_tokens` (unsupported on Interactions image generation; does not cap billed output and causes failures), `temperature`, and `top_p`.
- **Layer decomposition (`mode: "layers"`):**
  - Omit `background` or use `"auto"`, require `mime_type: "image/png"`, set `generation_config: { thinking_level: "high" }`, client timeout `>= 300s`.
  - Admit `max_layers` as integer `2..8` (default `6`), matching the response validator's minimum of `2` returned PNGs (`steps[]` entries with `step.type === "model_output"` -> `content[]` `type === "image"`). Emit a non-fatal warning if returned count is outside `3..6`.
  - **Pricing & reserve honesty:** Reserve `max_layers` images (at least `2`, default `6`), never fewer than the minimum valid response (`2`).
- **Hard mask-based editing (`mode: "mask_edit"`):**
  - `input` array includes base image with `annotations: [{ type: "image_metadata", reference_type: "base_image" }]`, mask PNG with `annotations: [{ type: "image_metadata", reference_type: "mask" }]`, plus text instruction.
  - **Single unambiguous local mask admission predicate:**
    1. Mask MUST be a non-interlaced 8-bit PNG in colorType `0` (grayscale), `2` (RGB), or `6` (RGBA).
    2. Exact pixel dimensions matching base image; base dimensions `>= 512x512`, `<= 4096` patches of `32x32` (`ceil(w/32) * ceil(h/32) <= 4096`), and aspect ratio `<= 8:1`.
    3. Every pixel MUST be opaque (for colorType `6`, `a === 255` for all pixels; transparent mask pixels are explicitly rejected).
    4. Every pixel MUST be grayscale (`r === g && g === b` for colorTypes `2` and `6`; non-grayscale colored pixels like `[255, 0, 0, 255]` are explicitly rejected to eliminate red-channel vs luminance ambiguity).
    5. Threshold the grayscale sample `v`: `v > 127` is editable (white), `v <= 127` is preserved (black). Require `editablePixels >= 1`. **All-white masks are admitted; all-black masks (`editablePixels === 0`) are rejected.**
- **Direct upsampling (`mode: "upscale"`):**
  - `generation_config: { image_config: { task: "upscale" } }`, image-only `input` (1–14 images, NO text prompt, NO `aspect_ratio`, NO tools/thinking effect).
  - Target `image_size`: `"2K" | "4K" | "8K"`.
  - Input limits: each side `16..16384` px, total pixels `<= 8192 * 8192`, aspect ratio `1:8..8:1`.
  - `8K` upscale requires `2K`-tier input: `ceil(w/32) * ceil(h/32) > 2048` OR `Math.max(w, h) >= 4096`; smaller inputs must upscale to `2K` first.
  - Client timeout `>= 300s` for `4K` and `8K`.
- **Standard-tier USD pricing & honest budgeting (exact integer micro-USD, `1 USD = 1_000_000 µUSD`):**
  - Documented Standard rates (from `gemini-nano-banana-3` docs):
    - Input (text/image): `$1.50 / 1M` tokens (`Math.ceil(tokens * 1.5)` µUSD).
    - Text & thinking output: `$7.50 / 1M` tokens (`Math.ceil(tokens * 7.5)` µUSD).
    - Image output: `$30.00 / 1M` tokens (`30 µUSD` per token): `1K` (`1,120` tok = `33,600 µUSD`), `2K` (`1,680` tok = `50,400 µUSD`), `4K` (`3,780` tok = `113,400 µUSD`), `8K` (`11,340` tok = `340,200 µUSD`).
    - Upscale input image: `1,120` tokens per image (`1,680 µUSD`).
  - **Honest scope of budget enforcement:** Because the Interactions API does not support `max_output_tokens`, **neither image count in `layers` nor thinking tokens are provider-capped**. Therefore:
    - `estimateJobMicroUsd(job)` computes a **conservative pre-call planning reserve** covering:
      1. Estimated input tokens (`Math.ceil(promptChars / 4)` + `1,120` per input image),
      2. Requested/expected output images (`1` for `generate`/`mask_edit`, `images.length` for `upscale`, `max_layers` `[2..8, default 6]` for `layers`), and
      3. Planning-reserve thinking/text overhead (`THINKING_ESTIMATE_TOKENS = { minimal: 512, medium: 2048, high: 8192 }`, explicitly labeled an estimate, NOT a provider-enforced cap).
    - Post-response accounting computes actual µUSD from `usage` when present; if `usage` is missing or incomplete, the ledger retains **`Math.max(reserve_micro_usd, computed_image_and_input_micro_usd)`** (never silently drops to a smaller fallback).
    - If actual spend exceeds `--cap-usd` on a completed call, the ledger records the true actual spend and subsequent calls are refused immediately (`projectedMicroUsd > capMicroUsd`).
    - Both the CLI help/stderr and `SOP.md` explicitly state that `--cap-usd` is a **local planning & post-call reconciliation budget**, not a provider-enforced hard billing ceiling.

## Detailed Design & File Plan

### 1. `tools/asset-gen-spike/core/png.mjs` (Extend existing pure Web-Standard ESM)
Preserve existing `inspectPngHeader`, `crc32`, `inspectAlphaFromImageData` exports unchanged (backwards-compatible), and extend with:
- `inspectPngHeader(bytes)`: also populate `hasTrns: boolean` by scanning chunks for `tRNS` (while preserving all existing fields).
- `readPngChunks(bytes, { maxBytes = 64 * 1024 * 1024 } = {})`: strict signature check, bounds-checked chunk walking, per-chunk CRC-32 verification, `IHDR` first, `IEND` last, no trailing garbage.
- `normalizeCriticalChunks(bytes)`:
  - Validates 8-bit, colorType `6` (RGBA), compression `0`, filter `0`, interlace `0`, `width > 0`, `height > 0`, at least one `IDAT`.
  - **Refuses** `iCCP` (ICC color profile — stripping silently shifts colors), `tRNS` on colorType `6` (invalid per PNG spec), and any unrecognized **critical** chunk (bit 5 of first type byte is 0).
  - **Strips** safe ancillary metadata chunks (`sRGB`, `gAMA`, `cHRM`, `pHYs`, `tEXt`, `iTXt`, `zTXt`, `tIME`, `bKGD`, `caBX`, `eXIf`, etc. — any chunk where bit 5 of byte 0 is 1, except `iCCP`).
  - Re-emits a canonical 3-chunk-type PNG (`IHDR`, original `IDAT` chunk(s) verbatim, `IEND`) with freshly verified CRCs and returns `{ bytes, strippedChunks, width, height }`.
- `async decodeRgba8(bytes, { maxPixels = 67_108_864, maxInflatedBytes = 270_000_000 } = {})`:
  - Checks `width * height <= maxPixels` and `expectedInflated = height * (1 + width * 4) <= maxInflatedBytes` **before** inflating or allocating pixel buffers.
  - Uses Web-Standard `DecompressionStream('deflate')` (RFC 1950 zlib stream, which is what PNG `IDAT` carries; zero `node:zlib`, zero `Buffer`) with streaming chunk-by-chunk byte-cap enforcement (`totalBytes > expectedInflated || totalBytes > maxInflatedBytes` aborts immediately before allocating full output).
  - Supports multi-`IDAT` concatenation, verifies exact decompressed length `height * (1 + width * 4)`, reconstructs all 5 PNG scanline filters (`0: None`, `1: Sub`, `2: Up`, `3: Average`, `4: Paeth`), and returns `{ width, height, data: Uint8ClampedArray }`.
- `async decodeMaskPng(bytes, { maxPixels = 16_777_216 } = {})`:
  - Pure Web-Standard decoder for non-interlaced 8-bit PNG masks in colorTypes `0` (grayscale, 1 Bpp), `2` (RGB, 3 Bpp), and `6` (RGBA, 4 Bpp).
  - Validates opacity (`a === 255` for colorType `6`) and grayscale uniformity (`r === g && g === b` for colorTypes `2`/`6`) across every pixel, returning `{ width, height, colorType, editablePixels, preservedPixels, totalPixels }`.
- `alphaBBox(imageData, { emptyBelow = 16 } = {})`:
  - Scans RGBA pixels and returns `{ width, height, totalPixels, emptyBelow, emptyCount, traceCount, partialCount, opaqueCount, minAlpha, maxAlpha, realAlpha, transparentPixelRatio, bbox }` (`emptyCount`: `a < emptyBelow`, `traceCount`: `a > 0 && a < emptyBelow`, `partialCount`: `a >= emptyBelow && a < 255`, `opaqueCount`: `a === 255`, `bbox`: `{ x, y, width, height }` over `a >= emptyBelow` or `null`, `realAlpha`: `minAlpha < 255`).

### 2. `tools/asset-gen-spike/core/redact.mjs` (Extend existing pure Web-Standard ESM)
Preserve all existing exports and add:
- `GEMINI_KEY_RE = /(?<![0-9A-Za-z_-])AIza[0-9A-Za-z_-]{30,}(?![0-9A-Za-z_-])/g` (alphabet lookarounds instead of ``, so hyphen-terminated keys like `"AIza" + "-".repeat(35)` are fully redacted while ordinary words remain untouched). Include `GEMINI_KEY_RE` in `redactSecrets(text)`.
- `redactLiteralSecret(text, secret)`: exact literal secret replacement helper used at the Node boundary to scrub the injected `GEMINI_API_KEY` even if a non-standard key shape is used.
- `stripInlineData(obj)`: recursively clones JSON-like values, replacing base64 image payloads (`typeof v.data === 'string' && v.data.length > 64` inside objects with `type === 'image'` or `mime_type` starting with `image/`) with `{ redacted: 'inline_image_base64', byteLength }` while keeping all metadata intact.

### 3. `tools/asset-gen-spike/core/spend-usd.mjs` (New pure Web-Standard ESM)
Integer micro-USD (`µUSD`) planning-reserve estimation and ledger evaluation (zero `node:*`):
- Pricing constants (`INPUT_MICRO_USD_PER_M = 1_500_000`, `TEXT_OUT_MICRO_USD_PER_M = 7_500_000`, `IMAGE_OUT_MICRO_USD_PER_M = 30_000_000`, `IMAGE_OUTPUT_TOKENS = { '1K': 1120, '2K': 1680, '4K': 3780, '8K': 11340 }`, `UPSCALE_INPUT_TOKENS = 1120`, `THINKING_ESTIMATE_TOKENS = { minimal: 512, medium: 2048, high: 8192 }`).
- `estimateJobMicroUsd(job)`: returns `{ reserveMicroUsd, breakdown: { inputMicroUsd, thinkingEstimateMicroUsd, imageOutputMicroUsd, expectedImages }, isHardProviderCap: false }`.
- `actualUsageMicroUsd(usage, { reserveMicroUsd, fallbackImageSize, imageCount, inputImageCount, promptChars })`: computes actual integer µUSD when `usage` provides token counts; when `usage` is absent/incomplete, returns `Math.max(reserveMicroUsd, computedFallbackMicroUsd)` so missing telemetry never undercounts spend.
- `usdToMicroUsd(usd)`: strict finite positive number parser (`> 0`, finite, non-boolean).
- `evaluateUsdLedger(rows, capMicroUsd, nextReserveMicroUsd)`:
  - Scans JSONL rows (`event: 'reserve' | 'result' | 'manual_reconcile'`).
  - Fail-closed if any `reserve` `attempt_id` lacks a matching `result` or `manual_reconcile` (`allowed: false, reason: 'unresolved_reserve', unresolvedAttemptIds`).
  - Sums committed µUSD across settled attempts (`result` or `manual_reconcile`, using `actual_micro_usd` when present else `reserve_micro_usd`) and rejects if `committedMicroUsd + nextReserveMicroUsd > capMicroUsd`.

### 4. `tools/asset-gen-spike/core/nano-banana.mjs` (New pure Web-Standard ESM)
Pure job admission, request builder, and response parser for `gemini-nano-banana-3`:
- Constants: `NANO_BANANA_MODEL = 'gemini-nano-banana-3'`, `INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'`, `API_REVISION = '2026-05-20'`, `ASPECT_RATIOS` (all 14), `IMAGE_SIZES` (`1K, 2K, 4K, 8K`), `UPSCALE_SIZES` (`2K, 4K, 8K`), `THINKING_LEVELS` (`minimal, medium, high`), `FORBIDDEN_KEYS` (`max_output_tokens, temperature, top_p`), `RENDERER_MAX_PIXELS = 16_777_216`, `RENDERER_MAX_BYTES = 5 * 1024 * 1024`.
- `validateJob(job, { inputMeta } = {})`: enforces all mode-specific rules (`generate`, `layers` with `max_layers` integer `2..8` default `6`, `mask_edit` with the single unambiguous opaque-grayscale predicate, `upscale` with `2K|4K|8K`, no prompt/aspect_ratio, `8K` 2K-tier patch/side check).
- `buildInteractionRequest(job, { encodedInputs = [] } = {})`: builds exact `v1beta` Interactions JSON body with `generation_config.thinking_level` (never top-level), headers (`Content-Type`, `Api-Revision`), and `timeoutMs` (`>= 300_000` for `layers` and `4K`/`8K` `upscale`, `180_000` otherwise).
- `parseInteractionResponse(doc, { mode, expectedMimeType } = {})`: extracts images from `steps[]` (`type === 'model_output'` -> `content[]` `type === 'image'`) or single `output_image`, validates MIME match and strict base64, enforces `>= 2` PNGs for `layers` (with non-fatal warning outside `3..6`).
- `decodeBase64Bytes(b64)`: pure Web-Standard strict base64 decoder.

### 5. `tools/asset-gen-spike/node/png-ingest.mjs` (New Node 22 Adapter)
Separates **raw authoring validation** from **renderer-compatible strict ingest**:
- Exports `ingestPngBytes(rawBytes, { emptyBelow = 16, requireAlpha = false, requireRendererCompatible = false })` and `ingestPngFile({ inputPath, outputPath, ... })` plus CLI entrypoint.
- Steps:
  1. Validates raw bytes with `readPngChunks` + `normalizeCriticalChunks` (strips safe ancillary chunks, refuses `iCCP`, `tRNS` on colorType 6, corrupt CRCs, interlaced/non-RGBA).
  2. Decodes RGBA via `decodeRgba8` and computes `alphaBBox(..., { emptyBelow })`; refuses if `requireAlpha && !bbox.realAlpha`.
  3. Checks strict renderer compatibility against unchanged `tools/spike/assets.mjs`:
     - If `width * height <= 16_777_216` AND `normalized.bytes.byteLength <= 5 * 1024 * 1024`: calls unchanged `inspectPng(normalized.bytes)` to prove compatibility -> `rendererCompatible: true`.
     - If `width * height > 16_777_216` (e.g. `8192x8192` square 8K) OR `normalized.bytes.byteLength > 5 * 1024 * 1024`: does **NOT** silently downsample; sets `rendererCompatible: false` with explicit `rendererIncompatibilityReason`. If `requireRendererCompatible` is true, throws a clear error; otherwise succeeds as a valid normalized authoring output with honest provenance.
  4. Writes output atomically (`tmp` + `renameSync`) and returns structured provenance (`rawSha256`, `normalizedSha256`, `strippedChunks`, `width`, `height`, `rendererCompatible`, `rendererIncompatibilityReason`, `alphaStats`).

### 6. `tools/asset-gen-spike/node/nano-banana.mjs` (New Node 22 CLI Adapter)
Fail-closed CLI supporting 4 subcommands: `plan`, `run`, `reconcile`, `selftest`:
- **Single ledger lock identity (`<ledger>.lock`)** shared by BOTH `run` and `reconcile`, using the actual `node/lock.mjs` API: `const lock = acquireLock(lockPath)` -> `lock.registerAttempt(attemptId)` -> `lock.release()`.
- **Offline by default (`plan`):** validates jobs + local mask/upscale files, prints redacted request JSON and integer µUSD reserve breakdown, makes 0 network calls.
- **Strict live gate (`run`):** refuses (exit `4`) unless ALL of `--live`, `--cap-usd <N>`, `--ledger <path>`, and non-empty `GEMINI_API_KEY` are supplied.
- **Crash & timeout semantics:**
  - Acquires `<ledger>.lock` before reading/writing `<ledger>`.
  - Refuses if `<ledger>` has any unresolved `reserve` row (exit `4`).
  - Registers `attemptId` on `lock.registerAttempt(attemptId)` and appends+fsyncs `reserve` JSONL row BEFORE calling `fetch`.
  - **Normal timeout / network error:** `finally { lock.release(); }` releases `<ledger>.lock` cleanly, while the `reserve` row remains unresolved in `<ledger>` so no automatic retry can happen until `reconcile` runs under `<ledger>.lock`.
  - **Hard crash (`SIGKILL` / power loss) — strict fail-closed (no in-CLI lock breaking):** `<ledger>.lock` survives on disk (confirmed by F3 clone probe) and blocks ALL contenders (`run` AND `reconcile`) fail-closed via `acquireLock(lockPath)` without ever deleting, renaming, or stealing `<ledger>.lock` (avoiding the F6 check-then-rename TOCTOU race and matching `tools/asset-gen-spike/verify.mjs:348-379`). When `acquireLock(lockPath)` returns `null`, both `run` and `reconcile` exit `4`, print the exact lock path plus the lock file's recorded `parentPid` / `inFlightAttempts` / `timestamp` (read-only), and instruct the operator to follow the quiescent recovery procedure:
    1. Confirm no `nano-banana.mjs` process is running for `<ledger>` (`ps -p <parentPid>`).
    2. While quiescent, inspect `<ledger>` and move/remove the stale `<ledger>.lock` manually.
    3. Run `reconcile --ledger <path> --attempt <id> --note "..." [--actual-usd <N>]` (which acquires a fresh `<ledger>.lock` via `acquireLock()`, writes+fsyncs `manual_reconcile`, and releases the lock in `finally`).
  - **Deferred:** Automated in-CLI dead-lock breaking is explicitly deferred (out of scope for Phase 0/1).
- **Response handling:**
  - Scrubs secrets (`redactSecrets` + `redactLiteralSecret(text, apiKey)`) and `stripInlineData` before writing redacted receipt JSON or stderr excerpts.
  - For PNG outputs: runs `ingestPngBytes` (`normalizeCriticalChunks` + `decodeRgba8` + `alphaBBox` + unchanged `inspectPng` when within renderer pixel/byte limits). Never discards a valid paid `8K` output — preserves raw/normalized authoring PNG and records `rendererCompatible: false` honestly in provenance.
  - When `background: "transparent"` was requested, marks output failed if `!alphaStats.realAlpha` (`opaque_when_transparent`).
  - For `layers`, verifies all returned layer PNGs have identical `width` and `height`.
- **`selftest`:** runs completely offline with injected fake `fetchFn` (zero network, zero real `GEMINI_API_KEY`) covering all boundary controls + 3 explicit mutation checks (recording exact mutated guard, observed failure message, and restored pass).

### 7. Verification & Regression Suites (Zero Test-Budget Raise)
- **`tools/asset-gen-spike/verify.mjs`:**
  - Step 1 automatically scans every top-level `core/*.mjs` for zero `node:*` / `Buffer` / `process.` / `require(`.
  - Step 2b (R1–R16 PNG/Alpha/Normalizer/Redaction controls):
    - Valid 3-chunk RGBA PNG passes `normalizeCriticalChunks` + unchanged `inspectPng`.
    - PNG with `sRGB` + `pHYs` + `tEXt` + `caBX` fails raw `inspectPng`, succeeds after `normalizeCriticalChunks`, and normalized output passes unchanged `inspectPng`.
    - Multi-`IDAT` split PNG decodes identically and passes `normalizeCriticalChunks` + `inspectPng`.
    - PNG with `iCCP` refused; `tRNS` on colorType 6 refused; `tRNS` on colorType 2/3 detected by `inspectPngHeader().hasTrns`.
    - Corrupt CRC, truncated `IDAT`, interlaced (`interlaceMethod === 1`), non-RGBA (`colorType === 2`) refused.
    - All 5 PNG scanline filters (`None`, `Sub`, `Up`, `Average`, `Paeth`) tested with **non-zero left/up/upper-left neighbor rows** decode pixel-identically.
    - Decompression bomb exceeding `maxInflatedBytes` refused before full allocation.
    - `alphaBBox` (`emptyBelow = 16`) counts trace alpha (`1..5`) in `traceCount`, excludes it from `bbox`, keeps `a >= 16` in `bbox`, and reports `realAlpha: false` on opaque RGBA.
    - Renderer compatibility boundary control: `4096x4096` (within `16,777,216` px & `<= 5 MiB`) -> `rendererCompatible: true` via unchanged `inspectPng`; `8192x8192` (`67,108,864` px) -> valid raw authoring PNG, `rendererCompatible: false` with explicit reason, zero silent downsampling, refused only when `requireRendererCompatible: true`.
    - Redaction controls: `"AIza" + "-".repeat(35)` (hyphen suffix), normal alphanumeric `"AIza..."`, literal injected key scrub, non-secret string unchanged, and `stripInlineData` redacting base64.
  - Step 5 (`node/nano-banana.mjs selftest`):
    - All 4 modes request-schema checks (`generation_config.thinking_level`, no top-level `thinking_level`, no forbidden keys).
    - `max_layers: 1` refused; `max_layers: 2` and default `6` admitted and reserve `>= 2` images; missing `usage` retains `>= reserve_micro_usd`.
    - Mask controls: all-white admitted; all-black refused; colored `[255,0,0,255]` refused; semi-transparent RGBA mask refused; dimension mismatch refused.
    - Upscale controls: `prompt` / `aspect_ratio` refused; `1024x1024 -> 8K` refused; `2048x2048 -> 8K` admitted.
    - Spend & lock controls: missing `--live`/`--cap-usd`/`GEMINI_API_KEY` refused (0 fetch calls); cap exceeded refused (0 fetch calls); unresolved reserve blocks next run; timeout releases lock cleanly while leaving reserve unresolved; `reconcile` under same lock settles unresolved reserve; stale/crashed `<ledger>.lock` blocks BOTH `run` AND `reconcile` with exit `4` without deleting or renaming the lock file (even under concurrent contenders), and after quiescent manual removal of `<ledger>.lock`, `reconcile` acquires the lock cleanly and settles the unresolved reserve; opaque PNG for `background: "transparent"` flagged; 3 explicit mutation checks (each mutates a real guard, asserts failure, restores guard, asserts pass).
- **`tools/spike/test/canaries.test.mjs`:**
  - Add 1 assertion inside existing PNG validation block (`canaries.test.mjs:279-283`, 0 new `test()` calls) verifying unchanged `inspectPng` still rejects a PNG carrying an ancillary `sRGB` chunk.

### 8. Documentation & Governance
- **`SOP.md`:** Add a row to the method table for `Gemini Interactions API (gemini-nano-banana-3, tools/asset-gen-spike/node/nano-banana.mjs)` with status **`UNVERIFIED (offline code only; live pixel proof pending)`**, noting native RGBA `background: "transparent"`, `alpha < 16` trace-alpha guidance, local µUSD planning/reconciliation budget (not a provider-side hard cap), and live pixel proof requirement before switching to `GO` or adding `skills/gemini-image/SKILL.md`.
- **`tools/asset-gen-spike/REPORT.md`:** Document Nano Banana 3 modules, PNG normalizer, Web-Standard `DecompressionStream` RGBA decoder, raw vs renderer-compatible ingest split, and offline verification evidence.
- **`CHANGELOG.md`:** Append dated entry under `Unreleased` summarizing GH-126.

## Alternatives Rejected & Rollback / Containment

- **Rejected Alternative 1 — Relaxing `tools/spike/assets.mjs` `inspectPng`:** Rejected because `tools/spike/assets.mjs` is SHA-256 pinned in 23 immutable `tools/catalog.sql` rows (`files_no_update` trigger). Pre-ingest normalization + raw/renderer-compatible split preserves catalog immutability.
- **Rejected Alternative 2 — Adding `@google/genai` npm dependency:** Rejected per `/ponytail`. Node 22 native `fetch` + `AbortSignal.timeout` covers the single Interactions endpoint with zero new dependencies.
- **Rejected Alternative 3 — Using `@resvg/resvg-js` or Playwright inside `core/`:** Rejected because `core/` must stay zero-Node/Web-Standard portable; `DecompressionStream('deflate')` + 5-filter PNG decoder is ~120 lines and works in Node 22 and browsers.
- **Rollback / Containment:** Reverting the feature branch restores base `c76f48b` with zero catalog or lockfile impact.

## Acceptance Criteria (Falsifiable)

1. `node tools/asset-gen-spike/verify.mjs` exits `0` offline (zero network, zero real API key):
   - Step 1 confirms 0 `node:*` / `Buffer` / `process.` / `require(` violations across all `core/*.mjs`.
   - Step 2b passes R1–R16 PNG/normalizer/multi-IDAT/5-filter/bomb/alphaBBox/4096²-vs-8192²/redaction controls.
   - Step 5 passes all `nano-banana.mjs selftest` controls (including stale-lock fail-closed refusal on both `run` and `reconcile` plus post-quiescent-removal `reconcile`, all-white/all-black/colored/transparent mask controls, `max_layers` bounds, missing-usage reserve retention) and 3 explicit mutation checks.
2. `node tools/catalog.mjs verify` exits `0` (all 23 catalog-pinned hashes unchanged).
3. `pnpm test` exits `0` with `test-budget.json` untouched (`testFiles: 1`, `tests: 4`, `maxSeconds: 120`, `ciWorkflows: 1`).
4. `utils/pdda/pdda.sh run` exits `0` and `releases_app.py check` passes clean.
5. Public repo hygiene: `git grep -I "$HOME"` is empty; no API keys, emails, or signed URLs committed; `git diff --stat origin/main...HEAD -- tools/spike/assets.mjs tools/request.mjs tools/catalog.sql Dockerfile package.json test-budget.json` is empty.
