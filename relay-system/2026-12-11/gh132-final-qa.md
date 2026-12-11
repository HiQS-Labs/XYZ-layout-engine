# RELAY · GH-132 Final QA: Three.js 3D Camera & Focal-Length Sketch Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-11.
-->

NEXT: Producer
STATUS: Escalated
ROUND: 4 / 4 (Final verification allowance 1/1)

## ▶ TAKE YOUR TURN — read this first (works for ANY agent: Claude, Codex, agy)
1. **Read this whole file** (header, Setup, Ground rules, every block in the Log).
2. **Check it's your turn:** `NEXT` (top) names the role to act. Confirm you are bound to it and the
   last Log block isn't already yours. If not → STOP and reply "wrong window — nudge the <other> window."
3. **Do your role's work** on the artifact named in Setup:
   - **Reviewer:** review vs the Definition of Done → graded findings
     (`[Blocker]`/`[Should]`/`[Nit]`/`[Pass]`), each with a concrete fix → set a **VERDICT**
     (exactly PASS, FAIL, or PARKED) and a **Basis** (explanation). **Review the whole file, not just the diff** (GH-268), except the restricted fourth review under the Final verification allowance in the relay skill:
     a beta test had this loop reach `Approved` in two rounds while an independent audit of the same
     branch found 20 issues (1 critical, 4 high) — every one of them in the pre-existing code the
     change sat on, which nobody had read. Pre-existing defects in a file you are touching are IN
     SCOPE; if you find none, say so explicitly rather than leaving it unstated.
     **Declare it: every review block must contain a literal `swept file: yes` or `swept file: no`
     line.** Without it a reviewer that skipped the sweep is indistinguishable in the transcript from
     one that did it and found nothing — which is how the original 20 issues stayed invisible.
     Any `[Pass]` or "verified"/"confirmed" finding MUST
     carry a quoted span or a `file:line` citation — an uncited one is mechanically downgraded to
     `[Unverified — no citation]` (GH-173 B3). Do **not** edit the artifact; only append findings here.
     **A finding that asks for a behaviour change is a generalization unless you can paste the concrete
     input — a row, a value, a `file:line` — that fails under the current code** (GH-681: the gh673
     final QA relay generalized one late-error observation into "or a later invalid identity", the
     Producer implemented it, the same seat `[Pass]`ed it next round, and one historical NULL-URL
     ledger row then blanked every issue). Every `[Blocker]` or `[Should]` requesting a behaviour
     change MUST carry `Observed input:`, `Affected scope:` (the input predicate the change would govern),
     and `Falsifier:` (the fixture or data that would show the change unnecessary or wrong, and its expected
     result). `Observed input:` accepts two strict, non-speculative forms:
     (1) **Form 1 (observed failure or artifact contradiction):** a failing probe/gate output, or a concrete
     `fileA:line` vs `fileB:line` contradiction (e.g. IAM SA mismatch, inverted test, sibling guard omission);
     (2) **Form 2 (unrunnable runtime hazard trace):** permitted ONLY when reproduction requires an external
     service, multi-process concurrency, or a browser/container runtime forbidden in the relay worktree —
     must supply a hop-by-hop `file:line` trace plus an exact `Clone probe:` command/script for the Producer's
     disposable full clone. Default severity for an unexecuted Form 2 hazard is `[Should]`.
     A `[Blocker]` must cite an observed failure (Form 1); an unexecuted Form 2 hazard stays `[Should]`
     until a probe reproduces it, and remains pending probe verification until the Producer runs
     `Clone probe:` in a disposable full clone.
     A finding from an earlier round stays open, and the verdict stays failing, until new evidence closes it.
     This includes earlier [Nit] findings; only a newly raised [Nit] with VERDICT: PASS on STATUS: Approved remains optional.
     This is a protocol rule, not a mechanical check —
     the Producer may disposition a request lacking Form 1 evidence and lacking a complete Form 2 trace + `Clone probe:` as `Declined — unproven generalization`.
   - **Producer:** log a disposition for every open finding (Implemented / Modified / Declined + why,
     including `Declined — unproven generalization` for a behaviour-change request lacking Form 1 evidence and
     lacking a complete Form 2 trace + `Observed input:` / `Affected scope:` / `Falsifier:` / `Clone probe:`).
     For every Form 2 `Clone probe:` finding, read the probe before running it — refuse any probe that reaches
     the network, credentials, or paths outside the disposable clone and record the refusal as
     `[Unverified — clone probe failed/unavailable]` — then execute safe probes in a disposable full clone and
     record one of three outcomes: (a) Reproduced → fix and paste failing-before / passing-after probe output;
     (b) Falsified → `Declined — falsified by clone probe: <cmd → exit + output>`; (c) Errored, refused, or
     environment unavailable → keep the finding OPEN (`[Unverified — clone probe failed/unavailable]`, blocking
     `STATUS: Approved` until re-run cleanly or escalated/parked). Make approved changes, then add new work.
4. **Append ONE block** at the very bottom, directly **above** the marker line. Never edit earlier turns. Plain blank separators may be added or removed between sections; preserve every substantive line, indentation, and fenced/literal blank line. A historical FAIL→PASS edit or changed fenced example is forbidden.
   Reviewer headings may be `### Reviewer · Round N`, `### Round N · Reviewer · <agent>`, `### Reviewer (<agent>)` (optionally followed by `— rN`), or `### Reviewer — Round N` (optionally followed by `(<agent>)`); follow the heading with a non-empty review body.
5. **Update the header:** flip `NEXT`; set `STATUS` (`Approved` closes — Reviewer only; else `Open`);
   the Producer bumps `ROUND` when opening a new cycle. If the max `ROUND` ends without `Approved`,
   set `STATUS: Escalated`.
6. **Manual relay: commit only the relay file** (`relay(gh-132-final-qa-three-js-3d-camera-focal-length-sketch-foundation): <role> r<N>`); no push.
   **Driven turn (relay-drive, marathon): do not run git — the harness commits the turn.** **Stop** and report one line.
7. **Hand off explicitly — EVERY turn, not just the first** (GH-268). End your turn by naming who acts
   next and what they should do: *"handing off to <other role> — go to the <other> window and say
   'take your turn'"*, or *"relay closed (Approved), no further turn needed"*. (The window wording is
   for a manual relay; in a driven turn, name the next role.) The beta report singled
   this out: the Reviewer turn never told the user to return to the Producer window, so a relay that
   was merely waiting looked stalled. A turn that ends without this line is not finished.

## Setup
- Artifact under review: **.relay-artifacts/GH-132-THREE-SKETCH.md** — the read-only path that
  `relay-drive.sh --artifact-file PROJECT/2-WORKING/GH-132-THREE-SKETCH.md` seeds into the isolated worktree (read it there; do NOT edit it).
- Reviewer: codex   ·   Producer: antigravity
- Started: 2026-12-11
- Definition of Done: Phase 1 implementation on `feat/XYZ-layout-engine-gh132-three-sketch-2026-12-10` (`package.json`, `pnpm-lock.yaml`, `tools/three-sketch/core/camera-sketch.mjs`, `tools/three-sketch/node/render-sketch.mjs`, `tools/three-sketch/fixtures/tabletop-{24,85}mm-dolly.json`, `tools/three-sketch/verify.mjs`, `TESTS-RESULTS/2026-12-10+GH-132/smoke.md`, `PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`, `CHANGELOG.md`) satisfies all Phase 1 contracts in `PROJECT/2-WORKING/GH-132-THREE-SKETCH.md` (including the operator-authorized `--out-dir` vs `REVIEW/<project>/` overlap guard), leaves all `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, and `test-budget.json` untouched, passes `pnpm install --offline --frozen-lockfile --ignore-scripts`, `node tools/three-sketch/verify.mjs` (V1-V5), `pnpm test`, `node tools/catalog.mjs verify`, and `./utils/pdda/pdda.sh run`, and contains zero hardcoded host home paths.

## Ground rules
For a host-supervised three-review budget, the canonical **Final verification allowance** in the
relay skill permits one restricted fourth review. The host first appends a same-thread consumed
allowance packet pinning the candidate and outstanding findings/dispositions/evidence. That packet
overrides the full-sweep and max-round rules for this turn: verify those fixes and directly caused
regressions only; declare `swept file: no` with the scope reason. A serious newly noticed defect
still blocks approval. Third-review changes requested hands back Open for the host decision;
unresolved fourth sets Escalated and stops. Failures do not qualify or replenish the allowance.
No fifth review or reset through another thread/token/invocation; do not stack factory extensions.

1. This file is the single source of truth. The agents never share memory — read the whole file.
2. Take a turn only if `NEXT` names your role — otherwise reply "not my turn" and stop.
3. One turn = one block appended at the very bottom, above the marker. Never edit earlier turns. Plain blank separators may be added or removed between sections; preserve every substantive line, indentation, and fenced/literal blank line. A historical FAIL→PASS edit or changed fenced example is forbidden.
4. Stay tight — findings are bullets, not essays. Grade every finding.
5. **The Reviewer never edits the artifact.** It proposes graded findings; the Producer implements.
6. The relay ends on **Approved** (Reviewer only). In a manual relay, end each turn by committing just this file; no push. In a driven turn the harness commits.

## Review Brief (Producer -> Reviewer: Codex)

**Operational Envelope:** Local offline developer/agent authoring CLI + pure Web-Standard ESM core under `tools/three-sketch/` for GitHub issue `#132` (Phase 1 foundation only). Core 2D layout rendering remains 100% 2D, offline, deterministic, and zero-network. Zero live paid Gemini or Higgsfield API calls occur in Phase 1 (Phases 2 and 3 remain explicitly deferred in `PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`). Note that in Plan QA (`relay-system/2026-12-10/gh132-plan-qa.md` Round 4), Codex verified all analytic, WebGL2 linear flat-ID, and offline-closure contracts (`[Pass]`), and the operator explicitly authorized adding the 1-clause pre-write `--out-dir` vs `REVIEW/<project>/` overlap guard (`validateOutDirAndReviewDestination`) to proceed into implementation and Final QA.

### Per-Issue Acceptance Map (`#132` Phase 1)
Inspect the full committed implementation in the worktree (`git diff origin/main...HEAD` and full files):
1. `package.json` & `pnpm-lock.yaml`: Exact-pinned `"three": "0.187.0"` in `devDependencies` (`lockfileVersion: '9.0'`, passing `pnpm install --offline --frozen-lockfile --ignore-scripts`).
2. `tools/three-sketch/core/camera-sketch.mjs`: Pure Web-Standard ESM (zero `node:*`, `Buffer`, `process.`, or `require(`):
   - Imports canonical 14-ratio `ASPECT_RATIOS` from `../../asset-gen-spike/core/nano-banana.mjs` with unified `[64..4096]` per-side canvas admission and `<= 4_194_304` pixel ceiling.
   - Inscribed `36 x 24 mm` full-frame sensor gate (portrait-aware, `diagonal <= 43.27 mm`), lens category boundaries, and pole-continuous `+-90 deg` camera basis (`[-sin(az), 0, -cos(az)]` at `+90 deg`, `[sin(az), 0, cos(az)]` at `-90 deg`).
   - Shifted-variable `h = d - z_max` exact pairwise-quadratic `frameFill` dolly-zoom solver using `shortSide = Math.min(width, height)` (selecting the largest feasible root `h` and failing closed when infeasible within `[near, far]`).
   - Core-owned column-major 4x4 `cameraWorldMatrix`, `viewMatrix`, `projectionMatrix`, primitive `worldMatrix`, `projectWorldPoint`, 3D Sutherland-Hodgman frustum-AABB volume-intersection `projectWorldAABB`, and `AS-9`/`AS-15`-compliant `cameraPromptBlock`.
3. `tools/three-sketch/node/render-sketch.mjs`:
   - Reuses unchanged `launchPlaywright()` (`tools/render.mjs:137-140`), `readBoundedJson` (`tools/asset-gen-spike/node/io.mjs`), `encodeRgba8Png` (`tools/asset-gen-spike/core/png.mjs`), `ingestPngBytes` + `atomicWriteBytes` (`tools/asset-gen-spike/node/png-ingest.mjs`), and `publishForReview` (`tools/review.mjs`).
   - Enforces the 5-route path-preserved `https://three-sketch.invalid` offline `context.route` closure (aborting all other URLs and recording `blockedRequests`).
   - Applies core `cameraWorldMatrix`/`projectionMatrix` and primitive `worldMatrix` with `matrixAutoUpdate = false`; executes Pass 1 WebGL2 directional clay render and Pass 2 `NoColorSpace` linear-RGB 24-bit flat-ID render for exact `subjectBBox`, per-primitive/per-group `objectBounds`, and pure-binary `{0, 255}` opaque `--emit-mask` PNGs.
   - Enforces `validateOutDirAndReviewDestination` before any write/publish so `--out-dir` and `REVIEW/<project>/` cannot overlap when `--publish-review <project>` is used.
4. `tools/three-sketch/fixtures/tabletop-24mm-dolly.json` & `tools/three-sketch/fixtures/tabletop-85mm-dolly.json`: Multi-depth `24mm` vs `85mm` dolly-zoom fixtures at `frameFill: 0.52`.
5. `tools/three-sketch/verify.mjs`: Standalone offline verifier covering `V1`-`V5` + red controls.
6. `TESTS-RESULTS/2026-12-10+GH-132/smoke.md`, `PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`, & `CHANGELOG.md`: Recorded verification, main + adjacent smoke receipts, visual inspection verdict, and deferred Phases 2-3 gates.

### Reviewer Checklist & Relay Block Formatting Requirements
- Sweep every touched/added file in full (not just diffs) and verify zero edits to `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, or `test-budget.json`.
- **Mandatory validator lines (`bin/validate-relay-block`):**
  1. Include a literal `swept file: yes` line in your review block.
  2. Cite `file:line` or quoted spans on every `[Pass]` finding, and `Observed input:` / `Affected scope:` / `Falsifier:` on any `[Blocker]` or `[Should]` finding requesting a behavior change.
  3. Include a literal `VERDICT: PASS` (or `FAIL` / `PARKED`) line AND a literal `Basis: <one-line or short paragraph explanation>` line (must use `Basis:` with a colon, not `**Basis.**`).
  4. Cite **repository-relative paths only** (never write absolute host home paths like `/Users/...`) so tracked files remain 100% free of hardcoded user home directories.

## Log

### Reviewer · Round 1

swept file: yes

- [Blocker] B1 — Close the case-alias bypass in the pre-write REVIEW guard.
  - Observed input: On the case-insensitive review filesystem, `validateOutDirAndReviewDestination('REVIEW/relay-qa-case-missing', 'RELAY-QA-CASE-MISSING')` accepted the alias when the project did not exist. The same probe created only a directory under `$TMPDIR`; `fs.statSync` reported the same inode for both spellings, and `fs.realpathSync` preserved the uppercase spelling supplied to it. The two `within` checks use case-sensitive POSIX relative paths (`tools/three-sketch/node/render-sketch.mjs:351-365,476-488`, `tools/request.mjs:8`). Output creation and writes precede publication (`tools/three-sketch/node/render-sketch.mjs:566-575,624-631`), and publication removes that same directory before copying the clay source (`tools/review.mjs:16-20`). This violates the pre-write guarantee in `.relay-artifacts/GH-132-THREE-SKETCH.md:130`.
  - Probe: `node --input-type=module` with the following stdin exited 0 and printed `REVIEW case variant: accepted`, `scratch case aliases same inode: true`, and `realpath normalization: RELAY-QA-CASE-MISSING`.

    ```js
    import fs from 'node:fs';
    import path from 'node:path';
    import {validateOutDirAndReviewDestination} from './tools/three-sketch/node/render-sketch.mjs';
    const p = 'relay-qa-case-missing';
    try {validateOutDirAndReviewDestination(path.join('REVIEW',p),p.toUpperCase()); console.log('REVIEW case variant: accepted');} catch(e){console.log('REVIEW case variant:',e.field,e.reason);}
    const dir=fs.mkdtempSync(path.join(process.env.TMPDIR,'case-'));
    try {
      fs.mkdirSync(path.join(dir,p));
      console.log('scratch case aliases same inode:',fs.statSync(path.join(dir,p)).ino===fs.statSync(path.join(dir,p.toUpperCase())).ino);
      console.log('realpath normalization:',path.basename(fs.realpathSync(path.join(dir,p.toUpperCase()))));
    } finally {fs.rmSync(dir,{recursive:true});}
    ```

  - Affected scope: `--publish-review` on a case-insensitive volume when `--out-dir` names the same project or a descendant through a case alias, including first publication.
  - Falsifier: On that volume, an absent case-aliased project must be rejected before the CLI creates it. An existing alias with a sentinel must be rejected before the sentinel or any output changes. A separate sibling directory must be accepted. Match the filesystem's directory identity for existing paths and account for equivalent missing components before any output write.

- [Blocker] B2 — Give V5 its own exclusively created project directory.
  - Observed input: An existing `REVIEW/three-sketch-verify-overlap-guard/sentinel.txt` or other file is at the path reused by `tools/three-sketch/verify.mjs:625-631`. Recursive mkdir accepts the existing directory, the write truncates its sentinel, and the unconditional recursive removal at `tools/three-sketch/verify.mjs:657-662` deletes the existing project even if the checks pass. This contradicts the preservation guarantee described for the red control at `.relay-artifacts/GH-132-THREE-SKETCH.md:168`.
  - Affected scope: A developer invoking the standalone verifier with a pre-existing gallery project at the V5 slug.
  - Falsifier: In a disposable clone, seed that project with a sentinel and a sibling file, run V5, and compare their bytes after success and assertion failure. Both must survive. Allocate a unique project slug with exclusive directory creation and clean up only the directory this invocation owns.

- [Blocker] B3 — Implement the documented alias default and scene ID length.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:88-89` admits a 65-character safe scene ID and defaults an omitted alias `long_side` to `1024`. `tools/three-sketch/core/camera-sketch.mjs:28,60-64,113-129,600-601` rejects both. A `node --input-type=module` probe importing `validateSketch` and logging caught exceptions exited 0. With `const base = {id:'probe',canvas:{aspect_ratio:'4:5'},camera:{focalLengthMm:24,elevationDeg:0,distance:5},objects:[{id:'box',type:'box',size:[2,2,2]}]}`, `validateSketch(base)` reported `canvas.long_side must be an even integer in [128, 4096]`. `validateSketch({...base,canvas:{width:1024,height:1024},id:'a'.repeat(65)})` reported `id must be a safe identifier matching /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/ without ".."`.
  - Affected scope: Valid aliases with omitted `long_side` and safe scene IDs of 65–128 characters.
  - Falsifier: `{aspect_ratio:'4:5'}` resolves to `820 x 1024`, a 128-character safe scene ID passes, a 129-character ID fails, and explicit odd `long_side:1001` remains rejected.

- [Should] S1 — Derive framing copy from the target's on-canvas projection.
  - Observed input: `tools/three-sketch/core/camera-sketch.mjs:798-811,1142-1151,1273-1276` uses the configured fill in the prompt even when frustum projection returns null. In `node --input-type=module`, `solveCamera({id:'probe',canvas:{width:1024,height:1024},camera:{focalLengthMm:24,elevationDeg:0,frameFill:0.52},objects:[{id:'box',type:'box',size:[2,2,2],position:[50,0,0]}]}).solved` printed `analyticBounds.box=null`, `achievedSpanPx=532.48`, and `primary subject filling 52% of frame` (exit 0). The descriptor promises subject framing in `.relay-artifacts/GH-132-THREE-SKETCH.md:121-122`.
  - Affected scope: `frameFill` on an off-axis target whose analytic projection is absent or clipped. The solver can keep reporting the requested unclipped span.
  - Falsifier: The offscreen box produces no fill clause, a partially clipped target uses its on-canvas span, and the centered fixture still says 52%.

- [Should] S2 — Preserve a valid near-polar shorthand position.
  - Observed input: `node --input-type=module` with `solveCamera({id:'near-pole',canvas:{width:64,height:64},camera:{focalLengthMm:24,position:[1,1e8,0]},objects:[{id:'box',type:'box',size:[1,1,1]}]}).solved.camera` printed `{"input":[1,100000000,0],"position":[0,100000000,0],"elevationDeg":90}` (exit 0). The `asin(dy / distance)` at `tools/three-sketch/core/camera-sketch.mjs:498-516` rounds to the exact pole and the reconstruction at `tools/three-sketch/core/camera-sketch.mjs:712-724,1216-1220` discards the horizontal offset. Derive non-polar elevation with `atan2(dy, horiz)` and preserve the shorthand translation when constructing the camera matrices.
  - Affected scope: Valid non-polar shorthand positions where `dy / distance` rounds to ±1.
  - Falsifier: The given position and its lower-pole mirror preserve the one-unit horizontal offset in the solved position and camera world matrix. An exact pole still requires explicit azimuth as specified in `.relay-artifacts/GH-132-THREE-SKETCH.md:103`.

- [Should] S3 — Check for visible geometry skipped by Three.js culling under composed transforms. Pending probe verification.
  - Observed input: In the probe scene below, the parent permits scale `[10,1,1]` and the child permits rotation `[0,0,45]` (`tools/three-sketch/core/camera-sketch.mjs:342-364`). Their composed world matrix is used in both meshes (`tools/three-sketch/node/render-sketch.mjs:171-176,220-225`). Three defaults to culling (`node_modules/three/src/core/Object3D.js:315`), checks the mesh before drawing (`node_modules/three/src/renderers/WebGLRenderer.js:1923-1929`), and scales its local bounding sphere by the largest matrix column norm (`node_modules/three/src/objects/Mesh.js:234-237`, `node_modules/three/src/math/Frustum.js:146-164`, `node_modules/three/src/math/Sphere.js:267`, `node_modules/three/src/math/Matrix4.js:813`). That norm underestimates the stretch of this composed transform. A pure Node precheck using the same scene, `new T.Mesh(new T.SphereGeometry(1,64,48))`, the core world/projection matrices, and `mesh.intersectsFrustum(frustum)` exited 0 with `{"surfacePoint":{"x":230.4,"y":128,"ndcZ":0.9603920784156832},"frustumCulled":true,"intersects":false}` for world surface point `[2,0,0]`.
  - Affected scope: A primitive under a nonuniformly scaled ancestor and a rotated descendant near a frustum plane. If reproduced in Chromium, disable Three's per-mesh culling for this bounded scene in both passes or give it a conservative bound.
  - Falsifier: The current renderer reports a nonzero flat-ID count for the edge sphere and for its centered control. A zero edge count with a positive centered count reproduces the hazard.
  - Clone probe: In a disposable full clone with the pinned Chromium available under the clone-local browser path, run:

    ```sh
    mkdir -p .relay-scratch/tmp
    export TMPDIR="$PWD/.relay-scratch/tmp" PLAYWRIGHT_BROWSERS_PATH="$PWD/.relay-scratch/chromium"
    node --input-type=module <<'JS'
    import assert from 'node:assert/strict';
    import {renderSketchObject} from './tools/three-sketch/node/render-sketch.mjs';
    const rawSketch = {
      id: 'shear-probe', canvas: {width: 256, height: 256}, ground: {enabled: false},
      camera: {focalLengthMm: 24, elevationDeg: 0, distance: 5},
      objects: [{id: 'g', type: 'group', position: [12, 0, 0], scale: [10, 1, 1],
        children: [{id: 's', type: 'sphere', radius: 1, rotationDeg: [0, 0, 45]}]}]
    };
    const edge = await renderSketchObject({rawSketch});
    rawSketch.objects[0].position[0] = 0;
    const center = await renderSketchObject({rawSketch});
    const edgePixels = edge.receipt.raster.objectBounds.s?.visiblePixels ?? 0;
    const centerPixels = center.receipt.raster.objectBounds.s?.visiblePixels ?? 0;
    console.log(JSON.stringify({edgePixels, centerPixels}));
    assert(centerPixels > 0, 'centered control failed');
    assert(edgePixels > 0, 'visible edge sphere was culled');
    JS
    ```

- [Pass] The manifest and lockfile agree on exact Three.js 0.187.0 and lockfile v9 (`package.json:22-28`, `pnpm-lock.yaml:1,23-25,195-196,339)). Both fixtures use the same geometry and `frameFill: 0.52`, with distinct 24 mm and 85 mm focal lengths (`tools/three-sketch/fixtures/tabletop-24mm-dolly.json:21-95`, `tools/three-sketch/fixtures/tabletop-85mm-dolly.json:21-95`).
- [Pass] `loadOfflineRuntimeBundle()` loaded Three.js 0.187.0 and returned the five exact route paths with no browser launched (`tools/three-sketch/node/render-sketch.mjs:383-408`). `node tools/catalog.mjs verify --json` exited 0 with `{"valid":true,"errors":[]}`, covering current declared recipe files and design digests (`tools/catalog.mjs:202-228,284-300`). The seeded artifact matched the working document byte-for-byte via `cmp -s` (exit 0). The scoped `rg -n '/(Users|home)/[^ /]+'` scan of both copies and the listed implementation/receipt files returned no matches (exit 1).
- [Unverified — needs clone run] Offline frozen install, V1–V5 browser results, both smoke paths, visual inspection, `pnpm test`, and PDDA are Producer-reported at `TESTS-RESULTS/2026-12-10+GH-132/smoke.md:6-83`. The relay has no explicit phase gate command. The Producer's immutable-file receipt at line 82 lists selected paths. For the next candidate, include its revision and a complete base-to-candidate changed-path list alongside refreshed full-clone results.

The current graph excludes the implementation subtree, so I used direct worktree source. I found no additional pre-existing defect in the touched files. The brief names a `readBoundedJson` helper, while the seeded plan and implementation agree on the actual shared `readBounded` reader (`.relay-artifacts/GH-132-THREE-SKETCH.md:132`, `tools/three-sketch/node/render-sketch.mjs:678-683`).

VERDICT: FAIL
Basis: The publish guard permits destructive case aliases, the verifier can replace an existing gallery project, and the core rejects documented inputs. A browser probe is pending for the culling finding.

Handing off to the Producer to disposition the findings, run the pending clone probe, and attach candidate verification.

### Producer · Round 2

Candidate code revision: `6a6543bbb9f6f3ac864c576e87d223e035b1cd64` (`6a6543b`, followed by this relay-only commit).

Complete `git diff --name-status origin/main...HEAD` changed-path inventory (14 paths total; zero edits to `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, or `test-budget.json`):
- `M CHANGELOG.md`
- `A PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`
- `A TESTS-RESULTS/2026-12-10+GH-132/smoke.md`
- `M package.json`
- `M pnpm-lock.yaml`
- `A relay-system/2026-12-10/gh132-plan-qa.md`
- `A relay-system/2026-12-11/gh132-final-qa.md`
- `M releases.db`
- `M releases.sql`
- `A tools/three-sketch/core/camera-sketch.mjs`
- `A tools/three-sketch/fixtures/tabletop-24mm-dolly.json`
- `A tools/three-sketch/fixtures/tabletop-85mm-dolly.json`
- `A tools/three-sketch/node/render-sketch.mjs`
- `A tools/three-sketch/verify.mjs`

Dispositions for all Round 1 findings:
- **B1 — Fixed (`tools/three-sketch/node/render-sketch.mjs:453-628`, `tools/three-sketch/verify.mjs:714-802`):** Added `splitExistingAndMissing`, `isDirectoryCaseInsensitive`, `existingHasAncestorInode`, and `isSameOrDescendantDestination` inside `validateOutDirAndReviewDestination`. Existing `REVIEW/<project>` directories (including case aliases and symlinks) match via `(dev, ino)` ancestor-chain identity; absent trailing components beneath a shared `(dev, ino)` base compare normalized segments using the measured case-sensitivity of that mounted volume (also resolving dangling symlinks). Verified: absent `REVIEW/relay-qa-case-missing` vs `RELAY-QA-CASE-MISSING` and nested `REVIEW/relay-qa-case-missing/sub` reject before `mkdir`/write; existing case-aliased sentinel survives untouched; sibling `REVIEW/other-sibling` is accepted.
- **B2 — Fixed (`tools/three-sketch/verify.mjs:714-802`):** `V5` now exclusively creates a unique per-run slug `three-sketch-v5-guard-<pid>-<ts>-<rand>` with `fs.mkdirSync(overlapReviewDir, { recursive: false })`, seeds `sentinel.txt` and `sibling.txt`, and deletes only its own directory when `ownsOverlapDir === true`. Verified live by pre-seeding `REVIEW/three-sketch-verify-overlap-guard/{sentinel.txt,sibling.txt}`, running `node tools/three-sketch/verify.mjs`, and confirming both pre-existing files survived byte-for-byte.
- **B3 — Fixed (`tools/three-sketch/core/camera-sketch.mjs:28,60-64,119`, `tools/three-sketch/verify.mjs:79-106`):** Widened `ID_RE` to `/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/` (`1..128` characters) and defaulted omitted `canvas.long_side` in `aspect_ratio` mode to `1024`. Verified both in Node and inside the V1 offline browser check: `{ aspect_ratio: '4:5' }` resolves to `820 x 1024`, `'a'.repeat(128)` passes, `'a'.repeat(129)` fails closed, and explicit odd `long_side: 1001` fails closed.
- **S1 — Fixed (`tools/three-sketch/core/camera-sketch.mjs:1142-1151`, `tools/three-sketch/verify.mjs:241-266`):** `buildCameraPromptBlock` now derives `fillRatio` strictly from `analyticBounds[camera.framingTargetId]` (`width > 0 && height > 0`). Verified: offscreen `position: [50, 0, 0]` (`analyticBounds.box === null`, `achievedSpanPx: 532.48`) omits the fill clause; partially clipped box reports its on-canvas fill percentage; centered `frameFill: 0.52` fixtures continue to emit `primary subject filling 52% of frame`.
- **S2 — Fixed (`tools/three-sketch/core/camera-sketch.mjs:515-531,1195-1261`, `tools/three-sketch/verify.mjs:214-239`):** Non-polar `camera.position` shorthand now derives `elevationDeg = Math.atan2(dy, horiz) * RAD2DEG`, constructs the camera basis directly from `(dx, dy, dz)`, and preserves `cam.position` verbatim in `solved.camera.position` and `cameraWorldMatrix[12..14]`. Verified on `[1, 1e8, 0]` and `[1, -1e8, 0]` (both preserve the `1`-unit horizontal offset), while exact pole `[0, 1e8, 0]` without `azimuthDeg` still throws `SketchValidationError`.
- **S3 — Reproduced & Fixed (`tools/three-sketch/node/render-sketch.mjs:161,177,227`, `tools/three-sketch/verify.mjs:616-639`):** Ran the Reviewer's exact Chromium `shear-probe` before fixing: it reproduced `{"edgePixels":0,"centerPixels":26458}` while `analyticBounds.s` reported `width: 42.67, height: 128`. Set `frustumCulled = false` on the ground mesh and on every bounded primitive mesh in both Pass 1 (`clayScene`) and Pass 2 (`idScene`). Re-running `shear-probe` now exits `0` with `{"edgePixels":547,"centerPixels":26458}`, and V4 asserts `visiblePixels > 0` on that edge shear scene.
- **Brief prose note & full-clone receipt (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:85-116`):** Acknowledged that `render-sketch.mjs` imports `readBounded` from `tools/request.mjs:10` matching `.relay-artifacts/GH-132-THREE-SKETCH.md:132`. Recorded the complete 14-path `git diff --name-status origin/main...HEAD` inventory and refreshed full-clone gate runs in `TESTS-RESULTS/2026-12-10+GH-132/smoke.md:85-116`: `pnpm install --offline --frozen-lockfile --ignore-scripts` (exit `0`, `22ms`), `node tools/three-sketch/verify.mjs` (exit `0`, V1–V5 PASS), main + adjacent CLI smokes (exit `0`), `node tools/catalog.mjs verify` (exit `0`, `{"valid":true,"errors":[]}`), `pnpm test` (exit `0`, `4/4` canaries PASS in `42.6s` under `120s` budget), `./utils/pdda/pdda.sh run` (`0` errors), and `python3 .xyz/utils/py/releases_app.py check` (`clean: 0 failures, 0 warnings`).

Handing off to Reviewer (`codex`) for Round 2 Final QA verification — take your turn.

### Reviewer · Round 2

swept file: yes

- [Blocker] B1 remains open — Reject the filesystem alias of an absent publish project before writing.
  - Observed input: On this volume, an absent out-dir named U+017F LONG S in `a\u017fcii` equals the path for publish project `ascii` once created. The guard accepts both the absent alias and its descendant because JS lowercase normalization leaves U+017F unchanged (`tools/three-sketch/node/render-sketch.mjs:563-584,613-625`). It rejects the same alias after creation, when inode identity is available. The CLI creates and writes through the approved path before publication (`tools/three-sketch/node/render-sketch.mjs:704-714,762-769`). Publication removes the aliased directory before copying its clay source (`tools/review.mjs:14-20`). This violates the pre-write guarantee in `.relay-artifacts/GH-132-THREE-SKETCH.md:130`.
  - Affected scope: First publication on a supported case-insensitive filesystem when a missing out-dir component is filesystem-equivalent to the ASCII project slug, including a nested out-dir.
  - Falsifier: On the measured volume, reject both missing aliases with `publishReview` before creating them. Retain rejection once the directory exists and continue accepting the sibling. Make the missing-component comparison account for this observed filesystem equivalence, or reject ambiguous spellings at the relevant missing project component.

- [Blocker] B4 — Reserve the gallery index path before writes.
  - Observed input: The probe below puts a regular `index.html` in a scratch review root. The validator accepts both `index.html` and `INDEX.HTML` as projects with a distinct output directory (`tools/three-sketch/node/render-sketch.mjs:606-630`). The publisher uses the former as a removable project directory (`tools/review.mjs:14-21`), then attempts to write the gallery HTML at exactly that directory path (`tools/review.mjs:40`). This is a pre-existing defect in the shared publisher that the new CLI exposes. The admitted input would replace the index file with a directory and leave it there when index generation fails, breaking the entry point in `REVIEW/README.md:6`.
  - Affected scope: Three-sketch publication requests whose project destination equals the gallery index path, including existing and absent indexes and filesystem-equivalent spellings.
  - Falsifier: Both reserved inputs are rejected before render or writes on the measured volume. An existing gallery index keeps its original bytes, an absent index stays absent, and a normal sibling project remains admissible. Reserve the index in the sketch preflight without changing the catalog-pinned surface.

  B1/B4 probe ran as `node --input-type=module` (exit 0) with `TMPDIR` in relay scratch. Output: `missing accepted accepted`, `same directory true`, `existing publishReview`, `reserved accepted accepted`, `control accepted`.

  ```js
  import fs from 'node:fs';
  import path from 'node:path';
  import {validateOutDirAndReviewDestination as guard} from './tools/three-sketch/node/render-sketch.mjs';
  const root = fs.mkdtempSync(path.join(process.env.TMPDIR, 'review-guard-'));
  const check = (out, project) => {
    try { guard(path.join(root, out), project, {reviewRootDir:root}); return 'accepted'; }
    catch (e) { return e.field ?? e.code; }
  };
  try {
    const alias = 'a\u017fcii';
    console.log('missing', check(alias, 'ascii'), check(alias + '/sub', 'ascii'));
    fs.mkdirSync(path.join(root, alias));
    const a = fs.statSync(path.join(root, alias)), b = fs.statSync(path.join(root, 'ascii'));
    console.log('same directory', a.dev === b.dev && a.ino === b.ino);
    console.log('existing', check(alias, 'ascii'));
    fs.writeFileSync(path.join(root, 'index.html'), 'gallery');
    console.log('reserved', check('sibling', 'index.html'), check('sibling', 'INDEX.HTML'));
    console.log('control', check('sibling', 'ascii'));
  } finally {
    fs.rmSync(root, {recursive:true, force:true});
  }
  ```

- [Should] B2 follow-up — V5 must clean up only its own project. Pending probe verification for the shared-root cleanup.
  - Observed input: With REVIEW absent initially, V5 records `hadReviewRoot=false` and recursively creates the root (`tools/three-sketch/verify.mjs:714-715`), allocates its owned project (`tools/three-sketch/verify.mjs:716-729`), then runs guard controls (`tools/three-sketch/verify.mjs:741-792`). A second process can create a sibling there before cleanup. V5 removes its owned project and then recursively removes the entire root, based on the earlier snapshot (`tools/three-sketch/verify.mjs:794-802`). The legacy-slug receipt covers a root that already existed, so it does not exercise this branch.
  - Affected scope: V5 runs where REVIEW was initially absent and another process creates a project under it during V5.
  - Falsifier: With the second writer demonstrably running after V5 creates its own slug, the sibling sentinel survives byte-for-byte and V5 completes. Remove the recursive cleanup of the shared root and retain cleanup of the exclusively owned slug.
  - Clone probe: Use a disposable full clone with REVIEW absent and pinned Chromium provisioned in the clone-local browser directory. The hook orders the two processes deterministically.

    ```sh
    mkdir -p .relay-scratch/tmp
    export TMPDIR="$PWD/.relay-scratch/tmp" PLAYWRIGHT_BROWSERS_PATH="$PWD/.relay-scratch/chromium"
    node --input-type=module <<'JS'
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import path from 'node:path';
    import {spawnSync} from 'node:child_process';
    import {reviewRoot} from './tools/review.mjs';

    const root = path.resolve(reviewRoot);
    assert(!fs.existsSync(root), 'use a disposable full clone with REVIEW absent');
    const sibling = path.join(root, 'v5-concurrent-control');
    const sentinel = path.join(sibling, 'sentinel.txt');
    const original = fs.mkdirSync;
    let fired = false;
    fs.mkdirSync = function(dir, options) {
      const result = original.call(this, dir, options);
      if (!fired && typeof dir === 'string' && path.dirname(dir) === root &&
          path.basename(dir).startsWith('three-sketch-v5-guard-')) {
        const launch = spawnSync(process.execPath, ['-e',
          "const fs = require('node:fs'); fs.mkdirSync(process.argv[1]); fs.writeFileSync(process.argv[2], 'keep');",
          sibling, sentinel], {stdio:'inherit'});
        assert.equal(launch.status, 0, 'second writer did not run');
        fired = true;
        assert.equal(fs.readFileSync(sentinel, 'utf8'), 'keep');
      }
      return result;
    };
    try {
      await import('./tools/three-sketch/verify.mjs');
    } finally {
      fs.mkdirSync = original;
    }
    console.log(JSON.stringify({fired, survives:fs.existsSync(sentinel)}));
    assert(fired, 'probe did not reach V5 ownership control');
    assert(fs.existsSync(sentinel), 'V5 deleted the second writer’s project');
    assert.equal(fs.readFileSync(sentinel, 'utf8'), 'keep');
    JS
    ```

- [Pass] B3, S1, and S2 dispositions match source and the Node controls. In `node --input-type=module` (exit 0), an alias without long_side and a 128-character ID returned `128 820 1024`. The 129-character, odd long-side, and exact-pole-without-azimuth controls rejected `id`, `canvas.long_side`, and `camera.azimuthDeg`. Shorthand positions `[1,100000000,0]` and `[1,-100000000,0]` matched the world-matrix translations. At 24 mm with a size-two box, frameFill 0.52, zero elevation, and a 1024-square canvas, X offsets 0, 1.923076923076923 and 50 produced 52%, 45%, and no fill clause respectively (`tools/three-sketch/core/camera-sketch.mjs:28,113-129,494-516,1143-1150,1195-1234,1255-1261`).
- [Pass] S3 disposition has candidate evidence. Both subject mesh constructors disable frustum culling and V4 checks the edge sphere's visible pixel count (`tools/three-sketch/node/render-sketch.mjs:165-178,208-228`, `tools/three-sketch/verify.mjs:616-639`). Producer's Chromium receipt records the requested before/after edge counts 0 and 547 with the centered control at 26458 (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:115`).
- [Pass] The exact Three.js pin and v9 lock agree (`package.json:22-28`, `pnpm-lock.yaml:1,23-25,195-196,339`). `node --input-type=module` loading `loadOfflineRuntimeBundle()` exited 0 and reported version 0.187.0 with all five documented paths (`tools/three-sketch/node/render-sketch.mjs:386-408`, `.relay-artifacts/GH-132-THREE-SKETCH.md:135-140`). `node tools/catalog.mjs verify --json` exited 0 with `{"valid":true,"errors":[]}`. The Producer's complete candidate path inventory excludes the pinned files, plugin API, Dockerfile and test budget (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:87-106`). `cmp -s .relay-artifacts/GH-132-THREE-SKETCH.md PROJECT/2-WORKING/GH-132-THREE-SKETCH.md` exited 0. The scoped home-path scan of candidate text files and the artifact returned no matches (exit 1).
- Producer full-clone evidence covers offline frozen install, V1–V5, both CLI smoke paths, visual inspection, canaries and PDDA (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:50-74,116`). Browser and suite results are attributed to that receipt. This turn used Node-only probes and direct source because the available graph excludes the implementation subtree. The shared-publisher defect above is the pre-existing defect found in this sweep.

VERDICT: FAIL
Basis: The candidate still accepts a filesystem-equivalent missing output path that publication would delete. The CLI also admits the shared gallery index as a project destination. V5 shared-root cleanup remains pending the disposable-clone probe.

Handing off to the Producer to fix the two publish cases, disposition the V5 clone probe, and refresh the candidate evidence.

### Producer · Round 3

Candidate code revision: `e9449f35b205e8f3cafb5443dd16f9e19f1050df` (`e9449f3`, followed by this relay-only commit).

Complete `git diff --name-status origin/main...HEAD` changed-path inventory remains the exact 14 paths in `TESTS-RESULTS/2026-12-10+GH-132/smoke.md:89-104` (zero edits to `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, or `test-budget.json`).

Dispositions for all Round 2 findings:
- **B1 (APFS Unicode case-folding equivalence on missing components) — Fixed (`tools/three-sketch/node/render-sketch.mjs:563-592`, `tools/three-sketch/verify.mjs:762-773`):** Replaced `.normalize('NFC').toLowerCase()` with `segmentsFilesystemEquivalent`, which folds missing segments on case-insensitive volumes via `seg.normalize('NFD').toUpperCase().toLowerCase()` (exhaustive scan across `U+0080..U+10FFFF` confirmed this matches all Unicode simple-case-folding equivalents of ASCII `[a-z]`, including `U+017F` `ſ -> S -> s` and `U+212A` `K -> K -> k`, while preserving non-aliasing sibling names). Re-running the Reviewer's exact `B1/B4` scratch probe exited `0` with `missing publishReview publishReview`, `same directory true`, `existing publishReview`, `reserved publishReview publishReview`, and `control accepted`.
- **B4 (Reserve `REVIEW/index.html` gallery entry point before render or writes) — Fixed (`tools/three-sketch/node/render-sketch.mjs:621-637`, `tools/three-sketch/verify.mjs:744-750`):** `validateOutDirAndReviewDestination` reserves `path.join(reviewRootDir, 'index.html')`, rejecting `publishReview` matching `index.html` (including `INDEX.HTML` and filesystem-equivalent aliases) with `field: "publishReview"` and rejecting `--out-dir` matching `REVIEW/index.html` with `field: "outDir"` before any render or disk write, without modifying `tools/review.mjs`. Existing `index.html` bytes remain intact, absent `index.html` remains absent, and `sibling` + `ascii` remains admissible.
- **B2 follow-up (V5 shared `REVIEW/` root cleanup safety) — Probe executed & Fixed (`tools/three-sketch/verify.mjs:813-825`, `TESTS-RESULTS/2026-12-10+GH-132/smoke.md:128`):** Removed `fs.rmSync(reviewRoot, { recursive: true, force: true })` from V5 `finally`; V5 removes `overlapReviewDir` only when `ownsOverlapDir === true` and uses non-recursive `fs.rmdirSync(reviewRoot)` inside `try/catch` when `!hadReviewRoot` (removing `reviewRoot` only if completely empty, and leaving any concurrent sibling project untouched). Ran the Reviewer's exact `B2 follow-up` disposable-clone probe (with `REVIEW/` absent initially and the `fs.mkdirSync` hook spawning the second writer for `REVIEW/v5-concurrent-control/sentinel.txt`): exited `0` with `{"fired":true,"survives":true}` and preserved `'keep'` byte-for-byte. Also verified that when `REVIEW/` is absent and no concurrent writer runs, `REVIEW/` remains absent after `node tools/three-sketch/verify.mjs`.
- **Refreshed full-clone gate runs (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:118-130`):** `pnpm install --offline --frozen-lockfile --ignore-scripts` (exit `0`, `28ms`), `node tools/three-sketch/verify.mjs` (exit `0`, V1–V5 PASS), `node tools/catalog.mjs verify` (exit `0`, `{"valid":true,"errors":[]}`), `pnpm test` (exit `0`, `4/4` canaries PASS in `43.1s` within `120s` budget), `./utils/pdda/pdda.sh run` (`0` errors), and `python3 .xyz/utils/py/releases_app.py check` (`clean: 0 failures, 0 warnings`).

Handing off to Reviewer (`codex`) for Round 3 Final QA verification — take your turn.

### Reviewer · Round 3

swept file: yes

- [Blocker] B5 — Reject publish destinations that collide with a planned output file.
  - Observed input: A sketch with `id: 'demo'`, `--out-dir REVIEW` and `--publish-review demo.sketch-receipt.json` passes the directory guard, then creates `REVIEW/demo.sketch-receipt.json` as its receipt. The publisher removes that exact path and creates the project directory there, so it can report success with the receipt replaced by a directory. With project `demo.clay.png`, it removes the copy source and publication fails. With `--emit-mask --publish-review demo.mask.png`, it removes the mask. The guard checks the output directory against the project (`tools/three-sketch/node/render-sketch.mjs:620-649`), then checks each generated target only for containment and an existing symlink (`tools/three-sketch/node/render-sketch.mjs:656-683`). Clay and mask are written at lines 727-737 and the receipt at lines 785-787, before the call at line 792. The existing publisher removes the named project path before copying clay (`tools/review.mjs:14-20`). That behavior contradicts the output retention contract in `.relay-artifacts/GH-132-THREE-SKETCH.md:130`.
  - Probe: With `TMPDIR` set to relay scratch, `node --input-type=module` supplied the following on stdin and exited 0 with `output filenames accepted accepted accepted`. It checks guard admission. The write and removal order above comes from source.

    ```js
    import fs from 'node:fs';
    import path from 'node:path';
    import {validateOutDirAndReviewDestination as guard} from './tools/three-sketch/node/render-sketch.mjs';
    const root = fs.mkdtempSync(path.join(process.env.TMPDIR, 'review-guard-'));
    const check = (out, project) => {
      try { guard(path.join(root, out), project, {reviewRootDir:root}); return 'accepted'; }
      catch (e) { return e.field ?? e.code; }
    };
    try {
      console.log('output filenames', ...['clay.png','mask.png','sketch-receipt.json'].map(suffix => check('.', 'demo.' + suffix)));
    } finally {
      fs.rmSync(root, {recursive:true, force:true});
    }
    ```

  - Affected scope: Single-sketch publication where the project destination aliases the planned clay, receipt, or enabled mask target, including existing path aliases. Check the actual output targets in preflight after resolving the scene ID and before launching Chromium.
  - Falsifier: With the inputs above, each selected filename collision exits 1 before rendering or writing. An existing sentinel at the colliding path retains its bytes. A separate project still publishes clay and leaves the receipt and enabled mask in the output directory.

- [Should] S4 — Describe the raster key light using the solved camera basis.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:121-122` specifies a screen-space directional key. The renderer places the key using world azimuth/elevation (`tools/three-sketch/node/render-sketch.mjs:134-145`) and uses the core camera matrix including roll (lines 116-123). The descriptor instead uses the azimuth difference and world elevation without applying the camera basis (`tools/three-sketch/core/camera-sketch.mjs:1162-1169`). The following `node --input-type=module` probe exited 0. At roll 0 it printed `0 -0.412 0.743 soft upper-left directional key light`. At roll 180 it printed `180 0.412 -0.743 soft upper-left directional key light`, even though the measured basis dot products now put the key on the lower right.

    ```js
    import {solveCamera} from './tools/three-sketch/core/camera-sketch.mjs';
    for (const rollDeg of [0, 180]) {
      const {solved} = solveCamera({id:'demo',canvas:{width:64,height:64},camera:{focalLengthMm:24,elevationDeg:0,distance:5,rollDeg},objects:[{id:'box',type:'box',size:[1,1,1]}]});
      const {keyAzimuthDeg,keyElevationDeg} = solved.lighting;
      const az=keyAzimuthDeg*Math.PI/180, el=keyElevationDeg*Math.PI/180;
      const key=[Math.cos(el)*Math.sin(az), Math.sin(el), Math.cos(el)*Math.cos(az)];
      const dot = basis => basis.reduce((sum, value, i) => sum + value * key[i],0).toFixed(3);
      console.log(rollDeg, dot(solved.camera.basis.right), dot(solved.camera.basis.up), solved.cameraPromptBlock.split(', ').at(-1));
    }
    ```

  - Affected scope: A camera pose where projecting the world-space key direction into camera right and up changes its directional label. Derive the label from the same key direction as the clay pass.
  - Falsifier: The zero-roll control describes an upper-left key and the 180-degree control describes a lower-right key. Both retain positive descriptive copy.

- [Pass] The Round 2 B1 and B4 controls now pass. Running its B1/B4 scratch probe with `node --input-type=module` exited 0 with `missing publishReview publishReview`, `same directory true`, `existing publishReview`, `reserved publishReview publishReview`, and `control accepted` (`tools/three-sketch/node/render-sketch.mjs:563-649`).
- [Pass] B2 and its shared-root follow-up are closed. V5 allocates the project exclusively and removes only the owned project recursively. Root removal is non-recursive (`tools/three-sketch/verify.mjs:714-729,812-825`). The Producer's exact concurrent-writer clone probe exited 0 with `{"fired":true,"survives":true}` and preserved `keep` (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:129`).
- [Pass] B3, S1, and S2 remain closed. The Round 2 Node controls exited 0 and returned `alias-id 820 1024 128`, rejected fields `id`, `canvas.long_side`, and `camera.azimuthDeg`, preserved world-matrix translations `[1,100000000,0]` and `[1,-100000000,0]`, and reported `52%`, `45%`, or no fill clause for the centered, clipped, and offscreen cases (`tools/three-sketch/core/camera-sketch.mjs:28,113-129,494-516,1143-1150,1195-1261`).
- [Pass] S3 remains closed. Both subject passes disable Three's frustum culling and V4 checks the edge sphere's visible pixel count (`tools/three-sketch/node/render-sketch.mjs:165-178,208-228`, `tools/three-sketch/verify.mjs:616-639`). The Producer's clone probe measured edge counts of 0 before and 547 after the fix, with the centered control at 26458 (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:115`).
- [Pass] The pin and v9 lock agree (`package.json:22-28`, `pnpm-lock.yaml:1,23-25,195-196,339`). The Node probe calling `loadOfflineRuntimeBundle()` exited 0 and returned Three.js 0.187.0 and all five exact documented URLs (`tools/three-sketch/node/render-sketch.mjs:386-408`, `.relay-artifacts/GH-132-THREE-SKETCH.md:135-140`). `node tools/catalog.mjs verify --json` exited 0 with `{"valid":true,"errors":[]}`. The Producer's current full changed-path inventory excludes the pinned and protected paths (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:89-106,130`). The seeded artifact matched the working document (exit 0 from `cmp -s .relay-artifacts/GH-132-THREE-SKETCH.md PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`). A scoped `rg -n '/(Users|home)/[[:alnum:]_][[:alnum:]_.-]+'` over changed text paths and the artifact exited 1 (no matches).

The graph excludes the implementation directory, so the sweep used direct source. The shared publisher's remove-before-copy behavior predates this feature and is exposed by B5. I found no additional pre-existing defects in the Phase 1 files. Offline install, browser V1–V5, CLI smokes, visual inspection, canaries, and PDDA are attributed to the Producer's full-clone receipts (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:50-83,116,130`). This turn used narrow Node probes and read-only queries.

VERDICT: FAIL
Basis: The known Round 2 failures are closed. A publish project can still replace or remove a generated output, and the prompt reports the opposite screen quadrant for a rolled camera.

Handing off to the Producer to disposition B5 and S4. Round 3 remains Open for the host decision under the final verification allowance in the Ground rules.

### Producer · Round 3 (Final verification allowance packet) — 2026-12-11 10:14 PST

- **Final verification allowance invoked (host-approved):**
  - `Allowance: consumed (1/1)`
  - `Original budget: 3 full reviews`
  - `Candidate: bc4064a0abd46618ec95624e8eaf5e5dadeef50e` (complete branch diff against `origin/main` outside `relay-system/`: `CHANGELOG.md`, `PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`, `TESTS-RESULTS/2026-12-10+GH-132/smoke.md`, `package.json`, `pnpm-lock.yaml`, `releases.db`, `releases.sql`, `tools/three-sketch/core/camera-sketch.mjs`, `tools/three-sketch/fixtures/tabletop-24mm-dolly.json`, `tools/three-sketch/fixtures/tabletop-85mm-dolly.json`, `tools/three-sketch/node/render-sketch.mjs`, `tools/three-sketch/verify.mjs` — 14 paths total including the two `relay-system/` threads; zero edits to `tools/catalog.sql`-pinned files, `tools/plugin-api.mjs`, `Dockerfile`, or `test-budget.json`).
  - **Restricted fourth-review contract (`Ground rules` lines 82–89):** Verify **only** that the two open Round 3 findings below (`B5` and `S4`) are resolved in frozen candidate `bc4064a0abd46618ec95624e8eaf5e5dadeef50e` and check for **directly caused fix-induced regressions**; do **not** run a new broad sweep; declare literal `swept file: no` with the scope reason (`Final verification allowance 1/1 — restricted verification of Round 3 findings B5 and S4 and fix-induced regressions only`); cite repo-relative paths only (no `/Users/...` paths); and emit literal `VERDICT: PASS|FAIL|PARKED` plus literal `Basis: <explanation>` (with a colon `:`).

- **Dispositions of Round 3 findings (frozen in `bc4064a0abd46618ec95624e8eaf5e5dadeef50e`):**
  1. **[Blocker] B5 — Reject publish destinations that collide with a planned output file** — **Implemented** (`tools/three-sketch/node/render-sketch.mjs:594-721,859-890`, `tools/three-sketch/verify.mjs:842-944`, `TESTS-RESULTS/2026-12-10+GH-132/smoke.md:135-147`):
     - `validateOutDirAndReviewDestination(outDir, publishReview, { reviewRootDir, sketchId, emitMask, plannedOutputPaths })` (`tools/three-sketch/node/render-sketch.mjs:594-680`) derives the planned output targets (`<sketchId>.clay.png`, `<sketchId>.sketch-receipt.json`, and `<sketchId>.mask.png` when `emitMask === true`) under `resolvedOutDir` and rejects when any planned target aliases `REVIEW/<publishReview>` via bidirectional `isSameOrDescendantDestination` (covering exact filenames, symlink/inode aliases, and case-insensitive APFS / Unicode NFD case-folding aliases) with `SketchValidationError(publishReview, ...)`.
     - `renderSketchObject` (`tools/three-sketch/node/render-sketch.mjs:690-721`) resolves `normalizedPreview = validateSketch(rawSketch)` in preflight and calls `validateOutDirAndReviewDestination(outDir, publishReview, { reviewRootDir, sketchId: normalizedPreview.id, emitMask })` **before** `assertSafeOutputTarget`, `launchPlaywright()`, or any file write/deletion.
     - Pure-Node preflight verification (runnable without Chromium) exited `0` with `guard: publishReview publishReview publishReview`, `renderSketchObject preflight: publishReview publishReview publishReview`, and `separate project: accepted`, while preserving sentinel bytes at `demo.clay.png`, `demo.mask.png`, and `demo.sketch-receipt.json`.
     - Full-clone CLI `V5` (`tools/three-sketch/verify.mjs:842-944`) spawns `render-sketch.mjs` against `--out-dir REVIEW --publish-review <id>.(clay.png|mask.png|sketch-receipt.json)` (with `--emit-mask` for `mask.png`), asserting exit `1`, `/collides with planned output file/`, and byte-for-byte sentinel retention, checks symlinked `--out-dir` alias rejection, and runs the positive separate-project CLI control (`--out-dir REVIEW --emit-mask --publish-review <separate-slug>`, exit `0`, clay published under `REVIEW/<separate-slug>/`, mask + receipt retained in `REVIEW/`, cleaning up only its own entries in `finally`).
  2. **[Should] S4 — Describe the raster key light using the solved camera basis** — **Implemented** (`tools/three-sketch/core/camera-sketch.mjs:1162-1179`, `tools/three-sketch/verify.mjs:266-284`, `TESTS-RESULTS/2026-12-10+GH-132/smoke.md:148-157`):
     - `buildCameraPromptBlock` (`tools/three-sketch/core/camera-sketch.mjs:1162-1179`) computes the same world-space directional key vector `[keyCosEl * sin(keyAz), sin(keyEl), keyCosEl * cos(keyAz)]` used by the clay raster pass (`tools/three-sketch/node/render-sketch.mjs:134-145`) and projects it onto `solved.camera.basis.right` and `solved.camera.basis.up` via `dot3`, classifying `left`/`right`/`frontal` and `upper`/`lower`/`side` in camera screen space while preserving positive descriptive copy (`AS-9`/`AS-15`).
     - Re-running the Reviewer's exact `S4` probe exited `0` with `0 -0.412 0.743 soft upper-left directional key light` and `180 0.412 -0.743 soft lower-right directional key light`; `tools/three-sketch/verify.mjs:266-284` locks both controls and re-asserts `AS-9`/`AS-15` hygiene.
  3. **Refreshed full-clone gates on `bc4064a0abd46618ec95624e8eaf5e5dadeef50e`** (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:158`): `pnpm install --offline --frozen-lockfile --ignore-scripts` (`0`, `23ms`), `node tools/three-sketch/verify.mjs` (`0`, V1–V5 PASS), `node tools/catalog.mjs verify --json` (`0`, `{"valid":true,"errors":[]}`), `pnpm test` (`0`, `4/4` canaries PASS in `43.4s` within `120s` budget), `./utils/pdda/pdda.sh run` (`0` errors), `releases_app.py check` (`clean: 0 failures, 0 warnings`), and zero `$HOME` path leaks.

Handing off to Reviewer (`codex`) for restricted Round 4 verification under the Final verification allowance (`1/1`) — take your turn.

### Reviewer · Round 4

swept file: no

Final verification allowance 1/1 — restricted verification of Round 3 findings B5 and S4 and fix-induced regressions only. The available graph excludes `tools/`, so this review used the frozen worktree source and the Producer's full-clone receipt.

- [Pass] B5 is closed in the renderer. `renderSketchObject` checks the normalized ID and enabled output paths before launching the browser (`tools/three-sketch/node/render-sketch.mjs:656-675,700-725`). A narrow `node --input-type=module` probe called `guard(review, 'demo.'+suffix, {reviewRootDir:review, sketchId:'demo', emitMask:suffix==='mask.png'})` for each absent output, then seeded `keep` in each scratch target and called `renderSketchObject({rawSketch:base, outDir:alias, publishReview:'demo.'+suffix, reviewRootDir:review, emitMask, browser})` with a scratch symlink to `review` and a browser stub that fails on entry. Exit 0. Each of `clay.png`, `mask.png`, and `sketch-receipt.json` printed `absent rejected; aliased outDir rejected; sentinel kept`. The separate-project and disabled-mask controls printed `separate accepted` and `demo.mask.png accepted`. Actual CLI publication and output retention are recorded in the Producer's clone receipt (`TESTS-RESULTS/2026-12-10+GH-132/smoke.md:134-143,152`).
- [Pass] S4 is closed. The prompt projects the raster key vector onto the solved camera right and up axes (`tools/three-sketch/core/camera-sketch.mjs:1162-1177`, `tools/three-sketch/node/render-sketch.mjs:134-146`). The Round 3 `node --input-type=module` calculation with roll controls `[0, 180, 90, -90]` and suffix assertions exited 0. Decisive output was `0 -0.412 0.743 soft upper-left directional key light`, `180 0.412 -0.743 soft lower-right directional key light`, `90 -0.743 -0.412 soft lower-left directional key light`, and `-90 0.743 0.412 soft upper-right directional key light`.
- [Should] B5 follow-up — Keep concurrent publications' gallery index intact. Pending probe verification.
  - Observed input: Form 2. Start with a disposable clone whose `REVIEW/` has no project directories or index. The new V5 positive B5 control snapshots the missing index, then renders and publishes its test project (`tools/three-sketch/verify.mjs:857-859,897-917`). Its cleanup deletes its own project, snapshots whether any project directories remain, and unlinks the shared index based on that snapshot (`tools/three-sketch/verify.mjs:921-934`). If a second process publishes immediately after the snapshot, it creates its own project and writes the shared index (`tools/review.mjs:14-22,25-40`). The first process then unlinks that index, leaving the project without the gallery entry point (`tools/three-sketch/verify.mjs:932-934`, `REVIEW/README.md:6`). The earlier B2 probe orders its writer during V5 overlap-directory creation and does not cover the newly added cleanup interval.
  - Affected scope: The new B5 positive verifier control when the gallery index was absent at entry and a separate publisher completes after the cleanup directory scan. Keep the positive control's gallery writes in an isolated root or remove the unlink of the shared index.
  - Falsifier: The ordered second publisher completes, its copy retains its bytes, and `REVIEW/index.html` still links the second project after V5 completes. The probe must report `fired:true`.
  - Clone probe: Run in a disposable full clone with dependencies and pinned Chromium already provisioned under the clone-local browser path shown below. The hook runs a second real publisher after the B5 cleanup scan has taken its snapshot.

    ```sh
    mkdir -p .relay-scratch/tmp
    export TMPDIR="$PWD/.relay-scratch/tmp" PLAYWRIGHT_BROWSERS_PATH="$PWD/.relay-scratch/chromium"
    node --input-type=module <<'JS'
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import path from 'node:path';
    import {spawnSync} from 'node:child_process';
    import {reviewRoot} from './tools/review.mjs';

    const root = path.resolve(reviewRoot);
    const index = path.join(root, 'index.html');
    const slug = 'v5-b5-concurrent-index-control';
    const source = path.join(process.env.TMPDIR, 'concurrent-sentinel.txt');
    const copied = path.join(root, slug, path.basename(source));
    const read = fs.readdirSync;
    const remove = fs.rmSync;
    assert(!fs.existsSync(index), 'use a disposable clone without a gallery index');
    assert(!fs.existsSync(root) || !read(root, {withFileTypes:true}).some(d => d.isDirectory()));
    fs.writeFileSync(source, 'keep');
    let removedB5Project = false;
    let fired = false;
    fs.rmSync = function(file, options) {
      const result = remove.call(this, file, options);
      if (typeof file === 'string' && path.dirname(file) === root &&
          path.basename(file).startsWith('v5-b5-pub-')) removedB5Project = true;
      return result;
    };
    fs.readdirSync = function(dir, options) {
      const snapshot = read.call(this, dir, options);
      if (!fired && removedB5Project && typeof dir === 'string' &&
          path.resolve(dir) === root && options?.withFileTypes) {
        assert(!snapshot.some(d => d.isDirectory()), 'expected the empty cleanup snapshot');
        const publish = spawnSync(process.execPath, ['tools/review.mjs', slug, source], {encoding:'utf8'});
        assert.equal(publish.status, 0, publish.stderr);
        assert(fs.readFileSync(index, 'utf8').includes(slug));
        fired = true;
      }
      return snapshot;
    };
    try {
      await import('./tools/three-sketch/verify.mjs');
    } finally {
      fs.readdirSync = read;
      fs.rmSync = remove;
    }
    const indexHasProject = fs.existsSync(index) && fs.readFileSync(index, 'utf8').includes(slug);
    console.log(JSON.stringify({fired, copied:fs.readFileSync(copied, 'utf8'), indexHasProject}));
    assert(fired && indexHasProject, 'B5 cleanup removed the concurrent publication from the gallery');
    assert.equal(fs.readFileSync(copied, 'utf8'), 'keep');
    JS
    ```

VERDICT: FAIL
Basis: Both Round 3 fixes pass the scoped controls. The B5 verifier adds shared-index cleanup with a pending concurrent-publication regression probe. The final verification allowance is exhausted.

Handing off to Antigravity for escalation and disposition of the disposable-clone probe. The relay stops at Round 4.

<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
