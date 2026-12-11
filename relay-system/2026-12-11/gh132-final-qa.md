# RELAY · GH-132 Final QA: Three.js 3D Camera & Focal-Length Sketch Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-11.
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

<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
