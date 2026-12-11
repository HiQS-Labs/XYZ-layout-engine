---
gh_issue: 132
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132
title: "Three.js 3D camera & focal-length sketch integration for generative AI reference mockups"
goal: "Deliver the Phase 1 offline Three.js 3D camera-sketch foundation under tools/three-sketch/ (pure-ESM 36x24mm camera & dolly-zoom core, allowlisted headless WebGL2 clay/flat-ID rasterizer, toolchain-tagged receipt, REVIEW/ publication, and standalone verify.mjs) without editing catalog-pinned files or inflating test-budget.json."
owner: Antigravity
status: "Active — Phase 1 plan drafted; entering Codex Plan QA"
created: 2026-12-10
updated: 2026-12-10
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
| Filed [#132](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132) after reconciling Astra (`gpt-6.2-astra`) and Fable (`claude-fable-5-2`) `/idea` reviews, provisioned isolated task clone on `feat/XYZ-layout-engine-gh132-three-sketch-2026-12-10`, registered `releases.db` pickup, and drafted the Phase 1 plan. | Run Codex Plan QA via `relay-xyz`, adjudicate any findings, then implement and verify Phase 1 (`tools/three-sketch/`). |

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
  - `GROUND:` `tools/render.mjs:137-140` (`launchPlaywright`), `tools/request.mjs:12,48` (`readBounded`, `within`), `tools/asset-gen-spike/core/nano-banana.mjs:10-25` (`ASPECT_RATIOS`, renderer ceilings), `tools/asset-gen-spike/node/png-ingest.mjs:10,49,105` (`encodeRgba8Png`, `ingestPngBytes`), `tools/review.mjs:14` (`publishForReview`), `tools/spike/test/run.mjs:22-33` (`test-budget.json` walker), `Dockerfile:8-12` (`pnpm@10 --frozen-lockfile` requiring `lockfileVersion: '9.0'`).
  - `FALSIFY:` Two load-bearing beliefs tested before coding: (1) *"Headless Chromium via unmodified `launchPlaywright()` lacks WebGL2 or requires editing catalog-pinned `tools/render.mjs`"* — **disproved**: Playwright `1.64.0` passes `--enable-unsafe-swiftshader` and `--force-color-profile=srgb` by default, creating a 4x-MSAA WebGL2 context (`8192` max renderbuffer) with zero edits to `tools/render.mjs`. (2) *"`page.setContent()` can import `local-file-scheme` `node_modules/three/build/three.module.js` under `route.abort()`"* — **disproved**: Chromium blocks local-file URL module imports from `setContent` and `three.module.js` imports sibling `./three.core.js`; resolved by serving only the synthetic-origin closure (`https://three-sketch.invalid/`) from `readBounded` disk bytes via `route.fulfill` and aborting everything else.
  - `SMALLEST:` 1 pure-ESM camera/schema module (`core/camera-sketch.mjs`), 1 offline Playwright/WebGL2 CLI rasterizer (`node/render-sketch.mjs`), 2 constant-subject-size `24mm` vs `85mm` fixtures (`fixtures/`), and 1 standalone verifier (`verify.mjs`) — skipped: `orthographic`, `torus`/`capsule`, `wireframe`, transparent-clay edges, `nanoBananaJobFragment`, and `studio.mjs` UI, add in Phase 2 after capped live A/B proof.
  - `UNKNOWNS:` How strongly `gemini-nano-banana-3` and `gpt_image_2_5` preserve 3D clay lens perspective vs clay surface texture — settled by Phase 2's operator-approved `<= 4`-take live A/B exit gate.
- **Preflight Bet Check:**
  - *Outcome sought:* Give generative AI image jobs a deterministic, seam-free 3D perspective & focal-length visual reference mockup (plus positive `AS-9`/`AS-15` camera prompt clause and pixel-exact subject bounds) without camera-angle splicing or 2D collage seams.
  - *Smallest viable bet:* Offline `sketch.json` -> `clay` PNG + flat-ID/binary `mask` pixel bounds + `<id>.sketch-receipt.json` + `REVIEW/` visual proof (`24mm` vs `85mm` dolly-zoom). Explicit non-goals: no core renderer/recipe edits, no paid API calls, no interactive browser UI.
  - *Alternatives rejected:* (a) Prose-only camera/focal prompts (empirically drift across paid takes); (b) Hand-pasted 2D collage guides (bake visible seams per `AS-16` / Higgsfield Trap 8 and conflict across multi-angle photos per Trap 7); (c) Raw WebGL without `three` (hundreds of lines of custom mesh/normal/matrix boilerplate for zero product gain when `three` has zero transitive dependencies).
  - *Rollback / containment:* `git revert` of the additive `tools/three-sketch/` directory and `three` devDependency cleanly restores pre-GH-132 state with zero schema or catalog migrations.

## Grounded Recon (Base `7f165d6`)

1. **Catalog-pinned boundary (`tools/catalog.sql`, `tools/spike/test/canaries.test.mjs:610-616`):**
   - `tools/render.mjs`, `tools/request.mjs`, `tools/spike/assets.mjs`, `tools/spike/scene.mjs`, and `tools/recipes/*.mjs` are SHA-256-pinned in `tools/catalog.sql`. None of them are modified.
   - `tools/three-sketch/node/render-sketch.mjs` imports `launchPlaywright` from `../../render.mjs`, `readBounded` and `within` from `../../request.mjs`, `ASPECT_RATIOS` from `../../asset-gen-spike/core/nano-banana.mjs`, `encodeRgba8Png`, `ingestPngBytes`, and `atomicWriteBytes` from `../../asset-gen-spike/node/png-ingest.mjs`, and `publishForReview` from `../../review.mjs`.
2. **Test-budget & directory walker (`test-budget.json`, `tools/spike/test/run.mjs:22-33`):**
   - `run.mjs` counts *every* file inside any directory named `test`, `tests`, or `__tests__` (plus `*.(test|spec).*` anywhere).
   - Storing fixtures under `tools/three-sketch/fixtures/` and offline checks in `tools/three-sketch/verify.mjs` keeps `testFiles: 1` and `tests: 4` untouched.
   - **Explicit test non-scope:** No new `*.test.mjs` files, no `test-budget.json` ratchet raises, no fuzzers or synthetic test frameworks. `node tools/three-sketch/verify.mjs` is a standalone offline verifier (matching `tools/asset-gen-spike/verify.mjs`), not wired into `pnpm test` or `.github/workflows/post-merge-canaries.yml`.
3. **Container lockfile parity (`Dockerfile:8-12`, `pnpm-lock.yaml:1`):**
   - `Dockerfile` runs `pnpm@10` with `pnpm install --frozen-lockfile --ignore-scripts` against `lockfileVersion: '9.0'`. Installing `three` as an exact version (`"three": "0.187.0"` or latest exact semver) must preserve `lockfileVersion: '9.0'` and pass `pnpm install --frozen-lockfile`.

## Phase 1 — Offline 3D Camera Core, WebGL2 Clay/ID Rasterizer & Verifier (Active)

### 1. Pure-ESM Camera & Scene Core (`tools/three-sketch/core/camera-sketch.mjs`)

- **Zero Node built-ins:** Pure Web-Standard ESM (`Math`, `Float64Array`, `Uint8Array`); scanned line-by-line by `verify.mjs` for zero `node:*`, `fs`/`path`/`os`/`crypto`/`child_process`/`url`, `require(`, `process.`, or `Buffer` tokens, and also executed inside the offline Chromium context.
- **Scene schema (`validateSketch(raw)`):**
  - `id`: safe slug `/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/` (no `..`).
  - Canvas dimensions: either explicit integer `width` and `height` (`64..4096` each, `width * height <= 4_194_304`), or `aspect_ratio` (from the 14 `ASPECT_RATIOS`) + `long_side` (`128..4096`, default `1024`) deterministically rounded to even pixel dimensions within `width * height <= 4_194_304`.
  - Background & ground: `background` (`#RRGGBB` opaque neutral fill, default `#e9ecef`), `ground` (`{ enabled: boolean, y: number, size: number, color: "#RRGGBB" }`, default `enabled: true, y: 0, size: 40, color: "#cfd6dd"` so horizon and perspective convergence are readable without grid lines).
  - Lighting: `lighting` (`{ keyAzimuthDeg, keyElevationDeg, keyIntensity, ambientIntensity }`, defaults aligned to clear screen-space upper-left/front directional value separation, zero shadow-map artifacts).
  - Objects (`objects[]`, `1..64` total nodes, max group nesting depth `4`, unique `id` per node):
    - Primitives: `box` (`size: [w, h, d]`), `sphere` (`radius`), `cylinder` (`radiusTop`, `radiusBottom`, `height`), `cone` (`radius`, `height`), `plane` (`size: [w, h]`), and `group` (`children[]`).
    - Transform & style per node: `position: [x, y, z]`, `rotationDeg: [rx, ry, rz]` (intrinsic `XYZ` Euler in degrees), `scale: [sx, sy, sz]` (positive finite numbers), `color: "#RRGGBB"` (distinct matte clay value).
  - Camera (`camera`):
    - Right-handed world: `+X` right, `+Y` up, `+Z` toward viewer at `azimuthDeg = 0, elevationDeg = 0`.
    - `focalLengthMm`: finite number in `[12, 200]`.
    - `near`, `far`: finite numbers satisfying `0.01 <= near < far <= 10000` (defaults `0.1`, `500`).
    - `rollDeg`: finite degrees in `[-180, 180]` (default `0`).
    - Framing/pose: `target: [tx, ty, tz]` (default `[0, 0, 0]`) plus **either**:
      1. Orbit pose: `azimuthDeg` (`[-360, 360]`), `elevationDeg` (`[-90, 90]`), and **either** explicit `distance` (`> near`) **or** `frameFill` (`0.1..0.95`, optional `framingTargetId` defaulting to the first top-level subject or whole-subject world AABB bounding sphere/extent: solves `distance = (subjectRadius / Math.tan(minFovRad / 2)) / frameFill` or exact view-space projected span along the sightline so the target subject spans `frameFill` of `Math.min(width, height)`!), **or**
      2. Shorthand `position: [px, py, pz]` (rejected if coincident with `target` or if horizontal offset `hypot(dx, dz) < 1e-6` without explicit `azimuthDeg`, preventing silent pole ambiguity), deterministically converted to `{ azimuthDeg, elevationDeg, distance }`.
- **Single portrait-aware inscribed `36 × 24 mm` sensor rule (`solveCamera(normalizedSketch)`):**
  - `sensorWidthMm = width >= height ? 36 : 24`, `sensorHeightMm = width >= height ? 24 : 36`.
  - Canvas aspect `a = width / height`, sensor aspect `s = sensorWidthMm / sensorHeightMm`.
  - If `a >= s`: `gateWidthMm = sensorWidthMm`, `gateHeightMm = sensorWidthMm / a`.
  - Else (`a < s`): `gateHeightMm = sensorHeightMm`, `gateWidthMm = sensorHeightMm * a`.
  - Diagonal `hypot(gateWidthMm, gateHeightMm) <= hypot(36, 24) ≈ 43.2666 mm` for every aspect ratio.
  - `hfovRad = 2 * Math.atan(gateWidthMm / (2 * focalLengthMm))`, `vfovRad = 2 * Math.atan(gateHeightMm / (2 * focalLengthMm))`.
  - Lens category table: `< 24`: `"ultra-wide"`, `24 <= f < 35`: `"wide-angle"`, `35 <= f <= 60`: `"standard"`, `60 < f <= 105`: `"medium-telephoto"`, `> 105`: `"telephoto"`.
- **Core-owned 4×4 matrices & analytic projection (`GUIDING-PRINCIPLES.md` §2):**
  - Construct orthonormal camera basis `(right, up, forward)` where `forward` points from `target` to `cameraPosition` (`camera` looks along `-forward`):
    - At non-polar elevations (`|elevationDeg| < 90`), `worldUp = [0, 1, 0]`, `right = normalize(cross(worldUp, forward))`, `up0 = cross(forward, right)`.
    - At exact poles (`elevationDeg === 90` or `-90`), `forward = [0, ±1, 0]`; use deterministic continuous reference `right0 = [cos(az), 0, -sin(az)]` and `up0 = cross(forward, right0)` so `azimuthDeg` smoothly rotates the top-down frame with zero NaN or gimbal jump.
    - Apply `rollDeg` rotation around the viewing axis (`-forward`).
  - Export column-major 16-element `viewMatrix` and OpenGL/WebGL clip-space `projectionMatrix` (`[-1, 1]` NDC depth), plus `projectWorldAABB` (clipping the 12 box edges against the near plane `z_view <= -near` before perspective division, returning `{ x, y, width, height, clipped }` in top-left pixel coordinates `[0..width, 0..height]`, or `null` if wholly behind/outside frustum) and `horizonCenterPct` (`0..100` when the infinite horizon ray along camera center horizontal direction intersects the vertical canvas span at `|rollDeg| < 1e-6`, `null` when off-canvas, vertical pole, or rolled).
- **Positive `AS-9` / `AS-15` prompt descriptor (`buildCameraPromptBlock(solved)`):**
  - Pure positive declarative clause naming shot elevation/angle, `focalLengthMm` 35mm-equivalent lens category & perspective character, subject framing percentage, horizon placement (when in-frame), and screen-space directional key light (for example: `"Three-quarter elevated tabletop view, 85mm medium-telephoto 35mm-equivalent lens, compressed perspective, primary subject filling 62% of frame height, horizon near upper third, soft upper-left directional key light"`). Zero quality boosters (`AS-9`) and zero negative/clay exclusions (`AS-15`).

### 2. Offline Playwright + Three.js Rasterizer & CLI (`tools/three-sketch/node/render-sketch.mjs`)

- **CLI interface:**
  ```text
  node tools/three-sketch/node/render-sketch.mjs <sketch.json> --out-dir <dir> [--emit-mask] [--publish-review <project>]
  ```
- **Offline synthetic-origin closure:**
  - Read `<sketch.json>` with `readBounded(sketchPath, 256 * 1024, 'sketch')`, parse & `validateSketch`.
  - Resolve `node_modules/three/package.json`, `node_modules/three/build/three.module.js`, and `node_modules/three/build/three.core.js` locally from disk via `readBounded` (verifying static relative imports so no unfulfilled module exists).
  - Launch headless Chromium via unmodified `launchPlaywright()` (`tools/render.mjs:137-140`), create an isolated context (`viewport: { width, height }`, `deviceScaleFactor: 1`, `javaScriptEnabled: true`, `serviceWorkers: 'block'`), and install a single `context.route('**/*', ...)`:
    - Fulfill **only** exact allowlisted URLs on `https://three-sketch.invalid/` (`/index.html`, `/three.module.js`, `/three.core.js`, `/camera-sketch.mjs`).
    - For **any** other URL, record it in `blockedRequests[]` and call `route.abort()`. Fail closed if `blockedRequests.length > 0` during normal rendering.
  - Pass the normalized sketch + solved matrices via `page.evaluate(payload => window.__renderThreeSketch(payload), payload)` (never interpolated into HTML).
- **WebGL2 two-pass deterministic rendering & direct `gl.readPixels` capture:**
  - Create offscreen/page `<canvas width=W height=H>` and explicitly request `webgl2` (`antialias: true`, `alpha: false`, `preserveDrawingBuffer: true`, `premultipliedAlpha: false`); fail closed with a clear diagnostic if WebGL2 context is `null`.
  - Configure `THREE.WebGLRenderer({ canvas, context: gl, antialias: true })`, `renderer.setPixelRatio(1)`, `renderer.setSize(width, height, false)`, `renderer.outputColorSpace = THREE.SRGBColorSpace`, `renderer.toneMapping = THREE.NoToneMapping`.
  - Construct `THREE.PerspectiveCamera`, set `camera.matrixAutoUpdate = false`, and load the core's exact `viewMatrix` (`matrixWorldInverse` / `matrixWorld`) and `projectionMatrix` (`projectionMatrix` / `projectionMatrixInverse`) directly—never calling `camera.lookAt` or `camera.setFocalLength`.
  - Use fixed high-density tessellation (`64` radial segments, `48` height/latitudinal segments on spheres/cylinders/cones) so curved silhouettes stay within `<= 2 px` of analytical radius.
  - **Pass 1 (`clay`):** Render matte `MeshLambertMaterial` subject primitives + optional ground plane with directional key light (transformed from screen/camera space or world azimuth/elevation) + hemisphere/ambient fill; read back RGBA8 pixels via `gl.readPixels`, unflip rows vertically (`y_top = H - 1 - y_gl`), encode via `encodeRgba8Png`, normalize via `ingestPngBytes(..., { requireRendererCompatible: true, requireAlpha: false })`, and write `<id>.clay.png` via `atomicWriteBytes`.
  - **Pass 2 (unlit flat-ID & pure-binary `{0, 255}` `mask`):** In a separate non-antialiased WebGL2 framebuffer (`RenderTarget` with `NearestFilter`, `samples: 0`, ground plane hidden, clear `0,0,0,255`), render each subject primitive with `MeshBasicMaterial` carrying its unique 24-bit integer node index `idx + 1`. Read back pixels via `renderer.readRenderTargetPixels` (unflipping rows) to compute:
    - Exact visible pixel `subjectBBox` (`{ x, y, width, height }` or `null`)
    - Exact per-node/per-group visible `objectBounds[id]` (`{ x, y, width, height, visiblePixels }` or `null`), alongside core `analyticBounds[id]`
    - Pure-binary `{0, 255}` opaque RGBA8 mask bytes (`r = g = b = id > 0 ? 255 : 0, a = 255`); when `--emit-mask` is passed, normalize via `ingestPngBytes(..., { requireRendererCompatible: true })` and write `<id>.mask.png`.
- **Receipt (`<id>.sketch-receipt.json`) & `REVIEW/` support:**
  - Record `schemaVersion: "1.0.0"`, `id`, `analytic` (`canvas`, `sensor`, `camera`, `matrices`, `analyticBounds`, `cameraPromptBlock`), and `raster` (`toolchain: { chromiumVersion, threeVersion, webglRenderer, webglVendor }`, `subjectBBox`, `objectBounds`, `outputs.clay` with `path`, `sha256`, `width`, `height`, `byteLength`, `rendererCompatible`, plus `outputs.mask` when emitted).
  - When `--publish-review <project>` is supplied, call `publishForReview(project, files, { note })` (`AGENTS.md:60`).

### 3. Committed Dolly-Zoom Fixtures & Standalone Verifier (`tools/three-sketch/fixtures/` & `verify.mjs`)

- **Fixtures (`tools/three-sketch/fixtures/`):**
  - `tabletop-24mm-dolly.json` and `tabletop-85mm-dolly.json`: identical multi-depth tabletop blockout (foreground hero cylinder/box + mid-ground sphere + rear reference monolith on ground horizon plane) framed with `frameFill: 0.52` on the foreground hero subject at `24mm` vs `85mm`, demonstrating wide-angle depth expansion vs telephoto background compression at constant foreground subject height.
- **Standalone offline verifier (`node tools/three-sketch/verify.mjs`):**
  - **V1 (Pure-ESM & browser portability):** Scans `tools/three-sketch/core/*.mjs` for zero `node:*`, `Buffer`, `process.`, or `require(` tokens, and executes `camera-sketch.mjs` inside the offline browser context.
  - **V2 (Sensor gate & pole math):** Verifies portrait/landscape `36 × 24 mm` inscribed gate dimensions (`<= 43.27 mm` diagonal) across all 14 `ASPECT_RATIOS`, lens category boundaries, and finite orthonormal matrices + zero gimbal jump at `elevationDeg = ±90°` and `0°`.
  - **V3 (Two-shot `24mm` vs `85mm` optical proof):**
    - *Shot A (fixed position):* At fixed `distance`, `24mm` vs `85mm` changes projected widths while keeping rear-to-front width ratio constant (within `<= 1.5%` raster quantization).
    - *Shot B (`frameFill` dolly-zoom):* Moving camera `distance` via `frameFill` matches foreground marker pixel width between `24mm` and `85mm` (within `<= 3 px`) while shifting the rear-to-front projected width ratio by `> 1.8×` (`85mm` rear marker substantially larger relative to foreground than `24mm`).
  - **V4 (Core-vs-raster parity, orientation & binary mask purity):** Asserts core `analyticBounds` match unoccluded WebGL flat-ID `objectBounds` within `<= 3 px`, verifies an asymmetric upper-left red / lower-right blue test scene reads back unflipped (catching vertical WebGL `readPixels` inversion), verifies every emitted mask pixel channel is strictly `0` or `255` with `alpha === 255` and passes `decodeMaskPng` + `inspectPng`, and verifies `clay` PNG passes `inspectPng`.
  - **V5 (Fail-closed security & network-abort red control):** Asserts schema rejection on path traversal IDs, oversized pixel counts (`> 4_194_304`), deep nesting (`> 4`), coincident `position == target`, `near >= far`, and runs an explicit red-control browser fetch to `https://example.com/probe.js` confirming `context.route` aborts it and records the blocked attempt.

### Phase 1 Ordered Implementation & Verification Steps

1. Install exact-pinned `three` in `package.json` `devDependencies` (`pnpm-lock.yaml` verified at `lockfileVersion: '9.0'`).
2. Author `tools/three-sketch/core/camera-sketch.mjs` (schema validation, `36 × 24 mm` gate math, `frameFill` solver, core 4×4 matrices, analytic AABB projection, `cameraPromptBlock`).
3. Author `tools/three-sketch/node/render-sketch.mjs` (synthetic-origin offline closure, WebGL2 clay + flat-ID/mask passes, `gl.readPixels` -> `encodeRgba8Png` -> `ingestPngBytes`, receipt writer, `--publish-review`).
4. Author `tools/three-sketch/fixtures/tabletop-24mm-dolly.json` & `tabletop-85mm-dolly.json` and `tools/three-sketch/verify.mjs` (V1–V5).
5. Run `node tools/three-sketch/verify.mjs`, smoke-run main path (`24mm` + `85mm` dolly pair published to `REVIEW/three-sketch-foundation/`) + adjacent path (`±90°` top-down shot + `--emit-mask` + invalid-input fail-closed CLI rejection, recorded in `TESTS-RESULTS/2026-12-10+GH-132/smoke.md`), update `CHANGELOG.md`, and run `pnpm test` + `utils/pdda/pdda.sh run`.

### Phase 1 QA Gate
- [ ] Codex Plan QA (`relay-xyz`) `STATUS: Approved` before implementation writes.
- [ ] `node tools/three-sketch/verify.mjs` exits `0` (all V1–V5 checks + red controls passing).
- [ ] Step 7 smoke run recorded under `TESTS-RESULTS/2026-12-10+GH-132/smoke.md` and visual plates published to `REVIEW/three-sketch-foundation/`.
- [ ] `pnpm test` (`4/4` canaries, `1/1` test files) and `utils/pdda/pdda.sh run` exit `0`.
- [ ] Codex Final QA (`relay-xyz`) `STATUS: Approved`.

## Phase 2 — Capped Live A/B Gate, Provider Helpers & Studio Scrubber (Deferred)

- **Exit gate into Phase 2 implementation:** Run an operator-approved, written-cap (`<= 4` takes) live A/B comparison at constant foreground subject framing (`clay` guide + `cameraPromptBlock` vs prose-only) on `gemini-nano-banana-3` and/or Higgsfield CLI (`SOP.md` upload consent + alpha/visual inspection) to measure focal-length preservation without clay-material bleed.
- **Deferred deliverables:** Mode-specific job wiring helpers, optional transparent-background clay & human-only wireframe overlay, `orthographic` camera mode, interactive orbit/focal scrubber in `tools/studio.mjs`, and updates to `SOP.md` + `skills/gemini-image/SKILL.md`.
- **Phase 2 QA Gate:** Live A/B evidence recorded under `TESTS-RESULTS/`, `SOP.md` Known Limits updated with measured take counts, and double-relay Codex QA `Approved`.

## Phase 3 — Recipe Slot Binding & Multi-Pass Perception Guides (Deferred)

- **Deferred deliverables:** Consume `objectBounds` / `subjectBBox` in `design-intake` / layout recipe authoring workflows, evaluate depth/normal pass export, and evaluate `tools/plugin-api.mjs` export only if external repositories require a supported cross-repo API.
- **Phase 3 QA Gate:** End-to-end recipe composition verified across Satori and Playwright backends, `pnpm test` + `utils/pdda/pdda.sh run` passing, and Codex Final QA `Approved`.
