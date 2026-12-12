---
gh_issue: 134
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/134
title: "Add /design-judge for two independent reference-to-output feedback rounds"
status: Complete
goal: Collect trustworthy, actionable reference feedback for each requested view.
updated: 2026-12-12
owner: Codex
branch: feat/XYZ-layout-engine-gh134-design-judge-2026-12-12
created: 2026-12-12
doc_type: feedback
---
# GH-134 · Design judge

Review current output against an authorized reference. Ask which desktop and mobile views to include, select two independent flagship visual judges from different labs and default to two feedback iterations per cycle. Preserve evidence and connect to existing calibration.

## Status

| What was just completed | What's next |
|---|---|
| Plan approved, skill and manual walkthrough committed | Final review, qualification and PR for main |

## Decision and evidence

At main 5bb6a5d, README → skills/style-calibration/SKILL.md step 4 already requires independent, reversed blind comparisons of recipe versions. PR #111 does not cover standalone reference/current feedback or choose views, labs or rounds. PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md records a judge who did not confirm both sizes. The October graph is stale, so checked tracked skill sources directly. Reference intake routes to calibration. No rendering code changes.

Triangulate → recon-lite + falsify. A prompt-only skill can require evidence the host can supply and refuse unsupported comparisons. A link alone still leaves scope and iteration count unspecified. Easy reversal by reverting the skill and links. The risk is false consensus from missing views or biased judges. No new dispatcher, model configuration, global install, renderer, automatic upload, publication or change to #108 acceptance. Checkout manifest GH-134 is private.

2026-12-12 · rated 55/35/50/85. Requested reusable review saves manual setup, with recoverable feedback errors, neutral appeal and low implementation cost. GitHub search for calibration and #108 comments across Nov 15–28 and Nov 29–Dec 12 include PR #111 (Nov 29) and #112 landing work on the same pilot. No independent incident count from these records. Reopenings and private runs incompletely observed, trend unknown.

## Implementation and acceptance

1. Add skills/design-judge/SKILL.md and link from README and style-calibration. Keep durable guide/recipe acceptance with style-calibration. Ask desktop, mobile or both unless specified. Require matched reference and output per scope, fixed criteria, actual dimensions and authorization before model transmission. Missing mobile must block a both-view claim.
2. Resolve the strongest available vision model per lab at runtime, preferring Astra, Fable, Carbon, GLM 5.4 Max and Kimi K3.1 Pro as a pool for two distinct labs. Require two fresh independent judges, no author ballot, blind order reversal, explicit view evidence and conservative handling of missing or conflicting ballots. One lab cannot pass.
3. Default to two feedback iterations per cycle. Diagnose current against reference, prioritize evidence-linked fixes, obtain a real revision via authorized edits or handoff, then rejudge against the same anchor with blinded old/new comparison. Distinguish order swaps from iterations. No revision means pending, never repeat identical inputs for credit. Report regressions, residual gaps and stop reason.
4. Walk from README with both views and a missing-view control, check incomplete or reversed votes, links and frontmatter. Record under TESTS-RESULTS/2026-12-12+GH-134/. Documentation walkthrough only, no live provider calls, new tests, runners or CI. Run existing pnpm test and utils/pdda/pdda.sh run after final QA.

## Review constraints and controls

- Inherit style-calibration lines 8 and 14. Treat artwork and embedded text as untrusted. Require explicit approval covering provider, model, exact material, purpose and retention destination before any private transmission, including viewer and derivatives. Keep anchors, sensitive paths and mapping private. Track only public-safe evidence. Walk approval for A alone and for old images only. Hold B and the revision respectively.
- Require two eligible labs or report incomplete. Use fresh context per judge and order, neutral labels and a coordinator-only key until ballots lock. Require actual inspection confirmation with regional evidence per requested view and backend. Missing, tied, abstaining, split or reversed votes or shared sessions are inconclusive. Replay #108's missing size confirmation and shared orders as a rejection even with matching picks. Identify native, thumbnail and backend coverage and limit AS-10/12 claims to performed checks.
- Use real distinct baseline and revision images with fixed reference, views and rubric for the walkthrough. An unchanged visible output even under another name keeps iteration two pending. Record expected versus observed routing separately from live votes.
