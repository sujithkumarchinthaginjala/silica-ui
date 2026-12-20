/**
 * @file url-policy.js
 * @description Centralized URL normalization and scheme allowlist policy for Silica UI.
 */

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]+/g;
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpe?g|gif|webp|avif|bmp|x-icon);base64,[A-Za-z0-9+/=\s]+$/i;
const EXPLICIT_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const DUMMY_ORIGIN = 'https://silica.invalid';

/**
 * Normalizes control characters/whitespace, parses via `URL`, and enforces a scheme allowlist.
 * Blocks `javascript:`, `vbscript:`, dangerous `data:` URIs, and malformed values.
 *
 * @param {unknown} rawUrl
 * @param {{
 *   allowedSchemes?: string[];
 *   allowRelative?: boolean;
 *   allowDataImage?: boolean;
 * }} [options]
 * @returns {string} Sanitized URL string, or `''` if rejected.
 */
export function sanitizeUrl(rawUrl, options = {}) {
  const {
    allowedSchemes = ['https:', 'http:'],
    allowRelative = true,
    allowDataImage = false,
  } = options;

  if (typeof rawUrl !== 'string' && typeof rawUrl !== 'number') return '';
  const cleaned = String(rawUrl).replace(CONTROL_CHARS_RE, '').trim();
  if (!cleaned) return '';

  if (!EXPLICIT_SCHEME_RE.test(cleaned)) {
    if (!allowRelative) return '';
    if (cleaned.startsWith('\\') || cleaned.startsWith('/\\')) return '';
    try {
      const parsed = new URL(cleaned, DUMMY_ORIGIN);
      const protocol = parsed.protocol.toLowerCase();
      if (protocol !== 'https:' && protocol !== 'http:') return '';
      // Reject protocol-relative URLs (e.g. //evil.com) if https:/http: are not allowed
      if (cleaned.startsWith('//')) {
        const allowed = new Set(allowedSchemes.map((s) => String(s).toLowerCase()));
        if (!allowed.has(protocol)) return '';
      }
      return cleaned;
    } catch {
      return '';
    }
  }

  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return '';
  }

  const protocol = parsed.protocol.toLowerCase();
  if (protocol === 'data:') {
    if (allowDataImage && SAFE_DATA_IMAGE_RE.test(cleaned)) {
      return cleaned;
    }
    return '';
  }

  const allowed = new Set(allowedSchemes.map((s) => String(s).toLowerCase()));
  if (!allowed.has(protocol)) return '';

  return parsed.href;
}
