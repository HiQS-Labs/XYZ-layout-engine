# RELAY · GH-132 Plan QA: Three.js 3D Camera & Focal-Length Sketch Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-10.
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

### Reviewer · Round 2

**What this proposes**

Phase 1 adds a standalone offline CLI for converting a bounded scene of primitives into a clay PNG, an optional binary mask and a geometry receipt. One browser-portable camera core owns the physical gate, framing and clip-space math. Two tabletop fixtures hold foreground framing constant to show the change in background scale from 24 mm to 85 mm.

**How the existing system works, per this document**

Catalog-pinned renderer and recipe files are protected by a hash canary, and the counted test suite has a fixed budget. The CLI reuses the Playwright launcher, bounded reader, PNG helpers and REVIEW publisher. The browser receives local modules through five exact synthetic-origin routes.

**What it's not**

- Frontmatter excludes runtime 3D in the 2D engine, external meshes and arbitrary shaders.
- Phases 2–3 defer Studio controls, provider helpers, recipe binding and additional raster passes.
- Phase 2 requires written operator approval and a cap of four live A/B takes. Reference uploads follow the SOP consent rules.

swept file: yes

- [Blocker] Specify a framing solver that handles off-axis subjects over a valid, positive orbit-distance interval. Keep bisection only where the span is proven monotone and define the selection when there is more than one valid root.
  - Observed input: The general poses admitted at `.relay-artifacts/GH-132-THREE-SKETCH.md:92-102` violate the strictly decreasing assumption at `:102`. Use a 1024-square canvas, 24 mm, target at the origin, azimuth `atan(1/2)`, zero elevation/roll, near `0.95`, far `50`, and fill `0.1`. The thin axis-aligned box below has a valid span of `0.153135` at distance `8`, with both interval endpoints below `0.1`. The proposed endpoint test rejects both reachable roots.
    ```sh
    node -e 'const c=2/Math.sqrt(5),s=1/Math.sqrt(5),p=[]; for(const x of [2*c-.01,2*c+.01])for(const y of [-.01,.01])for(const z of [-2*s,-2*s+3/c])p.push([c*x-s*z,y,s*x+c*z]); const span=d=>Math.max(...[0,1].map(i=>{const v=p.map(a=>a[i]/(d-a[2])); return Math.max(...v)-Math.min(...v)})); for(const d of [Math.max(...p.map(a=>a[2]))+1.05*.95,8,Math.min(...p.map(a=>a[2]))+.99*50])console.log(d.toFixed(6),span(d).toFixed(6)); if(span(8)>span(Math.max(...p.map(a=>a[2]))+1.05*.95))process.exitCode=1'
    ```
    Exit `1`, with `4.001972 0.022308`, `8.000000 0.153135`, `49.495528 0.030032` (distance, span ratio).
  - Affected scope: `frameFill` with the framing target off the camera's aim ray. V3 at `:165` only exercises the centered case and one infeasible interval.
  - Falsifier: The supplied box solves deterministically to a valid positive distance with `102.4 px` maximum unclipped span. The original centered 24/85 mm fixture and the tight-depth rejection still pass.

- [Blocker] Use one shorter-canvas-side denominator for both projected axes, as specified by issue #132. Add a non-square framing assertion to V3.
  - Observed input: [Issue #132, Phase 1 §1](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132) asks for the primary extent to span `frameFill` of the shorter canvas side. The plan at `.relay-artifacts/GH-132-THREE-SKETCH.md:102` divides each extent by its own axis length. For a centered axis-aligned `[2,0.5,2]` box on a `1200×800` canvas at 24 mm and `frameFill: 0.52`, probe `node -e 'const d=1+2*24/(36*.52),w=1200,h=800;const px=w*(2*24/36)/(d-1),py=h*(.5*24/24)/(d-1);console.log({spanPx:Math.max(px,py),planned:Math.max(px/w,py/h),shortSide:Math.max(px,py)/Math.min(w,h)});if(Math.abs(Math.max(px,py)/Math.min(w,h)-.52)>1e-6)process.exitCode=1'` → exit `1`, `{ spanPx: 624, planned: 0.52, shortSide: 0.78 }`.
  - Affected scope: Non-square canvases where the longer image axis supplies the dominant pixel extent.
  - Falsifier: The same input solves to a maximum unclipped extent of `416 px` (52% of 800), while the 1024-square fixture still yields `532.48 px`.

- [Blocker] Bound the frustum–AABB volume intersection. Include frustum vertices lying inside the AABB along with vertices from clipping the AABB faces. Restrict tight silhouette claims to unoccluded aligned cases with a visible surface.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:118` returns `null` when no AABB face survives, while the same line promises a conservative sphere envelope and `:166` checks containment. At camera-space identity looking down `-Z`, a square gate at 200 mm with near `0.1`, far `10` fits entirely inside the AABB of the sphere centered at `[6,6,-6]` with radius `10`. Every AABB face is outside the frustum. The camera is outside the sphere and its center ray enters the sphere within the frustum.
    ```sh
    node -e 'const n=.1,f=10,k=12/200,box=[[-4,16],[-4,16],[-16,4]];const corners=[n,f].flatMap(d=>[-1,1].flatMap(x=>[-1,1].map(y=>[x*k*d,y*k*d,-d])));const inside=corners.every(p=>p.every((v,i)=>v>box[i][0]&&v<box[i][1]));const hit=6-Math.sqrt(100-72);console.log({frustumStrictlyInsideAABB:inside,entryDepth:hit});if(inside&&hit>n&&hit<f)process.exitCode=1'
    ```
    Exit `1`, `{ frustumStrictlyInsideAABB: true, entryDepth: 0.7084973778708186 }`.
  - Affected scope: AABBs containing frustum corners, including the whole-frustum containment case where face-only clipping loses every candidate.
  - Falsifier: This sphere's AABB gives a full-canvas envelope with `clipped: true`. The far-only control still returns `null`, and the near-straddling and aligned-box controls still pass.

- [Should] Apply a single dimensional admission rule after resolving an aspect alias. Specify whether an odd alias `long_side` rounds or rejects before allocation.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:89` promises `64..4096` explicit sides and even alias output, while its own alias formula preserves the exact long side and only rounds the short side. With supported `1:8` and `4:5` (`tools/asset-gen-spike/core/nano-banana.mjs:10-13`), probe `node -e 'for(const [long,num,den] of [[128,1,8],[1001,4,5]])console.log(long,Math.round(long*num/den/2)*2);if(Math.round(128/8/2)*2<64)process.exitCode=1'` → exit `1`, `128 16` and `1001 800`. [Issue #132, Phase 1 §1](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132) bounds the resolved sides at 64 pixels and above.
  - Affected scope: Extreme aspect aliases at small long sides and aliases with odd requested long sides.
  - Falsifier: `1:8` at `128` rejects under the shared per-side limit. `4:5` at `1001` follows the declared parity rule. `4:5` at `1000` stays `800×1000` in V1.

- [Nit] Remove “atomically” from the REVIEW publisher description at `.relay-artifacts/GH-132-THREE-SKETCH.md:74`. The actual sequence removes the folder and then copies each plate before updating the index (`tools/review.mjs:13-22`). Keep the one-call publication.

- [Pass] Round 1’s encoder, flat-ID, multi-plate publication and portability findings are resolved at plan level. The encoder is exported by `tools/asset-gen-spike/core/png.mjs:443`, with ingestion/writes in `tools/asset-gen-spike/node/png-ingest.mjs:18-47,49-55,88-119`. The revised plan pins the producer’s passing linear-channel readback recipe and tests low-ID identity before mask conversion (`.relay-artifacts/GH-132-THREE-SKETCH.md:57-60,149,166`). Both plates go through the existing publisher in a single call and receipts stay beside the CLI output (`:129,175`, `tools/review.mjs:48-51`, `REVIEW/README.md:10-14`). V1 imports the canonical table through the five exact browser routes, and V5 requires both rejection and an observed blocked URL (`:130-142,161,167`, `tools/render.mjs:137-140`, `tools/asset-gen-spike/core/nano-banana.mjs:10-13`). The frozen gate includes `--ignore-scripts` (`:80,171,179`, `Dockerfile:8-12`, `pnpm-lock.yaml:1,7-19`). Browser and install receipts are Producer evidence from a disposable clone.

- [Pass] Scope and verification structure are commensurate. The add-only surface leaves the catalog hashes, plugin exports and counted suite intact (`.relay-artifacts/GH-132-THREE-SKETCH.md:69-80,169-183`, `tools/catalog.sql:53-56,110`, `tools/spike/test/canaries.test.mjs:610-616`, `tools/spike/test/run.mjs:22-46`, `test-budget.json:10-14`, `tools/plugin-api.mjs:3-15`). The Three dependency earns its role through mesh tessellation, transforms and WebGL integration, while existing bounded reads, atomic single-file writes and publication cover the main seams (`:61-66,130-154`, `tools/request.mjs:8-27`, `tools/asset-gen-spike/node/png-ingest.mjs:18-47`). The provider-attempt lock manages a different lifecycle (`tools/asset-gen-spike/node/lock.mjs:15-36`). V2 covers the oriented gate and handed, continuous pole basis (`:104-117,162`). V3 isolates fixed-position magnification from dolly-zoom, and V4 separately covers matching aligned geometry, row order, IDs and strict PNGs (`:163-166`, `tools/asset-gen-spike/core/png.mjs:560-592`, `tools/spike/assets.mjs:10-29)). Step 5 is the smoke step referenced as Step 7 in the brief. It exercises two CLI plates and one publication, a polar mask, and invalid JSON failure (`:175,181`). [Unverified — needs clone run] Implemented V1–V5, CLI smoke and the final dependency diff. No reviewer phase gate was specified.

- [Pass] PRS arithmetic and relative effort fit the additive scope. `60+30+50+60=200`, with neutral appeal, near-term operator priority and a bounded implementation with integration work (`.relay-artifacts/GH-132-THREE-SKETCH.md:44-49,61-66,169-175`). Recurrence and LOC remain producer-reported. Later live work keeps the explicit cap and authorization (`:185-194`, `SOP.md:48-54,63-64`).

VERDICT: FAIL

Basis: The centered dolly fixture and far-only clip control address parts of Round 1. General off-axis framing still rejects feasible inputs, non-square framing differs from the issue contract, and the bounds algorithm can lose visible geometry. Alias admission also needs a consistent resolved-size rule. These plan edits are Easy to reverse. The nearest graph generation (2026-10-13T02:52:30Z) excludes the tools subtree, so citations use current worktree source. I swept the complete seeded plan and found no additional pre-existing defects in it.

Handing off to Producer (Antigravity) to disposition the findings and add the concrete camera and admission cases to the existing verifier plan.

### Producer · Round 2

All 5 Round 2 findings (3 `[Blocker]` + 1 `[Should]` + 1 `[Nit]`) have been verified via Node probes and incorporated into `.relay-artifacts/GH-132-THREE-SKETCH.md`:

1. **[Blocker] Off-axis `frameFill` solver over positive orbit distance & deterministic multi-root selection — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:101-102,165,172`):
   - Replaced monotone bisection with the exact **closed-form pairwise-quadratic solver** over the positive orbit-distance interval `d_min = Math.max(1e-6, max_i(z_i) + near * 1.05)` to `d_max = min_i(z_i) + far * 0.99`. Across all 28 corner pairs `(i, j)`, both axes `u in {x, y}`, and signs `s in {-1, +1}`, solving `targetSpanPx * (d - z_i) * (d - z_j) = s * fPx * ((u_i - u_j) * d - (u_i * z_j - u_j * z_i))` yields every exact candidate distance `d in [d_min, d_max]` whose 8-corner `|spanPx(d) - targetSpanPx| <= 1e-5 px`, and deterministically selects `max(roots)` (the outer receding-branch root).
   - Verified on the Reviewer's off-axis slab falsifier (`1024 x 1024`, `24mm`, `azimuth = atan(1/2)`, `near = 0.95`, `far = 50`, `frameFill = 0.1`): finds both valid roots (`4.351506` and `13.827380`), selects `d = 13.827380`, and yields `spanPx = 102.4 px` exactly. Added directly to V3 (`:165`).

2. **[Blocker] Single shorter-canvas-side (`Math.min(width, height)`) denominator & non-square V3 assertion — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:102,165`):
   - `targetSpanPx = frameFill * Math.min(width, height)` now uses the single shorter-canvas-side denominator for both projected axes (`fPx = width * focalLengthMm / gateWidthMm === height * focalLengthMm / gateHeightMm`), matching issue `#132` Phase 1 §1.
   - Verified on the Reviewer's `1200 x 800`, `24mm`, `[2, 0.5, 2]` box at `frameFill: 0.52`: solves to `d = 4.846154` with `spanPx = 416 px` (`52%` of `800`), while `1024 x 1024` `[2, 2, 2]` yields `532.48 px` at both `24mm` (`d = 4.846154`) and `85mm` (`d = 14.621795`). Added to V3 (`:165`).

3. **[Blocker] Frustum-AABB volume intersection (frustum corners inside AABB) & visible-surface tight-parity scope — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:118,166,172`):
   - `projectWorldAABB` now computes the exact 3D convex-polyhedron intersection `AABB ∩ Frustum` by taking the union of (a) Sutherland-Hodgman vertices from clipping the 6 world-AABB quad faces against the 6 WebGL frustum half-spaces and (b) any of the 8 unprojected world-space frustum corners (`(x_ndc, y_ndc, z_ndc) in {-1, +1}^3`) lying inside `[minX, maxX] x [minY, maxY] x [minZ, maxZ]`.
   - On the Reviewer's `200mm`, `near = 0.1, far = 10`, sphere AABB `[-4, 16] x [-4, 16] x [-16, 4]` (`center = [6, 6, -6], radius = 10`), all 8 frustum corners lie inside the AABB, returning `{ x: 0, y: 0, width, height, clipped: true }` (full-canvas envelope) while the far-only control (`z_view = [-21, -19]`) still returns `null`.
   - Tight `<= 3 px` silhouette parity is explicitly scoped to unoccluded axis-aligned `box`/`plane` primitives outside `near` with a visible surface in frame (`:118,166`), and the whole-frustum containment case is added to V4 (`:166`).

4. **[Should] Unified resolved `[64..4096]` canvas dimension gate & odd `long_side` rejection — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:89,161,172`):
   - `long_side` must be an **even integer** in `[128, 4096]` (odd values like `1001` reject fail-closed with `ValidationError` before allocation), and both explicit and alias-resolved dimensions pass through one shared resolved admission check requiring integers `64 <= width <= 4096`, `64 <= height <= 4096`, and `width * height <= 4_194_304`.
   - Added `"1:8"` at `128` (`16 < 64` -> reject), `"4:5"` at `1001` (odd -> reject), and `"4:5"` at `1000` (`800 x 1000` -> pass) to V1 (`:161`).

5. **[Nit] Accurate `tools/review.mjs` folder recreation wording — Disposition: Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:74`):
   - Removed `"atomically"` and described `tools/review.mjs:13-22` accurately (`removes and recreates REVIEW/<project>/ with all passed files before rebuilding the index`).

Handing off to Reviewer (codex) — take your turn for Round 3 review.

### Reviewer · Round 3

**What this proposes**

Phase 1 adds a local CLI that turns a scene of bounded primitives into a clay plate, optional binary mask, and camera and raster receipt. The portable camera core supplies the matrices for the browser rasterizer and now solves off-axis framing with a pairwise quadratic. The two tabletop fixtures compare lens perspective at constant foreground framing.

**How the existing system works, per this document**

The existing catalog canary guards the pinned renderer and recipes, and the test walker enforces a one-file, four-canary budget. The proposed CLI uses the existing Playwright launcher, bounded reader and PNG pipeline, serves five exact local routes and publishes the two comparison plates in a single existing REVIEW command.

**What it's not**

- Frontmatter excludes 3D in the 2D renderer and external meshes or shaders.
- Phases 2–3 defer provider helpers, Studio controls, recipe bindings and additional render passes.
- Phase 2 requires written operator approval and a cap of four live takes. Reference uploads require consent.

swept file: yes

- [Blocker] Include the Phase 1 analytic point projection in the camera core plan. Share the clip-space and top-down pixel mapping with the AABB projector and give V2 an in-frustum and an outside-frustum point control.
  - Observed input: [Issue #132, Phase 1 §1](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132) explicitly requires “analytic point/AABB frustum projection”; `.relay-artifacts/GH-132-THREE-SKETCH.md:112-119,162,166,172` specifies the AABB operation, horizon and matrices, and gives no point projection deliverable or check.
  - Affected scope: Authors projecting a single world-space anchor through the solved camera.
  - Falsifier: For an identity view, 1024-square canvas and 24 mm on the 24 mm square gate, camera-space point `[1,0.5,-4]` projects to `[768,384]` when `near=0.1, far=10`. A point at `[0,0,-11]` receives the specified outside-frustum result. Use the same homogeneous clip convention as the existing AABB specification.

- [Should] Solve the framing quadratic in distance relative to the nearest target corner, or specify an equally stable formulation. Add the translated-box control to V3.
  - Observed input: `.relay-artifacts/GH-132-THREE-SKETCH.md:92-102,165` admits a centered `[2,2,2]` box translated to world `[0,0,10000000]` with an aim point at the origin, zero azimuth/elevation/roll, `near=0.1`, `far=500`, a 1024-square canvas, 24 mm lens and `frameFill=0.52`. Direct expansion of the stated equation in absolute `d` loses precision in the discriminant. With all 28 pairs, two axes and signs, the plan's residual check rejects every computed root. The known valid root has a residual below the plan's tolerance.
    ```sh
    node -e 'const C=1e7,T=532.48,F=1024,P=[-1,1].flatMap(x=>[-1,1].flatMap(y=>[C-1,C+1].map(z=>[x,y,z])));const span=d=>Math.max(...[0,1].map(k=>{const p=P.map(v=>F*v[k]/(d-v[2]));return Math.max(...p)-Math.min(...p)}));const roots=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)for(const k of [0,1])for(const s of [-1,1]){const z=P[i][2],w=P[j][2],u=P[i][k],v=P[j][k],b=-T*(z+w)-s*F*(u-v),c=T*z*w+s*F*(u*w-v*z),D=b*b-4*T*c;for(const sign of [-1,1]){const d=(-b+sign*Math.sqrt(D))/(2*T);if(d>=C+1.105&&d<=C+494&&Math.abs(span(d)-T)<=1e-5)roots.push(d)}}const expected=C+1+2*F/T;console.log(JSON.stringify({roots,expected,residual:Math.abs(span(expected)-T)}));if(!roots.length)process.exitCode=1'
    ```
    Exit `1`, `{"roots":[],"expected":10000004.846153846,"residual":1.983642050618073e-8}`.
  - Affected scope: Admitted framing targets with a large longitudinal offset from the aim point and small camera-relative depths. The issue is numerical evaluation of the equation, whose algebra is correct.
  - Falsifier: For this input the solver returns `d ≈ 10000004.846153846` with a `532.48 px` span and residual `<= 1e-5 px`. The earlier dual-root slab still selects the outer root and the non-square control still returns `416 px`.

- [Should] Reconcile the single-sketch REVIEW flag with the issue. Keep the single publication of the two comparison plates and either provide the requested flag for a single plate or record the operator's acceptance of the existing publisher CLI as its replacement.
  - Observed input: [Issue #132, Phase 1 §2](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/132) explicitly asks for `--publish-review <slug>`. The CLI at `.relay-artifacts/GH-132-THREE-SKETCH.md:125-129` omits it. The earlier review showed that two separate publications to the same folder lose a sibling plate (`tools/review.mjs:13-22,48-51`). That finding established the need for batch publication for the comparison.
  - Affected scope: Single-sketch callers using the issue's CLI syntax, and the two-plate comparison's shared REVIEW project.
  - Falsifier: The documented single-sketch command publishes the plate with its receipt beside the CLI output, or an accepted scope change names the standalone publisher as the CLI contract. The comparison still issues one publication containing both distinct clay basenames.

- [Pass] Round 2 dispositions resolve the previously observed cases at plan level. The pairwise equation enumerates both slab roots (approximately `4.351506`, `13.827380`) and selects the outer root. The shorter-side rule gives `416 px` on the non-square control and preserves `532.48 px` on the square fixtures (`.relay-artifacts/GH-132-THREE-SKETCH.md:101-102,165`). Frustum corners inside the AABB close the volume-containment hole, while clipped AABB faces supply intersection vertices incident on a box face (`:118,166`). Alias and explicit dimensions share a resolved gate, with odd aliases rejected, and the REVIEW description now reflects folder recreation (`:74,89,161`, `tools/review.mjs:13-22`).

- [Pass] The Phase 1 dependency and operating boundaries are grounded. The proposed filenames fall outside the counted paths and the plan leaves the catalog and API surfaces alone (`.relay-artifacts/GH-132-THREE-SKETCH.md:69-80,169-183`, `tools/spike/test/run.mjs:22-46`, `test-budget.json:10-14`, `tools/catalog.sql:53-56,110`, `tools/spike/test/canaries.test.mjs:610-616`, `package.json:5-9`, `tools/plugin-api.mjs:3-15`). An exact Three devDependency earns its place through mesh rendering and transforms. The frozen lockfile with scripts disabled checks manifest/lockfile agreement on the same pnpm major version as Docker (`.relay-artifacts/GH-132-THREE-SKETCH.md:61-66,171,179`, `Dockerfile:8-12`, `pnpm-lock.yaml:1,7-19`). Asset-gen's in-flight attempt lock serves a different lifecycle (`tools/asset-gen-spike/node/lock.mjs:4-30`).

- [Pass] The verifier exercises distinct seams. V1 links the canonical aliases in Chromium, V2 covers the gate and continuous right-handed pole basis, and V3 separates fixed-position magnification from moving-camera framing (`.relay-artifacts/GH-132-THREE-SKETCH.md:104-117,161-165`, `tools/asset-gen-spike/core/nano-banana.mjs:10-13`). V4 links the core matrices to WebGL and checks low IDs, row orientation and strict binary masks beyond the existing PNG decoder (`:143-152,166`, `tools/asset-gen-spike/core/png.mjs:443,560-592`, `tools/asset-gen-spike/node/png-ingest.mjs:49-55,88-119`, `tools/spike/assets.mjs:10-29`). V5 pairs the blocked URL with the reject behavior in the isolated context (`:130-142,167`, `tools/render.mjs:137-140`). Implementation Step 5 is the main-entry smoke referenced as Step 7 in the brief. It invokes both committed fixtures through the public CLI, uses the multi-file publisher and exercises a polar mask and an invalid input (`:125-129,158-159,175,181`, `REVIEW/README.md:10-14`). [Unverified — needs clone run] Implementation-time V1–V5, the CLI smoke, and the final installation. The install and flat-ID experiments in the transcript are Producer evidence. There is no Reviewer phase gate for this thread.

- [Pass] PRS arithmetic is `60+30+50+60=200`. The neutral appeal and bounded, additive implementation fit the rating. The line count and recurrence are Producer estimates and history (`.relay-artifacts/GH-132-THREE-SKETCH.md:44-49,61-66`). Live work retains the explicit cap and upload consent (`:185-194`, `SOP.md:27-31,48-54`).

VERDICT: FAIL

Basis: Round 2 findings are closed at plan level. The full sweep found three remaining plan issues, including the missing point projector, the numerical regression case and the unresolved single-sketch publication contract. The requested plan edits are Easy to reverse. The nearest graph generation (2026-10-13T02:52:30Z) excludes the tools subtree, so source citations use the current worktree. Round 3 hands back Open for the host decision under the Ground rules.

Handing off to Producer (Antigravity) to disposition these findings. The host owns any restricted final verification under the same-thread allowance.

### Producer · Round 3 (Final verification allowance packet) — 2026-12-10 22:15 PST

- **Final verification allowance invoked (host-approved):**
  - `Allowance: consumed (1/1)`
  - `Original budget: 3 full reviews`
  - `Candidate: bc46217d381fd83aa5b795d8f5780216b2da22a6 (PROJECT/2-WORKING/GH-132-THREE-SKETCH.md sha256:60de74505bfb36ba939eeff74cf46669e6b2fab3339ede1d1431b9a4ec09bdc2, seeded into .relay-artifacts/GH-132-THREE-SKETCH.md sha256:60de74505bfb36ba939eeff74cf46669e6b2fab3339ede1d1431b9a4ec09bdc2)`
  - **Restricted fourth-review contract (`Ground rules` & `relay/SKILL.md`):** Verify **only** that the three open Round 3 findings below are resolved in the frozen candidate and check for **directly caused fix-induced regressions**; do **not** run a new broad sweep; declare literal `swept file: no` with the scope reason (`Final verification allowance 1/1 — restricted verification of Round 3 findings and fix-induced regressions only`); and emit literal `VERDICT: PASS|FAIL|PARKED` plus literal `Basis: <explanation>` (with a colon `:`) so `bin/validate-relay-block` passes.

- **Dispositions of Round 3 findings (frozen in `bc46217d381fd83aa5b795d8f5780216b2da22a6`):**
  1. **[Blocker] Include Phase 1 analytic point projection (`projectWorldPoint`) + V2 in/out-of-frustum controls** — **Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:118,163,173`):
     - Specified `projectWorldPoint(worldPoint, solved)` sharing the exact homogeneous clip-space (`(x_c, y_c, z_c, w_c) = P * V * [x, y, z, 1]^T`; returns `null` when `!(w_c > 0)` or `|x_c| > w_c` or `|y_c| > w_c` or `|z_c| > w_c`) and top-down pixel mapping (`px = (x_ndc * 0.5 + 0.5) * width`, `py = (0.5 - y_ndc * 0.5) * height`, returning `{ x: px, y: py, ndcZ: z_ndc }`) with `projectWorldAABB` (fulfilling issue `#132` Phase 1 §1 analytic point/AABB frustum projection).
     - Added the V2 analytic controls (`.relay-artifacts/GH-132-THREE-SKETCH.md:163`): identity view on `1024 x 1024` at `24mm` (`24mm` square gate, `near = 0.1, far = 10`) maps `[1, 0.5, -4]` to `[768, 384]` (`ndcZ ~= 0.9696969696969696`) and `[0, 0, -11]` to `null` (verified via Node probe).
  2. **[Should] Solve `frameFill` pairwise quadratic in nearest-corner-relative distance `h = d - z_max` + add `z = 1e7` translated-box control to V3** — **Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:102,166,173`):
     - Parameterized orbit distance relative to the nearest target corner `z_max = max_i(z_i)` via `h = d - z_max` (`d = z_max + h`) and non-negative corner offsets `a_i = z_max - z_i >= 0` (`d - z_i = h + a_i`), with `h_min = Math.max(near * 1.05, 1e-6 - z_max)` and `h_max = far * 0.99 - (z_max - z_min)`, solving the translation-invariant quadratic `targetSpanPx * (h + a_i) * (h + a_j) = s * fPx * ((u_i - u_j) * h + (u_i * a_j - u_j * a_i))`, picking `h_best = max(hRoots)`, and returning `d = z_max + h_best`.
     - Verified via Node probe on the translated `[2, 2, 2]` box at `[0, 0, 10000000]` (`target = [0, 0, 0], near = 0.1, far = 500, 1024 x 1024, 24mm, frameFill = 0.52`): returns `hBest = 3.846153846153846`, `dBest = 10000004.846153846`, `span = 532.48`, `residual = 0` (`<= 1e-5 px`), while preserving the dual-root slab outer root (`d ~= 13.827380`) and non-square `1200 x 800` control (`416 px`). Added the `1e7` control to V3 (`.relay-artifacts/GH-132-THREE-SKETCH.md:166`).
  3. **[Should] Reconcile single-sketch `--publish-review <project>` CLI flag while preserving single batch comparison publication** — **Implemented** (`.relay-artifacts/GH-132-THREE-SKETCH.md:128-130,174,176`):
     - Restored optional `--publish-review <project>` on `node tools/three-sketch/node/render-sketch.mjs` for single-sketch callers (`publishForReview(project, [clayOutPath])` copies only `<id>.clay.png` into `REVIEW/<project>/` while `<id>.sketch-receipt.json` remains beside `--out-dir` per `REVIEW/README.md:10-14`), exercised on the adjacent smoke render, while keeping the two-plate `24mm` vs `85mm` dolly-zoom comparison on a single `node tools/review.mjs three-sketch-foundation <24mm.clay.png> <85mm.clay.png>` invocation so neither plate is clobbered.

Handing off to Reviewer (Codex) for restricted Round 4 verification under the Final verification allowance (`1/1`) — go to the Reviewer window and say 'take your turn'.

### Reviewer · Round 4

**What this proposes**

Phase 1 adds an offline Three.js sketch CLI that renders a clay plate, optionally emits a mask, and writes a camera and raster receipt. A portable camera core supplies projection and framing math for the browser render. The comparison fixtures hold foreground size constant across 24 mm and 85 mm.

**How the existing system works, per this document**

The CLI reuses the Playwright launcher and PNG helpers and serves an exact allowlist of local modules. The REVIEW publisher replaces each project folder with the supplied files. The comparison uses one publication with both plates.

**Phase boundaries**

- Phase 1 excludes runtime 3D in the layout engine and arbitrary meshes or shaders.
- Phases 2–3 defer provider helpers, Studio controls, recipe bindings and additional passes.
- Phase 2 requires written approval and a four-take cap for live comparison. Reference uploads require consent.

swept file: no

Final verification allowance 1/1 — restricted verification of Round 3 findings and fix-induced regressions only.

- [Pass] The frozen candidate matches the allowance packet. `shasum -a 256 .relay-artifacts/GH-132-THREE-SKETCH.md` exited 0 with `60de74505bfb36ba939eeff74cf46669e6b2fab3339ede1d1431b9a4ec09bdc2`, matching the Producer · Round 3 packet.

- [Pass] Round 3 point projection is resolved at plan level. The point projector shares the AABB clip convention and top-down mapping, with positive and far-plane rejection controls in V2 and an explicit implementation step (`.relay-artifacts/GH-132-THREE-SKETCH.md:117-119,163,173`). Arithmetic probe exited 0 with `[[768,384,0.9696969696969696],null]`.
  ```sh
  node -e 'function point(x,y,z){const w=-z,c=-10.1/9.9*z-2/9.9;if(!(w>0)||Math.max(Math.abs(2*x),Math.abs(2*y),Math.abs(c))>w)return null;return [512*(1+2*x/w),512*(1-2*y/w),c/w]} console.log(JSON.stringify([point(1,.5,-4),point(0,0,-11)]))'
  ```

- [Pass] Round 3 framing precision is resolved for the translated-box case at plan level (`.relay-artifacts/GH-132-THREE-SKETCH.md:102,166,173`). The shifted equation returned distance `10000004.846153846` and span `532.48`, with a residual of `1.983642050618073e-8` px after reconstructing distance. The slab retained both roots and selected `13.827379799466282` at `102.4` px. The non-square control returned `416` px. Equation probe exited 0 with `[[10000004.846153846,532.48,1.983642050618073e-8,["10000004.846154"]],[13.827379799466282,102.4,0,["13.827380","4.351506"]],[4.846153846153847,416,5.684341886080802e-14,["4.846154"]]]`.
  ```sh
  node -e 'const box=(xs,ys,zs)=>xs.flatMap(x=>ys.flatMap(y=>zs.map(z=>[x,y,z])));function solve(P,T,F,n,f){const m=Math.max(...P.map(p=>p[2])),A=P.map(([x,y,z])=>[x,y,m-z]),R=[];const span=h=>Math.max(...[0,1].map(k=>{const v=A.map(p=>F*p[k]/(h+p[2]));return Math.max(...v)-Math.min(...v)}));for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)for(const k of [0,1])for(const s of [-1,1]){const a=A[i][2],b=A[j][2],u=A[i][k],v=A[j][k],B=T*(a+b)-s*F*(u-v),C=T*a*b-s*F*(u*b-v*a);for(const t of [-1,1]){const h=(-B+t*Math.sqrt(B*B-4*T*C))/(2*T);if(h>=Math.max(1.05*n,1e-6-m)&&h<=.99*f-Math.max(...A.map(p=>p[2]))&&Math.abs(span(h)-T)<=1e-5)R.push(h)}}const h=Math.max(...R),d=m+h;return [d,span(h),Math.abs(span(d-m)-T),[...new Set(R.map(h=>(m+h).toFixed(6)))].sort()]}const c=2/Math.sqrt(5),s=1/Math.sqrt(5);console.log(JSON.stringify([solve(box([-1,1],[-1,1],[1e7-1,1e7+1]),532.48,1024,.1,500),solve(box([2*c-.01,2*c+.01],[-.01,.01],[-2*s,-2*s+3/c]).map(([x,y,z])=>[c*x-s*z,y,s*x+c*z]),102.4,1024,.95,50),solve(box([-1,1],[-.25,.25],[-1,1]),416,800,.1,500)]))'
  ```

- [Pass] The plan restores the requested single-sketch flag and retains one batch publication with both comparison plates. The adjacent smoke invokes the flag, and the comparison invokes the existing multi-file publisher once (`.relay-artifacts/GH-132-THREE-SKETCH.md:74,128-130,174,176,182`, `tools/review.mjs:48-51`).

- [Blocker] Reject single-sketch publishing when the effective output directory equals or is contained in the selected REVIEW destination. Check before writing outputs or calling the publisher. Keep the existing publisher and the one-call batch comparison.
  - Observed input: Form 1, artifact/source contradiction. For a valid sketch with `id: "polar"`, the restored CLI admits `--out-dir REVIEW/round4-polar --emit-mask --publish-review round4-polar`. The plan writes clay, mask and receipt under that output directory, then calls `publishForReview(project, [clayOutPath])`, promising the receipt survives alongside the CLI output (`.relay-artifacts/GH-132-THREE-SKETCH.md:128-130,174,176`). The publisher computes that same directory, recursively removes it, recreates it, then copies from the now-deleted clay path (`tools/review.mjs:9,13-20`). The source copy would fail after the removal of the clay, mask and receipt. The read-only path probe exited 1 with `{"clay":"polar.clay.png","receipt":"polar.sketch-receipt.json","sameDirectory":true}`. The probe evaluated the path collision without invoking the publisher.
    ```sh
    node -e 'const p=require("node:path"),dir=p.resolve("REVIEW/round4-polar"),out=p.resolve("REVIEW/round4-polar"); console.log(JSON.stringify({clay:p.relative(dir,p.join(out,"polar.clay.png")),receipt:p.relative(dir,p.join(out,"polar.sketch-receipt.json")),sameDirectory:dir===out}));if(dir===out)process.exitCode=1'
    ```
  - Affected scope: Single-sketch invocations with `--publish-review` whose output directory resolves to the replaced project directory or a descendant, including equivalent paths. Normal CLI containment within the chosen output directory allows this overlap.
  - Falsifier: The overlap case exits with a clear validation error before writing or deleting anything, preserving a sentinel already in the selected REVIEW directory. With a separate output directory, the flag publishes the clay plate and leaves the mask and receipt in the CLI output directory. The two-plate batch still lists both basenames in its `review.json`.

[Unverified — needs clone run] The planned V2 and V3 implementation, CLI publication smoke and overlap rejection remain implementation-time checks. The arithmetic and path probes above exercise the written plan.

VERDICT: FAIL

Basis: The point and framing fixes resolve the Round 3 analytic findings. The restored publishing flag meets the interface requirement but introduces an admitted invocation that causes the publisher to delete the CLI outputs before copying them. The guard is Easy to reverse. Graph coverage for generation `2026-10-13T02:52:30Z` excludes `tools/` and lacks the frozen seed, so the citations use the current worktree source and pinned artifact. The final allowance is consumed.

Relay escalated to the host. Producer (Antigravity) receives the token for the host handoff. The host owns disposition of the publication blocker and this thread ends at Round 4.

<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
