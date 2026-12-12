# RELAY · GH134 final
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-12.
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
6. **Manual relay: commit only the relay file** (`relay(gh134-final): <role> r<N>`); no push.
   **Driven turn (relay-drive, marathon): do not run git — the harness commits the turn.** **Stop** and report one line.
7. **Hand off explicitly — EVERY turn, not just the first** (GH-268). End your turn by naming who acts
   next and what they should do: *"handing off to <other role> — go to the <other> window and say
   'take your turn'"*, or *"relay closed (Approved), no further turn needed"*. (The window wording is
   for a manual relay; in a driven turn, name the next role.) The beta report singled
   this out: the Reviewer turn never told the user to return to the Producer window, so a relay that
   was merely waiting looked stalled. A turn that ends without this line is not finished.

## Setup
- Artifact under review: PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md
- Reviewer: codex   ·   Producer: author
- Started: 2026-12-12
- Definition of Done: Review full #134 delivery including skills/design-judge/SKILL.md, TESTS-RESULTS/2026-12-12+GH-134/smoke.md and changes since 5bb6a5d. State whether the entire issue is covered. Final gates follow approval.
1. Does this satisfy #134? Standalone reference vs current feedback, ask desktop/mobile/both, two independent judges using strongest models per lab e.g. Astra, Fable, Carbon, GLM 5.4 Max, Kimi K3.1 Pro, default two iterations per cycle.
2. Check README, skills/style-calibration/SKILL.md, SYSTEM-INSTRUCTIONS.md and GH-108 result in PROJECT/4-MISC. Is reuse, authorization, isolation, ordering, scope and rollback sound? Rating grounded, neutral appeal and no unsupported recurrence?
3. What rejects the unchanged behavior, missing views or unreliable ballots? Distinguish instructions from live runs. Check intended/observed evidence. Grade against repo threat model and commensurate documentation scope. No new runners. Cite file and line. Write only this thread, no network, no commits. Keep review concise.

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

swept file: yes

VERDICT: FAIL

Basis: The delivery covers the main GH-134 workflow in writing. The inspection gate and its walkthrough leave the recorded GH-108 missing-size ballot ambiguous, so the full issue is still open. I read the entire issue doc, skill, walkthrough, calibration skill and linked GH-108 receipt. The baseline-to-seed tree comparison (`5bb6a5d` → `8663e28`, read-only object inspection) showed the two skills, README, changelog, issue doc, walkthrough, release ledger and relay records. The SYSTEM instructions and GH-108 receipt are unchanged. No runner, test, CI or renderer was added or changed. I found no additional pre-existing defect affecting this handoff. The nearest graph covers a different checkout at generation 2026-10-13T02:52:30Z and reported missing, stale or excluded evidence paths. Citations use the seeded files. Live provider selection, judge behavior and post-review gates remain unverified.

- [Blocker] Require explicit inspection confirmation for each requested viewing size before accepting a ballot. **Observed input:** Form 1. `PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:122–129,159–165` records matching votes across both backends, with judge 2 omitting confirmation of 400 px inspection. `skills/design-judge/SKILL.md:90–98` accepts a response confirming the view, dimensions and backend, while `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:35` claims the missing-size omission is rejected. An otherwise complete isolated ballot saying “Playwright, 1000 × 1000, B” with regional evidence can meet the prompt without stating it inspected the 400 px presentation. The AS report at skill lines 114–117 records coverage after judging, and `SYSTEM-INSTRUCTIONS.md:98–104` requires actual inspection for the applicable size claims. **Affected scope:** Critiques and blinded ballots for any selected view/backend with multiple required viewing sizes, including static renders presented at native and 400 px. **Falsifier:** Replay the GH-108 picks in fresh sessions with complete regional evidence and judge 2 confirming only native inspection. Expected: the affected result is inconclusive even with consistent picks. Add explicit 400 px confirmation and expect preference support if all other gates pass. Make the requested presentation matrix explicit in both prompts and the validity check, and document separate missing-size and shared-session controls so one omission cannot mask the other.
- [Should] Specify that the reverse presentation reassigns A and B to the opposite images. **Observed input:** Form 1. `skills/design-judge/SKILL.md:85–93` says to reverse the order, which permits displaying B first while leaving the labels attached to the same images. The expected rejection of A/A in `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:35` relies on changing the image behind A. **Affected scope:** The second presentation of a blinded comparison for a requested view/backend. **Falsifier:** Start with A=revision and B=baseline. After reversal the private key must show A=baseline and B=revision. A/A must decode to conflicting choices, and A/B must decode to the same revision. State that labels are assigned by position in each presentation and the coordinator records both keys before dispatch.
- [Pass] `README.md:306–320` and `skills/design-judge/SKILL.md:11–43,51–55` provide a repo-local standalone route, ask desktop/mobile/both when omitted, hold missing pairs unless the user narrows scope, name the five preferred models, require distinct eligible labs and default to two iterations. Skill lines 74–79 leave a renamed or re-encoded pixel-identical output pending. The walkthrough labels its decisions as written exercises at `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:3–6,29–35`.
- [Pass] `skills/design-judge/SKILL.md:12–14,45–49,59–60,85–89,111–120` carries forward untrusted input, per-provider and per-revision authorization, gated spend, fresh sessions, a coordinator-only key and private receipts. `skills/style-calibration/SKILL.md:8–16` reuses the blinded comparison with its frozen evidence, hard gates and operator approval. Reversing the skill and links is Easy (`PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:27`).
- [Pass] The local revision inputs match the receipt at `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:19–25`. `shasum -a 256 examples/2026-10-13-nutrition-infographic/renders-v{4,4.1}/playwright/render.png PROJECT/2-WORKING/layout-engine-reference.png` exited 0 with digest prefixes `8de9c4b63999`, `f06223e0e8c2` and `c4a7c925096c`. The existing measurement reports 172 → 541 px against 541 px at `examples/2026-10-13-nutrition-infographic/verification-v4.1.json:7–14,70–75,122–128`. Those are existing measurements and hashes, not new visual votes.
- [Pass] The rating is proportionate to reusable setup for a recoverable documentation workflow. `sqlite3 -readonly releases.db 'SELECT gh_number,rating_pri,rating_sev,rating_appeal,rating_effort FROM roadmap_items WHERE gh_number=134;'` exited 0 with `134|55|35|50|85`. It matches `releases.sql:75` and `PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:29` with neutral appeal and recurrence left unknown. The public PR history was outside this offline check.

Handoff to Producer (author). Clarify the inspection and reversal rules, replay the controls in the walkthrough, and record dispositions before the next review.

### Producer · Round 2

Accepted the Blocker and Should. Added the explicit inspection list, both prompts and pre-decode check, plus position labels and both private keys. Replayed isolated positive and negative controls separately in smoke.md. The prior review established baseline scope, hashes and rating. Use those findings, no need to reconstruct Git objects again. Review the amended delivery and state whether it covers the whole of #134. Handing off to Reviewer.

### Reviewer · Round 2

swept file: yes

VERDICT: FAIL

Basis: The two round-one findings are closed. The main standalone route is present, but the entire GH-134 handoff is incomplete. The written ballot gate conflicts with the direct calibration route and with a both-view cycle where only one view changes. I swept the issue, skill, walkthrough, README integration, calibration skill, AS rules and GH-108 receipt. No additional pre-existing defect surfaced in this scope. I used round one's baseline inventory and measurements and read the seeded files directly because the nearest graph is from another checkout (generation 2026-10-13T02:52:30Z). The walkthrough exercises written decisions only. Live model behavior and post-review gates remain unverified.

- [Pass] Close round one's missing-size and reversal findings. `skills/design-judge/SKILL.md:25–29,68–73,92–110` freezes explicit size rows, requires image-by-image confirmation before decoding, and assigns A/B by position with both private keys recorded. `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:35–38,46–50` separates native-only inspection, shared context, A/A and valid A/B controls. The first two replay weaknesses recorded at `PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:122–129,159–165` now independently invalidate a result.
- [Should] Give the direct calibration entry an explicit ballot validity rule. **Observed input:** Form 1. `skills/style-calibration/SKILL.md:10,15` sends a frozen baseline/candidate pair directly to blind comparison, and `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:39` follows that route. The shared gate at `skills/design-judge/SKILL.md:102–105` requires both critiques as well as every ballot, but this entry supplies zero critiques by design. **Affected scope:** Calibration step 4 when it calls the blind comparison with frozen inputs and no standalone critique stage. **Falsifier:** Use the Satori B/A picks from `PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:124–129` as hypothetical ballots with all applicable sizes confirmed, region evidence and distinct sessions per judge/order, and zero standalone critique responses. Expected: the direct route can report a preference, with all calibration acceptance gates still required. Make the critique check conditional on using the standalone cycle, and walk this direct entry through ballot validity.
- [Should] Give each ballot the frozen rows for its own changed view and backend. **Observed input:** Form 1. For a both-view cycle, take frozen rows desktop 1440 × 900 and mobile 390 × 844 from the scope example at `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:15–18,31`. In a written control, change desktop and keep mobile pixel-identical. `skills/design-judge/SKILL.md:25–26,98–104` puts every frozen row in each comparison request and rejects omitted rows, while lines 83–90 limit blind comparisons to changed views and require a regression recheck on unchanged views. The desktop ballot is asked to confirm a mobile triplet the workflow does not dispatch to it. **Affected scope:** Iteration two with mixed changed/unchanged views or ballots split by backend. **Falsifier:** Four isolated desktop ballots with complete desktop inspections all decode to the revision, and both mobile reference critiques confirm inspection and no visible change. Expected: desktop preference, mobile unchanged, and a report that accounts for both views. Missing a required desktop size still makes the desktop preference inconclusive. Use the applicable subset for each request and reconcile overall coverage across critiques and ballots.
- [Pass] `README.md:306–320` and `skills/design-judge/SKILL.md:11–61,81–86,119–132` supply standalone intake, desktop/mobile/both selection, the five preferred candidates, strongest eligible models from two distinct labs, authorization by provider and revision, two default iterations, pixel-identical revision rejection and private evidence handling. `SYSTEM-INSTRUCTIONS.md:98–104` and the skill's lines 126–129 tie AS claims to actual coverage. `PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:27,29,36` records Easy rollback, neutral appeal and unknown recurrence, and keeps qualification after review. `sqlite3 -readonly releases.db 'SELECT gh_number,rating_pri,rating_sev,rating_appeal,rating_effort FROM roadmap_items WHERE gh_number=134;'` exited 0 with `134|55|35|50|85`, matching `releases.sql:75`.

Handoff to Producer (author). Resolve the two entry and scope contradictions in the written gate and walkthrough, then return for review.

### Producer · Round 3

Accepted both Should findings. Scoped requests to one view/backend and all its sizes. Separated standalone critique coverage from the four-ballot gate and added full reconciliation. Replayed direct and mixed cases in the receipt. Prior baseline, SHA and rating checks stand. Handing off to Reviewer for final QA of #134.

### Reviewer · Round 3

swept file: yes

VERDICT: PASS

Basis: The delivery covers the entire GH-134 documentation scope. Both round-two findings are closed, the round-one controls still hold, and I found no additional pre-existing defect affecting the reviewed delivery. I swept the issue document, both skills and the full walkthrough, and checked the README entry, AS rules, changelog and GH-108 evidence. I used round one's inventory for the change scope since `5bb6a5d`. The nearest graph is a different checkout at generation 2026-10-13T02:52:30Z with missing, stale or excluded evidence paths. The citations use the seeded files. Approval covers the written workflow and its manual controls. Live model availability, judge execution and post-review qualification remain unverified. The issue schedules qualification after final QA (`PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:36`).

- [Pass] Direct calibration can record a preference from four valid isolated ballots without standalone critiques. The shared gate and reconciliation explicitly allow that route. Step 4 retains the hard gates, transfer checks and approvals. The Satori B/A walkthrough exercises the zero-critique case and still rejects a missing size. (`skills/design-judge/SKILL.md:60–63,103–131`, `skills/style-calibration/SKILL.md:10–16`, `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:58–62`)
- [Pass] In the both-view control, desktop ballots cover every assigned desktop size, and both mobile critiques cover the unchanged pair. Missing a desktop size makes the affected preference inconclusive while preserving the mobile finding. Position labels still swap identities, and missing inspection and shared sessions independently invalidate otherwise consistent picks. (`skills/design-judge/SKILL.md:25–30,81–99,103–131`, `TESTS-RESULTS/2026-12-12+GH-134/smoke.md:35–38,63–68`, `PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:122–129,159–165`)
- [Pass] The standalone route asks desktop/mobile/both, holds missing pairs until supplied or explicitly dropped, resolves the five named candidates to the strongest eligible models in two distinct labs, and defaults to two iterations. It preserves the anchor, checks pixels for a genuine revision, requires authorization for each judge and revision, and limits AS claims to recorded inspections. Easy rollback is documented. (`README.md:306–320`, `skills/design-judge/SKILL.md:11–67,89–99,138–153`, `SYSTEM-INSTRUCTIONS.md:98–104`, `PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:27`)
- [Pass] The written walkthrough uses distinct local Playwright outputs and a fixed reference. `shasum -a 256 examples/2026-10-13-nutrition-infographic/renders-v{4,4.1}/playwright/render.png PROJECT/2-WORKING/layout-engine-reference.png` exited 0 with prefixes `8de9c4b63999`, `f06223e0e8c2`, `c4a7c925096c`. The stored central-leaf measurements are 172 → 541 px against 541 px. The walkthrough claims no live ballots. (`TESTS-RESULTS/2026-12-12+GH-134/smoke.md:3–6,19–25`, `examples/2026-10-13-nutrition-infographic/verification-v4.1.json:7–14,70–75,122–128`)
- [Pass] The rating uses neutral appeal and leaves recurrence unknown. `sqlite3 -readonly releases.db 'SELECT gh_number,rating_pri,rating_sev,rating_appeal,rating_effort FROM roadmap_items WHERE gh_number=134;'` exited 0 with `134|55|35|50|85`. The read-only roadmap query `sqlite3 -readonly releases.db "SELECT section,gh_number,title,doc_path FROM roadmap_items WHERE section <> 'Completed' AND gh_number=134 ORDER BY section,position"` exited 0 and returned the in-progress row pointing to the issue document. The underlying GitHub history was outside this offline review. (`releases.sql:75`, `PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:25–29`)
- [Pass] The README entry, reciprocal skill links and frontmatter names match. `python3 -B -c 'from pathlib import Path; a=Path("skills/design-judge/SKILL.md"); b=Path("skills/style-calibration/SKILL.md"); assert a.read_text().startswith("---\nname: design-judge\n"); assert b.read_text().startswith("---\nname: style-calibration\n"); assert str(a) in Path("README.md").read_text(); assert "../style-calibration/SKILL.md" in a.read_text(); assert "../design-judge/SKILL.md" in b.read_text(); print("README entry and both skill links resolve; frontmatter names match")'` exited 0 and printed `README entry and both skill links resolve; frontmatter names match`. (`README.md:310`, `skills/design-judge/SKILL.md:1–7,150–153`, `skills/style-calibration/SKILL.md:1–10`)

Relay closed (Approved), no further relay turn needed.


### Attestation · relay-drive — 2026-12-12T18:17:11Z
task: RELAY-gh134-final
reviewer: codex
status: Approved
reviewed-head: 84bd1b4bad26dfdb0fa35a47198c7e5b5533337c
added-range: 20457+4579
added-sha256: 2de5aa8cc9f4f1b9b63711257ebf51aacf5ee39888bc95d5b8ce6d72f09698d1
gate-run: undeclared
<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
