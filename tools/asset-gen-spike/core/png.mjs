// Pure Web-Standard ESM PNG header inspection, critical-chunk normalization,
// bounded RGBA/mask decoding, and thresholded alpha bounding-box analysis
// (zero node:* dependencies).

export const PNG_SIG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const DEFAULT_MAX_PNG_BYTES = 64 * 1024 * 1024;
const DEFAULT_MAX_RGBA_PIXELS = 67_108_864; // 8192 x 8192
const DEFAULT_MAX_RGBA_INFLATED = 270_000_000;
const DEFAULT_MAX_MASK_PIXELS = 16_777_216; // 4096 x 4096
const DEFAULT_MAX_MASK_INFLATED = 70_000_000;

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function asUint8Array(bytes) {
  if (bytes instanceof Uint8Array) return bytes;
  if (ArrayBuffer.isView(bytes)) {
    return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  throw new TypeError('PNG input must be a Uint8Array or typed array view');
}

function hasPngSignature(u8) {
  if (u8.length < 8) return false;
  for (let i = 0; i < 8; i++) {
    if (u8[i] !== PNG_SIG[i]) return false;
  }
  return true;
}

function decodeChunkType(u8, offset) {
  let out = '';
  for (let i = 0; i < 4; i++) {
    const code = u8[offset + i];
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;
    if (!isUpper && !isLower) {
      throw new Error(`Invalid PNG chunk type byte 0x${code.toString(16)} at offset ${offset + i}`);
    }
    out += String.fromCharCode(code);
  }
  return out;
}

export function readPngChunks(bytes, { maxBytes = DEFAULT_MAX_PNG_BYTES } = {}) {
  const u8 = asUint8Array(bytes);
  if (u8.length > maxBytes) {
    throw new Error(`PNG byte length ${u8.length} exceeds limit ${maxBytes}`);
  }
  if (u8.length < 33 || !hasPngSignature(u8)) {
    throw new Error('Invalid PNG signature or truncated PNG');
  }
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const chunks = [];
  let offset = 8;
  let sawIend = false;
  let idatState = 0; // 0=none, 1=in-run, 2=ended

  while (offset < u8.length) {
    if (sawIend) {
      throw new Error(`Trailing data (${u8.length - offset} bytes) after IEND`);
    }
    if (offset + 12 > u8.length) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const length = view.getUint32(offset, false);
    if (length > 0x7fffffff) {
      throw new Error(`PNG chunk length ${length} exceeds 31-bit spec limit`);
    }
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const crcEnd = dataEnd + 4;
    if (crcEnd > u8.length) {
      throw new Error(`Truncated PNG chunk body at offset ${offset}`);
    }
    const type = decodeChunkType(u8, offset + 4);
    const expectedCrc = view.getUint32(dataEnd, false);
    const actualCrc = crc32(u8.subarray(offset + 4, dataEnd));
    if (actualCrc !== expectedCrc) {
      throw new Error(`PNG chunk ${type} CRC mismatch (expected 0x${expectedCrc.toString(16)}, got 0x${actualCrc.toString(16)})`);
    }
    if (type === 'IDAT') {
      if (idatState === 2) {
        throw new Error('Non-consecutive IDAT chunks violate PNG specification');
      }
      idatState = 1;
    } else if (idatState === 1) {
      idatState = 2;
    }
    const data = u8.subarray(dataStart, dataEnd);
    chunks.push({ type, length, offset, data, crc: expectedCrc });
    if (type === 'IEND') {
      if (length !== 0) {
        throw new Error(`Invalid IEND chunk length ${length} (expected 0)`);
      }
      sawIend = true;
    }
    offset = crcEnd;
  }

  if (chunks.length === 0 || chunks[0].type !== 'IHDR') {
    throw new Error('PNG must begin with IHDR chunk');
  }
  if (!sawIend) {
    throw new Error('PNG missing IEND terminator chunk');
  }
  if (chunks[0].length !== 13) {
    throw new Error(`Invalid IHDR length ${chunks[0].length} (expected 13)`);
  }
  for (let i = 1; i < chunks.length; i++) {
    if (chunks[i].type === 'IHDR') {
      throw new Error('Duplicate IHDR chunk');
    }
  }

  const ihdr = chunks[0].data;
  const iv = new DataView(ihdr.buffer, ihdr.byteOffset, ihdr.byteLength);
  const width = iv.getUint32(0, false);
  const height = iv.getUint32(4, false);
  const bitDepth = ihdr[8];
  const colorType = ihdr[9];
  const compressionMethod = ihdr[10];
  const filterMethod = ihdr[11];
  const interlaceMethod = ihdr[12];
  if (width === 0 || height === 0) {
    throw new Error(`Invalid PNG dimensions ${width}x${height}`);
  }

  return {
    ihdr: {
      width,
      height,
      bitDepth,
      colorType,
      compressionMethod,
      filterMethod,
      interlaceMethod
    },
    chunks
  };
}

export function inspectPngHeader(bytes) {
  const u8 = asUint8Array(bytes);
  if (u8.length < 33 || !hasPngSignature(u8)) {
    throw new Error('Invalid PNG signature or truncated header');
  }
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const ihdrLen = view.getUint32(8, false);
  const ihdrType = String.fromCharCode(u8[12], u8[13], u8[14], u8[15]);
  if (ihdrLen !== 13 || ihdrType !== 'IHDR') {
    throw new Error(`Expected 13-byte IHDR chunk, got ${ihdrType} (${ihdrLen})`);
  }
  const expectedCrc = view.getUint32(29, false);
  const actualCrc = crc32(u8.subarray(12, 29));
  if (actualCrc !== expectedCrc) {
    throw new Error(`PNG IHDR CRC mismatch (expected 0x${expectedCrc.toString(16)}, got 0x${actualCrc.toString(16)})`);
  }
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  if (width === 0 || height === 0) {
    throw new Error(`Invalid PNG dimensions ${width}x${height}`);
  }
  const bitDepth = u8[24];
  const colorType = u8[25];
  const compressionMethod = u8[26];
  const filterMethod = u8[27];
  const interlaceMethod = u8[28];

  let hasTrns = false;
  let offset = 8;
  while (offset + 12 <= u8.length) {
    const len = view.getUint32(offset, false);
    const next = offset + 12 + len;
    if (next > u8.length) break;
    const t = String.fromCharCode(u8[offset + 4], u8[offset + 5], u8[offset + 6], u8[offset + 7]);
    if (t === 'tRNS') {
      hasTrns = true;
      break;
    }
    if (t === 'IEND') break;
    offset = next;
  }

  return {
    width,
    height,
    bitDepth,
    colorType,
    compressionMethod,
    filterMethod,
    interlaceMethod,
    hasAlphaChannel: colorType === 4 || colorType === 6,
    hasTrns
  };
}

function makeChunkBytes(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const checksum = crc32(out.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, checksum, false);
  return out;
}

export function normalizeCriticalChunks(bytes, { maxBytes = DEFAULT_MAX_PNG_BYTES, allowRgb = false } = {}) {
  const { ihdr, chunks } = readPngChunks(bytes, { maxBytes });
  const validColorType = ihdr.colorType === 6 || (allowRgb && ihdr.colorType === 2);
  if (ihdr.bitDepth !== 8 || !validColorType) {
    throw new Error(`normalizeCriticalChunks requires 8-bit RGBA (colorType 6), got bitDepth=${ihdr.bitDepth} colorType=${ihdr.colorType}`);
  }
  if (ihdr.compressionMethod !== 0 || ihdr.filterMethod !== 0 || ihdr.interlaceMethod !== 0) {
    throw new Error(`Unsupported PNG encoding: compression=${ihdr.compressionMethod} filter=${ihdr.filterMethod} interlace=${ihdr.interlaceMethod}`);
  }

  const kept = [];
  const strippedChunks = [];
  let idatCount = 0;

  for (const chunk of chunks) {
    if (chunk.type === 'IHDR' || chunk.type === 'IEND') {
      kept.push(chunk);
      continue;
    }
    if (chunk.type === 'IDAT') {
      idatCount++;
      kept.push(chunk);
      continue;
    }
    if (chunk.type === 'iCCP') {
      throw new Error('Refusing PNG with iCCP color profile; stripping would silently alter colors');
    }
    if (chunk.type === 'tRNS') {
      throw new Error(
        ihdr.colorType === 6
          ? 'Invalid tRNS chunk on RGBA (colorType 6) PNG'
          : 'Refusing tRNS chunk on RGB (colorType 2) PNG; stripping would silently alter transparency'
      );
    }
    const isAncillary = (chunk.type.charCodeAt(0) & 0x20) !== 0;
    if (!isAncillary) {
      throw new Error(`Unsupported critical PNG chunk: ${chunk.type}`);
    }
    strippedChunks.push(chunk.type);
  }

  if (idatCount === 0) {
    throw new Error('PNG contains no IDAT chunks');
  }

  const encodedChunks = kept.map(c => makeChunkBytes(c.type, c.data));
  let totalLen = PNG_SIG.length;
  for (const part of encodedChunks) totalLen += part.length;

  const out = new Uint8Array(totalLen);
  out.set(PNG_SIG, 0);
  let pos = PNG_SIG.length;
  for (const part of encodedChunks) {
    out.set(part, pos);
    pos += part.length;
  }

  return {
    bytes: out,
    strippedChunks,
    width: ihdr.width,
    height: ihdr.height,
    colorType: ihdr.colorType
  };
}

function concatIdatChunks(chunks) {
  let total = 0;
  let count = 0;
  for (const c of chunks) {
    if (c.type === 'IDAT') {
      total += c.data.length;
      count++;
    }
  }
  if (count === 0) {
    throw new Error('PNG contains no IDAT chunks');
  }
  const merged = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    if (c.type === 'IDAT') {
      merged.set(c.data, pos);
      pos += c.data.length;
    }
  }
  return merged;
}

async function inflateZlibBounded(zlibBytes, expectedBytes, maxInflatedBytes) {
  const limit = Math.min(expectedBytes, maxInflatedBytes);
  const ds = new DecompressionStream('deflate');
  const writer = ds.writable.getWriter();
  const reader = ds.readable.getReader();

  const writePromise = (async () => {
    const SLICE = 65536;
    for (let offset = 0; offset < zlibBytes.length; offset += SLICE) {
      await writer.write(zlibBytes.subarray(offset, Math.min(offset + SLICE, zlibBytes.length)));
    }
    await writer.close();
  })();
  // Prevent unhandled rejection if reader aborts early on a bomb.
  writePromise.catch(() => {});

  const parts = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel('inflated byte cap exceeded');
        throw new Error(`PNG IDAT inflated size exceeds cap (${total} > ${limit} bytes)`);
      }
      parts.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  await writePromise;

  if (total !== expectedBytes) {
    throw new Error(`PNG IDAT inflated length mismatch (got ${total}, expected ${expectedBytes})`);
  }

  const out = new Uint8Array(expectedBytes);
  let pos = 0;
  for (const part of parts) {
    out.set(part, pos);
    pos += part.byteLength;
  }
  return out;
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilterScanlines(raw, width, height, bpp) {
  const stride = width * bpp;
  const pixels = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const srcRow = y * (stride + 1);
    const dstRow = y * stride;
    const prevRow = (y - 1) * stride;
    const filter = raw[srcRow];
    for (let x = 0; x < stride; x++) {
      const filt = raw[srcRow + 1 + x];
      const a = x >= bpp ? pixels[dstRow + x - bpp] : 0;
      const b = y > 0 ? pixels[prevRow + x] : 0;
      const c = (x >= bpp && y > 0) ? pixels[prevRow + x - bpp] : 0;
      let val;
      if (filter === 0) {
        val = filt;
      } else if (filter === 1) {
        val = (filt + a) & 0xff;
      } else if (filter === 2) {
        val = (filt + b) & 0xff;
      } else if (filter === 3) {
        val = (filt + ((a + b) >>> 1)) & 0xff;
      } else if (filter === 4) {
        val = (filt + paethPredictor(a, b, c)) & 0xff;
      } else {
        throw new Error(`Unsupported PNG scanline filter type ${filter} at row ${y}`);
      }
      pixels[dstRow + x] = val;
    }
  }
  return pixels;
}

async function deflateZlib(rawBytes) {
  const cs = new CompressionStream('deflate');
  const writer = cs.writable.getWriter();
  const reader = cs.readable.getReader();

  const writePromise = (async () => {
    const SLICE = 65536;
    for (let offset = 0; offset < rawBytes.length; offset += SLICE) {
      await writer.write(rawBytes.subarray(offset, Math.min(offset + SLICE, rawBytes.length)));
    }
    await writer.close();
  })();
  writePromise.catch(() => {});

  const parts = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      parts.push(value);
      total += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  await writePromise;

  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of parts) {
    out.set(part, pos);
    pos += part.byteLength;
  }
  return out;
}

export async function encodeRgba8Png(rgbaBytes, width, height) {
  const u8 = asUint8Array(rgbaBytes);
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`Invalid PNG dimensions ${width}x${height}`);
  }
  const stride = width * 4;
  if (u8.byteLength !== stride * height) {
    throw new Error(`RGBA pixel byte length ${u8.byteLength} does not match ${width}x${height}x4`);
  }
  const raw = new Uint8Array(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter 0 (None)
    raw.set(u8.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  const compressed = await deflateZlib(raw);
  const ihdrData = new Uint8Array(13);
  const iv = new DataView(ihdrData.buffer);
  iv.setUint32(0, width, false);
  iv.setUint32(4, height, false);
  ihdrData[8] = 8; // bitDepth
  ihdrData[9] = 6; // RGBA
  const ihdrChunk = makeChunkBytes('IHDR', ihdrData);
  const idatChunk = makeChunkBytes('IDAT', compressed);
  const iendChunk = makeChunkBytes('IEND', new Uint8Array(0));
  const out = new Uint8Array(PNG_SIG.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
  let pos = 0;
  out.set(PNG_SIG, pos); pos += PNG_SIG.length;
  out.set(ihdrChunk, pos); pos += ihdrChunk.length;
  out.set(idatChunk, pos); pos += idatChunk.length;
  out.set(iendChunk, pos);
  return out;
}

export async function decodeRgba8(
  bytes,
  {
    maxPixels = DEFAULT_MAX_RGBA_PIXELS,
    maxInflatedBytes = DEFAULT_MAX_RGBA_INFLATED,
    maxBytes = DEFAULT_MAX_PNG_BYTES,
    allowRgb = false
  } = {}
) {
  const { ihdr, chunks } = readPngChunks(bytes, { maxBytes });
  const validColorType = ihdr.colorType === 6 || (allowRgb && ihdr.colorType === 2);
  if (ihdr.bitDepth !== 8 || !validColorType) {
    throw new Error(`decodeRgba8 requires 8-bit RGBA (colorType 6), got bitDepth=${ihdr.bitDepth} colorType=${ihdr.colorType}`);
  }
  if (ihdr.compressionMethod !== 0 || ihdr.filterMethod !== 0 || ihdr.interlaceMethod !== 0) {
    throw new Error(`Unsupported PNG encoding: compression=${ihdr.compressionMethod} filter=${ihdr.filterMethod} interlace=${ihdr.interlaceMethod}`);
  }
  const bpp = ihdr.colorType === 2 ? 3 : 4;
  const pixelCount = ihdr.width * ihdr.height;
  if (!Number.isSafeInteger(pixelCount) || pixelCount > maxPixels) {
    throw new Error(`PNG pixel count ${pixelCount} exceeds limit ${maxPixels}`);
  }
  const expectedInflated = ihdr.height * (1 + ihdr.width * bpp);
  if (!Number.isSafeInteger(expectedInflated) || expectedInflated > maxInflatedBytes) {
    throw new Error(`PNG expected inflated size ${expectedInflated} exceeds limit ${maxInflatedBytes}`);
  }

  const idat = concatIdatChunks(chunks);
  const raw = await inflateZlibBounded(idat, expectedInflated, maxInflatedBytes);
  const pixels = unfilterScanlines(raw, ihdr.width, ihdr.height, bpp);
  if (ihdr.colorType === 2) {
    const rgba = new Uint8ClampedArray(pixelCount * 4);
    for (let i = 0; i < pixelCount; i++) {
      rgba[i * 4] = pixels[i * 3];
      rgba[i * 4 + 1] = pixels[i * 3 + 1];
      rgba[i * 4 + 2] = pixels[i * 3 + 2];
      rgba[i * 4 + 3] = 255;
    }
    return { width: ihdr.width, height: ihdr.height, data: rgba };
  }
  return {
    width: ihdr.width,
    height: ihdr.height,
    data: new Uint8ClampedArray(pixels.buffer, pixels.byteOffset, pixels.byteLength)
  };
}

export async function decodeMaskPng(
  bytes,
  {
    maxPixels = DEFAULT_MAX_MASK_PIXELS,
    maxInflatedBytes = DEFAULT_MAX_MASK_INFLATED,
    maxBytes = DEFAULT_MAX_PNG_BYTES
  } = {}
) {
  const { ihdr, chunks } = readPngChunks(bytes, { maxBytes });
  if (ihdr.bitDepth !== 8) {
    throw new Error(`Mask PNG must be 8-bit, got bitDepth=${ihdr.bitDepth}`);
  }
  if (ihdr.compressionMethod !== 0 || ihdr.filterMethod !== 0 || ihdr.interlaceMethod !== 0) {
    throw new Error(`Unsupported mask PNG encoding: compression=${ihdr.compressionMethod} filter=${ihdr.filterMethod} interlace=${ihdr.interlaceMethod}`);
  }
  if (ihdr.colorType !== 0 && ihdr.colorType !== 2 && ihdr.colorType !== 6) {
    throw new Error(`Mask PNG must be grayscale (0), RGB (2), or RGBA (6), got colorType=${ihdr.colorType}`);
  }
  for (const chunk of chunks) {
    if (chunk.type === 'tRNS') {
      throw new Error('Mask PNG must be fully opaque (tRNS transparency chunk rejected)');
    }
  }
  const bpp = ihdr.colorType === 0 ? 1 : (ihdr.colorType === 2 ? 3 : 4);
  const pixelCount = ihdr.width * ihdr.height;
  if (!Number.isSafeInteger(pixelCount) || pixelCount > maxPixels) {
    throw new Error(`Mask PNG pixel count ${pixelCount} exceeds limit ${maxPixels}`);
  }
  const expectedInflated = ihdr.height * (1 + ihdr.width * bpp);
  if (!Number.isSafeInteger(expectedInflated) || expectedInflated > maxInflatedBytes) {
    throw new Error(`Mask PNG expected inflated size ${expectedInflated} exceeds limit ${maxInflatedBytes}`);
  }

  const idat = concatIdatChunks(chunks);
  const raw = await inflateZlibBounded(idat, expectedInflated, maxInflatedBytes);
  const pixels = unfilterScanlines(raw, ihdr.width, ihdr.height, bpp);

  let editablePixels = 0;
  let preservedPixels = 0;
  for (let i = 0; i < pixelCount; i++) {
    const off = i * bpp;
    let sample;
    if (ihdr.colorType === 0) {
      sample = pixels[off];
    } else if (ihdr.colorType === 2) {
      const r = pixels[off];
      const g = pixels[off + 1];
      const b = pixels[off + 2];
      if (r !== g || g !== b) {
        throw new Error(`Mask PNG contains non-grayscale RGB pixel (${r},${g},${b}) at pixel index ${i}`);
      }
      sample = r;
    } else {
      const r = pixels[off];
      const g = pixels[off + 1];
      const b = pixels[off + 2];
      const a = pixels[off + 3];
      if (a !== 255) {
        throw new Error(`Mask PNG contains non-opaque pixel alpha=${a} at pixel index ${i}`);
      }
      if (r !== g || g !== b) {
        throw new Error(`Mask PNG contains non-grayscale RGBA pixel (${r},${g},${b},${a}) at pixel index ${i}`);
      }
      sample = r;
    }
    if (sample > 127) {
      editablePixels++;
    } else {
      preservedPixels++;
    }
  }

  return {
    width: ihdr.width,
    height: ihdr.height,
    colorType: ihdr.colorType,
    editablePixels,
    preservedPixels,
    totalPixels: pixelCount
  };
}

export function alphaBBox(imageData, { emptyBelow = 16 } = {}) {
  const { data, width, height } = imageData || {};
  if (!data || typeof width !== 'number' || typeof height !== 'number' || width <= 0 || height <= 0) {
    throw new TypeError('invalid ImageData');
  }
  if (!Number.isInteger(emptyBelow) || emptyBelow < 1 || emptyBelow > 255) {
    throw new RangeError(`emptyBelow must be an integer 1..255, got ${emptyBelow}`);
  }
  const totalPixels = width * height;
  if (data.length !== totalPixels * 4) {
    throw new TypeError(`ImageData length ${data.length} does not match ${width}x${height}x4`);
  }

  let emptyCount = 0;
  let traceCount = 0;
  let partialCount = 0;
  let opaqueCount = 0;
  let transparentPixels = 0;
  let minAlpha = 255;
  let maxAlpha = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a < minAlpha) minAlpha = a;
      if (a > maxAlpha) maxAlpha = a;
      if (a < 255) transparentPixels++;
      if (a < emptyBelow) {
        emptyCount++;
        if (a > 0) traceCount++;
      } else {
        if (a < 255) partialCount++;
        else opaqueCount++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const bbox = maxX >= minX
    ? { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 }
    : null;

  return {
    width,
    height,
    totalPixels,
    emptyBelow,
    emptyCount,
    traceCount,
    partialCount,
    opaqueCount,
    minAlpha,
    maxAlpha,
    realAlpha: minAlpha < 255,
    transparentPixelRatio: totalPixels > 0 ? Math.round((transparentPixels / totalPixels) * 1e6) / 1e6 : 0,
    bbox
  };
}

export function inspectAlphaFromImageData(imageData) {
  const { data, width, height } = imageData;
  if (!data || typeof width !== 'number' || typeof height !== 'number') {
    throw new TypeError('invalid ImageData');
  }
  let minAlpha = 255;
  let transparentPixels = 0;
  const totalPixels = width * height;
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i];
    if (a < minAlpha) minAlpha = a;
    if (a < 255) transparentPixels++;
  }
  const transparentPixelRatio = totalPixels > 0 ? transparentPixels / totalPixels : 0;
  const realAlpha = minAlpha < 255;
  return {
    width,
    height,
    minAlpha,
    transparentPixelRatio: Math.round(transparentPixelRatio * 1e6) / 1e6,
    hasAlphaChannel: true,
    realAlpha,
    verified: true
  };
}
