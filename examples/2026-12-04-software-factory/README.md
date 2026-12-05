# Example: XYZ Forge Software Factory

A 2400×1660 public explainer diagram of the XYZ Forge governed software factory, adapted from [`examples/2026-10-09-rag-system/`](../2026-10-09-rag-system/) using the repository's shared Satori (`@resvg/resvg-js`) and Playwright/Chromium renderers and vendored Barlow Condensed typography.

![XYZ Forge Software Factory diagram](renders/software-factory.png)

The diagram is a **schematic public simplification**: real runs preserve explicit human approvals, safety gates, budgets, and stop on unknown outcomes rather than running unattended. All twelve icons (nine main-line conveyor stations plus three off-line recovery tools) are hand-drawn SVG; no images were generated and nothing was uploaded.

## Design direction

Tracking issue [#113](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/113).

The audience is a semi-technical reader evaluating XYZ Forge. The shift follows three illustrative issues through a common set of gates. What matters is whether the next operator can resume with the same evidence, holds, and owners. Daily Planner’s Daily Work Ledger surfaces unfinished work and potential checkout collisions at the start of day. The operator chooses the batch and its limits before Conveyor prepares it.

Use solid drafting paper and steel rails, with vermilion for held work and human authorization. Keep the 2400 × 1660 canvas and vendored Barlow Condensed. For S = min(width, height) = 1660:

| Role | % of S | px |
|---|---:|---:|
| Headline | 9.22% | 153 |
| Phase and station titles | 3.19% | 53 |
| Section and status labels | 2.59% | 43 |
| Body | 2.29% | 38 |

1. **Lead the eye to the shift record.** Give the end-of-day outcomes, evidence and next owners a full-width panel.
2. **Show one shared conveyor.** Number the builds in the Jog station, and mark exact-commit approval between PR handoff and the authorized receiver.
3. **Keep the two feedback paths secondary.** Route one dashed line back through pickup for stale work and another from closeout to the next start of day. Keep recovery tools outside the belt.

## Reproduce locally

From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium  # if the pinned Chromium is missing
node examples/2026-12-04-software-factory/render-diagram.mjs
```

The renderer writes both PNGs and the HTML viewer under `renders/`, plus the tagged PDF, accessibility receipt, and geometry receipt beside the fixture. It publishes both PNGs, the viewer, and the PDF to `REVIEW/software-factory/` and updates `REVIEW/index.html`.

## Verification

Satori and Chromium passed at 2400 × 1660 with 12 separate hand-drawn SVG icons, 47 unique text IDs, and zero overflow, overlap, or containment findings. The renderer also checked font loading and unsupported glyphs. The tagged PDF passed all 12 checks, including reading order, figure alt text, AA contrast (minimum 5.15:1), and paint parity (0 of 3,984,000 pixels differed).

| Red control on a throwaway copy | Exit | Named finding |
|---|---:|---|
| Extend the Conveyor description beyond its section | 1 | `conveyor_desc` with `text escapes its container` in both backends. |
| Remove the selected-issue icon | 1 | `no icon drawn for stage issue` |
| Move the Chromium subtitle box to `x = W + 10` | 1 | `subtitle` with `text outside canvas`. |

The temporary copies were removed and the original reran to PASS.

`utils/pdda/pdda.sh run` exited 0 in observe mode with 0 errors and 43 existing warnings (10 issue/doc sync, 33 governance references). The optional LLM readiness check skipped.

## AS rule report

- **AS-1–8.** One strip opens the shift, five stations share one conveyor, and a full-width dark shift record holds the three outcomes. Shaped SVG icons depict actual work. Steel marks ordinary flow, vermilion marks exceptional transitions, and the return arrows connect the next action to the work that needs it. The fixed eight-hour span frames a fictional shift with no measured throughput.
- **AS-9, AS-11 and AS-14.** The art uses flat hand-drawn SVGs, solid surfaces, one border or rule treatment, and no image prompts, shadows, nested cards, side stripes, or empty plates.
- **AS-10 and AS-13.** I inspected both PNGs at native 2400 × 1660, one-third scale (800 px wide), 400 px, and 333 px. I tightened wrapped captions and promoted the issue markers above the station titles. The headline, single delivery belt, and dark shift record stay distinct at thumbnail size. Longer captions may need zoom at 400 px and 333 px.
- **AS-12.** The 153 px headline is 9.22% of S and spans 54.9% of canvas width. The 38 px body is 2.29% of S and yields a 4.03:1 headline-to-body ratio. The body exceeds the nominal 2.2% range for phone legibility. Four sizes are used. The 304 px shift record is 2.84× the 107.1 px headline cap height, within the 321.3 px individual graphic limit. Perimeter connector lines span phases. The smallest title-to-icon size ratio is 86%.

## Bet and limits

A reader should be able to tell, after ten seconds, that C kept moving while B was held and that the shift record gives B's next step and owner. A slower read should distinguish exact-commit QA from exact-commit landing approval. The failure mode is reading the issue labels as parallel builds or the eight-hour frame as a throughput target. Reversibility is **Easy** because the change is confined to the example and its documentation. The proposed cold-read test and human workflow, visual, and screen-reader reviews are pending. Verification is scoped to the example and PDDA.
