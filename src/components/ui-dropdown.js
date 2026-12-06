/**
 * ============================================================================
 * <ui-dropdown> — Clean Refractive Optical Glass Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-dropdown.js';
 *
 *   <ui-dropdown
 *     size="md"
 *     variant="default"
 *     speed="0.8"
 *     fill-direction="vertical"
 *     stamp="on"
 *     placeholder="Select model"
 *     value="gemini-3-pro"
 *   >
 *     <option value="gemini-3-pro" data-meta="Reasoning">Gemini 3.1 Pro</option>
 *     <option value="gemini-3-flash" data-meta="Fast">Gemini 3 Flash</option>
 *   </ui-dropdown>
 *
 * Attributes:
 *   - size: "sm" | "md" (default) | "lg"
 *   - variant: "default" | "accent"
 *   - value: currently selected option value
 *   - placeholder: label shown when no option is selected
 *   - disabled: boolean attribute to disable interaction
 *   - speed: "0.4" | "0.8" (default) | "1.2" | "slow" | "normal" | "fast" | number
 *   - fill-direction: "vertical" (default) | "horizontal"
 *   - stamp: "on" (default) | "off"
 *
 * Events:
 *   - "change": CustomEvent with `detail: { value, label }`
 *
 * Theme & Token Sync:
 *   - Tracks `<html data-theme="dark">` / `<html data-theme="light">` automatically.
 *   - Inherits `--ui-primary`, `--ui-primary-soft`, `--ui-primary-ring`, and
 *     `--ui-motion-speed` from CSS (defaults to Iris Blue & 0.8x speed).
 * ============================================================================
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { controlSizes } from './control-sizes.js';
import { irisLight, irisDark } from './iris-palette.js';
import {
  HTMLElementBase,
  SPATIAL_GLSL_SDF,
  prefersReducedMotion,
  getSpatialGlassEngine
} from './spatial-glass.js';

// ============================================================================
// 1. Component-Level Optical Glass Surface Shader & Effects
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uIsAccent;
  uniform float uHover;
  uniform float uOpacity;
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
    float edgeRim = smoothstep(-2.4, -0.3, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.28, 1.0, vUv.y);
    float bottomMask = smoothstep(0.42, 0.0, vUv.y);

    // Curved upper-half studio gloss reflection
    float curveY = 0.54 + 0.07 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.72, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFadeTop) * uHover;

    // Subtle internal specular sheen shifting gently with pointer on hover
    float sheenDist = length((vUv - vec2(uPointer.x, 0.85)) * vec2(1.0, 2.2));
    float internalSheen = exp(-sheenDist * 2.4) * (uHover);

    vec3 col = vec3(1.0);
    float glassAlpha = 0.0;

    if (uIsDark > 0.5) {
      glassAlpha =
        edgeRim * (0.28 * topMask + 0.07 * bottomMask) +
        innerBevel * (0.07 * topMask + 0.04 * bottomMask) +
        glossCoat * 0.085 +
        internalSheen * 0.07;
      col = mix(vec3(0.96, 0.98, 1.0), ${irisDark.glsl}, uHover * uIsAccent * 0.35);
    } else {
      glassAlpha =
        edgeRim * (0.58 * topMask + 0.16 * bottomMask) +
        innerBevel * (0.14 * topMask + 0.05 * bottomMask) +
        glossCoat * 0.24 +
        internalSheen * 0.14;
      col = mix(vec3(1.0), ${irisLight.glsl}, uHover * uIsAccent * 0.16);
    }

    gl_FragColor = vec4(col, clamp(glassAlpha, 0.0, 0.92) * alphaMask * uOpacity);
  }
`;

const dropdownGlass = {
  schedule(layer = 'surface') {
    getSpatialGlassEngine(layer)?.schedule();
  },

  scheduleSync(layer = 'surface') {
    getSpatialGlassEngine(layer)?.scheduleSync();
  },

  register(element, { isAccent = false, opacity = 1.0, layer = 'surface' } = {}) {
    const core = getSpatialGlassEngine(layer);
    if (!core || !element) return null;
    return core.register(element, {
      fragmentShader: FRAGMENT_SHADER,
      defaultRadius: 11,
      minSize: 2,
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(224, 44) },
        uIsAccent: { value: isAccent ? 1.0 : 0.0 },
        uHover: { value: 0.0 },
        uOpacity: { value: opacity },
        uPointer: { value: new THREE.Vector2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uPointer.value]);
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
 * Returns the shared SpatialGlassEngine instance used by <ui-dropdown>.
 */
export function getDropdownGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <ui-dropdown> Custom Element
// ============================================================================

const DROPDOWN_TEMPLATE_HTML = `
  <style>
    ${controlSizes}
    :host {
      position: relative;
      display: inline-block;
      min-width: 224px;
      --dd-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);

      /* Light Mode Optical Glass Tokens */
      --g-text: #0f172a;
      --g-muted: #64748b;
      --g-bg: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.68) 0%,
        rgba(241, 245, 249, 0.42) 48%,
        rgba(226, 232, 240, 0.54) 100%
      );
      --g-menu-bg: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.84) 0%,
        rgba(244, 247, 251, 0.72) 55%,
        rgba(235, 240, 246, 0.78) 100%
      );
      --g-border: rgba(15, 23, 42, 0.13);
      --g-shadow:
        inset 0 1.5px 1px rgba(255, 255, 255, 0.96),
        inset 0 -2px 5px rgba(15, 23, 42, 0.06),
        0 1px 2px rgba(15, 23, 42, 0.06),
        0 8px 18px -6px rgba(15, 23, 42, 0.12);
      --g-shadow-hover:
        inset 0 1.5px 1.5px rgba(255, 255, 255, 1),
        inset 0 -2px 6px rgba(15, 23, 42, 0.08),
        0 2px 5px rgba(15, 23, 42, 0.08),
        0 12px 24px -8px rgba(15, 23, 42, 0.16);
      --g-menu-shadow:
        inset 0 1.5px 1px rgba(255, 255, 255, 0.96),
        inset 0 -2px 6px rgba(15, 23, 42, 0.05),
        0 4px 12px rgba(15, 23, 42, 0.08),
        0 20px 42px -12px rgba(15, 23, 42, 0.18);

      --item-hover: rgba(15, 23, 42, 0.055);
      --item-selected-bg: var(--ui-primary-soft, rgba(${irisLight.rgb}, 0.11));
      --item-selected-ring: var(--ui-primary-ring, rgba(${irisLight.rgb}, 0.24));
      --item-indicator: var(--ui-primary, ${irisLight.hex});

      /* Accent Variant (Light) */
      --g-accent-text: var(--ui-primary, ${irisLight.hex});
      --g-accent-bg: linear-gradient(
        180deg,
        rgba(239, 246, 255, 0.78) 0%,
        rgba(219, 234, 254, 0.48) 50%,
        rgba(191, 219, 254, 0.58) 100%
      );
      --g-accent-border: var(--ui-primary-ring, rgba(${irisLight.rgb}, 0.28));
      --g-accent-check: var(--item-indicator);
    }

    :host([size="sm"]) {
      min-width: 172px;
    }

    :host([size="lg"]) {
      min-width: 264px;
    }

    /* Dark Mode Optical Glass Tokens */
    :host-context(html[data-theme="dark"]) {
      --g-text: #f4f4f6;
      --g-muted: #949aa4;
      --g-bg: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.12) 0%,
        rgba(255, 255, 255, 0.04) 50%,
        rgba(255, 255, 255, 0.08) 100%
      );
      --g-menu-bg: linear-gradient(
        180deg,
        rgba(28, 30, 36, 0.86) 0%,
        rgba(18, 20, 24, 0.82) 55%,
        rgba(22, 24, 30, 0.86) 100%
      );
      --g-border: rgba(255, 255, 255, 0.15);
      --g-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        inset 0 -1px 0 rgba(0, 0, 0, 0.4),
        0 2px 6px rgba(0, 0, 0, 0.35),
        0 8px 20px -8px rgba(0, 0, 0, 0.55);
      --g-shadow-hover:
        inset 0 1px 0 rgba(255, 255, 255, 0.38),
        inset 0 -1px 0 rgba(0, 0, 0, 0.45),
        0 4px 10px rgba(0, 0, 0, 0.42),
        0 12px 26px -8px rgba(0, 0, 0, 0.65);
      --g-menu-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(0, 0, 0, 0.45),
        0 12px 32px -4px rgba(0, 0, 0, 0.62),
        0 24px 48px -12px rgba(0, 0, 0, 0.72);

      --item-hover: rgba(255, 255, 255, 0.075);
      --item-selected-bg: var(--ui-primary-soft, rgba(${irisDark.rgb}, 0.13));
      --item-selected-ring: var(--ui-primary-ring, rgba(${irisDark.rgb}, 0.28));
      --item-indicator: var(--ui-primary, ${irisDark.hex});

      /* Accent Variant (Dark) */
      --g-accent-text: var(--ui-primary, ${irisDark.hex});
      --g-accent-bg: linear-gradient(
        180deg,
        rgba(56, 189, 248, 0.20) 0%,
        rgba(56, 189, 248, 0.08) 50%,
        rgba(56, 189, 248, 0.13) 100%
      );
      --g-accent-border: var(--ui-primary-ring, rgba(${irisDark.rgb}, 0.34));
      --g-accent-check: var(--item-indicator);
    }

    .trigger {
      position: relative;
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      font-family: var(--dd-font);
      font-weight: 400;
      letter-spacing: 0.012em;
      line-height: 1;
      color: var(--g-text);
      background: transparent;
      border: 1px solid var(--g-border);
      border-radius: var(--_ui-radius);
      padding: 0.72rem 0.95rem 0.72rem 1.15rem;
      font-size: var(--_ui-font-size);
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      backdrop-filter: blur(14px) saturate(165%);
      -webkit-backdrop-filter: blur(14px) saturate(165%);
      box-shadow: var(--g-shadow);
      transition:
        background 0.25s ease,
        border-color 0.25s ease,
        box-shadow 0.25s ease,
        opacity 0.2s ease;
      will-change: transform;
    
      box-sizing: border-box;
      min-height: var(--_ui-height);
}

    .trigger:hover:not(:disabled) {
      box-shadow: var(--g-shadow-hover);
    }

    .trigger:focus-visible {
      outline: 2px solid var(--ui-accent, var(--g-accent-text));
      outline-offset: 3px;
    }

    .trigger:disabled {
      cursor: not-allowed;
      opacity: 0.52;
    }

    .trigger-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .trigger-label.is-placeholder {
      color: var(--g-muted);
    }

    .chevron {
      width: 1em;
      height: 1em;
      flex-shrink: 0;
      opacity: 0.72;
      will-change: transform;
    }

    /* Sizes */
    :host([size="sm"]) .trigger {
      padding: 0.52rem 0.78rem 0.52rem 0.9rem;
      font-size: var(--_ui-font-size);
      border-radius: var(--_ui-radius);
    }

    :host([size="lg"]) .trigger {
      padding: 0.92rem 1.15rem 0.92rem 1.35rem;
      font-size: var(--_ui-font-size);
      border-radius: var(--_ui-radius);
    }

    /* Accent Variant */
    :host([variant="accent"]) .trigger {
      color: var(--g-accent-text);
      border-color: var(--g-accent-border);
    }

    :host([variant="accent"]) .option-indicator {
      color: var(--g-accent-check);
    }

    /* Exact-Width Floating Optical Glass Menu */
    .menu {
      position: absolute;
      top: calc(100% + 8px);
      left: 0;
      width: 100%;
      box-sizing: border-box;
      z-index: 200;
      padding: 0.35rem;
      border-radius: 12px;
      background: transparent;
      border: 1px solid var(--g-border);
      backdrop-filter: blur(20px) saturate(180%);
      -webkit-backdrop-filter: blur(20px) saturate(180%);
      box-shadow: var(--g-menu-shadow);
      display: none;
      opacity: 0;
      overflow: hidden;
      transform-origin: top center;
      will-change: transform, opacity;
    }

    .option {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
      width: 100%;
      padding: 0.56rem 0.75rem;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--g-text);
      font-family: var(--dd-font);
      font-size: 0.875rem;
      letter-spacing: 0.01em;
      text-align: left;
      cursor: pointer;
      user-select: none;
      transition: background-color 0.16s ease, color 0.16s ease;
      will-change: transform, opacity;
    }

    :host([size="sm"]) .option {
      padding: 0.45rem 0.65rem;
      font-size: 0.78rem;
      border-radius: 7px;
    }

    :host([size="lg"]) .option {
      padding: 0.68rem 0.85rem;
      font-size: 0.95rem;
      border-radius: 9px;
    }

    .option:hover,
    .option.is-active {
      outline: 1px solid currentColor;
      outline-offset: -1px;
    }

    .option-fill {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      box-shadow: inset 0 0 0 1px transparent;
    }

    .option[aria-selected="true"] .option-fill {
      box-shadow: inset 0 0 0 1px var(--item-selected-ring);
    }

    /* Vertical Liquid Water Fill (default: bottom-to-top) */
    .option-water {
      visibility: hidden;
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: calc(100% + 12px);
      display: flex;
      flex-direction: column;
      transform: translateY(100%);
      opacity: 0;
      will-change: transform, opacity;
    }

    .option[aria-selected="true"] .option-water {
      transform: translateY(0%);
      opacity: 1;
    }

    .option-wave-v {
      width: 200%;
      height: 12px;
      flex-shrink: 0;
      display: block;
      will-change: transform;
    }

    .option-wave-h {
      width: 12px;
      height: 200%;
      flex-shrink: 0;
      display: none;
      will-change: transform;
    }

    .option-water-body {
      flex: 1;
      width: 100%;
      height: 100%;
      background: var(--item-selected-bg);
    }

    /* Horizontal Liquid Water Fill (left-to-right) */
    :host-context(html[data-fill="horizontal"]) .option-water,
    :host([fill-direction="horizontal"]) .option-water {
      top: 0;
      bottom: 0;
      left: 0;
      right: auto;
      height: 100%;
      width: calc(100% + 12px);
      flex-direction: row;
      transform: translateX(-100%);
    }

    :host-context(html[data-fill="horizontal"]) .option[aria-selected="true"] .option-water,
    :host([fill-direction="horizontal"]) .option[aria-selected="true"] .option-water {
      transform: translateX(0%);
      opacity: 1;
    }

    :host-context(html[data-fill="horizontal"]) .option-wave-v,
    :host([fill-direction="horizontal"]) .option-wave-v {
      display: none;
    }

    :host-context(html[data-fill="horizontal"]) .option-wave-h,
    :host([fill-direction="horizontal"]) .option-wave-h {
      display: block;
    }

    .option-main {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      min-width: 0;
      overflow: visible;
    }

    .option-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Crystalline Diamond-Reticle Indicator */
    .option-indicator {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      color: var(--item-indicator);
      opacity: 0;
      transform: scale(0.55) rotate(-45deg);
      transform-origin: center center;
      will-change: transform, opacity;
    }

    .option[aria-selected="true"] .option-indicator {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }

    .option-meta {
      position: relative;
      z-index: 1;
      font-size: 0.74rem;
      color: var(--g-muted);
      flex-shrink: 0;
    }

    /* Hidden slot for declarative <option> children */
    .source-slot {
      display: none;
    }
  </style>

  <button
    type="button"
    class="trigger"
    part="trigger"
    aria-haspopup="listbox"
    aria-expanded="false"
  >
    <span class="trigger-label"></span>
    <svg class="chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 6.25L8 10.25L12 6.25"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>

  <div class="menu" part="menu" role="listbox"></div>
  <div class="source-slot"><slot></slot></div>
`;

let _dropdownTemplate = null;
function getDropdownTemplate() {
  if (!_dropdownTemplate) {
    _dropdownTemplate = document.createElement('template');
    _dropdownTemplate.innerHTML = DROPDOWN_TEMPLATE_HTML;
  }
  return _dropdownTemplate;
}

export class UiDropdown extends HTMLElementBase {
  static get observedAttributes() {
    return ['size', 'variant', 'placeholder', 'value', 'disabled', 'speed', 'fill-direction', 'stamp'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(getDropdownTemplate().content.cloneNode(true));

    this._trigger = this.shadowRoot.querySelector('.trigger');
    this._labelEl = this.shadowRoot.querySelector('.trigger-label');
    this._chevron = this.shadowRoot.querySelector('.chevron');
    this._menu = this.shadowRoot.querySelector('.menu');
    this._slot = this.shadowRoot.querySelector('slot');

    this._engine = null;
    this._triggerEntry = null;
    this._menuEntry = null;
    this._bound = false;

    this._isOpen = false;
    this._isSelecting = false;
    this._options = [];
    this._activeIndex = -1;
    this._tl = null;
    this._selectTl = null;

    this._onDocumentPointerDown = this._onDocumentPointerDown.bind(this);
    this._onDocumentKeyDown = this._onDocumentKeyDown.bind(this);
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

  get size() { return this.getAttribute('size') || 'md'; }
  set size(value) { this.setAttribute('size', String(value ?? 'md')); }
  get variant() { return this.getAttribute('variant') || 'default'; }
  set variant(value) { this.setAttribute('variant', String(value ?? 'default')); }
  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(value) { this.setAttribute('placeholder', String(value ?? '')); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }
  get speed() { return this.getAttribute('speed') || ''; }
  set speed(value) { if (value == null) this.removeAttribute('speed'); else this.setAttribute('speed', String(value)); }
  get fillDirection() { return this.getAttribute('fill-direction') || 'vertical'; }
  set fillDirection(value) { this.setAttribute('fill-direction', String(value ?? 'vertical')); }
  get stamp() { return this.getAttribute('stamp') || 'on'; }
  set stamp(value) { this.setAttribute('stamp', String(value ?? 'on')); }

  connectedCallback() {
    for (const prop of ['value', 'size', 'variant', 'placeholder', 'disabled', 'speed', 'fillDirection', 'stamp']) {
      if (Object.hasOwn(this, prop)) { const value = this[prop]; delete this[prop]; this[prop] = value; }
    }
    this._engine = dropdownGlass;
    const isAccent = this.getAttribute('variant') === 'accent';

    this._triggerEntry = dropdownGlass.register(this._trigger, { isAccent, opacity: 1.0, layer: 'surface' });
    this._menuEntry = dropdownGlass.register(this._menu, { isAccent, opacity: 0.0, layer: 'overlay' });

    this._syncOptions();

    if (!this._bound) {
      this._bindEvents();
      this._slot.addEventListener('slotchange', this._onSlotChange);
      this._bound = true;
    }

    this._syncState();
  }

  disconnectedCallback() {
    if (this._tl) this._tl.kill();
    if (this._selectTl) this._selectTl.kill();
    gsap.killTweensOf([this._trigger, this._menu]);
    dropdownGlass.unregister(this._triggerEntry);
    dropdownGlass.unregister(this._menuEntry);
    this._triggerEntry = null;
    this._menuEntry = null;
    document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    document.removeEventListener('keydown', this._onDocumentKeyDown);
  }

  attributeChangedCallback(name) {
    if (!this._trigger) return;
    if (name === 'variant') {
      const isAccent = this.getAttribute('variant') === 'accent' ? 1.0 : 0.0;
      if (this._triggerEntry) {
        this._triggerEntry.material.uniforms.uIsAccent.value = isAccent;
        this._triggerEntry.engine.schedule();
      }
      if (this._menuEntry) {
        this._menuEntry.material.uniforms.uIsAccent.value = isAccent;
        this._menuEntry.engine.schedule();
      }
    }
    this._syncState();
  }

  _onSlotChange() {
    this._syncOptions();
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
      getComputedStyle(this).getPropertyValue('--ui-motion-speed') ||
      getComputedStyle(document.documentElement).getPropertyValue('--ui-motion-speed')
    );
    return !Number.isNaN(cssVal) && cssVal > 0 ? cssVal : 0.8;
  }

  _getFillDirection() {
    const attr = this.getAttribute('fill-direction');
    if (attr === 'horizontal' || attr === 'vertical') return attr;
    return document.documentElement.getAttribute('data-fill') === 'horizontal'
      ? 'horizontal'
      : 'vertical';
  }

  _isStampEnabled() {
    const attr = this.getAttribute('stamp');
    if (attr === 'off' || attr === 'false') return false;
    if (attr === 'on' || attr === 'true') return true;
    return document.documentElement.getAttribute('data-stamp') !== 'off';
  }

  _syncOptions() {
    const optionNodes = Array.from(this.querySelectorAll('option'));
    this._options = optionNodes.map((opt) => ({
      value: opt.getAttribute('value') ?? opt.textContent.trim(),
      label: opt.textContent.trim(),
      meta: opt.getAttribute('data-meta') || '',
      disabled: opt.disabled || Boolean(opt.closest('optgroup[disabled]'))
    }));

    this._menu.innerHTML = '';
    const total = this._options.length;

    this._options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.setAttribute('role', 'option');
      btn.setAttribute('data-value', opt.value);
      btn.setAttribute('aria-selected', String(opt.value === this.value));
      btn.disabled = opt.disabled;
      btn.setAttribute('aria-disabled', String(opt.disabled));
      btn.tabIndex = -1;
      // Earlier options sit above later options so each emerges cleanly from behind the one above it
      btn.style.zIndex = String(total - idx);

      btn.innerHTML = `
        <span class="option-fill" aria-hidden="true">
          <span class="option-water">
            <svg class="option-wave-v" viewBox="0 0 200 12" preserveAspectRatio="none">
              <path
                d="M0,6 Q25,0 50,6 T100,6 T150,6 T200,6 L200,12 L0,12 Z"
                fill="var(--item-selected-bg)"
              />
              <path
                d="M0,6 Q25,0 50,6 T100,6 T150,6 T200,6"
                fill="none"
                stroke="var(--item-selected-ring)"
                stroke-width="1.2"
              />
            </svg>
            <span class="option-water-body"></span>
            <svg class="option-wave-h" viewBox="0 0 12 200" preserveAspectRatio="none">
              <path
                d="M0,0 L6,0 Q12,25 6,50 T6,100 T6,150 T6,200 L0,200 Z"
                fill="var(--item-selected-bg)"
              />
              <path
                d="M6,0 Q12,25 6,50 T6,100 T6,150 T6,200"
                fill="none"
                stroke="var(--item-selected-ring)"
                stroke-width="1.2"
              />
            </svg>
          </span>
        </span>
        <span class="option-main">
          <svg class="option-indicator" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
              stroke="currentColor"
              stroke-width="1.35"
              stroke-linejoin="round"
            />
            <circle cx="8" cy="8" r="2.1" fill="currentColor" />
          </svg>
          <span class="option-text"></span>
        </span>
      `;

      // Safe text assignment (prevents HTML injection from option labels/meta)
      btn.querySelector('.option-text').textContent = opt.label;
      if (opt.meta) {
        const metaSpan = document.createElement('span');
        metaSpan.className = 'option-meta';
        metaSpan.textContent = opt.meta;
        btn.appendChild(metaSpan);
      }

      btn.addEventListener('pointerenter', () => this._setActiveIndex(idx));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._selectOption(opt.value);
      });

      this._menu.appendChild(btn);
    });

    this._syncState();
  }

  _syncState() {
    const isDisabled = this.hasAttribute('disabled');
    this._trigger.disabled = isDisabled;
    if (isDisabled && this._isOpen) {
      this.close();
    }

    const selected = this._options.find((o) => o.value === this.value);
    if (selected) {
      this._labelEl.textContent = selected.label;
      this._labelEl.classList.remove('is-placeholder');
    } else {
      this._labelEl.textContent = this.getAttribute('placeholder') || 'Select option';
      this._labelEl.classList.add('is-placeholder');
    }

    const itemEls = this._menu.querySelectorAll('.option');
    itemEls.forEach((el) => {
      const match = el.getAttribute('data-value') === this.value;
      el.setAttribute('aria-selected', String(match));
    });
  }

  _bindEvents() {
    const trigger = this._trigger;
    const menu = this._menu;
    const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    trigger.addEventListener('pointerenter', () => {
      if (trigger.disabled || !this._engine) return;
      this._engine.setHover(this._triggerEntry, true);
    });

    trigger.addEventListener('pointermove', (e) => {
      if (trigger.disabled || !this._engine) return;
      const rect = trigger.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      this._engine.setPointer(this._triggerEntry, normX, normY);
    });

    trigger.addEventListener('pointerleave', () => {
      if (this._engine) {
        this._engine.setHover(this._triggerEntry, false);
        this._engine.setPointer(this._triggerEntry, 0.5, 0.72);
      }
      if (!reducedMotion()) {
        gsap.to(trigger, { scale: 1, duration: 0.35, ease: 'power2.out', onUpdate: () => dropdownGlass.scheduleSync('surface') });
      }
    });

    trigger.addEventListener('pointerdown', () => {
      if (trigger.disabled || reducedMotion()) return;
      gsap.to(trigger, { scale: 0.985, duration: 0.1, ease: 'power2.out', onUpdate: () => dropdownGlass.scheduleSync('surface') });
    });

    trigger.addEventListener('pointerup', () => {
      if (trigger.disabled || reducedMotion()) return;
      gsap.to(trigger, { scale: 1, duration: 0.35, ease: 'power2.out', onUpdate: () => dropdownGlass.scheduleSync('surface') });
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });

    trigger.addEventListener('keydown', (e) => {
      if (trigger.disabled) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        if (!this._isOpen) {
          e.preventDefault();
          e.stopPropagation();
          this.open();
        }
      }
    });

    menu.addEventListener('pointerenter', () => {
      if (this._engine) this._engine.setHover(this._menuEntry, true);
    });

    menu.addEventListener('pointermove', (e) => {
      if (!this._engine) return;
      const rect = menu.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      this._engine.setPointer(this._menuEntry, normX, normY);
    });

    menu.addEventListener('pointerleave', () => {
      if (this._engine) {
        this._engine.setHover(this._menuEntry, false);
        this._engine.setPointer(this._menuEntry, 0.5, 0.72);
      }
    });
  }

  _setActiveIndex(index) {
    if (index >= 0 && (!this._options[index] || this._options[index].disabled)) return;
    const items = this._menu.querySelectorAll('.option');
    items.forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
    });
    this._activeIndex = index;
  }

  _selectOption(value) {
    if (this._isSelecting) return;
    if (!this._options.some(option => option.value === value && !option.disabled)) return;

    const prevBtn = this._menu.querySelector('.option[aria-selected="true"]');
    const itemEls = Array.from(this._menu.querySelectorAll('.option'));
    const targetBtn = itemEls.find((el) => el.getAttribute('data-value') === value);

    const selected = this._options.find((o) => o.value === value);
    this.value = value;
    this._syncState();

    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: {
          value,
          label: selected ? selected.label : value
        }
      })
    );

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !targetBtn) {
      this.close();
      this._trigger.focus();
      return;
    }

    // Tactile selection sequence: optional stamp impact -> liquid meniscus water fill
    this._isSelecting = true;
    if (this._selectTl) this._selectTl.kill();

    const speed = this._getSpeedMultiplier();
    const isHorizontal = this._getFillDirection() === 'horizontal';
    const stampOn = this._isStampEnabled();

    const fillEl = targetBtn.querySelector('.option-fill');
    const waterEl = targetBtn.querySelector('.option-water');
    const waveV = targetBtn.querySelector('.option-wave-v');
    const waveH = targetBtn.querySelector('.option-wave-h');
    const iconEl = targetBtn.querySelector('.option-indicator');
    const prevFill = prevBtn && prevBtn !== targetBtn ? prevBtn.querySelector('.option-fill') : null;
    const prevWater = prevBtn && prevBtn !== targetBtn ? prevBtn.querySelector('.option-water') : null;
    const prevIcon = prevBtn && prevBtn !== targetBtn ? prevBtn.querySelector('.option-indicator') : null;

    gsap.killTweensOf(
      [fillEl, waterEl, waveV, waveH, iconEl, targetBtn, prevFill, prevWater, prevIcon].filter(Boolean)
    );

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([fillEl, waterEl, waveV, waveH, iconEl, targetBtn].filter(Boolean), {
          clearProps: 'transform,opacity,boxShadow'
        });
        if (prevFill) gsap.set(prevFill, { clearProps: 'boxShadow' });
        if (prevWater) gsap.set(prevWater, { clearProps: 'transform,opacity' });
        if (prevIcon) gsap.set(prevIcon, { clearProps: 'transform,opacity' });
        this._isSelecting = false;
        this.close();
        this._trigger.focus();
      }
    });
    this._selectTl = tl;

    // 1. Gently drain previous selection if switching options
    if (prevWater && prevIcon) {
      if (prevFill) {
        tl.to(
          prevFill,
          { boxShadow: 'inset 0 0 0 1px transparent', duration: 0.14 / speed, ease: 'power2.out' },
          0
        );
      }
      tl.fromTo(
        prevWater,
        { xPercent: 0, yPercent: 0, opacity: 1 },
        {
          xPercent: isHorizontal ? -100 : 0,
          yPercent: isHorizontal ? 0 : 100,
          opacity: 0,
          duration: 0.2 / speed,
          ease: 'sine.in',
          force3D: true
        },
        0
      );
      tl.fromTo(
        prevIcon,
        { scale: 1, opacity: 1 },
        { scale: 0.5, opacity: 0, duration: 0.14 / speed, ease: 'power2.in', force3D: true },
        0
      );
    }

    // Prepare water fill outside its starting edge
    gsap.set(fillEl, { boxShadow: 'inset 0 0 0 1px transparent' });
    gsap.set(waterEl, {
      xPercent: isHorizontal ? -100 : 0,
      yPercent: isHorizontal ? 0 : 100,
      opacity: 0
    });
    gsap.set(waveV, { xPercent: 0 });
    gsap.set(waveH, { yPercent: 0 });

    const fillDur = 0.32 / speed;
    let landAt = 0;

    if (stampOn) {
      // 2a. Stamp ON: crystalline icon drops first, then liquid fill starts on impact
      const impactTime = 0.2 / speed;
      landAt = impactTime;

      tl.fromTo(
        iconEl,
        { opacity: 0, scale: 2.35, y: -7, rotation: -22 },
        {
          opacity: 1,
          scale: 0.86,
          y: 1,
          rotation: 0,
          duration: impactTime,
          ease: 'power4.in',
          force3D: true
        },
        0
      );
      tl.to(
        iconEl,
        { scale: 1, y: 0, duration: 0.15 / speed, ease: 'back.out(2.4)', force3D: true },
        landAt
      );
      tl.to(
        targetBtn,
        { scale: 0.985, duration: 0.065 / speed, ease: 'power2.out', force3D: true },
        landAt - 0.015 / speed
      );
      tl.to(
        targetBtn,
        { scale: 1, duration: 0.15 / speed, ease: 'power2.out', force3D: true },
        landAt + 0.05 / speed
      );
    } else {
      // 2b. Stamp OFF: smooth simultaneous icon settle
      tl.fromTo(
        iconEl,
        { opacity: 0, scale: 0.65, y: 0, rotation: -25 },
        { opacity: 1, scale: 1, rotation: 0, duration: 0.24 / speed, ease: 'power2.out', force3D: true },
        0
      );
    }

    // 3. Smooth liquid water fill (vertical bottom-to-top or horizontal left-to-right)
    tl.fromTo(
      waterEl,
      {
        xPercent: isHorizontal ? -100 : 0,
        yPercent: isHorizontal ? 0 : 100,
        opacity: 0.72
      },
      {
        xPercent: 0,
        yPercent: 0,
        opacity: 1,
        duration: fillDur,
        ease: 'sine.inOut',
        force3D: true
      },
      landAt
    );

    if (isHorizontal) {
      tl.fromTo(
        waveH,
        { yPercent: 0 },
        { yPercent: -42, duration: fillDur, ease: 'sine.inOut', force3D: true },
        landAt
      );
    } else {
      tl.fromTo(
        waveV,
        { xPercent: 0 },
        { xPercent: -42, duration: fillDur, ease: 'sine.inOut', force3D: true },
        landAt
      );
    }

    tl.to(
      fillEl,
      {
        boxShadow: 'inset 0 0 0 1px var(--item-selected-ring)',
        duration: fillDur * 0.5,
        ease: 'sine.out'
      },
      landAt + fillDur * 0.5
    );

    // 4. Brief settle pause before folding shut
    tl.to({}, { duration: 0.1 / speed });
  }

  _onDocumentPointerDown(e) {
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(this)) {
      this.close();
    }
  }

  _onDocumentKeyDown(e) {
    if (!this._isOpen) return;
    const enabled = this._options.map((option, index) => option.disabled ? -1 : index).filter(index => index >= 0);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[(enabled.indexOf(this._activeIndex) + 1) % enabled.length]);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[(enabled.indexOf(this._activeIndex) + enabled.length - 1) % enabled.length]);
        break;
      case 'Home':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[0]);
        break;
      case 'End':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[enabled.length - 1]);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (this._activeIndex >= 0 && this._options[this._activeIndex]) {
          this._selectOption(this._options[this._activeIndex].value);
        }
        break;
      case 'Escape':
        e.preventDefault();
        this.close();
        this._trigger.focus();
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  toggle() {
    if (this._isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    if (this._isOpen || this.hasAttribute('disabled')) return;
    this._isOpen = true;
    this._isSelecting = false;
    if (this._selectTl) this._selectTl.kill();
    this._trigger.setAttribute('aria-expanded', 'true');

    // Close any other open <ui-dropdown> instances on the page
    document.querySelectorAll('ui-dropdown').forEach((dd) => {
      if (dd !== this && dd._isOpen) dd.close();
    });

    const selectedIdx = this._options.findIndex((o) => o.value === this.value && !o.disabled);
    this._setActiveIndex(selectedIdx >= 0 ? selectedIdx : this._options.findIndex(o => !o.disabled));

    const items = Array.from(this._menu.querySelectorAll('.option'));
    if (this._tl) this._tl.kill();
    gsap.killTweensOf([this._menu, this._chevron, ...items]);

    this._menu.style.display = 'block';
    this._menu.style.height = 'auto';

    const speed = this._getSpeedMultiplier();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this._menu.style.opacity = '1';
      this._chevron.style.transform = 'rotate(180deg)';
      items.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    } else {
      // Sequential stack landing: 1 lands cleanly -> 2 drops from 1 -> 3 drops from 2...
      const menuStyle = getComputedStyle(this._menu);
      const padY =
        (parseFloat(menuStyle.paddingTop) || 0) +
        (parseFloat(menuStyle.paddingBottom) || 0);
      const fullHeight = this._menu.offsetHeight;
      const stepY = items[0]?.offsetHeight || 34;

      const itemDur = 0.22 / speed;
      const stepGap = 0.19 / speed;

      gsap.set(this._menu, {
        opacity: 0,
        y: -6,
        height: items.length > 0 ? padY + stepY : fullHeight
      });

      items.forEach((el, i) => {
        gsap.set(el, {
          opacity: 0,
          y: i === 0 ? -10 : -stepY
        });
      });

      const tl = gsap.timeline({
        onUpdate: () => dropdownGlass.scheduleSync('overlay'),
        onComplete: () => {
          gsap.set(this._menu, { clearProps: 'height' });
          gsap.set(items, { clearProps: 'transform' });
          dropdownGlass.scheduleSync('overlay');
        }
      });
      this._tl = tl;

      tl.to(
        this._chevron,
        {
          rotation: 180,
          duration: Math.max(0.28 / speed, itemDur + Math.max(0, items.length - 1) * stepGap),
          ease: 'power3.out',
          force3D: true
        },
        0
      );

      tl.to(
        this._menu,
        {
          opacity: 1,
          y: 0,
          duration: itemDur,
          ease: 'power3.out',
          force3D: true
        },
        0
      );

      items.forEach((el, i) => {
        const startTime = i * stepGap;

        if (i > 0) {
          const targetH = i === items.length - 1 ? fullHeight : padY + stepY * (i + 1);
          tl.to(
            this._menu,
            {
              height: targetH,
              duration: itemDur,
              ease: 'power3.out'
            },
            startTime
          );
        }

        tl.to(
          el,
          {
            opacity: 1,
            y: 0,
            duration: itemDur,
            ease: 'power3.out',
            force3D: true
          },
          startTime
        );
      });
    }

    document.addEventListener('pointerdown', this._onDocumentPointerDown);
    document.addEventListener('keydown', this._onDocumentKeyDown);
  }

  close() {
    if (!this._isOpen) return;
    this._isOpen = false;
    this._isSelecting = false;
    if (this._selectTl) this._selectTl.kill();
    this._trigger.setAttribute('aria-expanded', 'false');

    document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    document.removeEventListener('keydown', this._onDocumentKeyDown);

    const items = Array.from(this._menu.querySelectorAll('.option'));
    if (this._tl) this._tl.kill();
    gsap.killTweensOf([this._menu, this._chevron, ...items]);

    const speed = this._getSpeedMultiplier();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this._menu.style.opacity = '0';
      this._menu.style.display = 'none';
      this._menu.style.height = 'auto';
      this._chevron.style.transform = 'rotate(0deg)';
      dropdownGlass.schedule('overlay');
    } else {
      // Reverse sequential tuck: bottom option folds up into the one above it -> ... -> 1
      const menuStyle = getComputedStyle(this._menu);
      const padY =
        (parseFloat(menuStyle.paddingTop) || 0) +
        (parseFloat(menuStyle.paddingBottom) || 0);
      const stepY = items[0]?.offsetHeight || 34;

      const closeDur = 0.13 / speed;
      const closeGap = 0.095 / speed;

      gsap.set(this._menu, { height: this._menu.offsetHeight });

      const tl = gsap.timeline({
        onUpdate: () => dropdownGlass.scheduleSync('overlay'),
        onComplete: () => {
          if (!this._isOpen) {
            this._menu.style.display = 'none';
            gsap.set(this._menu, { clearProps: 'height' });
            dropdownGlass.scheduleSync('overlay');
          }
        }
      });
      this._tl = tl;

      tl.to(
        this._chevron,
        {
          rotation: 0,
          duration: Math.max(0.22 / speed, closeDur + Math.max(0, items.length - 1) * closeGap),
          ease: 'power3.out',
          force3D: true
        },
        0
      );

      for (let i = items.length - 1; i >= 0; i--) {
        const stepIndex = items.length - 1 - i;
        const startTime = stepIndex * closeGap;
        const el = items[i];

        tl.to(
          el,
          {
            opacity: 0,
            y: i === 0 ? -10 : -stepY,
            duration: closeDur,
            ease: 'power2.in',
            force3D: true
          },
          startTime
        );

        if (i > 0) {
          tl.to(
            this._menu,
            {
              height: padY + stepY * i,
              duration: closeDur,
              ease: 'power2.in'
            },
            startTime
          );
        } else {
          tl.to(
            this._menu,
            {
              opacity: 0,
              y: -6,
              duration: closeDur,
              ease: 'power2.in',
              force3D: true
            },
            startTime
          );
        }
      }
    }
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
if (typeof customElements !== 'undefined' && !customElements.get('ui-dropdown')) {
  customElements.define('ui-dropdown', UiDropdown);
}
