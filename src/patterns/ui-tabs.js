import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * ============================================================================
 * <sil-tabs> & <sil-tab-panel> — Optical Liquid-Crystal Lens Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-tabs.js';
 *
 *   <sil-tabs value="overview" size="md" orientation="horizontal" speed="0.8">
 *     <sil-tab-panel value="overview" label="Overview">
 *       <p>Overview panel content</p>
 *     </sil-tab-panel>
 *     <sil-tab-panel value="reasoning" label="Reasoning">
 *       <p>Reasoning panel content</p>
 *     </sil-tab-panel>
 *     <sil-tab-panel value="archive" label="Archived" disabled></sil-tab-panel>
 *   </sil-tabs>
 *
 * Standalone Segmented Control (omit panel content):
 *   <sil-tabs size="sm" value="day">
 *     <sil-tab-panel value="day" label="24H"></sil-tab-panel>
 *     <sil-tab-panel value="week" label="7D"></sil-tab-panel>
 *   </sil-tabs>
 *
 * Attributes on <sil-tabs>:
 *   - value: active tab value
 *   - size: "sm" | "md" (default) | "lg"
 *   - orientation: "horizontal" (default) | "vertical"
 *   - speed: "0.4" | "0.8" (default) | "1.2" | "slow" | "normal" | "fast" | number
 *
 * Events:
 *   - "change": CustomEvent with `detail: { value, label, index }`
 *
 * Theme & Token Sync:
 *   - Tracks `<html data-theme="dark">` / `<html data-theme="light">` automatically.
 *   - Inherits `--sil-primary`, `--sil-primary-soft`, `--sil-primary-ring`, and
 *     `--sil-motion-speed` from CSS (defaults to Iris Blue & 0.8x speed).
 * ============================================================================
 */

import gsap from 'gsap';
import { controlSizes } from '../tokens/control-sizes.js';
import { irisLight, irisDark } from '../tokens/iris-palette.js';
import {
  HTMLElementBase,
  SPATIAL_GLASS_TOKENS,
  SPATIAL_GLSL_SDF,
  prefersReducedMotion,
  getSpatialGlassEngine,
  vec2
} from '../utils/spatial-glass.js';

// ============================================================================
// 1. Component-Level Optical Glass & Directional Refraction Sweep Effects
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uIsLens;
  uniform float uHover;
  uniform float uOpacity;
  uniform float uTravel;
  uniform float uTravelPos;
  uniform float uIsVert;
  uniform vec2 uPointer;

  ${SPATIAL_GLSL_SDF}

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;

    float d = sdRoundedBox(centered, halfSize, uRadius);
    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (alphaMask <= 0.001) discard;

    // Multi-layered optical glass bevel & studio gloss coat
    float edgeRim = smoothstep(-2.3, -0.25, d);
    float innerBevel = smoothstep(-8.5, -0.8, d);
    float topMask = smoothstep(0.26, 1.0, vUv.y);
    float bottomMask = smoothstep(0.42, 0.0, vUv.y);

    // Curved upper-half studio gloss reflection
    float curveY = 0.54 + 0.07 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.72, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFadeTop) * uHover;

    // Subtle pointer-reactive internal sheen
    float sheenDist = length((vUv - vec2(uPointer.x, 0.85)) * vec2(1.0, 2.2));
    float internalSheen = exp(-sheenDist * 2.4) * (uHover);

    // Directional optical refraction sweep during liquid-crystal transit
    float axisCoord = mix(vUv.x, 1.0 - vUv.y, uIsVert);
    float slant = mix((vUv.y - 0.5) * 0.16, (vUv.x - 0.5) * 0.16, uIsVert);
    float scanBand = exp(-pow((axisCoord + slant - uTravelPos) * 5.2, 2.0));
    float refractionSweep = scanBand * uTravel * uIsLens;
    float rimBoost = edgeRim * uTravel * uIsLens * 0.32;

    // The gliding lens gets higher specular clarity than the recessed rail
    float intensity = mix(0.68, 1.12, uIsLens);
    vec3 col = vec3(1.0);
    float glassAlpha = 0.0;

    glassAlpha = (
      edgeRim * (0.28 * topMask + 0.07 * bottomMask) +
      innerBevel * (0.07 * topMask + 0.04 * bottomMask) +
      glossCoat * 0.09 +
      internalSheen * 0.07
    ) * intensity + refractionSweep * 0.26 + rimBoost * 0.55;
    col = mix(vec3(0.96, 0.98, 1.0), ${irisDark.glsl}, refractionSweep * 0.45);

    gl_FragColor = vec4(col, clamp(glassAlpha, 0.0, 0.94) * alphaMask * uOpacity);
  }
`;

const tabsGlass = {
  schedule() {
    getSpatialGlassEngine('surface')?.schedule();
  },

  scheduleSync() {
    getSpatialGlassEngine('surface')?.scheduleSync();
  },

  register(element, { isLens = false } = {}) {
    const core = getSpatialGlassEngine('surface');
    if (!core || !element) return null;
    return core.register(element, {
      fragmentShader: FRAGMENT_SHADER,
      defaultRadius: 10,
      minSize: 2,
      uniforms: () => ({
        uResolution: { value: vec2(160, 40) },
        uIsLens: { value: isLens ? 1.0 : 0.0 },
        uHover: { value: 0.0 },
        uTravel: { value: 0.0 },
        uTravelPos: { value: 0.5 },
        uIsVert: { value: 0.0 },
        uPointer: { value: vec2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uTravel, u.uTravelPos, u.uPointer.value]);
  },

  pulseRefraction(entry, { dir = 1, isVert = false, duration = 0.45 } = {}) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uTravel, u.uTravelPos]);
    u.uIsVert.value = isVert ? 1.0 : 0.0;
    u.uTravelPos.value = dir >= 0 ? -0.15 : 1.15;

    entry.engine.animate(entry, u.uTravelPos, {
      value: dir >= 0 ? 1.15 : -0.15,
      duration,
      ease: 'power2.out'
    });

    entry.engine.fromTo(
      entry,
      u.uTravel,
      { value: 0 },
      {
        value: 1,
        duration: duration * 0.34,
        ease: 'power2.out',
        onComplete: () => {
          entry.engine.animate(entry, u.uTravel, {
            value: 0,
            duration: duration * 0.66,
            ease: 'power3.out'
          });
        }
      }
    );
  },

  setHover(entry, isHovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: isHovered ? 1.0 : 0.0,
      duration: 0.35,
      ease: 'power2.out'
    });
  },

  setPointer(entry, normX, normY) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: normX,
      y: normY,
      duration: 0.32,
      ease: 'power2.out'
    });
  }
};

/**
 * Returns the shared SpatialGlassEngine instance used by <sil-tabs>.
 */
export function getTabsGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <sil-tab-panel> Light-DOM Panel Container
// ============================================================================

export class SilTabPanel extends HTMLElementBase {
  connectedCallback() {
    this.setAttribute('role', 'tabpanel');
  }
}

// ============================================================================
// 3. <sil-tabs> Custom Element (Optical Liquid-Crystal Lens + GSAP Motion)
// ============================================================================

const TABS_TEMPLATE_HTML = `
  <style>
    ${SPATIAL_GLASS_TOKENS}
    ${controlSizes}
    :host {
      display: block;
      width: 100%;
      --tabs-font: var(--sil-font-family-sans);

      --g-rail-bg: transparent;
      --g-rail-border: var(--sil-line);
      --g-rail-shadow: none;

      --g-lens-bg: var(--sil-accent-soft);
      --g-lens-border: transparent;
      --g-lens-shadow: none;

      --tab-active-color: var(--sil-accent);
    }

    .tabs-root {
      display: flex;
      flex-direction: column;
      gap: 0;
      width: 100%;
    }

    :host([orientation="vertical"]) .tabs-root {
      flex-direction: row;
      align-items: flex-start;
      gap: var(--sil-space-md);
    }

    .rail-wrap {
      display: flex;
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
      margin-bottom: -2px;
    }

    .rail-wrap::-webkit-scrollbar {
      display: none;
    }

    :host([orientation="vertical"]) .rail-wrap {
      flex-shrink: 0;
      overflow: visible;
    }

    .tablist {
      position: relative;
      display: flex;
      align-items: center;
      gap: 4px;
      width: 100%;
      padding: 0 0 5px;
      border-radius: 0;
      background: transparent;
      border: 0;
      border-bottom: 1px solid var(--g-rail-border);
      box-shadow: none;
      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    :host([orientation="vertical"]) .tablist {
      flex-direction: column;
      align-items: stretch;
      width: auto;
      padding: 0 6px 0 0;
      border-bottom: 0;
      border-inline-end: 1px solid var(--g-rail-border);
      min-width: 176px;
    }

    /* Matte Active Selection Fill + Bottom Index Bar */
    .lens {
      position: absolute;
      top: 0;
      inset-inline-start: 0;
      border-radius: var(--_sil-radius);
      background: var(--g-lens-bg);
      border: 0;
      box-shadow: none;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      overflow: visible;
      transform-origin: center center;
      will-change: transform, opacity;
    }

    /* Clean 18px bottom hairline bar matching Silica Tabs */
    .lens-beam {
      position: absolute;
      inset-inline-start: 14px;
      width: 18px;
      bottom: -6px;
      height: 2px;
      border-radius: 0;
      background: var(--sil-accent);
      opacity: 1;
      pointer-events: none;
    }

    :host([orientation="vertical"]) .lens-beam {
      inset-inline-start: auto;
      inset-inline-end: -7px;
      top: 22%;
      bottom: 22%;
      width: 2px;
      height: auto;
      background: var(--sil-accent);
    }

    .tab-btn {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding: 0 14px;
      border: none;
      border-radius: var(--_sil-radius);
      background: transparent;
      color: var(--sil-muted);
      font-family: var(--tabs-font);
      font-size: var(--_sil-font-size);
      font-weight: 550;
      letter-spacing: -0.15px;
      line-height: 1;
      white-space: nowrap;
      cursor: pointer;
      user-select: none;
      -webkit-appearance: none;
      appearance: none;
      -webkit-tap-highlight-color: transparent;
      transition: color 160ms ease, opacity 160ms ease;

      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    :host([orientation="vertical"]) .tab-btn {
      justify-content: flex-start;
      padding: 0.64rem 1rem;
    }

    .tab-btn:hover:not(:disabled) {
      color: var(--sil-text);
    }

    .tab-btn:active:not(:disabled) {
      transform: translateY(1px);
    }

    .tab-btn::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: max(100%, var(--sil-touch-target-min));
      min-height: max(100%, var(--sil-touch-target-min));
    }

    .tab-btn[aria-selected="true"] {
      color: var(--sil-accent);
    }

    .tab-btn:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--sil-focus-shadow);
    }

    .tab-btn:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    /* Sizes */
    :host([size="sm"]) .tablist {
      padding: 0 0 5px;
      border-radius: 0;
    }

    :host([size="sm"]) .lens,
    :host([size="sm"]) .tab-btn {
      border-radius: var(--_sil-radius);
    }

    :host([size="sm"]) .tab-btn {
      padding: 0 var(--sil-space-3);
      font-size: var(--_sil-font-size);
    }

    :host([size="lg"]) .tablist {
      padding: 0 0 5px;
      border-radius: 0;
    }

    :host([size="lg"]) .lens,
    :host([size="lg"]) .tab-btn {
      border-radius: var(--_sil-radius);
    }

    :host([size="lg"]) .tab-btn {
      padding: 0 var(--sil-space-md);
      font-size: var(--_sil-font-size);
    }

    .panels-wrap {
      flex: 1;
      min-width: 0;
      width: 100%;
      padding: 20px 4px 8px;
      min-height: 112px;
    }

    .panels-wrap.is-empty {
      display: none;
    }

    @media (max-width: 640px) {
      :host([orientation="vertical"]) .tabs-root {
        flex-direction: column;
      }
      :host([orientation="vertical"]) .tablist {
        width: 100%;
        border-inline-end: 0;
        border-bottom: 1px solid var(--g-rail-border);
        padding: 0 0 5px;
      }
    }

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .lens {
        background: var(--sil-accent-soft);
      }
    }
  </style>

  <div class="tabs-root" part="root">
    <div class="rail-wrap">
      <div class="tablist" part="tablist" role="tablist">
        <div class="lens" part="lens" aria-hidden="true">
          <div class="lens-beam"></div>
        </div>
      </div>
    </div>
    <div class="panels-wrap" part="panels">
      <slot></slot>
    </div>
  </div>
`;

let _tabsTemplate = null;
function getTabsTemplate() {
  if (!_tabsTemplate) {
    _tabsTemplate = document.createElement('template');
    _tabsTemplate.innerHTML = TABS_TEMPLATE_HTML;
  }
  return _tabsTemplate;
}

export class SilTabs extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'size', 'orientation', 'speed'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(getTabsTemplate().content.cloneNode(true));

    this._tablist = this.shadowRoot.querySelector('.tablist');
    this._lens = this.shadowRoot.querySelector('.lens');
    this._panelsWrap = this.shadowRoot.querySelector('.panels-wrap');
    this._slot = this.shadowRoot.querySelector('slot');

    this._engine = null;
    this._railEntry = null;
    this._lensEntry = null;
    this._bound = false;

    this._items = [];
    this._tabButtons = [];
    this._activeIndex = -1;
    this._lensTl = null;
    this._resizeObserver = null;

    this._onSlotChange = this._onSlotChange.bind(this);
  }

  get value() {
    return this.getAttribute('value') || '';
  }

  set value(val) {
    if (val === null || val === undefined || val === '') {
      this.removeAttribute('value');
    } else {
      this.setAttribute('value', String(val));
    }
  }

  connectedCallback() {
    this._engine = tabsGlass;
    this._railEntry = tabsGlass.register(this._tablist, { isLens: false });
    this._lensEntry = tabsGlass.register(this._lens, { isLens: true });

    if (!this._bound) {
      this._bindRailEvents();
      this._slot.addEventListener('slotchange', this._onSlotChange);
      this._bound = true;
    }

    this._syncItems();

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => {
        this._positionLens(this._activeIndex, { animate: false });
      });
      this._resizeObserver.observe(this._tablist);
    }
  }

  disconnectedCallback() {
    if (this._lensTl) this._lensTl.kill();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._engine) {
      this._engine.unregister(this._railEntry);
      this._engine.unregister(this._lensEntry);
    }
    this._railEntry = null;
    this._lensEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._tablist) return;
    if (name === 'value') {
      const idx = this._items.findIndex((item) => item.value === newVal);
      if (idx >= 0 && !this._items[idx].disabled && idx !== this._activeIndex) {
        this._activateIndex(idx, { animate: true, emit: false });
      } else if (idx >= 0 && this._items[idx].disabled && this._activeIndex >= 0) {
        this.setAttribute('value', this._items[this._activeIndex].value);
      }
    } else if (name === 'size' || name === 'orientation') {
      this._tablist.setAttribute(
        'aria-orientation',
        this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'
      );
      requestAnimationFrame(() => this._positionLens(this._activeIndex, { animate: false }));
    }
  }

  _onSlotChange() {
    this._syncItems();
  }

  _getSpeedMultiplier() {
    const attr = this.getAttribute('speed');
    if (attr) {
      if (attr === 'slow') return 0.4;
      if (attr === 'normal') return 0.8;
      if (attr === 'fast') return 1.2;
      const parsed = parseFloat(attr);
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }
    const cssVal = parseFloat(
      getComputedStyle(this).getPropertyValue('--sil-motion-speed') ||
      getComputedStyle(document.documentElement).getPropertyValue('--sil-motion-speed')
    );
    return !Number.isNaN(cssVal) && cssVal > 0 ? cssVal : 0.8;
  }

  _bindRailEvents() {
    const rail = this._tablist;

    rail.addEventListener('pointerenter', () => {
      if (!this._engine) return;
      this._engine.setHover(this._railEntry, true);
      this._engine.setHover(this._lensEntry, true);
    });

    rail.addEventListener('pointermove', (e) => {
      if (!this._engine) return;
      const rect = rail.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      this._engine.setPointer(this._railEntry, normX, normY);
      this._engine.setPointer(this._lensEntry, normX, normY);
    });

    rail.addEventListener('pointerleave', () => {
      if (!this._engine) return;
      this._engine.setHover(this._railEntry, false);
      this._engine.setHover(this._lensEntry, false);
      this._engine.setPointer(this._railEntry, 0.5, 0.72);
      this._engine.setPointer(this._lensEntry, 0.5, 0.72);
    });
  }

  _syncItems() {
    const panels = Array.from(this.querySelectorAll(':scope > sil-tab-panel'));
    this._items = panels.map((panel, i) => ({
      panel,
      value: panel.getAttribute('value') || `tab-${i}`,
      label: panel.getAttribute('label') || `Tab ${i + 1}`,
      disabled: panel.hasAttribute('disabled'),
      hasContent: panel.innerHTML.trim().length > 0
    }));

    const anyContent = this._items.some((item) => item.hasContent);
    this._panelsWrap.classList.toggle('is-empty', !anyContent);

    this._tablist.setAttribute(
      'aria-orientation',
      this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'
    );

    // Rebuild tab buttons while preserving the optical glass lens element
    this._tablist.querySelectorAll('.tab-btn').forEach((btn) => btn.remove());
    this._tabButtons = [];

    this._items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-value', item.value);
      btn.setAttribute('aria-selected', 'false');
      btn.disabled = item.disabled;
      btn.textContent = item.label;
      // A tab button lives in the shadow root while its panel is in light DOM.
      // ID references cannot reliably cross that boundary, so give each panel
      // an explicit name rather than emitting broken aria-labelledby IDs.
      if (!item.panel.hasAttribute('aria-label') && !item.panel.hasAttribute('aria-labelledby')) {
        item.panel.setAttribute('aria-label', item.label);
        item.panel.dataset.uiGeneratedLabel = item.label;
      } else if (item.panel.dataset.uiGeneratedLabel === item.panel.getAttribute('aria-label')) {
        item.panel.setAttribute('aria-label', item.label);
        item.panel.dataset.uiGeneratedLabel = item.label;
      }

      btn.addEventListener('click', () => {
        if (item.disabled) return;
        this._activateIndex(idx, { animate: true, emit: true });
      });

      btn.addEventListener('keydown', (e) => this._handleKeyDown(e, idx));

      this._tablist.appendChild(btn);
      this._tabButtons.push(btn);
    });

    // Resolve initial active tab
    let initialIdx = this._items.findIndex(
      (item) => item.value === this.value && !item.disabled
    );
    if (initialIdx < 0) {
      initialIdx = this._items.findIndex((item) => !item.disabled);
    }

    if (initialIdx >= 0) {
      this._activateIndex(initialIdx, { animate: false, emit: false });
      requestAnimationFrame(() => this._positionLens(this._activeIndex, { animate: false }));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          this._positionLens(this._activeIndex, { animate: false });
        });
      }
    } else {
      this._activeIndex = -1;
      this._items.forEach(item => { item.panel.hidden = true; });
      gsap.set(this._lens, { opacity: 0 });
    }
  }

  _handleKeyDown(e, currentIdx) {
    const isVert = this.getAttribute('orientation') === 'vertical';
    const prevKey = isVert ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = isVert ? 'ArrowDown' : 'ArrowRight';
    const count = this._items.length;
    if (!count) return;

    let targetIdx = -1;
    if (e.key === nextKey) {
      e.preventDefault();
      for (let step = 1; step <= count; step++) {
        const candidate = (currentIdx + step) % count;
        if (!this._items[candidate].disabled) {
          targetIdx = candidate;
          break;
        }
      }
    } else if (e.key === prevKey) {
      e.preventDefault();
      for (let step = 1; step <= count; step++) {
        const candidate = (currentIdx - step + count) % count;
        if (!this._items[candidate].disabled) {
          targetIdx = candidate;
          break;
        }
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIdx = this._items.findIndex((item) => !item.disabled);
    } else if (e.key === 'End') {
      e.preventDefault();
      for (let i = count - 1; i >= 0; i--) {
        if (!this._items[i].disabled) {
          targetIdx = i;
          break;
        }
      }
    }

    if (targetIdx >= 0 && targetIdx !== currentIdx) {
      this._activateIndex(targetIdx, { animate: true, emit: true });
      this._tabButtons[targetIdx].focus();
    }
  }

  _activateIndex(index, { animate = true, emit = false } = {}) {
    if (index < 0 || index >= this._items.length || this._items[index].disabled) return;
    const prevIndex = this._activeIndex;
    const direction = prevIndex >= 0 ? (index >= prevIndex ? 1 : -1) : 1;
    this._activeIndex = index;

    const activeItem = this._items[index];
    if (this.getAttribute('value') !== activeItem.value) {
      this.setAttribute('value', activeItem.value);
    }

    // Update ARIA states & roving tabindex
    this._tabButtons.forEach((btn, i) => {
      const isSelected = i === index;
      btn.setAttribute('aria-selected', String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;
    });

    // Move the optical liquid-crystal lens
    this._positionLens(index, { animate });

    // Update panels with directional GSAP transition
    const speed = this._getSpeedMultiplier();
    const isVert = this.getAttribute('orientation') === 'vertical';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._items.forEach((item, i) => {
      const isSelected = i === index;
      item.panel.hidden = !isSelected;

      if (isSelected && item.hasContent) {
        gsap.killTweensOf(item.panel);
        if (!animate || reduced) {
          gsap.set(item.panel, { opacity: 1, x: 0, y: 0 });
        } else {
          gsap.fromTo(
            item.panel,
            {
              opacity: 0,
              x: isVert ? 0 : direction * 14,
              y: isVert ? direction * 12 : 0
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              duration: 0.34 / speed,
              ease: 'power3.out',
              force3D: true
            }
          );
        }
      }
    });

    if (emit) {
      const detail = {
        value: activeItem.value,
        label: activeItem.label,
        index
      };
      this.dispatchEvent(
        new CustomEvent('sil-tabs-change', {
          bubbles: true,
          composed: true,
          detail
        })
      );
      this.dispatchEvent(
        new CustomEvent('change', {
          bubbles: true,
          composed: true,
          detail
        })
      );
    }
  }

  _positionLens(index, { animate = true } = {}) {
    const targetBtn = this._tabButtons[index];
    if (!targetBtn) return;

    const targetX = targetBtn.offsetLeft;
    const targetY = targetBtn.offsetTop;
    const targetW = targetBtn.offsetWidth;
    const targetH = targetBtn.offsetHeight;
    if (targetW <= 0 || targetH <= 0) return;

    if (this._lensTl) this._lensTl.kill();
    gsap.killTweensOf(this._lens);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduced) {
      gsap.set(this._lens, {
        x: targetX,
        y: targetY,
        width: targetW,
        height: targetH,
        scaleX: 1,
        scaleY: 1,
        opacity: 1
      });
      tabsGlass.schedule();
      return;
    }

    const speed = this._getSpeedMultiplier();
    const isVert = this.getAttribute('orientation') === 'vertical';
    const currentX = parseFloat(gsap.getProperty(this._lens, 'x')) || targetX;
    const currentY = parseFloat(gsap.getProperty(this._lens, 'y')) || targetY;
    const currentW = parseFloat(gsap.getProperty(this._lens, 'width')) || targetW;
    const currentH = parseFloat(gsap.getProperty(this._lens, 'height')) || targetH;

    const dir = isVert
      ? (targetY >= currentY ? 1 : -1)
      : (targetX >= currentX ? 1 : -1);

    const stretchDur = 0.16 / speed;
    const settleDur = 0.30 / speed;

    // Trigger synchronized Three.js directional optical refraction sweep
    if (this._engine && this._lensEntry) {
      this._engine.pulseRefraction(this._lensEntry, {
        dir,
        isVert,
        duration: stretchDur + settleDur
      });
    }

    const beamEl = this._lens.querySelector('.lens-beam');
    const tl = gsap.timeline({
      onUpdate: () => tabsGlass.scheduleSync()
    });
    this._lensTl = tl;

    if (!isVert) {
      const spanLeft = Math.min(currentX, targetX);
      const spanRight = Math.max(currentX + currentW, targetX + targetW);
      const fullSpan = spanRight - spanLeft;
      const bridgeW = Math.min(fullSpan, targetW + (fullSpan - targetW) * 0.58);
      const bridgeScaleX = targetW > 0 ? bridgeW / targetW : 1;

      gsap.set(this._lens, {
        width: targetW,
        height: targetH,
        transformOrigin: dir >= 0 ? '100% 50%' : '0% 50%'
      });

      tl.to(
        this._lens,
        {
          x: targetX,
          y: targetY,
          scaleX: bridgeScaleX,
          scaleY: 0.93,
          opacity: 1,
          duration: stretchDur,
          ease: 'power3.out',
          force3D: true
        },
        0
      );

      tl.to(
        this._lens,
        {
          x: targetX,
          scaleX: 1,
          scaleY: 1,
          duration: settleDur,
          ease: 'expo.out',
          force3D: true
        },
        stretchDur
      );
    } else {
      const spanTop = Math.min(currentY, targetY);
      const spanBottom = Math.max(currentY + currentH, targetY + targetH);
      const fullSpan = spanBottom - spanTop;
      const bridgeH = Math.min(fullSpan, targetH + (fullSpan - targetH) * 0.58);
      const bridgeScaleY = targetH > 0 ? bridgeH / targetH : 1;

      gsap.set(this._lens, {
        width: targetW,
        height: targetH,
        transformOrigin: dir >= 0 ? '50% 100%' : '50% 0%'
      });

      tl.to(
        this._lens,
        {
          x: targetX,
          y: targetY,
          scaleX: 0.95,
          scaleY: bridgeScaleY,
          opacity: 1,
          duration: stretchDur,
          ease: 'power3.out',
          force3D: true
        },
        0
      );

      tl.to(
        this._lens,
        {
          y: targetY,
          scaleY: 1,
          scaleX: 1,
          duration: settleDur,
          ease: 'expo.out',
          force3D: true
        },
        stretchDur
      );
    }

    // Subtle photon hairline flare during travel, calming to rest on lock-in
    if (beamEl) {
      tl.fromTo(
        beamEl,
        { opacity: 0.55, scaleX: 1 },
        { opacity: 1, scaleX: isVert ? 1 : 1.18, duration: stretchDur, ease: 'power2.out' },
        0
      );
      tl.to(
        beamEl,
        { opacity: 0.55, scaleX: 1, duration: settleDur, ease: 'expo.out' },
        stretchDur
      );
    }
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
export function defineTabs() {
  if (typeof customElements !== 'undefined') {
    if (!customElements.get('sil-tab-panel')) {
      customElements.define('sil-tab-panel', SilTabPanel);
    }
    if (!customElements.get('sil-tabs')) {
      customElements.define('sil-tabs', SilTabs);
    }
  }
}

defineAttributeProperties(SilTabs, {
  "size": {
    "attribute": "size",
    "type": "string"
  },
  "orientation": {
    "attribute": "orientation",
    "type": "string"
  },
  "speed": {
    "attribute": "speed",
    "type": "string"
  }
});
