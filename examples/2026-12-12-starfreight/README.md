# Starfreight

Open [the offline cockpit](renders/Starfreight.html) in a browser. The pilot can
fire at a locked target, switch displays and carry goods between two ports.
This is a screen prototype. Shots always score, the ships hold formation and
refreshing the page resets the fictional economy.

![A green Mantis fighter caught between two orange pulses above a blue flight console](renders/intercept.png)

View the [ion beam encounter](renders/ion.png) and [orbital exchange](renders/exchange.png).

| Mode | Keys |
| --- | --- |
| Flight | Space fires, C changes encounter, W changes weapon, T docks |
| Exchange | Up and down select goods, B buys one, S sells one, J jumps ports, T launches |
| Both | R toggles radar and cargo manifest |

Buy ion ore at Vega for 84 credits, jump to Rhea and sell for 116. The selected
quote stays on the right screen in flight. Click the right monitor to dock or
launch, the middle monitor to switch displays or use the buttons under the view.

## Rebuild the recipe

Install the [repository prerequisites](../../README.md#requirements), then run

```sh
node examples/2026-12-12-starfreight/render.mjs
```

The [example recipe](recipe.mjs) defines the 960 × 720 scene and three starting
views. Each starts from the same [fixture](fixture.json). The first opens in
flight, the second selects the next target and the third docks at Vega.
[Cockpit drawing](cockpit.js) and [controls](controls.js) run in Chromium to paint
seven transparent or opaque PNG layers. XYZ Layout Engine composites those
same layers with Playwright and Satori. Both exports require Chromium to paint
the layers first.

The renderer writes both sets of PNGs and the self-contained HTML to
`renders/`. It records SHA-256 hashes in [verification.json](verification.json)
and publishes the interactive file and three Playwright PNGs to
`REVIEW/starfreight/`. Rebuilding runs offline and spends no generation credits.
This recipe lives in the example folder and runs through its own entry point.

## Swap parts

Edit the fixture, then rerun the command above. For a first variation, set
`centerDisplay` to `"cargo"` and the first encounter's `weapon` to `"ION"`.
The cockpit will open with a cargo manifest and blue beams.

- Change score, shield, drive, cargo, prices and the initial centerDisplay
  (`radar` or `cargo`) in the fixture. Keep the three goods aligned with cargo
  and each port's prices. The layout accommodates short uppercase names.
- Replace PNGs in assets using lowercase filenames. The 480 × 360 cockpit shell
  needs the same monitor locations or a corresponding adjustment to monitor()
  and instruments() in cockpit.js. Positions use a 480 × 360 grid.
- Each encounter selects a craft, range, formation, score and starting weapon
  (`PULSE` or `ION`). Edit the ordered layers to hide or reorder a component.
  The bitmap lettering, shots, console, sight and scanner are drawn locally.
  The [five source illustrations](assets/provenance.json) are original AI
  artwork generated through Higgsfield Nano Banana 3 for 2.5 credits.

## Visual review

The pilot sees the target first, then the scanner, then the right-hand quote.
Blue identifies hardware, green tracks status and orange marks credits and
pulse fire. AS-1, AS-3, AS-4 and AS-14 avoid a title banner and dashboard cards.
The three screens belong to the ship. AS-2 glow is limited to emissive effects.
AS-5 uses an original 5 × 7 alphabet to preserve pixel strokes.

AS-12 is adapted for a game viewport. At S = 720 the two cap heights are
14 px (1.94%) and 28 px (3.89%), a 2:1 ratio. There is no editorial headline
(0% width), so the headline width, 4:1 ratio and three-cap illustration target
do not apply. The 720 px space plate fills the frame. There are no paired icon
labels. At 960 × 720, 400 px wide and one-third size (320 px), both Playwright
and Satori retain the target, shot direction and illuminated instruments.
Fine cockpit labels are difficult to read in thumbnails. Use desktop size
for trading.
