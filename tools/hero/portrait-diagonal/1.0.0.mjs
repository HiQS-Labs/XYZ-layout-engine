// Hero recipe portrait-diagonal@1.0.0: the single owner of this hero layout's rules.
//
// A published version is immutable. Any change to a value, bound or output below ships as a new
// version file beside this one (1.1.0 for a new optional input, 2.0.0 for changed geometry) and a new
// entry in tools/hero/compile.mjs; consumers pin the version in their fixture.
//
// Layout summary (docs/hero-recipes.md has the full table): a copy panel on the left is cut by a
// diagonal clip, a portrait subject sits behind the diagonal, and a product cutout is aligned to the
// right inset after its transparent right padding is subtracted. Below `splitAt` the consumer stacks
// the layout and sizes the product with the two mobile properties.
//
// No node:* imports: this module stays usable in any ESM runtime.

// The viewport width at which the hero reaches its maximum height; the vw slope is derived from it,
// so a 1024px viewport is always 80% of the 1280px height.
const HEIGHT_REFERENCE_WIDTH_PX = 1280;

const deepFreeze = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') deepFreeze(v); return Object.freeze(o); };

export default deepFreeze({
  family: 'hero',
  recipe: 'portrait-diagonal',
  version: '1.0.0',
  selector: '.xyz-hero--portrait-diagonal',
  splitAt: 768,
  previewWidths: { desktop: 1440, tablet: 1024, mobile: 390 },

  // Integer inputs only. A leaf is { min, max, default? }; a leaf without a default is required.
  // A group is { optional?, fields }. Nothing here accepts a string, so no input can carry CSS.
  inputs: {
    artwork: {
      fields: {
        sourceWidthPx: { min: 64, max: 8192 },
        transparentRightPx: { min: 0, max: 4096 },
      },
    },
    design: {
      optional: true,
      fields: {
        diagonal: {
          optional: true,
          fields: {
            topPct: { min: 55, max: 70, default: 63 },
            bottomPct: { min: 35, max: 50, default: 43 },
          },
        },
        heightPx: {
          optional: true,
          fields: {
            min: { min: 360, max: 600, default: 450 },
            max: { min: 480, max: 800, default: 650 },
          },
        },
        mobileProduct: {
          optional: true,
          fields: {
            widthPct: { min: 90, max: 130, default: 112 },
            heightCqi: { min: 40, max: 80, default: 60 },
          },
        },
      },
    },
  },

  // Rules that span more than one input. Runs only after every field passed its own bounds.
  check({ artwork, design }) {
    const errors = [];
    if (artwork.transparentRightPx * 2 > artwork.sourceWidthPx) {
      errors.push({ path: 'artwork.transparentRightPx', message: `must be at most half of artwork.sourceWidthPx (${Math.floor(artwork.sourceWidthPx / 2)})` });
    }
    const lean = design.diagonal.topPct - design.diagonal.bottomPct;
    if (lean < 10 || lean > 30) {
      errors.push({ path: 'design.diagonal', message: `topPct must exceed bottomPct by 10 to 30 points (got ${lean})` });
    }
    // min <= 80% of max keeps the 1024px preview on the vw slope, at 80% of the 1280px height.
    if (design.heightPx.min * 5 > design.heightPx.max * 4) {
      errors.push({ path: 'design.heightPx.min', message: `must be at most 80% of design.heightPx.max (${Math.floor(design.heightPx.max * 4 / 5)})` });
    }
    return errors;
  },

  // Custom properties in output order. Values stay raw (unresolved percentages, var() references) so
  // they resolve on the consuming node that reads them with var(), not on the wrapper.
  properties({ artwork, design }) {
    const { sourceWidthPx: w, transparentRightPx: t } = artwork;
    const { diagonal: d, heightPx: h, mobileProduct: m } = design;
    // max * 100 / 1280 = max * 5 / 64: a dyadic fraction, so the decimal string is exact.
    const vw = String(h.max * 100 / HEIGHT_REFERENCE_WIDTH_PX);
    return [
      ['--xyz-hero-inset', 'max(6.4%, 20% - 180px)'],
      ['--xyz-hero-copy-inset', 'min(var(--xyz-hero-inset), 50% - 354px)'],
      ['--xyz-hero-product-width', 'min(50.46%, 22.8% + 354px, 883.2px)'],
      ['--xyz-hero-product-right', `max(1%, var(--xyz-hero-inset) - ${t} / ${w} * var(--xyz-hero-product-width))`],
      ['--xyz-hero-subject-left', 'calc(57.2% - clamp(59px, 6.64vw, 85px))'],
      ['--xyz-hero-clip', `polygon(0 0, ${d.topPct}% 0, ${d.bottomPct}% 100%, 0 100%)`],
      ['--xyz-hero-height', `clamp(${h.min}px, ${vw}vw, ${h.max}px)`],
      ['--xyz-hero-mobile-product-width', `${m.widthPct}%`],
      ['--xyz-hero-mobile-product-height', `${m.heightCqi}cqi`],
    ];
  },
});
