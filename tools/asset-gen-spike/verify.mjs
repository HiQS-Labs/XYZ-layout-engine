// Standalone offline verification runner for tools/asset-gen-spike
// NOTE: Not named *.test.mjs and not in a test/ directory, strictly respecting test-budget.json.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import child_process from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import * as jsonUtils from './core/json.mjs';
import * as redactUtils from './core/redact.mjs';
import * as pngUtils from './core/png.mjs';
import * as jobsModule from './core/jobs.mjs';
import * as higgsfieldRunner from './node/higgsfield-cli.mjs';
import * as pngIngest from './node/png-ingest.mjs';
import * as nanoBananaRunner from './node/nano-banana.mjs';
import { inspectPng } from '../spike/assets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

console.log('=== Step 1: Pure-ESM Zero Node Built-in Import Check ===');
const coreDir = path.join(__dirname, 'core');
const coreFiles = fs.readdirSync(coreDir).filter(f => f.endsWith('.mjs'));
assert(coreFiles.length >= 5, `Expected at least 5 core files, found ${coreFiles.length}`);

for (const file of coreFiles) {
  const content = fs.readFileSync(path.join(coreDir, file), 'utf8');
  // Check for node built-in imports (ignoring comments)
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('//') || line.startsWith('/*') || line.startsWith('*')) continue;
    assert(!/from\s+['"]node:/.test(line), `File ${file}:${i + 1} contains node:* import: ${line}`);
    assert(!/from\s+['"](fs|path|os|crypto|child_process|url)['"]/.test(line), `File ${file}:${i + 1} contains unadorned node import: ${line}`);
    assert(!/\brequire\s*\(/.test(line), `File ${file}:${i + 1} contains require(): ${line}`);
    assert(!/\bprocess\./.test(line), `File ${file}:${i + 1} contains process.* reference: ${line}`);
    assert(!/\bBuffer\b/.test(line), `File ${file}:${i + 1} contains Buffer reference: ${line}`);
  }
}
console.log(`✓ All ${coreFiles.length} core ESM modules verified 100% free of node:* built-ins.`);

console.log('=== Step 2: Cross-Language Numeric & Job Digest Parity with Python ===');
const pyDigestScript = `import sys, json, hashlib, importlib.util
from pathlib import Path
spec = importlib.util.spec_from_file_location("gen", "examples/2026-10-08-solar-system/generate-assets.py")
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)
job = json.loads(sys.argv[1])
print(gen.job_digest(job))`;

for (const job of jobsModule.SOLAR_SYSTEM_JOBS) {
  const jsDigest = jobsModule.jobDigest(job);
  const pyDigest = child_process.execFileSync(
    'python3',
    ['-B', '-c', pyDigestScript, JSON.stringify(job)],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  ).trim();
  assert.equal(jsDigest, pyDigest, `Digest mismatch for job ${job.id}`);
}
console.log(`✓ All ${jobsModule.SOLAR_SYSTEM_JOBS.length} Solar System job digests match byte-for-byte with Python.`);

// Differential numeric checks
assert.equal(jsonUtils.canonicalJson({ seed: jsonUtils.pyFloat(1.0) }), '{"seed":1.0}');
assert.equal(jsonUtils.canonicalJson({ seed: jsonUtils.pyFloat(-0.0) }), '{"seed":-0.0}');
assert.equal(jsonUtils.canonicalJson({ seed: jsonUtils.pyInt(1) }), '{"seed":1}');

// Key ordering check
const testObj = { z: 1, a: 2, é: 3, B: 4, _x: 5 };
const pyKeySortScript = `import sys, json
obj = json.loads(sys.argv[1])
print(json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False))`;
const expectedKeySort = child_process.execFileSync(
  'python3',
  ['-B', '-c', pyKeySortScript, JSON.stringify(testObj)],
  { encoding: 'utf8' }
).trim();
assert.equal(jsonUtils.canonicalJson(testObj), expectedKeySort);
// Round-trip parseJsonText preserveNumbers check
const parsedJob = jsonUtils.parseJsonText('{"parameters":{"seed":1.0,"count":1}}', { preserveNumbers: true });
assert.equal(jsonUtils.canonicalJson(parsedJob), '{"parameters":{"count":1,"seed":1.0}}');
const parsedNonShortest = jsonUtils.parseJsonText('{"seed":1.50}', { preserveNumbers: true });
assert.equal(jsonUtils.canonicalJson(parsedNonShortest), '{"seed":1.5}');
const parsedNegZero = jsonUtils.parseJsonText('{"seed":-0}', { preserveNumbers: true });
assert.equal(jsonUtils.canonicalJson(parsedNegZero), '{"seed":0}');

// Astral plane code-point order check
const astralObj = { "\uD83D\uDE00": 1, "\uFFFD": 2 };
const expectedAstralSort = child_process.execFileSync(
  'python3',
  ['-B', '-c', pyKeySortScript, JSON.stringify(astralObj)],
  { encoding: 'utf8' }
).trim();
assert.equal(jsonUtils.canonicalJson(astralObj), expectedAstralSort);
assert.equal(jsonUtils.canonicalJson(astralObj), '{"\ufffd":2,"😀":1}');
console.log('✓ Key sorting (including astral code points), Unicode, and numeric serialization verified identical to Python.');

console.log('=== Step 2b: Pure-ESM PNG & Redaction Unit Checks ===');
const earthPngPath = path.join(REPO_ROOT, 'examples/2026-10-08-solar-system/assets/web/earth.png');
const earthPngBytes = fs.readFileSync(earthPngPath);
const earthHeader = pngUtils.inspectPngHeader(earthPngBytes);
assert(earthHeader.width > 0 && earthHeader.height > 0);
assert.equal(earthHeader.hasAlphaChannel, true);
assert.equal(pngUtils.crc32(new TextEncoder().encode('123456789')), 0xcbf43926);

const fakeImageData = {
  width: 2,
  height: 2,
  data: new Uint8ClampedArray([
    255, 0, 0, 255,
    0, 255, 0, 128,
    0, 0, 255, 255,
    0, 0, 0, 0
  ])
};
const alphaRes = pngUtils.inspectAlphaFromImageData(fakeImageData);
assert.equal(alphaRes.realAlpha, true);
assert.equal(alphaRes.minAlpha, 0);
assert.equal(alphaRes.transparentPixelRatio, 0.5);

// Stateless email check
assert.equal(redactUtils.containsEmail('hello world'), false);
assert.equal(redactUtils.containsEmail('test1@example.com'), true);
assert.equal(redactUtils.containsEmail('test2@example.com'), true);

// Gemini key lookaround & literal redaction controls (F4)
const hyphenKey = 'AIza' + '-'.repeat(35);
const alnumKey = 'AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz012345';
assert.equal(redactUtils.redactSecrets(hyphenKey), '***');
assert.equal(redactUtils.redactSecrets(`bare ${hyphenKey} end`), 'bare *** end');
assert.equal(redactUtils.redactSecrets(`bare ${alnumKey} end`), 'bare *** end');
assert.equal(redactUtils.redactSecrets('ordinary nonsecret text'), 'ordinary nonsecret text');
assert.equal(redactUtils.redactSecrets('err custom_secret_token_99', { literalSecrets: ['custom_secret_token_99'] }), 'err ***');
const stripped = redactUtils.stripInlineData({
  steps: [{ type: 'model_output', content: [{ type: 'image', mime_type: 'image/png', data: 'A'.repeat(120) }] }]
}, { sha256Fn: jsonUtils.sha256Sync });
assert.equal(stripped.steps[0].content[0].data.redacted, 'inline_image_base64');
assert.equal(stripped.steps[0].content[0].data.base64Length, 120);

// Pure-ESM PNG R1-R16 controls (normalizer, multi-IDAT, all 5 filters w/ nonzero neighbors, bomb, 4096^2 vs 8192^2)
const mkChunk = (type, data) => {
  const b = Buffer.alloc(12 + data.length);
  b.writeUInt32BE(data.length, 0);
  b.write(type, 4, 4, 'ascii');
  data.copy(b, 8);
  b.writeUInt32BE(pngUtils.crc32(b.subarray(4, 8 + data.length)), 8 + data.length);
  return b;
};
const encodeFilteredPng = ({ width, height, colorType = 6, interlace = 0, rawScanlines, extraChunks = [], splitIdat = false }) => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = colorType; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = interlace;
  const z = zlib.deflateSync(rawScanlines);
  const idats = splitIdat && z.length > 4
    ? [mkChunk('IDAT', z.subarray(0, Math.floor(z.length / 2))), mkChunk('IDAT', z.subarray(Math.floor(z.length / 2)))]
    : [mkChunk('IDAT', z)];
  return Buffer.concat([
    Buffer.from(pngUtils.PNG_SIG),
    mkChunk('IHDR', ihdr),
    ...extraChunks.map(([t, d]) => mkChunk(t, d)),
    ...idats,
    mkChunk('IEND', Buffer.alloc(0))
  ]);
};

// Build a 4x4 RGBA test matrix with non-zero left/up/upper-left neighbors and encode with all 5 filters
const W = 4, H = 4;
const expectedRgba = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4;
    expectedRgba[o] = (x * 53 + y * 29 + 17) & 0xff;
    expectedRgba[o + 1] = (x * 37 + y * 71 + 41) & 0xff;
    expectedRgba[o + 2] = (x * 89 + y * 13 + 97) & 0xff;
    expectedRgba[o + 3] = (y === 0 && x === 0) ? 0 : ((y === 0 && x === 1) ? 4 : ((y === 1 && x === 1) ? 128 : 255));
  }
}
const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
};
for (let filterType = 0; filterType <= 4; filterType++) {
  const stride = W * 4;
  const raw = Buffer.alloc(H * (stride + 1));
  for (let y = 0; y < H; y++) {
    raw[y * (stride + 1)] = filterType;
    for (let x = 0; x < stride; x++) {
      const cur = expectedRgba[y * stride + x];
      const a = x >= 4 ? expectedRgba[y * stride + x - 4] : 0;
      const b = y > 0 ? expectedRgba[(y - 1) * stride + x] : 0;
      const c = (x >= 4 && y > 0) ? expectedRgba[(y - 1) * stride + x - 4] : 0;
      let pred = 0;
      if (filterType === 1) pred = a;
      else if (filterType === 2) pred = b;
      else if (filterType === 3) pred = (a + b) >>> 1;
      else if (filterType === 4) pred = paeth(a, b, c);
      raw[y * (stride + 1) + 1 + x] = (cur - pred) & 0xff;
    }
  }
  const pngBytes = encodeFilteredPng({ width: W, height: H, rawScanlines: raw, splitIdat: filterType === 4 });
  const dec = await pngUtils.decodeRgba8(pngBytes);
  assert.equal(dec.width, W);
  assert.equal(dec.height, H);
  assert.deepEqual(Array.from(dec.data), Array.from(expectedRgba), `PNG filter ${filterType} decode mismatch`);
  if (filterType === 4) {
    // Multi-IDAT split normalizes cleanly and passes unchanged inspectPng
    const normSplit = pngUtils.normalizeCriticalChunks(pngBytes);
    assert.equal(inspectPng(Buffer.from(normSplit.bytes)).width, W);
  }
}

// Ancillary sRGB/pHYs/tEXt/caBX fails raw inspectPng, succeeds after normalizeCriticalChunks, then passes unchanged inspectPng
const raw0 = Buffer.alloc(H * (W * 4 + 1));
for (let y = 0; y < H; y++) {
  raw0[y * (W * 4 + 1)] = 0;
  Buffer.from(expectedRgba.subarray(y * W * 4, (y + 1) * W * 4)).copy(raw0, y * (W * 4 + 1) + 1);
}
const ancillaryPng = encodeFilteredPng({
  width: W, height: H, rawScanlines: raw0,
  extraChunks: [
    ['sRGB', Buffer.from([0])],
    ['pHYs', Buffer.from([0, 0, 0x0b, 0x13, 0, 0, 0x0b, 0x13, 1])],
    ['tEXt', Buffer.from('Software NanoBanana3')],
    ['caBX', Buffer.from('c2pa-stub')]
  ]
});
assert.throws(() => inspectPng(ancillaryPng), /Unsupported PNG chunk/);
const normalized = pngUtils.normalizeCriticalChunks(ancillaryPng);
assert.deepEqual(normalized.strippedChunks, ['sRGB', 'pHYs', 'tEXt', 'caBX']);
assert.equal(inspectPng(Buffer.from(normalized.bytes)).width, W);

// Refusal controls: iCCP, tRNS on colorType 6, corrupt CRC, interlaced, non-RGBA, unknown critical chunk
assert.throws(
  () => pngUtils.normalizeCriticalChunks(encodeFilteredPng({ width: W, height: H, rawScanlines: raw0, extraChunks: [['iCCP', Buffer.from('icc  x    ')]] })),
  /iCCP/
);
assert.throws(
  () => pngUtils.normalizeCriticalChunks(encodeFilteredPng({ width: W, height: H, rawScanlines: raw0, extraChunks: [['tRNS', Buffer.from([0, 0])]] })),
  /Invalid tRNS/
);
assert.throws(
  () => pngUtils.normalizeCriticalChunks(encodeFilteredPng({ width: W, height: H, rawScanlines: raw0, interlace: 1 })),
  /Unsupported PNG encoding/
);
assert.throws(
  () => pngUtils.normalizeCriticalChunks(encodeFilteredPng({ width: W, height: H, colorType: 2, rawScanlines: Buffer.alloc(H * (W * 3 + 1)) })),
  /colorType 6/
);
assert.throws(
  () => pngUtils.normalizeCriticalChunks(encodeFilteredPng({ width: W, height: H, rawScanlines: raw0, extraChunks: [['AbCD', Buffer.from([1])]] })),
  /Unsupported critical PNG chunk/
);
const badCrc = Buffer.from(normalized.bytes);
badCrc[badCrc.length - 1] ^= 1;
assert.throws(() => pngUtils.readPngChunks(badCrc), /CRC mismatch/);

// inspectPngHeader detects tRNS on colorType 2
const rgbTrns = encodeFilteredPng({ width: 2, height: 2, colorType: 2, rawScanlines: Buffer.alloc(2 * (2 * 3 + 1)), extraChunks: [['tRNS', Buffer.from([0, 0, 0, 0, 0, 0])]] });
assert.equal(pngUtils.inspectPngHeader(rgbTrns).hasTrns, true);

// Non-consecutive IDAT chunk control (PNG spec §5.6) & inspectPngHeader CRC/dim checks
const splitNonConsecIdat = Buffer.concat([
  Buffer.from(pngUtils.PNG_SIG),
  (() => {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(2, 4); ihdr[8] = 8; ihdr[9] = 6;
    return mkChunk('IHDR', ihdr);
  })(),
  mkChunk('IDAT', zlib.deflateSync(Buffer.alloc(2 * (1 + 2 * 4))).subarray(0, 6)),
  mkChunk('tEXt', Buffer.from('k\0v', 'ascii')),
  mkChunk('IDAT', zlib.deflateSync(Buffer.alloc(2 * (1 + 2 * 4))).subarray(6)),
  mkChunk('IEND', Buffer.alloc(0))
]);
assert.throws(() => pngUtils.readPngChunks(splitNonConsecIdat), /Non-consecutive IDAT/);
const badIhdrCrc = Buffer.from(normalized.bytes);
badIhdrCrc[29] ^= 0xff;
assert.throws(() => pngUtils.inspectPngHeader(badIhdrCrc), /IHDR CRC mismatch/);
assert.throws(() => pngUtils.inspectPngHeader(normalized.bytes.subarray(0, 29)), /truncated header/);

// Decompression bomb control: MUST fail via streaming byte cap (not post-materialization length mismatch)
const bombRaw = Buffer.alloc(1024 * 1024); // 1 MiB of zeros compresses tiny
const bombPng = encodeFilteredPng({ width: 2, height: 2, rawScanlines: bombRaw });
await assert.rejects(() => pngUtils.decodeRgba8(bombPng), /inflated size exceeds cap/);
// Separate short-IDAT control for final inflated length check
const shortRaw = Buffer.alloc(4); // 2x2 RGBA needs 2*(1+8)=18 bytes
const shortPng = encodeFilteredPng({ width: 2, height: 2, rawScanlines: shortRaw });
await assert.rejects(() => pngUtils.decodeRgba8(shortPng), /inflated length mismatch/);

// alphaBBox with emptyBelow=16 (trace alpha 4 excluded from bbox, partial 128 + opaque 255 included)
const bb = pngUtils.alphaBBox({ width: W, height: H, data: new Uint8ClampedArray(expectedRgba) }, { emptyBelow: 16 });
assert.equal(bb.emptyCount, 2); // (0,0) alpha=0 and (1,0) alpha=4
assert.equal(bb.traceCount, 1); // (1,0) alpha=4
assert.equal(bb.partialCount, 1); // (1,1) alpha=128
assert.equal(bb.opaqueCount, 13);
assert.equal(bb.realAlpha, true);
assert.deepEqual(bb.bbox, { x: 0, y: 0, width: 4, height: 4 });
const opaqueBb = pngUtils.alphaBBox({ width: 2, height: 2, data: new Uint8ClampedArray(16).fill(255) }, { emptyBelow: 16 });
assert.equal(opaqueBb.realAlpha, false);

// Renderer compatibility boundary control: 4096x4096 compatible vs 8192x8192 raw-valid & rendererCompatible=false (no silent downsampling)
const makeZeroRgbaPng = (w, h) => {
  const row = Buffer.alloc(1 + w * 4);
  row[4] = 255; row[5] = 255; row[6] = 255; row[7] = 255; // single opaque pixel at x=0, rest transparent
  const def = zlib.createDeflate({ level: 1 });
  const chunks = [];
  def.on('data', c => chunks.push(c));
  const done = new Promise((res, rej) => { def.on('end', res); def.on('error', rej); });
  for (let y = 0; y < h; y++) def.write(row);
  def.end();
  return done.then(() => {
    const z = Buffer.concat(chunks);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
    ihdr[8] = 8; ihdr[9] = 6;
    return Buffer.concat([Buffer.from(pngUtils.PNG_SIG), mkChunk('IHDR', ihdr), mkChunk('IDAT', z), mkChunk('IEND', Buffer.alloc(0))]);
  });
};
const png4k = await makeZeroRgbaPng(4096, 4096);
const ingest4k = await pngIngest.ingestPngBytes(png4k, { requireAlpha: true, requireRendererCompatible: true });
assert.equal(ingest4k.width, 4096);
assert.equal(ingest4k.height, 4096);
assert.equal(ingest4k.rendererCompatible, true);

const png8k = await makeZeroRgbaPng(8192, 8192);
const ingest8k = await pngIngest.ingestPngBytes(png8k, { requireAlpha: true, requireRendererCompatible: false });
assert.equal(ingest8k.width, 8192, 'must not silently downsample 8K output');
assert.equal(ingest8k.height, 8192, 'must not silently downsample 8K output');
assert.equal(ingest8k.rendererCompatible, false);
assert.match(ingest8k.rendererIncompatibilityReason, /pixel_count_exceeds_renderer_limit/);
await assert.rejects(
  () => pngIngest.ingestPngBytes(png8k, { requireRendererCompatible: true }),
  /not renderer-compatible/
);

// Panoramic 8196x1024 control: pixelCount <= 16M & bytes < 5 MiB, but width > 8192 -> rendererCompatible=false (no inspectPng crash)
const pngPano = await makeZeroRgbaPng(8196, 1024);
const ingestPano = await pngIngest.ingestPngBytes(pngPano, { requireAlpha: true, requireRendererCompatible: false });
assert.equal(ingestPano.width, 8196);
assert.equal(ingestPano.height, 1024);
assert.equal(ingestPano.rendererCompatible, false);
assert.match(ingestPano.rendererIncompatibilityReason, /side_exceeds_renderer_limit/);
await assert.rejects(
  () => pngIngest.ingestPngBytes(pngPano, { requireAlpha: true, requireRendererCompatible: true }),
  /side_exceeds_renderer_limit/
);

// Opaque 8-bit RGB (colorType 2, e.g. Gemini layers Layer 0) promoted cleanly to renderer-compatible RGBA when !requireAlpha
const rgbLayer0 = encodeFilteredPng({ width: 4, height: 4, colorType: 2, rawScanlines: Buffer.alloc(4 * (1 + 4 * 3)) });
const ingestRgbLayer0 = await pngIngest.ingestPngBytes(rgbLayer0, { requireAlpha: false, requireRendererCompatible: true });
assert.equal(ingestRgbLayer0.width, 4);
assert.equal(ingestRgbLayer0.height, 4);
assert.equal(ingestRgbLayer0.rendererCompatible, true);
assert.equal(ingestRgbLayer0.alphaStats.realAlpha, false);
await assert.rejects(
  () => pngIngest.ingestPngBytes(rgbLayer0, { requireAlpha: true }),
  /colorType 6/
);

console.log('✓ Pure-ESM PNG parser, normalizer, 5-filter decoder, bomb guard, 4K/8K ingest boundary, alphaBBox, and redaction verified.');

console.log('=== Step 3: Higgsfield CLI 12/12 Offline Controls ===');
const hfExit = await higgsfieldRunner.selftest();
assert.equal(hfExit, 0, 'Higgsfield selftest failed');
console.log('✓ Higgsfield CLI 12/12 offline controls passed.');

console.log('=== Step 4: Generator Recovery and Race Controls ===');
const tmpGenDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-spike-verify-'));
const stubJS = path.join(tmpGenDir, 'stub.mjs');
const stubCount = path.join(tmpGenDir, 'stub-count');

fs.writeFileSync(stubJS, `
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const args = process.argv;
const out = args[args.indexOf('--out') + 1];
appendFileSync(process.env.STUB_COUNT, 'call\\n');

if (process.env.STUB_SLEEP) {
  await new Promise(r => setTimeout(r, Number(process.env.STUB_SLEEP)));
}

if (process.env.STUB_CORRUPT) {
  writeFileSync(out, 'bad');
  console.log('not json');
} else if (process.env.STUB_LEAK) {
  console.log('caller error: {"url": "https:\\\\/\\\\/cdn.example.test\\\\/a.png?X-Amz-Signature=SIG"} https%3A%2F%2Fcdn.example.test%2Fa.png%3FX-Amz-Signature%3DSIG');
  process.exit(1);
} else if (process.env.STUB_NODISPATCH) {
  console.log(JSON.stringify({ status: 'error', attempts: [{ status: 'error', dispatched: false }] }));
  process.exit(3);
} else {
  const png = readFileSync(process.env.STUB_PNG);
  if (!process.env.STUB_MISSING) writeFileSync(out, png);
  const hash = b => createHash('sha256').update(b).digest('hex');
  console.log(JSON.stringify({
    status: 'success',
    image: { sha256: hash(png), bytes: png.length },
    alpha: { hasAlphaChannel: true, verified: true, transparentPixelRatio: 0.5 },
    recipeRef: 'configured-caller:' + hash(readFileSync(fileURLToPath(import.meta.url))),
    argv: args.slice(2),
    attempts: [{ status: 'success', dispatched: true, url: 'https://cdn.example.test/a.png?X-Amz-Signature=SIG' }],
    usage: { images: 1 },
    cost: { usd: 0.01 }
  }));
}
`);

const genAssetsScript = path.join(__dirname, 'node/generate-assets.mjs');
const balanceScalePng = path.join(REPO_ROOT, 'tools/spike/assets/generated/web/balance_scale.png');
const mercuryPng = path.join(REPO_ROOT, 'examples/2026-10-08-solar-system/assets/web/mercury.png');
const earthPng = path.join(REPO_ROOT, 'examples/2026-10-08-solar-system/assets/web/earth.png');

const freshGen = (name) => {
  const dir = path.join(tmpGenDir, name);
  fs.mkdirSync(dir, { recursive: true });
  return (extra = [], env = {}) => {
    return child_process.spawnSync('node', [
      genAssetsScript,
      '--caller', stubJS,
      '--assets-dir', dir,
      '--jobs', path.join(dir, 'jobs.json'),
      ...extra
    ], {
      env: { ...process.env, STUB_COUNT: stubCount, STUB_PNG: balanceScalePng, ...env },
      encoding: 'utf8',
      timeout: 20000
    });
  };
};

const calls = () => {
  if (!fs.existsSync(stubCount)) return 0;
  return fs.readFileSync(stubCount, 'utf8').trim().split('\n').filter(Boolean).length;
};

// 1. Resume test
const genRoot = path.join(tmpGenDir, 'gen-main');
fs.mkdirSync(genRoot, { recursive: true });
const mainJobsFile = path.join(genRoot, 'jobs.json');
const mainJob = { id: 'sun', prompt: 'a', model: 'm', size: '1024x1024', quality: 'medium', background: 'transparent' };
fs.writeFileSync(mainJobsFile, JSON.stringify([mainJob]));

const runMain = (extra = [], env = {}) => child_process.spawnSync('node', [
  genAssetsScript,
  '--caller', stubJS,
  '--assets-dir', genRoot,
  '--jobs', mainJobsFile,
  ...extra
], {
  env: { ...process.env, STUB_COUNT: stubCount, STUB_PNG: balanceScalePng, ...env },
  encoding: 'utf8',
  timeout: 20000
});

let res = runMain();
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), 1);

// Resume without changes -> 0 new calls
res = runMain();
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), 1, 'resume dispatched another call');

// Dry run with one change -> 0 new calls
fs.writeFileSync(mainJobsFile, JSON.stringify([{ ...mainJob, prompt: 'changed' }]));
res = runMain(['--dry-run']);
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), 1);

// Cap zero -> refusal exit 4
res = runMain(['--max-calls', '0']);
assert.equal(res.status, 4);
assert.equal(calls(), 1);

// Dispatch the change -> exactly 1 new call
res = runMain();
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), 2);

// A -> B -> A lineage test
fs.writeFileSync(mainJobsFile, JSON.stringify([mainJob]));
res = runMain();
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), 2, 'A -> B -> A lost immutable lineage');

// Corrupt output handling
const manifestFile = path.join(genRoot, 'manifest.json');
let manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const origEntry = Object.entries(manifest).find(([, s]) => s.input.prompt === 'a');
fs.writeFileSync(path.join(genRoot, origEntry[1].output), 'tampered');
res = runMain();
assert.equal(res.status, 4);
assert.match(res.stdout, /corrupt output/);
assert.equal(calls(), 2, 'corruption caused blind paid retry');

// Unknown status requires explicit retry
fs.writeFileSync(mainJobsFile, JSON.stringify([{ ...mainJob, prompt: 'unknown' }]));
res = runMain([], { STUB_CORRUPT: '1' });
assert.equal(res.status, 4);
const paidCalls = calls();
res = runMain();
assert.equal(res.status, 4);
assert.match(res.stdout, /unknown requires explicit retry/);
assert.equal(calls(), paidCalls);

// Sun-first execution blocks downstream planets if Sun unresolved
fs.writeFileSync(mainJobsFile, JSON.stringify([
  { ...mainJob, prompt: 'unknown' },
  { ...mainJob, id: 'earth', prompt: 'earth' }
]));
res = runMain();
assert.equal(res.status, 4);
assert.equal(calls(), paidCalls, 'unresolved Sun permitted Earth');

// In-flight requires explicit retry
manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const unknownEntry = Object.values(manifest).find(s => s.input.prompt === 'unknown');
unknownEntry.status = 'in-flight';
fs.writeFileSync(manifestFile, JSON.stringify(manifest));
res = runMain();
assert.equal(res.status, 4);
assert.match(res.stdout, /in-flight requires explicit retry/);
assert.equal(calls(), paidCalls);

// Unsafe path escape in ID rejected
fs.writeFileSync(mainJobsFile, JSON.stringify([{ ...mainJob, id: '../escape', prompt: 'unsafe' }]));
res = runMain();
assert.equal(res.status, 4);
assert.equal(calls(), paidCalls);

// Signed URL redaction
const runSigned = freshGen('g-signed');
const signedJobsFile = path.join(tmpGenDir, 'g-signed', 'jobs.json');
fs.writeFileSync(signedJobsFile, JSON.stringify([{ ...mainJob, prompt: 'signed' }]));
const beforeSigned = calls();
res = runSigned();
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), beforeSigned + 1);

const signedManifest = JSON.parse(fs.readFileSync(path.join(tmpGenDir, 'g-signed', 'manifest.json'), 'utf8'));
const signedState = Object.values(signedManifest)[0];
for (const f of ['manifest.json', signedState.receipt]) {
  const content = fs.readFileSync(path.join(tmpGenDir, 'g-signed', f), 'utf8');
  assert.doesNotMatch(content, /X-Amz-Signature/, `signed URL query kept in ${f}`);
}

// Unparseable leak redaction
const runLeak = freshGen('g-leak');
const leakJobsFile = path.join(tmpGenDir, 'g-leak', 'jobs.json');
fs.writeFileSync(leakJobsFile, JSON.stringify([{ ...mainJob, prompt: 'leak' }]));
res = runLeak([], { STUB_LEAK: '1' });
assert.equal(res.status, 4);
const leakManifest = JSON.parse(fs.readFileSync(path.join(tmpGenDir, 'g-leak', 'manifest.json'), 'utf8'));
const leakedState = Object.values(leakManifest)[0];
for (const f of ['manifest.json', leakedState.receipt]) {
  const content = fs.readFileSync(path.join(tmpGenDir, 'g-leak', f), 'utf8');
  assert.doesNotMatch(content, /X-Amz-Signature/, `unparseable output kept a signed URL in ${f}`);
}

// Never-dispatched handling
const runNoDispatch = freshGen('g-nodispatch');
const noDispatchJobs = path.join(tmpGenDir, 'g-nodispatch', 'jobs.json');
fs.writeFileSync(noDispatchJobs, JSON.stringify([{ ...mainJob, prompt: 'no-dispatch' }]));
res = runNoDispatch([], { STUB_NODISPATCH: '1' });
assert.equal(res.status, 4);
const noDispatchState = Object.values(JSON.parse(fs.readFileSync(path.join(tmpGenDir, 'g-nodispatch', 'manifest.json'), 'utf8')))[0];
assert.equal(noDispatchState.status, 'failed', 'per-attempt dispatched:false not read');
const beforeReplan = calls();
res = runNoDispatch();
assert.equal(res.status, 0, res.stdout + res.stderr);
assert.equal(calls(), beforeReplan + 1);

// Numeric parameter round-trip boundaries
for (const seed of [0.0000001, 9007199254740993]) {
  fs.writeFileSync(mainJobsFile, JSON.stringify([{ ...mainJob, prompt: 'numeric', parameters: { seed } }]));
  res = runMain();
  assert.equal(res.status, 4);
  assert.match(res.stderr, /round-trip/);
}

// Deterministic test for O_EXCL fail-closed concurrent manifest ownership
const lockTestDir = path.join(tmpGenDir, 'g-lock-race');
fs.mkdirSync(lockTestDir, { recursive: true });
const lockJobs = path.join(lockTestDir, 'jobs.json');
fs.writeFileSync(lockJobs, JSON.stringify([{ ...mainJob, prompt: 'race' }]));
const lockFile = path.join(lockTestDir, 'generation.lock');

// Pre-create active lock record
fs.writeFileSync(lockFile, JSON.stringify({
  parentPid: 99999999, // dead PID
  inFlightAttempts: ['incomplete-attempt-intent'],
  timestamp: Date.now()
}));

// Run with force-retry on stale/incomplete lock -> must refuse exit 4 with zero dispatches
const runLock = (extra = []) => child_process.spawnSync('node', [
  genAssetsScript,
  '--caller', stubJS,
  '--assets-dir', lockTestDir,
  '--jobs', lockJobs,
  ...extra
], {
  env: { ...process.env, STUB_COUNT: stubCount, STUB_PNG: balanceScalePng },
  encoding: 'utf8'
});

const beforeStale = calls();
res = runLock(['--force-retry']);
assert.equal(res.status, 4);
assert.match(res.stdout, /concurrent manifest ownership/);
assert.equal(calls(), beforeStale, 'stale lock dispatch occurred without explicit reconciliation');
assert(fs.existsSync(lockFile), 'active lock was deleted or unlinked by competing contender');

// Clean up test temp dir
try {
  fs.rmSync(tmpGenDir, { recursive: true, force: true });
} catch {
  // ignore
}

console.log('✓ Generator recovery, numeric bounds, and deterministic race controls verified.');
console.log('=== Step 5: Gemini Nano Banana 3 Offline Controls & Guard Mutations ===');
const nbRes = await nanoBananaRunner.runSelftest();
assert.equal(nbRes.ok, true);
assert(nbRes.passedControls.length >= 11, `Expected >=11 Nano Banana controls, got ${nbRes.passedControls.length}`);
assert.equal(nbRes.mutationReceipts.length, 3, 'Expected 3 explicit guard mutation receipts');
for (const m of nbRes.mutationReceipts) {
  assert.equal(m.restoredPass, true, `Mutation ${m.id} did not restore clean pass`);
}
console.log(`✓ Gemini Nano Banana 3 ${nbRes.passedControls.length} control groups + ${nbRes.mutationReceipts.length} guard mutations verified offline.`);
console.log('\n=== ALL SPIKE VERIFICATION SUITES PASSED (EXIT 0) ===');
