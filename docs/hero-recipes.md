# Hero recipes

The hero family turns a small JSON fixture into one scoped CSS rule of custom properties. The
recipe version owns the layout rules; the consuming site owns markup, palette and type and reads the
properties with `var()`. Compilation happens at development time: visitors get static CSS, no
script.

Hero recipes are separate from the image recipe catalog (`tools/catalog.mjs`): they emit CSS for a
web page rather than rendering an image, so they do not go through the render pipeline or its
catalog digests.

## Use it

From another repository, link the engine as described in the README
(["Using the engine from another repository"](../README.md#using-the-engine-from-another-repository)):

```js
import { compileHeroRecipe } from 'xyz-layout-engine';

const hero = compileHeroRecipe({
  family: 'hero',
  recipe: 'portrait-diagonal',
  version: '1.0.0',
  artwork: { sourceWidthPx: 648, transparentRightPx: 69 },
});
// hero.css        -> ".xyz-hero--portrait-diagonal { --xyz-hero-inset: ...; ... }\n"
// hero.splitAt    -> 768
// hero.previewWidths -> { desktop: 1440, tablet: 1024, mobile: 390 }
```

From this checkout, for a quick look:

```sh
node tools/hero/cli.mjs tools/hero/portrait-diagonal/fixture.json         # full result as JSON
node tools/hero/cli.mjs tools/hero/portrait-diagonal/fixture.json --css   # the CSS rule only
```

Write `hero.css` into the consumer's stylesheet (or serve it beside it), add the recipe class to the
hero wrapper, and position the hero's parts with `var(--xyz-hero-…)`.
[`tools/hero/portrait-diagonal/example.html`](../tools/hero/portrait-diagonal/example.html) is a
static reference consumer with placeholder art.

## Contract

`compileHeroRecipe(fixture)` is synchronous, pure and deterministic: the same fixture always yields
the same strings, with no clock, randomness, file or network access, and the fixture is never
modified. The compiler and recipe modules import nothing from Node, so they run in any ESM runtime.

**Input**: a plain object with `family: "hero"`, `recipe`, an exact `version` string, `artwork`, and
an optional `design`. Every value under `artwork` and `design` is an integer within the recipe's
bounds. Unknown keys, strings, fractions and out-of-range numbers are rejected, so a fixture cannot
carry CSS or code.

**Output**: a new plain object each call.

| Key | Meaning |
|---|---|
| `family`, `recipe`, `version` | The resolved recipe identity. |
| `splitAt` | Viewport width (px) where the desktop layout starts; below it the consumer stacks. |
| `previewWidths` | `{ desktop, tablet, mobile }` widths (px) a live preview should show. |
| `css` | One rule, `.xyz-hero--<recipe> { … }`, holding only custom properties, ending in a newline. |

Property values stay raw (unresolved percentages and `var()` references), so a percentage resolves
against the element that reads it, not the wrapper that declares it.

An invalid fixture throws an `Error` named `HeroRecipeError`. The compiler checks the fixture's
identity and top-level keys first, then individual fields, then relationships between fields.
It stops at the first failing stage. The `errors` array contains that stage's `{ path, message }`
entries, and `message` joins them. A live preview should revalidate after edits because fixing a
field can reveal another problem, such as right padding greater than half the artwork width.

## Versions

A published version never changes. A new optional input ships as a minor version (`1.1.0`), changed
geometry as a major version (`2.0.0`), each as a new file in the recipe folder registered in
`tools/hero/compile.mjs`. Fixtures pin the exact version; there is no "latest".

## portrait-diagonal 1.0.0

A copy panel cut by a diagonal, a portrait subject behind it and a product cutout in front. Layout
rules, roles and do's and don'ts: [DESIGN.md](../tools/hero/portrait-diagonal/DESIGN.md).

| Input | Bounds | Default | Effect |
|---|---|---|---|
| `artwork.sourceWidthPx` | 64–8192 | required | Pixel width of the product cutout file. |
| `artwork.transparentRightPx` | 0–4096, at most half of `sourceWidthPx` | required | Transparent columns at the cutout's right edge; cancelled so the visible edge meets the inset. |
| `design.diagonal.topPct` | 55–70 | 63 | Where the diagonal meets the top edge (% of hero width). |
| `design.diagonal.bottomPct` | 35–50 | 43 | Where it meets the bottom edge; `topPct − bottomPct` must be 10–30. |
| `design.heightPx.min` | 360–600, at most 80% of `max` | 450 | Smallest hero height. |
| `design.heightPx.max` | 480–800 | 650 | Largest hero height, reached at a 1280px viewport. |
| `design.mobileProduct.widthPct` | 90–130 | 112 | Product width below `splitAt` (% of hero width). |
| `design.mobileProduct.heightCqi` | 40–80 | 60 | Product height below `splitAt` (`cqi` of the hero container). |

The 80% bound on `heightPx.min` keeps the tablet preview (1024px) on the fluid slope, at 80% of the
1280px height. Changing the diagonal or heights changes how much of the subject the panel masks:
check all three preview widths after personalizing.

Measured with the reference consumer (Playwright Chromium, placeholder 3:4 subject box, default
inputs): the hero is 650px tall at 1280 and 1440, 520px at 1024 (80%) and 450px at 768–800; the
product's visible right edge lands exactly on the inset (108px at 1440, 65.5px at 1024); the panel
covers about 10% of the 3:4 subject box at every desktop and tablet width; at 390 the product is
436.8px wide (112%) and 234px tall (60cqi) with no horizontal page scroll. The masked share of a real
subject depends on its artwork's own margins.
