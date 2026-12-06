/**
 * @file ui-toggle.js
 * @description Standalone, repo-ready ES module for Spatial Glass UI's Optical
 * Switch (<ui-toggle>) with OKLCH-tinted Three.js chromatic orb refraction,
 * direct drag-to-toggle liquid-droplet physics, and native <form> association.
 *
 * Signature Features:
 * - Capsule (`shape="capsule"`) & Floating Rail (`shape="rail"`) silhouettes
 * - Direct Drag-to-Toggle + Press-and-Hold Liquid Droplet Stretch (GSAP)
 * - Live OKLCH Chromatic Refraction & Specular Transit Sweep (Three.js via unified SpatialGlassEngine)
 * - Native Form-Associated Custom Element (`ElementInternals`, Constraint Validation, `formResetCallback`)
 * - Custom States: `:state(checked)`, `:state(disabled)`, `:state(dragging)`, `:state(invalid)`
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - SSR-safe lifecycle (zero top-level DOM/WebGL access)
 * - Lazy property upgrade guards (React, Angular, Vue interop)
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { controlSizes } from './control-sizes.js';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  SPATIAL_GLSL_SDF,
  getSpatialGlassEngine
} from './spatial-glass.js';

// ============================================================================
// 1. COMPONENT-LEVEL WEBGL OPTICAL TOGGLE SHADER & EFFECTS
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const TOGGLE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uIsThumb;
  uniform float uChecked;
  uniform float uHover;
  uniform float uOpacity;
  uniform float uTravel;
  uniform float uTravelPos;
  uniform vec2 uPointer;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}

void main() {
  if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;

    float d = sdRoundedBox(centered, halfSize, uRadius);
    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
  if (alphaMask <= 0.001) discard;

    // Multi-layered optical glass bevel & curved studio gloss coat
    float edgeRim = smoothstep(-2.2, -0.22, d);
    float innerBevel = smoothstep(-7.5, -0.8, d);
    float topMask = smoothstep(0.24, 1.0, vUv.y);
    float bottomMask = smoothstep(0.45, 0.0, vUv.y);

    float curveY = 0.52 + 0.08 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.05, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.70, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFadeTop);

    float sheenDist = length((vUv - vec2(uPointer.x, 0.82)) * vec2(1.0, 1.8));
    float internalSheen = exp(-sheenDist * 2.4) * (0.35 + 0.65 * uHover);

    // Directional chromatic refraction sweep across the orb during transit
    float slant = (vUv.y - 0.5) * 0.18;
    float waveDist = vUv.x + slant - uTravelPos;
    float scanBand = exp(-pow(waveDist * 4.8, 2.0));
    float leadDispersion = exp(-pow((waveDist - 0.05) * 7.2, 2.0));
    float refractionSweep = scanBand * uTravel * uIsThumb;
    float rimBoost = edgeRim * uTravel * uIsThumb * 0.36;

    float intensity = mix(0.62, 1.20, uIsThumb);
    vec3 baseCol = uIsDark > 0.5 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 1.0, 1.0);
    float tintAmt = clamp(
    uChecked * edgeRim * 0.34 +
    leadDispersion * uTravel * uIsThumb * 0.52 +
    refractionSweep * 0.32,
    0.0,
    0.78
  );
    vec3 col = mix(baseCol, uAccent, tintAmt);

    float glassAlpha = 0.0;
  if (uIsDark > 0.5) {
    glassAlpha = (
      edgeRim * (0.30 * topMask + 0.08 * bottomMask) +
      innerBevel * (0.08 * topMask + 0.04 * bottomMask) +
      glossCoat * 0.10 +
      internalSheen * 0.07
    ) * intensity + refractionSweep * 0.30 + rimBoost * 0.54;
  } else {
    glassAlpha = (
      edgeRim * (0.58 * topMask + 0.16 * bottomMask) +
      innerBevel * (0.14 * topMask + 0.05 * bottomMask) +
      glossCoat * 0.24 +
      internalSheen * 0.14
    ) * intensity + refractionSweep * 0.46 + rimBoost * 0.62;
  }

  gl_FragColor = vec4(col, clamp(glassAlpha, 0.0, 0.94) * alphaMask * uOpacity);
}
`;

const toggleGlass = {
  schedule: () => getSpatialGlassEngine('surface')?.schedule(),
  scheduleSync: () => getSpatialGlassEngine('surface')?.scheduleSync(),

  register(element, hostEl, { isThumb = false } = {}) {
    const core = getSpatialGlassEngine('surface');
    if (!core || !element) return null;
    return core.register(element, {
      host: hostEl || element,
      fragmentShader: TOGGLE_FRAGMENT_SHADER,
      defaultRadius: 999.0,
      minSize: 4,
      accentProps: ['--t-primary', '--c-primary', '--ui-primary', '--ui-accent'],
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(54, 30) },
        uIsThumb: { value: isThumb ? 1.0 : 0.0 },
        uChecked: { value: 0.0 },
        uHover: { value: 0.0 },
        uTravel: { value: 0.0 },
        uTravelPos: { value: 0.5 },
        uPointer: { value: new THREE.Vector2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uChecked, u.uTravel, u.uTravelPos, u.uPointer.value]);
  },

  setChecked(entry, checked) {
    if (!entry) return;
    entry.color = '';
    if (prefersReducedMotion()) {
      entry.material.uniforms.uChecked.value = checked ? 1.0 : 0.0;
      entry.engine.schedule();
      return;
    }
    entry.engine.animate(entry, entry.material.uniforms.uChecked, {
      value: checked ? 1.0 : 0.0,
      duration: 0.28,
      ease: 'power2.out'
    });
  },

  pulseRefraction(entry, { dir = 1, duration = 0.42 } = {}) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uTravel, u.uTravelPos]);
    u.uTravelPos.value = dir >= 0 ? -0.2 : 1.2;

    entry.engine.animate(entry, u.uTravelPos, {
      value: dir >= 0 ? 1.2 : -0.2,
      duration,
      ease: 'power2.out'
    });

    entry.engine.fromTo(
      entry,
      u.uTravel,
      { value: 0 },
      {
        value: 1,
        duration: duration * 0.35,
        ease: 'power2.out',
        onComplete: () => {
          entry.engine.animate(entry, u.uTravel, {
            value: 0,
            duration: duration * 0.65,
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
      duration: 0.32,
      ease: 'power2.out'
    });
  },

  setPointer(entry, normX, normY) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: normX,
      y: normY,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }
};

// ============================================================================
// 2. <ui-toggle> STYLESHEET (SHARED VIA adoptedStyleSheets)
// ============================================================================

const TOGGLE_CSS = /* css */ `
  ${controlSizes}
  ${SPATIAL_GLASS_TOKENS}

  :host {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    --toggle-font: var(--_ui-font);

    /* Geometry Tokens (size="md" default — Sculpted Capsule & Circular Orb) */
    --t-width: 54px;
    --t-height: 30px;
    --t-pad: 3px;
    --t-thumb-size: 24px;
    --t-rail-h: 12px;

    --g-track-bg: linear-gradient(
      180deg,
      oklch(0.89 0.007 250 / 0.74) 0%,
      oklch(0.95 0.005 250 / 0.58) 100%
    );
    --g-track-border: var(--g-border);
    --g-track-shadow:
      inset 0 1.5px 4px oklch(0.185 0.020 260 / 0.08),
      inset 0 -1px 0 oklch(1 0 0 / 0.88),
      0 1px 2px oklch(0.185 0.020 260 / 0.04);

    --g-thumb-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.96) 0%,
      oklch(0.965 0.004 250 / 0.82) 55%,
      oklch(0.935 0.006 250 / 0.88) 100%
    );
    --g-thumb-border: oklch(0.185 0.020 260 / 0.14);
    --g-thumb-shadow:
      inset 0 1.5px 1px oklch(1 0 0 / 1),
      inset 0 -1.5px 3px oklch(0.185 0.020 260 / 0.06),
      0 2px 6px oklch(0.185 0.020 260 / 0.14),
      0 6px 14px -4px oklch(0.185 0.020 260 / 0.18);

    --t-primary: var(--c-primary);
    --t-primary-soft: var(--c-primary-soft);
    --t-primary-ring: var(--c-primary-ring);
    --t-danger: var(--ui-danger, oklch(0.58 0.21 25));
    --g-track-tint-opacity: 0.24;
  }

  :host([size="sm"]) {
    --t-width: 44px;
    --t-height: 24px;
    --t-pad: 3px;
    --t-thumb-size: 18px;
    --t-rail-h: 9px;
  }

  :host([size="lg"]) {
    --t-width: 66px;
    --t-height: 36px;
    --t-pad: 3.5px;
    --t-thumb-size: 29px;
    --t-rail-h: 14px;
  }

  :host-context([data-shape="rail"]),
  :host([shape="rail"]) {
    --t-pad: 1px;
  }

  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --g-track-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.055) 0%,
      oklch(1 0 0 / 0.025) 100%
    );
    --g-track-shadow:
      inset 0 1.5px 5px oklch(0 0 0 / 0.5),
      inset 0 -1px 0 oklch(1 0 0 / 0.08);

    --g-thumb-bg: linear-gradient(
      180deg,
      oklch(0.28 0.016 260 / 0.90) 0%,
      oklch(0.16 0.014 260 / 0.88) 55%,
      oklch(0.20 0.016 260 / 0.92) 100%
    );
    --g-thumb-border: oklch(1 0 0 / 0.28);
    --g-thumb-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.48),
      inset 0 -1px 0 oklch(0 0 0 / 0.50),
      0 3px 10px oklch(0 0 0 / 0.56),
      0 8px 18px -6px oklch(0 0 0 / 0.72);

    --g-track-tint-opacity: 0.40;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .toggle-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    min-height: var(--_ui-height);
    padding: 0;
    border: none;
    background: transparent;
    color: var(--g-text);
    font-family: var(--toggle-font);
    font-size: var(--_ui-font-size);
    letter-spacing: 0.01em;
    cursor: pointer;
    user-select: none;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }

  :host([label-position="left"]) .toggle-btn {
    flex-direction: row-reverse;
  }

  :host([size="sm"]) .toggle-btn {
    gap: 0.55rem;
  }

  :host([size="lg"]) .toggle-btn {
    gap: 0.85rem;
  }

  .toggle-btn:focus-visible {
    outline: none;
  }

  .toggle-btn:focus-visible .track-channel {
    outline: 2px solid var(--t-primary);
    outline-offset: 4px;
  }

  .toggle-btn:disabled {
    cursor: not-allowed;
    opacity: 0.46;
  }

  .track {
    position: relative;
    width: var(--t-width);
    height: var(--t-height);
    flex-shrink: 0;
    overflow: visible;
  }

  .track-channel {
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 100%;
    transform: translateY(-50%);
    border-radius: 999px;
    background: var(--g-track-bg);
    border: 1px solid var(--g-track-border);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    box-shadow: var(--g-track-shadow);
    overflow: hidden;
    transition: height 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.28s ease;
  }

  :host-context([data-shape="rail"]) .track-channel,
  :host([shape="rail"]) .track-channel {
    height: var(--t-rail-h);
  }

  .track-tint {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--t-primary);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.28s ease, background-color 0.28s ease;
  }

  .toggle-btn[aria-checked="true"] .track-tint {
    opacity: var(--g-track-tint-opacity);
  }

  .toggle-btn[aria-checked="true"] .track-channel {
    border-color: var(--t-primary-ring);
  }

  :host(:state(invalid)) .track-channel {
    border-color: var(--t-danger);
    box-shadow: 0 0 0 1px color-mix(in oklch, var(--t-danger) 35%, transparent);
  }

  .thumb {
    position: absolute;
    top: 50%;
    left: var(--t-pad);
    width: var(--t-thumb-size);
    height: var(--t-thumb-size);
    margin-top: calc(var(--t-thumb-size) / -2);
    border-radius: 999px;
    background: var(--g-thumb-bg);
    border: 1px solid var(--g-thumb-border);
    backdrop-filter: blur(16px) saturate(185%);
    -webkit-backdrop-filter: blur(16px) saturate(185%);
    box-shadow: var(--g-thumb-shadow);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    pointer-events: none;
    will-change: transform, width;
  }

  .thumb-core {
    width: 32%;
    height: 32%;
    border-radius: 50%;
    border: 1.5px solid var(--g-muted);
    background: transparent;
    opacity: 0.48;
    will-change: transform, opacity;
    transition:
      background-color 0.25s ease,
      border-color 0.25s ease,
      box-shadow 0.25s ease,
      opacity 0.25s ease;
  }

  .toggle-btn[aria-checked="true"] .thumb-core {
    border-color: var(--t-primary);
    background: var(--t-primary);
    opacity: 0.95;
    box-shadow: 0 0 6px var(--t-primary-ring);
  }

  :host-context([data-theme="dark"]) .toggle-btn[aria-checked="true"] .thumb-core,
  :host-context(.dark) .toggle-btn[aria-checked="true"] .thumb-core {
    border-color: #ffffff;
    background: color-mix(in oklch, #ffffff 88%, var(--t-primary));
    opacity: 1;
    box-shadow:
      0 0 0 1px oklch(0 0 0 / 0.45),
      0 0 7px color-mix(in oklch, var(--t-primary) 75%, transparent);
  }

  .label-text:empty {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .track-channel, .track-tint, .thumb-core {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .track-channel, .thumb {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
    .toggle-btn[aria-checked="true"] .thumb-core {
      background: Highlight;
      border-color: Highlight;
    }
  }
`;

const toggleSheet = createSheet(TOGGLE_CSS);

// ============================================================================
// 3. <ui-toggle> FORM-ASSOCIATED CUSTOM ELEMENT
// ============================================================================

/**
 * @tag ui-toggle
 * @summary Form-associated Spatial Glass optical switch with OKLCH chromatic
 * Three.js refraction, press-and-hold droplet anticipation, and direct drag-to-toggle.
 *
 * @slot - Optional visible label text placed to the right (or left with `label - position="left"`).
 *
 * @attr {boolean} checked - Reflects ON/OFF state.
 * @attr {boolean} disabled - Disables interaction and suppresses hover refraction.
 * @attr {boolean} required - Marks switch as required for constraint validation.
 * @attr {'sm'|'md'|'lg'} size - Switch geometry tier (default: 'md').
 * @attr {'capsule'|'rail'} shape - Track silhouette: full capsule or slim floating rail (default: 'capsule').
 * @attr {'right'|'left'} label-position - Label placement relative to the switch track (default: 'right').
 * @attr {string} name - Form field name and identifier included in change events.
 * @attr {string} value - Submitted form value when checked (default: 'on').
 * @attr {number|string} speed - GSAP motion speed multiplier (default: inherits `--ui - motion - speed` or 0.8).
 * @attr {string} aria-label - Accessible label when used without slotted text.
 *
 * @prop {boolean} checked - Gets or sets checked state.
 * @prop {boolean} disabled - Gets or sets disabled state.
 * @prop {boolean} required - Gets or sets required constraint.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets size tier.
 * @prop {'capsule'|'rail'} shape - Gets or sets track shape.
 * @prop {'right'|'left'} labelPosition - Gets or sets label position.
 * @prop {string} name - Gets or sets form field name.
 * @prop {string} value - Gets or sets submitted form value.
 * @prop {HTMLFormElement|null} form - Associated parent form.
 * @prop {ValidityState|undefined} validity - Constraint validity state.
 * @prop {string} validationMessage - Current constraint validation message.
 * @prop {boolean} willValidate - Whether element participates in constraint validation.
 *
 * @fires {CustomEvent<{checked: boolean, name: string, value: string, trigger: string}>} change - Standard change event.
 * @fires {CustomEvent<{checked: boolean, name: string, value: string, trigger: string}>} ui-toggle-change - Namespaced Spatial Glass change event.
 *
 * @csspart button - Inner `< button role = "switch" > ` control.
 * @csspart track - Outer hitbox container for track and orb.
 * @csspart channel - Recessed optical glass capsule or floating rail.
 * @csspart thumb - Circular refractive glass orb.
 * @csspart label - Slotted label text wrapper.
 *
 * @cssprop [--ui-primary=oklch(0.479254 0.201039 271.0724)] - Primary OKLCH Iris/Sapphire accent token.
 * @cssprop [--ui-motion-speed=0.8] - GSAP animation speed multiplier.
 */
export class UiToggle extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return [
      'checked',
      'disabled',
      'required',
      'size',
      'shape',
      'speed',
      'name',
      'value',
      'aria-label',
      'label-position'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._domBuilt = false;
    this._bound = false;
    this._trackEntry = null;
    this._thumbEntry = null;
    this._tl = null;
    this._defaultChecked = false;
    this._formDisabled = false;
    this._manualError = '';

    this._isPressed = false;
    this._isDragging = false;
    this._dragStartX = 0;
    this._dragStartThumbX = 0;
    this._suppressNextClick = false;
    this._initialized = false;
  }

  get checked() {
    return this.hasAttribute('checked');
  }
  set checked(val) {
    this.toggleAttribute('checked', Boolean(val));
  }

  get disabled() {
    return this.hasAttribute('disabled') || this._formDisabled;
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get required() {
    return this.hasAttribute('required');
  }
  set required(val) {
    this.toggleAttribute('required', Boolean(val));
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get shape() {
    return this.getAttribute('shape') === 'rail' ? 'rail' : 'capsule';
  }
  set shape(val) {
    this.setAttribute('shape', val === 'rail' ? 'rail' : 'capsule');
  }

  get labelPosition() {
    return this.getAttribute('label-position') === 'left' ? 'left' : 'right';
  }
  set labelPosition(val) {
    this.setAttribute('label-position', val === 'left' ? 'left' : 'right');
  }

  get name() {
    return this.getAttribute('name') || '';
  }
  set name(val) {
    if (val) this.setAttribute('name', String(val));
    else this.removeAttribute('name');
  }

  get value() {
    return this.getAttribute('value') || 'on';
  }
  set value(val) {
    if (val === null || val === undefined) this.removeAttribute('value');
    else this.setAttribute('value', String(val));
  }

  get form() {
    return this._internals?.form ?? null;
  }

  get validity() {
    return this._internals?.validity;
  }

  get validationMessage() {
    return this._internals?.validationMessage ?? '';
  }

  get willValidate() {
    return this._internals?.willValidate ?? false;
  }

  checkValidity() {
    this._syncValidity();
    return this._internals ? this._internals.checkValidity() : true;
  }

  reportValidity() {
    this._syncValidity();
    return this._internals ? this._internals.reportValidity() : true;
  }

  setCustomValidity(message = '') {
    this._manualError = String(message || '');
    this._syncValidity();
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, toggleSheet, TOGGLE_CSS);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toggle-btn';
    btn.setAttribute('part', 'button');
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', 'false');
    btn.innerHTML = `
      <span class="track" part="track">
        <span class="track-channel" part="channel">
          <span class="track-tint" aria-hidden="true"></span>
        </span>
        <span class="thumb" part="thumb" aria-hidden="true">
          <span class="thumb-core"></span>
        </span>
      </span >
      <span class="label-text" part="label"><slot></slot></span>
    `;

    this.shadowRoot.appendChild(btn);

    this._btn = btn;
    this._track = btn.querySelector('.track');
    this._channel = btn.querySelector('.track-channel');
    this._thumb = btn.querySelector('.thumb');
    this._core = btn.querySelector('.thumb-core');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();
    this._defaultChecked = this.hasAttribute('checked');

    for (const prop of ['checked', 'disabled', 'required', 'size', 'shape', 'labelPosition', 'name', 'value']) {
      upgradeProperty(this, prop);
    }

    this._trackEntry = toggleGlass.register(this._channel, this, { isThumb: false });
    this._thumbEntry = toggleGlass.register(this._thumb, this, { isThumb: true });

    if (!this._bound) {
      this._bindEvents();
      this._bound = true;
    }

    this._syncA11y();
    this._syncValidity();
    this._applyState({ animate: false });
    this._initialized = true;

    if (isBrowser) {
      requestAnimationFrame(() => this._applyState({ animate: false }));
    }
  }

  disconnectedCallback() {
    if (this._tl) {
      this._tl.kill();
      this._tl = null;
    }
    if (this._thumb && this._core) {
      gsap.killTweensOf([this._thumb, this._core]);
    }
    toggleGlass.unregister(this._trackEntry);
    toggleGlass.unregister(this._thumbEntry);
    this._trackEntry = null;
    this._thumbEntry = null;
  }

  formResetCallback() {
    this._manualError = '';
    this.checked = this._defaultChecked;
    this._syncA11y();
    this._syncValidity();
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncA11y();
    this._syncValidity();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (!this._domBuilt || oldVal === newVal) return;
    if (name === 'checked') {
      this._syncA11y();
      this._syncValidity();
      this._applyState({ animate: this._initialized });
    } else if (name === 'disabled' || name === 'required' || name === 'aria-label' || name === 'value' || name === 'name') {
      this._syncA11y();
      this._syncValidity();
    } else if (name === 'size' || name === 'shape') {
      if (isBrowser) {
        requestAnimationFrame(() => this._applyState({ animate: false }));
      }
    }
  }

  _syncValidity() {
    if (!this._internals || !this._domBuilt) return;
    let msg = '';
    let flags = {};
    if (this._manualError) {
      msg = this._manualError;
      flags = { customError: true };
    } else if (!this.disabled && this.required && !this.checked) {
      msg = 'Please enable this toggle to proceed.';
      flags = { valueMissing: true };
    }

    const invalid = Boolean(msg);
    if (invalid) {
      this._internals.setValidity(flags, msg, this._btn);
    } else {
      this._internals.setValidity({});
    }
    if (this._internals.states) {
      if (invalid) this._internals.states.add('invalid');
      else this._internals.states.delete('invalid');
    }
  }

  _syncA11y() {
    if (!this._domBuilt) return;
    this._btn.disabled = this.disabled;
    this._btn.setAttribute('aria-checked', String(this.checked));
    const labelAttr = this.getAttribute('aria-label');
    if (labelAttr) this._btn.setAttribute('aria-label', labelAttr);
    else this._btn.removeAttribute('aria-label');

    if (this._internals) {
      if (typeof this._internals.setFormValue === 'function') {
        this._internals.setFormValue(this.checked && !this.disabled ? this.value : null);
      }
      if (this._internals.states) {
        const st = this._internals.states;
        if (this.checked) st.add('checked');
        else st.delete('checked');
        if (this.disabled) st.add('disabled');
        else st.delete('disabled');
        if (this._isDragging) st.add('dragging');
        else st.delete('dragging');
      }
    }

    toggleGlass.setChecked(this._trackEntry, this.checked);
    toggleGlass.setChecked(this._thumbEntry, this.checked);
  }

  _getMetrics() {
    const hostStyle = getComputedStyle(this);
    const trackW = this._track.offsetWidth || parseFloat(hostStyle.getPropertyValue('--t-width')) || 54;
    const pad = parseFloat(hostStyle.getPropertyValue('--t-pad')) || 3;
    const baseThumbW = parseFloat(hostStyle.getPropertyValue('--t-thumb-size')) || 24;
    const maxTravel = Math.max(0, trackW - pad * 2 - baseThumbW);
    return { trackW, pad, baseThumbW, maxTravel };
  }

  _bindEvents() {
    const btn = this._btn;

    btn.addEventListener('pointerenter', () => {
      if (this.disabled) return;
      toggleGlass.setHover(this._trackEntry, true);
      toggleGlass.setHover(this._thumbEntry, true);
    });

    btn.addEventListener('pointermove', (e) => {
      if (this.disabled) return;
      const rect = this._track.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const normY = Math.max(0, Math.min(1, 1.0 - (e.clientY - rect.top) / rect.height));
        toggleGlass.setPointer(this._trackEntry, normX, normY);
        toggleGlass.setPointer(this._thumbEntry, normX, normY);
      }

      if (!this._isPressed) return;
      const dx = e.clientX - this._dragStartX;
      if (Math.abs(dx) > 5) {
        this._isDragging = true;
        this._syncA11y();
      }

      if (this._isDragging) {
        const { baseThumbW, maxTravel } = this._getMetrics();
        const stretchW = baseThumbW * 1.18;
        const maxDragX = Math.max(0, maxTravel - (stretchW - baseThumbW));
        const nextX = Math.max(0, Math.min(maxDragX, this._dragStartThumbX + dx));
        gsap.set(this._thumb, {
          x: nextX,
          width: stretchW,
          scaleY: 0.93
        });
        toggleGlass.scheduleSync();
      }
    });

    btn.addEventListener('pointerleave', () => {
      if (this._isDragging) return;
      toggleGlass.setHover(this._trackEntry, false);
      toggleGlass.setHover(this._thumbEntry, false);
      toggleGlass.setPointer(this._trackEntry, 0.5, 0.72);
      toggleGlass.setPointer(this._thumbEntry, 0.5, 0.72);

      if (this._isPressed) {
        this._isPressed = false;
        this._releaseAnticipation();
      }
    });

    btn.addEventListener('pointerdown', (e) => {
      if (this.disabled || (e.button !== 0 && e.pointerType === 'mouse')) return;
      this._isPressed = true;
      this._isDragging = false;
      this._dragStartX = e.clientX;

      const { baseThumbW, maxTravel } = this._getMetrics();
      this._dragStartThumbX = this.checked ? maxTravel : 0;
      btn.setPointerCapture?.(e.pointerId);

      if (prefersReducedMotion()) return;
      const stretchW = baseThumbW * 1.24;
      const deltaW = stretchW - baseThumbW;
      gsap.to(this._thumb, {
        width: stretchW,
        x: this.checked ? Math.max(0, maxTravel - deltaW) : 0,
        scaleY: 0.94,
        duration: 0.14 / getMotionSpeed(this),
        ease: 'power2.out',
        force3D: true,
        onUpdate: toggleGlass.scheduleSync
      });
    });

    const endPointer = () => {
      if (!this._isPressed) return;
      const wasDragging = this._isDragging;
      this._isPressed = false;
      this._isDragging = false;
      this._syncA11y();

      if (wasDragging) {
        this._suppressNextClick = true;
        const { maxTravel } = this._getMetrics();
        const curX = parseFloat(gsap.getProperty(this._thumb, 'x')) || 0;
        const shouldBeChecked = curX > maxTravel * 0.42;
        if (shouldBeChecked !== this.checked) {
          this.toggle('drag');
        } else {
          this._releaseAnticipation();
        }
      }
    };

    btn.addEventListener('pointerup', endPointer);
    btn.addEventListener('pointercancel', endPointer);

    btn.addEventListener('click', () => {
      if (this.disabled) return;
      if (this._suppressNextClick) {
        this._suppressNextClick = false;
        return;
      }
      this._isPressed = false;
      this.toggle('click');
    });
  }

  _releaseAnticipation() {
    const { baseThumbW, maxTravel } = this._getMetrics();
    const targetX = this.checked ? maxTravel : 0;
    gsap.to(this._thumb, {
      width: baseThumbW,
      x: targetX,
      scaleY: 1,
      duration: 0.24 / getMotionSpeed(this),
      ease: 'expo.out',
      force3D: true,
      onUpdate: toggleGlass.scheduleSync
    });
  }

  /** Programmatically toggle the switch and dispatch change events. */
  toggle(trigger = 'programmatic') {
    if (this.disabled) return;
    this.checked = !this.checked;
    const detail = {
      checked: this.checked,
      name: this.getAttribute('name') || this.textContent.trim() || 'toggle',
      value: this.value,
      trigger
    };
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail }));
    this.dispatchEvent(new CustomEvent('ui-toggle-change', { bubbles: true, composed: true, detail }));
  }

  _applyState({ animate = true } = {}) {
    if (!this._domBuilt) return;
    const isOn = this.checked;
    const { baseThumbW, maxTravel } = this._getMetrics();
    const targetX = isOn ? maxTravel : 0;

    if (this._tl) this._tl.kill();
    gsap.killTweensOf([this._thumb, this._core]);

    if (!animate || prefersReducedMotion()) {
      gsap.set(this._thumb, {
        x: targetX,
        width: baseThumbW,
        scaleY: 1
      });
      gsap.set(this._core, { scale: isOn ? 1 : 0.85 });
      toggleGlass.scheduleSync();
      return;
    }

    const speed = getMotionSpeed(this);
    const dir = isOn ? 1 : -1;
    const stretchDur = 0.14 / speed;
    const settleDur = 0.28 / speed;
    const totalDur = stretchDur + settleDur;

    toggleGlass.pulseRefraction(this._thumbEntry, { dir, duration: totalDur });

    const bridgeW = baseThumbW + Math.min(maxTravel * 0.56, baseThumbW * 0.62);
    const bridgeX = isOn ? (maxTravel + baseThumbW) - bridgeW : 0;

    const tl = gsap.timeline({ onUpdate: toggleGlass.scheduleSync });
    this._tl = tl;

    tl.to(
      this._thumb,
      {
        x: bridgeX,
        width: bridgeW,
        scaleY: 0.91,
        duration: stretchDur,
        ease: 'power3.out',
        force3D: true
      },
      0
    );

    tl.to(
      this._thumb,
      {
        x: targetX,
        width: baseThumbW,
        scaleY: 1,
        duration: settleDur,
        ease: 'expo.out',
        force3D: true
      },
      stretchDur
    );

    tl.to(
      this._core,
      {
        scale: isOn ? 1.18 : 0.72,
        duration: stretchDur,
        ease: 'power2.out',
        force3D: true
      },
      0
    );
    tl.to(
      this._core,
      {
        scale: isOn ? 1 : 0.85,
        duration: settleDur,
        ease: 'expo.out',
        force3D: true
      },
      stretchDur
    );
  }
}

// ============================================================================
// 4. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

if (typeof customElements !== 'undefined' && !customElements.get('ui-toggle')) {
  customElements.define('ui-toggle', UiToggle);
}