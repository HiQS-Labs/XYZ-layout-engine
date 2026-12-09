// Pure Web-Standard ESM redaction utilities (zero node:* dependencies)
import { sha256Sync } from './json.mjs';

export const SOLAR_URL_QUERY = /(https?:\/\/[^\s"'?#]+)[?#][^\s"']*/g;

export function redactSolar(value) {
  if (typeof value === 'string') {
    return value.replace(SOLAR_URL_QUERY, '$1');
  }
  if (Array.isArray(value)) {
    return value.map(redactSolar);
  }
  if (value && typeof value === 'object') {
    const res = {};
    for (const [k, v] of Object.entries(value)) {
      res[k] = redactSolar(v);
    }
    return res;
  }
  return value;
}

export function receiptTextSolar(stdout, sha256Fn = sha256Sync) {
  try {
    const parsed = JSON.parse(stdout);
    return JSON.stringify(redactSolar(parsed));
  } catch {
    const rawBytes = new TextEncoder().encode(stdout);
    const hash = sha256Fn(rawBytes);
    return JSON.stringify({
      status: 'unparseable',
      note: 'caller stdout was not JSON; withheld to avoid persisting credentials',
      bytes: rawBytes.length,
      sha256: hash
    });
  }
}

export const URL_QUERY_RE = /(https?:\/\/[^\s"'?#<>]*)\?(?!<query-stripped>)[^\s"'<>]*/g;
export const AUTH_RE = /(authorization["']?\s*[:=]\s*["']?)[^\r\n"']+/gi;
export const BEARER_RE = /\bbearer\s+[A-Za-z0-9._~+/=-]+/gi;
export const JWT_RE = /[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;
export const GEMINI_KEY_RE = /(?<![0-9A-Za-z_-])AIza[0-9A-Za-z_-]{30,}(?![0-9A-Za-z_-])/g;
export const SECRET_KV_RE = /\b((?:access_|refresh_|id_)?token|secret|api[_-]?key|key|password|passwd|sig|signature)(["']?\s*[:=]\s*["']?)([^\s"'&,;}]{6,})/gi;
export const EMAIL_SRC = '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+';

export function containsEmail(text) {
  if (typeof text !== 'string') return false;
  return new RegExp(EMAIL_SRC, 'i').test(text);
}

export function redactLiteralSecret(text, secret) {
  if (typeof text !== 'string' || typeof secret !== 'string' || secret.length < 4) {
    return text;
  }
  return text.split(secret).join('***');
}

export function redactSecrets(text, { literalSecrets = [] } = {}) {
  if (typeof text !== 'string') return text;
  let out = text;
  if (Array.isArray(literalSecrets) && literalSecrets.length > 0) {
    const sorted = [...literalSecrets]
      .filter(s => typeof s === 'string' && s.length > 0)
      .sort((a, b) => b.length - a.length);
    for (const secret of sorted) {
      out = redactLiteralSecret(out, secret);
    }
  }
  out = out.replace(URL_QUERY_RE, '$1?<query-stripped>');
  out = out.replace(AUTH_RE, '$1***');
  out = out.replace(BEARER_RE, 'Bearer ***');
  out = out.replace(JWT_RE, '***');
  out = out.replace(GEMINI_KEY_RE, '***');
  out = out.replace(SECRET_KV_RE, '$1$2***');
  return out;
}

export function redactHiggsfield(text) {
  if (typeof text !== 'string') return text;
  return redactSecrets(text).replace(new RegExp(EMAIL_SRC, 'gi'), '<redacted>');
}

export function scrubObj(obj, options = {}) {
  if (typeof obj === 'string') {
    return redactSecrets(obj, options);
  }
  if (Array.isArray(obj)) {
    return obj.map(item => scrubObj(item, options));
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[scrubObj(k, options)] = scrubObj(v, options);
    }
    return out;
  }
  return obj;
}

export function stripInlineData(value, { sha256Fn = null, forceImage = false } = {}) {
  if (Array.isArray(value)) {
    return value.map(item => stripInlineData(item, { sha256Fn }));
  }
  if (value && typeof value === 'object') {
    const looksLikeImage =
      forceImage ||
      value.type === 'image' ||
      (typeof value.mime_type === 'string' && value.mime_type.startsWith('image/')) ||
      (typeof value.mimeType === 'string' && value.mimeType.startsWith('image/'));
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (looksLikeImage && k === 'data' && typeof v === 'string' && v.length > 0) {
        const stub = {
          redacted: 'inline_image_base64',
          base64Length: v.length
        };
        if (typeof sha256Fn === 'function') {
          stub.base64Sha256 = sha256Fn(new TextEncoder().encode(v));
        }
        out[k] = stub;
      } else {
        out[k] = stripInlineData(v, { sha256Fn, forceImage: k === 'output_image' });
      }
    }
    return out;
  }
  return value;
}

export function urlNoQuery(url) {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
  } catch {
    return url.replace(/[?#].*$/, '');
  }
}

export function excerpt(text, n = 300) {
  return redactHiggsfield((text || '').trim()).slice(0, n);
}
