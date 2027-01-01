/**
 * @file icons.js
 * @description Unified Silica UI SVG glyph catalog & extensible icon registry.
 * Normalized on a 16x16 viewBox, currentColor stroke, 1.6 stroke-width, round caps/joins
 * matching the Silica Design System optical rules and Lucide compatibility.
 */

const CORE_GLYPHS = Object.freeze({
  'arrow-down': '<path d="M8 3v10M4 9l4 4 4-4"/>',
  'arrow-left': '<path d="M13 8H3M7 4L3 8l4 4"/>',
  'arrow-right': '<path d="M3 8h10M9 4l4 4-4 4"/>',
  'arrow-up': '<path d="M8 13V3M4 7l4-4 4 4"/>',
  'bot': '<rect x="3" y="4.5" width="10" height="8.5" rx="2"/><path d="M8 2v2.5M6 8.5h.1M10 8.5h.1M6 10.8h4"/>',
  'calendar': '<rect x="2.4" y="3.4" width="11.2" height="10.2" rx="1.6"/><path d="M2.4 6.6h11.2M5.4 2.2v2M10.6 2.2v2"/>',
  'check': '<path d="m3 8 3 3 7-7"/>',
  'chevron-down': '<path d="M4 6.25L8 10.25L12 6.25"/>',
  'chevron-left': '<path d="M10 3.5L5.5 8L10 12.5"/>',
  'chevron-right': '<path d="M6 3.5L10.5 8L6 12.5"/>',
  'chevron-up': '<path d="M4 9.75L8 5.75L12 9.75"/>',
  'clock': '<circle cx="8" cy="8" r="5.6"/><path d="M8 5v3.2l2.1 1.4"/>',
  'close': '<path d="M4 4l8 8M12 4l-8 8"/>',
  'copy': '<rect x="5" y="5" width="8" height="9" rx="1.2"/><path d="M10 5V2.5H2.5V11H5"/>',
  'danger': '<circle cx="8" cy="8" r="5.8"/><path d="M8 4.8v3.7M8 10.9v.3"/>',
  'download': '<path d="M8 3v7M5 7.2L8 10.2l3-3M2.8 10.8v2a1 1 0 0 0 1 1h8.4a1 1 0 0 0 1-1v-2"/>',
  'edit': '<path d="m3 10.5 7-7 2.5 2.5-7 7H3z"/>',
  'ellipsis': '<circle cx="3.5" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1" fill="currentColor" stroke="none"/>',
  'error': '<circle cx="8" cy="8" r="5.8"/><path d="M8 4.8v3.7M8 10.9v.3"/>',
  'eye': '<path d="M1.8 8C3.6 4.8 5.7 3.5 8 3.5S12.4 4.8 14.2 8C12.4 11.2 10.3 12.5 8 12.5S3.6 11.2 1.8 8Z"/><circle cx="8" cy="8" r="2"/>',
  'eye-off': '<path d="M2.2 2.2L13.8 13.8M6.6 6.6a2 2 0 0 0 2.8 2.8M4.5 4.6C3.3 5.5 2.4 6.7 1.8 8 3.6 11.2 5.7 12.5 8 12.5c1.3 0 2.5-.4 3.6-1.1M10.2 3.9A5.4 5.4 0 0 0 8 3.5c-.8 0-1.6.1-2.3.4M14.2 8c-.6-1.1-1.4-2-2.3-2.7"/>',
  'file-text': '<path d="M4.2 2.2h4.8l3.5 3.5v8.1a1 1 0 0 1-1 1H4.2a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z"/><path d="M8.8 2.2v3.6h3.7M5.6 8.6h4.8M5.6 11.2h3.2"/>',
  'folder': '<path d="M2 5.2h12v7.6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5.2zM2 5.2V3.4h4.2l1.6 1.8"/>',
  'globe': '<circle cx="8" cy="8" r="5.6"/><path d="M2.6 8h10.8M8 2.4c1.6 1.6 2.4 3.5 2.4 5.6S9.6 12 8 13.6C6.4 12 5.6 10.1 5.6 8S6.4 4 8 2.4Z"/>',
  'grid': '<rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1.1" fill="currentColor" stroke="none"/><rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1.1" fill="currentColor" stroke="none"/><rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1.1" fill="currentColor" stroke="none"/><rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1.1" fill="currentColor" stroke="none"/>',
  'info': '<circle cx="8" cy="8" r="5.8"/><path d="M8 7.5v3.5M8 5.1v.2"/>',
  'lock': '<rect x="3" y="7" width="10" height="6.8" rx="1.6"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>',
  'mail': '<rect x="2" y="3.5" width="12" height="9" rx="1.6"/><path d="M2.6 4.8L8 8.8l5.4-4"/>',
  'menu': '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>',
  'message-circle': '<path d="M13.6 7.7a5.4 5.4 0 0 1-5.5 5.4c-.9 0-1.8-.2-2.6-.6L2.4 13.6l1.1-3A5.4 5.4 0 1 1 13.6 7.7Z"/>',
  'mic': '<rect x="5.8" y="2.2" width="4.4" height="7.6" rx="2.2"/><path d="M3.4 7.6a4.6 4.6 0 0 0 9.2 0M8 12.2v2M5.6 14.2h4.8"/>',
  'minus': '<path d="M3 8h10"/>',
  'monitor': '<rect x="1.8" y="2.4" width="12.4" height="8.6" rx="1.4"/><path d="M5.5 13.6h5M8 11v2.6"/>',
  'moon': '<path d="M13.2 10.4A5.5 5.5 0 0 1 5.6 2.8a5.5 5.5 0 1 0 7.6 7.6Z"/>',
  'more': '<circle cx="3.8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12.2" cy="8" r="1" fill="currentColor" stroke="none"/>',
  'paperclip': '<path d="M12.5 7.2 7.2 12.5a3 3 0 0 1-4.2-4.2l5.8-5.8a2 2 0 0 1 2.8 2.8L5.8 11a1 1 0 0 1-1.4-1.4l5.2-5.2"/>',
  'phone': '<path d="M4.2 2.8h2l1 2.8-1.4 1.1c.7 1.6 1.9 2.8 3.5 3.5l1.1-1.4 2.8 1v2a1.3 1.3 0 0 1-1.3 1.3C7.2 12.8 3.2 8.8 2.9 4.1A1.3 1.3 0 0 1 4.2 2.8Z"/>',
  'plus': '<path d="M8 3v10M3 8h10"/>',
  'refresh': '<path d="M13 4.2v3h-3"/><path d="M12.4 7.2A4.8 4.8 0 1 0 12.2 10"/>',
  'search': '<circle cx="7.2" cy="7.2" r="4.4"/><path d="M10.5 10.5L13.8 13.8"/>',
  'send': '<path d="M13.6 2.4 7.2 8.8M13.6 2.4 9.5 13.6 7.2 8.8 2.4 6.5 13.6 2.4Z"/>',
  'settings': '<circle cx="8" cy="8" r="2.2"/><path d="M8 2.2v1.3M8 12.5v1.3M3.9 3.9l.9.9M11.2 11.2l.9.9M2.2 8h1.3M12.5 8h1.3M3.9 12.1l.9-.9M11.2 4.8l.9-.9"/>',
  'shield': '<path d="M8 2 13 4.2v3.6c0 3.1-2.1 5.4-5 6.2-2.9-.8-5-3.1-5-6.2V4.2L8 2Z"/>',
  'sliders': '<path d="M3 4.5h3.2M8.8 4.5H13M3 8h6.2M11.8 8H13M3 11.5h2M7.6 11.5H13"/><circle cx="7.5" cy="4.5" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="6.3" cy="11.5" r="1.3"/>',
  'smile': '<circle cx="8" cy="8" r="5.6"/><path d="M5.7 9.6c.6.9 1.4 1.3 2.3 1.3s1.7-.4 2.3-1.3"/><circle cx="6.1" cy="6.6" r=".6" fill="currentColor" stroke="none"/><circle cx="9.9" cy="6.6" r=".6" fill="currentColor" stroke="none"/>',
  'spark': '<path d="M8 2v2.4M8 11.6V14M2 8h2.4M11.6 8H14M3.8 3.8l1.7 1.7M10.5 10.5l1.7 1.7M12.2 3.8l-1.7 1.7M5.5 10.5l-1.7 1.7"/>',
  'stop': '<rect x="4" y="4" width="8" height="8" rx="1.4"/>',
  'success': '<circle cx="8" cy="8" r="5.8"/><path d="m5.5 8.1 1.7 1.7 3.4-3.6"/>',
  'sun': '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/>',
  'terminal': '<rect x="2" y="3" width="12" height="10" rx="1.6"/><path d="m4.8 6.4 2.2 1.8-2.2 1.8M8.4 10h2.8"/>',
  'thumbs-down': '<path d="M6.2 10.2V13a1.4 1.4 0 0 0 1.4 1.4l1.6-4.2h2.8a1.4 1.4 0 0 0 1.4-1.6l-.6-4.2A1.4 1.4 0 0 0 11.4 3.2H5.2a1.4 1.4 0 0 0-1.4 1.4v4.2a1.4 1.4 0 0 0 1.4 1.4h1Z"/>',
  'thumbs-up': '<path d="M6.2 5.8V3A1.4 1.4 0 0 1 7.6 1.6l1.6 4.2h2.8a1.4 1.4 0 0 1 1.4 1.6l-.6 4.2a1.4 1.4 0 0 1-1.4 1.2H5.2a1.4 1.4 0 0 1-1.4-1.4V7.2a1.4 1.4 0 0 1 1.4-1.4h1Z"/>',
  'trash': '<path d="M3 4h10M6 4V2.2h4V4M4.5 4l.8 9.5h5.4L11.5 4M6.8 6.8v4M9.2 6.8v4"/>',
  'upload': '<path d="M8 10V3M5 5.8L8 2.8l3 3M2.8 10.8v2a1 1 0 0 0 1 1h8.4a1 1 0 0 0 1-1v-2"/>',
  'user': '<circle cx="8" cy="5.4" r="2.5"/><path d="M3.2 13.4a4.8 4.8 0 0 1 9.6 0"/>',
  'valid': '<path d="M8 1.6L14.4 8L8 14.4L1.6 8L8 1.6Z"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/>',
  'wand': '<path d="M3 13 10.5 5.5M9.5 3.5l3 3M8 2.2v1.4M12.4 6.6h1.4M5 4l.8.8M11.2 10.2l.8.8"/>',
  'warning': '<path d="M8 2.5L13.8 13H2.2L8 2.5Z"/><path d="M8 6.5v3M8 11v.2"/>',
  'x': '<path d="M4 4l8 8M12 4l-8 8"/>'
});

const customRegistry = new Map();
let customResolver = null;
const registryListeners = new Set();

const ALLOWED_SVG_TAGS = new Set([
  'g',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'defs',
  'clippath',
  'mask',
  'lineargradient',
  'radialgradient',
  'stop',
  'title',
  'desc',
]);

const ALLOWED_SVG_ATTRS = new Set([
  'id',
  'class',
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'points',
  'fill',
  'fill-opacity',
  'fill-rule',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-miterlimit',
  'stroke-opacity',
  'opacity',
  'transform',
  'clip-path',
  'mask',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'spreadmethod',
  'patternunits',
  'vector-effect',
  'preserveaspectratio',
]);

const SAFE_VIEWBOX_RE = /^-?\d+(?:\.\d+)?(?:[\s,]+-?\d+(?:\.\d+)?){3}$/;
const LOCAL_ID_REF_RE = /^#[a-zA-Z_][a-zA-Z0-9_-]*$/;
const SAFE_FUNC_IRI_RE = /^url\(\s*#[a-zA-Z_][a-zA-Z0-9_-]*\s*\)$/i;
const UNSAFE_URI_RE = /(?:javascript|vbscript|data)\s*:/i;

let _inertDoc = null;
function getInertDocument() {
  if (typeof document === 'undefined') return null;
  if (!_inertDoc && document.implementation?.createHTMLDocument) {
    _inertDoc = document.implementation.createHTMLDocument('silica-svg-sanitizer');
  }
  return _inertDoc || document;
}

function sanitizeViewBox(rawViewBox, fallback = '0 0 16 16') {
  const vb = String(rawViewBox || '').trim();
  return SAFE_VIEWBOX_RE.test(vb) ? vb : fallback;
}

function sanitizeSvgTree(parent) {
  for (const node of [...parent.childNodes]) {
    if (node.nodeType === 8) {
      node.remove();
      continue;
    }
    if (node.nodeType === 3) {
      const parentTag = parent.tagName ? parent.tagName.toLowerCase() : '';
      if (parentTag !== 'title' && parentTag !== 'desc' && node.textContent.trim()) {
        node.remove();
      }
      continue;
    }
    if (node.nodeType !== 1) {
      node.remove();
      continue;
    }

    const tag = node.tagName.toLowerCase();
    if (!ALLOWED_SVG_TAGS.has(tag)) {
      node.remove();
      continue;
    }

    for (const attr of [...node.attributes]) {
      const rawName = attr.name.toLowerCase();
      const localName = rawName.includes(':') ? rawName.split(':').pop() : rawName;
      const val = String(attr.value || '').trim();

      if (rawName.startsWith('on') || rawName === 'style') {
        node.removeAttribute(attr.name);
        continue;
      }

      if (localName === 'href' || localName === 'src' || localName === 'action' || localName === 'formaction') {
        if ((tag === 'lineargradient' || tag === 'radialgradient') && LOCAL_ID_REF_RE.test(val)) {
          continue;
        }
        node.removeAttribute(attr.name);
        continue;
      }

      if (!ALLOWED_SVG_ATTRS.has(rawName)) {
        node.removeAttribute(attr.name);
        continue;
      }

      const normalizedVal = val.replace(/[\u0000-\u001F\u007F]+/g, '');
      if (UNSAFE_URI_RE.test(normalizedVal)) {
        node.removeAttribute(attr.name);
        continue;
      }

      if (/\burl\s*\(/i.test(normalizedVal) && !SAFE_FUNC_IRI_RE.test(normalizedVal)) {
        node.removeAttribute(attr.name);
      }
    }

    sanitizeSvgTree(node);
  }
}

function sanitizeSvgFallbackNoDom(svg) {
  const decoded = String(svg || '')
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&colon;/gi, ':');
  return decoded
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<a\b[\s\S]*?>[\s\S]*?<\/a>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(?:xlink:)?href\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:javascript|vbscript|data)\s*:/gi, '');
}

function sanitizeSvgFragment(svg) {
  const raw = String(svg || '').trim();
  if (!raw) return '';
  const doc = getInertDocument();
  if (!doc) return sanitizeSvgFallbackNoDom(raw);

  const tpl = doc.createElement('template');
  tpl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${raw}</svg>`;
  const wrapper = tpl.content.firstElementChild;
  if (!wrapper) return '';
  sanitizeSvgTree(wrapper);
  return wrapper.innerHTML.trim();
}

function normalizeEntry(entry) {
  if (!entry) return null;
  if (typeof entry === 'string') {
    const trimmed = entry.trim();
    if (!trimmed) return null;
    if (/^<svg[\s>]/i.test(trimmed)) {
      const doc = getInertDocument();
      if (doc) {
        const tpl = doc.createElement('template');
        tpl.innerHTML = trimmed;
        const svgEl = tpl.content.firstElementChild;
        if (!svgEl || svgEl.tagName.toLowerCase() !== 'svg') return null;
        const viewBox = sanitizeViewBox(svgEl.getAttribute('viewBox'), '0 0 24 24');
        sanitizeSvgTree(svgEl);
        const body = svgEl.innerHTML.trim();
        return body ? { viewBox, body } : null;
      }
      const vbMatch = trimmed.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
      const innerMatch = trimmed.match(/^<svg\b[^>]*>([\s\S]*)<\/svg>$/i);
      const body = sanitizeSvgFragment(innerMatch ? innerMatch[1] : trimmed);
      return body ? { viewBox: sanitizeViewBox(vbMatch?.[1], '0 0 24 24'), body } : null;
    }
    const clean = sanitizeSvgFragment(trimmed);
    return clean ? { viewBox: '0 0 16 16', body: clean } : null;
  }
  if (typeof entry === 'object' && typeof entry.body === 'string') {
    const cleanBody = sanitizeSvgFragment(entry.body);
    if (!cleanBody) return null;
    return {
      viewBox: sanitizeViewBox(entry.viewBox, '0 0 16 16'),
      body: cleanBody
    };
  }
  return null;
}

function notifyIconListeners() {
  for (const fn of registryListeners) {
    try { fn(); } catch { /* ignore listener errors */ }
  }
}

/**
 * Registers custom SVG icons into the Silica icon registry.
 *
 * Trust boundary: intended for application-owned static SVG glyph definitions
 * (such as Lucide/Tabler icon sets). As defense-in-depth, all inputs still pass
 * through a strict DOM-based SVG allowlist sanitizer that strips scripts,
 * `<foreignObject>`, `<a>`, event handlers, external references, and unsafe URLs.
 */
export function registerIcons(iconsMap) {
  if (!iconsMap || typeof iconsMap !== 'object') return;
  for (const [name, def] of Object.entries(iconsMap)) {
    const key = String(name || '').trim();
    if (!key) continue;
    const normalized = normalizeEntry(def);
    if (normalized) customRegistry.set(key, normalized);
  }
  notifyIconListeners();
}

/**
 * Registers a dynamic fallback icon resolver (e.g. bridging Lucide/Tabler icon maps).
 * Called when an icon name is not found in `registerIcons()` or core Silica glyphs.
 */
export function setIconResolver(resolverFn) {
  customResolver = typeof resolverFn === 'function' ? resolverFn : null;
  notifyIconListeners();
}

export function subscribeIconRegistry(fn) {
  if (typeof fn !== 'function') return () => {};
  registryListeners.add(fn);
  return () => registryListeners.delete(fn);
}

export function getIconDefinition(name) {
  const key = String(name || '').trim();
  if (!key) return null;
  if (customRegistry.has(key)) return customRegistry.get(key);
  if (Object.prototype.hasOwnProperty.call(CORE_GLYPHS, key)) {
    return { viewBox: '0 0 16 16', body: CORE_GLYPHS[key] };
  }
  if (customResolver) {
    try {
      const resolved = normalizeEntry(customResolver(key));
      if (resolved) return resolved;
    } catch { /* ignore resolver error */ }
  }
  return null;
}

export function listRegisteredIcons() {
  const names = new Set(Object.keys(CORE_GLYPHS));
  for (const key of customRegistry.keys()) names.add(key);
  return [...names].sort();
}

function escapeAttr(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Renders a normalized Silica SVG string for internal Shadow DOM components or SSR.
 */
export function renderIconSvg(name, options = {}) {
  const def = getIconDefinition(name);
  if (!def) return '';
  const {
    className = '',
    part = '',
    size = '',
    strokeWidth = 1.6,
    ariaHidden = true,
    style = ''
  } = options;

  const scaleFactor = def.viewBox === '0 0 24 24' ? 1.5 : 1;
  const sw = Number.isFinite(Number(strokeWidth)) ? Number(strokeWidth) * scaleFactor : 1.6 * scaleFactor;
  const attrs = [
    className ? `class="${escapeAttr(className)}"` : '',
    part ? `part="${escapeAttr(part)}"` : '',
    size ? `width="${escapeAttr(size)}" height="${escapeAttr(size)}"` : '',
    style ? `style="${escapeAttr(style)}"` : '',
    `viewBox="${escapeAttr(def.viewBox)}"`,
    'fill="none"',
    `stroke="currentColor"`,
    `stroke-width="${Number(sw.toFixed(2))}"`,
    'stroke-linecap="round"',
    'stroke-linejoin="round"',
    ariaHidden ? 'aria-hidden="true"' : ''
  ].filter(Boolean).join(' ');

  return `<svg ${attrs}>${def.body}</svg>`;
}
