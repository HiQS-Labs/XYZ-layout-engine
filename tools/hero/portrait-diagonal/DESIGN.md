---
version: alpha
name: Hero portrait-diagonal 1.0.0
description: Web hero with a diagonally clipped copy panel, a portrait subject behind the diagonal and a right-aligned product cutout.
omitted:
  - section: colors
    reason: The consumer owns its palette; the recipe emits geometry only.
  - section: typography
    reason: The consumer owns type; the recipe reserves the copy column and nothing else.
  - section: spacing
    reason: Insets are fluid CSS expressions, not fixed dimensions; they are listed under Layout.
  - section: rounded
    reason: The recipe draws no shapes with corners.
  - section: components
    reason: Markup and components belong to the consumer.
---

# Hero portrait-diagonal 1.0.0

## Overview

A full-bleed web hero for a page that introduces one person and one product. The reader is a
visitor arriving on the page; the takeaway is the headline in the copy panel, supported by the
person and the product. Hierarchy decisions:

1. The copy panel owns the left of the hero and is cut by a diagonal that leans left toward the
   bottom, so the headline reads first and the eye follows the edge toward the product.
2. The portrait subject stands behind the diagonal, partly masked by the panel, which ties the
   person to the copy instead of floating beside it.
3. The product cutout sits in front, bottom right, its visible edge aligned to the same inset as
   the copy, so the two outer edges of the composition mirror each other.

Implementation: [`1.0.0.mjs`](1.0.0.mjs) owns every value below, and
[`compileHeroRecipe`](../../../docs/hero-recipes.md) turns a [fixture](fixture.json) into one scoped
CSS rule. The [reference consumer](example.html) shows the properties in use with placeholder art.

## Layout

Breakpoint `splitAt: 768`. At 768px and wider the hero is a positioned stage; below it the consumer
stacks copy over the product. Preview widths: desktop 1440, tablet 1024, mobile 390.

| Property | Value (defaults) | Role |
|---|---|---|
| `--xyz-hero-inset` | `max(6.4%, 20% - 180px)` | Outer inset shared by the copy and the product's visible edge. |
| `--xyz-hero-copy-inset` | `min(var(--xyz-hero-inset), 50% - 354px)` | Left edge of the copy; pulls in near the breakpoint so a 708px measure still fits. |
| `--xyz-hero-product-width` | `min(50.46%, 22.8% + 354px, 883.2px)` | Product width: 50.46% up to 1280px, slower growth above, capped at 883.2px. |
| `--xyz-hero-product-right` | `calc(var(--xyz-hero-inset) - t / w * var(--xyz-hero-product-width))` | Can be negative so the transparent margin (`t` of `w` pixels) extends past the hero and the visible edge stays on the inset. |
| `--xyz-hero-subject-left` | `calc(57.2% - clamp(59px, 6.64vw, 85px))` | Left edge of the portrait subject. |
| `--xyz-hero-clip` | `polygon(0 0, 63% 0, 43% 100%, 0 100%)` | Clip path of the copy panel. |
| `--xyz-hero-height` | `clamp(450px, 50.78125vw, 650px)` | Hero height; full at 1280px, so 1024px is 80% of it. |
| `--xyz-hero-mobile-product-width` | `112%` | Product width below the breakpoint (bleeds slightly). |
| `--xyz-hero-mobile-product-height` | `60cqi` | Product height below the breakpoint; needs a container ancestor. |

Configurable inputs and their bounds are listed in [docs/hero-recipes.md](../../../docs/hero-recipes.md#portrait-diagonal-100).
The phone layout depends only on the two mobile properties, so desktop and tablet changes never
move it.

## Elevation & Depth

Three layers, back to front: subject, copy panel, product. Depth comes from overlap and the
diagonal mask only. The recipe adds no shadow; a consumer grounding the product cutout follows
AS-11.

## Shapes

One shape: the copy panel's quadrilateral. The diagonal must lean (`topPct` exceeds `bottomPct` by
10 to 30 points); a vertical edge would turn the layout into a plain split.

## Do's and Don'ts

- Do set `container-type: inline-size` on the hero so `60cqi` resolves against the hero width.
- Do read every property with `var()` on the element it positions; percentages then resolve
  against that element's containing block, not the wrapper.
- Do measure the product cutout's transparent right padding from the actual file and put it in
  `artwork`; a wrong value misaligns the product's visible edge.
- Don't add script for layout; the hero is static CSS for visitors.
- Don't edit a published version's values; ship a new version file instead.
