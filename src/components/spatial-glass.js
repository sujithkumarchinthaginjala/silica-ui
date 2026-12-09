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
    color-scheme: dark;
    --_ui-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);
    --_glass-blur: blur(20px) saturate(175%);

    --c-primary: var(--ui-primary, oklch(1 0 0));
    --c-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--c-primary) 12%, transparent));
    --c-primary-ring: var(--ui-primary-ring, color-mix(in oklch, var(--c-primary) 34%, transparent));

    --g-text: oklch(0.95 0.005 260);
    --g-muted: oklch(0.65 0.012 260);
    --g-bg: linear-gradient(
      145deg,
      oklch(0.22 0.010 265 / 0.80) 0%,
      oklch(0.14 0.008 265 / 0.72) 55%,
      oklch(0.18 0.012 268 / 0.78) 100%
    );
    --g-border: oklch(1 0 0 / 0.14);
    --g-divider: oklch(1 0 0 / 0.11);
    --g-recess: oklch(1 0 0 / 0.045);
    --g-shadow:
      inset 1.25px 1.25px 1px oklch(0.98 0.01 265 / 0.36),
      inset -1.5px -1.5px 14px rgba(122, 110, 255, 0.30),
      inset 0 -1px 0 oklch(0 0 0 / 0.42),
      0 4px 10px oklch(0 0 0 / 0.36),
      0 14px 34px -8px oklch(0 0 0 / 0.68);
    --g-shadow-hover:
      inset 1.5px 1.5px 1.5px oklch(1 0 0 / 0.48),
      inset 0 2px 10px rgba(255, 255, 255, 0.06),
      inset -2px -2px 18px rgba(132, 118, 255, 0.42),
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

  // Diagonal Dark-Theme Glass Contour Glow:
  // Crisp white specular rim + soft misty inner halo on Top-Left,
  // Chromatic iris-violet/periwinkle glow + bright rim on Bottom-Right.
  vec4 spatialContourGlow(
    vec2 px,
    vec2 resolution,
    float radius,
    float isDark,
    float hover,
    vec3 accent
  ) {
    vec2 halfSize = resolution * 0.5;
    vec2 centered = px - halfSize;
    float d = sdRoundedBox(centered, halfSize, radius);
    float mask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (mask <= 0.001) return vec4(0.0);

    float minDim = max(min(resolution.x, resolution.y), 1.0);
    float sharpRim = smoothstep(-2.0 - hover * 0.55, -0.16, d);
    float haloWidth = clamp(minDim * (0.28 + hover * 0.12), 7.0, 36.0);
    float innerNorm = clamp(1.0 + d / haloWidth, 0.0, 1.0);
    float innerHalo = pow(innerNorm, mix(2.8, 2.35, hover)) * (1.0 - smoothstep(-0.4, 0.75, d));

    // Top-left and bottom-right corner arc weighting (GL Y-up: TL=(0,H), BR=(W,0))
    float cornerSpan = clamp(minDim * (0.78 + hover * 0.14), 20.0, 170.0);
    vec2 tlPos = vec2(px.x, resolution.y - px.y) / cornerSpan;
    vec2 brPos = vec2(resolution.x - px.x, px.y) / cornerSpan;
    float tlArc = exp(-dot(tlPos, tlPos) * mix(1.55, 1.32, hover));
    float brArc = exp(-dot(brPos, brPos) * mix(1.45, 1.25, hover));

    vec2 edgeDir = normalize(centered / max(halfSize, vec2(1.0)) + vec2(1e-5));
    float tlAlign = pow(clamp(dot(edgeDir, normalize(vec2(-1.0, 1.0))), 0.0, 1.0), 1.5);
    float brAlign = pow(clamp(dot(edgeDir, normalize(vec2(1.0, -1.0))), 0.0, 1.0), 1.5);

    float tlWeight = clamp(max(tlArc, tlAlign * mix(0.34, 0.44, hover)), 0.0, 1.0);
    float brWeight = clamp(max(brArc, brAlign * mix(0.36, 0.46, hover)), 0.0, 1.0);

    // Fixed Optical Contour Palette matching Obsidian Slab reference:
    // TL: crisp icy white rim + silvery-white inner mist
    vec3 tlRimCol = vec3(1.0, 1.0, 1.0);
    vec3 tlMistCol = vec3(0.88, 0.93, 1.0);

    // BR: bright lavender-white core + chromatic periwinkle/iris-violet bloom
    vec3 irisCore = vec3(0.56, 0.50, 1.0);
    vec3 irisOuter = vec3(0.42, 0.40, 0.98);
    vec3 brRimCol = mix(vec3(0.96, 0.94, 1.0), irisCore, 0.40);
    vec3 brMistCol = mix(irisCore, irisOuter, 0.45);

    float rimGain = 1.0 + hover * 0.32;
    float mistGain = 1.0 + hover * 0.62;
    float totalDiagonal = max(tlWeight + brWeight, 0.001);
    float brMix = brWeight / totalDiagonal;

    vec3 rimCol = mix(tlRimCol, brRimCol, brMix);
    vec3 mistCol = mix(tlMistCol, brMistCol, brMix);

    float rimAlpha = sharpRim * (0.04 + tlWeight * 0.84 + brWeight * 0.80 + hover * 0.06) * rimGain;
    float mistAlpha = innerHalo * (tlWeight * 0.25 + brWeight * 0.36) * mistGain;

    // Subtle interior glass illumination wash when hovered
    float surfaceIllum = hover * 0.065 * (0.28 + 0.72 * max(tlWeight, brWeight * 0.90)) * (1.0 - smoothstep(-0.4, 0.75, d));
    vec3 surfaceCol = mix(vec3(0.94, 0.97, 1.0), irisCore, brMix * 0.42);

    float sumAlpha = rimAlpha + mistAlpha + surfaceIllum;
    float totalAlpha = clamp(sumAlpha, 0.0, mix(0.90, 0.94, hover)) * mask;
    vec3 outCol = (
      rimCol * rimAlpha +
      mistCol * mistAlpha +
      surfaceCol * surfaceIllum
    ) / max(sumAlpha, 0.001);
    return vec4(outCol, totalAlpha);
  }
`;

export const SPATIAL_CONTOUR_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uHover;
  uniform float uOpacity;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}

  void main() {
    if (uOpacity <= 0.005) discard;
    vec4 contour = spatialContourGlow(
      vUv * uResolution,
      uResolution,
      uRadius,
      1.0,
      uHover,
      uAccent
    );
    if (contour.a <= 0.002) discard;
    gl_FragColor = vec4(contour.rgb, contour.a * uOpacity);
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
    this._contourScene = null;
    this._contourMaterial = null;
    this._contourUniforms = null;
    this.entries = new Set();
    this.available = false;
    this.rafId = null;
    this._syncPending = false;
    this.isDark = true;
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
      renderer.autoClear = false;

      this.canvas = canvas;
      this.renderer = renderer;
      this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.geometry = new THREE.PlaneGeometry(2, 2);
      this._contourUniforms = {
        uResolution: { value: new THREE.Vector2(160, 44) },
        uRadius: { value: 11 },
        uIsDark: { value: this.isDark ? 1.0 : 0.0 },
        uHover: { value: 0.0 },
        uOpacity: { value: 1.0 },
        uAccent: { value: new THREE.Vector3(1.0, 1.0, 1.0) }
      };
      this._contourMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: this._contourUniforms,
        vertexShader: SPATIAL_VERTEX_SHADER,
        fragmentShader: SPATIAL_CONTOUR_FRAGMENT_SHADER
      });
      this._contourScene = new THREE.Scene();
      this._contourScene.add(new THREE.Mesh(this.geometry, this._contourMaterial));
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
    this.isDark = true;
    const darkVal = 1.0;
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
      contourGlow = true,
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
      uAccent: { value: new THREE.Vector3(1.0, 1.0, 1.0) }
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
      contourGlow,
      onBeforeRender,
      color: '',
      rgb: [1.0, 1.0, 1.0],
      hoverFallback: mergedUniforms.uHover ? null : { value: 0.0 },
      tweenTargets: new Set(),
      cleanupHover: null
    };

    if (entry.hoverFallback) {
      const targetEl = element;
      const isElDisabled = () =>
        targetEl.hasAttribute('disabled') ||
        targetEl.getAttribute('aria-disabled') === 'true' ||
        host?.hasAttribute('disabled');
      const onEnter = () => {
        if (isElDisabled() || prefersReducedMotion()) return;
        this.animate(entry, entry.hoverFallback, { value: 1.0, duration: 0.28, ease: 'power2.out' });
      };
      const onLeave = () => {
        if (prefersReducedMotion()) return;
        this.animate(entry, entry.hoverFallback, { value: 0.0, duration: 0.34, ease: 'power2.out' });
      };
      targetEl.addEventListener('pointerenter', onEnter);
      targetEl.addEventListener('pointerleave', onLeave);
      entry.cleanupHover = () => {
        targetEl.removeEventListener('pointerenter', onEnter);
        targetEl.removeEventListener('pointerleave', onLeave);
      };
    }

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
    entry.cleanupHover?.();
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
    if (this._contourMaterial) {
      this._contourMaterial.dispose();
      this._contourMaterial = null;
      this._contourScene = null;
      this._contourUniforms = null;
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
        'oklch(1 0 0)';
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

      if (entry.contourGlow && this._contourScene && this._contourUniforms && Math.min(rect.width, rect.height) >= 14) {
        const cu = this._contourUniforms;
        cu.uResolution.value.set(rect.width, rect.height);
        cu.uRadius.value = radius;
        cu.uIsDark.value = 1.0;
        cu.uHover.value = u.uHover ? u.uHover.value : (entry.hoverFallback ? entry.hoverFallback.value : 0.0);
        cu.uOpacity.value = domOpacity;
        cu.uAccent.value.set(r, g, b);
        this.renderer.render(this._contourScene, this.camera);
      }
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
