// Pure Web-Standard ESM 3D camera-sketch schema validator, 36x24mm inscribed
// sensor solver, shifted-variable pairwise-quadratic frameFill dolly-zoom solver,
// core-owned 4x4 view/projection matrices, analytic point/AABB frustum projectors,
// and positive AS-9/AS-15 camera prompt descriptor.

import { ASPECT_RATIOS } from '../../asset-gen-spike/core/nano-banana.mjs';

export const SCHEMA_VERSION = '1.0.0';
export const FULL_FRAME_LONG_MM = 36;
export const FULL_FRAME_SHORT_MM = 24;
export const FULL_FRAME_DIAGONAL_MM = Math.hypot(FULL_FRAME_LONG_MM, FULL_FRAME_SHORT_MM);

export const LIMITS = Object.freeze({
  minSidePx: 64,
  minAliasLongSidePx: 128,
  maxSidePx: 4096,
  maxPixels: 4_194_304,
  maxNodes: 64,
  maxDepth: 4,
  minFocalMm: 12,
  maxFocalMm: 200,
  minNear: 0.01,
  maxFar: 10_000,
  minFrameFill: 0.1,
  maxFrameFill: 0.95
});

const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export class SketchValidationError extends Error {
  constructor(field, message) {
    super(`Validation failed: ${JSON.stringify([{ field, message }])}`);
    this.name = 'SketchValidationError';
    this.field = field;
    this.reason = message;
  }
}

function fail(field, message) {
  throw new SketchValidationError(field, message);
}

function assertPlainObject(val, field) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    fail(field, 'must be a plain object');
  }
}

function assertAllowedKeys(obj, allowedSet, field) {
  for (const key of Object.keys(obj)) {
    if (!allowedSet.has(key)) {
      fail(`${field}.${key}`, 'unknown or unsupported field');
    }
  }
}

function validateSafeId(id, field) {
  if (typeof id !== 'string' || !ID_RE.test(id) || id.includes('..')) {
    fail(field, 'must be a safe identifier matching /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/ without ".."');
  }
  return id;
}

function validateHexColor(val, field, fallback) {
  if (val === undefined) return fallback;
  if (typeof val !== 'string' || !HEX_COLOR_RE.test(val)) {
    fail(field, 'must be a #RRGGBB hex color');
  }
  return val.toLowerCase();
}

function validateFiniteNumber(val, min, max, field, { strictMin = false } = {}) {
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    fail(field, 'must be a finite number');
  }
  if ((strictMin ? val <= min : val < min) || val > max) {
    fail(field, `must be within ${strictMin ? '(' : '['}${min}, ${max}]`);
  }
  return val;
}

function validateVec3(val, field, fallback, { min = -1e8, max = 1e8, strictMin = false } = {}) {
  if (val === undefined) return fallback.slice();
  if (!Array.isArray(val) || val.length !== 3) {
    fail(field, 'must be a 3-element numeric array [x, y, z]');
  }
  return [
    validateFiniteNumber(val[0], min, max, `${field}[0]`, { strictMin }),
    validateFiniteNumber(val[1], min, max, `${field}[1]`, { strictMin }),
    validateFiniteNumber(val[2], min, max, `${field}[2]`, { strictMin })
  ];
}

function validateCanvas(rawCanvas) {
  assertPlainObject(rawCanvas, 'canvas');
  const hasExplicit = Object.hasOwn(rawCanvas, 'width') || Object.hasOwn(rawCanvas, 'height');
  const hasAlias = Object.hasOwn(rawCanvas, 'aspect_ratio') || Object.hasOwn(rawCanvas, 'long_side');
  if (hasExplicit && hasAlias) {
    fail('canvas', 'specify either { width, height } or { aspect_ratio, long_side }, never both');
  }
  if (!hasExplicit && !hasAlias) {
    fail('canvas', 'requires either { width, height } or { aspect_ratio, long_side }');
  }

  let width;
  let height;
  let aspectRatio = null;
  let longSide;

  if (hasAlias) {
    assertAllowedKeys(rawCanvas, new Set(['aspect_ratio', 'long_side']), 'canvas');
    aspectRatio = rawCanvas.aspect_ratio;
    if (typeof aspectRatio !== 'string' || !ASPECT_RATIOS.includes(aspectRatio)) {
      fail('canvas.aspect_ratio', `must be one of canonical ASPECT_RATIOS (${ASPECT_RATIOS.join(', ')})`);
    }
    longSide = rawCanvas.long_side === undefined ? 1024 : rawCanvas.long_side;
    if (
      !Number.isInteger(longSide) ||
      longSide % 2 !== 0 ||
      longSide < LIMITS.minAliasLongSidePx ||
      longSide > LIMITS.maxSidePx
    ) {
      fail(
        'canvas.long_side',
        `must be an even integer in [${LIMITS.minAliasLongSidePx}, ${LIMITS.maxSidePx}]`
      );
    }
    const [numW, numH] = aspectRatio.split(':').map(Number);
    if (numW === numH) {
      width = longSide;
      height = longSide;
    } else if (numW > numH) {
      width = longSide;
      height = Math.round(((longSide * numH) / numW) / 2) * 2;
    } else {
      height = longSide;
      width = Math.round(((longSide * numW) / numH) / 2) * 2;
    }
  } else {
    assertAllowedKeys(rawCanvas, new Set(['width', 'height']), 'canvas');
    width = rawCanvas.width;
    height = rawCanvas.height;
    longSide = Math.max(Number(width) || 0, Number(height) || 0);
  }

  for (const [key, value] of [['canvas.width', width], ['canvas.height', height]]) {
    if (!Number.isInteger(value) || value < LIMITS.minSidePx || value > LIMITS.maxSidePx) {
      fail(key, `resolved dimension ${value} must be an integer in [${LIMITS.minSidePx}, ${LIMITS.maxSidePx}]`);
    }
  }
  if (width * height > LIMITS.maxPixels) {
    fail('canvas', `resolved pixel area ${width * height} exceeds max ${LIMITS.maxPixels}`);
  }

  return { width, height, aspectRatio, longSide };
}

export function composeTrsMatrix(position, rotationDeg, scale) {
  const rx = rotationDeg[0] * DEG2RAD;
  const ry = rotationDeg[1] * DEG2RAD;
  const rz = rotationDeg[2] * DEG2RAD;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);

  // Intrinsic XYZ Euler (Rx * Ry * Rz), matching THREE.Euler(..., 'XYZ')
  const r00 = cy * cz;
  const r01 = -cy * sz;
  const r02 = sy;
  const r10 = sx * sy * cz + cx * sz;
  const r11 = -sx * sy * sz + cx * cz;
  const r12 = -sx * cy;
  const r20 = -cx * sy * cz + sx * sz;
  const r21 = cx * sy * sz + sx * cz;
  const r22 = cx * cy;

  const [sxScale, syScale, szScale] = scale;
  return [
    r00 * sxScale, r10 * sxScale, r20 * sxScale, 0,
    r01 * syScale, r11 * syScale, r21 * syScale, 0,
    r02 * szScale, r12 * szScale, r22 * szScale, 0,
    position[0], position[1], position[2], 1
  ];
}

export function multiplyMat4(a, b) {
  const out = new Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[row] * b0 +
        a[4 + row] * b1 +
        a[8 + row] * b2 +
        a[12 + row] * b3;
    }
  }
  return out;
}

function transformPointMat4(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]
  ];
}

function aabbFromPoints(points) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) {
    for (let k = 0; k < 3; k++) {
      if (p[k] < min[k]) min[k] = p[k];
      if (p[k] > max[k]) max[k] = p[k];
    }
  }
  return { min, max };
}

function unionAabbs(boxes) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const b of boxes) {
    for (let k = 0; k < 3; k++) {
      if (b.min[k] < min[k]) min[k] = b.min[k];
      if (b.max[k] > max[k]) max[k] = b.max[k];
    }
  }
  return { min, max };
}

function computePrimitiveWorldAabb(node, worldMatrix) {
  const m = worldMatrix;
  if (node.type === 'box') {
    const [hx, hy, hz] = [node.size[0] * 0.5, node.size[1] * 0.5, node.size[2] * 0.5];
    const pts = [];
    for (const sx of [-hx, hx]) {
      for (const sy of [-hy, hy]) {
        for (const sz of [-hz, hz]) {
          pts.push(transformPointMat4(m, [sx, sy, sz]));
        }
      }
    }
    return aabbFromPoints(pts);
  }
  if (node.type === 'plane') {
    const [hx, hy] = [node.size[0] * 0.5, node.size[1] * 0.5];
    const pts = [
      transformPointMat4(m, [-hx, -hy, 0]),
      transformPointMat4(m, [hx, -hy, 0]),
      transformPointMat4(m, [hx, hy, 0]),
      transformPointMat4(m, [-hx, hy, 0])
    ];
    return aabbFromPoints(pts);
  }
  if (node.type === 'sphere') {
    const r = node.radius;
    const center = [m[12], m[13], m[14]];
    const ex = r * Math.hypot(m[0], m[4], m[8]);
    const ey = r * Math.hypot(m[1], m[5], m[9]);
    const ez = r * Math.hypot(m[2], m[6], m[10]);
    return {
      min: [center[0] - ex, center[1] - ey, center[2] - ez],
      max: [center[0] + ex, center[1] + ey, center[2] + ez]
    };
  }
  if (node.type === 'cylinder' || node.type === 'cone') {
    const hy = node.height * 0.5;
    const rTop = node.type === 'cone' ? 0 : node.radiusTop;
    const rBottom = node.type === 'cone' ? node.radius : node.radiusBottom;
    const topCenter = transformPointMat4(m, [0, hy, 0]);
    const botCenter = transformPointMat4(m, [0, -hy, 0]);
    const diskFactor = [
      Math.hypot(m[0], m[8]),
      Math.hypot(m[1], m[9]),
      Math.hypot(m[2], m[10])
    ];
    const min = [0, 0, 0];
    const max = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(topCenter[k] - rTop * diskFactor[k], botCenter[k] - rBottom * diskFactor[k]);
      max[k] = Math.max(topCenter[k] + rTop * diskFactor[k], botCenter[k] + rBottom * diskFactor[k]);
    }
    return { min, max };
  }
  fail(`object.${node.id}.type`, `unsupported primitive type ${node.type}`);
}

const COMMON_NODE_KEYS = ['id', 'type', 'position', 'rotationDeg', 'scale', 'color'];
const NODE_ALLOWED_KEYS = Object.freeze({
  box: new Set([...COMMON_NODE_KEYS, 'size']),
  sphere: new Set([...COMMON_NODE_KEYS, 'radius']),
  cylinder: new Set([...COMMON_NODE_KEYS, 'radiusTop', 'radiusBottom', 'height']),
  cone: new Set([...COMMON_NODE_KEYS, 'radius', 'height']),
  plane: new Set([...COMMON_NODE_KEYS, 'size']),
  group: new Set([...COMMON_NODE_KEYS, 'children'])
});

const IDENTITY_MAT4 = Object.freeze([
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  0, 0, 0, 1
]);

function validateObjectsTree(rawObjects) {
  if (!Array.isArray(rawObjects) || rawObjects.length === 0) {
    fail('objects', 'must be a non-empty array of scene nodes');
  }
  const seenIds = new Set();
  const nodeMap = new Map();
  const primitives = [];
  let nodeCount = 0;

  function visit(rawNode, field, depth, parentWorldMatrix, ancestorGroups) {
    if (depth > LIMITS.maxDepth) {
      fail(field, `group nesting depth ${depth} exceeds max ${LIMITS.maxDepth}`);
    }
    nodeCount += 1;
    if (nodeCount > LIMITS.maxNodes) {
      fail(field, `total node count exceeds max ${LIMITS.maxNodes}`);
    }
    assertPlainObject(rawNode, field);
    const type = rawNode.type;
    if (typeof type !== 'string' || !Object.hasOwn(NODE_ALLOWED_KEYS, type)) {
      fail(`${field}.type`, 'must be one of box, sphere, cylinder, cone, plane, group');
    }
    assertAllowedKeys(rawNode, NODE_ALLOWED_KEYS[type], field);
    const id = validateSafeId(rawNode.id, `${field}.id`);
    if (seenIds.has(id)) {
      fail(`${field}.id`, `duplicate node id "${id}"`);
    }
    seenIds.add(id);

    const position = validateVec3(rawNode.position, `${field}.position`, [0, 0, 0]);
    const rotationDeg = validateVec3(rawNode.rotationDeg, `${field}.rotationDeg`, [0, 0, 0], {
      min: -3600,
      max: 3600
    });
    const scale = validateVec3(rawNode.scale, `${field}.scale`, [1, 1, 1], {
      min: 1e-4,
      max: 1e5,
      strictMin: true
    });
    const color = validateHexColor(rawNode.color, `${field}.color`, '#adb5bd');
    const localMatrix = composeTrsMatrix(position, rotationDeg, scale);
    const worldMatrix = multiplyMat4(parentWorldMatrix, localMatrix);

    if (type === 'group') {
      if (!Array.isArray(rawNode.children) || rawNode.children.length === 0) {
        fail(`${field}.children`, 'group must contain a non-empty children array');
      }
      const beforePrimCount = primitives.length;
      const nextAncestors = [...ancestorGroups, id];
      const children = rawNode.children.map((child, idx) =>
        visit(child, `${field}.children[${idx}]`, depth + 1, worldMatrix, nextAncestors)
      );
      if (primitives.length === beforePrimCount) {
        fail(`${field}.children`, `group "${id}" must contain at least one descendant geometry primitive`);
      }
      const worldAabb = unionAabbs(children.map(c => c.worldAabb));
      const normalizedGroup = {
        id,
        type,
        position,
        rotationDeg,
        scale,
        color,
        localMatrix,
        worldMatrix,
        worldAabb,
        children
      };
      nodeMap.set(id, normalizedGroup);
      return normalizedGroup;
    }

    const normalized = {
      id,
      type,
      position,
      rotationDeg,
      scale,
      color,
      localMatrix,
      worldMatrix,
      ancestorGroupIds: ancestorGroups
    };

    if (type === 'box') {
      if (!Array.isArray(rawNode.size) || rawNode.size.length !== 3) {
        fail(`${field}.size`, 'box size must be [width, height, depth]');
      }
      normalized.size = [
        validateFiniteNumber(rawNode.size[0], 1e-4, 1e5, `${field}.size[0]`, { strictMin: true }),
        validateFiniteNumber(rawNode.size[1], 1e-4, 1e5, `${field}.size[1]`, { strictMin: true }),
        validateFiniteNumber(rawNode.size[2], 1e-4, 1e5, `${field}.size[2]`, { strictMin: true })
      ];
    } else if (type === 'plane') {
      if (!Array.isArray(rawNode.size) || rawNode.size.length !== 2) {
        fail(`${field}.size`, 'plane size must be [width, height]');
      }
      normalized.size = [
        validateFiniteNumber(rawNode.size[0], 1e-4, 1e5, `${field}.size[0]`, { strictMin: true }),
        validateFiniteNumber(rawNode.size[1], 1e-4, 1e5, `${field}.size[1]`, { strictMin: true })
      ];
    } else if (type === 'sphere') {
      normalized.radius = validateFiniteNumber(rawNode.radius, 1e-4, 1e5, `${field}.radius`, { strictMin: true });
    } else if (type === 'cylinder') {
      normalized.radiusTop = validateFiniteNumber(rawNode.radiusTop, 0, 1e5, `${field}.radiusTop`);
      normalized.radiusBottom = validateFiniteNumber(rawNode.radiusBottom, 0, 1e5, `${field}.radiusBottom`);
      if (normalized.radiusTop <= 1e-4 && normalized.radiusBottom <= 1e-4) {
        fail(`${field}.radiusBottom`, 'cylinder requires radiusTop > 1e-4 or radiusBottom > 1e-4');
      }
      normalized.height = validateFiniteNumber(rawNode.height, 1e-4, 1e5, `${field}.height`, { strictMin: true });
    } else if (type === 'cone') {
      normalized.radius = validateFiniteNumber(rawNode.radius, 1e-4, 1e5, `${field}.radius`, { strictMin: true });
      normalized.height = validateFiniteNumber(rawNode.height, 1e-4, 1e5, `${field}.height`, { strictMin: true });
    }

    normalized.flatId = primitives.length + 1;
    normalized.worldAabb = computePrimitiveWorldAabb(normalized, worldMatrix);
    primitives.push(normalized);
    nodeMap.set(id, normalized);
    return normalized;
  }

  const objects = rawObjects.map((node, idx) =>
    visit(node, `objects[${idx}]`, 1, IDENTITY_MAT4, [])
  );

  if (primitives.length === 0) {
    fail('objects', 'scene must contain at least one geometry primitive');
  }

  return { objects, primitives, nodeMap };
}

function validateCamera(rawCamera, nodeMap, firstObjectId) {
  assertPlainObject(rawCamera, 'camera');
  assertAllowedKeys(
    rawCamera,
    new Set([
      'focalLengthMm',
      'near',
      'far',
      'rollDeg',
      'target',
      'azimuthDeg',
      'elevationDeg',
      'distance',
      'frameFill',
      'framingTargetId',
      'position'
    ]),
    'camera'
  );

  const focalLengthMm = validateFiniteNumber(
    rawCamera.focalLengthMm,
    LIMITS.minFocalMm,
    LIMITS.maxFocalMm,
    'camera.focalLengthMm'
  );
  const near = rawCamera.near === undefined
    ? 0.1
    : validateFiniteNumber(rawCamera.near, LIMITS.minNear, LIMITS.maxFar, 'camera.near');
  const far = rawCamera.far === undefined
    ? 500
    : validateFiniteNumber(rawCamera.far, LIMITS.minNear, LIMITS.maxFar, 'camera.far');
  if (!(near < far)) {
    fail('camera.near', `near (${near}) must be strictly less than far (${far})`);
  }
  const rollDeg = rawCamera.rollDeg === undefined
    ? 0
    : validateFiniteNumber(rawCamera.rollDeg, -180, 180, 'camera.rollDeg');
  const target = validateVec3(rawCamera.target, 'camera.target', [0, 0, 0]);

  const hasPosition = rawCamera.position !== undefined;
  const hasDistance = rawCamera.distance !== undefined;
  const hasFrameFill = rawCamera.frameFill !== undefined;

  if (hasPosition) {
    if (hasDistance || hasFrameFill || rawCamera.elevationDeg !== undefined || rawCamera.framingTargetId !== undefined) {
      fail('camera.position', 'position shorthand cannot be combined with distance, frameFill, elevationDeg, or framingTargetId');
    }
    const position = validateVec3(rawCamera.position, 'camera.position', null);
    const dx = position[0] - target[0];
    const dy = position[1] - target[1];
    const dz = position[2] - target[2];
    const distance = Math.hypot(dx, dy, dz);
    if (!(distance > 1e-6)) {
      fail('camera.position', 'camera position must not coincide with camera target');
    }
    const horiz = Math.hypot(dx, dz);
    let azimuthDeg;
    let elevationDeg;
    if (horiz < 1e-6) {
      if (rawCamera.azimuthDeg === undefined) {
        fail('camera.azimuthDeg', 'polar camera.position directly above/below target requires explicit azimuthDeg');
      }
      azimuthDeg = validateFiniteNumber(rawCamera.azimuthDeg, -360, 360, 'camera.azimuthDeg');
      elevationDeg = dy >= 0 ? 90 : -90;
    } else {
      if (rawCamera.azimuthDeg !== undefined) {
        fail('camera.azimuthDeg', 'azimuthDeg cannot be combined with non-polar camera.position');
      }
      azimuthDeg = Math.atan2(dx, dz) * RAD2DEG;
      elevationDeg = Math.atan2(dy, horiz) * RAD2DEG;
    }
    return {
      mode: 'position',
      focalLengthMm,
      near,
      far,
      rollDeg,
      target,
      position: [position[0], position[1], position[2]],
      azimuthDeg,
      elevationDeg,
      distance,
      frameFill: null,
      framingTargetId: firstObjectId
    };
  }

  if (hasDistance === hasFrameFill) {
    fail('camera', 'orbit camera requires exactly one of distance or frameFill');
  }
  const azimuthDeg = rawCamera.azimuthDeg === undefined
    ? 0
    : validateFiniteNumber(rawCamera.azimuthDeg, -360, 360, 'camera.azimuthDeg');
  const elevationDeg = rawCamera.elevationDeg === undefined
    ? 20
    : validateFiniteNumber(rawCamera.elevationDeg, -90, 90, 'camera.elevationDeg');

  const framingTargetId = rawCamera.framingTargetId === undefined
    ? firstObjectId
    : validateSafeId(rawCamera.framingTargetId, 'camera.framingTargetId');
  if (!nodeMap.has(framingTargetId)) {
    fail('camera.framingTargetId', `framingTargetId "${framingTargetId}" does not match any object id`);
  }

  if (hasDistance) {
    const distance = validateFiniteNumber(rawCamera.distance, 1e-6, 1e9, 'camera.distance');
    return {
      mode: 'orbit_distance',
      focalLengthMm,
      near,
      far,
      rollDeg,
      target,
      azimuthDeg,
      elevationDeg,
      distance,
      frameFill: null,
      framingTargetId
    };
  }

  const frameFill = validateFiniteNumber(
    rawCamera.frameFill,
    LIMITS.minFrameFill,
    LIMITS.maxFrameFill,
    'camera.frameFill'
  );
  return {
    mode: 'orbit_frame_fill',
    focalLengthMm,
    near,
    far,
    rollDeg,
    target,
    azimuthDeg,
    elevationDeg,
    distance: null,
    frameFill,
    framingTargetId
  };
}

export function validateSketch(raw) {
  assertPlainObject(raw, 'sketch');
  assertAllowedKeys(
    raw,
    new Set(['schemaVersion', 'id', 'canvas', 'background', 'ground', 'lighting', 'camera', 'objects']),
    'sketch'
  );

  const schemaVersion = raw.schemaVersion === undefined ? SCHEMA_VERSION : raw.schemaVersion;
  if (schemaVersion !== SCHEMA_VERSION) {
    fail('schemaVersion', `unsupported schemaVersion ${JSON.stringify(schemaVersion)} (expected "${SCHEMA_VERSION}")`);
  }
  const id = validateSafeId(raw.id, 'id');
  const canvas = validateCanvas(raw.canvas);
  const background = validateHexColor(raw.background, 'background', '#e9ecef');

  let ground = { enabled: true, y: 0, size: 40, color: '#cfd6dd' };
  if (raw.ground !== undefined) {
    assertPlainObject(raw.ground, 'ground');
    assertAllowedKeys(raw.ground, new Set(['enabled', 'y', 'size', 'color']), 'ground');
    if (raw.ground.enabled !== undefined && typeof raw.ground.enabled !== 'boolean') {
      fail('ground.enabled', 'must be a boolean');
    }
    ground = {
      enabled: raw.ground.enabled ?? true,
      y: raw.ground.y === undefined ? 0 : validateFiniteNumber(raw.ground.y, -1e7, 1e7, 'ground.y'),
      size: raw.ground.size === undefined
        ? 40
        : validateFiniteNumber(raw.ground.size, 1e-3, 1e5, 'ground.size', { strictMin: true }),
      color: validateHexColor(raw.ground.color, 'ground.color', '#cfd6dd')
    };
  }

  let lighting = {
    keyAzimuthDeg: -38,
    keyElevationDeg: 48,
    keyIntensity: 1.85,
    ambientIntensity: 0.75
  };
  if (raw.lighting !== undefined) {
    assertPlainObject(raw.lighting, 'lighting');
    assertAllowedKeys(
      raw.lighting,
      new Set(['keyAzimuthDeg', 'keyElevationDeg', 'keyIntensity', 'ambientIntensity']),
      'lighting'
    );
    lighting = {
      keyAzimuthDeg: raw.lighting.keyAzimuthDeg === undefined
        ? -38
        : validateFiniteNumber(raw.lighting.keyAzimuthDeg, -360, 360, 'lighting.keyAzimuthDeg'),
      keyElevationDeg: raw.lighting.keyElevationDeg === undefined
        ? 48
        : validateFiniteNumber(raw.lighting.keyElevationDeg, -90, 90, 'lighting.keyElevationDeg'),
      keyIntensity: raw.lighting.keyIntensity === undefined
        ? 1.85
        : validateFiniteNumber(raw.lighting.keyIntensity, 0, 10, 'lighting.keyIntensity'),
      ambientIntensity: raw.lighting.ambientIntensity === undefined
        ? 0.75
        : validateFiniteNumber(raw.lighting.ambientIntensity, 0, 10, 'lighting.ambientIntensity')
    };
  }

  const { objects, primitives, nodeMap } = validateObjectsTree(raw.objects);
  const camera = validateCamera(raw.camera, nodeMap, objects[0].id);

  return {
    schemaVersion,
    id,
    canvas,
    background,
    ground,
    lighting,
    camera,
    objects,
    primitives,
    nodeIds: Array.from(nodeMap.keys())
  };
}

export function classifyLensCategory(focalLengthMm) {
  if (focalLengthMm < 24) return 'ultra-wide';
  if (focalLengthMm < 35) return 'wide-angle';
  if (focalLengthMm <= 60) return 'standard';
  if (focalLengthMm <= 105) return 'medium-telephoto';
  return 'telephoto';
}

export function computeSensorGate(width, height, focalLengthMm) {
  const sensorWidthMm = width >= height ? FULL_FRAME_LONG_MM : FULL_FRAME_SHORT_MM;
  const sensorHeightMm = width >= height ? FULL_FRAME_SHORT_MM : FULL_FRAME_LONG_MM;
  const canvasAspect = width / height;
  const sensorAspect = sensorWidthMm / sensorHeightMm;

  let gateWidthMm;
  let gateHeightMm;
  if (canvasAspect >= sensorAspect) {
    gateWidthMm = sensorWidthMm;
    gateHeightMm = sensorWidthMm / canvasAspect;
  } else {
    gateHeightMm = sensorHeightMm;
    gateWidthMm = sensorHeightMm * canvasAspect;
  }

  const gateDiagonalMm = Math.hypot(gateWidthMm, gateHeightMm);
  const hfovRad = 2 * Math.atan(gateWidthMm / (2 * focalLengthMm));
  const vfovRad = 2 * Math.atan(gateHeightMm / (2 * focalLengthMm));
  const fPx = (width * focalLengthMm) / gateWidthMm;

  return {
    sensorWidthMm,
    sensorHeightMm,
    gateWidthMm,
    gateHeightMm,
    gateDiagonalMm,
    focalLengthMm,
    lensCategory: classifyLensCategory(focalLengthMm),
    hfovRad,
    vfovRad,
    hfovDeg: hfovRad * RAD2DEG,
    vfovDeg: vfovRad * RAD2DEG,
    fPx
  };
}

export function computeCameraBasis(azimuthDeg, elevationDeg, rollDeg = 0) {
  const az = azimuthDeg * DEG2RAD;
  const el = elevationDeg * DEG2RAD;
  const sa = Math.sin(az);
  const ca = Math.cos(az);
  const se = Math.sin(el);
  const ce = Math.abs(elevationDeg) === 90 ? 0 : Math.cos(el);

  // Smooth C^inf right-handed orthonormal basis across [-90, +90] including exact +-90 poles:
  // forward = [ce*sa, se, ce*ca], right0 = [ca, 0, -sa], up0 = cross(forward, right0) = [-se*sa, ce, -se*ca]
  const forward = [ce * sa, se, ce * ca];
  const right0 = [ca, 0, -sa];
  const up0 = [-se * sa, ce, -se * ca];

  if (Math.abs(rollDeg) < 1e-12) {
    return { right: right0, up: up0, forward };
  }
  const roll = rollDeg * DEG2RAD;
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  // Rotation by roll around viewing axis (-forward)
  const right = [
    right0[0] * cr - up0[0] * sr,
    right0[1] * cr - up0[1] * sr,
    right0[2] * cr - up0[2] * sr
  ];
  const up = [
    right0[0] * sr + up0[0] * cr,
    right0[1] * sr + up0[1] * cr,
    right0[2] * sr + up0[2] * cr
  ];
  return { right, up, forward };
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function aabbCorners(aabb) {
  const [minX, minY, minZ] = aabb.min;
  const [maxX, maxY, maxZ] = aabb.max;
  const corners = [];
  for (const x of [minX, maxX]) {
    for (const y of [minY, maxY]) {
      for (const z of [minZ, maxZ]) {
        corners.push([x, y, z]);
      }
    }
  }
  return corners;
}

export function solveFrameFillDistance({
  targetWorldAabb,
  aimTarget,
  basis,
  width,
  height,
  fPx,
  near,
  far,
  frameFill
}) {
  const cornersWorld = aabbCorners(targetWorldAabb);
  const cornersBasis = cornersWorld.map(q => {
    const delta = [q[0] - aimTarget[0], q[1] - aimTarget[1], q[2] - aimTarget[2]];
    return [dot3(basis.right, delta), dot3(basis.up, delta), dot3(basis.forward, delta)];
  });

  const zs = cornersBasis.map(p => p[2]);
  const zMax = Math.max(...zs);
  const zMin = Math.min(...zs);
  const aOffsets = zs.map(z => zMax - z); // a_i >= 0, d - z_i = h + a_i

  const hMin = Math.max(near * 1.05, 1e-6 - zMax);
  const hMax = far * 0.99 - (zMax - zMin);
  if (!(hMin < hMax)) {
    fail(
      'camera.frameFill',
      `no feasible orbit distance within [near, far] (${near}..${far}) for target depth span ${(zMax - zMin).toFixed(4)}`
    );
  }

  const shortSide = Math.min(width, height);
  const targetSpanPx = frameFill * shortSide;

  function spanPxAtH(h) {
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      const denom = h + aOffsets[i];
      if (!(denom > 0)) return NaN;
      const px = (fPx * cornersBasis[i][0]) / denom;
      const py = (fPx * cornersBasis[i][1]) / denom;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    return Math.max(maxX - minX, maxY - minY);
  }

  const validHRoots = [];
  for (let i = 0; i < 8; i++) {
    const ai = aOffsets[i];
    for (let j = i + 1; j < 8; j++) {
      const aj = aOffsets[j];
      for (const axis of [0, 1]) {
        const ui = cornersBasis[i][axis];
        const uj = cornersBasis[j][axis];
        for (const s of [-1, 1]) {
          // targetSpanPx * (h + a_i) * (h + a_j) = s * fPx * ((u_i - u_j) * h + (u_i * a_j - u_j * a_i))
          const qa = targetSpanPx;
          const qb = targetSpanPx * (ai + aj) - s * fPx * (ui - uj);
          const qc = targetSpanPx * ai * aj - s * fPx * (ui * aj - uj * ai);
          const disc = qb * qb - 4 * qa * qc;
          if (disc < -1e-10) continue;
          const sqrtDisc = Math.sqrt(Math.max(0, disc));
          for (const sign of [-1, 1]) {
            const h = (-qb + sign * sqrtDisc) / (2 * qa);
            if (!Number.isFinite(h) || h < hMin || h > hMax) continue;
            const span = spanPxAtH(h);
            if (Number.isFinite(span) && Math.abs(span - targetSpanPx) <= 1e-5) {
              validHRoots.push(h);
            }
          }
        }
      }
    }
  }

  if (validHRoots.length === 0) {
    fail(
      'camera.frameFill',
      `frameFill=${frameFill} (${targetSpanPx.toFixed(2)}px) has no valid orbit distance inside [near=${near}, far=${far}]`
    );
  }

  const hBest = Math.max(...validHRoots);
  const distance = zMax + hBest;
  return {
    distance,
    hBest,
    shortSide,
    targetSpanPx,
    achievedSpanPx: spanPxAtH(hBest)
  };
}

export function buildViewAndProjectionMatrices({ position, basis, sensor, near, far }) {
  const { right, up, forward } = basis;
  const cameraWorldMatrix = [
    right[0], right[1], right[2], 0,
    up[0], up[1], up[2], 0,
    forward[0], forward[1], forward[2], 0,
    position[0], position[1], position[2], 1
  ];

  const txView = -dot3(right, position);
  const tyView = -dot3(up, position);
  const tzView = -dot3(forward, position);
  const viewMatrix = [
    right[0], up[0], forward[0], 0,
    right[1], up[1], forward[1], 0,
    right[2], up[2], forward[2], 0,
    txView, tyView, tzView, 1
  ];

  const sx = (2 * sensor.focalLengthMm) / sensor.gateWidthMm;
  const sy = (2 * sensor.focalLengthMm) / sensor.gateHeightMm;
  const sz = -(far + near) / (far - near);
  const sw = -(2 * far * near) / (far - near);

  // Column-major OpenGL / WebGL [-1, 1] NDC depth projection matrix
  const projectionMatrix = [
    sx, 0, 0, 0,
    0, sy, 0, 0,
    0, 0, sz, -1,
    0, 0, sw, 0
  ];

  const viewProjectionMatrix = multiplyMat4(projectionMatrix, viewMatrix);
  return {
    cameraWorldMatrix,
    viewMatrix,
    projectionMatrix,
    viewProjectionMatrix,
    projScaleX: sx,
    projScaleY: sy
  };
}

function transformClip4(vp, p) {
  return [
    vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12],
    vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13],
    vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14],
    vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15]
  ];
}

export function projectWorldPoint(worldPoint, solved) {
  const [xc, yc, zc, wc] = transformClip4(solved.matrices.viewProjectionMatrix, worldPoint);
  if (!(wc > 0) || Math.abs(xc) > wc || Math.abs(yc) > wc || Math.abs(zc) > wc) {
    return null;
  }
  const xNdc = xc / wc;
  const yNdc = yc / wc;
  const zNdc = zc / wc;
  return {
    x: (xNdc * 0.5 + 0.5) * solved.canvas.width,
    y: (0.5 - yNdc * 0.5) * solved.canvas.height,
    ndcZ: zNdc
  };
}

const CLIP_PLANE_EVALS = Object.freeze([
  v => v[3] + v[0], // left:   w + x >= 0
  v => v[3] - v[0], // right:  w - x >= 0
  v => v[3] + v[1], // bottom: w + y >= 0
  v => v[3] - v[1], // top:    w - y >= 0
  v => v[3] + v[2], // near:   w + z >= 0
  v => v[3] - v[2]  // far:    w - z >= 0
]);

function clipPolygon4D(poly) {
  let current = poly;
  for (const evalPlane of CLIP_PLANE_EVALS) {
    if (current.length === 0) return [];
    const next = [];
    for (let i = 0; i < current.length; i++) {
      const a = current[i];
      const b = current[(i + 1) % current.length];
      const da = evalPlane(a);
      const db = evalPlane(b);
      const aIn = da >= -1e-12;
      const bIn = db >= -1e-12;
      if (aIn && bIn) {
        next.push(b);
      } else if (aIn && !bIn) {
        const denom = da - db;
        const t = Math.abs(denom) > 1e-18 ? da / denom : 0;
        next.push([
          a[0] + t * (b[0] - a[0]),
          a[1] + t * (b[1] - a[1]),
          a[2] + t * (b[2] - a[2]),
          a[3] + t * (b[3] - a[3])
        ]);
      } else if (!aIn && bIn) {
        const denom = da - db;
        const t = Math.abs(denom) > 1e-18 ? da / denom : 0;
        next.push([
          a[0] + t * (b[0] - a[0]),
          a[1] + t * (b[1] - a[1]),
          a[2] + t * (b[2] - a[2]),
          a[3] + t * (b[3] - a[3])
        ]);
        next.push(b);
      }
    }
    current = next;
  }
  return current;
}

function unprojectFrustumCornersWorld(solved) {
  const { position, basis, near, far } = solved.camera;
  const sx = solved.matrices.projScaleX;
  const sy = solved.matrices.projScaleY;
  const out = [];
  for (const [depth, zNdc] of [[near, -1], [far, 1]]) {
    for (const xNdc of [-1, 1]) {
      for (const yNdc of [-1, 1]) {
        const xv = (xNdc * depth) / sx;
        const yv = (yNdc * depth) / sy;
        const zv = -depth;
        const worldPt = [
          position[0] + xv * basis.right[0] + yv * basis.up[0] + zv * basis.forward[0],
          position[1] + xv * basis.right[1] + yv * basis.up[1] + zv * basis.forward[1],
          position[2] + xv * basis.right[2] + yv * basis.up[2] + zv * basis.forward[2]
        ];
        out.push({ worldPt, xNdc, yNdc, zNdc });
      }
    }
  }
  return out;
}

export function projectWorldAABB(worldAabb, solved) {
  const [minX, minY, minZ] = worldAabb.min;
  const [maxX, maxY, maxZ] = worldAabb.max;
  const vp = solved.matrices.viewProjectionMatrix;
  const { width, height } = solved.canvas;

  const corners = [
    [minX, minY, minZ],
    [maxX, minY, minZ],
    [maxX, maxY, minZ],
    [minX, maxY, minZ],
    [minX, minY, maxZ],
    [maxX, minY, maxZ],
    [maxX, maxY, maxZ],
    [minX, maxY, maxZ]
  ];
  const clipCorners = corners.map(c => transformClip4(vp, c));

  let clipped = false;
  for (const c of clipCorners) {
    for (const evalPlane of CLIP_PLANE_EVALS) {
      if (evalPlane(c) < -1e-9) {
        clipped = true;
        break;
      }
    }
    if (clipped) break;
  }

  const faceIndices = [
    [0, 4, 7, 3], // X-
    [1, 2, 6, 5], // X+
    [0, 1, 5, 4], // Y-
    [3, 7, 6, 2], // Y+
    [0, 3, 2, 1], // Z-
    [4, 5, 6, 7]  // Z+
  ];

  const pixelPts = [];
  for (const idxList of faceIndices) {
    const quad = idxList.map(idx => clipCorners[idx]);
    const surviving = clipPolygon4D(quad);
    for (const v of surviving) {
      if (!(v[3] > 1e-12)) continue;
      const xNdc = Math.max(-1, Math.min(1, v[0] / v[3]));
      const yNdc = Math.max(-1, Math.min(1, v[1] / v[3]));
      pixelPts.push([
        (xNdc * 0.5 + 0.5) * width,
        (0.5 - yNdc * 0.5) * height
      ]);
    }
  }

  // Union any of the 8 world-space frustum corners that lie inside the AABB
  const eps = 1e-9;
  for (const fc of unprojectFrustumCornersWorld(solved)) {
    const [wx, wy, wz] = fc.worldPt;
    if (
      wx >= minX - eps && wx <= maxX + eps &&
      wy >= minY - eps && wy <= maxY + eps &&
      wz >= minZ - eps && wz <= maxZ + eps
    ) {
      pixelPts.push([
        (fc.xNdc * 0.5 + 0.5) * width,
        (0.5 - fc.yNdc * 0.5) * height
      ]);
    }
  }

  if (pixelPts.length === 0) {
    return null;
  }

  let minPx = Infinity, maxPx = -Infinity;
  let minPy = Infinity, maxPy = -Infinity;
  for (const [px, py] of pixelPts) {
    if (px < minPx) minPx = px;
    if (px > maxPx) maxPx = px;
    if (py < minPy) minPy = py;
    if (py > maxPy) maxPy = py;
  }
  minPx = Math.max(0, Math.min(width, minPx));
  maxPx = Math.max(0, Math.min(width, maxPx));
  minPy = Math.max(0, Math.min(height, minPy));
  maxPy = Math.max(0, Math.min(height, maxPy));

  return {
    x: minPx,
    y: minPy,
    width: Math.max(0, maxPx - minPx),
    height: Math.max(0, maxPy - minPy),
    clipped
  };
}

export function computeHorizonCenterPct({ elevationDeg, rollDeg, sensor }) {
  if (Math.abs(rollDeg) >= 1e-6 || Math.abs(elevationDeg) >= 90 - 1e-9) {
    return null;
  }
  const elRad = elevationDeg * DEG2RAD;
  const sy = (2 * sensor.focalLengthMm) / sensor.gateHeightMm;
  const yNdc = sy * Math.tan(elRad);
  if (yNdc < -1 || yNdc > 1) {
    return null;
  }
  return (0.5 - yNdc * 0.5) * 100;
}

function wrap180(deg) {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  if (d === -180) d = 180;
  return d;
}

export function buildCameraPromptBlock(solved) {
  const { camera, sensor, lighting, canvas, analyticBounds } = solved;
  const el = camera.elevationDeg;
  let anglePhrase;
  if (el >= 75) anglePhrase = "Overhead top-down bird's-eye view";
  else if (el >= 40) anglePhrase = 'High-angle elevated view';
  else if (el >= 12) anglePhrase = 'Three-quarter elevated tabletop view';
  else if (el > -12) anglePhrase = 'Eye-level straight-on view';
  else if (el > -45) anglePhrase = 'Low-angle upward heroic view';
  else anglePhrase = "Steep upward worm's-eye view";

  if (Math.abs(camera.rollDeg) >= 1) {
    const dir = camera.rollDeg > 0 ? 'clockwise' : 'counter-clockwise';
    anglePhrase += ` with ${Math.round(Math.abs(camera.rollDeg))}-degree ${dir} Dutch tilt`;
  }

  const fLabel = Number.isInteger(sensor.focalLengthMm)
    ? String(sensor.focalLengthMm)
    : sensor.focalLengthMm.toFixed(1).replace(/\.0$/, '');
  const perspectiveByCategory = {
    'ultra-wide': 'expansive wide perspective',
    'wide-angle': 'expanded depth perspective',
    standard: 'natural human-eye perspective',
    'medium-telephoto': 'compressed perspective',
    telephoto: 'strongly compressed telephoto perspective'
  };
  const lensPhrase = `${fLabel}mm ${sensor.lensCategory} 35mm-equivalent lens, ${perspectiveByCategory[sensor.lensCategory]}`;

  const shortSide = Math.min(canvas.width, canvas.height);
  const targetBox = analyticBounds[camera.framingTargetId];
  let fillRatio = null;
  if (targetBox && targetBox.width > 0 && targetBox.height > 0) {
    fillRatio = Math.min(1, Math.max(targetBox.width, targetBox.height) / shortSide);
  }
  const fillPct = fillRatio !== null ? Math.max(1, Math.round(fillRatio * 100)) : null;
  const fillPhrase = fillPct !== null ? `primary subject filling ${fillPct}% of frame` : null;

  const hPct = camera.horizonCenterPct;
  let horizonPhrase = null;
  if (hPct !== null) {
    if (hPct < 20) horizonPhrase = 'horizon near top edge';
    else if (hPct < 42) horizonPhrase = 'horizon near upper third';
    else if (hPct <= 58) horizonPhrase = 'horizon near vertical center';
    else if (hPct <= 80) horizonPhrase = 'horizon near lower third';
    else horizonPhrase = 'horizon near bottom edge';
  }

  const keyAz = lighting.keyAzimuthDeg * DEG2RAD;
  const keyEl = lighting.keyElevationDeg * DEG2RAD;
  const keyCosEl = Math.abs(lighting.keyElevationDeg) === 90 ? 0 : Math.cos(keyEl);
  const keyDirWorld = [
    keyCosEl * Math.sin(keyAz),
    Math.sin(keyEl),
    keyCosEl * Math.cos(keyAz)
  ];
  const keyRight = dot3(camera.basis.right, keyDirWorld);
  const keyUp = dot3(camera.basis.up, keyDirWorld);
  const horizDir = keyRight < -0.2 ? 'left' : keyRight > 0.2 ? 'right' : 'frontal';
  const vertDir = keyUp > 0.2 ? 'upper' : keyUp < -0.2 ? 'lower' : 'side';
  const lightDirLabel = vertDir === 'side' && horizDir === 'frontal'
    ? 'frontal'
    : `${vertDir}-${horizDir}`;
  const lightPhrase = `soft ${lightDirLabel} directional key light`;

  return [anglePhrase, lensPhrase, fillPhrase, horizonPhrase, lightPhrase]
    .filter(Boolean)
    .join(', ');
}

function collectNodeWorldAabbs(nodes, map = new Map()) {
  for (const node of nodes) {
    map.set(node.id, node.worldAabb);
    if (node.type === 'group') {
      collectNodeWorldAabbs(node.children, map);
    }
  }
  return map;
}

export function solveCamera(sketchOrRaw) {
  const sketch = sketchOrRaw && Array.isArray(sketchOrRaw.primitives)
    ? sketchOrRaw
    : validateSketch(sketchOrRaw);

  const { width, height } = sketch.canvas;
  const cam = sketch.camera;
  const sensor = computeSensorGate(width, height, cam.focalLengthMm);
  let basis;
  if (cam.mode === 'position' && Array.isArray(cam.position)) {
    const dx = cam.position[0] - cam.target[0];
    const dy = cam.position[1] - cam.target[1];
    const dz = cam.position[2] - cam.target[2];
    const dist = Math.hypot(dx, dy, dz);
    const horiz = Math.hypot(dx, dz);
    if (horiz >= 1e-6) {
      const forward = [dx / dist, dy / dist, dz / dist];
      const right0 = [dz / horiz, 0, -dx / horiz];
      const up0 = [
        forward[1] * right0[2] - forward[2] * right0[1],
        forward[2] * right0[0] - forward[0] * right0[2],
        forward[0] * right0[1] - forward[1] * right0[0]
      ];
      if (Math.abs(cam.rollDeg) < 1e-12) {
        basis = { right: right0, up: up0, forward };
      } else {
        const roll = cam.rollDeg * DEG2RAD;
        const cr = Math.cos(roll);
        const sr = Math.sin(roll);
        basis = {
          right: [
            right0[0] * cr - up0[0] * sr,
            right0[1] * cr - up0[1] * sr,
            right0[2] * cr - up0[2] * sr
          ],
          up: [
            right0[0] * sr + up0[0] * cr,
            right0[1] * sr + up0[1] * cr,
            right0[2] * sr + up0[2] * cr
          ],
          forward
        };
      }
    } else {
      basis = computeCameraBasis(cam.azimuthDeg, cam.elevationDeg, cam.rollDeg);
    }
  } else {
    basis = computeCameraBasis(cam.azimuthDeg, cam.elevationDeg, cam.rollDeg);
  }
  const worldAabbs = collectNodeWorldAabbs(sketch.objects);

  let distance = cam.distance;
  let frameFillDetails = null;
  if (cam.mode === 'orbit_frame_fill') {
    const targetWorldAabb = worldAabbs.get(cam.framingTargetId);
    frameFillDetails = solveFrameFillDistance({
      targetWorldAabb,
      aimTarget: cam.target,
      basis,
      width,
      height,
      fPx: sensor.fPx,
      near: cam.near,
      far: cam.far,
      frameFill: cam.frameFill
    });
    distance = frameFillDetails.distance;
  }

  const position = cam.mode === 'position' && Array.isArray(cam.position)
    ? [cam.position[0], cam.position[1], cam.position[2]]
    : [
        cam.target[0] + distance * basis.forward[0],
        cam.target[1] + distance * basis.forward[1],
        cam.target[2] + distance * basis.forward[2]
      ];

  const matrices = buildViewAndProjectionMatrices({
    position,
    basis,
    sensor,
    near: cam.near,
    far: cam.far
  });

  const horizonCenterPct = computeHorizonCenterPct({
    elevationDeg: cam.elevationDeg,
    rollDeg: cam.rollDeg,
    sensor
  });

  const solved = {
    schemaVersion: sketch.schemaVersion,
    id: sketch.id,
    canvas: sketch.canvas,
    background: sketch.background,
    ground: sketch.ground,
    lighting: sketch.lighting,
    sensor,
    camera: {
      mode: cam.mode,
      focalLengthMm: cam.focalLengthMm,
      near: cam.near,
      far: cam.far,
      rollDeg: cam.rollDeg,
      target: cam.target,
      azimuthDeg: cam.azimuthDeg,
      elevationDeg: cam.elevationDeg,
      distance,
      position,
      frameFill: cam.frameFill,
      framingTargetId: cam.framingTargetId,
      frameFillSolved: frameFillDetails,
      horizonCenterPct,
      basis
    },
    matrices: {
      cameraWorldMatrix: matrices.cameraWorldMatrix,
      viewMatrix: matrices.viewMatrix,
      projectionMatrix: matrices.projectionMatrix,
      viewProjectionMatrix: matrices.viewProjectionMatrix,
      projScaleX: matrices.projScaleX,
      projScaleY: matrices.projScaleY
    },
    analyticBounds: {},
    cameraPromptBlock: ''
  };

  for (const [nodeId, aabb] of worldAabbs.entries()) {
    solved.analyticBounds[nodeId] = projectWorldAABB(aabb, solved);
  }
  solved.cameraPromptBlock = buildCameraPromptBlock(solved);
  return { sketch, solved };
}
