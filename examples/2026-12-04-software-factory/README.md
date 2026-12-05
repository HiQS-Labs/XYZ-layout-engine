# Example: XYZ Forge Software Factory

A 2400×1660 public explainer diagram of the XYZ Forge governed software factory, adapted from [`examples/2026-10-09-rag-system/`](../2026-10-09-rag-system/) using the repository's shared Satori (`@resvg/resvg-js`) and Playwright/Chromium renderers and vendored Barlow Condensed typography.

![XYZ Forge Software Factory diagram](renders/software-factory.png)

The diagram is a **schematic public simplification**: real runs preserve explicit human approvals, safety gates, budgets, and stop on unknown outcomes rather than running unattended. All twelve icons (nine main-line conveyor stations plus three off-line recovery tools) are hand-drawn SVG; no images were generated and nothing was uploaded.

## Design direction

Tracking issue [#113](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/113).

- **Audience & takeaway (AS-1):** Semi-technical engineering leaders and developers encountering XYZ Forge publicly. One takeaway: XYZ Forge moves selected GitHub issues along a delivery line with distinct preparation, serial execution, independent verification, and separately authorized landing. A side lane shows how stalled work can resume.
- **Visual direction (AS-2, AS-3, AS-5):** Industrial daylight manufacturing schematic on solid warm drafting paper (`#F5F2EB`) with crisp white stage cards (`#FFFFFF`, `2px` border, `12px` radius, zero shadows, zero gradients/glows), deep steel-slate rails (`#2C3B4B`), and one Forge Vermilion accent (`#B53D1D`, WCAG `5.15:1` on paper, `5.75:1` on white) reserved exclusively for human approval boundaries, the stale-prep Conveyor refresh loop, and active directional markers.
- **S-based type scale (AS-12, `S = min(2400, 1660) = 1660`, Barlow Condensed):**

| Role | % of S | Computed px | Weight | Usage |
|---|---:|---:|---|---|
| Headline | 9.22% | 153 px | Bold | Title |
| Subhead and main stations | 3.19% | 53 px | Regular / bold | Subtitle and main station titles |
| Section headings | 2.59% | 43 px | Bold | Lanes, station order, approval and recovery labels |
| Body | 2.29% | 38 px | Regular / bold | Station copy, connector labels and footer |

- **Three hierarchy decisions (AS-4):**
  1. **Main delivery conveyor dominates (`01`–`09`):** Two connected left-to-right runs of solid white bordered station cards linked by a continuous mechanical double-rail conveyor track occupy the central ~50% of canvas height, with `53 px` bold titles and `64×64` hand-drawn stage icons.
  2. **Explicit human authorization boundary sits at the center of Row 2 (`x = 1200`):** A wide `280 px` gated crossing between `07 PR Handoff` (where live-repository Flywheel ends) and `08 Merge & Reconcile` (accent-framed separately authorized receiver) marks the exact-head approval required for landing.
  3. **Recovery & feedback stay visually subordinate:** `Workhorse`, `Anti-Stall`, and `Unstuck` sit unboxed (AS-3) in a hairline-divided workbench strip beneath the main line with smaller `50×50` icons and `43 px` titles, clearly labeled as off-line interventions rather than sequential phases; the `Conveyor` stale-prep refresh loop and `Radar` next-cycle return travel as dashed perimeter rails so they never compete with forward main-line cards.

## Reproduce locally

From the repository root, run:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium  # once, if the pinned Chromium is missing
node examples/2026-12-04-software-factory/render-diagram.mjs
```

The renderer writes both PNGs and the HTML viewer under `renders/`, the PDF and verification receipts beside the fixture, and the regenerable SVG alongside them. The PNGs, viewer, and tagged PDF are also published to `REVIEW/software-factory/`, listed in `REVIEW/index.html`.

## Verification

The run exited 0 after printing `PASS: 12 separate icon nodes; 52 text ids present and unique; 2400x1660 in both backends; AS-12 sizes 153/53/43/38 px; text and icons inside canvas and cards in Satori and Chromium; no text overflow or overlap.` The renderer also checked the vendored font load and missing glyphs.

The tagged PDF printed `PDF PASS` with all 12 checks passing, including structure, reading order, figure alt text, AA text contrast (minimum 5.15:1), and paint parity (0 of 3,984,000 pixels differed from the plain PDF). The accessibility JSON records the check results.

| Red control on a throwaway copy | Exit | Named finding |
|---|---:|---|
| Extend the Conveyor description beyond its station | 1 | Satori and Chromium reported `conveyor_desc` with `text escapes its container`. |
| Remove the selected-issue icon entry | 1 | `no icon drawn for stage issue` |
| Set the Chromium subtitle box to `x = W + 10` | 1 | Chromium reported `subtitle` with `text outside canvas`. |

The control copies were deleted and the original recipe reran to PASS.

`utils/pdda/pdda.sh run` exited 0 in observe mode with 0 errors and 43 warnings on existing issue/doc sync (10) and governance references (33). The optional LLM readiness check skipped because `PDDA_LLM_BIN` was unset.

## AS rule report

- **AS-1 through AS-8.** The delivery line drives the layout. Solid colors and a single vermilion accent identify approval, the stale-preparation return, and directional emphasis. Cards represent stations. Rules and whitespace group the operating limits and recovery tools. Icons depict station work. The footer names the schematic and retains the operating limits, with no performance claims.
- **AS-9 and AS-11.** The art consists of flat, hand-drawn SVGs. Image prompts and 3D shadows were unnecessary.
- **AS-10 and AS-13.** I inspected both PNGs at 2400×1660, at native one-third scale (800 px wide), at 400 px phone width, and at 333 px thumbnail width. Shorter copy, stronger return arrows, and extra bottom padding in stations addressed the main problems. The headline, delivery lanes, and recovery strip stayed distinct at thumbnail size. At 400 px, longer station descriptions are small. At 333 px they may need zoom.
- **AS-12.** The 153 px headline is 9.22% of S; Chromium measured its text at 54.9% of canvas width. The 38 px body is 2.29% of S and the headline-to-body ratio is 4.03:1. The body exceeds the nominal 2.2% range to improve phone readability. The four sizes are 153/53/43/38 px. A 258 px station is 2.41× the 107.1 px headline cap height, within the 321.3 px ceiling for individual graphics. Connector routes span stations by design. The smallest icon-to-label pairing is a 53 px label on a 64 px icon (82.8%).
- **AS-14.** The scene uses flat station containers with one border treatment, no nested cards, shadows, side stripes or empty decorative plates. The connector layer, group rules and dividers mark relationships.

## Bet and limits

The two-row conveyor and visible clearance at the approval gate should let a first-time reader follow the delivery line and identify where Flywheel stops. The failure mode is mistaking a dashed loop for a delivery stage or reading QA as merge authorization. Reversibility is **Easy** because the recipe and exports are self-contained. Human visual, workflow and screen-reader review remain pending. Local verification covers the recipe and PDDA; the broader mutation-heavy suite was outside this example-only change.
