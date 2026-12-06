/**
 * @file spatial-glass.js
 * @description Unified core Spatial Glass WebGL Scissor Engine, shared OKLCH
 * glass tokens, SSR-safe DOM/CSSOM helpers, and lifecycle utilities for every
 * <ui-*> component.
 *
 * Components register their own element-specific GLSL fragment shaders,
 * uniforms, and GSAP animations/effects onto this core engine rather than
 * duplicating WebGLRenderer setup, theme observers, and render loops.
 */

import * as THREE from 'three';
import gsap from 'gsap';

// ============================================================================
// 1. SHARED SSR, MOTION, STYLESHEET & COLOR UTILITIES
// ============================================================================

export const HTMLElementBase = globalThis.HTMLElement ?? class {};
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

// Stylesheets are parsed lazily, once per document; no top-level DOM/CSSOM access.
export const createSheet = (cssText) => ({ cssText, documents: new WeakMap() });

export const applyStyles = (root, descriptor, cssText) => {
  if (root.querySelector('style[data-spatial-glass]') || root.adoptedStyleSheets?.length) return;
  const doc = root.host.ownerDocument;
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

export const parseCssColorToRGB = (cssColor, fallback = [0.224, 0.286, 0.8]) => {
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
// 2. SHARED OPTICAL GLASS DESIGN TOKENS & GLSL PRIMITIVES
// ============================================================================

export const SPATIAL_GLASS_TOKENS = /* css */ `
  :host {
    --_ui-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);
    --_glass-blur: blur(20px) saturate(175%);

    --c-primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --c-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--c-primary) 12%, transparent));
    --c-primary-ring: var(--ui-primary-ring, color-mix(in oklch, var(--c-primary) 34%, transparent));

    --g-text: oklch(0.185 0.020 260);
    --g-muted: oklch(0.47 0.015 256);
    --g-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.78) 0%,
      oklch(0.968 0.004 250 / 0.66) 55%,
      oklch(0.946 0.006 250 / 0.72) 100%
    );
    --g-border: oklch(0.185 0.020 260 / 0.13);
    --g-divider: oklch(0.185 0.020 260 / 0.10);
    --g-recess: oklch(0.185 0.020 260 / 0.045);
    --g-shadow:
      inset 0 1.5px 1px oklch(1 0 0 / 0.96),
      inset 0 -1.5px 4px oklch(0.185 0.020 260 / 0.05),
      0 2px 6px oklch(0.185 0.020 260 / 0.07),
      0 12px 28px -8px oklch(0.185 0.020 260 / 0.16);
    --g-shadow-hover:
      inset 0 1.5px 1.5px oklch(1 0 0 / 0.98),
      0 12px 28px -10px oklch(0.185 0.020 260 / 0.16);
    --g-hover: oklch(0.185 0.020 260 / 0.06);
  }

  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --c-primary: var(--ui-primary, oklch(0.668762 0.174564 266.802));
    --g-text: oklch(0.95 0.005 260);
    --g-muted: oklch(0.65 0.012 260);
    --g-bg: linear-gradient(
      180deg,
      oklch(0.21 0.008 260 / 0.78) 0%,
      oklch(0.15 0.008 260 / 0.68) 55%,
      oklch(0.17 0.008 260 / 0.74) 100%
    );
    --g-border: oklch(1 0 0 / 0.14);
    --g-divider: oklch(1 0 0 / 0.11);
    --g-recess: oklch(1 0 0 / 0.045);
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.24),
      inset 0 -1px 0 oklch(0 0 0 / 0.42),
      0 4px 10px oklch(0 0 0 / 0.36),
      0 14px 34px -8px oklch(0 0 0 / 0.68);
    --g-shadow-hover:
      inset 0 1px 0 oklch(1 0 0 / 0.22),
      0 16px 34px -12px oklch(0 0 0 / 0.76);
    --g-hover: oklch(1 0 0 / 0.085);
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
`;

// ============================================================================
// 3. CORE SCISSOR-TESTED SPATIAL GLASS WEBGL ENGINE
// ============================================================================

const DEFAULT_ACCENT_PROPS = ['--c-tone', '--c-primary', '--accent-color', '--_primary', '--ui-primary'];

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
    this.rafId = null;
    this._syncPending = false;
    this.isDark = false;
    this.themeObserver = null;
    this._ro = null;

    this._onResize = this._onResize.bind(this);
    this._render = this._render.bind(this);

    this.schedule = () => {
      if (this.renderer && this.entries.size && !this.rafId) {
        this.rafId = requestAnimationFrame(this._render);
      }
    };

    this.scheduleSync = () => {
      if (this._syncPending || !this.renderer || !this.entries.size) return;
      this._syncPending = true;
      queueMicrotask(() => {
        this._syncPending = false;
        this._render();
      });
    };
  }

  init() {
    if (!isBrowser || this.canvas) return this.available;

    try {
      let canvas = this._customCanvas || document.getElementById(this.canvasId);
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = this.canvasId;
        canvas.dataset.uiGlassOverlay = this.layer;
        canvas.setAttribute('aria-hidden', 'true');
        Object.assign(canvas.style, {
          position: 'fixed',
          inset: '0',
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: String(this.zIndex)
        });
        document.body.appendChild(canvas);
      }

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.setClearColor(0x000000, 0);
      renderer.setScissorTest(true);

      this.canvas = canvas;
      this.renderer = renderer;
      this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.geometry = new THREE.PlaneGeometry(2, 2);
      this.available = true;

      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this.schedule());
      }

      window.addEventListener('resize', this._onResize, { passive: true });
      window.addEventListener('scroll', this.schedule, true);
      this._syncTheme();
      this.themeObserver = new MutationObserver(() => this._syncTheme());
      this.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'style']
      });
    } catch {
      this.destroy();
      this.available = false;
    }

    return this.available;
  }

  _syncTheme() {
    if (!isBrowser) return;
    const root = document.documentElement;
    const explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || root.classList.contains('dark')) {
      this.isDark = true;
    } else if (explicit === 'light') {
      this.isDark = false;
    } else {
      this.isDark =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    const darkVal = this.isDark ? 1.0 : 0.0;
    for (const entry of this.entries) {
      entry.color = '';
      const u = entry.material.uniforms;
      if (u.uIsDark) u.uIsDark.value = darkVal;
      if (u.uDark) u.uDark.value = darkVal;
    }
    this.schedule();
  }

  _onResize() {
    if (!this.available || !this.renderer || !isBrowser) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.schedule();
  }

  register(element, config = {}) {
    if (!this.init() || !this.available || !element) return null;

    const {
      host = element,
      vertexShader = SPATIAL_VERTEX_SHADER,
      fragmentShader,
      uniforms: customUniforms = {},
      defaultRadius = 11,
      minSize = 2,
      accentProps = DEFAULT_ACCENT_PROPS,
      defaultAccent,
      onBeforeRender = null
    } = config;

    if (!fragmentShader) {
      throw new Error('[spatial-glass] register() requires a component fragmentShader.');
    }

    const baseUniforms = {
      uResolution: { value: new THREE.Vector2(160, 44) },
      uRadius: { value: defaultRadius },
      uIsDark: { value: this.isDark ? 1.0 : 0.0 },
      uOpacity: { value: 1.0 },
      uAccent: { value: new THREE.Vector3(0.224, 0.286, 0.8) }
    };

    const resolvedUniforms = typeof customUniforms === 'function' ? customUniforms(this) : customUniforms;
    const mergedUniforms = { ...baseUniforms, ...resolvedUniforms };

    const scene = new THREE.Scene();
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: mergedUniforms,
      vertexShader,
      fragmentShader
    });

    scene.add(new THREE.Mesh(this.geometry, material));

    const entry = {
      el: element,
      host,
      scene,
      material,
      engine: this,
      defaultRadius,
      minSize,
      accentProps,
      defaultAccent,
      onBeforeRender,
      color: '',
      rgb: [0.224, 0.286, 0.8],
      tweenTargets: new Set()
    };

    this.entries.add(entry);
    this._ro?.observe(element);
    this.schedule();

    return entry;
  }

  unregister(entry, extraKillTargets = []) {
    if (!entry) return;
    for (const target of entry.tweenTargets) {
      gsap.killTweensOf(target);
    }
    for (const target of extraKillTargets) {
      if (target) gsap.killTweensOf(target);
    }
    this._ro?.unobserve(entry.el);
    entry.material.dispose();
    this.entries.delete(entry);

    if (this.entries.size === 0) {
      this.destroy();
    } else {
      this.schedule();
    }
  }

  animate(entry, target, vars) {
    if (!entry || !target) return null;
    entry.tweenTargets.add(target);
    return gsap.to(target, {
      ...vars,
      onUpdate: (...args) => {
        vars.onUpdate?.(...args);
        this.scheduleSync();
      }
    });
  }

  fromTo(entry, target, fromVars, toVars) {
    if (!entry || !target) return null;
    entry.tweenTargets.add(target);
    return gsap.fromTo(target, fromVars, {
      ...toVars,
      onUpdate: (...args) => {
        toVars.onUpdate?.(...args);
        this.scheduleSync();
      }
    });
  }

  invalidateAccent(entry) {
    if (!entry) return;
    entry.color = '';
    this.schedule();
  }

  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._syncPending = false;
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    if (this.themeObserver) {
      this.themeObserver.disconnect();
      this.themeObserver = null;
    }
    if (isBrowser) {
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('scroll', this.schedule, true);
    }
    if (this.geometry) {
      this.geometry.dispose();
      this.geometry = null;
    }
    if (this.renderer) {
      this.renderer.setScissorTest(false);
      this.renderer.clear();
      this.renderer.dispose();
      this.renderer = null;
    }
    if (this.ownsCanvas && this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.canvas = null;
    this.camera = null;
    this.available = false;
  }

  _resolveAccent(entry, hostStyle) {
    let accentCss = '';
    for (const prop of entry.accentProps) {
      const val = hostStyle.getPropertyValue(prop).trim();
      if (val) {
        accentCss = val;
        break;
      }
    }
    if (!accentCss) {
      accentCss =
        getComputedStyle(document.documentElement).getPropertyValue('--ui-primary').trim() ||
        entry.defaultAccent ||
        (this.isDark ? 'oklch(0.668762 0.174564 266.802)' : 'oklch(0.479254 0.201039 271.0724)');
    }
    if (entry.color !== accentCss) {
      entry.color = accentCss;
      entry.rgb = parseCssColorToRGB(accentCss);
    }
    return entry.rgb;
  }

  _render() {
    this.rafId = null;
    if (!this.available || !this.renderer || this.entries.size === 0) {
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    this.renderer.setScissorTest(false);
    this.renderer.clear();
    this.renderer.setScissorTest(true);

    if (prefersReducedMotion()) return;

    for (const entry of this.entries) {
      if (!entry.el || !entry.el.isConnected) continue;
      const style = getComputedStyle(entry.el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;

      const hostStyle = entry.host && entry.host !== entry.el ? getComputedStyle(entry.host) : style;
      if (hostStyle.display === 'none' || hostStyle.visibility === 'hidden') continue;

      const domOpacity = parseFloat(style.opacity) * parseFloat(hostStyle.opacity);
      if (domOpacity <= 0.01) continue;

      const rect = entry.el.getBoundingClientRect();
      if (
        rect.width < entry.minSize ||
        rect.height < entry.minSize ||
        rect.bottom < 0 ||
        rect.top > vh ||
        rect.right < 0 ||
        rect.left > vw
      ) {
        continue;
      }

      const [r, g, b] = this._resolveAccent(entry, hostStyle);
      const u = entry.material.uniforms;
      const radius = parseFloat(style.borderRadius) || entry.defaultRadius;
      const darkVal = this.isDark ? 1.0 : 0.0;

      if (u.uResolution) u.uResolution.value.set(rect.width, rect.height);
      if (u.uSize) u.uSize.value.set(rect.width, rect.height);
      if (u.uRadius) u.uRadius.value = radius;
      if (u.uIsDark) u.uIsDark.value = darkVal;
      if (u.uDark) u.uDark.value = darkVal;
      if (u.uOpacity) u.uOpacity.value = domOpacity;
      if (u.uAccent) u.uAccent.value.set(r, g, b);

      entry.onBeforeRender?.(entry, { rect, style, hostStyle, isDark: this.isDark });

      const x = Math.floor(rect.left);
      const y = Math.floor(vh - rect.bottom);
      const w = Math.ceil(rect.width);
      const h = Math.ceil(rect.height);

      this.renderer.setViewport(x, y, w, h);
      this.renderer.setScissor(x, y, w, h);
      this.renderer.render(entry.scene, this.camera);
    }
  }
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
