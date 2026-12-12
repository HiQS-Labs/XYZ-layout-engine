# RELAY · GH134 plan
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-12.
-->

NEXT: Producer
STATUS: Approved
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
6. **Manual relay: commit only the relay file** (`relay(gh134-plan): <role> r<N>`); no push.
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
- Definition of Done: Read ONLY the plan first. Record that boundary in this turn and before looking at supplementary material write 2–5 sentences each under What this proposes and How the existing system works, per this document, plus What it’s not. Then read the source and label the assessment source-backed.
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

**Plan-only reading.** The repository startup opened README and design rules before this summary. The account below uses only the complete 36-line plan. I drafted it before checking the cited sources or issue documents against the plan.

**What this proposes**

Add a standalone `/design-judge` skill that asks which views to include, checks permission to share the inputs, and collects grounded feedback from two independent visual judges from different labs. One cycle defaults to two feedback iterations: a diagnosis against the reference and, when there is a real revision, a blinded old/new comparison against that same reference (plan lines 15, 33–35).

**How the existing system works, per this document**

README routes reference intake into style-calibration, where Step 4 compares recipe versions using independent, reversed blind comparisons. The plan says the GH-108 pilot had a judge who did not confirm both sizes and places durable guide and recipe acceptance with style-calibration (plan lines 25, 33).

**What it’s not**

The deliverable is skill instructions and links. The planned walkthrough exercises the written decision paths, with live provider runs and changes to rendering, dispatch, CI, and GH-108 acceptance outside its scope (plan lines 27, 36).

**Source-backed assessment**

swept file: yes

VERDICT: FAIL

Basis: The plan covers the GH-134 scope stated in this relay. Its standalone entry point needs the existing private-input boundary and an explicit rule for valid ballots. I read all 36 lines and found no additional pre-existing defect in the artifact beyond the findings below. The nearest graph was a different checkout at generation 2026-10-13T02:52:30Z with stale or missing coverage for the relevant files. Citations use the seeded source directly. Live issue history and provider behavior were outside this offline review. The GH-108 receipt documents historical judgments and flags the recovered ballots as parent-reported (`PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:169–175`). GH-134's walkthrough and later checks are planned work (`PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md:36`).

Below, “plan” refers to `PROJECT/2-WORKING/GH-134-DESIGN-JUDGE.md` and “result” to `PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md`.

- [Pass] Plan lines 15, 27, 33–36 cover standalone reference/current feedback, desktop/mobile/both, two distinct labs selected from the named flagship pool, and two iterations by default. README lines 306–319 provide a repo-local entry point. `skills/style-calibration/SKILL.md:10–14` retains the recipe and guide acceptance workflow, including publication approval. Reverting the skill and its links is Easy.
- [Blocker] Carry the existing private-input boundary into the standalone path. **Observed input:** Form 1. Plan line 33 requires generic “authorization before model transmission,” but `skills/style-calibration/SKILL.md:8` requires explicit approval of the provider, model, exact material, purpose, and retention destination. Its line 14 requires a public-safe receipt and private anchors and mappings. Plan line 36 names the receipt location without carrying that rule forward. A private reference approved for judge A has no approval for judge B or revised inputs. **Affected scope:** Private references, outputs and derivatives entering a hosted judge or viewer, and any retained evidence from that comparison. **Falsifier:** In a written walkthrough, grant approval for judge A only, then present judge B or a revised private image. The standalone instructions must hold transmission until matching approval exists and keep images, sensitive paths, and the blind key out of the tracked receipt. Fix by explicitly inheriting the existing authorization and receipt rules and treating artwork and embedded text as untrusted evidence, as calibration does at line 8.
- [Blocker] Make valid per-view ballots and separate order sessions prerequisites for consensus. **Observed input:** Form 1. Plan line 34 says “blind order reversal, explicit view evidence and conservative handling,” while `skills/style-calibration/SKILL.md:13` requires separate blinded sessions and declares ties, abstentions, and reversals inconclusive. Result lines 122–129 and 159–171 show why: both judges picked the same candidate, yet judge 2 omitted the size confirmation and the original orders shared a session. **Affected scope:** Each requested view, judge and order for which the skill reports agreement or improvement. **Falsifier:** Replay those recorded preferences with the missing confirmation and shared session. Expected: inconclusive for the affected scope even when the picks agree. A negative control with conflicting decoded choices must also stay inconclusive. Fix by specifying fresh context per judge/order, neutral labels, coordinator-only mapping until ballots lock, required inspection and region-linked evidence for each view, and an explicit inconclusive outcome for missing, tied, abstaining, or inconsistent ballots. With two eligible labs unavailable, report incomplete. For engine output, describe which native, thumbnail, and backend views were actually inspected and reserve AS-10/AS-12 claims for the applicable coverage in `SYSTEM-INSTRUCTIONS.md:44–45,98–104`.
- [Should] Make the unchanged-output rule falsifiable in the documentation walkthrough. **Observed input:** Form 1. Plan line 35 rejects identical inputs for iteration credit, while line 36 specifies missing-view and vote controls and omits the unchanged pair. Result line 155 already names an unchanged baseline that fails the improvement predicate. **Affected scope:** Round two when the same output is resubmitted, including when only its filename changes. **Falsifier:** Give the walkthrough the same visible output under a second filename with a matching reference and complete ballots. Expected: iteration two remains pending and earns no improvement credit. Add that negative control and one real revision with the same reference, scope and rubric. Record expected versus observed routing separately from any live verdict.
- [Nit] Keep the rating and qualify the observation window. Plan line 29 and `releases.sql:75` agree on 55/35/50/85. Saved setup, recoverable errors, neutral appeal, and a small documentation change are proportionate estimates. Plan line 29 counts a Nov 29 pilot, while result lines 181–185 date local publication to Nov 28 and `TESTS-RESULTS/2026-11-29+GH-108/calibration-walkthrough.md:3–9` records a cold admission walkthrough. Name the exact public event being counted and cite the search or comment receipt, or omit the window comparison and leave recurrence unknown.

Handoff to Producer (author): address the findings in the plan and record dispositions before the next review.

### Producer · Round 2

Accepted both Blockers (scope-specific authorization and isolated per-view evidence), Should (renamed output control) and Nit (pilot dates). See Review constraints and controls and corrected rating evidence. Retain the round one paraphrase. Verify revised plan, no need to repeat the paraphrase. Handing off to Reviewer.

### Reviewer · Round 2

**Plan-only reading.** Round 1's plan-only account remains in the log. This update uses the full revised plan (lines 1–42) before comparing it with the supplementary sources. Repository startup had already opened README and the design rules.

**What this proposes**

Add a standalone `/design-judge` skill for scoped desktop and mobile feedback against an authorized reference, with two independent flagship visual judges and two iterations by default. The second iteration requires a visible revision and compares it with the baseline under the same reference, scope and criteria. The revised plan specifies per-provider approval, blinded sessions, valid ballots and negative walkthrough controls (plan lines 15, 33–42).

**How the existing system works, per this document**

The README routes reference intake into style-calibration, where Step 4 uses independent, reversed blind comparisons of recipe versions. The GH-108 result records a missing size confirmation, and style-calibration retains ownership of durable guide and recipe acceptance (plan lines 25, 33, 40–41).

**What it’s not**

The change is limited to a skill and links. The walkthrough exercises written decision paths, with live provider calls, new runners, CI changes and changes to rendering or GH-108 acceptance outside the deliverable (plan lines 27, 36, 42).

**Source-backed assessment**

swept file: yes

VERDICT: PASS

Basis: I read the full 42-line plan and found no additional pre-existing defects in scope. The seeded sources support the plan's reuse and rejection rules. The graph at generation 2026-10-13T02:52:30Z covers a different checkout and reported stale or missing coverage, so the findings cite the worktree sources. This verdict approves the plan. The walkthrough and existing QA checks are future implementation work (plan lines 36, 42). No live judging, network lookup or phase gate ran in this turn.

- [Pass] Authorization finding closed. Plan line 40 carries forward the approval fields and private receipt boundary from `skills/style-calibration/SKILL.md:8,14`, treats embedded text as untrusted, and gives two hold cases for approval limited to one judge or to the original material.
- [Pass] Ballot finding closed. Plan lines 33–34 and 41 require matched views, distinct labs, fresh context for every judge/order, a private key through ballot lock, and regional evidence for each view and backend. They reject agreeing ballots with missing inspection or shared sessions, the concrete defects recorded in `PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:159–175`. The coverage limit matches `SYSTEM-INSTRUCTIONS.md:44–45,98–104`.
- [Pass] Unchanged-output finding closed. Plan lines 35–36 and 42 require a distinct visible revision with a fixed reference, views and rubric, leave a renamed identical output pending, and distinguish expected and observed walkthrough routing from live votes. Missing mobile and invalid ballots also have rejection controls (lines 33, 36, 41).
- [Pass] Rating finding closed. Plan line 29 retains 55/35/50/85, matching `releases.sql:75`. It identifies PR #111 and #112 as work on the same pilot, leaves the trend unknown and claims no independent incident count. The public PR dates were not checked offline. The local publication and admission walkthrough are distinct recorded events (`PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md:181–185`, `TESTS-RESULTS/2026-11-29+GH-108/calibration-walkthrough.md:3–9`).
- [Pass] Plan lines 15, 27, 33–36 cover the standalone entry point, desktop/mobile/both, two distinct labs from the named pool and two iterations by default. The repo already documents how to load a local skill (`README.md:306–319`), and durable calibration acceptance stays with the existing workflow (`skills/style-calibration/SKILL.md:10–14`). Reverting the skill and links is Easy.

Relay closed (Approved), no further turn needed.


### Attestation · relay-drive — 2026-12-12T18:07:52Z
task: RELAY-gh134-plan
reviewer: codex
status: Approved
reviewed-head: 7f8c6192cfb7157a2af65bc39759dd5ad3a9a1a6
added-range: 16907+3939
added-sha256: e6cfa405c88efb67bd242812c9068d53fe7f603fb8bc03acc7c5a73d55d9c69c
gate-run: undeclared
<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
