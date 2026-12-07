# RELAY · GH115 final review
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-06.
-->

NEXT: Producer
STATUS: Approved
ROUND: 3 / 3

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
6. **Manual relay: commit only the relay file** (`relay(gh115-final-review): <role> r<N>`); no push.
   **Driven turn (relay-drive, marathon): do not run git — the harness commits the turn.** **Stop** and report one line.
7. **Hand off explicitly — EVERY turn, not just the first** (GH-268). End your turn by naming who acts
   next and what they should do: *"handing off to <other role> — go to the <other> window and say
   'take your turn'"*, or *"relay closed (Approved), no further turn needed"*. (The window wording is
   for a manual relay; in a driven turn, name the next role.) The beta report singled
   this out: the Reviewer turn never told the user to return to the Producer window, so a relay that
   was merely waiting looked stalled. A turn that ends without this line is not finished.

## Setup
- Artifact under review: **gh115-final-packet.md** (embedded below — read it here).
- Reviewer: codex   ·   Producer: author
- Started: 2026-12-06

### Artifact — gh115-final-packet.md
````
# GH-115 final QA packet (docs-only change)

Review this committed diff against the issue's requirements. Grade against the stated requirements,
commensurate complexity and the repo's own rules (`AGENTS.md`: surgical edits, no speculative
machinery; public repo, client-neutral). This is Markdown only: do not ask for tests, code or new
machinery. Review the whole of each touched file, not just the diff, and declare `swept file: yes|no`.

## Questions
1. Is each issue requirement satisfied: the two SYSTEM-INSTRUCTIONS rules, the SOP step 7 extension,
   the SOP stop-and-touchup rule with `derivedFrom`/`postProcess`, and the five skill trap rows?
2. Does each rule live in exactly one canonical home, with the others linking rather than restating?
3. Acceptance guardrails: no fixed reference-count cap; essential exclusions preserved; trap 4 upload
   consent preserved and cited; model names and run counts present; no private client/brand names.
4. Do the persisted rating (45/25/50/90, appeal neutral 50) and the capture doc match the evidence?
5. Does anything contradict existing text in the three files (e.g. skill step 2 vs trap 7, step numbering)?

## Issue #115 requirements (verbatim body, abbreviated headings kept)
## Problem

Recent reference-led Higgsfield CLI production runs (`nano_banana_2` and `gpt_image_2_5`) surfaced four repeatable failure modes that burn unnecessary credits on retries:

1. **Defect-removal phrasing ("pink-elephant" effect):** Asking a model to *"remove leftover diagonal artifacts / paste seams"* or describing forbidden orientations (*"NOT vertical, NOT horizontal"*) injects those tokens into attention and can trigger hallucinated extra seams or split lines.
2. **Text-only exact geometry:** Describing exact diagonal cuts, split boundaries, or panel layouts in prose alone frequently drifts across protected areas (e.g., slicing through focal marks), whereas clean visual layout guides lock geometry reliably on Take 1 — *provided* the guide itself has no rough paste seams (which models also copy faithfully).
3. **Conflicting subject angles in references:** Passing two references showing conflicting camera angles of the same subject causes spliced geometry or angle reversion, and over-describing out-of-frame parts from a prior view pulls the camera back to that view.
4. **Burning retries on ~95% winners & skipping transparent-reference preflight:** Retrying a take that nails lighting, angle, and composition just to fix an isolated 5% geometric defect (emblem cutout, grid bleed, small seam) frequently causes regressions elsewhere; meanwhile, passing uninspected transparent artwork directly into Shot 1 misses invisible white linework, transparent cutouts, or stray dark specks.

These lessons apply broadly across image-generation workflows (diagrams, product photography, cutouts, multi-panel layouts, and external modules), not just one recipe — so their generic, project-neutral forms belong in the public engine docs (each rule in **one** canonical home, zero duplication).

## Recommended Placement Map (Single Source of Truth)

### 1. `SYSTEM-INSTRUCTIONS.md` (`## Rules`)
Add two concise prompting rules (kept neutral, with no model-specific bloat):
- **Describe the target result positively.** Keep prompts concise and declarative; describe what should appear rather than defects or leftover artifacts to remove. Retain hard exclusions that are genuinely required (e.g., *"no backdrop, no text"* for transparent cutouts, or banned brand colors).
- **Use a clean visual guide for exact geometry.** When exact split lines, grids, or compositional boundaries matter, pass a clean, seam-free visual layout guide (inspected at target resolution) instead of relying on prose geometry alone.

### 2. `SOP.md`
- **`## Procedure (CLI)` (next to step 7):** Extend the dark/light visual inspection rule to *input* transparent reference artwork as well — before the first paid shot using a transparent local logo/mark (with operator upload approval), inspect it on **both dark and light backgrounds** to catch hidden white linework, transparent cutouts, or stray dark specks; preserve the transparent master untouched and pass a derived background-backed reference when the target surface calls for it.
- **`## Rules that always apply`:** Add a **stop-and-touchup spend rule** — when a take satisfies overall lighting, camera angle, and composition (~95%) and fails only on an isolated, verifiable geometric/emblem/seam defect, stop spending credits and finish deterministically at `0` credits instead of retrying *"keep 95% identical, fix 5%"*. Record the deterministic step in `provenance.json` (`derivedFrom` + `postProcess`) so provenance stays accurate.

### 3. `skills/higgsfield-cli/SKILL.md` (`## Known traps`)
Add concise rows to the `## Known traps` table (linking to `SYSTEM-INSTRUCTIONS.md` / `SOP.md` rather than duplicating prose, and preserving Trap #4's explicit operator-consent rule before any `--image` upload):

| Trap | Working pattern | Evidence |
|---|---|---|
| Negative defect-removal wording (*"remove leftover seams"*) can hallucinate extra seams or cuts; verbose prompts increase drift. | Use concise, positive declarative phrasing (see `SYSTEM-INSTRUCTIONS.md`); keep only essential hard exclusions. | Observed across `nano_banana_2` runs (10+ takes); revisit as models change. |
| Passing conflicting camera angles of the same subject (or describing out-of-frame parts from a prior angle) splices geometry or reverts the camera. | Give every attached reference a distinct, non-conflicting role (multi-ref is fine when roles are distinct); describe only the target view. | Observed across `nano_banana_2` multi-angle runs (3+ takes). |
| Rough visual guides are copied faithfully — hard patch edges or seams get baked into the render. | Inspect any visual layout guide at full resolution before spending credits; verify it is seam-free. | Observed across `nano_banana_2` and `gpt_image_2_5` guided cutaway runs (4+ projects). |
| Retrying a ~95% winner to fix a localized 5% geometric/emblem/seam flaw often regresses the rest of the frame. | Stop paid retries and apply a deterministic 0-credit touch-up; record `derivedFrom` and `postProcess` in `provenance.json` (see `SOP.md`). | Observed across `nano_banana_2` runs (2+ multi-take saves). |
| Uninspected transparent reference art can hide white linework, open cutouts, or stray dark specks. | Inspect transparent references on both dark and light backgrounds before first use (with operator upload OK per Trap #4); preserve the original transparent master. | Observed across `nano_banana_2` logo-reference runs (3/3 Shot 1 wins on Take 1 after preflight). |

## Guardrails Against Over-Rigidity (Acceptance Criteria)

- [ ] **No fixed reference count cap:** Frame reference hygiene as *"distinct roles, no conflicting camera angles of the same subject"* rather than a hard 2-reference limit (multi-item product shoots and multi-angle sheets legitimately use >2 refs).
- [ ] **Preserve essential exclusions:** Clarify that *"prefer positive prompts"* drops defect-removal phrasing, not required exclusions like transparent-background constraints (`no backdrop, no shadow, no text`).
- [ ] **Preserve Trap #4 upload consent:** Any guidance referencing `--image` / prepared reference files explicitly preserves the rule that local files are uploaded to Higgsfield (even on `cost`) and require operator approval.
- [ ] **Include observed evidence scope:** Note model names and approximate run counts (matching `SOP.md` `## Known limits`) so future maintainers know what was measured and when to revisit.
- [ ] **Zero duplication & strictly client-neutral:** Each rule lives in one canonical file with cross-links; no private client names, brand recipes, or proprietary assets appear in the public repo.

## Capture doc and plan
---
gh_issue: 115
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/115
title: Higgsfield prompting, reference-hygiene and stop-and-touchup guardrails
status: Proposed (1-INBOX — not yet active)
created: 2026-12-06
doc_type: feedback
---

# GH-115 · Higgsfield guardrails (capture and plan)

The live issue owns the full contract and evidence. This doc is the in-repo capture plus the
canonical plan for a docs-only change; it carries no runtime code.

## Problem

Reference-led Higgsfield CLI runs (`nano_banana_2`, `gpt_image_2_5`) repeatedly burned credits on
retries for four avoidable reasons: defect-removal prompt wording, prose-only exact geometry,
conflicting-angle references, and retrying near-winners or skipping a transparent-reference preflight.

## Outcome sought

An agent reading the public docs avoids those four retries. Each rule has one canonical home; the
other docs link to it.

## Plan (one canonical home per rule)

| Rule | Canonical home | Linked from |
|---|---|---|
| Describe the target positively; keep hard exclusions | `SYSTEM-INSTRUCTIONS.md` AS-15 | skill trap 6 |
| Clean, seam-free visual guide for exact geometry | `SYSTEM-INSTRUCTIONS.md` AS-16 | skill trap 8 |
| Inspect transparent input references on dark and light before first paid use | `SOP.md` step 7 | skill trap 10 |
| Stop-and-touchup spend rule, `derivedFrom` + `postProcess` provenance | `SOP.md` "Rules that always apply" | skill trap 9 |
| Evidence scope (models, revisit trigger) | `SOP.md` "Known limits" | skill trap evidence column (per-rule run counts) |
| Distinct, non-conflicting roles per reference | `skills/higgsfield-cli/SKILL.md` trap 7 (no cap on count) | — |

Also: one `CHANGELOG.md` entry.

## Non-goals

No code, tests, CI or catalog change. No fixed reference-count cap. No change to trap 4's
operator-consent rule for `--image` uploads. No client names, brand recipes or private assets.
Published recipes stay pinned; the new AS rules apply from the next version.

## Risks and rollback

Reversibility: Easy (three Markdown files; revert the commit). Risk: a rule read too broadly. Containment:
AS-15 keeps required exclusions, the skill rows carry run counts and the "revisit as models change" trigger.

## Acceptance

- [ ] AS-15 and AS-16 exist once, in `SYSTEM-INSTRUCTIONS.md`.
- [ ] `SOP.md` step 7, the new always-apply rule and the Known-limits evidence bullet exist once.
- [ ] Five new skill trap rows link to those homes without restating the rules.
- [ ] Trap 4's upload-consent rule is intact and cited wherever references are mentioned.
- [ ] No private client or brand names; `pdda.sh run` passes.

## Verification

Existing rail only: `utils/pdda/pdda.sh run`, plus a manual grep that each rule's key phrase appears
in exactly one canonical file. Receipt under `TESTS-RESULTS/2026-12-06+GH-115/`.

## Lessons Learned

NO_ENTRY at capture.

## Smoke receipt
# GH-115 smoke (docs-only, manual; no suite added)

Date: 2026-12-06. Base: 61c2dfa.

Main path (consumer entry: an agent reading `SYSTEM-INSTRUCTIONS.md` -> `SOP.md` -> `skills/higgsfield-cli/SKILL.md`):
- `rg -c` shows AS-15, AS-16 and the stop-and-touchup rule each appear once, in their canonical file only.
- `derivedFrom` appears in `SOP.md` (definition) and the skill's trap 9 (link); skill rows 6-10 link to AS-15/AS-16/SOP rather than restating them.
- Trap 4's upload-consent text is unchanged and cited from AS-16, SOP step 7 and trap 10.

Adjacent path (existing rail): `utils/pdda/pdda.sh run` -> no errors; no warning names a touched file; `hardcoded-paths` clean.
`releases roadmap pickup` row for GH-115 read back (rated 45/25/50/90); `releases check` clean.

Neutrality: no client, brand or private-asset names in the touched files (the single `manga` hit is a pre-existing CHANGELOG line).
Verdict: pass.

## Diff (base 61c2dfa..HEAD, excluding releases.db/sql)
```diff
diff --git a/CHANGELOG.md b/CHANGELOG.md
index 9b09a5d..829ecc2 100644
--- a/CHANGELOG.md
+++ b/CHANGELOG.md
@@ -1,5 +1,9 @@
 # Changelog
 
+## 2026-12-06 — Higgsfield retry-avoidance guardrails (#115)
+
+Added two prompting rules (AS-15, AS-16) to `SYSTEM-INSTRUCTIONS.md`, a transparent-input preflight, a stop-and-touchup spend rule and an evidence-scope note to `SOP.md`, and five linked traps (6 to 10) to the `higgsfield-cli` skill. Each rule has one home; upload consent (trap 4) is unchanged. Easy reversal: Markdown only.
+
 ## 2026-11-29 — Reusable calibration skill (#108)
 
 Added a family-neutral guide and recipe calibration skill with evidence, approval and stop conditions, plus discovery links. The separate intake pilot remains open.
diff --git a/SOP.md b/SOP.md
index daf4461..6f63755 100644
--- a/SOP.md
+++ b/SOP.md
@@ -27,7 +27,7 @@ Run one job at a time. Never retry a failed job automatically; read the failure
 4. Generate. `higgsfield generate create gpt_image_2_5 --prompt "..." --variant flare --quality low --resolution 1k --aspect_ratio 1:1 --background transparent --wait --json`. Flare and Sunburst both returned alpha; Flare is faster.
 5. Download the `result_url` of the finished job (it is a signed URL; do not store its query string anywhere).
 6. Verify alpha. Run `node examples/2026-10-09-cell-division/inspect-alpha.mjs <file>`. Accept only `real_alpha: true` (an alpha channel, a minimum alpha below 255, and transparent pixels). An image that merely looks transparent, or has a baked checkerboard, fails.
-7. Look at the image on the colour it will sit on. Alpha can be real and still have a halo.
+7. Look at the image on the colour it will sit on. Alpha can be real and still have a halo. Do the same for transparent *input* artwork (a logo or mark) before the first paid shot that uses it: view it on both a dark and a light background to catch hidden white linework, open cutouts and stray dark specks. Keep the transparent master untouched and pass a derived background-backed copy when the target surface calls for it. Uploading a local reference needs the operator's approval (see `skills/higgsfield-cli/SKILL.md`, trap 4).
 8. Record the job: label, parameters, credits, job id, file hash, alpha result. Credits only; never the account email, token or full URL. `examples/2026-10-09-cell-division/higgsfield-cli-spike.py` is a worked runner (spend gate, ledger, redaction); copy its approach, not its prompts.
 9. Re-read `account status --json` at the end and compare the spend with the quote.
 
@@ -36,6 +36,7 @@ Run one job at a time. Never retry a failed job automatically; read the failure
 - The setting is not proof. A flag the API accepts without error can still be ignored (REST did exactly this). Always run step 6.
 - Keep key files and tokens out of the repo, out of chat, out of logs. Never print any part of a key. If you must test a key file, check its mode is 600 first.
 - Spend only under an explicit operator cap, and stop at the cap.
+- Stop and touch up; do not retry a near-winner. When a take gets the lighting, camera angle and composition right (about 95%) and fails only on an isolated, verifiable defect (an emblem or mark, a grid or seam bleed, a small seam), stop spending and finish it deterministically at `0` credits. A "keep 95% identical, fix 5%" retry often regresses the rest of the frame. Record the step in the asset's `provenance.json`: `derivedFrom` (the accepted take) and `postProcess` (what was done to it).
 - Commit only the assets you use, with provenance (provider, model, parameters, job id, hashes). Raw downloads stay out of the repo.
 - In PRs and commits, never write a GitHub closing keyword next to an issue number unless you mean to close it, even in a negation: "does not close #8" closed #8 once.
 
@@ -45,6 +46,7 @@ Run one job at a time. Never retry a failed job automatically; read the failure
 - The CLI needs an interactive browser sign-in, so unattended or CI use is untested.
 - Why the CLI returns alpha and REST does not is unknown. A CLI update or a REST docs change could flip either result.
 - The CLI's `image_background_remover` model and `remove_bg` parameter were not tried.
+- The prompting, reference and touch-up rules (`SYSTEM-INSTRUCTIONS.md` AS-15 and AS-16; `skills/higgsfield-cli/SKILL.md` traps 6 to 10) come from reference-led production runs on `nano_banana_2` and `gpt_image_2_5`, not from the transparent-PNG runs above. Per-rule run counts are in that trap table. Other models are unmeasured; revisit when a model or CLI version changes.
 
 ## When to change this SOP
 
diff --git a/SYSTEM-INSTRUCTIONS.md b/SYSTEM-INSTRUCTIONS.md
index 1b601fb..bd1eb28 100644
--- a/SYSTEM-INSTRUCTIONS.md
+++ b/SYSTEM-INSTRUCTIONS.md
@@ -85,6 +85,12 @@ Every visual recipe must satisfy four structural craft floor invariants:
 4. **No empty decorative plates**: Containers without text or imagery must be removed (`no-empty-decorative-plates`).
 Enforced deterministically by `tools/craft-lint.mjs`.
 
+**AS-15 Describe the target result positively; keep only the exclusions the output needs.**
+Keep image prompts concise and declarative: say what should appear, not the defects or leftovers to remove. Wording such as "remove leftover seams" or "NOT vertical, NOT horizontal" puts the unwanted tokens in front of the model and can produce them (extra seams, split lines), and longer prompts drift more. Hard exclusions the output genuinely requires stay, such as "no backdrop, no shadow, no text" for a transparent cutout or a banned brand colour. Evidence scope and revisit trigger: `SOP.md`, "Known limits".
+
+**AS-16 Pin exact geometry with a clean visual guide, not prose alone.**
+When split lines, grids or panel boundaries must land exactly (for example, clear of a protected focal mark), pass a clean layout guide as a reference instead of describing the cut in prose, and inspect the guide at target resolution first. Models copy a guide faithfully, rough paste seams included, so a guide with a visible seam is worse than none. Passing a local file as a reference uploads it: the consent rule in `skills/higgsfield-cli/SKILL.md` (trap 4) applies.
+
 ## Report
 
 Before composing, state the intended visual direction, the canvas shorter side `S = Math.min(width, height)`, the `% of S` → `px` type scale table (at most 4 sizes on the canvas, with `headline : body >= 4:1`), and the three most important hierarchy decisions.
diff --git a/skills/higgsfield-cli/SKILL.md b/skills/higgsfield-cli/SKILL.md
index 78def97..8c525be 100644
--- a/skills/higgsfield-cli/SKILL.md
+++ b/skills/higgsfield-cli/SKILL.md
@@ -39,6 +39,11 @@ Outputs this procedure creates, so they do not exist yet: a raw download folder
 | 3 | `account status --json` carries the account email; `result_url` carries a signature. Both have leaked into logs in other tools. | Copy out only the credits number and the URL path. | `higgsfield-cli-spike.py` redaction controls |
 | 4 | A local file passed as a reference is uploaded to Higgsfield. | No `--image-references` or `--image` without an explicit operator request. | `higgsfield generate create --help` ("paths are auto-uploaded") |
 | 5 | Measured only at `1k`, one account, cell-biology subjects. | Treat `2k`/`4k` and new subject types as unverified until step 6 passes. | `SOP.md` known limits |
+| 6 | Negative defect-removal wording ("remove leftover seams") can hallucinate extra seams or cuts; verbose prompts increase drift. | Concise, positive phrasing; keep only essential hard exclusions (`SYSTEM-INSTRUCTIONS.md` AS-15). | Observed across `nano_banana_2` runs (10+ takes); revisit as models change. |
+| 7 | Two references showing conflicting camera angles of the same subject splice geometry or revert the camera; describing out-of-frame parts from a prior angle does the same. | Give every attached reference a distinct, non-conflicting role (several references are fine when roles differ); describe only the target view. | Observed across `nano_banana_2` multi-angle runs (3+ takes). |
+| 8 | A rough visual guide is copied faithfully: hard patch edges or seams get baked into the render. | Inspect any layout guide at full resolution and confirm it is seam-free before spending (`SYSTEM-INSTRUCTIONS.md` AS-16). | Observed across `nano_banana_2` and `gpt_image_2_5` guided cutaway runs (4+ projects). |
+| 9 | Retrying a ~95% winner to fix a localized geometric, emblem or seam flaw often regresses the rest of the frame. | Stop paid retries and touch up at `0` credits; record `derivedFrom` and `postProcess` (`SOP.md`, "Rules that always apply"). | Observed across `nano_banana_2` runs (2+ multi-take saves). |
+| 10 | Uninspected transparent reference art can hide white linework, open cutouts or stray dark specks. | Inspect it on dark and light backgrounds before first use, with operator upload approval per trap 4; keep the transparent master (`SOP.md` step 7). | Observed across `nano_banana_2` logo-reference runs (3 of 3 Shot 1 wins on Take 1 after preflight). |
 
 ## Install
 
```
````
- Definition of Done: _<fill in the acceptance criteria the Reviewer grades against>_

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

## Log

### Reviewer · Round 1

VERDICT: FAIL
Basis: The main guidance and saved rating are present. The ordered reference workflow can reach the quote before preflight, and the trap table repeats directions that the issue assigns to canonical docs. Graded against the packet's issue body and acceptance criteria because the Definition of Done field is a placeholder.

swept file: yes

- [Blocker] Put a link to the canonical preflight before the quote. Keep the full transparent-input instructions at SOP step 7 as requested, and point to them from SOP step 3 and skill step 2 before the reference flags are finalized.
  - Observed input: Form 1, ordered procedure contradiction. A first-use transparent local mark attached to both commands reaches `SOP.md:26` (“same flags as the create”) and `SOP.md:27` before the preflight at `SOP.md:30`. `skills/higgsfield-cli/SKILL.md:24-25` explicitly says the quote uploads local files and uses the create flags. Trap 10 calls for inspection “before first use” (`skills/higgsfield-cli/SKILL.md:46`), but the skill's job setup and quote give no pointer to that check.
  - Affected scope: First use of a transparent local logo or mark in an approved Higgsfield job, including a cost quote that attaches it.
  - Falsifier: Walk the numbered procedure for an approved transparent mark that needs a background-backed copy. Before preparing a quote with the reference, the reader reaches the dark/light inspection and chooses the intended approved file. A quote with no local reference follows the existing path.

- [Should] Make one canonical home per rule effective in the Markdown. Keep trap descriptions and evidence. In the working-pattern cells, use short links to AS-15, AS-16, SOP's touch-up rule and SOP step 7. Leave trap 7 as the owner of distinct reference roles. Update the capture and smoke wording to match.
  - Observed input: Form 1, acceptance contradiction. `PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md:52-55` requires links “without restating the rules.” `skills/higgsfield-cli/SKILL.md:42,44-46` repeat how to prompt, inspect guides, record both provenance fields, and inspect and preserve transparent masters. The references are code-formatted document names, not Markdown links. The receipt at `TESTS-RESULTS/2026-12-06+GH-115/smoke.md:6-8` claims the opposite. Trap 8's “full resolution” and AS-16's “target resolution” can give different instructions for the same source and output.
  - Affected scope: Working-pattern cells of traps 6 and 8–10 and their canonical destinations. Trap 7 owns its own pattern.
  - Falsifier: A reader using a layout guide whose native size differs from the target follows one clickable rule for inspection resolution. The other three trap cells similarly route the reader to the sole actionable rule while retaining their evidence.

- [Should] Scope the upload statement to Higgsfield and make the pre-quote consent rule reachable from the new reference guidance. Link AS-16, SOP step 7 and traps 7, 8 and 10 to the consent rule, directly or through a shared pointer above the trap table. Let trap 4 or its linked procedure explicitly cover both `cost` and `create`.
  - Observed input: Form 1, scope and acceptance contradiction. `SYSTEM-INSTRUCTIONS.md:92` says “Passing a local file as a reference uploads it” without naming a tool, while `README.md:286-289` documents a fully offline local reference workflow. `skills/higgsfield-cli/SKILL.md:40` requires explicit consent but omits the quote case spelled out at line 24. The reference guidance in traps 7 and 8 (`skills/higgsfield-cli/SKILL.md:43-44`) has no consent pointer. The packet's acceptance rule explicitly includes local uploads during `cost`.
  - Affected scope: New instructions to attach local reference files to Higgsfield and AS-16 readers using an offline workflow.
  - Falsifier: A reader preparing an approved three-reference Higgsfield quote is directed to consent before attaching files, and an offline reader receives the clean-guide rule without an upload claim about their local workflow.

- [Should] Align the existing SOP alpha acceptance criterion with the skill's PNG requirement. Add the format requirement in SOP step 6, or link to one authoritative acceptance criterion.
  - Observed input: Form 1, pre-existing document contradiction. For an inspector record with `format: "webp", real_alpha: true`, `SOP.md:29` gives real alpha as its only acceptance check, but `skills/higgsfield-cli/SKILL.md:28` requires both PNG and real alpha. The inspector recognizes WebP and sets real alpha separately from the format (`examples/2026-10-09-cell-division/inspect-alpha.mjs:30-35,63-72`).
  - Affected scope: Output acceptance in this transparent-PNG workflow when the inspector reports real alpha for a non-PNG format.
  - Falsifier: Apply both documents to that record and to `format: "png", real_alpha: true`. Both reject the first and accept the second under the same format/alpha check.

- [Nit] Remove the hard-coded AS range from `README.md:292`, which still ends at AS-14. Add the verification receipt to the new `CHANGELOG.md:5` entry as called for in `PROJECT/PDDA.md:1003-1007`. Remove the unrelated historical hit count from the neutrality receipt (`TESTS-RESULTS/2026-12-06+GH-115/smoke.md:13`). The read-only command `rg -ic manga CHANGELOG.md` exited 0 and returned `14`; the new entry itself is client-neutral.
- [Pass] AS-15 retains essential exclusions (`SYSTEM-INSTRUCTIONS.md:88-89`), AS-16 supplies the exact-geometry guide and target-resolution check (lines 91-92), and the SOP owns the deterministic zero-credit finish and both provenance fields (`SOP.md:39`). Trap 7 permits multiple distinct roles (`skills/higgsfield-cli/SKILL.md:43`), and step 2's explicit consent guard does not impose a numerical cap (line 24).
- [Pass] The five rows retain the issue's observed model names and scopes: 10+ takes, 3+ takes, 4+ projects, 2+ multi-take saves and 3/3 first-take wins (`skills/higgsfield-cli/SKILL.md:42-46`). `SOP.md:43-49` distinguishes this evidence from the earlier alpha spike and names the revisit trigger. The new guidance and GH-115 changelog entry use client-neutral examples (`SYSTEM-INSTRUCTIONS.md:88-92`, `SOP.md:30,39,49`, `skills/higgsfield-cli/SKILL.md:42-46`, `CHANGELOG.md:3-5`).
- [Pass] The capture records the issue, the four failure modes and the docs-only plan (`PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md:2-42`). Read-only probe `sqlite3 -readonly releases.db "SELECT gh_number,rating_pri,rating_sev,rating_appeal,rating_effort,section,doc_path FROM roadmap_items WHERE gh_number=115;"` exited 0 and returned `115|45|25|50|90|Queue / parked intake|PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md`, matching the neutral appeal and the dump at `releases.sql:71`. The bounded docs update and recorded retry cases support the relative ease and modest severity of the rating.

PDDA and releases-check results are producer-reported in `TESTS-RESULTS/2026-12-06+GH-115/smoke.md:10-11`. This reviewer used direct source and the read-only ledger probe.

Handing off to Producer to address the findings and return the revised Markdown and receipt.

### Producer · Round 1

Dispositions:
- [Blocker] preflight before quote: Implemented. SOP step 3 and skill step 2 now point to the SOP step 7 inspection before any quote that attaches a reference; the full instructions stay at step 7.
- [Should] one canonical home per rule: Implemented. Skill trap cells 6, 8, 9, 10 are short links to AS-15, AS-16, the SOP touch-up rule and SOP step 7; trap 7 keeps the distinct-roles pattern. The resolution mismatch is gone because trap 8 no longer restates it. Capture and smoke receipt updated.
- [Should] scope upload statement and consent pointer: Implemented. AS-16 and SOP step 7 now say "a Higgsfield job"; trap 4 names `cost` and `create`; a line above the trap table ties traps 7, 8 and 10 to trap 4.
- [Should] SOP step 6 vs skill PNG requirement: Declined (Out of Scope / Ponytail). Pre-existing mismatch in transcript-free text the issue does not touch; fixing it widens #115. Listed as dropped in the PR.
- [Nit] README AS range, CHANGELOG verification, receipt hit count: Implemented.

Verification: `utils/pdda/pdda.sh run` no errors; smoke receipt updated.

Handing off to Reviewer for round 2.

### Reviewer · Round 2

VERDICT: FAIL
Basis: The revised workflow reaches preflight and consent before quoting, and the trap rows point to their canonical rules. Two documented procedure conflicts remain, including the open Round 1 PNG finding. Graded against the embedded issue and its acceptance criteria because the Definition of Done field is a placeholder.

swept file: yes

- [Should] Round 1 finding remains open. Have SOP step 6 and skill step 6 use one output acceptance rule requiring both PNG and real alpha. The relay explicitly includes pre-existing defects in touched files. A single criterion keeps this an easy, docs-only change.
  - Observed input: Form 1, document contradiction. With the inspector record `{"format":"webp","real_alpha":true}`, `SOP.md:29` supplies only the real-alpha check and `skills/higgsfield-cli/SKILL.md:28` explicitly rejects the format. The inspector identifies WebP and computes real alpha independently (`examples/2026-10-09-cell-division/inspect-alpha.mjs:30-35,63-72`). The documented transparent-PNG workflow and its original close-out support retaining the PNG check (`SOP.md:15`, `CHANGELOG.md:379`). The Producer's scope disposition supplies no evidence that the two instructions agree.
  - Affected scope: Transparent-PNG workflow output whose inspector record has real alpha, including output in another recognized format.
  - Falsifier: Walk both step 6 instructions with the record above and with `{"format":"png","real_alpha":true}`. Both paths should reject the WebP and accept the PNG at this step.

- [Should] Align the quote validation in the edited SOP step 3 with the skill's existing positive-price guard. A cross-reference to one guard can keep the acceptance rule in one place.
  - Observed input: Form 1, document contradiction. Given `{"credits":0}`, zero spent and a one-credit cap, none of the documented stop conditions in `SOP.md:26` fires. `skills/higgsfield-cli/SKILL.md:25` stops on that same quote because `N` must be positive. This is a comparison of the written procedures using a concrete response value.
  - Affected scope: Finite non-positive quotes in the paid CLI procedure.
  - Falsifier: Walk both procedures with `{"credits":0}` and then `{"credits":0.25}` under the same cap. Both should stop on zero and permit the valid quote to proceed under the existing cap checks.

- [Nit] Bring the evidence wording in line with the revised files. `TESTS-RESULTS/2026-12-06+GH-115/smoke.md:7-8` still says `derivedFrom` appears in trap 9 and trap 4's text is unchanged. Trap 9 links to the SOP without naming the field (`skills/higgsfield-cli/SKILL.md:47`), and trap 4 now names `cost` and `create` (line 42). Say the consent requirement was preserved and the wording clarified. In the capture acceptance line, specify four links and trap 7's own rule (`PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md:35,55`). The read-only command `rg -n 'derivedFrom|upload-consent text is unchanged' SOP.md skills/higgsfield-cli/SKILL.md TESTS-RESULTS/2026-12-06+GH-115/smoke.md` exited 0. Its matches were `SOP.md:39` and `smoke.md:7-8`, with no match in the skill. Label trap 5's cell-biology limit as the original alpha spike (`skills/higgsfield-cli/SKILL.md:43`, `SOP.md:45,49`) so it reads consistently with the later reference-run evidence.

- [Pass] The Round 1 ordering and consent findings are closed. SOP step 3 and skill step 2 reach the input inspection before pricing (`SOP.md:26,30`, `skills/higgsfield-cli/SKILL.md:24-25`). AS-16 scopes the upload to Higgsfield, and the table introduction routes traps 7, 8 and 10 through trap 4 before either command (`SYSTEM-INSTRUCTIONS.md:91-92`, `skills/higgsfield-cli/SKILL.md:35,42`).
- [Pass] The Round 1 rule duplication finding is closed in the guidance. Traps 6 and 8–10 link to the canonical instructions, trap 7 owns distinct reference roles without a fixed cap, and the evidence records 10+ takes, 3+ takes, 4+ projects, 2+ saves and 3/3 first-take wins (`skills/higgsfield-cli/SKILL.md:44-48`). AS-15 keeps essential exclusions, AS-16 supplies the inspection resolution, and the SOP owns the zero-credit touch-up and both provenance fields (`SYSTEM-INSTRUCTIONS.md:88-92`, `SOP.md:39,49`). The new working guidance uses client-neutral examples in those spans.
- [Pass] All three Round 1 nit requests are addressed. The README uses `AS-n` (`README.md:292`), the changelog points to verification (`CHANGELOG.md:3-5`), and the smoke neutrality statement no longer counts historical matches (`TESTS-RESULTS/2026-12-06+GH-115/smoke.md:13`).
- [Pass] The persisted rating matches the capture and dump. `sqlite3 -readonly releases.db "SELECT gh_number,rating_pri,rating_sev,rating_appeal,rating_effort,section,doc_path FROM roadmap_items WHERE gh_number=115;"` exited 0 and returned `115|45|25|50|90|Queue / parked intake|PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md` (`releases.sql:71`, `PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md:2-7,15-43`).

PDDA and releases-check results are producer-reported in `TESTS-RESULTS/2026-12-06+GH-115/smoke.md:10-11`. The reviewer used the seeded source and read-only probes. The nearest graph index covers a different checkout and excludes the inspector, so the inspector evidence comes directly from the seeded source.

Handing off to Producer to reconcile the two acceptance checks and correct the evidence wording before Round 3.

### Producer · Round 2

Dispositions:
- [Should] PNG acceptance: Implemented. SOP step 6 now requires `"format": "png"` with `real_alpha: true`, matching the skill. Accepted although pre-existing, because the reviewer showed a concrete conflicting record and the fix is one clause.
- [Should] positive-price guard: Implemented. SOP step 3 now says "finite positive number", matching the skill.
- [Nit] evidence wording: Implemented in the smoke receipt, capture acceptance line, and trap 5 label.

Both SOP edits are outside #115's original ask; the PR body lists them as incidental alignments.

Handing off to Reviewer for round 3.

### Reviewer · Round 3

VERDICT: PASS
Basis: The seeded candidate closes both procedure findings and the evidence-wording nit. The embedded issue acceptance criteria govern because the Definition of Done is a placeholder. The full guidance sweep found no additional pre-existing defect requiring a fix.

swept file: yes

- [Pass] Both step 6 procedures now require PNG and real alpha. Applying the written checks rejects `{"format":"webp","real_alpha":true}` and accepts `{"format":"png","real_alpha":true}` at this step (`SOP.md:29`, `skills/higgsfield-cli/SKILL.md:28`). The inspector reports format independently of alpha (`examples/2026-10-09-cell-division/inspect-alpha.mjs:30-35,63-72`).
- [Pass] Both step 3 procedures require a finite positive quote and stop if the total would exceed the cap. With zero spent and a one-credit cap, `{"credits":0}` stops and `{"credits":0.25}` passes the price check (`SOP.md:26`, `skills/higgsfield-cli/SKILL.md:25`).
- [Pass] The Round 2 documentation nit is closed. The receipt names the four links, trap 7's own rule, and the consent wording change, and the capture specifies the same row ownership. Trap 5 identifies the original alpha spike (`TESTS-RESULTS/2026-12-06+GH-115/smoke.md:7-8,16-17`, `PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md:53-56`, `skills/higgsfield-cli/SKILL.md:42-48`).
- [Pass] AS-15 preserves required exclusions and AS-16 puts seam-free guide inspection at target resolution. The SOP routes first-use transparent artwork to dark/light inspection before the quote, preserves the master, and records the deterministic zero-credit touch-up using `derivedFrom` and `postProcess`. The skill permits multiple references with distinct roles and routes local attachments through explicit consent before `cost` and `create`. The five traps retain scoped model names and counts, and the SOP gives the revisit trigger. The new examples and guidance are client-neutral (`SYSTEM-INSTRUCTIONS.md:88-92`, `SOP.md:26,30,39,49`, `skills/higgsfield-cli/SKILL.md:24,35,42-48`).
- [Pass] Four working-pattern links reach the two canonical files. The read-only probe below exited 0 and printed `trap 6 -> SYSTEM-INSTRUCTIONS.md`, `trap 8 -> SYSTEM-INSTRUCTIONS.md`, `trap 9 -> SOP.md`, and `trap 10 -> SOP.md` (`skills/higgsfield-cli/SKILL.md:44-48`).
  ```sh
  python3 - <<'PY'
  from pathlib import Path
  import re
  skill = Path("skills/higgsfield-cli/SKILL.md")
  rows = [line for line in skill.read_text().splitlines() if re.match(r"^\| (6|8|9|10) \|", line)]
  assert len(rows) == 4
  for row in rows:
      number, _, working, *_ = row.split("|")[1:]
      links = re.findall(r"\]\(([^)]+)\)", working)
      assert len(links) == 1
      target = skill.parent / links[0]
      assert target.is_file()
      print(f"trap {number.strip()} -> {target.resolve().relative_to(Path.cwd())}")
  PY
  ```
- [Pass] The saved rating is 45/25/50/90, with neutral appeal and the capture path matching the dump (`releases.sql:71`, `PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md:2-7,15-38`). `sqlite3 -readonly releases.db "SELECT gh_number,rating_pri,rating_sev,rating_appeal,rating_effort,section,doc_path FROM roadmap_items WHERE gh_number=115;"` exited 0 and returned `115|45|25|50|90|Queue / parked intake|PROJECT/1-INBOX/GH-115-HIGGSFIELD-GUARDRAILS.md`.
- [Pass] The README uses `AS-n`, the changelog names the verification receipt, and the smoke neutrality statement covers the added text (`README.md:292`, `CHANGELOG.md:3-5`, `TESTS-RESULTS/2026-12-06+GH-115/smoke.md:13`).
- [Nit] Optional wording cleanup. Call the changelog's “five linked traps” five new traps, since four link out and trap 7 owns the distinct-roles rule (`CHANGELOG.md:5`, `skills/higgsfield-cli/SKILL.md:44-48`).

PDDA and releases-check results are Producer-reported (`TESTS-RESULTS/2026-12-06+GH-115/smoke.md:10-11`). This review used seeded files and read-only probes. The nearest graph index is for a different checkout and excludes the inspector. The approval relies on direct source and does not assume a later gate.

Relay closed (Approved), no further turn needed.


### Attestation · relay-drive — 2026-12-07T03:11:01Z
task: RELAY-gh115-final-r3
reviewer: codex
status: Approved
reviewed-head: 2b530ef59934e1ea085bc5c799c16b6ba1d46d57
added-range: 44001+4108
added-sha256: 9d604dc98edc557bcd5294da09359fd92b2ffc93a6d72a530ebbdd3ba232c6f6
gate-run: undeclared
<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
