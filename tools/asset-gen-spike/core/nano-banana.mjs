// Pure Web-Standard ESM Gemini Nano Banana 3 (gemini-nano-banana-3)
// job admission, v1beta Interactions request builder, and response parser
// (zero node:* dependencies).

export const NANO_BANANA_MODEL = 'gemini-nano-banana-3';
export const INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
export const API_REVISION = '2026-05-20';

export const MODES = Object.freeze(['generate', 'layers', 'mask_edit', 'upscale']);
export const ASPECT_RATIOS = Object.freeze([
  '1:1', '1:4', '1:8', '2:3', '3:2', '3:4',
  '4:1', '4:3', '4:5', '5:4', '8:1', '9:16', '16:9', '21:9'
]);
export const IMAGE_SIZES = Object.freeze(['1K', '2K', '4K', '8K']);
export const UPSCALE_SIZES = Object.freeze(['2K', '4K', '8K']);
export const MIME_TYPES = Object.freeze(['image/png', 'image/jpeg']);
export const BACKGROUNDS = Object.freeze(['transparent', 'opaque', 'auto']);
export const THINKING_LEVELS = Object.freeze(['minimal', 'medium', 'high']);
export const FORBIDDEN_KEYS = Object.freeze(['max_output_tokens', 'temperature', 'top_p']);

// Renderer hard limits mirrored from tools/request.mjs and tools/spike/assets.mjs
// (kept as read-only constants here so catalog-pinned files stay untouched).
export const RENDERER_MAX_SIDE = 8192;
export const RENDERER_MAX_PIXELS = 16_777_216; // 4096 x 4096
export const RENDERER_MAX_BYTES = 5 * 1024 * 1024;

const JOB_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const STRICT_BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

export function patchCount32(width, height) {
  return Math.ceil(width / 32) * Math.ceil(height / 32);
}

function assertNoForbiddenKeys(obj, prefix = '') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      assertNoForbiddenKeys(obj[i], `${prefix}[${i}]`);
    }
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (FORBIDDEN_KEYS.includes(k)) {
      throw new Error(`Forbidden parameter "${prefix ? `${prefix}.` : ''}${k}" is not supported on ${NANO_BANANA_MODEL}`);
    }
    if (v && typeof v === 'object') {
      assertNoForbiddenKeys(v, prefix ? `${prefix}.${k}` : k);
    }
  }
}

function validateJobId(id) {
  if (typeof id !== 'string' || !JOB_ID_RE.test(id) || id.includes('..')) {
    throw new Error(`Unsafe or invalid job id: ${JSON.stringify(id)}`);
  }
}

function validateDimBounds(w, h, label) {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0) {
    throw new Error(`${label} has invalid pixel dimensions ${w}x${h}`);
  }
  const ratio = Math.max(w / h, h / w);
  return { ratio, patches: patchCount32(w, h), pixels: w * h };
}

export function validateJob(job, { inputMeta = null } = {}) {
  if (!job || typeof job !== 'object' || Array.isArray(job)) {
    throw new Error('Job must be a JSON object');
  }
  assertNoForbiddenKeys(job);
  validateJobId(job.id);

  const mode = job.mode === undefined ? 'generate' : job.mode;
  if (typeof mode !== 'string' || !MODES.includes(mode)) {
    throw new Error(`Unsupported mode "${mode}" (expected one of: ${MODES.join(', ')})`);
  }

  if (job.model !== undefined && job.model !== NANO_BANANA_MODEL) {
    throw new Error(`Unsupported model "${job.model}" (expected "${NANO_BANANA_MODEL}")`);
  }

  if (job.require_renderer_compatible !== undefined && typeof job.require_renderer_compatible !== 'boolean') {
    throw new Error('require_renderer_compatible must be a boolean');
  }

  const normalized = {
    id: job.id,
    mode,
    model: NANO_BANANA_MODEL,
    require_renderer_compatible: job.require_renderer_compatible ?? false
  };

  if (mode === 'generate') {
    if (typeof job.prompt !== 'string' || job.prompt.trim().length === 0) {
      throw new Error('generate mode requires a non-empty prompt');
    }
    const aspectRatio = job.aspect_ratio === undefined ? '1:1' : job.aspect_ratio;
    const imageSize = job.image_size === undefined ? '1K' : job.image_size;
    const mimeType = job.mime_type === undefined ? 'image/png' : job.mime_type;
    const background = job.background === undefined ? 'transparent' : job.background;
    const thinkingLevel = job.thinking_level === undefined ? 'medium' : job.thinking_level;

    if (!ASPECT_RATIOS.includes(aspectRatio)) {
      throw new Error(`Unsupported aspect_ratio "${aspectRatio}"`);
    }
    if (!IMAGE_SIZES.includes(imageSize)) {
      throw new Error(`Unsupported image_size "${imageSize}"`);
    }
    if (!MIME_TYPES.includes(mimeType)) {
      throw new Error(`Unsupported mime_type "${mimeType}"`);
    }
    if (!BACKGROUNDS.includes(background)) {
      throw new Error(`Unsupported background "${background}"`);
    }
    if (background === 'transparent' && mimeType === 'image/jpeg') {
      throw new Error('background="transparent" cannot be combined with mime_type="image/jpeg" (requires image/png)');
    }
    if (!THINKING_LEVELS.includes(thinkingLevel)) {
      throw new Error(`Unsupported thinking_level "${thinkingLevel}"`);
    }

    normalized.prompt = job.prompt.trim();
    normalized.aspect_ratio = aspectRatio;
    normalized.image_size = imageSize;
    normalized.mime_type = mimeType;
    normalized.background = background;
    normalized.thinking_level = thinkingLevel;
    if (job.references !== undefined) {
      if (!Array.isArray(job.references) || job.references.some(r => typeof r !== 'string' || !r.trim())) {
        throw new Error('references must be an array of non-empty paths');
      }
      if (job.references.length > 14) {
        throw new Error(`generate mode supports at most 14 references, got ${job.references.length}`);
      }
      normalized.references = job.references.map(r => r.trim());
    }
  } else if (mode === 'layers') {
    if (typeof job.prompt !== 'string' || job.prompt.trim().length === 0) {
      throw new Error('layers mode requires a non-empty prompt');
    }
    const aspectRatio = job.aspect_ratio === undefined ? '1:1' : job.aspect_ratio;
    const imageSize = job.image_size === undefined ? '1K' : job.image_size;
    const mimeType = job.mime_type === undefined ? 'image/png' : job.mime_type;
    const background = job.background;
    const thinkingLevel = job.thinking_level === undefined ? 'high' : job.thinking_level;
    const maxLayers = job.max_layers === undefined ? 6 : job.max_layers;

    if (!ASPECT_RATIOS.includes(aspectRatio)) {
      throw new Error(`Unsupported aspect_ratio "${aspectRatio}"`);
    }
    if (!IMAGE_SIZES.includes(imageSize)) {
      throw new Error(`Unsupported image_size "${imageSize}"`);
    }
    if (mimeType !== 'image/png') {
      throw new Error(`layers mode requires mime_type="image/png", got "${mimeType}"`);
    }
    if (background !== undefined && background !== 'auto') {
      throw new Error(`layers mode requires background to be omitted or "auto", got "${background}"`);
    }
    if (thinkingLevel !== 'high') {
      throw new Error(`layers mode requires thinking_level="high", got "${thinkingLevel}"`);
    }
    if (!Number.isInteger(maxLayers) || maxLayers < 2 || maxLayers > 8) {
      throw new Error(`layers mode max_layers must be an integer 2..8, got ${maxLayers}`);
    }

    normalized.prompt = job.prompt.trim();
    normalized.aspect_ratio = aspectRatio;
    normalized.image_size = imageSize;
    normalized.mime_type = mimeType;
    if (background === 'auto') normalized.background = 'auto';
    normalized.thinking_level = 'high';
    normalized.max_layers = maxLayers;
    if (job.references !== undefined) {
      if (!Array.isArray(job.references) || job.references.some(r => typeof r !== 'string' || !r.trim())) {
        throw new Error('references must be an array of non-empty paths');
      }
      if (job.references.length > 14) {
        throw new Error(`layers mode supports at most 14 references, got ${job.references.length}`);
      }
      normalized.references = job.references.map(r => r.trim());
    }
  } else if (mode === 'mask_edit') {
    if (job.references !== undefined) {
      throw new Error('mask_edit mode does not support references (only base_image and mask_image)');
    }
    if (typeof job.prompt !== 'string' || job.prompt.trim().length === 0) {
      throw new Error('mask_edit mode requires a non-empty prompt');
    }
    if (typeof job.base_image !== 'string' || job.base_image.trim().length === 0) {
      throw new Error('mask_edit mode requires base_image path');
    }
    if (typeof job.mask_image !== 'string' || job.mask_image.trim().length === 0) {
      throw new Error('mask_edit mode requires mask_image path');
    }
    const imageSize = job.image_size === undefined ? '1K' : job.image_size;
    const mimeType = job.mime_type === undefined ? 'image/png' : job.mime_type;
    const background = job.background === undefined ? 'auto' : job.background;
    const thinkingLevel = job.thinking_level === undefined ? 'medium' : job.thinking_level;

    if (job.aspect_ratio !== undefined && !ASPECT_RATIOS.includes(job.aspect_ratio)) {
      throw new Error(`Unsupported aspect_ratio "${job.aspect_ratio}"`);
    }
    if (!IMAGE_SIZES.includes(imageSize)) {
      throw new Error(`Unsupported image_size "${imageSize}"`);
    }
    if (!MIME_TYPES.includes(mimeType)) {
      throw new Error(`Unsupported mime_type "${mimeType}"`);
    }
    if (!BACKGROUNDS.includes(background)) {
      throw new Error(`Unsupported background "${background}"`);
    }
    if (background === 'transparent' && mimeType === 'image/jpeg') {
      throw new Error('background="transparent" cannot be combined with mime_type="image/jpeg"');
    }
    if (!THINKING_LEVELS.includes(thinkingLevel)) {
      throw new Error(`Unsupported thinking_level "${thinkingLevel}"`);
    }

    if (inputMeta) {
      const { base, mask } = inputMeta;
      if (!base || !mask) {
        throw new Error('mask_edit inputMeta must provide both base and mask metadata');
      }
      const bStats = validateDimBounds(base.width, base.height, 'base_image');
      validateDimBounds(mask.width, mask.height, 'mask_image');
      if (base.width < 512 || base.height < 512) {
        throw new Error(`mask_edit base_image must be at least 512x512, got ${base.width}x${base.height}`);
      }
      if (bStats.patches > 4096) {
        throw new Error(`mask_edit base_image exceeds 2K patch budget (${bStats.patches} > 4096 patches of 32x32)`);
      }
      if (bStats.ratio > 8) {
        throw new Error(`mask_edit base_image aspect ratio ${bStats.ratio.toFixed(2)}:1 exceeds 8:1 limit`);
      }
      if (mask.width !== base.width || mask.height !== base.height) {
        throw new Error(`mask_edit mask_image (${mask.width}x${mask.height}) must exactly match base_image (${base.width}x${base.height})`);
      }
      if (!Number.isInteger(mask.editablePixels) || mask.editablePixels < 1) {
        throw new Error('mask_edit mask_image must contain at least 1 white editable pixel (> 127); all-black mask rejected');
      }
    }

    normalized.prompt = job.prompt.trim();
    normalized.base_image = job.base_image.trim();
    normalized.mask_image = job.mask_image.trim();
    if (job.aspect_ratio !== undefined) normalized.aspect_ratio = job.aspect_ratio;
    normalized.image_size = imageSize;
    normalized.mime_type = mimeType;
    normalized.background = background;
    normalized.thinking_level = thinkingLevel;
  } else if (mode === 'upscale') {
    if (job.prompt !== undefined && job.prompt !== '') {
      throw new Error('upscale mode forbids prompt (image-only input required)');
    }
    if (job.aspect_ratio !== undefined) {
      throw new Error('upscale mode forbids aspect_ratio (preserves source aspect ratio)');
    }
    if (job.background !== undefined) {
      throw new Error('upscale mode forbids background override');
    }
    if (!Array.isArray(job.images) || job.images.length < 1 || job.images.length > 14) {
      throw new Error('upscale mode requires an images array of 1..14 image paths');
    }
    if (job.images.some(p => typeof p !== 'string' || p.trim().length === 0)) {
      throw new Error('upscale images must all be non-empty paths');
    }
    const imageSize = job.image_size === undefined ? '2K' : job.image_size;
    const mimeType = job.mime_type === undefined ? 'image/png' : job.mime_type;
    if (!UPSCALE_SIZES.includes(imageSize)) {
      throw new Error(`upscale image_size must be one of ${UPSCALE_SIZES.join(', ')}, got "${imageSize}"`);
    }
    if (!MIME_TYPES.includes(mimeType)) {
      throw new Error(`Unsupported mime_type "${mimeType}"`);
    }

    if (inputMeta && Array.isArray(inputMeta.images)) {
      if (inputMeta.images.length !== job.images.length) {
        throw new Error(`upscale inputMeta.images length mismatch (${inputMeta.images.length} vs ${job.images.length})`);
      }
      for (let i = 0; i < inputMeta.images.length; i++) {
        const img = inputMeta.images[i];
        const stats = validateDimBounds(img.width, img.height, `upscale image[${i}]`);
        if (img.width < 16 || img.height < 16 || img.width > 16384 || img.height > 16384) {
          throw new Error(`upscale image[${i}] dimensions ${img.width}x${img.height} outside 16..16384 range`);
        }
        if (stats.pixels > 8192 * 8192) {
          throw new Error(`upscale image[${i}] exceeds 8192x8192 total pixel limit`);
        }
        if (stats.ratio > 8) {
          throw new Error(`upscale image[${i}] aspect ratio ${stats.ratio.toFixed(2)}:1 exceeds 8:1 limit`);
        }
        if (imageSize === '8K') {
          const longSide = Math.max(img.width, img.height);
          if (stats.patches <= 2048 && longSide < 4096) {
            throw new Error(
              `upscale to 8K requires 2K-tier input (>2048 patches of 32x32 or long side >=4096px); ` +
              `image[${i}] is ${img.width}x${img.height} (${stats.patches} patches) — upscale to 2K first`
            );
          }
        }
      }
    }

    normalized.images = job.images.map(p => p.trim());
    normalized.image_size = imageSize;
    normalized.mime_type = mimeType;
  }

  return normalized;
}

export function buildInteractionRequest(job, { encodedInputs = [] } = {}) {
  const valid = validateJob(job);
  const headers = {
    'Content-Type': 'application/json',
    'Api-Revision': API_REVISION
  };

  let body;
  let timeoutMs = 180_000;

  if (valid.mode === 'generate') {
    const responseFormat = {
      type: 'image',
      background: valid.background,
      mime_type: valid.mime_type,
      aspect_ratio: valid.aspect_ratio,
      image_size: valid.image_size
    };
    const input = encodedInputs.length > 0
      ? [
          ...encodedInputs.map(item => ({
            type: 'image',
            mime_type: item.mimeType,
            data: item.base64
          })),
          { type: 'text', text: valid.prompt }
        ]
      : valid.prompt;

    body = {
      model: NANO_BANANA_MODEL,
      input,
      response_format: responseFormat,
      generation_config: {
        thinking_level: valid.thinking_level
      }
    };
    if (valid.image_size === '4K' || valid.image_size === '8K') {
      timeoutMs = 300_000;
    }
  } else if (valid.mode === 'layers') {
    const responseFormat = {
      type: 'image',
      mime_type: 'image/png',
      aspect_ratio: valid.aspect_ratio,
      image_size: valid.image_size
    };
    if (valid.background === 'auto') {
      responseFormat.background = 'auto';
    }
    const input = encodedInputs.length > 0
      ? [
          ...encodedInputs.map(item => ({
            type: 'image',
            mime_type: item.mimeType,
            data: item.base64
          })),
          { type: 'text', text: valid.prompt }
        ]
      : valid.prompt;

    body = {
      model: NANO_BANANA_MODEL,
      input,
      response_format: responseFormat,
      generation_config: {
        thinking_level: 'high'
      }
    };
    timeoutMs = 300_000;
  } else if (valid.mode === 'mask_edit') {
    const baseItem = encodedInputs.find(x => x.role === 'base_image');
    const maskItem = encodedInputs.find(x => x.role === 'mask');
    if (!baseItem || !maskItem) {
      throw new Error('mask_edit buildInteractionRequest requires encodedInputs with roles "base_image" and "mask"');
    }
    const responseFormat = {
      type: 'image',
      background: valid.background,
      mime_type: valid.mime_type,
      image_size: valid.image_size
    };
    if (valid.aspect_ratio) {
      responseFormat.aspect_ratio = valid.aspect_ratio;
    }
    body = {
      model: NANO_BANANA_MODEL,
      input: [
        {
          type: 'image',
          mime_type: baseItem.mimeType,
          data: baseItem.base64,
          annotations: [{ type: 'image_metadata', reference_type: 'base_image' }]
        },
        {
          type: 'image',
          mime_type: 'image/png',
          data: maskItem.base64,
          annotations: [{ type: 'image_metadata', reference_type: 'mask' }]
        },
        { type: 'text', text: valid.prompt }
      ],
      response_format: responseFormat,
      generation_config: {
        thinking_level: valid.thinking_level
      }
    };
    if (valid.image_size === '4K' || valid.image_size === '8K') {
      timeoutMs = 300_000;
    }
  } else if (valid.mode === 'upscale') {
    if (encodedInputs.length !== valid.images.length) {
      throw new Error(`upscale buildInteractionRequest expected ${valid.images.length} encodedInputs, got ${encodedInputs.length}`);
    }
    body = {
      model: NANO_BANANA_MODEL,
      input: encodedInputs.map(item => ({
        type: 'image',
        mime_type: item.mimeType,
        data: item.base64
      })),
      response_format: {
        type: 'image',
        mime_type: valid.mime_type,
        image_size: valid.image_size
      },
      generation_config: {
        image_config: {
          task: 'upscale'
        }
      }
    };
    timeoutMs = valid.image_size === '2K' ? 180_000 : 300_000;
  }

  return {
    endpoint: INTERACTIONS_ENDPOINT,
    method: 'POST',
    headers,
    body,
    timeoutMs
  };
}

export function decodeBase64Bytes(b64) {
  if (typeof b64 !== 'string' || b64.length === 0) {
    throw new Error('Empty or non-string base64 image payload');
  }
  if (b64.length % 4 !== 0 || !STRICT_BASE64_RE.test(b64)) {
    throw new Error('Malformed base64 image payload');
  }
  let bin;
  try {
    bin = atob(b64);
  } catch (err) {
    throw new Error(`Invalid base64 payload: ${err.message}`);
  }
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function encodeBase64Bytes(bytes) {
  const u8 = bytes instanceof Uint8Array
    ? bytes
    : new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < u8.length; i += CHUNK) {
    bin += String.fromCharCode(...u8.subarray(i, Math.min(i + CHUNK, u8.length)));
  }
  return btoa(bin);
}

export function parseInteractionResponse(
  doc,
  { mode = 'generate', expectedMimeType = 'image/png', expectedImageCount = undefined } = {}
) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new Error('Interaction response must be a JSON object');
  }

  const images = [];
  const textNotes = [];
  const warnings = [];

  const fail = msg => {
    const err = new Error(msg);
    err.validImageCount = images.length;
    return err;
  };

  const collectContentItem = item => {
    if (!item || typeof item !== 'object') return;
    if (item.type === 'image') {
      const mimeType = item.mime_type || item.mimeType || '';
      if (expectedMimeType && mimeType !== expectedMimeType) {
        throw fail(`Response image mime_type mismatch: expected "${expectedMimeType}", got "${mimeType}"`);
      }
      let bytes;
      try {
        bytes = decodeBase64Bytes(item.data);
      } catch (err) {
        throw fail(err.message);
      }
      images.push({ index: images.length, mimeType, bytes });
    } else if (item.type === 'text' && typeof item.text === 'string' && item.text.trim()) {
      textNotes.push(item.text.trim());
    }
  };

  if (Array.isArray(doc.steps)) {
    for (const step of doc.steps) {
      if (!step || typeof step !== 'object') continue;
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          collectContentItem(item);
        }
      }
    }
  } else if (Array.isArray(doc.outputs)) {
    for (const item of doc.outputs) {
      collectContentItem(item);
    }
  } else if (doc.output_image && typeof doc.output_image === 'object') {
    collectContentItem({
      type: 'image',
      mime_type: doc.output_image.mime_type || expectedMimeType,
      data: doc.output_image.data
    });
    if (typeof doc.output_text === 'string' && doc.output_text.trim()) {
      textNotes.push(doc.output_text.trim());
    }
  }

  if (images.length === 0) {
    throw fail('Interaction response contained zero image outputs');
  }
  if (mode === 'layers') {
    if (images.length < 2) {
      throw fail(`layers mode requires at least 2 returned PNGs, got ${images.length}`);
    }
    if (images.length < 3 || images.length > 6) {
      warnings.push(`layers mode returned ${images.length} images (documented typical range is 3..6)`);
    }
  }
  if (expectedImageCount !== undefined && images.length !== expectedImageCount) {
    throw fail(`${mode} mode expected ${expectedImageCount} image output(s), got ${images.length}`);
  }

  return {
    interactionId: typeof doc.id === 'string' ? doc.id : null,
    status: typeof doc.status === 'string' ? doc.status : null,
    images,
    textNotes,
    usage: doc.usage && typeof doc.usage === 'object' ? doc.usage : null,
    warnings
  };
}
