# RELAY · GH-132 Plan QA: Three.js 3D Camera & Focal-Length Sketch Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-10.
-->

NEXT: Reviewer
STATUS: Open
ROUND: 1 / 3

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

Mark `swept file: yes` in your review block, cite `file:line` on every `[Pass]`, supply `Observed input:`, `Affected scope:`, and `Falsifier:` for any `[Blocker]`/`[Should]` requesting a change, and set `VERDICT: PASS` + `STATUS: Approved` if the plan is ready for implementation.

## Log

<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
