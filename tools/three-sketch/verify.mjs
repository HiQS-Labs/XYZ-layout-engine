// Standalone offline verification runner for tools/three-sketch (V1–V5).
// NOTE: Placed outside any test/ directory and not named *.test.mjs,
// strictly preserving test-budget.json (1 test file, 4 canaries).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import child_process from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { ASPECT_RATIOS } from '../asset-gen-spike/core/nano-banana.mjs';
import { decodeRgba8, decodeMaskPng } from '../asset-gen-spike/core/png.mjs';
import { inspectPng } from '../spike/assets.mjs';
import { launchPlaywright } from '../render.mjs';
import { reviewRoot, rebuildIndex } from '../review.mjs';

import {
  FULL_FRAME_DIAGONAL_MM,
  SketchValidationError,
  validateSketch,
  classifyLensCategory,
  computeSensorGate,
  computeCameraBasis,
  solveCamera,
  projectWorldPoint,
  projectWorldAABB
} from './core/camera-sketch.mjs';

import {
  createOfflineSketchContext,
  validateOutDirAndReviewDestination,
  renderSketchObject,
  renderSketchFile
} from './node/render-sketch.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

console.log('=== V1: Pure-ESM Core Scan & In-Browser Offline Aspect/Dimension Admission ===');
const coreDir = path.join(__dirname, 'core');
const coreFiles = fs.readdirSync(coreDir).filter(f => f.endsWith('.mjs'));
assert(coreFiles.length >= 1, 'Expected at least 1 core ESM module in tools/three-sketch/core/');

for (const file of coreFiles) {
  const content = fs.readFileSync(path.join(coreDir, file), 'utf8');
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('//') || line.startsWith('/*') || line.startsWith('*')) continue;
    assert(!/from\s+['"]node:/.test(line), `${file}:${i + 1} contains node:* import: ${line}`);
    assert(
      !/from\s+['"](fs|path|os|crypto|child_process|url|zlib)['"]/.test(line),
      `${file}:${i + 1} contains unadorned Node built-in import: ${line}`
    );
    assert(!/\brequire\s*\(/.test(line), `${file}:${i + 1} contains require(): ${line}`);
    assert(!/\bprocess\./.test(line), `${file}:${i + 1} contains process.* reference: ${line}`);
    assert(!/\bBuffer\b/.test(line), `${file}:${i + 1} contains Buffer reference: ${line}`);
  }
}

const browser = await launchPlaywright();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'three-sketch-verify-'));

try {
  // V1 in-browser evaluation inside offline synthetic-origin closure
  const v1Session = await createOfflineSketchContext(browser, { width: 512, height: 512 });
  try {
    const browserV1 = await v1Session.page.evaluate(() => {
      const core = window.__threeSketchCore;
      const mk = canvas => ({
        id: 'v1-check',
        canvas,
        camera: { focalLengthMm: 35, distance: 5 },
        objects: [{ id: 'cube', type: 'box', size: [1, 1, 1] }]
      });
      const ok45 = core.validateSketch(mk({ aspect_ratio: '4:5', long_side: 1000 })).canvas;
      const ok45Default = core.validateSketch(mk({ aspect_ratio: '4:5' })).canvas;
      const okId128 = core.validateSketch({ ...mk({ width: 256, height: 256 }), id: 'a'.repeat(128) }).id;
      const expectReject = fn => {
        try {
          fn();
          return false;
        } catch {
          return true;
        }
      };
      return {
        ok45,
        ok45Default,
        okId128Len: okId128.length,
        rejectsId129: expectReject(() => core.validateSketch({ ...mk({ width: 256, height: 256 }), id: 'a'.repeat(129) })),
        rejects1to8At128: expectReject(() => core.validateSketch(mk({ aspect_ratio: '1:8', long_side: 128 }))),
        rejectsOddLongSide: expectReject(() => core.validateSketch(mk({ aspect_ratio: '1:1', long_side: 1001 }))),
        rejectsBadAlias: expectReject(() => core.validateSketch(mk({ aspect_ratio: '7:5', long_side: 1000 }))),
        rejectsSmallExplicit: expectReject(() => core.validateSketch(mk({ width: 32, height: 128 })))
      };
    });
    assert.equal(browserV1.ok45.width, 800);
    assert.equal(browserV1.ok45.height, 1000);
    assert.equal(browserV1.ok45Default.width, 820, 'Omitted long_side on 4:5 must default to 820x1024');
    assert.equal(browserV1.ok45Default.height, 1024, 'Omitted long_side on 4:5 must default to 820x1024');
    assert.equal(browserV1.okId128Len, 128, '128-character safe scene ID must pass');
    assert.equal(browserV1.rejectsId129, true, '129-character scene ID must fail closed');
    assert.equal(browserV1.rejects1to8At128, true, '1:8 at long_side 128 (16x128) must fail shared >=64 gate');
    assert.equal(browserV1.rejectsOddLongSide, true, 'odd long_side 1001 must fail closed');
    assert.equal(browserV1.rejectsBadAlias, true, 'non-canonical aspect_ratio must fail closed');
    assert.equal(browserV1.rejectsSmallExplicit, true, 'explicit side < 64 must fail closed');
    assert.equal(v1Session.blockedRequests.length, 0, 'normal V1 load must have 0 blocked requests');
  } finally {
    await v1Session.context.close();
  }
  console.log('✓ V1 passed: pure-ESM core & in-browser offline aspect/dimension admission verified.');

  console.log('=== V2: Inscribed 36x24mm Sensor Gate, Pole Continuity & Analytic Point Projection ===');
  assert.equal(ASPECT_RATIOS.length, 14, 'Expected 14 canonical ASPECT_RATIOS');
  for (const ar of ASPECT_RATIOS) {
    const norm = validateSketch({
      id: 'v2-ar',
      canvas: { aspect_ratio: ar, long_side: 1024 },
      camera: { focalLengthMm: 50, distance: 6 },
      objects: [{ id: 'b', type: 'box', size: [1, 1, 1] }]
    });
    const gate = computeSensorGate(norm.canvas.width, norm.canvas.height, 50);
    if (norm.canvas.width >= norm.canvas.height) {
      assert.equal(gate.sensorWidthMm, 36);
      assert.equal(gate.sensorHeightMm, 24);
    } else {
      assert.equal(gate.sensorWidthMm, 24);
      assert.equal(gate.sensorHeightMm, 36);
    }
    assert(
      gate.gateDiagonalMm <= FULL_FRAME_DIAGONAL_MM + 1e-9,
      `Gate diagonal ${gate.gateDiagonalMm} exceeds full-frame diagonal ${FULL_FRAME_DIAGONAL_MM} on ${ar}`
    );
    const fPxY = (norm.canvas.height * 50) / gate.gateHeightMm;
    assert(Math.abs(gate.fPx - fPxY) < 1e-9, `Isotropic pixel focal mismatch on ${ar}`);
  }

  // Portrait vs landscape FOV check at 85mm on 9:16 vs 16:9
  const gate9x16 = computeSensorGate(576, 1024, 85);
  const gate16x9 = computeSensorGate(1024, 576, 85);
  assert(Math.abs(gate9x16.vfovDeg - gate16x9.hfovDeg) < 1e-9, 'Portrait 9:16 vFOV must match landscape 16:9 hFOV');

  // Lens category boundaries
  assert.equal(classifyLensCategory(12), 'ultra-wide');
  assert.equal(classifyLensCategory(23.9), 'ultra-wide');
  assert.equal(classifyLensCategory(24), 'wide-angle');
  assert.equal(classifyLensCategory(34.9), 'wide-angle');
  assert.equal(classifyLensCategory(35), 'standard');
  assert.equal(classifyLensCategory(60), 'standard');
  assert.equal(classifyLensCategory(60.1), 'medium-telephoto');
  assert.equal(classifyLensCategory(105), 'medium-telephoto');
  assert.equal(classifyLensCategory(105.1), 'telephoto');
  assert.equal(classifyLensCategory(200), 'telephoto');

  // Pole orthonormality, determinant +1, and zero gimbal jump at +-90 and 0 deg
  for (const el of [-90, -89.9999, 0, 89.9999, 90]) {
    for (const az of [-135, 0, 37, 180]) {
      for (const roll of [0, -25, 40]) {
        const b = computeCameraBasis(az, el, roll);
        const dotRU = b.right[0] * b.up[0] + b.right[1] * b.up[1] + b.right[2] * b.up[2];
        const dotRF = b.right[0] * b.forward[0] + b.right[1] * b.forward[1] + b.right[2] * b.forward[2];
        const dotUF = b.up[0] * b.forward[0] + b.up[1] * b.forward[1] + b.up[2] * b.forward[2];
        assert(Math.abs(Math.hypot(...b.right) - 1) < 1e-12);
        assert(Math.abs(Math.hypot(...b.up) - 1) < 1e-12);
        assert(Math.abs(Math.hypot(...b.forward) - 1) < 1e-12);
        assert(Math.abs(dotRU) < 1e-12 && Math.abs(dotRF) < 1e-12 && Math.abs(dotUF) < 1e-12);
        const crossRU = [
          b.right[1] * b.up[2] - b.right[2] * b.up[1],
          b.right[2] * b.up[0] - b.right[0] * b.up[2],
          b.right[0] * b.up[1] - b.right[1] * b.up[0]
        ];
        const det = crossRU[0] * b.forward[0] + crossRU[1] * b.forward[1] + crossRU[2] * b.forward[2];
        assert(Math.abs(det - 1) < 1e-12, `Expected right-handed det=+1, got ${det}`);
      }
    }
  }
  const bNearPole = computeCameraBasis(42, 89.9999, 0);
  const bExactPole = computeCameraBasis(42, 90, 0);
  for (const k of ['right', 'up', 'forward']) {
    for (let i = 0; i < 3; i++) {
      assert(
        Math.abs(bNearPole[k][i] - bExactPole[k][i]) < 1e-5,
        `Gimbal discontinuity at +90 pole on ${k}[${i}]`
      );
    }
  }

  // projectWorldPoint controls: identity view (camera at [0,0,0] looking down -Z), 1024x1024, 24mm on 24mm square gate, near=0.1, far=10
  const { solved: v2Identity } = solveCamera({
    id: 'v2-point-ctrl',
    canvas: { width: 1024, height: 1024 },
    camera: {
      focalLengthMm: 24,
      near: 0.1,
      far: 10,
      target: [0, 0, -5],
      azimuthDeg: 0,
      elevationDeg: 0,
      distance: 5
    },
    objects: [{ id: 'anchor', type: 'box', size: [0.5, 0.5, 0.5], position: [0, 0, -4] }]
  });
  assert.equal(v2Identity.camera.horizonCenterPct, 50, 'Level camera horizon must sit at 50%');
  const ptIn = projectWorldPoint([1, 0.5, -4], v2Identity);
  assert(ptIn !== null, 'Expected [1, 0.5, -4] inside frustum');
  assert(Math.abs(ptIn.x - 768) < 1e-9, `Expected px=768, got ${ptIn.x}`);
  assert(Math.abs(ptIn.y - 384) < 1e-9, `Expected py=384, got ${ptIn.y}`);
  assert.equal(projectWorldPoint([0, 0, -11], v2Identity), null, 'Point beyond far=10 must return null');
  assert.equal(projectWorldPoint([0, 0, 0.5], v2Identity), null, 'Point behind camera must return null');

  // Near-polar shorthand position preservation (upper & lower pole mirrors) + exact-pole azimuth requirement
  for (const signY of [1, -1]) {
    const nearPoleSolved = solveCamera({
      id: `near-pole-${signY > 0 ? 'up' : 'down'}`,
      canvas: { width: 64, height: 64 },
      camera: { focalLengthMm: 24, position: [1, signY * 1e8, 0] },
      objects: [{ id: 'box', type: 'box', size: [1, 1, 1] }]
    }).solved;
    assert.deepEqual(nearPoleSolved.camera.position, [1, signY * 1e8, 0], 'Shorthand near-pole horizontal offset must survive');
    assert.deepEqual(
      Array.from(nearPoleSolved.matrices.cameraWorldMatrix.slice(12, 15)),
      [1, signY * 1e8, 0],
      'cameraWorldMatrix translation must preserve near-pole horizontal offset'
    );
  }
  assert.throws(
    () =>
      solveCamera({
        id: 'exact-pole-missing-az',
        canvas: { width: 64, height: 64 },
        camera: { focalLengthMm: 24, position: [0, 1e8, 0] },
        objects: [{ id: 'box', type: 'box', size: [1, 1, 1] }]
      }),
    SketchValidationError
  );

  // Prompt fill clause derived from target on-canvas projection (offscreen omitted, partial clipped uses on-canvas span)
  const offscreenPrompt = solveCamera({
    id: 'offscreen-fill',
    canvas: { width: 1024, height: 1024 },
    camera: { focalLengthMm: 24, elevationDeg: 0, frameFill: 0.52 },
    objects: [{ id: 'box', type: 'box', size: [2, 2, 2], position: [50, 0, 0] }]
  }).solved;
  assert.equal(offscreenPrompt.analyticBounds.box, null);
  assert(!/filling \d+% of frame/.test(offscreenPrompt.cameraPromptBlock), `Offscreen target must omit fill clause: ${offscreenPrompt.cameraPromptBlock}`);

  const clippedPrompt = solveCamera({
    id: 'clipped-fill',
    canvas: { width: 1024, height: 1024 },
    camera: { focalLengthMm: 24, elevationDeg: 0, distance: 4.846153846153846, target: [0, 0, 0] },
    objects: [{ id: 'box', type: 'box', size: [2, 0.8, 2], position: [1.923076923076923, 0, 0] }]
  }).solved;
  assert(clippedPrompt.analyticBounds.box && clippedPrompt.analyticBounds.box.clipped === true);
  const expectedClipPct = Math.max(
    1,
    Math.round((Math.max(clippedPrompt.analyticBounds.box.width, clippedPrompt.analyticBounds.box.height) / 1024) * 100)
  );
  assert(
    clippedPrompt.cameraPromptBlock.includes(`filling ${expectedClipPct}% of frame`),
    `Partially clipped target must report on-canvas fill (${expectedClipPct}%): ${clippedPrompt.cameraPromptBlock}`
  );

  // AS-9 / AS-15 prompt hygiene + screen-space rolled camera key-light projection (roll 0 -> upper-left, roll 180 -> lower-right)
  const forbiddenPromptRe = /\b(8k|4k|photorealistic|masterpiece|award-winning|ultra-detailed|no|not|without|clay|wireframe|untextured|blockout)\b/i;
  const roll0Light = solveCamera({
    id: 'roll-0-light',
    canvas: { width: 64, height: 64 },
    camera: { focalLengthMm: 24, elevationDeg: 0, distance: 5, rollDeg: 0 },
    objects: [{ id: 'box', type: 'box', size: [1, 1, 1] }]
  }).solved.cameraPromptBlock;
  const roll180Light = solveCamera({
    id: 'roll-180-light',
    canvas: { width: 64, height: 64 },
    camera: { focalLengthMm: 24, elevationDeg: 0, distance: 5, rollDeg: 180 },
    objects: [{ id: 'box', type: 'box', size: [1, 1, 1] }]
  }).solved.cameraPromptBlock;
  assert(roll0Light.includes('soft upper-left directional key light'), `Expected roll 0 upper-left key: ${roll0Light}`);
  assert(roll180Light.includes('soft lower-right directional key light'), `Expected roll 180 lower-right key: ${roll180Light}`);
  assert(!forbiddenPromptRe.test(v2Identity.cameraPromptBlock), `Prompt violated AS-9/AS-15: ${v2Identity.cameraPromptBlock}`);
  assert(!forbiddenPromptRe.test(roll180Light), `Rolled prompt violated AS-9/AS-15: ${roll180Light}`);
  console.log('✓ V2 passed: sensor gate, pole continuity, point projection, and prompt rules verified.');

  console.log('=== V3: Two-Shot 24mm vs 85mm Optical Proof & Closed-Form frameFill Controls ===');
  // Shot A: Fixed camera position (distance=11) -> focal change magnifies proportionally while rear/front width ratio is invariant
  const makeFixedDistancePair = focalLengthMm => ({
    id: `v3-fixed-${focalLengthMm}`,
    canvas: { width: 1024, height: 1024 },
    ground: { enabled: false },
    camera: {
      focalLengthMm,
      near: 0.1,
      far: 200,
      target: [0, 0, 0],
      azimuthDeg: 0,
      elevationDeg: 0,
      distance: 15
    },
    objects: [
      { id: 'front-box', type: 'box', size: [1.4, 1.4, 1.4], position: [-0.85, 0, 0], color: '#5b7083' },
      { id: 'rear-box', type: 'box', size: [1.4, 1.4, 1.4], position: [1.05, 0, -5.0], color: '#8b6f5c' }
    ]
  });
  const fixed24 = await renderSketchObject({ rawSketch: makeFixedDistancePair(24), browser });
  const fixed85 = await renderSketchObject({ rawSketch: makeFixedDistancePair(85), browser });
  const f24Front = fixed24.receipt.raster.objectBounds['front-box'].width;
  const f24Rear = fixed24.receipt.raster.objectBounds['rear-box'].width;
  const f85Front = fixed85.receipt.raster.objectBounds['front-box'].width;
  const f85Rear = fixed85.receipt.raster.objectBounds['rear-box'].width;
  assert(f85Front > f24Front * 3.3, `Expected 85mm magnification >3.3x over 24mm (${f85Front} vs ${f24Front})`);
  const fixedRatio24 = f24Rear / f24Front;
  const fixedRatio85 = f85Rear / f85Front;
  const relFixedRatioDelta = Math.abs(fixedRatio85 - fixedRatio24) / fixedRatio24;
  assert(
    relFixedRatioDelta <= 0.015,
    `Fixed-position rear/front width ratio must stay invariant within 1.5%, got ${(relFixedRatioDelta * 100).toFixed(2)}%`
  );

  // Shot B1: Centered [2,2,2] foreground box + unoccluded rear box under frameFill=0.52 (24mm vs 85mm)
  const makeCenteredDolly = focalLengthMm => ({
    id: `v3-dolly-${focalLengthMm}`,
    canvas: { width: 1024, height: 1024 },
    ground: { enabled: false },
    camera: {
      focalLengthMm,
      near: 0.1,
      far: 500,
      target: [0, 0, 0],
      azimuthDeg: 0,
      elevationDeg: 0,
      frameFill: 0.52,
      framingTargetId: 'front-box'
    },
    objects: [
      { id: 'front-box', type: 'box', size: [2, 2, 2], position: [0, 0, 0], color: '#586c82' },
      { id: 'rear-box', type: 'box', size: [1.2, 0.025, 0.1], position: [0, 2.895, -6.1], color: '#7a8896' }
    ]
  });
  const dolly24 = await renderSketchObject({ rawSketch: makeCenteredDolly(24), browser });
  const dolly85 = await renderSketchObject({ rawSketch: makeCenteredDolly(85), browser });
  const aSpan24 = dolly24.receipt.analytic.analyticBounds['front-box'].width;
  const aSpan85 = dolly85.receipt.analytic.analyticBounds['front-box'].width;
  assert(Math.abs(aSpan24 - 532.48) < 0.01, `Expected 24mm analytic span 532.48px, got ${aSpan24}`);
  assert(Math.abs(aSpan85 - 532.48) < 0.01, `Expected 85mm analytic span 532.48px, got ${aSpan85}`);
  assert(Math.abs(aSpan24 - aSpan85) < 0.01, 'Analytic cross-lens foreground span delta must be < 0.01px');

  const rFront24 = dolly24.receipt.raster.objectBounds['front-box'].width;
  const rFront85 = dolly85.receipt.raster.objectBounds['front-box'].width;
  assert(
    Math.abs(rFront24 - rFront85) <= 3,
    `Dolly-zoom foreground raster width must match within <=3px, got ${rFront24} vs ${rFront85}`
  );
  const dollyRatio24 = dolly24.receipt.raster.objectBounds['rear-box'].width / rFront24;
  const dollyRatio85 = dolly85.receipt.raster.objectBounds['rear-box'].width / rFront85;
  assert(
    dollyRatio85 / dollyRatio24 > 1.8,
    `Expected dolly-zoom rear/front ratio shift >1.8x, got ${(dollyRatio85 / dollyRatio24).toFixed(3)}x`
  );

  // Also verify committed tabletop dolly-zoom fixtures satisfy <=3px foreground match & >1.8x rear/front shift
  const fix24 = await renderSketchFile({
    sketchPath: path.join(__dirname, 'fixtures/tabletop-24mm-dolly.json'),
    outDir: tmpDir,
    browser
  });
  const fix85 = await renderSketchFile({
    sketchPath: path.join(__dirname, 'fixtures/tabletop-85mm-dolly.json'),
    outDir: tmpDir,
    browser
  });
  const fixHeroDelta = Math.abs(
    fix24.receipt.raster.objectBounds['hero-box'].width -
    fix85.receipt.raster.objectBounds['hero-box'].width
  );
  const fixRatio24 =
    fix24.receipt.raster.objectBounds['rear-monolith'].width /
    fix24.receipt.raster.objectBounds['hero-box'].width;
  const fixRatio85 =
    fix85.receipt.raster.objectBounds['rear-monolith'].width /
    fix85.receipt.raster.objectBounds['hero-box'].width;
  assert(fixHeroDelta <= 3, `Committed fixtures hero-box raster width delta ${fixHeroDelta} > 3px`);
  assert(
    fixRatio85 / fixRatio24 > 1.8,
    `Committed fixtures rear/hero ratio shift ${(fixRatio85 / fixRatio24).toFixed(3)} <= 1.8x`
  );

  // Shot B2: Translated [2,2,2] box at [0, 0, 10000000] (shifted-variable quadratic numerical stability)
  const { solved: s1e7 } = solveCamera({
    id: 'v3-translated-1e7',
    canvas: { width: 1024, height: 1024 },
    camera: {
      focalLengthMm: 24,
      near: 0.1,
      far: 500,
      target: [0, 0, 0],
      azimuthDeg: 0,
      elevationDeg: 0,
      frameFill: 0.52
    },
    objects: [{ id: 'far-translated', type: 'box', size: [2, 2, 2], position: [0, 0, 10_000_000] }]
  });
  assert(
    Math.abs(s1e7.camera.distance - 10000004.846153846) <= 1e-5,
    `Translated 1e7 distance mismatch: ${s1e7.camera.distance}`
  );
  assert(
    Math.abs(s1e7.camera.frameFillSolved.achievedSpanPx - 532.48) <= 1e-5,
    `Translated 1e7 span residual exceeded 1e-5px: ${s1e7.camera.frameFillSolved.achievedSpanPx}`
  );

  // Shot B3: Non-square 1200x800 canvas uses shortSide=800 -> 0.52 * 800 = 416px
  const { solved: sNonSquare } = solveCamera({
    id: 'v3-nonsquare',
    canvas: { width: 1200, height: 800 },
    camera: {
      focalLengthMm: 24,
      near: 0.1,
      far: 500,
      target: [0, 0, 0],
      azimuthDeg: 0,
      elevationDeg: 0,
      frameFill: 0.52
    },
    objects: [{ id: 'wide-box', type: 'box', size: [2, 0.5, 2], position: [0, 0, 0] }]
  });
  assert(Math.abs(sNonSquare.analyticBounds['wide-box'].width - 416) <= 1e-5);

  // Shot B4: Off-axis dual-root thin slab selects outer root d ~= 13.827380 with 102.4px unclipped span
  const cSlab = 2 / Math.sqrt(5);
  const sSlab = 1 / Math.sqrt(5);
  const slabXMin = 2 * cSlab - 0.01, slabXMax = 2 * cSlab + 0.01;
  const slabZMin = -2 * sSlab, slabZMax = -2 * sSlab + 3 / cSlab;
  const { solved: sSlabSolved } = solveCamera({
    id: 'v3-dual-root-slab',
    canvas: { width: 1024, height: 1024 },
    camera: {
      focalLengthMm: 24,
      near: 0.95,
      far: 50,
      target: [0, 0, 0],
      azimuthDeg: (Math.atan(0.5) * 180) / Math.PI,
      elevationDeg: 0,
      frameFill: 0.1
    },
    objects: [
      {
        id: 'slab',
        type: 'box',
        size: [slabXMax - slabXMin, 0.02, slabZMax - slabZMin],
        position: [(slabXMin + slabXMax) / 2, 0, (slabZMin + slabZMax) / 2]
      }
    ]
  });
  assert(
    Math.abs(sSlabSolved.camera.distance - 13.827379799466282) < 1e-4,
    `Expected outer slab root ~13.8274, got ${sSlabSolved.camera.distance}`
  );
  assert(Math.abs(sSlabSolved.analyticBounds.slab.width - 102.4) < 1e-4);
  assert.equal(sSlabSolved.analyticBounds.slab.clipped, false);

  // Shot B5: Infeasible [near, far] rejects fail-closed
  assert.throws(
    () =>
      solveCamera({
        id: 'v3-infeasible',
        canvas: { width: 1024, height: 1024 },
        camera: { focalLengthMm: 85, near: 0.1, far: 2.0, frameFill: 0.2 },
        objects: [{ id: 'big', type: 'box', size: [4, 4, 4] }]
      }),
    SketchValidationError
  );
  console.log('✓ V3 passed: fixed-position invariance, dolly-zoom compression, 1e7 stability, shortSide, and dual-root slab verified.');

  console.log('=== V4: Frustum-AABB Volume Intersection, Low-ID Readback, Orientation & Binary Mask ===');
  // Beyond-far box -> null; near-straddling box -> clipped finite bounds
  const beyondFarBox = projectWorldAABB({ min: [-1, -1, -21], max: [1, 1, -19] }, v2Identity);
  assert.equal(beyondFarBox, null, 'Box wholly beyond far plane must return null');
  const nearStraddle = projectWorldAABB({ min: [-0.5, -0.5, -2.0], max: [0.5, 0.5, -0.02] }, v2Identity);
  assert(nearStraddle !== null && nearStraddle.clipped === true && nearStraddle.width > 0 && nearStraddle.height > 0);

  // Frustum wholly enclosed inside large sphere AABB -> full-canvas { x: 0, y: 0, width, height, clipped: true }
  const { solved: sEnclosed } = solveCamera({
    id: 'v4-enclosed-frustum',
    canvas: { width: 512, height: 512 },
    camera: {
      focalLengthMm: 200,
      near: 0.1,
      far: 10,
      target: [0, 0, -5],
      azimuthDeg: 0,
      elevationDeg: 0,
      distance: 5
    },
    objects: [{ id: 'giant-sphere', type: 'sphere', radius: 10, position: [6, 6, -6] }]
  });
  assert.deepEqual(sEnclosed.analyticBounds['giant-sphere'], {
    x: 0,
    y: 0,
    width: 512,
    height: 512,
    clipped: true
  });

  // Aligned box analytic-vs-raster agreement (<=3px), sphere silhouette containment (+-2px), low-ID survival (IDs 1..10), and pure-binary mask
  const multiGridObjects = [
    { id: 'low-id-1-box', type: 'box', size: [1.4, 1.2, 1.0], position: [-1.4, 1.0, 0], color: '#5c7085' },
    { id: 'low-id-2-sphere', type: 'sphere', radius: 0.75, position: [1.3, 1.0, 0], color: '#a87d64' },
    {
      id: 'cluster-group',
      type: 'group',
      position: [0, -1.35, 0],
      children: Array.from({ length: 8 }, (_, idx) => ({
        id: `chip-${idx + 3}`,
        type: idx % 2 === 0 ? 'box' : 'cone',
        ...(idx % 2 === 0 ? { size: [0.32, 0.32, 0.32] } : { radius: 0.18, height: 0.36 }),
        position: [-1.75 + idx * 0.5, 0, 0],
        color: '#768492'
      }))
    }
  ];
  const v4Render = await renderSketchObject({
    rawSketch: {
      id: 'v4-bounds-and-mask',
      canvas: { width: 640, height: 640 },
      ground: { enabled: false },
      camera: {
        focalLengthMm: 35,
        near: 0.1,
        far: 100,
        target: [0, 0, 0],
        azimuthDeg: 0,
        elevationDeg: 0,
        distance: 7.5
      },
      objects: multiGridObjects
    },
    outDir: tmpDir,
    emitMask: true,
    browser
  });

  const boxAnalytic = v4Render.receipt.analytic.analyticBounds['low-id-1-box'];
  const boxRaster = v4Render.receipt.raster.objectBounds['low-id-1-box'];
  assert(boxRaster && boxRaster.visiblePixels > 500, 'Flat ID 1 must survive Pass 2 readback without vanishing');
  for (const k of ['x', 'y', 'width', 'height']) {
    assert(
      Math.abs(boxAnalytic[k] - boxRaster[k]) <= 3,
      `Aligned box analytic vs raster ${k} differed by >3px (${boxAnalytic[k]} vs ${boxRaster[k]})`
    );
  }

  const spAnalytic = v4Render.receipt.analytic.analyticBounds['low-id-2-sphere'];
  const spRaster = v4Render.receipt.raster.objectBounds['low-id-2-sphere'];
  assert(spRaster && spRaster.visiblePixels > 500, 'Flat ID 2 must survive Pass 2 readback without vanishing');
  assert(spRaster.x >= spAnalytic.x - 2 && spRaster.y >= spAnalytic.y - 2);
  assert(
    spRaster.x + spRaster.width <= spAnalytic.x + spAnalytic.width + 2 &&
    spRaster.y + spRaster.height <= spAnalytic.y + spAnalytic.height + 2,
    'Sphere raster silhouette must lie within conservative analytic AABB (+-2px)'
  );

  for (let idx = 3; idx <= 10; idx++) {
    const cb = v4Render.receipt.raster.objectBounds[`chip-${idx}`];
    assert(cb && cb.visiblePixels > 20, `Primitive chip-${idx} missing from flat-ID readback`);
  }
  const grpRaster = v4Render.receipt.raster.objectBounds['cluster-group'];
  assert(grpRaster && grpRaster.visiblePixels > 200, 'Group bounds must aggregate child flat-ID pixels');

  // PNG compatibility & pure-binary {0, 255} mask check
  const clayInspect = inspectPng(Buffer.from(v4Render.clayBytes));
  assert.equal(clayInspect.width, 640);
  assert.equal(clayInspect.height, 640);
  const maskInspect = inspectPng(Buffer.from(v4Render.maskBytes));
  assert.equal(maskInspect.width, 640);
  assert.equal(maskInspect.height, 640);
  const maskDecodedSummary = await decodeMaskPng(v4Render.maskBytes);
  assert.equal(maskDecodedSummary.editablePixels, v4Render.receipt.raster.subjectBBox.visiblePixels);

  const maskRgbaDecoded = await decodeRgba8(v4Render.maskBytes);
  for (let i = 0; i < maskRgbaDecoded.data.length; i += 4) {
    const r = maskRgbaDecoded.data[i];
    const g = maskRgbaDecoded.data[i + 1];
    const b = maskRgbaDecoded.data[i + 2];
    const a = maskRgbaDecoded.data[i + 3];
    assert(r === g && g === b && (r === 0 || r === 255) && a === 255, `Non-binary mask pixel at byte ${i}: ${r},${g},${b},${a}`);
  }

  // Asymmetric upper-left red / lower-right blue row-orientation verification
  const orientRender = await renderSketchObject({
    rawSketch: {
      id: 'v4-orientation',
      canvas: { width: 256, height: 256 },
      background: '#101010',
      ground: { enabled: false },
      lighting: { keyAzimuthDeg: 0, keyElevationDeg: 0, keyIntensity: 1.0, ambientIntensity: 1.2 },
      camera: {
        focalLengthMm: 35,
        target: [0, 0, 0],
        azimuthDeg: 0,
        elevationDeg: 0,
        distance: 5
      },
      objects: [
        { id: 'ul-red', type: 'box', size: [0.9, 0.9, 0.2], position: [-0.9, 0.9, 0], color: '#ff1818' },
        { id: 'lr-blue', type: 'box', size: [0.9, 0.9, 0.2], position: [0.9, -0.9, 0], color: '#1838ff' }
      ]
    },
    browser
  });
  const orientDecoded = await decodeRgba8(orientRender.clayBytes);
  const ulBounds = orientRender.receipt.raster.objectBounds['ul-red'];
  const lrBounds = orientRender.receipt.raster.objectBounds['lr-blue'];
  assert(ulBounds.x < 128 && ulBounds.y < 128, `Expected ul-red in upper-left quadrant, got ${JSON.stringify(ulBounds)}`);
  assert(lrBounds.x > 128 && lrBounds.y > 128, `Expected lr-blue in lower-right quadrant, got ${JSON.stringify(lrBounds)}`);
  const ulCx = Math.floor(ulBounds.x + ulBounds.width / 2);
  const ulCy = Math.floor(ulBounds.y + ulBounds.height / 2);
  const lrCx = Math.floor(lrBounds.x + lrBounds.width / 2);
  const lrCy = Math.floor(lrBounds.y + lrBounds.height / 2);
  const ulOff = (ulCy * 256 + ulCx) * 4;
  const lrOff = (lrCy * 256 + lrCx) * 4;
  assert(
    orientDecoded.data[ulOff] > 180 && orientDecoded.data[ulOff + 2] < 80,
    'Upper-left clay pixel must be red (rows unflipped)'
  );
  assert(
    orientDecoded.data[lrOff + 2] > 180 && orientDecoded.data[lrOff] < 80,
    'Lower-right clay pixel must be blue (rows unflipped)'
  );
  // Composed non-uniform ancestor scale + rotated descendant near frustum edge must not be culled
  const shearEdge = await renderSketchObject({
    rawSketch: {
      id: 'v4-shear-edge',
      canvas: { width: 256, height: 256 },
      ground: { enabled: false },
      camera: { focalLengthMm: 24, elevationDeg: 0, distance: 5 },
      objects: [
        {
          id: 'g',
          type: 'group',
          position: [12, 0, 0],
          scale: [10, 1, 1],
          children: [{ id: 's', type: 'sphere', radius: 1, rotationDeg: [0, 0, 45] }]
        }
      ]
    },
    browser
  });
  assert(
    (shearEdge.receipt.raster.objectBounds.s?.visiblePixels ?? 0) > 0,
    'Visible edge sphere under composed non-uniform scale + rotation must not be culled'
  );
  console.log('✓ V4 passed: frustum-AABB volume union, low-ID survival, row unflipping, composed-transform culling safety, and pure-binary mask verified.');

  console.log('=== V5: Fail-Closed Security, REVIEW/<project>/ Overlap Guard & .invalid Abort Red Control ===');
  const validBase = () => ({
    id: 'v5-valid',
    canvas: { width: 256, height: 256 },
    camera: { focalLengthMm: 35, distance: 5 },
    objects: [{ id: 'box1', type: 'box', size: [1, 1, 1] }]
  });

  // Path traversal IDs
  for (const badId of ['../escape', 'foo/bar', 'a..b', '.hidden', '']) {
    assert.throws(() => validateSketch({ ...validBase(), id: badId }), SketchValidationError);
  }
  // Oversized pixel area (> 4,194,304)
  assert.throws(
    () => validateSketch({ ...validBase(), canvas: { width: 4096, height: 2048 } }),
    SketchValidationError
  );
  // Deep nesting (> 4)
  assert.throws(
    () =>
      validateSketch({
        ...validBase(),
        objects: [
          {
            id: 'g1',
            type: 'group',
            children: [
              {
                id: 'g2',
                type: 'group',
                children: [
                  {
                    id: 'g3',
                    type: 'group',
                    children: [
                      {
                        id: 'g4',
                        type: 'group',
                        children: [{ id: 'too-deep', type: 'box', size: [1, 1, 1] }]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }),
    SketchValidationError
  );
  // Coincident position == target
  assert.throws(
    () =>
      validateSketch({
        ...validBase(),
        camera: { focalLengthMm: 35, target: [1, 2, 3], position: [1, 2, 3] }
      }),
    SketchValidationError
  );
  // near >= far
  assert.throws(
    () =>
      validateSketch({
        ...validBase(),
        camera: { focalLengthMm: 35, near: 10, far: 10, distance: 5 }
      }),
    SketchValidationError
  );

  // REVIEW/<project>/ overlap guard falsifier:
  // 1) Exclusively allocate a unique project slug (never clobbering any pre-existing REVIEW/* folder)
  // 2) Reject exact, nested, existing case-aliased, and absent case-aliased --out-dir overlaps before mkdir/write
  // 3) Accept a distinct sibling directory
  const hadReviewRoot = fs.existsSync(reviewRoot);
  fs.mkdirSync(reviewRoot, { recursive: true });
  const uniqueSuffix = `${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const overlapSlug = `three-sketch-v5-guard-${uniqueSuffix}`;
  const overlapReviewDir = path.join(reviewRoot, overlapSlug);
  const absentSlug = `three-sketch-v5-absent-${uniqueSuffix}`;
  const absentReviewDir = path.join(reviewRoot, absentSlug);
  const siblingOutDir = path.join(tmpDir, `sibling-${uniqueSuffix}`);
  let ownsOverlapDir = false;

  fs.mkdirSync(overlapReviewDir, { recursive: false });
  ownsOverlapDir = true;
  const sentinelPath = path.join(overlapReviewDir, 'sentinel.txt');
  const siblingFilePath = path.join(overlapReviewDir, 'sibling.txt');
  fs.writeFileSync(sentinelPath, 'keep-me-intact\n', 'utf8');
  fs.writeFileSync(siblingFilePath, 'keep-sibling-intact\n', 'utf8');

  // Detect whether reviewRoot is on a case-insensitive filesystem
  let reviewFsCaseInsensitive = false;
  try {
    reviewFsCaseInsensitive =
      fs.statSync(overlapReviewDir).ino === fs.statSync(path.join(reviewRoot, overlapSlug.toUpperCase())).ino;
  } catch {
    reviewFsCaseInsensitive = false;
  }

  try {
    // Separate sibling directory must be accepted
    assert.doesNotThrow(() => validateOutDirAndReviewDestination(siblingOutDir, overlapSlug));

    // Reserved REVIEW/index.html gallery entry point must be rejected (both exact and case-aliased)
    for (const reservedName of ['index.html', 'INDEX.HTML']) {
      assert.throws(
        () => validateOutDirAndReviewDestination(siblingOutDir, reservedName),
        SketchValidationError
      );
    }

    // Absent case-aliased & APFS Unicode case-folded (U+017F LONG S) projects must be rejected before CLI creates them
    if (reviewFsCaseInsensitive) {
      assert.throws(
        () => validateOutDirAndReviewDestination(absentReviewDir, absentSlug.toUpperCase()),
        SketchValidationError
      );
      assert.throws(
        () => validateOutDirAndReviewDestination(path.join(absentReviewDir, 'nested'), absentSlug.toUpperCase()),
        SketchValidationError
      );
      const longSAliasDir = path.join(reviewRoot, `a\u017fcii-${uniqueSuffix}`);
      const asciiTargetSlug = `ascii-${uniqueSuffix}`;
      assert.throws(
        () => validateOutDirAndReviewDestination(longSAliasDir, asciiTargetSlug),
        SketchValidationError
      );
      assert.throws(
        () => validateOutDirAndReviewDestination(path.join(longSAliasDir, 'sub'), asciiTargetSlug),
        SketchValidationError
      );
    }

    const fixturePath = path.join(__dirname, 'fixtures/tabletop-24mm-dolly.json');
    const cliCases = [
      { out: overlapReviewDir, slug: overlapSlug },
      { out: path.join(overlapReviewDir, 'nested'), slug: overlapSlug }
    ];
    if (reviewFsCaseInsensitive) {
      cliCases.push(
        { out: overlapReviewDir, slug: overlapSlug.toUpperCase() },
        { out: path.join(reviewRoot, overlapSlug.toUpperCase(), 'nested'), slug: overlapSlug },
        { out: absentReviewDir, slug: absentSlug.toUpperCase() }
      );
    }

    for (const { out: collidingOutDir, slug } of cliCases) {
      const cliRun = child_process.spawnSync(
        process.execPath,
        [
          path.join(__dirname, 'node/render-sketch.mjs'),
          fixturePath,
          '--out-dir',
          collidingOutDir,
          '--emit-mask',
          '--publish-review',
          slug
        ],
        { cwd: REPO_ROOT, encoding: 'utf8' }
      );
      assert.equal(cliRun.status, 1, `Expected overlap CLI exit 1 for ${collidingOutDir} vs ${slug}, got ${cliRun.status}`);
      assert.match(cliRun.stderr, /equals or is contained in REVIEW\//);
      assert.equal(fs.readFileSync(sentinelPath, 'utf8'), 'keep-me-intact\n', 'Sentinel file must remain intact');
      assert.equal(fs.readFileSync(siblingFilePath, 'utf8'), 'keep-sibling-intact\n', 'Sibling file must remain intact');
      assert.equal(fs.existsSync(absentReviewDir), false, 'Absent case-aliased directory must not be created');
      assert.equal(
        fs.existsSync(path.join(collidingOutDir, 'tabletop-24mm-dolly.clay.png')),
        false,
        'No clay output may be written before overlap rejection'
      );
    }
  } finally {
    if (ownsOverlapDir) {
      fs.rmSync(overlapReviewDir, { recursive: true, force: true });
    }
    if (hadReviewRoot && fs.existsSync(path.join(reviewRoot, 'index.html'))) {
      await rebuildIndex();
    } else if (!hadReviewRoot) {
      try {
        fs.rmdirSync(reviewRoot);
      } catch {
        // Leave shared reviewRoot untouched if another writer created sibling entries during V5
      }
    }
  }

  // Planned output filename collision check (B5): --out-dir REVIEW with --publish-review <id>.(clay.png|mask.png|sketch-receipt.json)
  {
    const b5SketchId = `v5-b5-${uniqueSuffix}`;
    const b5SketchPath = path.join(tmpDir, `${b5SketchId}.json`);
    fs.writeFileSync(
      b5SketchPath,
      JSON.stringify({
        id: b5SketchId,
        canvas: { width: 128, height: 128 },
        ground: { enabled: false },
        camera: { focalLengthMm: 35, distance: 4 },
        objects: [{ id: 'cube', type: 'box', size: [1, 1, 1] }]
      }),
      'utf8'
    );
    const hadReviewBeforeB5 = fs.existsSync(reviewRoot);
    const hadIndexBeforeB5 = fs.existsSync(path.join(reviewRoot, 'index.html'));
    fs.mkdirSync(reviewRoot, { recursive: true });
    const b5SeparateSlug = `v5-b5-pub-${uniqueSuffix}`;
    const b5CreatedFiles = [];
    const symlinkToReview = path.join(tmpDir, `review-alias-${uniqueSuffix}`);
    fs.symlinkSync(reviewRoot, symlinkToReview);
    try {
      assert.throws(
        () => validateOutDirAndReviewDestination(symlinkToReview, `${b5SketchId}.sketch-receipt.json`, {
          sketchId: b5SketchId,
          emitMask: false
        }),
        SketchValidationError
      );
      for (const suffix of ['clay.png', 'mask.png', 'sketch-receipt.json']) {
        const collidingProject = `${b5SketchId}.${suffix}`;
        const sentinelTarget = path.join(reviewRoot, collidingProject);
        fs.writeFileSync(sentinelTarget, `sentinel-${suffix}\n`, 'utf8');
        b5CreatedFiles.push(sentinelTarget);
        const args = [
          path.join(__dirname, 'node/render-sketch.mjs'),
          b5SketchPath,
          '--out-dir',
          reviewRoot,
          ...(suffix === 'mask.png' ? ['--emit-mask'] : []),
          '--publish-review',
          collidingProject
        ];
        const run = child_process.spawnSync(process.execPath, args, { cwd: REPO_ROOT, encoding: 'utf8' });
        assert.equal(run.status, 1, `Expected CLI exit 1 for colliding output target ${collidingProject}, got ${run.status}`);
        assert.match(run.stderr, /collides with planned output file/);
        assert.equal(
          fs.readFileSync(sentinelTarget, 'utf8'),
          `sentinel-${suffix}\n`,
          `Sentinel at ${collidingProject} must retain its bytes`
        );
        fs.rmSync(sentinelTarget, { force: true });
      }

      // Positive control: separate project with --out-dir REVIEW and --emit-mask publishes clay and retains receipt + mask
      const posRun = child_process.spawnSync(
        process.execPath,
        [
          path.join(__dirname, 'node/render-sketch.mjs'),
          b5SketchPath,
          '--out-dir',
          reviewRoot,
          '--emit-mask',
          '--publish-review',
          b5SeparateSlug
        ],
        { cwd: REPO_ROOT, encoding: 'utf8' }
      );
      b5CreatedFiles.push(
        path.join(reviewRoot, `${b5SketchId}.clay.png`),
        path.join(reviewRoot, `${b5SketchId}.mask.png`),
        path.join(reviewRoot, `${b5SketchId}.sketch-receipt.json`),
        path.join(reviewRoot, b5SeparateSlug)
      );
      assert.equal(posRun.status, 0, `Positive separate-project control failed: ${posRun.stderr}`);
      assert(fs.statSync(path.join(reviewRoot, b5SeparateSlug, `${b5SketchId}.clay.png`)).isFile());
      assert(fs.statSync(path.join(reviewRoot, `${b5SketchId}.mask.png`)).isFile());
      assert(fs.statSync(path.join(reviewRoot, `${b5SketchId}.sketch-receipt.json`)).isFile());
    } finally {
      for (const f of b5CreatedFiles) {
        fs.rmSync(f, { recursive: true, force: true });
      }
      const hasAnyRemainingProjectDir =
        fs.existsSync(reviewRoot) &&
        fs.readdirSync(reviewRoot, { withFileTypes: true }).some(d => d.isDirectory());
      if (hadIndexBeforeB5 || hasAnyRemainingProjectDir) {
        if (fs.existsSync(path.join(reviewRoot, 'index.html'))) {
          await rebuildIndex();
        }
      } else {
        fs.rmSync(path.join(reviewRoot, 'index.html'), { force: true });
      }
      if (!hadReviewBeforeB5) {
        try {
          fs.rmdirSync(reviewRoot);
        } catch {
          // Leave shared reviewRoot intact if another writer populated it concurrently
        }
      }
    }
  }

  // .invalid network-abort red control
  const v5Session = await createOfflineSketchContext(browser, { width: 256, height: 256 });
  try {
    const blockedUrl = 'https://probe.invalid/blocked.js';
    const fetchOutcome = await v5Session.page.evaluate(async url => {
      try {
        await fetch(url);
        return { rejected: false };
      } catch (err) {
        return { rejected: true, message: String(err) };
      }
    }, blockedUrl);
    assert.equal(fetchOutcome.rejected, true, 'Unallowlisted .invalid fetch must be aborted');
    assert(
      v5Session.blockedRequests.includes(blockedUrl),
      `Expected blockedRequests to record ${blockedUrl}, got ${JSON.stringify(v5Session.blockedRequests)}`
    );
  } finally {
    await v5Session.context.close();
  }
  console.log('✓ V5 passed: schema rejections, REVIEW overlap sentinel guard, and .invalid abort red control verified.');
  console.log('\nALL V1–V5 THREE-SKETCH VERIFICATION CHECKS PASSED.');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  await browser.close();
}
