# GH-132 — Three.js 3D Camera & Focal-Length Sketch Foundation: Verification & Smoke Receipt

Branch: `feat/XYZ-layout-engine-gh132-three-sketch-2026-12-10`
Scope: Phase 1 offline-verified foundation under `tools/three-sketch/` (zero live paid Gemini/Higgsfield API calls; Phases 2 and 3 remain deferred behind explicit exit gates in `PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`).

## 1. Offline Lockfile & Local `pnpm test` (`darwin-arm64`)

Commands:
- `pnpm install --offline --frozen-lockfile --ignore-scripts` (exit `0` in `24ms`; `pnpm-lock.yaml` retains `lockfileVersion: '9.0'` with exact-pinned `"three": "0.187.0"` in `devDependencies`)
- `pnpm test` (exit `0`)

```text
test-budget: ok — 1/1 files, 4/4 tests, 1/1 workflows, deadline 120s
# C2 geometry: 216 boxes compared within 0.5 px
# C2 digests: 12/12 artifacts byte-identical (darwin/arm64/24.6.0/156.0.8078.4 vs darwin/arm64/24.6.0/156.0.8078.4)
# tests 4
# pass 4
# fail 0
test-budget: PASS — 4 canaries in 42.7s (budget 120s)
```

`test-budget.json` (`1` test file, `4` tests, `1` CI workflow, `120s` deadline) and all catalog-pinned files remain untouched.

## 2. Standalone Three-Sketch Offline Verification Suite (`tools/three-sketch/verify.mjs`)

Command: `node tools/three-sketch/verify.mjs` (exit `0`)

```text
=== V1: Pure-ESM Core Scan & In-Browser Offline Aspect/Dimension Admission ===
✓ V1 passed: pure-ESM core & in-browser offline aspect/dimension admission verified.
=== V2: Inscribed 36x24mm Sensor Gate, Pole Continuity & Analytic Point Projection ===
✓ V2 passed: sensor gate, pole continuity, point projection, and prompt rules verified.
=== V3: Two-Shot 24mm vs 85mm Optical Proof & Closed-Form frameFill Controls ===
✓ V3 passed: fixed-position invariance, dolly-zoom compression, 1e7 stability, shortSide, and dual-root slab verified.
=== V4: Frustum-AABB Volume Intersection, Low-ID Readback, Orientation & Binary Mask ===
✓ V4 passed: frustum-AABB volume union, low-ID survival, row unflipping, and pure-binary mask verified.
=== V5: Fail-Closed Security, REVIEW/<project>/ Overlap Guard & .invalid Abort Red Control ===
✓ V5 passed: schema rejections, REVIEW overlap sentinel guard, and .invalid abort red control verified.

ALL V1–V5 THREE-SKETCH VERIFICATION CHECKS PASSED.
```

Key verified invariants:
- **V1:** `tools/three-sketch/core/camera-sketch.mjs` contains zero `node:*`, `Buffer`, `process.`, or `require(` tokens and executes directly inside headless Chromium over the offline synthetic origin (`"4:5"` + `long_side: 1000` -> `800x1000`, `"1:8"` + `long_side: 128` rejected for `16 < 64` per-side floor, odd `long_side: 1001` rejected, unsupported aspect aliases rejected).
- **V2:** Inscribed `36 x 24 mm` gate across all 14 canonical `ASPECT_RATIOS` (`diagonal <= 43.27 mm`), pole continuity at `elevationDeg = ±90°` (`cameraUp = [-sin(az), 0, -cos(az)]` at `+90°` and `[sin(az), 0, cos(az)]` at `-90°`), `projectWorldPoint([1, 0.5, -4]) -> { x: 768, y: 384 }` and `[0, 0, -11] -> null`, and `AS-9`/`AS-15` positive camera/lens prompt clause hygiene.
- **V3:** Fixed-distance `24mm` vs `85mm` proportional magnification with invariant rear-to-front width ratio (`<= 1.5%`); dolly-zoom `frameFill: 0.52` matching `532.48 px` analytically (`< 0.01 px` cross-lens delta) and `<= 3 px` raster foreground match with `> 1.8x` rear-to-front ratio shift (both synthetic unoccluded scene and committed `tabletop-24mm-dolly.json` / `tabletop-85mm-dolly.json` fixtures); shifted-variable `h = d - z_max` numerical stability at `[0, 0, 1e7]` (`d = 10000004.846153846`, residual `<= 1e-5 px`); non-square `1200x800` `shortSide` (`416 px`); off-axis slab outer-root selection (`d = 13.827379799466284`, `102.4 px` unclipped span); fail-closed infeasible `[near, far]` rejection.
- **V4:** Frustum-AABB 3D volume-intersection `projectWorldAABB` (`null` beyond `far`, clipped near-straddling box, full-canvas `{ x: 0, y: 0, width: 512, height: 512, clipped: true }` when frustum lies strictly inside a `[6, 6, -6], r = 10` sphere at `200mm`); WebGL2 `NoColorSpace` linear-RGB flat-ID survival for low node IDs `1`, `2`, and higher node IDs without sRGB gamma zeroing or aliasing; unflipped top-left `(0, 0)` row orientation; pure-binary `{0, 255}` opaque mask passing `decodeMaskPng` + `inspectPng`.
- **V5:** Schema rejections (path traversal IDs, `> 4_194_304` pixels, group depth `> 4`, coincident `position == target`, `near >= far`), pre-write `--out-dir` vs `REVIEW/<project>/` overlap guard preserving a pre-existing sentinel file inside `REVIEW/<project>/`, and reserved `https://probe.invalid/blocked.js` network-abort red control recorded in `blockedRequests`.

## 3. CLI Smoke Checks & Visual Inspection (`SYSTEM-INSTRUCTIONS.md:88-104`)

### 3a. Main Path — Committed `24mm` vs `85mm` Dolly-Zoom Fixtures + Multi-Image `REVIEW/` Publication

Commands:
1. `node tools/three-sketch/node/render-sketch.mjs tools/three-sketch/fixtures/tabletop-24mm-dolly.json --out-dir <tmp>/smoke-main` (exit `0`)
2. `node tools/three-sketch/node/render-sketch.mjs tools/three-sketch/fixtures/tabletop-85mm-dolly.json --out-dir <tmp>/smoke-main` (exit `0`)
3. `node tools/review.mjs three-sketch-foundation <tmp>/smoke-main/tabletop-24mm-dolly.clay.png <tmp>/smoke-main/tabletop-85mm-dolly.clay.png` (exit `0`)

Measured outputs:
- **`tabletop-24mm-dolly.clay.png`:** `1024x1024`, `24425` bytes, `sha256: 2df119b2cbf89ec6266b4feaf756276d8ad5488eaeeea155596359d4ff9240e4`, `rendererCompatible: true`, solved `distance: 4.0757`, `horizonCenterPct: 26.91%`.
  - Raster bounds: `hero-box` `{ x: 212, y: 343, width: 532, height: 469 }`, `mid-sphere` `{ x: 193, y: 490, width: 34, height: 114 }`, `rear-monolith` `{ x: 598, y: 269, width: 102, height: 81 }`.
- **`tabletop-85mm-dolly.clay.png`:** `1024x1024`, `34104` bytes, `sha256: 72c68c4b5dc50d9d36a2049e74a8b179be251c55e579d629630f58377cf82d5e`, `rendererCompatible: true`, solved `distance: 13.8848`, `horizonCenterPct: null` (telephoto compression pushes horizon off top of frame).
  - Raster bounds: `hero-box` `{ x: 236, y: 312, width: 533, height: 466 }`, `mid-sphere` `{ x: 85, y: 459, width: 155, height: 192 }`, `rear-monolith` `{ x: 685, y: 11, width: 211, height: 344 }`.
- **Optical & Gallery proof:** Foreground `hero-box` raster width holds constant (`532 px` vs `533 px`, `1 px` delta) while `rear-monolith / hero-box` width ratio shifts by `2.065x` (`0.1917` -> `0.3959`, exceeding `1.8x`). `REVIEW/three-sketch-foundation/review.json` lists `["tabletop-24mm-dolly.clay.png", "tabletop-85mm-dolly.clay.png"]`, and `git status` remains clean (`REVIEW/` is gitignored).
- **Visual inspection verdict (`PASS`):** Both full-resolution plates inspected directly. Three-plane directional lighting separates top, front, and right box faces cleanly at thumbnail scale; `24mm` exhibits clear wide-angle edge convergence and deep spatial separation with horizon near the upper third, while `85mm` exhibits compressed near-parallel edges, larger background monolith/sphere proportions, and crisp anti-aliased silhouettes with zero border clipping (`y = 11` top margin).

### 3b. Adjacent Path — `+90°` Polar Top-Down Shot (`--emit-mask` + `--publish-review`) & Fail-Closed CLI Exit

Commands:
1. `node tools/three-sketch/node/render-sketch.mjs <tmp>/smoke-polar/polar-topdown.json --out-dir <tmp>/smoke-polar/out --emit-mask --publish-review three-sketch-polar-smoke` (exit `0`; `aspect_ratio: "4:5"`, `long_side: 1000`, `focalLengthMm: 35`, `azimuthDeg: 35`, `elevationDeg: 90`, `distance: 6.5`)
   - `<tmp>/smoke-polar/out/` received `polar-topdown-90deg.clay.png` (`800x1000`, `17543` bytes, `sha256: 73f9f3fab341809dbb6dcd7dc6084c4729d059ee587e02140dd63ca943534f81`), `polar-topdown-90deg.mask.png` (`800x1000`, `8460` bytes, `sha256: 8f364b9ec4f232a2528a54a92c0571916895928948b1f488fab70fad3e6ca0f0`), and `polar-topdown-90deg.sketch-receipt.json` (`cameraUp: [-0.5736, 0, -0.8192]`, finite orthonormal polar basis).
   - `REVIEW/three-sketch-polar-smoke/` contained only `polar-topdown-90deg.clay.png` and `review.json` (`files: ["polar-topdown-90deg.clay.png"]`), excluding `.mask.png` and `.sketch-receipt.json`. Both clay and pure-binary mask plates passed visual inspection; temporary `REVIEW/three-sketch-polar-smoke/` was then removed and `REVIEW/index.html` refreshed so `REVIEW/` holds `three-sketch-foundation/`.
2. `node tools/three-sketch/node/render-sketch.mjs <tmp>/smoke-polar/invalid.json --out-dir <tmp>/smoke-polar/invalid-out` (`"id": "../bad-traversal"`)
   - Exited fail-closed with code `1` (`three-sketch: Validation failed: [{"field":"id","message":"must be a safe identifier..."}]`) and wrote zero files.

## 4. Catalog, Immutability & PDDA Checks

| Check | Command | Result |
|---|---|---|
| Offline lockfile policy | `pnpm install --offline --frozen-lockfile --ignore-scripts` | PASS (`lockfileVersion: '9.0'`) |
| Catalog verifier | `node tools/catalog.mjs verify` | PASS (`{"valid": true, "errors": []}`) |
| Immutable files diff | `git diff --stat origin/main...HEAD -- tools/render.mjs tools/request.mjs tools/catalog.mjs tools/catalog.sql tools/plugin-api.mjs tools/spike/assets.mjs Dockerfile test-budget.json` | PASS (empty diff) |
| Repo-local PDDA | `./utils/pdda/pdda.sh run` | PASS (`0` errors, `0` warnings) |

## 5. Final QA Round 2 Refreshed Full-Clone Receipt (`B1–B3`, `S1–S3` & Complete Changed-Path Inventory)

### 5a. Complete Base-to-Candidate Changed-Path List (`git diff --name-status origin/main...HEAD`)

```text
M	CHANGELOG.md
A	PROJECT/2-WORKING/GH-132-THREE-SKETCH.md
A	TESTS-RESULTS/2026-12-10+GH-132/smoke.md
M	package.json
M	pnpm-lock.yaml
A	relay-system/2026-12-10/gh132-plan-qa.md
A	relay-system/2026-12-11/gh132-final-qa.md
M	releases.db
M	releases.sql
A	tools/three-sketch/core/camera-sketch.mjs
A	tools/three-sketch/fixtures/tabletop-24mm-dolly.json
A	tools/three-sketch/fixtures/tabletop-85mm-dolly.json
A	tools/three-sketch/node/render-sketch.mjs
A	tools/three-sketch/verify.mjs
```

Zero other files differ from `origin/main`.

### 5b. Round 2 Probe & Verifier Additions (`B1–B3`, `S1–S3`)

- **B1 (`validateOutDirAndReviewDestination` directory identity & case-insensitive missing-component check):** Resolves existing ancestor `(dev, ino)` chains (handling symlinks, dangling symlinks, and existing case aliases) and normalizes missing trailing segments according to the measured case-sensitivity of the target volume (`isDirectoryCaseInsensitive`). Verified: absent case alias `REVIEW/relay-qa-case-missing` vs `RELAY-QA-CASE-MISSING` and nested `REVIEW/relay-qa-case-missing/sub` reject before `mkdir`/write; existing case alias preserves sentinel bytes; sibling `REVIEW/other-sibling` accepts.
- **B2 (Exclusively owned unique V5 project slug):** `verify.mjs` allocates `three-sketch-v5-guard-<pid>-<ts>-<rand>` with `fs.mkdirSync(..., { recursive: false })` and removes only its owned slug in `finally`. Pre-seeding `REVIEW/three-sketch-verify-overlap-guard/{sentinel.txt,sibling.txt}` before running `node tools/three-sketch/verify.mjs` preserved both files byte-for-byte.
- **B3 (Omitted `aspect_ratio` `long_side` default `1024` & `1..128` safe scene IDs):** `{ aspect_ratio: "4:5" }` resolves to `820 x 1024`; `128`-character safe ID passes; `129`-character ID fails closed; explicit odd `long_side: 1001` fails closed.
- **S1 (On-canvas prompt fill derivation):** `buildCameraPromptBlock` derives `fillPct` strictly from `analyticBounds[framingTargetId]` (`width > 0 && height > 0`), omitting the fill clause when the target projects off-canvas (`position: [50, 0, 0]` -> no fill clause), reporting on-canvas span when partially clipped, and preserving `primary subject filling 52% of frame` on centered dolly-zoom fixtures.
- **S2 (Near-polar shorthand `position` horizontal-offset preservation):** Uses `Math.atan2(dy, horiz)` and direct `(dx, dy, dz)` basis + exact `cam.position` translation in `solveCamera`, preserving `[1, 100000000, 0]` and `[1, -100000000, 0]` in both `solved.camera.position` and `cameraWorldMatrix[12..14]`, while exact pole `[0, 100000000, 0]` without `azimuthDeg` still rejects.
- **S3 (Composed non-uniform ancestor scale + rotated child culling safety):** Live Chromium `shear-probe` reproduced `{"edgePixels":0,"centerPixels":26458}` under Three.js's default bounding-sphere heuristic (`frustumCulled: true`) while core `analyticBounds.s` reported `width: 42.67, height: 128`. Setting `mesh.frustumCulled = false` on all bounded scene meshes in Pass 1 and Pass 2 yields `{"edgePixels":547,"centerPixels":26458}` (covered in `verify.mjs` V4).
- **Refreshed full-clone gate timings:** `pnpm install --offline --frozen-lockfile --ignore-scripts` (`0`, `22ms`), `node tools/three-sketch/verify.mjs` (`0`, V1–V5 PASS), main + adjacent CLI smokes (`0`, `REVIEW/three-sketch-foundation/review.json` intact), `node tools/catalog.mjs verify` (`0`, `{"valid": true, "errors": []}`), `pnpm test` (`0`, `4/4` canaries PASS in `42.6s` within `120s` budget), `./utils/pdda/pdda.sh run` (`0` errors), and `releases_app.py check` (`clean: 0 failures, 0 warnings`).

## 6. Final QA Round 3 Refreshed Receipt (`B1` `U+017F` Case-Folding, `B4` Reserved `index.html`, `B2` Shared-Root Probe)

- **B1 (`segmentsFilesystemEquivalent` NFD + full Unicode case-folding equivalence on missing segments):** `tools/three-sketch/node/render-sketch.mjs` normalizes missing trailing segments on case-insensitive volumes via `seg.normalize('NFD').toUpperCase().toLowerCase()`, matching APFS Unicode case-folding across `U+017F` (`ſ` -> `S` -> `s`) and `U+212A` (`K` -> `K` -> `k`). Re-running the Reviewer's exact `B1/B4` scratch probe exited `0` with:
  ```text
  missing publishReview publishReview
  same directory true
  existing publishReview
  reserved publishReview publishReview
  control accepted
  ```
- **B4 (Reserved `REVIEW/index.html` gallery entry point preflight):** `validateOutDirAndReviewDestination` rejects `publishReview` matching `index.html` (including case-insensitive / symlink aliases via `isSameOrDescendantDestination(rawReviewProjectDir, reservedGalleryIndex)`) with `field: "publishReview"`, and rejects `--out-dir` matching `REVIEW/index.html` with `field: "outDir"`, before any render or disk writes. Existing `index.html` bytes remain intact and absent `index.html` remains absent.
- **B2 follow-up (Shared `REVIEW/` root concurrent-writer safety):** Removed recursive `fs.rmSync(reviewRoot, { recursive: true, force: true })` from `tools/three-sketch/verify.mjs` V5 `finally`; V5 deletes `overlapReviewDir` only when `ownsOverlapDir === true` and uses non-recursive `fs.rmdirSync(reviewRoot)` wrapped in `try/catch` when `!hadReviewRoot` (which removes `reviewRoot` only if empty and leaves any concurrent sibling project intact). Executed the Reviewer's exact `B2 follow-up` disposable-clone probe (with `REVIEW/` absent initially and the `fs.mkdirSync` hook spawning a second process creating `REVIEW/v5-concurrent-control/sentinel.txt`): exited `0` with `{"fired":true,"survives":true}` and preserved `'keep'` byte-for-byte. Verified that when `REVIEW/` is absent and no concurrent writer runs, `REVIEW/` remains absent after `node tools/three-sketch/verify.mjs`.
- **Refreshed Round 3 full-clone gates & complete 14-file changed-path inventory:** `git diff --name-status origin/main...HEAD` remains the exact 14 paths listed in Section 5a (zero edits to `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, or `test-budget.json`). `pnpm install --offline --frozen-lockfile --ignore-scripts` (`0`, `28ms`), `node tools/three-sketch/verify.mjs` (`0`, V1–V5 PASS), `node tools/catalog.mjs verify` (`0`, `{"valid":true,"errors":[]}`), `pnpm test` (`0`, `4/4` canaries PASS in `43.1s` within `120s` budget), `./utils/pdda/pdda.sh run` (`0` errors), and `releases_app.py check` (`clean: 0 failures, 0 warnings`).

## 7. Final QA Round 4 Refreshed Receipt (`B5` Planned Output Collision Guard & `S4` Screen-Space Key-Light Basis Projection)

- **B5 (`validateOutDirAndReviewDestination` + `renderSketchObject` preflight planned-output collision guard):**
  - `validateOutDirAndReviewDestination(outDir, publishReview, { reviewRootDir, sketchId, emitMask, plannedOutputPaths })` (`tools/three-sketch/node/render-sketch.mjs:594-680`) and `renderSketchObject` (`tools/three-sketch/node/render-sketch.mjs:690-721`) resolve `normalizedPreview.id` in preflight and check the actual planned output targets (`<id>.clay.png`, `<id>.sketch-receipt.json`, and `<id>.mask.png` when `emitMask` is enabled) against `REVIEW/<publishReview>` via bidirectional `isSameOrDescendantDestination` (covering exact matches, symlink/inode aliases, and case-insensitive APFS aliases) **before** `assertSafeOutputTarget`, `launchPlaywright()`, or any disk write.
  - Pure-Node preflight probes on both `validateOutDirAndReviewDestination` and `renderSketchObject` exited `0` with:
    ```text
    guard: publishReview publishReview publishReview
    renderSketchObject preflight: publishReview publishReview publishReview
    separate project: accepted
    ```
    preserving pre-seeded sentinel bytes at `demo.clay.png`, `demo.mask.png`, and `demo.sketch-receipt.json` without launching Chromium.
  - Full-clone CLI `V5` checks (`tools/three-sketch/verify.mjs:842-944`) verify all three colliding `--publish-review` targets exit `1` with `/collides with planned output file/` while retaining existing sentinel bytes, verify symlinked `--out-dir` alias rejection, and verify the positive separate-project CLI control (`--out-dir REVIEW --emit-mask --publish-review <separate-slug>`) exits `0`, publishes `<id>.clay.png` into `REVIEW/<separate-slug>/`, and leaves `<id>.mask.png` and `<id>.sketch-receipt.json` intact in `REVIEW/`.
- **S4 (`buildCameraPromptBlock` screen-space key-light projection onto solved camera basis):**
  - `buildCameraPromptBlock` (`tools/three-sketch/core/camera-sketch.mjs:1162-1179`) constructs the same world-space directional key vector `[cos(el)*sin(az), sin(el), cos(el)*cos(az)]` used by the clay raster pass (`tools/three-sketch/node/render-sketch.mjs:134-145`) and projects it onto `solved.camera.basis.right` and `solved.camera.basis.up` (`dot3`), emitting positive descriptive copy (`AS-9`/`AS-15` compliant).
  - Running the Reviewer's exact `S4` probe exited `0` with:
    ```text
    0 -0.412 0.743 soft upper-left directional key light
    180 0.412 -0.743 soft lower-right directional key light
    ```
    and `tools/three-sketch/verify.mjs` `V2` (`lines 266-284`) asserts both `rollDeg: 0` (`soft upper-left directional key light`) and `rollDeg: 180` (`soft lower-right directional key light`).
- **Refreshed Round 4 full-clone gate results & unchanged 14-file diff inventory:** `git diff --name-status origin/main...HEAD` (excluding `relay-system/`) remains the exact 14 paths in Section 5a (zero edits to `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, or `test-budget.json`). `pnpm install --offline --frozen-lockfile --ignore-scripts` (`0`, `23ms`), `node tools/three-sketch/verify.mjs` (`0`, V1–V5 PASS), `node tools/catalog.mjs verify --json` (`0`, `{"valid":true,"errors":[]}`), `pnpm test` (`0`, `4/4` canaries PASS in `43.4s` within `120s` budget), `./utils/pdda/pdda.sh run` (`0` errors), `releases_app.py check` (`clean: 0 failures, 0 warnings`), and zero `$HOME` path leaks.

## 8. Operator-Authorized Final QA Override & `B5 Follow-Up` Shared-Index Cleanup Verification

- **Operator-authorized override (`2026-12-11`):** Following Round 4 (`Final verification allowance 1/1`) of `relay-system/2026-12-11/gh132-final-qa.md` — where 100% of Phase 1 product implementation files (`package.json`, `pnpm-lock.yaml`, `tools/three-sketch/core/camera-sketch.mjs`, `tools/three-sketch/node/render-sketch.mjs`, `tools/three-sketch/fixtures/tabletop-{24,85}mm-dolly.json`) received `[Pass]` and the sole remaining item was the `[Should]` `B5 follow-up` test-cleanup shared-index unlink in `tools/three-sketch/verify.mjs` — the operator authorized direct host resolution and approval without further Codex rounds.
- **Technical adjudication & fix (`tools/three-sketch/verify.mjs:912-925`):** Confirmed Codex's `B5 follow-up` finding via read-only probe (`{"fired":true,"copied":"keep","indexHasProject":false}` before fix). Removed `hadIndexBeforeB5`, the unserialized `fs.readdirSync(reviewRoot)` snapshot, and `fs.rmSync(path.join(reviewRoot, 'index.html'), { force: true })`, leaving `if (fs.existsSync(path.join(reviewRoot, 'index.html'))) { await rebuildIndex(); }` so `verify.mjs` never unlinks the shared gallery index (`/REVIEW/*` is gitignored). Re-running the concurrent-publication probe after the fix exited `0` with `{"fired":true,"copied":"keep","indexHasProject":true}`.
