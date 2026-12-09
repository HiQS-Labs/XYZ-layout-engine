# GH-126 — Gemini Nano Banana 3 (`gemini-nano-banana-3`) Offline Foundation: Verification & Smoke Receipt

Branch: `feat/XYZ-layout-engine-gh126-gemini-nano-banana-3-2026-12-08`
Scope: Phase 0/1 offline-verified foundation (zero live paid Gemini API calls; `SOP.md` marks `gemini-nano-banana-3` as `UNVERIFIED (offline code only; live pixel proof pending)` and defers `skills/gemini-image/SKILL.md` until a live pixel spike passes).

## 1. Local `pnpm test` (`darwin-arm64`)

Command: `pnpm test`

```text
test-budget: ok — 1/1 files, 4/4 tests, 1/1 workflows, deadline 120s
# C2 geometry: 216 boxes compared within 0.5 px
# C2 digests: 12/12 artifacts byte-identical (darwin/arm64/24.6.0/156.0.8078.4 vs darwin/arm64/24.6.0/156.0.8078.4)
# tests 4
# pass 4
# fail 0
test-budget: PASS — 4 canaries in 41.2s (budget 120s)
```

Includes the 1 new assertion inside the existing PNG validation canary (`tools/spike/test/canaries.test.mjs`) verifying unchanged `tools/spike/assets.mjs` `inspectPng` rejects an ancillary `sRGB` chunk (`0` new `test()` calls; `test-budget.json` untouched).

## 2. Spike Verification Suite (`verify.mjs`) + Guard Mutation Receipts

Command: `node tools/asset-gen-spike/verify.mjs` (exit `0`)

- **Step 1 (Pure-ESM Zero Node Built-in Import Check):** 7/7 core modules (`core/*.mjs`) verified free of `node:*` built-ins and `Buffer`.
- **Step 2 (Cross-Language Digest Parity):** 13/13 Solar System job digests match Python byte-for-byte.
- **Step 2b (Pure-ESM PNG & Redaction Unit Checks):** R1–R16 pass (PNG chunk parser, critical-chunk normalizer, all 5 PNG filter types with non-zero neighbors, multi-IDAT reassembly, decompression bomb byte-cap, 4K renderer-compatible vs 8K `rendererCompatible: false` without silent downsampling, `alphaBBox`, lookaround `GEMINI_KEY_RE` + literal secret redaction).
- **Step 3 (Higgsfield CLI Offline Controls):** 12/12 passed.
- **Step 4 (Generator Recovery & Race Controls):** passed.
- **Step 5 (`node tools/asset-gen-spike/node/nano-banana.mjs selftest`):** 11/11 control groups (`C1`–`C11`) + 3 real temporary source-file mutation checks (`M1`–`M3`) passed:
  - `M1-spend-cap-comparator` (`tools/asset-gen-spike/core/spend-usd.mjs`): inverted `projectedMicroUsd > capMicroUsd` → failed as expected (`cap guard failed to refuse 60000 > 50000`), restored pass `true`.
  - `M2-unresolved-reserve-block` (`tools/asset-gen-spike/core/spend-usd.mjs`): disabled `unresolvedAttemptIds.length > 0` → failed as expected (`unresolved guard failed to block blind retry`), restored pass `true`.
  - `M3-gemini-key-lookaround-regex` (`tools/asset-gen-spike/core/redact.mjs`): replaced lookarounds with trailing `\b` → failed as expected (`redactor failed to scrub hyphen-terminated Gemini key`), restored pass `true`.

## 3. CLI Smokes (Zero Network / Zero Spend)

### 3a. `png-ingest.mjs` on Real Repo Fixture (`earth.png`)

Command: `node tools/asset-gen-spike/node/png-ingest.mjs --in examples/2026-10-08-solar-system/assets/web/earth.png --out <tmp>/earth-norm.png` (exit `0`)

- `640x640`, `byteLength: 627110`, `strippedChunks: []`, `rawSha256 === normalizedSha256 === 0f377324f4d0ed2befda1baa54b5dfa30714795e4bee35092f0336e3401835a1`
- `rendererCompatible: true` (validated via unchanged `tools/spike/assets.mjs` `inspectPng`)
- `alphaStats`: `realAlpha: true`, `traceCount: 4141`, `emptyCount: 198408`, `bbox: { x: 63, y: 58, width: 513, height: 524 }`

### 3b. `nano-banana.mjs plan` Across `generate` + `layers` + `upscale`

Command: `node tools/asset-gen-spike/node/nano-banana.mjs plan --jobs <tmp>/jobs.json --cap-usd 0.50` (exit `0`)

- `model: "gemini-nano-banana-3"`, `apiRevision: "2026-05-20"`, `isHardProviderCap: false`
- `totalReserveMicroUsd: 415585` (`$0.415585`): `sun` (`generate`, `1K`, `transparent`, `minimal`: `37448` µUSD), `scene` (`layers`, `2K`, `high`, `max_layers: 4`: `263057` µUSD), `hero` (`upscale`, `4K`, `earth.png` inline base64 redacted to SHA-256 summary: `115080` µUSD).

## 4. Catalog, Immutability, PDDA & Releases Ledger

| Check | Command | Result |
|---|---|---|
| Catalog verifier | `node tools/catalog.mjs verify` | PASS (`{"valid": true, "errors": []}`) |
| Immutable files diff | `git diff --stat -- tools/spike/assets.mjs tools/request.mjs tools/catalog.sql Dockerfile package.json test-budget.json` | PASS (empty diff) |
| Repo-local PDDA | `./utils/pdda/pdda.sh run` | PASS (`0` errors; `0` new warnings) |
| Releases ledger check | `releases_app.py check` | PASS (`clean: 0 failures, 0 warnings`) |

## 5. Final QA Round 1 Remediation (F1–F4) Verification

Re-verified after addressing Codex 6.1 (`gpt-6.1-sol`) Round 1 findings (`F1`–`F4`) in `tools/asset-gen-spike/core/redact.mjs`, `tools/asset-gen-spike/core/spend-usd.mjs`, and `tools/asset-gen-spike/node/nano-banana.mjs`:

- **Probe A (F1–F3 falsifiers):**
  - `response_id_key_leak`: `{"ledger":false,"provenance":false,"returned":false,"receipt":false}`
  - `http_error_inline_leak`: `{"error":false,"receipt":false}`
  - `partial_usage`: `{"actualMicroUsd":95200,"estimated":true,"source":"reserve_floor_fallback"}`
  - `explicit_zero_usage`: `{"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}`
  - `plan_key_leak`: `false`
- **Probe B (F4 symlink ledger alias falsifier):**
  - `error`: `Refusing symlink ledger path: <tmp>/alias.jsonl`
  - `{"fetchCalls":0,"canonicalLockStillHeld":true,"reserveInCanonicalLedger":false}`
- **Full Post-Fix Verification:**
  - `node tools/asset-gen-spike/verify.mjs`: PASS (exit `0`, including expanded `C7` & `C10` offline assertions + `M1`–`M3` real source-file mutations)
  - `pnpm test`: PASS — 4 canaries in 43.6s (budget 120s; `1/1 files, 4/4 tests, 1/1 workflows`)
  - `node tools/catalog.mjs verify`: PASS (`{"valid": true, "errors": []}`)
  - `./utils/pdda/pdda.sh run`: PASS (`0` errors)
  - `releases_app.py check`: PASS (`clean: 0 failures, 0 warnings`)

## 6. Final QA Round 2 Remediation (Remaining F1 Identifier Boundary)

Added early `assertSafeJobId(id, literalSecrets)` admission guard in `tools/asset-gen-spike/node/nano-banana.mjs` (both `planJobs` and `runJobs`, prior to lock/ledger/output/fetch) plus defense-in-depth `scrubProjection` on the success receipt envelope, and extended `C7` in `selftest`:

- **Probe C (F1 identifier boundary falsifier):**
  - `secret_job_id_refused`: `{"errorRedacted":true,"error":"Refusing job id containing a secret-like token or configured API key","fetchCalls":0,"ledgerExists":false,"outExists":false}`
  - `explicit_zero_usage`: `{"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}`
- **Full Post-Fix Verification:**
  - `node tools/asset-gen-spike/verify.mjs`: PASS (exit `0`)
  - `pnpm test`: PASS — 4 canaries in 45.0s (budget 120s; `1/1 files, 4/4 tests, 1/1 workflows`)
  - `node tools/catalog.mjs verify`: PASS (`{"valid": true, "errors": []}`)
  - `./utils/pdda/pdda.sh run`: PASS (`0` errors)
  - `releases_app.py check`: PASS (`clean: 0 failures, 0 warnings`)
