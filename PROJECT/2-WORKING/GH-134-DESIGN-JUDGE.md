---
gh_issue: 134
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/134
title: "Add /design-judge for two independent reference-to-output feedback rounds"
status: Active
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
| Intake, rating and design recorded | Review the plan before editing skills |

## Decision and evidence

At main 5bb6a5d, README → skills/style-calibration/SKILL.md step 4 already requires independent, reversed blind comparisons of recipe versions. PR #111 does not cover standalone reference/current feedback or choose views, labs or rounds. PROJECT/4-MISC/GH-108-STYLE-CALIBRATION-RESULT.md records a judge who did not confirm both sizes. The October graph is stale, so checked tracked skill sources directly. Reference intake routes to calibration. No rendering code changes.

Triangulate → recon-lite + falsify. A prompt-only skill can require evidence the host can supply and refuse unsupported comparisons. A link alone still leaves scope and iteration count unspecified. Easy reversal by reverting the skill and links. The risk is false consensus from missing views or biased judges. No new dispatcher, model configuration, global install, renderer, automatic upload, publication or change to #108 acceptance. Checkout manifest GH-134 is private.

2026-12-12 · rated 55/35/50/85. Requested reusable review saves manual setup, with recoverable feedback errors, neutral appeal and low implementation cost. GitHub calibration search and #108 comments show the November 29 pilot in Nov 29–Dec 12, no comparable incident identified Nov 15–28. #112 tracks landing. Reopenings and private runs incompletely observed, trend unknown.

## Implementation and acceptance

1. Add skills/design-judge/SKILL.md and link from README and style-calibration. Keep durable guide/recipe acceptance with style-calibration. Ask desktop, mobile or both unless specified. Require matched reference and output per scope, fixed criteria, actual dimensions and authorization before model transmission. Missing mobile must block a both-view claim.
2. Resolve the strongest available vision model per lab at runtime, preferring Astra, Fable, Carbon, GLM 5.4 Max and Kimi K3.1 Pro as a pool for two distinct labs. Require two fresh independent judges, no author ballot, blind order reversal, explicit view evidence and conservative handling of missing or conflicting ballots. One lab cannot pass.
3. Default to two feedback iterations per cycle. Diagnose current against reference, prioritize evidence-linked fixes, obtain a real revision via authorized edits or handoff, then rejudge against the same anchor with blinded old/new comparison. Distinguish order swaps from iterations. No revision means pending, never repeat identical inputs for credit. Report regressions, residual gaps and stop reason.
4. Walk from README with both views and a missing-view control, check incomplete or reversed votes, links and frontmatter. Record under TESTS-RESULTS/2026-12-12+GH-134/. Documentation walkthrough only, no live provider calls, new tests, runners or CI. Run existing pnpm test and utils/pdda/pdda.sh run after final QA.
