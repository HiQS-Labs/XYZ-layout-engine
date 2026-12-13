# Starfreight

## Arcade demo

Open [Starfreight-Demo.html](renders/Starfreight-Demo.html) locally in a browser.
The silent demo starts automatically, accepts no input and loops every 30 seconds.
It runs entirely in JavaScript with Canvas 2D. All artwork is embedded.

| Seconds | Flight |
| --- | --- |
| 0–3 | Title over a three-speed starfield |
| 3–11.4 | Hornet flyby, Mantis and Hornet intercepts, incoming plasma and shield damage |
| 11.4–13.4 | Blue warp tunnel opens into the asteroid belt |
| 13.4–18.15 | Banking through moving asteroids, two shield collisions and flying debris |
| 18.15–20.55 | Green warp tunnel opens onto Vega station |
| 20.55–30 | Station approach, hangar entry and docking clamps |

[demo.js](demo.js) uses the animation timestamp to project sprites, draw
the HUD and time the encounters. A seeded generator creates seven shaded rock
sprites at startup. Enemy shots follow scripted trajectories. Each rock is
checked against the ship's path as it crosses the front of the shield.
During each jump the center monitor shows warp progress. The next sector
replaces the previous one behind the tunnel before the exit opens.
The loop shares the cockpit bitmap, pixel alphabet and monitor geometry with the stills.
Edit the encounter timings and path in that file, then rebuild as below.

The left gauge starts at 92. Three pink plasma bolts cost 10 points each.
Two rocks take another 16 each, leaving 30 at docking. A blue ripple marks
the impact and the HUD shows the source and loss. The gauge turns amber at
55 and red at 30. Damage is calculated from elapsed time so a skipped frame
cannot skip a hit. The next flight starts with the fixture's original shield.

## Interactive mockups

Open [the offline cockpit](renders/Starfreight.html) in a browser. The pilot can
fire at a locked target, switch displays and carry goods between two ports.
This is a screen prototype. Shots always score, the ships hold formation and
refreshing the page resets the fictional economy.

![A green Mantis fighter caught between two orange pulses above a blue flight console](renders/intercept.png)

View the [ion beam encounter](renders/ion.png), [orbital exchange](renders/exchange.png),
[docking approach](renders/docking.png) and [asteroid field](renders/asteroids.png).

| Mode | Keys |
| --- | --- |
| Flight | Space fires, C changes encounter, W changes weapon, T docks |
| Exchange | Up and down select goods, B buys one, S sells one, J jumps ports, T launches |
| Navigation | D shows final approach, A shows the asteroid belt, F returns to combat, T opens trade |
| All views | R swaps the center instrument and cargo manifest |

Buy ion ore at Vega for 84 credits, jump to Rhea and sell for 116. The selected
quote stays on the right screen in flight. Click the right monitor to dock or
launch, the middle monitor to switch displays or use the buttons under the view.

## Rebuild the recipe

Install the [repository prerequisites](../../README.md#requirements), then run

```sh
node examples/2026-12-12-starfreight/render.mjs
```

The [example recipe](recipe.mjs) defines the 960 × 720 scene and five starting
views. Each starts from the same [fixture](fixture.json). The first opens in
flight, the second selects the next target and the third docks at Vega.
The last two are static navigation mockups. The docking sight follows the
hangar centerline. Amber brackets mark the three rocks on the belt scanner.
Edit `routes` to change speed, distance, aim and the hazard coordinates.
Each navigation background is a 480 × 270 plate offset 12 pixels upward
behind the same cockpit. Coordinates use the visible cockpit grid.
[Cockpit drawing](cockpit.js) and [controls](controls.js) run in Chromium to paint
seven transparent or opaque PNG layers. XYZ Layout Engine composites those
same layers with Playwright and Satori. Both exports require Chromium to paint
the layers first.

The renderer writes both sets of PNGs and the self-contained HTML to
`renders/`. It records SHA-256 hashes in [verification.json](verification.json)
and publishes the demo, interactive file and five Playwright PNGs to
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
  The [seven source illustrations](assets/provenance.json) are original AI
  artwork generated through Higgsfield Nano Banana 3 for 3.5 credits total, including 1 credit for the two navigation views.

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

The arcade title uses 56 px caps (7.78% of S) across about 55% of the screen.
The three sizes give a 4:1 title-to-instrument ratio. The cockpit fills the
viewport throughout the flight. Review the moving demo in a browser, as the
two still-image backends only export the five mockups.
