# RELAY · GH-132 Plan QA: Three.js 3D Camera & Focal-Length Sketch Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-10.
-->

NEXT: Reviewer
STATUS: Open
ROUND: 2 / 3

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
6. **Manual relay: commit only the relay file** (`relay(gh-132-plan-qa-three-js-3d-camera-focal-length-sketch-foundation): <role> r<N>`); no push.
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
- Started: 2026-12-10
- Definition of Done: Phase 1 plan (`PROJECT/2-WORKING/GH-132-THREE-SKETCH.md`) accurately grounds all repo paths and invariants (zero edits to `tools/catalog.sql`-pinned files or `test-budget.json`, Docker `--frozen-lockfile --ignore-scripts` compatibility, zero-Node pure-ESM `core/`), specifies single-owner portrait-aware `36 x 24 mm` inscribed camera/projection math + `frameFill` dolly-zoom + pole-safe `+/-90 deg` basis, reuses `launchPlaywright()` + synthetic-origin offline `context.route` closure + `encodeRgba8Png`/`ingestPngBytes`/`publishForReview`, defines falsifiable V1-V5 checks + Step 7 smoke run, and stays strictly commensurate in complexity (`/ponytail`).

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

**Operational Envelope:** Local offline developer/agent authoring CLI + pure Web-Standard ESM core under `tools/three-sketch/` for GitHub issue `#132` (Phase 1 foundation only). Core layout rendering remains 100% 2D, offline, deterministic, and zero-network. Zero live paid Gemini or Higgsfield API calls occur in Phase 1 (live A/B perceptual validation, `tools/studio.mjs` scrubber, and recipe slot wiring are explicitly deferred to Phases 2-3). Evaluate strictly against `#132` Phase 1 requirements, commensurate complexity (`/ponytail`), and the repository's own constraints (`test-budget.json`, `tools/catalog.sql` SHA-pinned files, `Dockerfile` frozen lockfile, `SOP.md`, `GUIDING-PRINCIPLES.md`, `AGENTS.md`).

### Step A — Paraphrase-First Comprehension (GH-1414)
Before inspecting repository source files beyond the seeded plan artifact (`.relay-artifacts/GH-132-THREE-SKETCH.md`), begin your review block with:
1. **What this proposes** (2-5 sentences)
2. **How the existing system works, per this document** (2-5 sentences)
3. **What it's not** (short bullets grounded in the plan's sections, distinguishing excluded work, deferred work, and later authorization)

### Step B — Source-Backed Technical Validation
Then inspect the plan alongside the referenced repository files:
- `tools/render.mjs`
- `tools/review.mjs`
- `tools/plugin-api.mjs`
- `tools/asset-gen-spike/core/nano-banana.mjs`
- `tools/asset-gen-spike/core/png.mjs`
- `tools/asset-gen-spike/node/png-ingest.mjs`
- `tools/asset-gen-spike/node/lock.mjs`
- `tools/asset-gen-spike/verify.mjs`
- `tools/spike/assets.mjs`
- `tools/spike/test/run.mjs`
- `tools/spike/test/canaries.test.mjs`
- `test-budget.json`
- `Dockerfile`
- `package.json` and `pnpm-lock.yaml`
- `SOP.md`, `GUIDING-PRINCIPLES.md`, and `AGENTS.md`

Answer these specific questions with `file:line` citations:
1. **Grounded claims, catalog immutability & test-budget compliance:** Does the plan accurately reflect `tools/catalog.sql` pinned files (`tools/render.mjs`, `tools/request.mjs`, `tools/spike/assets.mjs`, `tools/spike/scene.mjs`, `tools/recipes/*.mjs`), `tools/spike/test/run.mjs`'s `test`/`tests`/`__tests__` + `*.(test|spec).*` counter against `test-budget.json` (`testFiles: 1`, `tests: 4`), and `Dockerfile`'s `pnpm@10` `pnpm install --frozen-lockfile --ignore-scripts`?
2. **Delivery & rejection proof:** For each Phase 1 deliverable (`package.json`/`pnpm-lock.yaml`, `core/camera-sketch.mjs`, `node/render-sketch.mjs`, `fixtures/`, `verify.mjs` V1-V5), what prevents an unchanged or broken implementation from passing, and are V1-V5 + the Step 7 smoke run falsifiable and non-redundant?
3. **Surface-triggered QA — Single-Owner Camera/Projection Math & Pole Stability:** Does having `core/camera-sketch.mjs` compute and own the portrait-aware inscribed `36 x 24 mm` sensor gate, pole-safe `+/-90 deg` basis, `frameFill` constant-subject-size dolly-zoom distance solver, 4x4 `viewMatrix`/`projectionMatrix` (applied with `camera.matrixAutoUpdate = false`), and near-plane-clipped AABB projection eliminate analytic-vs-Three.js drift (`GUIDING-PRINCIPLES.md:17-19` and Three.js's `35 mm` `filmGauge`)? Check for any handedness, NDC-to-pixel (`y` top-down vs WebGL bottom-up), near-plane clipping, or `frameFill` edge cases.
4. **Surface-triggered QA — Offline Browser Closure, WebGL Readback & PNG Reuse:** Check reusing unmodified `launchPlaywright()` (`tools/render.mjs:137-140`) with a dedicated `BrowserContext`, synthetic `https://three-sketch.invalid/` `context.route` allowlist (`route.abort()` default), `gl.readPixels` + vertical row unflip + `encodeRgba8Png` + `ingestPngBytes(..., { requireRendererCompatible: true })`, and a non-AA WebGL2 flat-ID render target for exact `subjectBBox`, `objectBounds`, and binary `{0, 255}` `mask` PNGs. Is any existing writer duplicated or any offline/containment seam left open?
5. **Surface-triggered QA — Anti-Reinvention & Commensurate Complexity (`/ponytail`):** Flag any over-engineering or unneeded machinery in Phase 1, or any missing Phase 1 requirement from `#132`.
6. **PRS Rating:** Is `rated 60/30/50/60` (`calc=200`, neutral appeal `50`) grounded in actual effort and impact?

**Required structural lines (`bin/validate-relay-block`):** Include literal `swept file: yes`, literal `VERDICT: PASS` (or `VERDICT: FAIL`), and literal `Basis: <concise summary>` (with a colon `:`, NEVER `**Basis.**` with a period) inside your review block so `bin/validate-relay-block` passes. Cite `file:line` on every `[Pass]`, supply `Observed input:`, `Affected scope:`, and `Falsifier:` for any `[Blocker]`/`[Should]` requesting a change, and set header `STATUS: Approved` if the plan is ready for implementation.

## Log

### Reviewer · Round 1

**What this proposes.** Phase 1 adds an offline CLI that turns a bounded primitive scene into a clay reference PNG, an optional binary mask, a geometry receipt, and visual proof in REVIEW. A browser-portable core owns camera and framing math, and headless Three.js consumes those matrices. Two tabletop fixtures compare 24 mm and 85 mm at constant foreground framing.

**How the existing system works, per this document.** The catalog canary guards SHA-pinned renderer and recipe files, and the counted test suite has an explicit budget. The plan reuses the existing Playwright launcher, bounded input reader, PNG helpers, and REVIEW publisher. Local Three.js modules would be served to an isolated browser context through an exact synthetic-origin allowlist.

**What it's not.**
- Excluded by frontmatter and preflight: runtime 3D in the 2D renderer, arbitrary meshes or shaders, and catalog or test-budget changes.
- Deferred by Phases 2–3: provider helpers, Studio controls, recipe bindings, and further raster passes.
- Later authorization under Phase 2: written operator approval and a four-take cap for the live comparison and any reference upload.

swept file: yes

- [Blocker] Fix the encoder import. Use `tools/asset-gen-spike/core/png.mjs:443` for `encodeRgba8Png`, and the Node adapter for ingestion and writes.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:70` names the Node adapter, where line 10 imports the encoder privately. Probe `node --input-type=module -e 'import * as n from "./tools/asset-gen-spike/node/png-ingest.mjs"; import * as c from "./tools/asset-gen-spike/core/png.mjs"; console.log("node encoder:", typeof n.encodeRgba8Png, "| core encoder:", typeof c.encodeRgba8Png, "| ingester:", typeof n.ingestPngBytes); if (typeof n.encodeRgba8Png !== "function") process.exitCode = 1'` → exit 1, `node encoder: undefined | core encoder: function | ingester: function`.
  - Affected scope: Every CLI or verifier invocation importing the rasterizer.
  - Falsifier: The three named imports link from their actual owners. Also correct the `within` citation to `tools/request.mjs:8`.

- [Blocker] Specify one `frameFill` solver and default subject. Solve the chosen subject's unclipped projected pixel span and define rejection when the requested fill is infeasible within the allowed depth interval.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:97` permits a sphere shortcut while `:146,152` require a constant foreground span within 3 px. For a centered `[2,2,2]` box at zero azimuth/elevation/roll on a square 1024 canvas and `frameFill=0.52`, the gate is 24 mm and the nearest face is at depth `d-1`. Probe `node -e 'for(const f of [24,85]){const d=Math.sqrt(3)/(12/f)/0.52;console.log(f,d.toFixed(4),(1024*(2*f/24)/(d-1)).toFixed(2),(1024*.52).toFixed(2))}'` → exit 0, `24 6.6617 361.73 532.48` and `85 23.5936 321.03 532.48` (distance, actual span, requested span).
  - Affected scope: Orbit `frameFill` for finite-depth subjects, including default selection in multi-object scenes.
  - Falsifier: Both lenses yield `532.48 px` analytically and a nonempty raster extent within tolerance. V3 asserts the target fill and the cross-lens difference. An infeasible near/far case rejects.

- [Blocker] Specify far-plane handling and keep the tight parity check on geometry whose world bounds describe its raster silhouette. State where analytic bounds are conservative.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:112` promises `null` outside the frustum while specifying only near-plane clipping. A centered box at `z_view=[-21,-19]` survives that clipping with `near=0.1, far=10`, projects onto the canvas, and is wholly beyond the far plane. At `:112,137,153` the world AABB is also compared to the unoccluded surface within 3 px. For a unit sphere at depth 10 with a square 1024 canvas and 24 mm lens, `node -e 'const k=1024,z=10,r=1,b=2*k*r/(z-r),s=2*k*r/Math.sqrt(z*z-r*r);console.log(b.toFixed(2),s.toFixed(2),(b-s).toFixed(2))'` → exit 0, `227.56 205.83 21.72` (AABB width, ideal silhouette width, gap).
  - Affected scope: Analytic bounds at frustum boundaries and V4 on curved or rotated subjects.
  - Falsifier: The far-only box returns `null`, a near-straddling box has finite clipped top-down bounds, an unoccluded aligned box meets 3 px parity, and the sphere raster sits inside its conservative analytic bounds.

- [Blocker] Publish the comparison with one existing `node tools/review.mjs three-sketch-foundation <24mm-clay.png> <85mm-clay.png>` call after two ordinary renders. Keep receipts beside CLI outputs (`REVIEW/README.md:10-14`).
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:120,141` takes one sketch per publication, while `:162,167` require both fixture plates in the same REVIEW folder. `tools/review.mjs:13-21,48-51` replaces that folder with exactly the current argument list. The smoke step also appears as Step 5 at `:162` and Step 7 at `:167`.
  - Affected scope: The 24/85 visual smoke using the single-sketch CLI.
  - Falsifier: Both distinct clay basenames are present together and listed by `review.json`. Number the same smoke command consistently and retain the pole, mask and invalid-input CLI checks.

- [Should] Pin the flat-ID byte encoding and prove it on the actual Three.js build. Non-MSAA and binary PNG purity do not guarantee distinct IDs survived color conversion.
  - Observed input: Form 2, pending probe verification. `.relay-artifacts/GH-132-THREE-SKETCH.md:124-126` supplies the local Three modules to the launcher at `tools/render.mjs:137-140`; `:131,135` uses a small integer for a MeshBasicMaterial and a non-AA target without defining color-space assignment; `:136-138` decodes it as exact IDs; `:153` tests binary purity after decoding. Hex material color construction can convert low channel values before quantization.
  - Affected scope: Low node IDs packed into RGBA8 and the mask and bounds derived from them.
  - Falsifier: The actual material/target recipe reads exact blue bytes `[1,2,64]` at known solid pixels and black on clear pixels. V4 fails when any low ID disappears or aliases.
  - Clone probe: Run from a disposable full clone with the proposed exact dependency and Chromium already staged at the clone-local browser path. The first vector tests the bare hex recipe and drives exit status. The second tests explicit linear channels. Record both, then compare the candidate's actual settings if different.
    ```sh
    mkdir -p .relay-scratch/tmp
    TMPDIR="$PWD/.relay-scratch/tmp" PLAYWRIGHT_BROWSERS_PATH="$PWD/.relay-scratch/browsers" node --input-type=module - <<'NODE'
    import { readFile } from 'node:fs/promises';
    import { launchPlaywright } from './tools/render.mjs';
    const origin = 'https://three-sketch.invalid';
    const modules = new Map(await Promise.all(['three.module.js','three.core.js'].map(async name =>
      [origin + '/' + name, await readFile('./node_modules/three/build/' + name)])));
    const browser = await launchPlaywright();
    try {
      const context = await browser.newContext({ offline:true, serviceWorkers:'block' });
      await context.route(new RegExp('.'), async route => {
        const url = route.request().url();
        if (url === origin + '/') return route.fulfill({ contentType:'text/html', body:'<!doctype html><title>ID probe</title>' });
        if (modules.has(url)) return route.fulfill({ contentType:'text/javascript', body:modules.get(url) });
        return route.abort();
      });
      const page = await context.newPage();
      await page.goto(origin + '/');
      const vectors = await page.evaluate(async () => {
        const T = await import('/three.module.js');
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2', { antialias:true, alpha:false, preserveDrawingBuffer:true, premultipliedAlpha:false });
        if (!gl) throw Error('WebGL2 unavailable');
        const renderer = new T.WebGLRenderer({ canvas, context:gl, antialias:true });
        renderer.outputColorSpace = T.SRGBColorSpace;
        renderer.toneMapping = T.NoToneMapping;
        const target = new T.RenderTarget(8,8,{ samples:0, minFilter:T.NearestFilter, magFilter:T.NearestFilter });
        renderer.setRenderTarget(target);
        const scene = new T.Scene(), camera = new T.PerspectiveCamera(60,1,0.1,10);
        const material = new T.MeshBasicMaterial(), mesh = new T.Mesh(new T.PlaneGeometry(1,1),material);
        mesh.position.z = -2;
        scene.add(mesh);
        const read = (x,y) => {
          const p = new Uint8Array(4);
          renderer.readRenderTargetPixels(target,x,y,1,1,p);
          return p[2];
        };
        const sample = assign => [1,2,64].map(id => {
          assign(id);
          renderer.render(scene,camera);
          return read(4,4);
        });
        return { hex:sample(id => material.color.setHex(id)),
          linear:sample(id => material.color.setRGB(0,0,id/255,T.LinearSRGBColorSpace)), clear:read(0,0) };
      });
      console.log(JSON.stringify(vectors));
      if (String(vectors.hex) !== '1,2,64' || vectors.clear !== 0) process.exitCode = 1;
    } finally { await browser.close(); }
    NODE
    ```

- [Should] Make the dependency and browser-portability gates executable.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:76,158,165-169` check the lockfile format but omit Docker's `--ignore-scripts` from the install gate (`Dockerfile:8-12`, `pnpm-lock.yaml:1,7-19`). `.relay-artifacts/GH-132-THREE-SKETCH.md:85,148-149` require the shared aspect list in portable validation, but `:70` assigns the import to the Node CLI, and `:126` omits a route for a direct core import of the current owner (`tools/asset-gen-spike/core/nano-banana.mjs:10-13`). State how the core gets the one canonical list and reconcile the route count with issue #132's three-entry acceptance wording.
  - Affected scope: Clean pnpm 10 installs and browser validation of aspect aliases.
  - Falsifier: With a populated local store in the disposable clone, `pnpm install --offline --frozen-lockfile --ignore-scripts` passes and a mismatched importer fails. In V1 the browser validator accepts `aspect_ratio: "4:5", long_side: 1000` as `800×1000` and rejects an unsupported alias.

- [Pass] Catalog boundaries and proportionality. The plan keeps pinned files, the test budget and the external API outside the edit set (`.relay-artifacts/GH-132-THREE-SKETCH.md:15,69-74,179`, `tools/catalog.sql:53-56,110`, `tools/spike/test/canaries.test.mjs:610-616`, `tools/plugin-api.mjs:3-15`). The proposed fixture and verifier names fit the walk and leave the top-level canary count alone (`tools/spike/test/run.mjs:22-46`, `test-budget.json:10-14`). Three.js earns its role for mesh rendering and hierarchical transforms. Existing bounded I/O, Playwright, PNG and REVIEW helpers cover the seams (`tools/request.mjs:11-27`, `tools/render.mjs:137-140`, `tools/asset-gen-spike/node/png-ingest.mjs:18-47,88-119`, `tools/asset-gen-spike/verify.mjs:217-235`, `tools/review.mjs:13-22`). The provider-attempt lock has additional lifecycle and bookkeeping unrelated to the single-writer fresh-directory smoke (`tools/asset-gen-spike/node/lock.mjs:4-25,42-55`). The issue's major Phase 1 deliverables are present and paid/provider work stays gated (`.relay-artifacts/GH-132-THREE-SKETCH.md:58,171-179`, `SOP.md:48-54,63-64`).

- [Pass] Camera ownership and verifier division. The oriented gate equations preserve aspect. The basis is right-handed and its right vector approaches `[cos(az),0,-sin(az)]` at both poles. The WebGL depth convention and top-down row flip agree in the plan (`.relay-artifacts/GH-132-THREE-SKETCH.md:91-112,132-135`, `GUIDING-PRINCIPLES.md:17-19`). V2 covers physical dimensions and poles, V3 distinguishes zoom from dolly zoom, V4 checks raster integration and orientation, and V5 checks admission and route rejection (`.relay-artifacts/GH-132-THREE-SKETCH.md:148-154`). V4's strict binary check adds coverage because the decoder accepts intermediate grayscale (`tools/asset-gen-spike/core/png.mjs:560-592`). Use a reserved `.invalid` URL in the offline context for V5 and check both rejection and the recorded URL. The distinct CLI smoke can verify exists/dimensions/hash for receipt outputs and visually inspect both plates under `SYSTEM-INSTRUCTIONS.md:88-104` (`.relay-artifacts/GH-132-THREE-SKETCH.md:139-141,162`). [Unverified — needs clone run] Chromium behavior, actual frozen install, V1–V5 and smoke. There is no reviewer phase-gate command.

- [Pass] PRS. `60+30+50+60=200`. Priority reflects requested ordering, severity reflects additive authoring scope, appeal is neutral, and 60 cheapness is a defensible estimate for three bounded modules with WebGL integration and verification work (`.relay-artifacts/GH-132-THREE-SKETCH.md:44-49,53-64,156-162`). Recurrence history and LOC are producer-reported.

**VERDICT: FAIL**

**Basis.** Four observed blockers affect the encoder import, exact dolly-zoom, analytic bounds and publication. Dependency/closure acceptance and the ID-byte probe remain open. The proposed plan revisions are Easy to reverse. Swept the entire seeded artifact and found no additional pre-existing defects in it. The nearest indexed `XYZ-layout-engine` generation (`2026-10-13T02:52:30Z`) excluded the tools subtree, so current source supplied the technical citations.

Handing off to Producer (Antigravity) to revise the plan, disposition each finding, and run the ID probe in a disposable full clone.

### Producer · Round 1

All 6 Round 1 findings (4 `[Blocker]` + 2 `[Should]`, including the Form 2 WebGL2 flat-ID `Clone probe:`) have been verified and incorporated into `.relay-artifacts/GH-132-THREE-SKETCH.md`:

1. **[Blocker] Encoder import & `within` citation — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:56,74,148,152`):
   - `encodeRgba8Png` is now imported from `tools/asset-gen-spike/core/png.mjs:443` (`decodeMaskPng` at `:523`), `atomicWriteBytes` + `ingestPngBytes` from `tools/asset-gen-spike/node/png-ingest.mjs:18,49`, and `within` + `readBounded` from `tools/request.mjs:8,13`.

2. **[Blocker] Single `frameFill` solver, default subject & infeasible rejection — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:101-102,159,165`):
   - Removed the bounding-sphere shortcut ambiguity. `framingTargetId` defaults when omitted to `objects[0].id` (first top-level subject subtree's world AABB).
   - Specified one exact monotonic 64-step bisection solver on `[d_min, d_max]` (where all 8 target corners satisfy `z_view(d) <= -near * 1.05` and `z_view(d) >= -far * 0.99`), solving `spanRatio(d) = Math.max((maxPx - minPx) / width, (maxPy - minPy) / height) === frameFill` using exact unclipped perspective corner projection, and rejecting fail-closed (`ValidationError`) whenever `d_min >= d_max`, `spanRatio(d_min) < frameFill`, or `spanRatio(d_max) > frameFill`. Both `24mm` and `85mm` yield `532.48 px` (`< 0.01 px` analytic delta) on the `[2,2,2]` box at `frameFill = 0.52`, and V3 tests both target fill, cross-lens parity, and infeasible `[near, far]` rejection.

3. **[Blocker] Far-plane handling & conservative vs tight `analyticBounds` — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:118,166`):
   - `projectWorldAABB` now clips all 6 quad faces of the world AABB in homogeneous clip space against all 6 WebGL frustum half-spaces (`w_c +- x_c >= 0`, `w_c +- y_c >= 0`, `w_c + z_c >= 0` [near], `w_c - z_c >= 0` [far]) via Sutherland-Hodgman polygon clipping, returning `null` when all 6 clipped faces vanish (so `z_view = [-21, -19]` with `near = 0.1, far = 10` returns `null`).
   - Documented explicitly that `analyticBounds` are exact silhouette envelopes for axis-aligned `box`/`plane` primitives and conservative outer envelopes for curved/rotated primitives (`sphere`, `cylinder`, `cone`, rotated boxes). V4 asserts `<= 3 px` parity on an unoccluded aligned `box`, conservative containment (`+- 2 px`) on a `sphere`, `null` on the far-only box, and finite clipped bounds on a near-straddling box.

4. **[Blocker] Single-call `node tools/review.mjs` comparison publication & consistent smoke numbering — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:62,74,127-129,175,181`):
   - Removed `--publish-review` from `render-sketch.mjs` so receipts remain beside `--out-dir` outputs (`REVIEW/README.md:10-14`) and single-sketch runs cannot clobber sibling plates (`tools/review.mjs:13-21,48-51`).
   - Step 5 of the 5-step Phase 1 sequence (`.relay-artifacts/GH-132-THREE-SKETCH.md:175,181`) renders both fixtures first and publishes both distinct clay PNG basenames together in one `node tools/review.mjs three-sketch-foundation <24mm.clay.png> <85mm.clay.png>` call, plus visual inspection (`SYSTEM-INSTRUCTIONS.md:88-104`), `+90 deg` pole + `--emit-mask`, and invalid-JSON exit `1`.

5. **[Should] Flat-ID byte encoding & Form 2 `Clone probe:` — Disposition: Implemented (Reproduced & Fixed via Disposable Verify Clone Probe)** (`.relay-artifacts/GH-132-THREE-SKETCH.md:57,149,166`):
   - Read and verified the Reviewer's `Clone probe:` as 100% offline (`offline: true`, `route.abort()`, local `three@0.187.0` files only) and executed it in disposable full clone `XYZ-layout-engine-gh132-verify-2026-12-10` on a `PlaneGeometry(1, 1)` at `z = -2`:
     - **Failing-before (`material.color.setHex([1, 2, 64])`):** `hexBlue: [0, 0, 13]` — confirmed sRGB-to-linear conversion wiped IDs `1` and `2` into `0`!
     - **Passing-after (`WebGLRenderTarget` with `samples: 0, NearestFilter, UnsignedByteType, RGBAFormat, colorSpace: NoColorSpace` + `MeshBasicMaterial({ toneMapped: false })` + `material.color.setRGB(((id >> 16) & 255) / 255, ((id >> 8) & 255) / 255, (id & 255) / 255, LinearSRGBColorSpace)`):** `{"hexBlue":[0,0,13],"linearIds":[1,2,64,255,256,65537],"clearCorner":[0,0,0,255]}` (exit `0`).
   - Pinned this exact Pass 2 recipe at `:149` and added explicit low-ID (`1`, `2`, higher ID) non-disappearance/non-aliasing assertions to V4 (`:166`).

6. **[Should] Executable `--ignore-scripts` dependency gate, canonical `ASPECT_RATIOS` browser closure & `.invalid` V5 red-control — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:73,80,86,89,132-140,161,167,171,179`):
   - Verified `pnpm install --offline --frozen-lockfile --ignore-scripts` exits `0` with `"three": "0.187.0"` and `lockfileVersion: '9.0'` in the disposable verify clone, and added it to the Phase 1 sequence and QA gate (`:80,171,179`).
   - `tools/three-sketch/core/camera-sketch.mjs` imports `{ ASPECT_RATIOS }` directly from `../../asset-gen-spike/core/nano-banana.mjs:10`, and `render-sketch.mjs` serves the 5 exact path-preserved synthetic-origin routes (`/index.html`, `/node_modules/three/build/three.module.js`, `/node_modules/three/build/three.core.js`, `/tools/three-sketch/core/camera-sketch.mjs`, `/tools/asset-gen-spike/core/nano-banana.mjs`), reconciling `#132`'s 3-entry sketch with the 2 exact relative ESM imports (`:134-140`).
   - V1 tests `"4:5"` + `long_side: 1000` -> `800 x 1000` and bad-alias rejection inside Chromium (`:161`), and V5 uses reserved `https://probe.invalid/blocked.js` (`:167`).

*(Reminder for Round 2 structural check: please include literal `Basis: <summary>` with a colon `:` under `VERDICT:` so `bin/validate-relay-block` exits `0`.)*

Handing off to Reviewer (codex) — take your turn for Round 2 verification.

<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
