// Pure Web-Standard ESM integer micro-USD budget estimator & ledger evaluator
// for Gemini Nano Banana 3 (zero node:* dependencies).
// 1 USD = 1_000_000 micro-USD (µUSD).

export const MICRO_USD_PER_USD = 1_000_000;

// Documented Standard-tier pricing for gemini-nano-banana-3:
// - Input (text/image/video): $1.50 / 1M tokens
// - Text & thinking output:   $7.50 / 1M tokens
// - Image output:            $30.00 / 1M tokens
export const INPUT_MICRO_USD_PER_M = 1_500_000;
export const TEXT_OUT_MICRO_USD_PER_M = 7_500_000;
export const IMAGE_OUT_MICRO_USD_PER_M = 30_000_000;

export const IMAGE_OUTPUT_TOKENS = Object.freeze({
  '1K': 1120,
  '2K': 1680,
  '4K': 3780,
  '8K': 11340
});

export const UPSCALE_INPUT_TOKENS = 1120;

// Conservative local planning estimates for thinking/text overhead per level.
// NOTE: The Interactions API does not accept max_output_tokens for image
// generation; these are local planning reserves, NOT provider-enforced caps.
export const THINKING_ESTIMATE_TOKENS = Object.freeze({
  minimal: 512,
  medium: 2048,
  high: 8192
});

export function tokensToMicroUsd(tokens, microUsdPerMillion) {
  if (!Number.isFinite(tokens) || tokens < 0) {
    throw new RangeError(`Invalid token count: ${tokens}`);
  }
  return Math.ceil((tokens * microUsdPerMillion) / 1_000_000);
}

export function usdToMicroUsd(usd, { rounding = 'floor' } = {}) {
  if (typeof usd === 'boolean' || usd === null || usd === undefined || usd === '') {
    throw new RangeError(`Invalid USD amount: ${usd}`);
  }
  const rawStr = typeof usd === 'string' ? usd.trim() : String(usd);
  const num = Number(rawStr);
  if (!Number.isFinite(num) || num <= 0) {
    throw new RangeError(`USD amount must be a finite positive number, got ${usd}`);
  }
  const m = /^\+?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(rawStr);
  if (!m) {
    throw new RangeError(`Invalid USD decimal format: ${usd}`);
  }
  const intPart = m[1] || '0';
  const fracPart = m[2] ?? m[3] ?? '';
  const exp = m[4] ? Number.parseInt(m[4], 10) : 0;
  const shift = 6 + exp;
  const digits = (intPart + fracPart).replace(/^0+/, '') || '0';
  const decIndex = intPart.length - ((intPart + fracPart).length - digits.length) + shift;

  let wholeStr;
  let remStr;
  if (decIndex <= 0) {
    wholeStr = '0';
    remStr = '0'.repeat(-decIndex) + digits;
  } else if (decIndex >= digits.length) {
    wholeStr = digits + '0'.repeat(decIndex - digits.length);
    remStr = '';
  } else {
    wholeStr = digits.slice(0, decIndex);
    remStr = digits.slice(decIndex);
  }

  const hasNonZeroRem = /[1-9]/.test(remStr);
  let micro = Number(wholeStr);
  if (rounding === 'ceil' && hasNonZeroRem) {
    micro += 1;
  } else if (rounding !== 'floor' && rounding !== 'ceil') {
    throw new RangeError(`Unsupported rounding mode: ${rounding}`);
  }
  if (!Number.isSafeInteger(micro) || micro <= 0) {
    throw new RangeError(`USD amount ${usd} is out of safe micro-USD range`);
  }
  return micro;
}

export function formatMicroUsd(microUsd) {
  if (!Number.isSafeInteger(microUsd)) {
    throw new RangeError(`Expected safe integer micro-USD, got ${microUsd}`);
  }
  const sign = microUsd < 0 ? '-' : '';
  const abs = Math.abs(microUsd);
  const whole = Math.floor(abs / MICRO_USD_PER_USD);
  const frac = String(abs % MICRO_USD_PER_USD).padStart(6, '0');
  return `${sign}$${whole}.${frac}`;
}

export function estimateJobMicroUsd(job) {
  if (!job || typeof job !== 'object') {
    throw new TypeError('job must be an object');
  }
  const mode = job.mode || 'generate';
  const imageSize = job.image_size || (mode === 'upscale' ? '2K' : '1K');
  const perImageTokens = IMAGE_OUTPUT_TOKENS[imageSize];
  if (!perImageTokens) {
    throw new RangeError(`Unknown image_size for pricing: ${imageSize}`);
  }

  const promptChars = typeof job.prompt === 'string' ? job.prompt.length : 0;
  const promptTokens = promptChars > 0 ? Math.ceil(promptChars / 4) : 0;

  let inputImageCount = 0;
  let expectedImages = 1;
  let thinkingTokens = 0;

  if (mode === 'generate') {
    inputImageCount = Array.isArray(job.references) ? job.references.length : 0;
    expectedImages = 1;
    const level = job.thinking_level || 'medium';
    thinkingTokens = THINKING_ESTIMATE_TOKENS[level];
  } else if (mode === 'layers') {
    inputImageCount = Array.isArray(job.references) ? job.references.length : 0;
    const maxLayers = job.max_layers === undefined ? 6 : job.max_layers;
    if (!Number.isInteger(maxLayers) || maxLayers < 2 || maxLayers > 8) {
      throw new RangeError(`layers max_layers must be integer 2..8, got ${maxLayers}`);
    }
    expectedImages = maxLayers;
    thinkingTokens = THINKING_ESTIMATE_TOKENS.high;
  } else if (mode === 'mask_edit') {
    inputImageCount = 2;
    expectedImages = 1;
    const level = job.thinking_level || 'medium';
    thinkingTokens = THINKING_ESTIMATE_TOKENS[level];
  } else if (mode === 'upscale') {
    inputImageCount = Array.isArray(job.images) ? job.images.length : 0;
    if (inputImageCount < 1 || inputImageCount > 14) {
      throw new RangeError(`upscale requires 1..14 input images, got ${inputImageCount}`);
    }
    expectedImages = inputImageCount;
    thinkingTokens = 0;
  } else {
    throw new RangeError(`Unknown mode for pricing: ${mode}`);
  }

  if (thinkingTokens === undefined) {
    throw new RangeError(`Unknown thinking_level: ${job.thinking_level}`);
  }

  const inputTokens = promptTokens + inputImageCount * UPSCALE_INPUT_TOKENS;
  const inputMicroUsd = tokensToMicroUsd(inputTokens, INPUT_MICRO_USD_PER_M);
  const thinkingEstimateMicroUsd = tokensToMicroUsd(thinkingTokens, TEXT_OUT_MICRO_USD_PER_M);
  const imageOutputMicroUsd = tokensToMicroUsd(expectedImages * perImageTokens, IMAGE_OUT_MICRO_USD_PER_M);
  const reserveMicroUsd = inputMicroUsd + thinkingEstimateMicroUsd + imageOutputMicroUsd;

  return {
    reserveMicroUsd,
    isHardProviderCap: false,
    breakdown: {
      inputTokens,
      inputMicroUsd,
      thinkingEstimateTokens: thinkingTokens,
      thinkingEstimateMicroUsd,
      expectedImages,
      imageOutputTokens: expectedImages * perImageTokens,
      imageOutputMicroUsd
    }
  };
}

function nonNegInt(v) {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

export function actualUsageMicroUsd(
  usage,
  {
    reserveMicroUsd = 0,
    fallbackImageSize = '1K',
    imageCount = 1,
    inputImageCount = 0,
    promptChars = 0
  } = {}
) {
  const perImageTokens = IMAGE_OUTPUT_TOKENS[fallbackImageSize] || IMAGE_OUTPUT_TOKENS['1K'];
  const fallbackInputTokens = (promptChars > 0 ? Math.ceil(promptChars / 4) : 0) + inputImageCount * UPSCALE_INPUT_TOKENS;
  const fallbackMicroUsd =
    tokensToMicroUsd(fallbackInputTokens, INPUT_MICRO_USD_PER_M) +
    tokensToMicroUsd(Math.max(1, imageCount) * perImageTokens, IMAGE_OUT_MICRO_USD_PER_M);

  if (usage && typeof usage === 'object' && !Array.isArray(usage)) {
    let modalityImageTok;
    let modalityNonImageTok;
    if (Array.isArray(usage.output_tokens_by_modality) && usage.output_tokens_by_modality.length > 0) {
      let imgSum = 0;
      let nonImgSum = 0;
      let validModality = true;
      for (const entry of usage.output_tokens_by_modality) {
        if (!entry || typeof entry !== 'object' || typeof entry.modality !== 'string' || !nonNegInt(entry.tokens)) {
          validModality = false;
          break;
        }
        if (entry.modality.toLowerCase() === 'image') {
          imgSum += entry.tokens;
        } else {
          nonImgSum += entry.tokens;
        }
      }
      if (validModality) {
        modalityImageTok = imgSum;
        modalityNonImageTok = nonImgSum;
      }
    }

    const inputTok = usage.total_input_tokens ?? usage.input_tokens ?? usage.prompt_token_count;
    const imageOutTok = usage.output_image_tokens ?? usage.image_output_tokens ?? modalityImageTok;
    const totalOutTok = usage.total_output_tokens ?? usage.output_tokens ?? usage.candidates_token_count;
    const explicitTextTok = usage.output_text_tokens ?? usage.text_output_tokens ?? modalityNonImageTok;
    const explicitThoughtTok = usage.total_thought_tokens ?? usage.thought_tokens ?? usage.thinking_tokens;

    if (nonNegInt(inputTok) && nonNegInt(imageOutTok)) {
      let otherTextTok = null;
      if (nonNegInt(totalOutTok) && totalOutTok >= imageOutTok) {
        // Interactions API reports total_thought_tokens separately from total_output_tokens.
        const nonImageOutTok = Math.max(
          totalOutTok - imageOutTok,
          nonNegInt(explicitTextTok) ? explicitTextTok : 0
        );
        const thoughtTok = nonNegInt(explicitThoughtTok) ? explicitThoughtTok : 0;
        otherTextTok = nonImageOutTok + thoughtTok;
      } else if (nonNegInt(explicitTextTok) && nonNegInt(explicitThoughtTok)) {
        otherTextTok = explicitTextTok + explicitThoughtTok;
      }

      if (otherTextTok !== null) {
        const computed =
          tokensToMicroUsd(inputTok, INPUT_MICRO_USD_PER_M) +
          tokensToMicroUsd(otherTextTok, TEXT_OUT_MICRO_USD_PER_M) +
          tokensToMicroUsd(imageOutTok, IMAGE_OUT_MICRO_USD_PER_M);
        return { actualMicroUsd: computed, estimated: false, source: 'usage_tokens' };
      }
    }
  }

  // Missing or incomplete usage telemetry: never undercount below pre-call reserve.
  return {
    actualMicroUsd: Math.max(reserveMicroUsd, fallbackMicroUsd),
    estimated: true,
    source: 'reserve_floor_fallback'
  };
}

export function evaluateUsdLedger(rows, capMicroUsd, nextReserveMicroUsd) {
  if (!Array.isArray(rows)) {
    throw new TypeError('ledger rows must be an array');
  }
  if (!Number.isSafeInteger(capMicroUsd) || capMicroUsd <= 0) {
    throw new RangeError(`capMicroUsd must be a positive safe integer, got ${capMicroUsd}`);
  }
  if (!Number.isSafeInteger(nextReserveMicroUsd) || nextReserveMicroUsd < 0) {
    throw new RangeError(`nextReserveMicroUsd must be a non-negative safe integer, got ${nextReserveMicroUsd}`);
  }

  const reserves = new Map();
  const settlements = new Map();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      throw new Error(`Malformed ledger row at index ${i}`);
    }
    const { event, attempt_id: attemptId } = row;
    if (typeof attemptId !== 'string' || attemptId.length === 0) {
      throw new Error(`Ledger row ${i} missing non-empty attempt_id`);
    }
    if (event === 'reserve') {
      if (!Number.isSafeInteger(row.reserve_micro_usd) || row.reserve_micro_usd < 0) {
        throw new Error(`Ledger reserve row ${i} has invalid reserve_micro_usd`);
      }
      if (reserves.has(attemptId)) {
        throw new Error(`Duplicate reserve row for attempt_id ${attemptId}`);
      }
      reserves.set(attemptId, row.reserve_micro_usd);
    } else if (event === 'result' || event === 'manual_reconcile') {
      const amount = row.actual_micro_usd;
      if (!Number.isSafeInteger(amount) || amount < 0) {
        throw new Error(`Ledger ${event} row ${i} has invalid actual_micro_usd`);
      }
      settlements.set(attemptId, { event, actualMicroUsd: amount });
    } else {
      throw new Error(`Unknown ledger event "${event}" at row ${i}`);
    }
  }

  const unresolvedAttemptIds = [];
  for (const attemptId of reserves.keys()) {
    if (!settlements.has(attemptId)) {
      unresolvedAttemptIds.push(attemptId);
    }
  }

  let committedMicroUsd = 0;
  for (const [attemptId, reserve] of reserves.entries()) {
    const settled = settlements.get(attemptId);
    committedMicroUsd += settled ? settled.actualMicroUsd : reserve;
  }
  for (const [attemptId, settled] of settlements.entries()) {
    if (!reserves.has(attemptId)) {
      committedMicroUsd += settled.actualMicroUsd;
    }
  }

  if (unresolvedAttemptIds.length > 0) {
    return {
      allowed: false,
      reason: 'unresolved_reserve',
      unresolvedAttemptIds,
      committedMicroUsd,
      projectedMicroUsd: null,
      capMicroUsd
    };
  }

  const projectedMicroUsd = committedMicroUsd + nextReserveMicroUsd;
  if (projectedMicroUsd > capMicroUsd) {
    return {
      allowed: false,
      reason: 'cap_exceeded',
      unresolvedAttemptIds: [],
      committedMicroUsd,
      projectedMicroUsd,
      capMicroUsd
    };
  }

  return {
    allowed: true,
    reason: 'ok',
    unresolvedAttemptIds: [],
    committedMicroUsd,
    projectedMicroUsd,
    capMicroUsd
  };
}
