/**
 * @file spatial-glass.js
 * @description Core Silica / Contour design system utilities, CSS tokens,
 * raised-layer translucent perimeter membrane & contour-light primitives,
 * SSR-safe DOM/CSSOM helpers, and non-breaking SpatialGlassEngine adapter.
 */

import gsap from 'gsap';
import {
  PRIMITIVES_TOKEN_BODY,
  SHADOW_TOKENS_CSS,
  LIGHT_THEME_VARS_CSS,
  DARK_THEME_VARS_CSS
} from '../tokens/tokens.js';

// ============================================================================
// 1. SHARED SSR, MOTION, STYLESHEET & COLOR UTILITIES
// ============================================================================

export const vec2 = (x = 0, y = 0) => ({
  x,
  y,
  set(nx, ny) { this.x = nx; this.y = ny; return this; }
});

export const vec4 = (x = 0, y = 0, z = 0, w = 0) => ({
  x,
  y,
  z,
  w,
  set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }
});

export const HTMLElementBase = globalThis.HTMLElement ?? class { };
export const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

export const prefersReducedMotion = () =>
  isBrowser &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;

export const getMotionSpeed = (hostEl, defaultSpeed = 0.8) => {
  if (!isBrowser) return defaultSpeed;
  const attr = hostEl ? hostEl.getAttribute('speed') : '';
  if (attr) {
    if (attr === 'slow') return 0.4;
    if (attr === 'normal') return 0.8;
    if (attr === 'fast') return 1.2;
    const parsed = parseFloat(attr);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  const hostVal = hostEl ? getComputedStyle(hostEl).getPropertyValue('--ui-motion-speed') : '';
  const rootVal = getComputedStyle(document.documentElement).getPropertyValue('--ui-motion-speed');
  const parsed = parseFloat(hostVal || rootVal);
  return !Number.isNaN(parsed) && parsed > 0 ? parsed : defaultSpeed;
};

export const upgradeProperty = (el, prop) => {
  if (Object.prototype.hasOwnProperty.call(el, prop)) {
    const value = el[prop];
    delete el[prop];
    el[prop] = value;
  }
};

const themedDocs = new WeakSet();
export const ensureThemeTokens = (doc) => {
  if (!isBrowser || !doc || themedDocs.has(doc)) return;
  if (doc.querySelector?.('style[data-spatial-glass-theme]')) {
    themedDocs.add(doc);
    return;
  }
  const style = doc.createElement('style');
  style.setAttribute('data-spatial-glass-theme', '');
  style.textContent = [
    `:root {\n${PRIMITIVES_TOKEN_BODY}\n${LIGHT_THEME_VARS_CSS}\n}`,
    `html[data-theme="light"], [data-theme="light"] {\n${LIGHT_THEME_VARS_CSS}\n}`,
    `html[data-theme="dark"], [data-theme="dark"] {\n${DARK_THEME_VARS_CSS}\n}`
  ].join('\n');
  (doc.head || doc.documentElement)?.appendChild(style);
  themedDocs.add(doc);
};

export const createSheet = (cssText) => ({ cssText, documents: new WeakMap() });

export const applyStyles = (root, descriptor, cssText) => {
  const doc = root.host.ownerDocument;
  ensureThemeTokens(doc);
  if (root.querySelector('style[data-spatial-glass]') || root.adoptedStyleSheets?.length) return;
  try {
    if (!descriptor.documents.has(doc)) {
      const sheet = new doc.defaultView.CSSStyleSheet();
      sheet.replaceSync(cssText);
      descriptor.documents.set(doc, sheet);
    }
    root.adoptedStyleSheets = [descriptor.documents.get(doc)];
  } catch {
    const style = doc.createElement('style');
    style.setAttribute('data-spatial-glass', '');
    style.textContent = cssText;
    root.prepend(style);
  }
};

export const parseCssColorToRGB = (cssColor, fallback = [0.345, 0.329, 0.706]) => {
  if (!isBrowser || !cssColor) return fallback;
  try {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return fallback;
    ctx.fillStyle = cssColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
  } catch {
    return fallback;
  }
};

// ============================================================================
// 2. SHARED SILICA DESIGN TOKENS, RAISED CONTOUR CSS & LEGACY GLSL EXPORTS
// ============================================================================

export const SPATIAL_GLASS_TOKENS = /* css */ `
  ${SHADOW_TOKENS_CSS}
  :host {
    --_ui-font: var(--font-family-sans);
    --_glass-blur: var(--glass-backdrop-filter);

    --c-primary: var(--color-action-primary);
    --c-primary-soft: var(--color-action-primary-soft);
    --c-primary-ring: var(--color-action-primary-ring);

    --g-text: var(--color-text-primary);
    --g-muted: var(--color-text-muted);
    --g-bg: var(--color-surface-glass);
    --g-border: var(--color-border-subtle);
    --g-divider: var(--color-divider);
    --g-recess: var(--color-surface-recessed);
    --g-shadow: var(--shadow-glass);
    --g-shadow-hover: var(--shadow-glass-hover);
    --g-hover: var(--color-action-hover);
  }
`;

/**
 * Raised-layer perimeter membrane + stationary 1px interrupted contour light.
 * Applied strictly to floating/temporary layers (Dropdown menus, Modals, Toasts, Snackbars).
 * Matte controls on the workspace plane stay flat without glow or shine tracking.
 */
export const RAISED_CONTOUR_CSS = /* css */ `
  .raised-layer {
    position: relative;
    isolation: isolate;
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: var(--radius-raised);
    box-shadow: var(--shadow-raised);
    overflow: visible;
    --contour-paint: conic-gradient(
      from 0deg,
      transparent 0deg 96deg,
      var(--contour-b) 126deg,
      transparent 158deg 268deg,
      var(--contour-a) 307deg,
      transparent 342deg
    );
  }

  .raised-layer::before {
    content: "";
    position: absolute;
    inset: -3px -4px -7px -3px;
    border-radius: var(--radius-raised-outer);
    padding: 3px 4px 7px 3px;
    background: var(--edge-solid);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: -1;
  }

  .raised-layer::after {
    content: "";
    position: absolute;
    inset: -2px;
    padding: 1px;
    border-radius: var(--radius-contour);
    background: var(--contour-paint);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none;
    z-index: 2;
    opacity: 0.95;
  }

  .contour-light {
    position: absolute;
    inset: -3px;
    pointer-events: none;
    border-radius: var(--radius-raised-outer);
    z-index: 1;
    filter: blur(1.2px);
    opacity: 0.32;
  }

  .contour-light::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 2px;
    background: var(--contour-paint);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
  }

  @supports ((backdrop-filter: blur(8px)) or (-webkit-backdrop-filter: blur(8px))) {
    .raised-layer::before {
      background: var(--membrane);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
  }

  @supports not ((backdrop-filter: blur(8px)) or (-webkit-backdrop-filter: blur(8px))) {
    .contour-light {
      display: none;
    }
    .raised-layer::after {
      background: none;
      border: 1px solid var(--edge-solid);
      padding: 0;
      -webkit-mask: none;
      mask: none;
    }
  }

  :host([solid-edges]) .contour-light,
  :host-context(.solid-edges) .contour-light {
    display: none;
  }

  :host([solid-edges]) .raised-layer::before,
  :host-context(.solid-edges) .raised-layer::before {
    background: var(--edge-solid);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  :host([solid-edges]) .raised-layer::after,
  :host-context(.solid-edges) .raised-layer::after {
    background: none;
    border: 1px solid var(--edge-solid);
    padding: 0;
    -webkit-mask: none;
    mask: none;
    opacity: 1;
  }

  :host([contour="off"]) .contour-light,
  :host-context(.contour-off) .contour-light {
    display: none;
  }

  :host([contour="off"]) .raised-layer::after,
  :host-context(.contour-off) .raised-layer::after {
    opacity: 0;
  }

  @media (forced-colors: active) {
    .contour-light {
      display: none;
    }
    .raised-layer::before,
    .raised-layer::after {
      background: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      -webkit-mask: none;
      mask: none;
    }
    .raised-layer {
      border: 1px solid CanvasText;
    }
  }
`;

export const SPATIAL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const SPATIAL_GLSL_SDF = /* glsl */ `
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    float cr = min(r, min(b.x, b.y));
    vec2 q = abs(p) - b + vec2(cr);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - cr;
  }

  vec4 spatialContourGlow(
    vec2 px,
    vec2 resolution,
    float radius,
    float isDark,
    float hover,
    vec3 accent
  ) {
    return vec4(0.0);
  }
`;

export const SPATIAL_CONTOUR_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  void main() {
    discard;
  }
`;

// ============================================================================
// 3. NON-BREAKING ENGINE ADAPTER (MATTE CSS ARCHITECTURE — NO SHINE OVERLAYS)
// ============================================================================

export class SpatialGlassEngine {
  constructor({ id = 'ui-spatial-glass-surface', layer = 'surface', zIndex = '60', canvas = null, ownsCanvas = !canvas } = {}) {
    this.canvasId = id;
    this.layer = layer;
    this.zIndex = zIndex;
    this._customCanvas = canvas;
    this.ownsCanvas = ownsCanvas;
    this.canvas = null;
    this.renderer = null;
    this.camera = null;
    this.geometry = null;
    this.entries = new Set();
    this.available = false;
    this.isDark = false;
    this.themeObserver = null;

    this.schedule = () => {};
    this.scheduleSync = () => {};
  }

  init() {
    if (!isBrowser) return false;
    ensureThemeTokens(document);
    this._syncTheme();
    if (!this.themeObserver) {
      this.themeObserver = new MutationObserver(() => this._syncTheme());
      this.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
      if (document.body) {
        this.themeObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ['data-theme']
        });
      }
    }
    this.available = false;
    return false;
  }

  _syncTheme() {
    if (!isBrowser) return;
    this.isDark =
      document.documentElement.getAttribute('data-theme') === 'dark' ||
      document.body?.getAttribute('data-theme') === 'dark';
  }

  register() {
    this.init();
    return null;
  }

  unregister(entry, extraKillTargets = []) {
    if (entry) {
      for (const target of extraKillTargets) {
        if (target) gsap.killTweensOf(target);
      }
      this.entries.delete(entry);
    }
  }

  animate(entry, target, vars) {
    if (!target) return null;
    return gsap.to(target, vars);
  }

  fromTo(entry, target, fromVars, toVars) {
    if (!target) return null;
    return gsap.fromTo(target, fromVars, toVars);
  }

  invalidateAccent() {}

  destroy() {
    if (this.themeObserver) {
      this.themeObserver.disconnect();
      this.themeObserver = null;
    }
    this.entries.clear();
    this.available = false;
  }

  _render() {}
}

const LAYERS = {
  surface: { id: 'ui-spatial-glass-surface', layer: 'surface', zIndex: '60' },
  overlay: { id: 'ui-spatial-glass-overlay', layer: 'overlay', zIndex: '1200' }
};

const engines = new Map();

export function getSpatialGlassEngine(layer = 'surface') {
  if (!isBrowser) return null;
  const key = LAYERS[layer] ? layer : 'surface';
  if (!engines.has(key)) {
    engines.set(key, new SpatialGlassEngine(LAYERS[key]));
  }
  return engines.get(key);
}
