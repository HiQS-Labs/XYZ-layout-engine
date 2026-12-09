# Technical Spike Report: Porting Python Asset-Generation Scripts to JavaScript

## Overview
This spike investigates and proves the complete porting of the repository's Python asset-generation scripts to modern JavaScript (ESM, Node 22+). The primary architectural goal is separating pure, Web-Standard business logic (suitable for eventual browser/Vite/TanStack web applications and Edge Functions) from Node-specific OS and CLI subprocess adapters.

Existing Python scripts (`examples/2026-10-08-solar-system/generate-assets.py` and `examples/2026-10-09-cell-division/higgsfield-cli-spike.py`) remain 100% untouched and functional (`git diff -- '*.py'` is empty).

---

## Architecture & File Structure

```
tools/asset-gen-spike/
├── core/                        # Zero node:* dependencies (Web-Standard ESM)
│   ├── json.mjs                 # Strict JSON parsing, code-point key sorting, float parity, SHA-256
│   ├── redact.mjs               # Solar System & Higgsfield secret/URL/email redaction
│   ├── png.mjs                  # Pure Uint8Array PNG header inspector & ImageData alpha helper
│   ├── spend-gate.mjs           # Credit limits, balance calculation, ledger evaluation, gate rules
│   └── jobs.mjs                 # Solar System job definitions, strict admission, job digest
├── node/                        # Node 22 OS & CLI adapters
│   ├── lock.mjs                 # Fail-closed O_EXCL lockfile with pre-spawn attempt intent tracking
│   ├── generate-assets.mjs      # Port of generate-assets.py (sequential execution simplification)
│   └── higgsfield-cli.mjs       # Port of higgsfield-cli-spike.py with 12/12 offline controls
├── verify.mjs                   # Standalone offline test suite (respects test-budget.json)
└── REPORT.md                    # Portability matrix and architectural findings
```

---

## Measured Parity & Verification Evidence

All verification passes offline via `node tools/asset-gen-spike/verify.mjs`:

1. **Zero `node:*` Imports in `core/`**:
   - Every module under `core/` depends strictly on Web Standards (`Uint8Array`, `DataView`, `TextEncoder`, `URL`, `crypto.subtle`).
   - Verified by static scan during `verify.mjs` checking for `node:*`, unadorned Node built-ins (`fs`, `path`, `crypto`, etc.), `require()`, `process.*`, and `Buffer` (0 violations).

2. **Cross-Language Differential Parity with Python**:
   - `jobDigest` produces byte-for-byte identical SHA-256 hashes against `generate-assets.py`'s `job_digest` across all 13 Solar System jobs.
   - Preserves Python numeric serialization distinctions: distinguishing `1.0` (emitted as `1.0` via `pyFloat` and preserved on the CLI path via `parseJsonText(text, { preserveNumbers: true })`) from `1` (emitted as `1`), signed negative zero `-0.0`, safe integers up to `9007199254740991`, non-shortest float literals normalized to Python shortest representation (`1.50` -> `1.5`, `-0` -> `0`), and rejecting scientific notation exponents (e.g. `0.00001` / `1e-5` rejected per Python's `'e' in json.dumps(v).lower()`).
   - Key sorting order matches Python dictionary ordering (`sort_keys=True`) across ASCII, BMP, and astral planes using code-point comparison (`compareCodePoints`).

3. **Higgsfield CLI Controls**:
   - All 12 offline controls in `selftest` pass (12/12 controls green).
   - Verifies spend cap refusal (`19.7 + 0.5 = 20.2` refused; `19.5 + 0.5 = 20.0` allowed), unusable cost/balance refusal (NaN, Infinity, non-numeric), balance lag accounting, ambiguous create fail-closed handling, process lockouts, background echo verification, resume pipeline, stateless email scrubbing (sequential appends refused without regex state leakage), inspector alpha detection, graceful handling of offline guard download errors, and offline environment guards.

4. **Generator Recovery & Race Controls**:
   - Replicates all controls from `canaries.test.mjs:344-454` against `node/generate-assets.mjs`.
   - Verified resume with zero duplicate calls, unchanged dry-run, max-calls zero refusal, A->B->A lineage retention, corrupt output refusal, unresolved state refusal, Sun-first gating, signed-URL and unparseable leak scrubbing, and `neverDispatched` non-dispatch receipts.
   - **Deterministic Race Controls**: Synchronous pre-spawn `inFlightAttempts` intent registration prevents successor-unlinking races. Stale or ambiguous locks fail-closed (`concurrent manifest ownership; safely refusing`) via atomic `O_EXCL` (`'wx'`), requiring explicit operator reconciliation before retry.
   - **Sequential Execution Simplification**: `node/generate-assets.mjs` executes jobs sequentially in topological dependency order (Sun first, then planets), simplifying the Python runner's `ThreadPoolExecutor` while guaranteeing determinism and budget monotonicity.

---

## Lock Comparison: Node Lockfile vs POSIX `flock`

| Feature | Python (`fcntl.flock`) | Node Adapter (`node/lock.mjs`) |
| :--- | :--- | :--- |
| **Kernel Primitive** | POSIX kernel file table lock | Atomic file creation with `O_CREAT \| O_EXCL` (`wx` flag) |
| **FD Inheritance** | Held by kernel across child spawn via inherited file descriptor | Process-tracked metadata (`{ parentPid, inFlightAttempts }`) |
| **Parent Crash Window** | Kernel maintains lock if child inherits FD; released when last process closes FD | Synchronous pre-spawn registration of intent; stale locks fail-closed |
| **Successor Race Safety** | Automatic kernel cleanup when all descriptors close | **Zero automatic unlinking**: stale locks are never stolen automatically, eliminating the two-reclaimer race by design |
| **Portability & Limits** | Unix / POSIX only (fails on Windows without `msvcrt`) | Portable across POSIX, Windows, and local filesystems. (Note: `O_EXCL` atomicity depends on local filesystem semantics and is non-atomic on legacy NFSv2 and certain non-compliant FUSE mounts). |

---

## Lovable Vite + TanStack Portability Matrix

When porting this functionality to a Lovable Vite + TanStack web application, the subsystems divide across the browser/server boundary as follows:

| Subsystem / Module | Browser / Client (Vite + React) | Edge Function / Node Server | Recommendation |
| :--- | :---: | :---: | :--- |
| **`core/json.mjs`** | ✅ Yes | ✅ Yes | Runs natively in any modern browser via standard Web APIs. |
| **`core/redact.mjs`** | ✅ Yes | ✅ Yes | Zero dependencies, pure regex and string parsing with stateless email detection. |
| **`core/png.mjs`** | ✅ Yes | ✅ Yes | Header inspection uses `Uint8Array`; alpha inspection uses `ImageData`. |
| **`core/spend-gate.mjs`** | ✅ Yes | ✅ Yes | Pure ledger arithmetic and gate verification. |
| **`core/jobs.mjs`** | ✅ Yes | ✅ Yes | Job descriptors, digest computation, and pure validation. |
| **`tools/recipes/solar-system.mjs`, `recursive-process.mjs`** | ⚠️ Partial | ✅ Yes | Layout and geometry builders are pure, but `validate()` and `loadAssets()` read fixtures via `tools/request.mjs` (`node:fs/promises`). Browser builds must inject those bytes (via fetch or bundled asset imports) and keep file-based readers server-side. |
| **`tools/recipes/design-intake.mjs`, `nutrition.mjs`** | ❌ No | ✅ Yes | Node scripts importing `node:fs/promises`, `node:path`, or `node:crypto`. Run in Node server or Edge runtime. |
| **SVG Generation (`satori`)** | ✅ Yes | ✅ Yes | `satori` runs in browser environments using standard WASM yoga. |
| **Raster Rendering (`@resvg/resvg-js`)** | ⚠️ Partial | ✅ Yes | `@resvg/resvg-js` is a native Node addon. In the browser, swap to `@resvg/resvg-wasm` or render via `<canvas>` / `OffscreenCanvas`. |
| **Subprocess Execution (`node/`)** | ❌ No | ✅ Yes | Browser cannot spawn CLI binaries. Host CLI runners in Supabase Edge Functions or backend API endpoints. |
| **SQLite Catalog (`tools/catalog.mjs`)** | ❌ No | ✅ Yes | Browser uses TanStack Query caching and Supabase Postgres / REST API instead of local SQLite. |
| **Visual Regression (`playwright`)** | ❌ No | ✅ Yes | CI/Node test runner only; not part of production web runtime. |


---

## GH-126 Extension: Gemini Nano Banana 3 (`gemini-nano-banana-3`) & Strict PNG Pre-Ingest

Added pure Web-Standard ESM modules and Node 22 adapters for Google's Gemini Nano Banana 3 Interactions API (`v1beta`, `Api-Revision: 2026-05-20`) while keeping catalog-pinned `tools/spike/assets.mjs`, `tools/request.mjs`, `Dockerfile`, `package.json`, and `test-budget.json` untouched:

- `core/png.mjs`: Extended with `readPngChunks`, `normalizeCriticalChunks` (strips safe ancillary chunks like `sRGB`/`pHYs`/`tEXt`/`caBX`, refuses `iCCP` and `tRNS` on colorType 6 and unknown critical chunks), streaming byte-capped `decodeRgba8` via Web-Standard `DecompressionStream('deflate')` + all 5 PNG scanline filters, opaque-grayscale `decodeMaskPng` (rejects `tRNS`, non-opaque, and colored mask pixels), and `alphaBBox` (`emptyBelow = 16` surfacing Nano Banana 3's documented `1..5` trace alpha).
- `core/redact.mjs`: Added alphabet-lookaround `GEMINI_KEY_RE`, literal secret scrubbing (`redactLiteralSecret`), and `stripInlineData` for base64 image payloads.
- `core/spend-usd.mjs`: Integer micro-USD (`µUSD`) planning-reserve estimator and JSONL ledger gate (`reserve` / `result` / `manual_reconcile`, fail-closed on unresolved reserves, conservative reserve floor on missing `usage`). Explicitly documents that `--cap-usd` is a local planning & post-call reconciliation budget (not a provider-enforced billing cap).
- `core/nano-banana.mjs`: Pure job admission (`generate`, `layers`, `mask_edit`, `upscale`), forbidden-key rejection (`max_output_tokens`, `temperature`, `top_p`), `generation_config.thinking_level` placement, and strict `steps[]` response parsing.
- `node/png-ingest.mjs`: Pre-ingest derivative pipeline normalizing ancillary chunks (and losslessly promoting opaque 8-bit RGB `colorType=2` outputs such as `layers` Layer 0 to 8-bit RGBA when within renderer limits) and proving renderer compatibility against unchanged `tools/spike/assets.mjs` `inspectPng` (each side `<= 8192`, total pixels `<= 16,777,216`, and file size `<= 5 MiB`), while preserving larger authoring outputs (e.g. `8192x8192` or `8196x1024`) with `rendererCompatible: false` and zero silent downsampling.
- `node/nano-banana.mjs`: Fail-closed CLI (`plan`, `run`, `reconcile`, `selftest`) using Node 22 native `fetch`, `AbortSignal.timeout`, and shared `O_EXCL` lock (`node/lock.mjs`) with zero in-CLI lock breaking (quiescent manual lock recovery on hard crash).
- **Status:** Live pixel-verified (**GO** in `SOP.md`; skill authored at `skills/gemini-image/SKILL.md`). On 2026-12-08, 4 live calls (6 PNGs; `$0.231847` total under `$0.50` cap) proved `generate` `1:1` transparent, `1:1` opaque control, `4:1` panoramic transparent, and `layers` 3-layer decomposition through `nano-banana.mjs`, `caBX` chunk stripping, `inspectPng`, `inspect-alpha.mjs`, and dark/light visual halo review (full receipts in `TESTS-RESULTS/2026-12-08+GH-126/live-spike.md`). Offline suite continues to pass via `node tools/asset-gen-spike/verify.mjs`.
