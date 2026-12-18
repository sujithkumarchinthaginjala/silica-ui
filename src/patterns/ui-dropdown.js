import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * ============================================================================
 * <sil-select> — Clean Refractive Optical Glass Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-dropdown.js';
 *
 *   <sil-select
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
 *   </sil-select>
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
  RAISED_CONTOUR_CSS,
  SPATIAL_GLSL_SDF,
  prefersReducedMotion,
  getSpatialGlassEngine,
  vec2
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';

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

    glassAlpha =
      edgeRim * (0.28 * topMask + 0.07 * bottomMask) +
      innerBevel * (0.07 * topMask + 0.04 * bottomMask) +
      glossCoat * 0.085 +
      internalSheen * 0.07;
    col = mix(vec3(0.96, 0.98, 1.0), ${irisDark.glsl}, uHover * uIsAccent * 0.35);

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
        uResolution: { value: vec2(224, 44) },
        uIsAccent: { value: isAccent ? 1.0 : 0.0 },
        uHover: { value: 0.0 },
        uOpacity: { value: opacity },
        uPointer: { value: vec2(0.5, 0.72) }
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
 * Returns the shared SpatialGlassEngine instance used by <sil-select>.
 */
export function getDropdownGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <sil-select> Custom Element
// ============================================================================

const DROPDOWN_TEMPLATE_HTML = `
  <style>
    ${SPATIAL_GLASS_TOKENS}
    ${RAISED_CONTOUR_CSS}
    ${controlSizes}
    :host {
      position: relative;
      display: inline-block;
      min-width: 224px;
      --dd-font: var(--sil-font-family-sans);

      --g-menu-bg: var(--sil-raised);
      --g-menu-shadow: var(--sil-shadow-raised);

      --item-hover: var(--sil-accent-soft);
      --item-selected-bg: var(--sil-accent-soft);
      --item-selected-ring: var(--sil-accent);
      --item-indicator: var(--sil-accent);

      --g-accent-text: var(--sil-accent);
      --g-accent-bg: var(--sil-accent-soft);
      --g-accent-border: var(--sil-accent);
      --g-accent-check: var(--sil-accent);
    }

    :host([size="sm"]) {
      min-width: 172px;
    }

    :host([size="lg"]) {
      min-width: 264px;
    }

    .trigger {
      position: relative;
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--sil-space-xs);
      font-family: var(--dd-font);
      font-weight: 550;
      letter-spacing: -0.15px;
      line-height: 1;
      color: var(--sil-text);
      background: var(--sil-surface);
      border: 1px solid var(--sil-line);
      border-radius: var(--_sil-radius);
      padding: 0 var(--_sil-field-pad-x);
      font-size: var(--_sil-font-size);
      cursor: pointer;
      user-select: none;
      -webkit-appearance: none;
      appearance: none;
      -webkit-tap-highlight-color: transparent;
      box-shadow: none;
      transition:
        background 160ms ease,
        border-color 160ms ease;
      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    .trigger:hover:not(:disabled) {
      background: var(--sil-accent-soft);
      border-color: var(--sil-muted);
    }

    .trigger:active:not(:disabled) {
      transform: translateY(1px);
    }

    .trigger::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: max(100%, var(--sil-touch-target-min));
      min-height: max(100%, var(--sil-touch-target-min));
    }

    :host([error]) .trigger {
      border-color: var(--sil-color-status-danger);
    }

    .trigger:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }

    .trigger:disabled {
      cursor: not-allowed;
      background: var(--sil-canvas);
      color: var(--sil-muted);
      border-color: var(--sil-line);
    }

    .trigger-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .trigger-label.is-placeholder {
      color: var(--sil-muted);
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
      padding: 0 var(--_sil-field-pad-x);
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
    }

    :host([size="lg"]) .trigger {
      padding: 0 var(--_sil-field-pad-x);
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
    }

    /* Accent Variant */
    :host([variant="accent"]) .trigger {
      color: var(--sil-accent);
      border-color: var(--sil-accent);
    }

    :host([variant="accent"]) .option-indicator {
      color: var(--sil-accent);
    }

    /* Raised Popover Menu with Exposed Translucent Perimeter & Contour Light */
    .menu {
      position: absolute;
      top: calc(100% + var(--sil-space-xs));
      inset-inline-start: 0;
      width: 100%;
      box-sizing: border-box;
      z-index: 200;
      padding: var(--sil-space-xs);
      border-radius: var(--sil-radius-raised);
      background: var(--sil-raised);
      border: 1px solid var(--sil-overlay-edge);
      box-shadow: var(--sil-overlay-shadow);
      display: none;
      opacity: 0;
      overflow: visible;
      transform-origin: top left;
      will-change: transform, opacity;
    }

    .option {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--sil-space-xs);
      width: 100%;
      min-height: 40px;
      padding: 0 10px;
      border: none;
      border-radius: var(--sil-radius-item);
      background: transparent;
      color: var(--sil-text);
      font-family: var(--dd-font);
      font-size: var(--sil-font-size-md);
      letter-spacing: 0;
      text-align: start;
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
      user-select: none;
      transition: background-color 140ms ease, color 140ms ease;
    }

    :host([size="sm"]) .option {
      min-height: 36px;
      padding: 0 10px;
      font-size: var(--sil-font-size-sm);
    }

    :host([size="lg"]) .option {
      min-height: 44px;
      padding: 0 12px;
      font-size: var(--sil-font-size-lg);
    }

    .option:hover,
    .option.is-active,
    .option:focus-visible {
      background: var(--sil-accent-soft);
      color: var(--sil-accent);
      outline: none;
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

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .trigger, .menu {
        background: var(--sil-color-surface-solid);
      }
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
    ${renderIconSvg('chevron-down', { className: 'chevron', ariaHidden: true })}
  </button>

  <div class="menu raised-layer" part="menu" role="listbox"><span class="contour-light" aria-hidden="true"></span></div>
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

export class SilSelect extends HTMLElementBase {
  static get observedAttributes() {
    return ['size', 'variant', 'placeholder', 'value', 'disabled', 'error', 'speed', 'fill-direction', 'stamp'];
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
      getComputedStyle(this).getPropertyValue('--sil-motion-speed') ||
      getComputedStyle(document.documentElement).getPropertyValue('--sil-motion-speed')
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

    this._menu.innerHTML = '<span class="contour-light" aria-hidden="true"></span>';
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
    if (this.hasAttribute('error')) this._trigger.setAttribute('aria-invalid', 'true');
    else this._trigger.removeAttribute('aria-invalid');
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

    const detail = {
      value,
      label: selected ? selected.label : value
    };
    this.dispatchEvent(
      new CustomEvent('sil-select-change', {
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

    // Close any other open <sil-select> instances on the page
    document.querySelectorAll('sil-select').forEach((dd) => {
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
export function defineDropdown() {
  if (typeof customElements !== 'undefined' && !customElements.get('sil-select')) {
    customElements.define('sil-select', SilSelect);
  }
}

defineAttributeProperties(SilSelect, {
  "error": {
    "attribute": "error",
    "type": "boolean"
  }
});

export const defineSelect = defineDropdown;
