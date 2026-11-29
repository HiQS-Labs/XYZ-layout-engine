import fs from 'node:fs/promises';
import { NUTRITION_TEXT_IDS, NUTRITION_CONTAINMENT } from '../spike/scene.mjs';
import { resolveIllustration } from '../spike/assets.mjs';
import { invalid, LIMITS, readPinnedPngs, validateFixtureShape } from '../request.mjs';

export const version = '5.0.0';
export const name = 'nutrition';
export const FONT = {
  family: 'Barlow Condensed',
  regular: new URL('../fonts/barlow-condensed/BarlowCondensed-Regular.ttf', import.meta.url),
  bold: new URL('../fonts/barlow-condensed/BarlowCondensed-Bold.ttf', import.meta.url),
};
export const TEXT_IDS = NUTRITION_TEXT_IDS;
export const CONTAINMENT = NUTRITION_CONTAINMENT;

const ITEM_IDS = ['item_1', 'item_2', 'item_3', 'item_4'];
const BENEFIT_IDS = ['benefit_1', 'benefit_2', 'benefit_3', 'benefit_4'];

// Reference-poster scale, relative to the square canvas. The subtitle and
// smaller headline leave room for the leaf to be the primary illustration.
export const CANVAS_SHORTER_SIDE = 1000;
export const TYPE_SCALE_PCT = {
  headline: 0.066,
  subhead: 0.036,
  sectionLabel: 0.023,
  body: 0.019,
};
export const TYPE_SCALE = {
  headline: Math.round(CANVAS_SHORTER_SIDE * TYPE_SCALE_PCT.headline),
  subhead: Math.round(CANVAS_SHORTER_SIDE * TYPE_SCALE_PCT.subhead),
  sectionLabel: Math.round(CANVAS_SHORTER_SIDE * TYPE_SCALE_PCT.sectionLabel),
  body: Math.round(CANVAS_SHORTER_SIDE * TYPE_SCALE_PCT.body),
};
export const DEFAULT_SIZES = {
  header_headline: TYPE_SCALE.headline,
  header_subtitle: TYPE_SCALE.subhead,
  header_caption: TYPE_SCALE.body,
  callout_1_title: TYPE_SCALE.sectionLabel,
  callout_1_text: TYPE_SCALE.body,
  callout_2_title: TYPE_SCALE.sectionLabel,
  callout_2_text: TYPE_SCALE.body,
  ...Object.fromEntries(ITEM_IDS.flatMap(i => [[`${i}_title`, TYPE_SCALE.sectionLabel], [`${i}_caption`, TYPE_SCALE.body]])),
  ...Object.fromEntries(BENEFIT_IDS.map(b => [b, TYPE_SCALE.body])),
  footer_text: TYPE_SCALE.sectionLabel,
  footer_tagline: TYPE_SCALE.body,
};

const EXAMPLE = new URL('../../examples/2026-10-13-nutrition-infographic/', import.meta.url);
const PNG_IDS = [
  'leaf_glow',
  'balance_scale',
  'skip_spike',
  'parfait_jar',
  'snack_container',
  'chicken_wrap',
  'water_bottle',
];
const HERO_SHADOW = 'drop-shadow(0px 6px 8px rgba(242,228,150,0.45))';

// Two-layer directional ground/contact cast shadows (AS-11) from an upper-right corner light source.
const GROUND_SHADOW_SPECS = {
  balance_scale:   { boxW: 280, boxH: 210, contact: { cx: 139, cy: 184, rx: 46, ry: 6.5 }, cast: { cx: 122, cy: 187, rx: 68, ry: 12.5, rot: -4 } },
  skip_spike:      { boxW: 280, boxH: 210, contact: { cx: 142, cy: 194, rx: 62, ry: 7.5 }, cast: { cx: 124, cy: 197, rx: 84, ry: 13.5, rot: -4 } },
  parfait_jar:     { boxW: 160, boxH: 170, contact: { cx: 79,  cy: 155, rx: 41, ry: 6.5 }, cast: { cx: 63,  cy: 158, rx: 58, ry: 12,   rot: -5 } },
  snack_container: { boxW: 160, boxH: 170, contact: { cx: 75,  cy: 152, rx: 45, ry: 7   }, cast: { cx: 58,  cy: 156, rx: 62, ry: 13,   rot: -6 } },
  chicken_wrap:    { boxW: 160, boxH: 170, imgTop: 60, imgHeight: 107, contact: { cx: 72, cy: 153, rx: 44, ry: 6.5 }, cast: { cx: 56, cy: 156, rx: 60, ry: 12, rot: -5 } },
  water_bottle:    { boxW: 160, boxH: 170, contact: { cx: 79,  cy: 162, rx: 25, ry: 5.5 }, cast: { cx: 61,  cy: 164, rx: 46, ry: 10.5, rot: -4 } },
};

function groundShadowUri(id) {
  const s = GROUND_SHADOW_SPECS[id];
  if (!s) return null;
  const { boxW, boxH, contact, cast } = s;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${boxW} ${boxH}" width="${boxW}" height="${boxH}">`,
    '<defs>',
    `<radialGradient id="cast_${id}" cx="50%" cy="50%" r="50%">`,
    '<stop offset="0%" stop-color="#1f2a1c" stop-opacity="0.30"/>',
    '<stop offset="38%" stop-color="#1f2a1c" stop-opacity="0.21"/>',
    '<stop offset="72%" stop-color="#1f2a1c" stop-opacity="0.09"/>',
    '<stop offset="100%" stop-color="#1f2a1c" stop-opacity="0"/>',
    '</radialGradient>',
    `<radialGradient id="contact_${id}" cx="50%" cy="50%" r="50%">`,
    '<stop offset="0%" stop-color="#162014" stop-opacity="0.50"/>',
    '<stop offset="45%" stop-color="#162014" stop-opacity="0.32"/>',
    '<stop offset="78%" stop-color="#162014" stop-opacity="0.10"/>',
    '<stop offset="100%" stop-color="#162014" stop-opacity="0"/>',
    '</radialGradient>',
    '</defs>',
    `<ellipse cx="${cast.cx}" cy="${cast.cy}" rx="${cast.rx}" ry="${cast.ry}" transform="rotate(${cast.rot} ${cast.cx} ${cast.cy})" fill="url(#cast_${id})"/>`,
    `<ellipse cx="${contact.cx}" cy="${contact.cy}" rx="${contact.rx}" ry="${contact.ry}" fill="url(#contact_${id})"/>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export async function validate(fixture) {
  const shape = JSON.parse(await fs.readFile(new URL('../spike/fixture.json', import.meta.url), 'utf8'));
  shape.sections.header.caption = ''; // Only optional delivered text field.
  // The override is optional; preserve strict validation of all other fields.
  if (fixture?.theme?.palette && Object.hasOwn(fixture.theme.palette, 'primaryOverride')) {
    shape.theme.palette.primaryOverride = '';
  }
  validateFixtureShape(fixture, shape);
  if (fixture.width * fixture.height > LIMITS.renderPixels) throw invalid('fixture.width', 'render area exceeds budget');
  return fixture;
}

function text(type, id, content, style, sizes) {
  return {
    type,
    props: {
      id,
      style: { margin: 0, fontSize: sizes[id] ?? DEFAULT_SIZES[id], ...style },
      children: content,
    },
  };
}

const img = (id, src, style) => ({
  type: 'img',
  props: {
    ...(id ? { id } : {}),
    src,
    style: { objectFit: 'contain', ...style },
  },
});

function groundedImg(slotId, assetId, src, { width, height }) {
  const spec = GROUND_SHADOW_SPECS[assetId];
  const shadowUri = groundShadowUri(assetId);
  if (!spec || !shadowUri) return img(slotId, src, { width, height });
  return {
    type: 'div',
    props: {
      style: { position: 'relative', display: 'flex', width, height },
      children: [
        img(null, shadowUri, { position: 'absolute', left: 0, top: 0, width, height }),
        img(slotId, src, {
          position: 'absolute',
          left: 0,
          top: spec.imgTop ?? 0,
          width,
          height: spec.imgHeight ?? height,
        }),
      ],
    },
  };
}

export async function buildScene(fixture, sizes = {}) {
  const s = { ...DEFAULT_SIZES, ...sizes };
  const { palette } = fixture.theme;
  const primaryText = palette.primaryOverride ?? '#2f5d27';
  const { header, hero, items, benefitsPanel, footer } = fixture.sections;
  const pinnedPngs = await readPinnedPngs(EXAMPLE, 'provenance.json', PNG_IDS);
  const budget = { bytes: 0, pixels: 0 };
  const R = async id => (Object.hasOwn(pinnedPngs, id) ? pinnedPngs[id] : resolveIllustration(id, budget));

  const [ornament, heroImage, footerOrnament, footerEnd] = await Promise.all([
    R(header.ornamentId),
    R(hero.illustrationId),
    R(footer.ornamentId),
    R(footer.endIconId),
  ]);
  const calloutImages = await Promise.all(hero.callouts.map(c => R(c.illustrationId)));
  const itemImages = await Promise.all(items.map(i => R(i.illustrationId)));
  const iconImages = await Promise.all(benefitsPanel.map(b => R(b.iconId)));

  const headline = {
    color: primaryText,
    fontWeight: 700,
    textTransform: 'uppercase',
    textAlign: 'center',
    lineHeight: 1.25,
  };
  const body = { color: palette.muted, textAlign: 'center', lineHeight: 1.28 };

  const callout = (c, i) => ({
    type: 'div',
    props: {
      id: c.id,
      style: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 310, marginTop: 81, gap: 6 },
      children: [
        groundedImg(`${c.id}_img`, c.illustrationId, calloutImages[i], { width: 280, height: 210 }),
        text('span', `${c.id}_title`, c.title, { ...headline, letterSpacing: 0.6, maxWidth: 310 }, s),
        text('span', `${c.id}_text`, c.text, { ...body, maxWidth: 185 }, s),
      ],
    },
  });

  return {
    type: 'div',
    props: {
      id: 'canvas',
      style: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: fixture.width,
        height: fixture.height,
        backgroundColor: fixture.theme.background,
        backgroundImage: 'radial-gradient(circle at 50% 44%, #fffef8 0%, #f7f3e3 58%, #ede6cf 100%)',
        fontFamily: FONT.family,
        color: palette.text,
        padding: '16px 24px 16px',
        gap: 10,
      },
      children: [
        {
          type: 'div',
          props: {
            id: 'header',
            style: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 952, gap: 4 },
            children: [
              {
                type: 'div',
                props: {
                  id: 'header_row',
                  style: { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, width: 952 },
                  children: [
                    img(null, ornament, { width: 42, height: 42 }),
                    text('h1', 'header_headline', header.headline, { ...headline, letterSpacing: 1.2, maxWidth: 830 }, s),
                    img(null, ornament, { width: 42, height: 42, transform: 'scaleX(-1)' }),
                  ],
                },
              },
              text('h2', 'header_subtitle', header.subtitle, { color: primaryText, fontWeight: 400, marginTop: -14, letterSpacing: 0.8, textAlign: 'center', lineHeight: 1.2, maxWidth: 860 }, s),
              header.caption ? text('p', 'header_caption', header.caption, { ...body, maxWidth: 640 }, s) : null,
            ],
          },
        },
        {
          type: 'div',
          props: {
            id: 'hero',
            style: { position: 'relative', display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', width: 952, flex: 1, minHeight: 0 },
            children: [
              callout(hero.callouts[0], 0),
              img('hero_img', heroImage, { position: 'absolute', left: 262, top: -34, width: 428, height: 640, filter: HERO_SHADOW }),
              callout(hero.callouts[1], 1),
            ],
          },
        },
        {
          type: 'div',
          props: {
            id: 'lower',
            style: { display: 'flex', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', width: 952 },
            children: [
              {
                type: 'div',
                props: {
                  id: 'items',
                  style: { display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', width: 750 },
                  children: items.map((item, i) => ({
                    type: 'div',
                    props: {
                      id: item.id,
                      style: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 165, gap: 4 },
                      children: [
                        groundedImg(`${item.id}_img`, item.illustrationId, itemImages[i], { width: 160, height: 170 }),
                        text('span', `${item.id}_title`, item.title, { ...headline, letterSpacing: 0.5, maxWidth: 165 }, s),
                        text('span', `${item.id}_caption`, item.caption, { ...body, lineHeight: 1.25, maxWidth: 165 }, s),
                      ],
                    },
                  })),
                },
              },
              {
                type: 'div',
                props: {
                  id: 'benefitsPanel',
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: 14,
                    width: 190,
                    padding: '12px 12px',
                    border: `2px solid ${palette.panelBorder}`,
                    borderRadius: 16,
                    backgroundColor: palette.panelFill,
                  },
                  children: benefitsPanel.map((b, i) => ({
                    type: 'div',
                    props: {
                      id: `${b.id}_row`,
                      style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8 },
                      children: [
                        img(`${b.id}_icon`, iconImages[i], { width: 42, height: 42 }),
                        text('span', b.id, b.text, { color: primaryText, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.3, lineHeight: 1.2, maxWidth: 108 }, s),
                      ],
                    },
                  })),
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            id: 'footer',
            style: {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              width: 940,
              padding: '10px 24px',
              border: `2px solid ${palette.panelBorder}`,
              borderRadius: 999,
              backgroundColor: palette.panelFill,
            },
            children: [
              img(null, footerOrnament, { width: 28, height: 28 }),
              text('span', 'footer_text', footer.bannerText, { color: primaryText, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2.5, lineHeight: 1.2 }, s),
              { type: 'div', props: { style: { width: 2, height: 28, backgroundColor: palette.panelBorder } } },
              text('span', 'footer_tagline', footer.tagline, { color: palette.muted, lineHeight: 1.2 }, s),
              img(null, footerEnd, { width: 24, height: 24 }),
            ],
          },
        },
      ],
    },
  };
}

export { NUTRITION_TEXT_IDS, NUTRITION_CONTAINMENT, validate as validateNutrition, buildScene as buildNutritionScene };
