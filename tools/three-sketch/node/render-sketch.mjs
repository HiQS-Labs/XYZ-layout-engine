// Offline Playwright + Three.js WebGL2 camera-sketch rasterizer & CLI.
// Serves an exact 5-route path-preserved synthetic-origin closure on
// https://three-sketch.invalid with all other requests aborted and logged.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { launchPlaywright } from '../../render.mjs';
import { within, readBounded, LIMITS as REQUEST_LIMITS } from '../../request.mjs';
import { publishForReview, reviewRoot } from '../../review.mjs';
import { encodeRgba8Png } from '../../asset-gen-spike/core/png.mjs';
import { atomicWriteBytes, ingestPngBytes } from '../../asset-gen-spike/node/png-ingest.mjs';
import { SketchValidationError, validateSketch, solveCamera } from '../core/camera-sketch.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

export const SYNTHETIC_ORIGIN = 'https://three-sketch.invalid';
const REVIEW_PROJECT_RE = /^[a-z0-9][a-z0-9._-]*$/i;
const MAX_RUNTIME_MODULE_BYTES = 5 * 1024 * 1024;

const BOOTSTRAP_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <link rel="icon" href="data:,">
  <title>three-sketch offline rasterizer</title>
  <style>html,body{margin:0;padding:0;overflow:hidden;background:#000}</style>
</head>
<body>
<script type="module">
import * as THREE from '/node_modules/three/build/three.module.js';
import * as cameraCore from '/tools/three-sketch/core/camera-sketch.mjs';

window.__threeSketchCore = cameraCore;

function uint8ToBase64(u8) {
  const CHUNK = 0x8000;
  const parts = [];
  for (let i = 0; i < u8.byteLength; i += CHUNK) {
    parts.push(String.fromCharCode.apply(null, u8.subarray(i, i + CHUNK)));
  }
  return btoa(parts.join(''));
}

function unflipRgbaRows(glPixels, width, height) {
  const stride = width * 4;
  const out = new Uint8Array(stride * height);
  for (let yTop = 0; yTop < height; yTop++) {
    const srcOff = (height - 1 - yTop) * stride;
    const dstOff = yTop * stride;
    out.set(glPixels.subarray(srcOff, srcOff + stride), dstOff);
  }
  return out;
}

function buildGeometry(prim) {
  switch (prim.type) {
    case 'box':
      return new THREE.BoxGeometry(prim.size[0], prim.size[1], prim.size[2]);
    case 'sphere':
      return new THREE.SphereGeometry(prim.radius, 64, 48);
    case 'cylinder':
      return new THREE.CylinderGeometry(prim.radiusTop, prim.radiusBottom, prim.height, 64, 48);
    case 'cone':
      return new THREE.ConeGeometry(prim.radius, prim.height, 64, 48);
    case 'plane':
      return new THREE.PlaneGeometry(prim.size[0], prim.size[1]);
    default:
      throw new Error('Unsupported primitive type: ' + prim.type);
  }
}

window.__renderThreeSketch = async function renderThreeSketch(payload) {
  const { sketch, solved, emitMask } = payload;
  const { width, height } = solved.canvas;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    depth: true,
    stencil: false,
    preserveDrawingBuffer: true,
    premultipliedAlpha: false
  });
  if (!gl) {
    throw new Error('WebGL2 context creation failed in headless Chromium');
  }

  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const webglVendor = String(
    dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR)
  );
  const webglRenderer = String(
    dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
  );

  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    premultipliedAlpha: false
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  // Core owns camera world/view/projection matrices directly (zero lookAt or setFocalLength)
  const camera = new THREE.PerspectiveCamera();
  camera.matrixAutoUpdate = false;
  camera.matrixWorldAutoUpdate = false;
  camera.matrixWorld.fromArray(solved.matrices.cameraWorldMatrix);
  camera.matrixWorldInverse.fromArray(solved.matrices.viewMatrix);
  camera.projectionMatrix.fromArray(solved.matrices.projectionMatrix);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

  const geometries = sketch.primitives.map(buildGeometry);

  // Pass 1: Matte clay render
  const clayScene = new THREE.Scene();
  const clayMaterials = [];

  const hemi = new THREE.HemisphereLight(0xffffff, 0xc8d0d8, solved.lighting.ambientIntensity);
  clayScene.add(hemi);

  const kaz = (solved.lighting.keyAzimuthDeg * Math.PI) / 180;
  const kel = (solved.lighting.keyElevationDeg * Math.PI) / 180;
  const keyDist = Math.max(50, solved.camera.distance * 4);
  const [tx, ty, tz] = solved.camera.target;
  const keyLight = new THREE.DirectionalLight(0xffffff, solved.lighting.keyIntensity);
  keyLight.position.set(
    tx + keyDist * Math.cos(kel) * Math.sin(kaz),
    ty + keyDist * Math.sin(kel),
    tz + keyDist * Math.cos(kel) * Math.cos(kaz)
  );
  keyLight.target.position.set(tx, ty, tz);
  clayScene.add(keyLight);
  clayScene.add(keyLight.target);

  let groundGeom = null;
  let groundMat = null;
  if (solved.ground.enabled) {
    groundGeom = new THREE.PlaneGeometry(solved.ground.size, solved.ground.size);
    groundMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(solved.ground.color),
      side: THREE.DoubleSide
    });
    const groundMesh = new THREE.Mesh(groundGeom, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(tx, solved.ground.y, tz);
    groundMesh.updateMatrix();
    groundMesh.updateMatrixWorld(true);
    groundMesh.frustumCulled = false;
    clayScene.add(groundMesh);
  }

  for (let i = 0; i < sketch.primitives.length; i++) {
    const prim = sketch.primitives[i];
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(prim.color),
      side: prim.type === 'plane' ? THREE.DoubleSide : THREE.FrontSide
    });
    clayMaterials.push(mat);
    const mesh = new THREE.Mesh(geometries[i], mat);
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.matrix.fromArray(prim.worldMatrix);
    mesh.matrixWorld.fromArray(prim.worldMatrix);
    mesh.frustumCulled = false;
    clayScene.add(mesh);
  }

  renderer.setRenderTarget(null);
  renderer.setClearColor(new THREE.Color(solved.background), 1);
  renderer.clear(true, true, true);
  renderer.render(clayScene, camera);
  gl.finish();

  const clayGl = new Uint8Array(width * height * 4);
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, clayGl);
  const clayRgba = unflipRgbaRows(clayGl, width, height);
  for (let p = 3; p < clayRgba.byteLength; p += 4) {
    clayRgba[p] = 255;
  }

  // Pass 2: Non-antialiased linear-RGB flat-ID & pure-binary {0, 255} mask pass
  const idTarget = new THREE.WebGLRenderTarget(width, height, {
    samples: 0,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    colorSpace: THREE.NoColorSpace,
    depthBuffer: true,
    stencilBuffer: false
  });

  const idScene = new THREE.Scene();
  const idMaterials = [];
  for (let i = 0; i < sketch.primitives.length; i++) {
    const prim = sketch.primitives[i];
    const id = prim.flatId;
    const mat = new THREE.MeshBasicMaterial({
      toneMapped: false,
      side: prim.type === 'plane' ? THREE.DoubleSide : THREE.FrontSide
    });
    mat.color.setRGB(
      ((id >> 16) & 255) / 255,
      ((id >> 8) & 255) / 255,
      (id & 255) / 255,
      THREE.LinearSRGBColorSpace
    );
    idMaterials.push(mat);
    const mesh = new THREE.Mesh(geometries[i], mat);
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.matrix.fromArray(prim.worldMatrix);
    mesh.matrixWorld.fromArray(prim.worldMatrix);
    mesh.frustumCulled = false;
    idScene.add(mesh);
  }

  renderer.setRenderTarget(idTarget);
  renderer.setClearColor(new THREE.Color(0, 0, 0), 1);
  renderer.clear(true, true, true);
  renderer.render(idScene, camera);

  const idGl = new Uint8Array(width * height * 4);
  renderer.readRenderTargetPixels(idTarget, 0, 0, width, height, idGl);
  const idRgba = unflipRgbaRows(idGl, width, height);

  const maxFlatId = sketch.primitives.length;
  const primBoxes = Array.from({ length: maxFlatId + 1 }, () => null);
  let subjMinX = Infinity, subjMinY = Infinity, subjMaxX = -Infinity, subjMaxY = -Infinity;
  let subjVisiblePixels = 0;
  const maskRgba = emitMask ? new Uint8Array(width * height * 4) : null;

  for (let y = 0; y < height; y++) {
    const rowOff = y * width * 4;
    for (let x = 0; x < width; x++) {
      const off = rowOff + x * 4;
      const unpackedId = (idRgba[off] << 16) | (idRgba[off + 1] << 8) | idRgba[off + 2];
      const hit = unpackedId >= 1 && unpackedId <= maxFlatId;
      if (hit) {
        subjVisiblePixels += 1;
        if (x < subjMinX) subjMinX = x;
        if (x > subjMaxX) subjMaxX = x;
        if (y < subjMinY) subjMinY = y;
        if (y > subjMaxY) subjMaxY = y;
        let pb = primBoxes[unpackedId];
        if (!pb) {
          pb = { minX: x, minY: y, maxX: x, maxY: y, visiblePixels: 1 };
          primBoxes[unpackedId] = pb;
        } else {
          if (x < pb.minX) pb.minX = x;
          if (x > pb.maxX) pb.maxX = x;
          if (y < pb.minY) pb.minY = y;
          if (y > pb.maxY) pb.maxY = y;
          pb.visiblePixels += 1;
        }
      }
      if (maskRgba) {
        const v = hit ? 255 : 0;
        maskRgba[off] = v;
        maskRgba[off + 1] = v;
        maskRgba[off + 2] = v;
        maskRgba[off + 3] = 255;
      }
    }
  }

  const accumByNodeId = new Map();
  for (const nodeId of sketch.nodeIds) {
    accumByNodeId.set(nodeId, null);
  }

  function mergeBox(nodeId, srcBox) {
    if (!srcBox) return;
    const cur = accumByNodeId.get(nodeId);
    if (!cur) {
      accumByNodeId.set(nodeId, { ...srcBox });
    } else {
      cur.minX = Math.min(cur.minX, srcBox.minX);
      cur.minY = Math.min(cur.minY, srcBox.minY);
      cur.maxX = Math.max(cur.maxX, srcBox.maxX);
      cur.maxY = Math.max(cur.maxY, srcBox.maxY);
      cur.visiblePixels += srcBox.visiblePixels;
    }
  }

  for (const prim of sketch.primitives) {
    const pb = primBoxes[prim.flatId];
    mergeBox(prim.id, pb);
    for (const groupId of prim.ancestorGroupIds) {
      mergeBox(groupId, pb);
    }
  }

  const objectBounds = {};
  for (const [nodeId, box] of accumByNodeId.entries()) {
    objectBounds[nodeId] = box
      ? {
          x: box.minX,
          y: box.minY,
          width: box.maxX - box.minX + 1,
          height: box.maxY - box.minY + 1,
          visiblePixels: box.visiblePixels
        }
      : null;
  }

  const subjectBBox = subjVisiblePixels > 0
    ? {
        x: subjMinX,
        y: subjMinY,
        width: subjMaxX - subjMinX + 1,
        height: subjMaxY - subjMinY + 1,
        visiblePixels: subjVisiblePixels
      }
    : null;

  for (const g of geometries) g.dispose();
  if (groundGeom) groundGeom.dispose();
  if (groundMat) groundMat.dispose();
  for (const m of clayMaterials) m.dispose();
  for (const m of idMaterials) m.dispose();
  idTarget.dispose();
  renderer.dispose();

  return {
    webglVendor,
    webglRenderer,
    subjectBBox,
    objectBounds,
    clayBase64: uint8ToBase64(clayRgba),
    maskBase64: maskRgba ? uint8ToBase64(maskRgba) : null
  };
};

window.__threeSketchReady = true;
</script>
</body>
</html>
`;

function resolveThroughExistingAncestor(targetPath) {
  const abs = path.resolve(targetPath);
  if (fs.existsSync(abs)) {
    return fs.realpathSync(abs);
  }
  const tail = [];
  let cur = abs;
  while (!fs.existsSync(cur)) {
    const parent = path.dirname(cur);
    if (parent === cur) break;
    tail.unshift(path.basename(cur));
    cur = parent;
  }
  const realBase = fs.existsSync(cur) ? fs.realpathSync(cur) : cur;
  return path.join(realBase, ...tail);
}

async function readRepoRuntimeAsset(relFromRepo, maxBytes, field) {
  const repoRootReal = fs.realpathSync(REPO_ROOT);
  const candidate = path.join(REPO_ROOT, relFromRepo);
  let realTarget;
  try {
    realTarget = fs.realpathSync(candidate);
  } catch {
    throw new SketchValidationError(field, `missing required local runtime file: ${relFromRepo}`);
  }
  if (!within(repoRootReal, realTarget)) {
    throw new SketchValidationError(field, `runtime file escapes repository root: ${relFromRepo}`);
  }
  return await readBounded(realTarget, maxBytes, field);
}

let cachedRuntimeBundlePromise = null;
export async function loadOfflineRuntimeBundle() {
  if (!cachedRuntimeBundlePromise) {
    cachedRuntimeBundlePromise = (async () => {
      const [threePkgBuf, threeModuleBuf, threeCoreBuf, cameraCoreBuf, nanoBananaBuf] = await Promise.all([
        readRepoRuntimeAsset('node_modules/three/package.json', REQUEST_LIMITS.inputBytes, 'three.package'),
        readRepoRuntimeAsset('node_modules/three/build/three.module.js', MAX_RUNTIME_MODULE_BYTES, 'three.module'),
        readRepoRuntimeAsset('node_modules/three/build/three.core.js', MAX_RUNTIME_MODULE_BYTES, 'three.core'),
        readRepoRuntimeAsset('tools/three-sketch/core/camera-sketch.mjs', REQUEST_LIMITS.inputBytes, 'core.camera-sketch'),
        readRepoRuntimeAsset('tools/asset-gen-spike/core/nano-banana.mjs', REQUEST_LIMITS.inputBytes, 'core.nano-banana')
      ]);
      const threePkg = JSON.parse(threePkgBuf.toString('utf8'));
      const routes = new Map([
        [`${SYNTHETIC_ORIGIN}/index.html`, { contentType: 'text/html; charset=utf-8', body: Buffer.from(BOOTSTRAP_HTML, 'utf8') }],
        [`${SYNTHETIC_ORIGIN}/node_modules/three/build/three.module.js`, { contentType: 'text/javascript; charset=utf-8', body: threeModuleBuf }],
        [`${SYNTHETIC_ORIGIN}/node_modules/three/build/three.core.js`, { contentType: 'text/javascript; charset=utf-8', body: threeCoreBuf }],
        [`${SYNTHETIC_ORIGIN}/tools/three-sketch/core/camera-sketch.mjs`, { contentType: 'text/javascript; charset=utf-8', body: cameraCoreBuf }],
        [`${SYNTHETIC_ORIGIN}/tools/asset-gen-spike/core/nano-banana.mjs`, { contentType: 'text/javascript; charset=utf-8', body: nanoBananaBuf }]
      ]);
      return {
        threeVersion: String(threePkg.version),
        routes
      };
    })();
  }
  return await cachedRuntimeBundlePromise;
}

export async function createOfflineSketchContext(browser, { width = 1024, height = 1024 } = {}) {
  const bundle = await loadOfflineRuntimeBundle();
  const blockedRequests = [];
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    javaScriptEnabled: true,
    offline: true,
    serviceWorkers: 'block'
  });

  await context.route('**/*', async route => {
    const url = route.request().url();
    const entry = bundle.routes.get(url);
    if (entry) {
      await route.fulfill({
        status: 200,
        contentType: entry.contentType,
        body: entry.body
      });
      return;
    }
    blockedRequests.push(url);
    await route.abort();
  });

  const page = await context.newPage();
  await page.goto(`${SYNTHETIC_ORIGIN}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__threeSketchReady === true);

  return {
    context,
    page,
    blockedRequests,
    threeVersion: bundle.threeVersion,
    chromiumVersion: browser.version()
  };
}

function splitExistingAndMissing(targetPath) {
  let cur = path.resolve(targetPath);
  const missing = [];
  let symlinkHops = 0;

  while (true) {
    let lst = null;
    try {
      lst = fs.lstatSync(cur);
    } catch {
      lst = null;
    }

    if (lst !== null) {
      if (lst.isSymbolicLink()) {
        if (fs.existsSync(cur)) {
          const realBase = fs.realpathSync(cur);
          const baseStat = fs.statSync(realBase);
          return { realBase, baseStat, missing };
        }
        if (++symlinkHops > 16) {
          throw new SketchValidationError('outDir', `too many symbolic link levels while resolving: ${targetPath}`);
        }
        const linkTarget = fs.readlinkSync(cur);
        cur = path.resolve(path.dirname(cur), linkTarget);
        continue;
      }
      const realBase = fs.realpathSync(cur);
      const baseStat = fs.statSync(realBase);
      return { realBase, baseStat, missing };
    }

    const parent = path.dirname(cur);
    if (parent === cur) {
      const baseStat = fs.statSync(cur);
      return { realBase: cur, baseStat, missing };
    }
    missing.unshift(path.basename(cur));
    cur = parent;
  }
}

function toggleCasedName(name) {
  const lower = name.toLowerCase();
  const upper = name.toUpperCase();
  if (lower === upper) return null;
  return name === lower ? upper : lower;
}

function isDirectoryCaseInsensitive(existingDir, dirStat = fs.statSync(existingDir)) {
  const targetDev = dirStat.dev;
  let cur = existingDir;
  while (true) {
    let curSt;
    try {
      curSt = fs.statSync(cur);
    } catch {
      break;
    }
    if (curSt.dev !== targetDev) break;
    const parent = path.dirname(cur);
    if (parent === cur) break;
    const toggled = toggleCasedName(path.basename(cur));
    if (toggled !== null) {
      try {
        const altSt = fs.statSync(path.join(parent, toggled));
        return altSt.dev === curSt.dev && altSt.ino === curSt.ino;
      } catch {
        return false;
      }
    }
    cur = parent;
  }
  try {
    for (const entry of fs.readdirSync(existingDir)) {
      const toggled = toggleCasedName(entry);
      if (toggled !== null) {
        try {
          const st1 = fs.statSync(path.join(existingDir, entry));
          const st2 = fs.statSync(path.join(existingDir, toggled));
          return st1.dev === st2.dev && st1.ino === st2.ino;
        } catch {
          return false;
        }
      }
    }
  } catch {
    // ignore unreadable directory
  }
  return process.platform === 'darwin' || process.platform === 'win32';
}

function existingHasAncestorInode(startRealDir, targetStat) {
  let cur = startRealDir;
  while (true) {
    let st;
    try {
      st = fs.statSync(cur);
    } catch {
      return false;
    }
    if (st.dev === targetStat.dev && st.ino === targetStat.ino) {
      return true;
    }
    const parent = path.dirname(cur);
    if (parent === cur) return false;
    cur = parent;
  }
}

function segmentsFilesystemEquivalent(segA, segB, caseInsensitive) {
  if (!caseInsensitive) return segA === segB;
  return (
    segA.normalize('NFD').toUpperCase().toLowerCase() ===
    segB.normalize('NFD').toUpperCase().toLowerCase()
  );
}

function isSameOrDescendantDestination(candidatePath, containerPath) {
  const cand = splitExistingAndMissing(candidatePath);
  const cont = splitExistingAndMissing(containerPath);

  if (cont.missing.length === 0) {
    return existingHasAncestorInode(cand.realBase, cont.baseStat);
  }

  if (cand.baseStat.dev !== cont.baseStat.dev || cand.baseStat.ino !== cont.baseStat.ino) {
    return false;
  }
  if (cand.missing.length < cont.missing.length) {
    return false;
  }
  const caseInsensitive = isDirectoryCaseInsensitive(cont.realBase, cont.baseStat);
  for (let i = 0; i < cont.missing.length; i++) {
    if (!segmentsFilesystemEquivalent(cand.missing[i], cont.missing[i], caseInsensitive)) {
      return false;
    }
  }
  return true;
}

export function validateOutDirAndReviewDestination(
  outDir,
  publishReview = null,
  { reviewRootDir = reviewRoot, sketchId = null, emitMask = false, plannedOutputPaths = [] } = {}
) {
  if (typeof outDir !== 'string' || !outDir.trim()) {
    throw new SketchValidationError('outDir', '--out-dir requires a non-empty directory path');
  }
  const absOutDir = path.resolve(outDir);
  if (fs.existsSync(absOutDir)) {
    const lst = fs.lstatSync(absOutDir);
    if (lst.isSymbolicLink()) {
      const realSt = fs.statSync(absOutDir);
      if (!realSt.isDirectory()) {
        throw new SketchValidationError('outDir', `--out-dir symlink target is not a directory: ${outDir}`);
      }
    } else if (!lst.isDirectory()) {
      throw new SketchValidationError('outDir', `--out-dir exists and is not a directory: ${outDir}`);
    }
  }

  const resolvedOutDir = resolveThroughExistingAncestor(absOutDir);

  if (publishReview !== null && publishReview !== undefined) {
    if (typeof publishReview !== 'string' || !REVIEW_PROJECT_RE.test(publishReview) || publishReview.includes('..')) {
      throw new SketchValidationError(
        'publishReview',
        `review project name ${JSON.stringify(publishReview)} must match /^[a-z0-9][a-z0-9._-]*$/i without ".."`
      );
    }
    const rawReviewProjectDir = path.join(reviewRootDir, publishReview);
    const reservedGalleryIndex = path.join(reviewRootDir, 'index.html');
    if (
      publishReview.toLowerCase() === 'index.html' ||
      isSameOrDescendantDestination(rawReviewProjectDir, reservedGalleryIndex)
    ) {
      throw new SketchValidationError(
        'publishReview',
        `review project name ${JSON.stringify(publishReview)} collides with reserved REVIEW/index.html gallery entry point`
      );
    }
    if (isSameOrDescendantDestination(absOutDir, reservedGalleryIndex)) {
      throw new SketchValidationError(
        'outDir',
        `--out-dir (${outDir}) collides with reserved REVIEW/index.html gallery entry point`
      );
    }
    const resolvedReviewRoot = resolveThroughExistingAncestor(reviewRootDir);
    const lexicalReviewProjectDir = path.join(resolvedReviewRoot, publishReview);
    const resolvedReviewProjectDir = resolveThroughExistingAncestor(rawReviewProjectDir);

    if (
      within(lexicalReviewProjectDir, resolvedOutDir) ||
      within(resolvedReviewProjectDir, resolvedOutDir) ||
      isSameOrDescendantDestination(absOutDir, rawReviewProjectDir)
    ) {
      throw new SketchValidationError(
        'publishReview',
        `--out-dir (${outDir}) equals or is contained in REVIEW/${publishReview}/, which publishForReview replaces`
      );
    }

    const derivedTargets =
      typeof sketchId === 'string' && sketchId.length > 0
        ? [
            path.join(resolvedOutDir, `${sketchId}.clay.png`),
            path.join(resolvedOutDir, `${sketchId}.sketch-receipt.json`),
            ...(emitMask ? [path.join(resolvedOutDir, `${sketchId}.mask.png`)] : [])
          ]
        : [];
    for (const targetPath of [...derivedTargets, ...plannedOutputPaths]) {
      if (!targetPath) continue;
      if (
        isSameOrDescendantDestination(targetPath, rawReviewProjectDir) ||
        isSameOrDescendantDestination(rawReviewProjectDir, targetPath)
      ) {
        throw new SketchValidationError(
          'publishReview',
          `review project destination REVIEW/${publishReview} collides with planned output file ${path.basename(targetPath)}`
        );
      }
    }
  }

  return { absOutDir, resolvedOutDir };
}

function assertSafeOutputTarget(resolvedOutDir, filename) {
  const target = path.join(resolvedOutDir, filename);
  if (!within(resolvedOutDir, target)) {
    throw new SketchValidationError('outDir', `output path escapes --out-dir: ${filename}`);
  }
  if (fs.existsSync(target) && fs.lstatSync(target).isSymbolicLink()) {
    throw new SketchValidationError('outDir', `refusing to overwrite symbolic link output target: ${target}`);
  }
  return target;
}

export async function renderSketchObject({
  rawSketch,
  outDir = null,
  emitMask = false,
  publishReview = null,
  reviewRootDir = reviewRoot,
  browser = null
}) {
  // Validate CLI destination, planned output collisions & REVIEW overlap BEFORE any disk writes or Chromium work
  let outPaths = null;
  if (outDir !== null) {
    const { resolvedOutDir } = validateOutDirAndReviewDestination(outDir, publishReview, { reviewRootDir });
    const normalizedPreview = validateSketch(rawSketch);
    validateOutDirAndReviewDestination(outDir, publishReview, {
      reviewRootDir,
      sketchId: normalizedPreview.id,
      emitMask
    });
    const clayPath = assertSafeOutputTarget(resolvedOutDir, `${normalizedPreview.id}.clay.png`);
    const maskPath = emitMask ? assertSafeOutputTarget(resolvedOutDir, `${normalizedPreview.id}.mask.png`) : null;
    const receiptPath = assertSafeOutputTarget(resolvedOutDir, `${normalizedPreview.id}.sketch-receipt.json`);
    outPaths = {
      resolvedOutDir,
      clayPath,
      maskPath,
      receiptPath
    };
  } else if (publishReview !== null) {
    throw new SketchValidationError('publishReview', '--publish-review requires --out-dir');
  }

  const { sketch, solved } = solveCamera(rawSketch);
  const ownsBrowser = !browser;
  const activeBrowser = browser ?? (await launchPlaywright());

  try {
    const session = await createOfflineSketchContext(activeBrowser, {
      width: solved.canvas.width,
      height: solved.canvas.height
    });
    try {
      const browserResult = await session.page.evaluate(
        payload => window.__renderThreeSketch(payload),
        { sketch, solved, emitMask }
      );
      if (session.blockedRequests.length > 0) {
        throw new Error(
          `Offline closure aborted unexpected request(s): ${session.blockedRequests.join(', ')}`
        );
      }

      const clayRgba = new Uint8Array(Buffer.from(browserResult.clayBase64, 'base64'));
      const rawClayPng = await encodeRgba8Png(clayRgba, solved.canvas.width, solved.canvas.height);
      const ingestedClay = await ingestPngBytes(rawClayPng, {
        requireAlpha: false,
        requireRendererCompatible: true
      });

      let ingestedMask = null;
      let maskRgba = null;
      if (emitMask) {
        maskRgba = new Uint8Array(Buffer.from(browserResult.maskBase64, 'base64'));
        const rawMaskPng = await encodeRgba8Png(maskRgba, solved.canvas.width, solved.canvas.height);
        ingestedMask = await ingestPngBytes(rawMaskPng, {
          requireAlpha: false,
          requireRendererCompatible: true
        });
      }

      if (outPaths) {
        fs.mkdirSync(outPaths.resolvedOutDir, { recursive: true });
        // Re-verify realpath post-mkdir so no symlink race slipped in
        const postMkdirReal = fs.realpathSync(outPaths.resolvedOutDir);
        if (postMkdirReal !== outPaths.resolvedOutDir) {
          throw new SketchValidationError('outDir', '--out-dir realpath changed during directory creation');
        }
        atomicWriteBytes(outPaths.clayPath, ingestedClay.bytes);
        if (emitMask && outPaths.maskPath && ingestedMask) {
          atomicWriteBytes(outPaths.maskPath, ingestedMask.bytes);
        }
      }

      const outputs = {
        clay: {
          path: outPaths ? path.basename(outPaths.clayPath) : null,
          sha256: ingestedClay.normalizedSha256,
          width: ingestedClay.width,
          height: ingestedClay.height,
          byteLength: ingestedClay.byteLength,
          rendererCompatible: ingestedClay.rendererCompatible
        }
      };
      if (emitMask && ingestedMask) {
        outputs.mask = {
          path: outPaths && outPaths.maskPath ? path.basename(outPaths.maskPath) : null,
          sha256: ingestedMask.normalizedSha256,
          width: ingestedMask.width,
          height: ingestedMask.height,
          byteLength: ingestedMask.byteLength,
          rendererCompatible: ingestedMask.rendererCompatible
        };
      }

      const receipt = {
        schemaVersion: solved.schemaVersion,
        id: solved.id,
        analytic: {
          canvas: solved.canvas,
          sensor: solved.sensor,
          camera: solved.camera,
          matrices: solved.matrices,
          analyticBounds: solved.analyticBounds,
          cameraPromptBlock: solved.cameraPromptBlock
        },
        raster: {
          toolchain: {
            chromiumVersion: session.chromiumVersion,
            threeVersion: session.threeVersion,
            webglRenderer: browserResult.webglRenderer,
            webglVendor: browserResult.webglVendor
          },
          subjectBBox: browserResult.subjectBBox,
          objectBounds: browserResult.objectBounds,
          outputs
        }
      };

      if (outPaths) {
        const receiptBytes = Buffer.from(JSON.stringify(receipt, null, 2) + '\n', 'utf8');
        atomicWriteBytes(outPaths.receiptPath, receiptBytes);
      }

      let publishedReviewDir = null;
      if (publishReview !== null && outPaths) {
        publishedReviewDir = await publishForReview(publishReview, [outPaths.clayPath]);
      }

      return {
        receipt,
        clayBytes: ingestedClay.bytes,
        clayRgba,
        maskBytes: ingestedMask ? ingestedMask.bytes : null,
        maskRgba,
        paths: outPaths
          ? {
              clayPath: outPaths.clayPath,
              maskPath: outPaths.maskPath,
              receiptPath: outPaths.receiptPath,
              publishedReviewDir
            }
          : null
      };
    } finally {
      await session.context.close();
    }
  } finally {
    if (ownsBrowser) {
      await activeBrowser.close();
    }
  }
}

export async function renderSketchFile({
  sketchPath,
  outDir,
  emitMask = false,
  publishReview = null,
  reviewRootDir = reviewRoot,
  browser = null
}) {
  if (typeof sketchPath !== 'string' || !sketchPath.trim()) {
    throw new SketchValidationError('sketchPath', 'missing <sketch.json> input path');
  }
  // Check outDir & publishReview overlap BEFORE reading/rendering so overlap fails closed early
  validateOutDirAndReviewDestination(outDir, publishReview, { reviewRootDir });

  let realSketchPath;
  try {
    realSketchPath = fs.realpathSync(path.resolve(sketchPath));
  } catch {
    throw new SketchValidationError('sketchPath', `sketch file not found: ${sketchPath}`);
  }
  const rawBuf = await readBounded(realSketchPath, REQUEST_LIMITS.inputBytes, 'sketchPath');
  let parsed;
  try {
    parsed = JSON.parse(rawBuf.toString('utf8'));
  } catch {
    throw new SketchValidationError('sketchPath', 'invalid JSON in sketch file');
  }
  return await renderSketchObject({
    rawSketch: parsed,
    outDir,
    emitMask,
    publishReview,
    reviewRootDir,
    browser
  });
}

export function parseCliArgs(argv) {
  let sketchPath = null;
  let outDir = null;
  let emitMask = false;
  let publishReview = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir') {
      if (outDir !== null) throw new SketchValidationError('cli', 'duplicate --out-dir flag');
      if (i + 1 >= argv.length) throw new SketchValidationError('cli', '--out-dir requires a <dir> value');
      outDir = argv[++i];
    } else if (arg === '--emit-mask') {
      if (emitMask) throw new SketchValidationError('cli', 'duplicate --emit-mask flag');
      emitMask = true;
    } else if (arg === '--publish-review') {
      if (publishReview !== null) throw new SketchValidationError('cli', 'duplicate --publish-review flag');
      if (i + 1 >= argv.length) throw new SketchValidationError('cli', '--publish-review requires a <project> value');
      publishReview = argv[++i];
    } else if (arg.startsWith('-')) {
      throw new SketchValidationError('cli', `unknown CLI flag: ${arg}`);
    } else {
      if (sketchPath !== null) {
        throw new SketchValidationError('cli', `unexpected extra positional argument: ${arg}`);
      }
      sketchPath = arg;
    }
  }

  if (!sketchPath || !outDir) {
    throw new SketchValidationError(
      'cli',
      'usage: node tools/three-sketch/node/render-sketch.mjs <sketch.json> --out-dir <dir> [--emit-mask] [--publish-review <project>]'
    );
  }
  return { sketchPath, outDir, emitMask, publishReview };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    const res = await renderSketchFile(opts);
    console.log(
      JSON.stringify({
        id: res.receipt.id,
        clay: res.paths.clayPath,
        mask: res.paths.maskPath,
        receipt: res.paths.receiptPath,
        publishedReviewDir: res.paths.publishedReviewDir,
        focalLengthMm: res.receipt.analytic.sensor.focalLengthMm,
        distance: Number(res.receipt.analytic.camera.distance.toFixed(4)),
        subjectBBox: res.receipt.raster.subjectBBox,
        cameraPromptBlock: res.receipt.analytic.cameraPromptBlock
      })
    );
  } catch (err) {
    console.error(`three-sketch: ${err?.message || err}`);
    process.exit(1);
  }
}
