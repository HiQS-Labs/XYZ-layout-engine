---
gh_issue: 132
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132
title: "Three.js 3D camera & focal-length sketch integration for generative AI reference mockups"
goal: "Deliver the Phase 1 offline Three.js 3D camera-sketch foundation under tools/three-sketch/ (pure-ESM 36x24mm camera & dolly-zoom core, allowlisted headless WebGL2 clay/flat-ID rasterizer, toolchain-tagged receipt, REVIEW/ publication, and standalone verify.mjs) without editing catalog-pinned files or inflating test-budget.json."
owner: Antigravity
status: "Active — Phase 1 implemented & verified; Phases 2–3 deferred"
created: 2026-12-10
updated: 2026-12-11
doc_type: feature
effort: 3
complexity: 3
risk: 1
phases: 3
reversibility: "Easy — additive internal modules under tools/three-sketch/ and one exact-pinned three devDependency in package.json/pnpm-lock.yaml; catalog-pinned files, tools/plugin-api.mjs, and test-budget.json remain untouched."
non_goals:
  - "No runtime 3D rendering inside tools/render.mjs or Satori"
  - "No arbitrary external glTF/OBJ mesh or untrusted shader loading, physics, or animation"
  - "No automatic paid Gemini/Higgsfield API calls or local reference uploads without explicit operator consent and cap"
  - "No edits to catalog-pinned files or raises to test-budget.json"
---

# GH-132 · Three.js 3D Camera & Focal-Length Sketch Foundation

Capture and working plan for [#132](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132). Phase 1 delivers the offline deterministic 3D camera-sketch foundation (`tools/three-sketch/`); Phases 2 and 3 remain deferred behind explicit exit gates.

## Status

| What was just completed | What's next |
|---|---|
| Phase 1 implemented under `tools/three-sketch/` (`camera-sketch.mjs`, `render-sketch.mjs`, `tabletop-{24,85}mm-dolly.json`, `verify.mjs`), smoke receipt recorded in `TESTS-RESULTS/2026-12-10+GH-132/smoke.md`, and all local gates (`verify.mjs`, `pnpm test`, `catalog.mjs verify`, `pdda.sh run`) passing | Complete Step 8 Codex Final QA (`relay-system/2026-12-11/gh132-final-qa.md`) and publish Phase 1 PR (leaving #132 open for Phases 2–3) |

## Table of contents

- [Rating (2026-12-10)](#rating-2026-12-10)
- [Triangulate & Preflight Bet Check](#triangulate--preflight-bet-check)
- [Grounded Recon (Base `7f165d6`)](#grounded-recon-base-7f165d6)
- [Phase 1 — Offline 3D Camera Core, WebGL2 Clay/ID Rasterizer & Verifier (Active)](#phase-1--offline-3d-camera-core-webgl2-clayid-rasterizer--verifier-active)
- [Phase 2 — Capped Live A/B Gate, Provider Helpers & Studio Scrubber (Deferred)](#phase-2--capped-live-ab-gate-provider-helpers--studio-scrubber-deferred)
- [Phase 3 — Recipe Slot Binding & Multi-Pass Perception Guides (Deferred)](#phase-3--recipe-slot-binding--multi-pass-perception-guides-deferred)

## Rating (2026-12-10)

`rated 60/30/50/60` (`calc = 200`) —
- **Priority (`pri: 60`):** Operator requested immediate Phase 1 implementation (`/start-task`) following `/idea` filing to establish deterministic 3D camera & focal-length reference mockups for generative AI authoring workflows.
- **Severity (`sev: 30`):** Additive authoring-side capability (`tools/three-sketch/`); zero regression or defect in the existing offline 2D layout renderer or image-provider pipelines.
- **Appeal (`appeal: 50`):** Neutral (`50`, no explicit numeric appeal score supplied by operator).
- **Effort/cheapness (`effort: 60`):** Bounded, self-contained Phase 1 implementation (~750–950 LOC across 3 new `.mjs` files, 2 JSON comparison fixtures, and 1 exact-pinned `three` devDependency with zero transitive dependencies).
- **Recurrence (14d vs prior 14d):** Checked via `gh issue list --state all` across `2026-11-26..2026-12-10` vs `2026-11-12..2026-11-25`: `0` prior 3D camera-sketch defects; `1` related reference-hygiene documentation issue ([#115](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/115), landed `2026-12-06`, codifying `AS-15`/`AS-16` and reference Traps 7–8 from 2D cutaway/logo runs).

## Triangulate & Preflight Bet Check

- **Triangulate Card:**
  - `SUBJECT:` Add `tools/three-sketch/` Phase 1 offline 3D camera-sketch subsystem + exact-pinned `three` devDependency.
  - `CELL:` `reversible x crossing` -> floor: `recon-lite + falsify`.
  - `GROUND:` `tools/render.mjs:137-140` (`launchPlaywright`), `tools/request.mjs:8,13` (`within`, `readBounded`), `tools/asset-gen-spike/core/nano-banana.mjs:10-25` (`ASPECT_RATIOS`, renderer ceilings), `tools/asset-gen-spike/core/png.mjs:443,523` (`encodeRgba8Png`, `decodeMaskPng`), `tools/asset-gen-spike/node/png-ingest.mjs:18,49` (`atomicWriteBytes`, `ingestPngBytes`), `tools/review.mjs:14` (`publishForReview` / `node tools/review.mjs`), `tools/spike/test/run.mjs:22-33` (`test-budget.json` walker), `Dockerfile:8-12` (`pnpm@10 --frozen-lockfile --ignore-scripts` requiring `lockfileVersion: '9.0'`).
  - `FALSIFY:` Three load-bearing beliefs tested before coding in a disposable verify clone:
    1. *"Headless Chromium via unmodified `launchPlaywright()` lacks WebGL2 or requires editing catalog-pinned `tools/render.mjs`"* — **disproved**: Playwright `1.64.0` passes `--enable-unsafe-swiftshader` and `--force-color-profile=srgb` by default, creating a 4x-MSAA WebGL2 context (`8192` max renderbuffer) with zero edits to `tools/render.mjs`.
    2. *"`page.setContent()` can import local-disk `node_modules/three/build/three.module.js` under `route.abort()`"* — **disproved**: Chromium blocks local-resource module imports from `setContent`, and `three.module.js` imports sibling `./three.core.js`; resolved by serving an exact 5-route path-preserved synthetic-origin closure (`https://three-sketch.invalid/`) from `readBounded` disk bytes under `browser.newContext({ offline: true, serviceWorkers: 'block' })` and aborting everything else.
    3. *"`MeshBasicMaterial.color.setHex(id)` preserves low integer IDs (`1, 2, 64`) in a non-AA WebGL2 `WebGLRenderTarget` when `renderer.outputColorSpace = SRGBColorSpace`"* — **disproved by clone probe**: `setHex([1, 2, 64])` read back `[0, 0, 13]` (wiping IDs `1` and `2` into `0` via sRGB-to-linear conversion), whereas `WebGLRenderTarget` with `colorSpace: NoColorSpace` + `MeshBasicMaterial({ toneMapped: false })` + `material.color.setRGB(r, g, b, LinearSRGBColorSpace)` read back exact `[1, 2, 64, 255, 256, 65537]` with `[0, 0, 0, 255]` clear pixels.
  - `SMALLEST:` 1 pure-ESM camera/schema module (`core/camera-sketch.mjs`), 1 offline Playwright/WebGL2 CLI rasterizer (`node/render-sketch.mjs`), 2 constant-subject-size `24mm` vs `85mm` fixtures (`fixtures/`), and 1 standalone verifier (`verify.mjs`) — skipped: `orthographic`, `torus`/`capsule`, `wireframe`, transparent-clay edges, `nanoBananaJobFragment`, and `studio.mjs` UI, deferring Phase 2 items until after capped live A/B proof.
  - `UNKNOWNS:` How strongly `gemini-nano-banana-3` and `gpt_image_2_5` preserve 3D clay lens perspective vs clay surface texture — settled by Phase 2's operator-approved `<= 4`-take live A/B exit gate.
- **Preflight Bet Check:**
  - *Outcome sought:* Give generative AI image jobs a deterministic, seam-free 3D perspective & focal-length visual reference mockup (plus positive `AS-9`/`AS-15` camera prompt clause and pixel-exact subject bounds) without camera-angle splicing or 2D collage seams.
  - *Smallest viable bet:* Offline `sketch.json` -> `clay` PNG + flat-ID/binary `mask` pixel bounds + `<id>.sketch-receipt.json` + `REVIEW/` visual proof (`24mm` vs `85mm` dolly-zoom published together via `node tools/review.mjs`). Explicit non-goals: no core renderer/recipe edits, no paid API calls, no interactive browser UI.
  - *Alternatives rejected:* (a) Prose-only camera/focal prompts (empirically drift across paid takes); (b) Hand-pasted 2D collage guides (bake visible seams per `AS-16` / Higgsfield Trap 8 and conflict across multi-angle photos per Trap 7); (c) Raw WebGL without `three` (hundreds of lines of custom mesh/normal/matrix boilerplate for zero product gain when `three` has zero transitive dependencies).
  - *Rollback / containment:* `git revert` of the additive `tools/three-sketch/` directory and `three` devDependency cleanly restores pre-GH-132 state with zero schema or catalog migrations.

## Grounded Recon (Base `7f165d6`)

1. **Catalog-pinned boundary (`tools/catalog.sql`, `tools/spike/test/canaries.test.mjs:610-616`):**
   - `tools/render.mjs`, `tools/request.mjs`, `tools/spike/assets.mjs`, `tools/spike/scene.mjs`, and `tools/recipes/*.mjs` are SHA-256-pinned in `tools/catalog.sql`. None of them are modified.
   - `tools/three-sketch/core/camera-sketch.mjs` imports `{ ASPECT_RATIOS }` directly from `../../asset-gen-spike/core/nano-banana.mjs` (`line 10`, already zero-Node pure ESM) so Node and Chromium share one canonical aspect-ratio table.
   - `tools/three-sketch/node/render-sketch.mjs` imports `launchPlaywright` from `../../render.mjs` (`line 137`), `within` and `readBounded` from `../../request.mjs` (`lines 8, 13`), `encodeRgba8Png` from `../../asset-gen-spike/core/png.mjs` (`line 443`), `atomicWriteBytes` + `ingestPngBytes` from `../../asset-gen-spike/node/png-ingest.mjs` (`lines 18, 49`), and `publishForReview` from `../../review.mjs` (`line 14`). For a single-sketch run, optional `--publish-review <project>` calls `publishForReview(project, [clayOutPath])` while keeping `<id>.sketch-receipt.json` beside `--out-dir` outputs (`REVIEW/README.md:10-14`); for multi-plate comparison sets (such as the `24mm` + `85mm` dolly pair), individual renders omit `--publish-review` and publish both distinct clay basenames together in one `node tools/review.mjs <project> <plate1.clay.png> <plate2.clay.png>` call (because `publishForReview` removes and recreates `REVIEW/<project>/` with the current call's file list before rebuilding the index, `tools/review.mjs:13-22`).
2. **Test-budget & directory walker (`test-budget.json`, `tools/spike/test/run.mjs:22-33`):**
   - `run.mjs` counts *every* file inside any directory named `test`, `tests`, or `__tests__` (plus `*.(test|spec).*` anywhere).
   - Storing fixtures under `tools/three-sketch/fixtures/` and offline checks in `tools/three-sketch/verify.mjs` keeps `testFiles: 1` and `tests: 4` untouched.
   - **Explicit test non-scope:** No new `*.test.mjs` files, no `test-budget.json` ratchet raises, no fuzzers or synthetic test frameworks. `node tools/three-sketch/verify.mjs` is a standalone offline verifier (matching `tools/asset-gen-spike/verify.mjs`), not wired into `pnpm test` or `.github/workflows/post-merge-canaries.yml`.
3. **Container lockfile parity (`Dockerfile:8-12`, `pnpm-lock.yaml:1`):**
   - `Dockerfile` runs `pnpm@10` with `pnpm install --frozen-lockfile --ignore-scripts` against `lockfileVersion: '9.0'`. Installing `three` as exact `"0.187.0"` in `devDependencies` preserves `lockfileVersion: '9.0'` and passes `pnpm install --offline --frozen-lockfile --ignore-scripts` (verified in disposable clone).

## Phase 1 — Offline 3D Camera Core, WebGL2 Clay/ID Rasterizer & Verifier (Active)

### 1. Pure-ESM Camera & Scene Core (`tools/three-sketch/core/camera-sketch.mjs`)

- **Zero Node built-ins:** Pure Web-Standard ESM (`Math`, `Float64Array`, `Uint8Array`, plus relative pure-ESM import of `ASPECT_RATIOS` from `../../asset-gen-spike/core/nano-banana.mjs`); scanned line-by-line by `verify.mjs` for zero `node:*`, `fs`/`path`/`os`/`crypto`/`child_process`/`url`, `require(`, `process.`, or `Buffer` tokens, and executed directly inside the offline Chromium context.
- **Scene schema (`validateSketch(raw)`):**
  - `id`: safe slug `/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/` (no `..`).
  - Canvas dimensions: either explicit integer `width` and `height`, or `aspect_ratio` (from canonical `ASPECT_RATIOS`) + even integer `long_side` (`128..4096`, default `1024`; odd `long_side` values such as `1001` reject fail-closed with `ValidationError` before allocation) resolving the longer side to `long_side` and the shorter side to `Math.round((long_side * shortNum / longNum) / 2) * 2` (e.g. `"4:5"` at `long_side: 1000` -> `800 x 1000`). Both explicit and alias-resolved dimensions pass through **one shared resolved canvas admission check** requiring integers `64 <= width <= 4096`, `64 <= height <= 4096`, and `width * height <= 4_194_304` (so extreme small aliases such as `"1:8"` at `long_side: 128` -> `16 x 128` reject fail-closed because `16 < 64`).
  - Background & ground: `background` (`#RRGGBB` opaque neutral fill, default `#e9ecef`), `ground` (`{ enabled: boolean, y: number, size: number, color: "#RRGGBB" }`, default `enabled: true, y: 0, size: 40, color: "#cfd6dd"` so horizon and perspective convergence are readable without grid lines).
  - Lighting: `lighting` (`{ keyAzimuthDeg, keyElevationDeg, keyIntensity, ambientIntensity }`, defaults aligned to clear screen-space upper-left/front directional value separation, zero shadow-map artifacts).
  - Objects (`objects[]`, `1..64` total nodes, max group nesting depth `4`, unique `id` per node):
    - Primitives: `box` (`size: [w, h, d]`), `sphere` (`radius`), `cylinder` (`radiusTop`, `radiusBottom`, `height`), `cone` (`radius`, `height`), `plane` (`size: [w, h]`), and `group` (`children[]`, must contain at least one descendant geometry primitive).
    - Transform & style per node: `position: [x, y, z]`, `rotationDeg: [rx, ry, rz]` (intrinsic `XYZ` Euler in degrees), `scale: [sx, sy, sz]` (positive finite numbers), `color: "#RRGGBB"` (distinct matte clay value).
  - Camera (`camera`):
    - Right-handed world: `+X` right, `+Y` up, `+Z` toward viewer at `azimuthDeg = 0, elevationDeg = 0`.
    - `focalLengthMm`: finite number in `[12, 200]`.
    - `near`, `far`: finite numbers satisfying `0.01 <= near < far <= 10000` (defaults `0.1`, `500`).
    - `rollDeg`: finite degrees in `[-180, 180]` (default `0`).
    - Framing/pose: `target: [tx, ty, tz]` (default `[0, 0, 0]`) plus **either**:
      1. Orbit pose: `azimuthDeg` (`[-360, 360]`), `elevationDeg` (`[-90, 90]`), and **either** explicit `distance` (`> 0`, with `near < far`) **or** `frameFill` (`0.1..0.95`, optional `framingTargetId` defaulting when omitted to `objects[0].id`, the first top-level subject subtree's world AABB):
         - **Exact closed-form shifted-variable pairwise-quadratic `frameFill` solver (cancellation-free, off-axis-safe & single `shortSide` denominator):** Express the 8 world-AABB corners of `framingTargetId` in target-centered camera-basis coordinates `(x_i, y_i, z_i)` (`x` along `right`, `y` along `up`, `z` along `forward`, so at orbit distance `d > 0` each corner has view-space depth `z_view,i(d) = z_i - d`). Let `z_max = max_i(z_i)` and `z_min = min_i(z_i)` be the nearest and farthest target corner projections along `forward`, and parameterize distance relative to the nearest target corner via `h = d - z_max` (`d = z_max + h`) with non-negative local corner offsets `a_i = z_max - z_i >= 0` (`d - z_i = h + a_i`, eliminating catastrophic `O(z_max^2)` discriminant cancellation for targets translated far from `target`). Define the valid interval `h_min = Math.max(near * 1.05, 1e-6 - z_max)` (enforcing both `d >= 1e-6 > 0` and all target corners strictly in front of `near`) and `h_max = far * 0.99 - (z_max - z_min)`; reject fail-closed (`ValidationError`) if `!(h_min < h_max)`. Using the single pixel focal scale `fPx = width * focalLengthMm / gateWidthMm` (`=== height * focalLengthMm / gateHeightMm`) and **one shorter-canvas-side denominator** `shortSide = Math.min(width, height)` (`targetSpanPx = frameFill * shortSide` per issue `#132` Phase 1 §1), evaluate `spanPxAtH(h) = Math.max(max_i px_i(h) - min_i px_i(h), max_i py_i(h) - min_i py_i(h))` with `px_i(h) = fPx * x_i / (h + a_i)` and `py_i(h) = fPx * y_i / (h + a_i)`. Solve `spanPxAtH(h) === targetSpanPx` analytically across all 28 corner pairs `(i, j)`, both axes `u in {x, y}`, and signs `s in {-1, +1}` via the translation-invariant quadratic `targetSpanPx * (h + a_i) * (h + a_j) = s * fPx * ((u_i - u_j) * h + (u_i * a_j - u_j * a_i))`. Filter real roots to `h in [h_min, h_max]` whose full 8-corner `|spanPxAtH(h) - targetSpanPx| <= 1e-5 px`; reject fail-closed if no valid root exists, select the **largest valid root** `h_best = max(hRoots)`, and return `d = z_max + h_best`.
      2. Shorthand `position: [px, py, pz]` (rejected if coincident with `target` or if horizontal offset `hypot(dx, dz) < 1e-6` without explicit `azimuthDeg`, preventing silent pole ambiguity), deterministically converted to `{ azimuthDeg, elevationDeg, distance }`.
- **Single portrait-aware inscribed `36 x 24 mm` sensor rule (`solveCamera(normalizedSketch)`):**
  - `sensorWidthMm = width >= height ? 36 : 24`, `sensorHeightMm = width >= height ? 24 : 36`.
  - Canvas aspect `a = width / height`, sensor aspect `s = sensorWidthMm / sensorHeightMm`.
  - If `a >= s`: `gateWidthMm = sensorWidthMm`, `gateHeightMm = sensorWidthMm / a`.
  - Else (`a < s`): `gateHeightMm = sensorHeightMm`, `gateWidthMm = sensorHeightMm * a`.
  - Diagonal `hypot(gateWidthMm, gateHeightMm) <= hypot(36, 24) ~= 43.2666 mm` for every aspect ratio.
  - `hfovRad = 2 * Math.atan(gateWidthMm / (2 * focalLengthMm))`, `vfovRad = 2 * Math.atan(gateHeightMm / (2 * focalLengthMm))`.
  - Lens category table: `< 24`: `"ultra-wide"`, `24 <= f < 35`: `"wide-angle"`, `35 <= f <= 60`: `"standard"`, `60 < f <= 105`: `"medium-telephoto"`, `> 105`: `"telephoto"`.
- **Core-owned 4x4 matrices & 6-plane frustum-clipped analytic projection (`GUIDING-PRINCIPLES.md` §2):**
  - Construct orthonormal camera basis `(right, up, forward)` where `forward` points from `target` to `cameraPosition` (`camera` looks along `-forward`):
    - At non-polar elevations (`|elevationDeg| < 90`), `worldUp = [0, 1, 0]`, `right = normalize(cross(worldUp, forward))`, `up0 = cross(forward, right)`.
    - At exact poles (`elevationDeg === 90` or `-90`), `forward = [0, +-1, 0]`; use deterministic continuous reference `right0 = [cos(az), 0, -sin(az)]` and `up0 = cross(forward, right0)` so `azimuthDeg` smoothly rotates the top-down frame with zero NaN or gimbal jump.
    - Apply `rollDeg` rotation around the viewing axis (`-forward`).
  - Export column-major 16-element `viewMatrix` and OpenGL/WebGL clip-space `projectionMatrix` (`[-1, 1]` NDC depth), plus:
    - `projectWorldPoint(worldPoint, solved)`: transform `[x, y, z, 1]^T` by `P * V` into homogeneous clip space `(x_c, y_c, z_c, w_c)`. Return `null` when outside the closed frustum (`!(w_c > 0)` or `|x_c| > w_c` or `|y_c| > w_c` or `|z_c| > w_c`); otherwise perspective-divide `(x_ndc, y_ndc, z_ndc) = (x_c / w_c, y_c / w_c, z_c / w_c)` and map into the shared top-down pixel coordinates `px = (x_ndc * 0.5 + 0.5) * width`, `py = (0.5 - y_ndc * 0.5) * height`, returning `{ x: px, y: py, ndcZ: z_ndc }` (per issue `#132` Phase 1 §1 analytic point projection).
    - `projectWorldAABB`: compute the exact 3D convex-polyhedron intersection `AABB ∩ Frustum` by combining (a) all vertices produced by Sutherland-Hodgman polygon clipping of the 6 world-AABB quad faces in homogeneous clip space `(x_c, y_c, z_c, w_c) = P * V * [x, y, z, 1]^T` against all 6 WebGL frustum half-spaces (`w_c +- x_c >= 0`, `w_c +- y_c >= 0`, `w_c +- z_c >= 0`), **union** (b) any of the 8 world-space frustum corners (`(x_ndc, y_ndc, z_ndc) in {-1, +1}^3` unprojected via `(P * V)^-1`) that lie inside `[minX, maxX] x [minY, maxY] x [minZ, maxZ]` (covering AABBs that contain frustum corners or enclose the entire frustum even when all 6 AABB faces lie outside the frustum). Return `null` when this combined intersection vertex set is empty; otherwise perspective-divide/map all intersection vertices into clamped top-down pixel coordinates (`px = (x_ndc * 0.5 + 0.5) * width`, `py = (0.5 - y_ndc * 0.5) * height`) and return `{ x, y, width, height, clipped }` (`clipped: true` whenever any of the 8 AABB corners lay outside any frustum half-space). For unoccluded axis-aligned `box`/`plane` primitives outside the near plane with a visible surface in frame, `analyticBounds` match flat-ID `objectBounds` within `<= 3 px`; for curved or rotated primitives (`sphere`, `cylinder`, `cone`, rotated boxes), `analyticBounds` are conservative outer envelopes containing any visible `objectBounds`.
    - `horizonCenterPct`: `0..100` when the infinite horizon ray along the camera's horizontal sightline intersects `[0, height]` at `|rollDeg| < 1e-6`, `null` when off-canvas, at `+-90 deg` poles, or rolled.
- **Positive `AS-9` / `AS-15` prompt descriptor (`buildCameraPromptBlock(solved)`):**
  - Pure positive declarative clause naming shot elevation/angle, `focalLengthMm` 35mm-equivalent lens category & perspective character, subject framing percentage, horizon placement (when in-frame), and screen-space directional key light (for example: `"Three-quarter elevated tabletop view, 85mm medium-telephoto 35mm-equivalent lens, compressed perspective, primary subject filling 52% of frame, horizon near upper third, soft upper-left directional key light"`). Zero quality boosters (`AS-9`) and zero negative/clay exclusions (`AS-15`).

### 2. Offline Playwright + Three.js Rasterizer & CLI (`tools/three-sketch/node/render-sketch.mjs`)

- **CLI interface:**
  ```text
  node tools/three-sketch/node/render-sketch.mjs <sketch.json> --out-dir <dir> [--emit-mask] [--publish-review <project>]
  ```
  *(Outputs `<id>.clay.png`, optional `<id>.mask.png`, and `<id>.sketch-receipt.json` inside `<dir>` after `within` containment checks against the authorized output directory. When `--publish-review <project>` is passed for a single sketch, validates `<project>` (`^[a-z0-9][a-z0-9._-]*$` case-insensitive per `tools/review.mjs:15`) and rejects fail-closed **before** writing any outputs or invoking `publishForReview` whenever the resolved `--out-dir` equals or is contained within `REVIEW/<project>/` (`within(resolvedReviewProjectDir, resolvedOutDir)` across realpath-resolved existing ancestors/targets, preventing `publishForReview`'s `fs.rm(dir, { recursive: true, force: true })` from deleting CLI outputs or pre-existing files on error); otherwise calls `publishForReview(project, [clayOutPath])` so only the clay PNG is copied into `REVIEW/<project>/` while `<id>.sketch-receipt.json` and optional `<id>.mask.png` stay beside `--out-dir` per `REVIEW/README.md:10-14`. Multi-plate comparison sets omit `--publish-review` on individual renders and publish all plates together in one `node tools/review.mjs <project> <plate1.clay.png> <plate2.clay.png>` call so sibling plates are never clobbered.)*
- **Offline path-preserved synthetic-origin closure:**
  - Read `<sketch.json>` with `readBounded(sketchPath, 256 * 1024, 'sketch')`, parse & `validateSketch`.
  - Read the local runtime files from disk via `readBounded`: `node_modules/three/package.json` (version metadata), `node_modules/three/build/three.module.js`, `node_modules/three/build/three.core.js`, `tools/three-sketch/core/camera-sketch.mjs`, and `tools/asset-gen-spike/core/nano-banana.mjs`.
  - Launch headless Chromium via unmodified `launchPlaywright()` (`tools/render.mjs:137-140`), create an isolated offline context (`{ viewport: { width, height }, deviceScaleFactor: 1, javaScriptEnabled: true, offline: true, serviceWorkers: 'block' }`), and install a single `context.route('**/*', ...)`:
    - Fulfill **only** the 5 exact path-preserved URLs on `https://three-sketch.invalid`:
      1. `/index.html`
      2. `/node_modules/three/build/three.module.js`
      3. `/node_modules/three/build/three.core.js` (relative import of `three.module.js`)
      4. `/tools/three-sketch/core/camera-sketch.mjs`
      5. `/tools/asset-gen-spike/core/nano-banana.mjs` (relative `ASPECT_RATIOS` import of `camera-sketch.mjs`)
      *(Reconciles issue `#132`'s 3-entry summary with the 2 exact relative module dependencies so zero code or `ASPECT_RATIOS` list is duplicated or rewritten.)*
    - For **any** other URL, push the URL string onto `blockedRequests[]` and call `route.abort()`. Fail closed if `blockedRequests.length > 0` during rendering.
  - Pass the normalized sketch + solved matrices via `page.evaluate(payload => window.__renderThreeSketch(payload), payload)` (never interpolated into HTML).
- **WebGL2 two-pass deterministic rendering & direct `gl.readPixels` capture:**
  - Create `<canvas width=W height=H>` and explicitly request `webgl2` (`antialias: true`, `alpha: false`, `preserveDrawingBuffer: true`, `premultipliedAlpha: false`); fail closed with a clear diagnostic if WebGL2 context is `null`.
  - Configure `THREE.WebGLRenderer({ canvas, context: gl, antialias: true })`, `renderer.setPixelRatio(1)`, `renderer.setSize(width, height, false)`, `renderer.outputColorSpace = THREE.SRGBColorSpace`, `renderer.toneMapping = THREE.NoToneMapping`.
  - Construct `THREE.PerspectiveCamera`, set `camera.matrixAutoUpdate = false`, and load the core's exact `viewMatrix` (`matrixWorldInverse` and inverse `matrixWorld`) and `projectionMatrix` (`projectionMatrix` and `projectionMatrixInverse`) directly—never calling `camera.lookAt` or `camera.setFocalLength`.
  - Use fixed high-density tessellation (`64` radial segments, `48` height/latitudinal segments on spheres/cylinders/cones) so curved silhouettes stay smooth.
  - **Pass 1 (`clay`):** Render matte `MeshLambertMaterial` subject primitives + optional ground plane with directional key light + hemisphere/ambient fill; read back RGBA8 pixels via `gl.readPixels`, unflip rows vertically (`y_top = H - 1 - y_gl`), encode via `encodeRgba8Png` (`core/png.mjs:443`), normalize via `ingestPngBytes(..., { requireRendererCompatible: true, requireAlpha: false })` (`node/png-ingest.mjs:49`), and write `<id>.clay.png` via `atomicWriteBytes` (`node/png-ingest.mjs:18`).
  - **Pass 2 (clone-probe-pinned linear flat-ID & pure-binary `{0, 255}` `mask`):** Render into `new THREE.WebGLRenderTarget(width, height, { samples: 0, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.UnsignedByteType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace })` with ground plane hidden and `renderer.setClearColor(new THREE.Color(0, 0, 0), 1)`. Assign each geometry primitive `idx` (`id = idx + 1`, `1..64`) a `new THREE.MeshBasicMaterial({ toneMapped: false })` whose color is set via `material.color.setRGB(((id >> 16) & 255) / 255, ((id >> 8) & 255) / 255, (id & 255) / 255, THREE.LinearSRGBColorSpace)` (proven in disposable clone probe to preserve exact `[1, 2, 64, 255, 256, 65537]` bytes without sRGB-to-linear quantization). Read back pixels via `renderer.readRenderTargetPixels` (unflipping rows vertically) and unpack `(r << 16) | (g << 8) | b` to compute:
    - Exact visible pixel `subjectBBox` (`{ x, y, width, height }` or `null`)
    - Exact per-primitive and per-group visible `objectBounds[nodeId]` (`{ x, y, width, height, visiblePixels }` or `null`), alongside core `analyticBounds[nodeId]`
    - Pure-binary `{0, 255}` opaque RGBA8 mask bytes (`r = g = b = unpackedId > 0 ? 255 : 0, a = 255`); when `--emit-mask` is passed, encode via `encodeRgba8Png`, normalize via `ingestPngBytes(..., { requireRendererCompatible: true })`, and write `<id>.mask.png` via `atomicWriteBytes`.
- **Receipt (`<id>.sketch-receipt.json`):**
  - Record `schemaVersion: "1.0.0"`, `id`, `analytic` (`canvas`, `sensor`, `camera`, `matrices`, `analyticBounds`, `cameraPromptBlock`), and `raster` (`toolchain: { chromiumVersion, threeVersion, webglRenderer, webglVendor }`, `subjectBBox`, `objectBounds`, `outputs.clay` with `path`, `sha256`, `width`, `height`, `byteLength`, `rendererCompatible`, plus `outputs.mask` when emitted).

### 3. Committed Dolly-Zoom Fixtures & Standalone Verifier (`tools/three-sketch/fixtures/` & `verify.mjs`)

- **Fixtures (`tools/three-sketch/fixtures/`):**
  - `tabletop-24mm-dolly.json` and `tabletop-85mm-dolly.json`: identical multi-depth tabletop blockout (foreground hero box/pedestal + mid-ground sphere + rear reference monolith on ground horizon plane) framed with `frameFill: 0.52` on the foreground hero box (`framingTargetId: "hero-box"`) at `24mm` vs `85mm`, demonstrating wide-angle depth expansion vs telephoto background compression at constant foreground subject pixel span.
- **Standalone offline verifier (`node tools/three-sketch/verify.mjs`):**
  - **V1 (Pure-ESM & in-browser aspect/dimension admission):** Scans `tools/three-sketch/core/*.mjs` for zero `node:*`, `Buffer`, `process.`, or `require(` tokens, and executes `validateSketch` from `/tools/three-sketch/core/camera-sketch.mjs` inside the offline Chromium context confirming `"4:5"` + `long_side: 1000` -> `800 x 1000`, rejecting `"1:8"` + `long_side: 128` (`16 < 64` shared per-side floor), rejecting odd `long_side: 1001`, and rejecting an unsupported `aspect_ratio` alias.
  - **V2 (Sensor gate, pole math & analytic point projection):** Verifies portrait/landscape `36 x 24 mm` inscribed gate dimensions (`<= 43.27 mm` diagonal) across all 14 `ASPECT_RATIOS`, lens category boundaries, finite orthonormal matrices + zero gimbal jump at `elevationDeg = +-90 deg` and `0 deg`, and `projectWorldPoint` in-frustum vs out-of-frustum controls (identity view on `1024 x 1024` at `24mm` on `24mm` square gate with `near = 0.1, far = 10` maps `[1, 0.5, -4]` to `[768, 384]` and `[0, 0, -11]` to `null`).
  - **V3 (Two-shot `24mm` vs `85mm` optical proof, off-axis, translated & non-square `frameFill`):**
    - *Shot A (fixed position):* At fixed `distance`, `24mm` vs `85mm` changes projected widths while keeping rear-to-front width ratio constant (within `<= 1.5%` raster quantization).
    - *Shot B (`frameFill` dolly-zoom, non-square `shortSide`, off-axis roots & large-offset numerical stability):* Solving `distance` via `frameFill: 0.52` on an unoccluded centered `[2, 2, 2]` box on `1024 x 1024` yields `532.48 px` analytically (`< 0.01 px` cross-lens delta) and matches foreground raster span between `24mm` and `85mm` within `<= 3 px` while shifting rear-to-front width ratio by `> 1.8x`; on a `[2, 2, 2]` box translated to `[0, 0, 10000000]` (`target = [0, 0, 0]`, `near = 0.1, far = 500`, `1024 x 1024`, `24mm`, `frameFill = 0.52`), returns `d ~= 10000004.846153846` with `532.48 px` span and residual `<= 1e-5 px`; on a non-square `1200 x 800` canvas at `24mm`, a `[2, 0.5, 2]` box at `frameFill: 0.52` solves to `416 px` (`52%` of `800`); on the off-axis slab (`1024 x 1024`, `24mm`, `azimuth = atan(1/2)`, `near = 0.95`, `far = 50`, `frameFill = 0.1`), selects the outer positive root (`d ~= 13.8274`) with `102.4 px` unclipped span; and rejects an infeasible `[near, far]` case fail-closed.
  - **V4 (Frustum-AABB volume intersection, low-ID non-aliasing, orientation & binary mask purity):** Asserts `projectWorldAABB` returns `null` for a box wholly beyond `far` (`z_view = [-21, -19]` with `near = 0.1, far = 10`), finite clipped top-down bounds for a near-straddling box, and a full-canvas `{ x: 0, y: 0, width, height, clipped: true }` envelope when the entire frustum (`200mm`, `near = 0.1, far = 10`) lies strictly inside a visible sphere's AABB (`center = [6, 6, -6], radius = 10`); asserts unoccluded aligned visible `box` `analyticBounds` match flat-ID `objectBounds` within `<= 3 px` while curved `sphere` `objectBounds` lie inside conservative `analyticBounds` (`+- 2 px`); asserts low node IDs `1`, `2`, and higher node IDs survive Pass 2 flat-ID readback distinctly without disappearing to `0` or aliasing; verifies an asymmetric upper-left red / lower-right blue test scene reads back unflipped; and verifies every emitted mask pixel channel is strictly `0` or `255` with `alpha === 255` (passing `decodeMaskPng` + `inspectPng`) and `clay` passes `inspectPng`.
  - **V5 (Fail-closed security, `REVIEW/<project>/` overlap guard & `.invalid` network-abort red control):** Asserts schema rejection on path traversal IDs, oversized pixel counts (`> 4_194_304`), deep nesting (`> 4`), coincident `position == target`, `near >= far`; asserts `--publish-review <project>` with `--out-dir REVIEW/<project>` (and descendant `REVIEW/<project>/sub`) exits non-zero with a validation error before writing or deleting anything (preserving a pre-existing sentinel file inside `REVIEW/<project>/`, cleaned up in `finally`); and runs a browser fetch to reserved `https://probe.invalid/blocked.js` confirming `context.route` aborts it and records `'https://probe.invalid/blocked.js'` in `blockedRequests`.

### Phase 1 Implementation Sequence (5 Steps)

1. Install exact-pinned `"three": "0.187.0"` in `package.json` `devDependencies`, verifying `pnpm-lock.yaml` stays `lockfileVersion: '9.0'` and `pnpm install --offline --frozen-lockfile --ignore-scripts` passes.
2. Author `tools/three-sketch/core/camera-sketch.mjs` (schema validation importing canonical `ASPECT_RATIOS` with unified `[64..4096]` admission, `36 x 24 mm` gate math, shifted-variable `h = d - z_max` pairwise-quadratic `frameFill` solver using `shortSide`, core 4x4 matrices, `projectWorldPoint` + frustum-AABB volume-intersection `projectWorldAABB`, `cameraPromptBlock`).
3. Author `tools/three-sketch/node/render-sketch.mjs` (5-route path-preserved synthetic-origin offline closure, WebGL2 clay + linear-RGB flat-ID/mask passes, `gl.readPixels` -> `encodeRgba8Png` -> `ingestPngBytes`, receipt writer, optional single-sketch `--publish-review <project>`).
4. Author `tools/three-sketch/fixtures/tabletop-24mm-dolly.json` & `tabletop-85mm-dolly.json` and `tools/three-sketch/verify.mjs` (V1-V5).
5. Run `node tools/three-sketch/verify.mjs`, execute the `/start-task` smoke check (main path: render `tabletop-24mm-dolly.json` and `tabletop-85mm-dolly.json` via CLI, publish both plates together via `node tools/review.mjs three-sketch-foundation <24mm.clay.png> <85mm.clay.png>`, and visually inspect both plates per `SYSTEM-INSTRUCTIONS.md:88-104`; adjacent path: `+90 deg` top-down polar shot with `--emit-mask` and single-sketch `--publish-review` into a temporary/cleaned test slug or verified publish path keeping `.sketch-receipt.json` beside `--out-dir`, plus invalid-JSON fail-closed CLI exit `1`; record commands, digests, and verdict in `TESTS-RESULTS/2026-12-10+GH-132/smoke.md`), update `CHANGELOG.md`, and run `pnpm test` + `utils/pdda/pdda.sh run`.

### Phase 1 QA Gate
- [x] Codex Plan QA (`relay-xyz`, `relay-system/2026-12-10/gh132-plan-qa.md`): Rounds 1–4 verified all analytic, WebGL2 linear flat-ID, and offline-closure contracts (`[Pass]`); operator authorized the 1-clause `--out-dir` vs `REVIEW/<project>/` overlap guard on Round 4's single remaining finding (`2026-12-11`) to proceed into Step 7 + Step 8 Codex Final QA.
- [x] `pnpm install --offline --frozen-lockfile --ignore-scripts` exits `0` with `lockfileVersion: '9.0'`.
- [x] `node tools/three-sketch/verify.mjs` exits `0` (all V1-V5 checks + red controls passing).
- [x] Smoke check recorded under `TESTS-RESULTS/2026-12-10+GH-132/smoke.md` and both `24mm` + `85mm` dolly-zoom plates published together to `REVIEW/three-sketch-foundation/` via `node tools/review.mjs`.
- [x] `pnpm test` (`4/4` canaries, `1/1` test files) and `utils/pdda/pdda.sh run` exit `0`.
- [ ] Codex Final QA (`relay-xyz`, `relay-system/2026-12-11/gh132-final-qa.md`) `STATUS: Approved` (verdict recorded in `relay-system/2026-12-11/gh132-final-qa.md` so the Codex approval commit remains the exact unedited PR head).

## Phase 2 — Capped Live A/B Gate, Provider Helpers & Studio Scrubber (Deferred)

- **Exit gate into Phase 2 implementation:** Run an operator-approved, written-cap (`<= 4` takes) live A/B comparison at constant foreground subject framing (`clay` guide + `cameraPromptBlock` vs prose-only) on `gemini-nano-banana-3` and/or Higgsfield CLI (`SOP.md` upload consent + alpha/visual inspection) to measure focal-length preservation without clay-material bleed.
- **Deferred deliverables:** Mode-specific job wiring helpers, optional transparent-background clay & human-only wireframe overlay, `orthographic` camera mode, interactive orbit/focal scrubber in `tools/studio.mjs`, and updates to `SOP.md` + `skills/gemini-image/SKILL.md`.
- **Phase 2 QA Gate:** Live A/B evidence recorded under `TESTS-RESULTS/`, `SOP.md` Known Limits updated with measured take counts, and double-relay Codex QA `Approved`.

## Phase 3 — Recipe Slot Binding & Multi-Pass Perception Guides (Deferred)

- **Deferred deliverables:** Consume `objectBounds` / `subjectBBox` in `design-intake` / layout recipe authoring workflows, evaluate depth/normal pass export, and evaluate `tools/plugin-api.mjs` export only if external repositories require a supported cross-repo API.
- **Phase 3 QA Gate:** End-to-end recipe composition verified across Satori and Playwright backends, `pnpm test` + `utils/pdda/pdda.sh run` passing, and Codex Final QA `Approved`.
