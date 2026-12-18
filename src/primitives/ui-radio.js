import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-radio.js
 * @description Standalone, repo-ready ES module unifying Optical Specular
 * Radio Option (<sil-radio>) and Form-Associated Radio Group (<sil-radio-group>).
 * Differentiate via <sil-radio> (`variant="default"|"card"` or `.card` class)
 * standalone or inside `<sil-radio-group>` (`orientation="vertical"|"horizontal"`,
 * `variant="default"|"cards"` / `.cards`).
 */

import gsap from 'gsap';
import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  getSpatialGlassEngine,
  vec2,
} from '../utils/spatial-glass.js';
import { REQUIRED_INDICATOR_CSS, syncRequiredIndicator } from '../utils/required-indicator.js';

// ============================================================================
// 1. COMPONENT-LEVEL WEBGL OPTICAL RADIO SHADER & EFFECTS
// ============================================================================

const RADIO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uIsDark;
  uniform float uHover;
  uniform float uChecked;
  uniform float uInvalid;
  uniform float uOpacity;
  uniform float uSweep;
  uniform float uSweepPos;
  uniform vec2 uPointer;
  uniform vec3 uAccent;

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;
    float radius = min(halfSize.x, halfSize.y);
    float d = length(centered) - radius;

    float mask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (mask <= 0.001) discard;

    float edgeRim = smoothstep(-2.2, -0.2, d);
    float innerBevel = smoothstep(-6.0, -0.6, d);
    float topMask = smoothstep(0.25, 1.0, vUv.y);
    float bottomMask = smoothstep(0.35, 0.0, vUv.y);

    vec2 ptrDistVec = vUv - uPointer;
    float ptrDist = length(ptrDistVec);
    float ptrRim = edgeRim * exp(-ptrDist * 2.2) * uHover;
    float ptrSheen = exp(-ptrDist * 2.8) * uHover * 0.14;

    float slant = (vUv.y - 0.5) * 0.25;
    float scanBand = exp(-pow((vUv.x + slant - uSweepPos) * 3.8, 2.0));
    float sweepLight = scanBand * uSweep;

    vec3 baseCol = vec3(0.96, 0.98, 1.0);
    vec3 errCol = vec3(1.0, 0.55, 0.55);
    vec3 activeTint = mix(uAccent, errCol, uInvalid);
    vec3 col = mix(
      baseCol,
      activeTint,
      clamp(uChecked * 0.48 + uInvalid * 0.45 + sweepLight * 0.35 + ptrRim * 0.25, 0.0, 0.82)
    );

    float alpha =
      edgeRim * (0.30 * topMask + 0.08 * bottomMask) +
      innerBevel * (0.08 * topMask + 0.03 * bottomMask) +
      ptrRim * 0.42 +
      ptrSheen * 0.45 +
      sweepLight * 0.38 +
      edgeRim * uChecked * 0.26;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92) * mask * uOpacity);
  }
`;

const radioGlass = {
  schedule: () => getSpatialGlassEngine('surface')?.schedule(),
  scheduleSync: () => getSpatialGlassEngine('surface')?.scheduleSync(),

  register(el, hostEl) {
    const core = getSpatialGlassEngine('surface');
    if (!core || !el) return null;
    return core.register(el, {
      host: hostEl || el,
      fragmentShader: RADIO_FRAGMENT_SHADER,
      defaultRadius: 12,
      minSize: 8,
      accentProps: ['--rb-primary', '--c-primary', '--sil-primary', '--sil-accent'],
      uniforms: () => ({
        uResolution: { value: vec2(20, 20) },
        uHover: { value: 0.0 },
        uChecked: { value: 0.0 },
        uInvalid: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: vec2(0.5, 0.72) },
      }),
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uChecked, u.uInvalid, u.uSweep, u.uSweepPos, u.uPointer.value]);
  },

  setHover(entry, hovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: hovered ? 1.0 : 0.0,
      duration: 0.24,
      ease: 'power2.out',
    });
  },

  setPointer(entry, nx, ny) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: nx,
      y: ny,
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  },

  setChecked(entry, active) {
    if (!entry) return;
    if (prefersReducedMotion()) {
      entry.material.uniforms.uChecked.value = active ? 1.0 : 0.0;
      entry.engine.schedule();
      return;
    }
    entry.engine.animate(entry, entry.material.uniforms.uChecked, {
      value: active ? 1.0 : 0.0,
      duration: 0.26,
      ease: 'power2.out',
    });
  },

  setInvalid(entry, invalid) {
    if (!entry) return;
    entry.material.uniforms.uInvalid.value = invalid ? 1.0 : 0.0;
    entry.engine.schedule();
  },

  pulseSweep(entry, duration = 0.44) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = -0.25;

    entry.engine.animate(entry, u.uSweepPos, {
      value: 1.25,
      duration,
      ease: 'power2.out',
    });

    entry.engine.fromTo(
      entry,
      u.uSweep,
      { value: 0 },
      {
        value: 1,
        duration: duration * 0.34,
        ease: 'power2.out',
        onComplete: () => {
          entry.engine.animate(entry, u.uSweep, {
            value: 0,
            duration: duration * 0.66,
            ease: 'power3.out',
          });
        },
      }
    );
  },
};

// ============================================================================
// 2. <sil-radio> & <sil-radio-group> STYLESHEETS
// ============================================================================

const RADIO_STYLES = /* css */ `
  ${controlSizes}
  ${SPATIAL_GLASS_TOKENS}

  :host {
    display: inline-flex;
    flex-direction: column;
    vertical-align: middle;
    box-sizing: border-box;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);

    --rb-orb: 20px;
    --rb-dot: 8.5px;
    --rb-primary: var(--sil-accent);
    --rb-soft: var(--sil-accent-soft);
    --rb-ring: var(--sil-accent);
    --rb-danger: var(--sil-color-status-danger);
  }

  :host([size="sm"]),
  :host([data-size="sm"]) {
    --rb-orb: 16px;
    --rb-dot: 7px;
  }

  :host([size="md"]),
  :host([data-size="md"]) {
    --rb-orb: 20px;
    --rb-dot: 8.5px;
  }

  :host([size="lg"]),
  :host([data-size="lg"]) {
    --rb-orb: 24px;
    --rb-dot: 10px;
  }

  :host([variant="card"]),
  :host(.card),
  :host([data-variant="cards"]) {
    display: flex;
    width: 100%;
  }

  :host([disabled]),
  :host(:state(disabled)) {
    color: var(--sil-muted);
    cursor: not-allowed;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .option-shell {
    display: inline-flex;
    flex-direction: column;
    width: auto;
  }

  :host([variant="card"]) .option-shell,
  :host(.card) .option-shell,
  :host([data-variant="cards"]) .option-shell {
    display: flex;
    width: 100%;
    padding: var(--sil-space-xs) var(--sil-space-sm);
    border-radius: var(--sil-radius-card);
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    transition: background-color 160ms ease, border-color 160ms ease;
  }

  :host([variant="card"]) .option-shell:hover,
  :host(.card) .option-shell:hover,
  :host([data-variant="cards"]) .option-shell:hover {
    border-color: var(--sil-muted);
  }

  :host([variant="card"][checked]) .option-shell,
  :host([variant="card"]:state(checked)) .option-shell,
  :host(.card[checked]) .option-shell,
  :host(.card:state(checked)) .option-shell,
  :host([data-variant="cards"][checked]) .option-shell,
  :host([data-variant="cards"]:state(checked)) .option-shell {
    border-color: var(--sil-accent);
  }

  .control {
    display: inline-flex;
    align-items: center;
    gap: var(--sil-space-xs);
    min-height: max(var(--_sil-height), var(--sil-touch-target-min));
    padding: var(--sil-space-micro) var(--sil-space-xs) var(--sil-space-micro) var(--sil-space-micro);
    border-radius: var(--_sil-radius);
    cursor: pointer;
    outline: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  }

  :host([variant="card"]) .control,
  :host(.card) .control,
  :host([data-variant="cards"]) .control {
    display: flex;
    width: 100%;
    min-height: auto;
    align-items: flex-start;
    padding: 0;
    border-radius: 8px;
  }

  :host([disabled]) .control,
  :host(:state(disabled)) .control {
    cursor: not-allowed;
    pointer-events: none;
  }

  .control:hover .orb {
    border-color: var(--sil-muted);
  }

  .control:active .orb {
    transform: translateY(1px);
  }

  .control:focus-visible .orb {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  :host([variant="card"]) .control:focus-visible,
  :host(.card) .control:focus-visible,
  :host([data-variant="cards"]) .control:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  :host([variant="card"]) .control:focus-visible .orb,
  :host(.card) .control:focus-visible .orb,
  :host([data-variant="cards"]) .control:focus-visible .orb {
    outline: none;
    box-shadow: none;
  }

  .orb {
    position: relative;
    flex: none;
    width: var(--rb-orb);
    height: var(--rb-orb);
    margin-top: 1px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    overflow: hidden;
    transition: background-color 160ms ease, border-color 160ms ease, transform 120ms ease;
  }

  .orb-fill {
    position: absolute;
    inset: 0;
    border-radius: 999px;
    background: var(--rb-soft);
    opacity: 0;
    pointer-events: none;
    transition: opacity 160ms ease;
  }

  :host([checked]) .orb,
  :host(:state(checked)) .orb {
    border-color: var(--rb-primary);
  }

  :host([disabled]) .orb,
  :host(:state(disabled)) .orb {
    background: var(--sil-canvas);
    border-color: var(--sil-line);
  }

  :host([checked]) .orb-fill,
  :host(:state(checked)) .orb-fill {
    opacity: 1;
  }

  .core-dot {
    position: relative;
    z-index: 1;
    width: var(--rb-dot);
    height: var(--rb-dot);
    border-radius: 999px;
    background: var(--rb-primary);
    transform: scale(0);
    opacity: 0;
    pointer-events: none;
    transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 140ms ease;
  }

  :host([checked]) .core-dot,
  :host(:state(checked)) .core-dot {
    transform: scale(1);
    opacity: 1;
  }

  .body {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .title-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sil-space-xs);
  }

  .label {
    font-size: var(--_sil-font-size);
    font-weight: 500;
    line-height: 1.35;
    color: var(--g-text);
  }

  .badge {
    display: none;
    padding: 0 var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    font-size: 0.7rem;
    font-weight: 600;
    background: var(--rb-soft);
    color: var(--rb-primary);
    border: 1px solid var(--rb-ring);
  }

  .badge[data-visible="true"] {
    display: inline-flex;
    align-items: center;
  }

  .description {
    display: none;
    font-size: 0.78rem;
    line-height: 1.4;
    color: var(--g-muted);
  }

  .description[data-visible="true"] {
    display: block;
  }

  .sub-options {
    display: none;
    flex-direction: column;
    gap: var(--sil-space-micro);
    margin-top: var(--sil-space-xs);
    margin-inline-start: calc(var(--rb-orb) + var(--sil-space-xs));
    padding-inline-start: var(--sil-space-xs);
    border-inline-start: 1px solid var(--g-divider);
  }

  :host(:state(has-children)) .sub-options {
    display: flex;
  }

  :host([collapsible]:not([checked]):state(has-children)) .sub-options,
  :host([collapsible]:not(:state(checked)):state(has-children)) .sub-options {
    display: none;
  }

  :host([variant="card"]) .sub-options,
  :host(.card) .sub-options,
  :host([data-variant="cards"]) .sub-options {
    margin-top: var(--sil-space-xs);
    padding-top: var(--sil-space-xs);
    border-top: 1px solid var(--g-divider);
  }

  @media (prefers-reduced-motion: reduce) {
    .control, .orb, .orb-fill, .core-dot {
      transition: none !important;
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .orb,
    :host([variant="card"]) .option-shell,
    :host(.card) .option-shell,
    :host([data-variant="cards"]) .option-shell {
      background: var(--sil-color-surface-solid);
    }
  }

  @media (forced-colors: active) {
    .orb,
    :host([variant="card"]) .control,
    :host(.card) .control,
    :host([data-variant="cards"]) .control {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
    :host([checked]) .orb,
    :host(:state(checked)) .orb {
      border-color: Highlight;
    }
    .core-dot {
      background: Highlight;
    }
  }
`;

const GROUP_STYLES = /* css */ `
  ${controlSizes}
  ${SPATIAL_GLASS_TOKENS}

  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--g-text);
    width: 100%;
    box-sizing: border-box;
    --rg-danger: var(--sil-color-status-danger);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .fieldset {
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-xs);
  }

  .group-label {
    display: none;
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--g-text);
  }

  .group-label[data-visible="true"] { justify-content: space-between; display: flex;
    display: flex;
    align-items: center;
    gap: var(--sil-space-micro);
  }

  ${REQUIRED_INDICATOR_CSS} .req-mark {
    display: none;
    color: var(--rg-danger);
  }

  :host([required]) .req-mark {
    display: inline;
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-xs);
  }

  :host([orientation="horizontal"]) .options {
    flex-direction: row;
    flex-wrap: wrap;
    gap: var(--sil-space-sm);
    align-items: flex-start;
  }

  :host([variant="cards"][orientation="horizontal"]) .options,
  :host(.cards[orientation="horizontal"]) .options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: var(--sil-space-xs);
  }

  .hint {
    display: none;
    font-size: 0.76rem;
    color: var(--g-muted);
  }

  .hint[data-visible="true"] {
    display: block;
  }

  .error {
    display: none;
    font-size: 0.76rem;
    font-weight: 500;
    color: var(--rg-danger);
  }

  .error[data-visible="true"] {
    display: block;
  }
`;

let radioSheetCache = null;
let radioGroupSheetCache = null;

function getRadioSheet() {
  if (!radioSheetCache) radioSheetCache = createSheet(RADIO_STYLES);
  return radioSheetCache;
}

function getRadioGroupSheet() {
  if (!radioGroupSheetCache) radioGroupSheetCache = createSheet(GROUP_STYLES);
  return radioGroupSheetCache;
}

// ============================================================================
// 3. <sil-radio> CUSTOM ELEMENT
// ============================================================================

/**
 * `<sil-radio>` — Optical Spatial Glass radio option for `<sil-radio-group>` or standalone selection.
 *
 * @element sil-radio
 * @slot - Custom label markup when `label` attribute is omitted.
 * @csspart control - Interactive radio wrapper.
 * @csspart orb - Circular WebGL-backed radio orb indicator.
 * @csspart dot - Animated central jewel dot.
 * @csspart label - Label container.
 * @fires sil-radio-change - Emitted when checked standalone.
 * @fires change - Standard bubbling change event when checked standalone.
 */
export class SilRadio extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'label', 'description', 'badge', 'checked', 'disabled', 'collapsible', 'size', 'variant', 'name', 'class'];
  }

  constructor() {
    super();
    this._internals = this.attachInternals ? this.attachInternals() : null;
    this._shadow = this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this._shadow, getRadioSheet(), RADIO_STYLES);

    this._shadow.innerHTML = `
      <div class="option-shell" part="shell">
        <div class="control" part="control" role="radio" aria-checked="false" tabindex="0">
          <span class="orb" part="orb" aria-hidden="true">
            <span class="orb-fill" aria-hidden="true"></span>
            <span class="core-dot" part="dot"></span>
          </span>
          <span class="body">
            <span class="title-line">
              <span class="label" part="label"><slot><span class="label-text"></span></slot></span>
              <span class="badge"></span>
            </span>
            <span class="description"></span>
          </span>
        </div>
        <div class="sub-options" part="children">
          <slot name="children"></slot>
        </div>
      </div>
    `;

    this._control = this._shadow.querySelector('.control');
    this._orb = this._shadow.querySelector('.orb');
    this._dot = this._shadow.querySelector('.core-dot');
    this._labelText = this._shadow.querySelector('.label-text'); this._reqIndicator = this._shadow.querySelector('.req-indicator');
    this._badgeEl = this._shadow.querySelector('.badge');
    this._descEl = this._shadow.querySelector('.description');
    this._subOptions = this._shadow.querySelector('.sub-options');
    this._defaultSlot = this._shadow.querySelector('slot:not([name])');
    this._childrenSlot = this._shadow.querySelector('slot[name="children"]');

    this._onSubClick = (e) => e.stopPropagation();
    this._onSubKeyDown = (e) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
        e.stopPropagation();
      }
    };
    this._onSlotMutation = () => {
      this._projectChildCheckboxes();
      this._syncChildCheckboxes();
    };

    this._glassEntry = null;

    this._onClick = (e) => {
      e.preventDefault();
      if (this.isEffectivelyDisabled()) return;
      const group = this.closest('sil-radio-group');
      if (group) {
        this.dispatchEvent(new CustomEvent('sil-radio-select-request', {
          bubbles: true,
          composed: true,
          detail: { radio: this },
        }));
      } else if (!this.checked) {
        this.checked = true;
        if (this.name) {
          const root = this.getRootNode();
          if (root && root.querySelectorAll) {
            root.querySelectorAll(`sil-radio[name="${CSS.escape(this.name)}"]`).forEach((other) => {
              if (other !== this && !other.closest('sil-radio-group')) other.checked = false;
            });
          }
        }
        this._pulseSelect();
        this.dispatchEvent(new CustomEvent('sil-radio-change', {
          bubbles: true,
          composed: true,
          detail: { value: this.value, checked: true },
        }));
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      }
    };

    this._onKeyDown = (e) => {
      if (this.closest('sil-radio-group')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this._onClick(e);
      }
    };

    this._onPointerEnter = () => {
      if (this.isEffectivelyDisabled()) return;
      radioGlass.setHover(this._glassEntry, true);
    };

    this._onPointerMove = (e) => {
      if (this.isEffectivelyDisabled() || !this._glassEntry) return;
      const rect = this._orb.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = 1.0 - (e.clientY - rect.top) / rect.height;
        radioGlass.setPointer(this._glassEntry, nx, ny);
      }
    };

    this._onPointerLeave = () => {
      radioGlass.setHover(this._glassEntry, false);
      radioGlass.setPointer(this._glassEntry, 0.5, 0.72);
    };

    this._onPointerDown = () => {
      if (this.isEffectivelyDisabled() || prefersReducedMotion()) return;
      gsap.to(this._orb, {
        scale: 0.88,
        duration: 0.1 / getMotionSpeed(this),
        ease: 'power2.out',
        onUpdate: radioGlass.scheduleSync,
      });
    };

    this._onPointerUp = () => {
      if (prefersReducedMotion()) return;
      gsap.to(this._orb, {
        scale: 1,
        duration: 0.36 / getMotionSpeed(this),
        ease: 'elastic.out(1.1, 0.5)',
        onUpdate: radioGlass.scheduleSync,
      });
    };

    this._onFocus = () => {
      this.dispatchEvent(new CustomEvent('sil-radio-focus', {
        bubbles: true,
        composed: true,
        detail: { radio: this },
      }));
    };
  }

  get value() { return this.getAttribute('value') ?? ''; }
  set value(v) {
    if (v === null || v === undefined) this.removeAttribute('value');
    else this.setAttribute('value', String(v));
  }

  get name() { return this.getAttribute('name') ?? ''; }
  set name(v) {
    if (v === null || v === undefined) this.removeAttribute('name');
    else this.setAttribute('name', String(v));
  }

  get label() { return this.getAttribute('label') ?? ''; }
  set label(v) {
    if (v === null || v === undefined) this.removeAttribute('label');
    else this.setAttribute('label', String(v));
  }

  get description() { return this.getAttribute('description') ?? ''; }
  set description(v) {
    if (v === null || v === undefined) this.removeAttribute('description');
    else this.setAttribute('description', String(v));
  }

  get badge() { return this.getAttribute('badge') ?? ''; }
  set badge(v) {
    if (v === null || v === undefined) this.removeAttribute('badge');
    else this.setAttribute('badge', String(v));
  }

  get checked() { return this.hasAttribute('checked'); }
  set checked(v) {
    if (v) this.setAttribute('checked', '');
    else this.removeAttribute('checked');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) {
    if (v) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  get size() { return this.getAttribute('size') ?? 'md'; }
  set size(v) { this.setAttribute('size', v || 'md'); }

  get collapsible() { return this.hasAttribute('collapsible'); }
  set collapsible(v) {
    if (v) this.setAttribute('collapsible', '');
    else this.removeAttribute('collapsible');
  }

  /** Direct child `<sil-checkbox>` elements nested inside this radio option. */
  get childCheckboxes() {
    return Array.from(this.children).filter((el) => el.tagName === 'SIL-CHECKBOX');
  }

  /** Values of checked child `<sil-checkbox>` controls (empty array when parent radio is unchecked). */
  get childValues() {
    if (!this.checked) return [];
    return this.childCheckboxes
      .filter((cb) => cb.checked && !cb.disabled)
      .map((cb) => cb.value || cb.label);
  }

  get variant() {
    return this.getAttribute('variant') === 'card' || this.classList.contains('card') ? 'card' : 'default';
  }
  set variant(v) { this.setAttribute('variant', v || 'default'); }

  isEffectivelyDisabled() {
    if (this.disabled) return true;
    const group = this.closest('sil-radio-group');
    return Boolean(group && (group.disabled || group._formDisabled));
  }

  setRovingTabIndex(active) {
    this._control.tabIndex = active && !this.isEffectivelyDisabled() ? 0 : -1;
  }

  focusOption() {
    this._control.focus();
  }

  _pulseSelect() {
    const speed = getMotionSpeed(this);
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        this._orb,
        { scale: 0.86 },
        {
          scale: 1,
          duration: 0.38 / speed,
          ease: 'elastic.out(1.15, 0.48)',
          onUpdate: radioGlass.scheduleSync,
        }
      );
      radioGlass.pulseSweep(this._glassEntry, 0.44 / speed);
    }
  }

  connectedCallback() {
    for (const prop of ['value', 'name', 'label', 'description', 'badge', 'checked', 'disabled', 'collapsible', 'size', 'variant']) {
      upgradeProperty(this, prop);
    }

    this._control.addEventListener('click', this._onClick);
    this._control.addEventListener('keydown', this._onKeyDown);
    this._control.addEventListener('pointerenter', this._onPointerEnter);
    this._orb.addEventListener('pointermove', this._onPointerMove);
    this._control.addEventListener('pointerleave', this._onPointerLeave);
    this._control.addEventListener('pointerdown', this._onPointerDown);
    this._control.addEventListener('pointerup', this._onPointerUp);
    this._control.addEventListener('pointercancel', this._onPointerUp);
    this._control.addEventListener('focus', this._onFocus);
    this._subOptions.addEventListener('click', this._onSubClick);
    this._subOptions.addEventListener('keydown', this._onSubKeyDown);
    this._defaultSlot.addEventListener('slotchange', this._onSlotMutation);
    this._childrenSlot.addEventListener('slotchange', this._onSlotMutation);

    this._projectChildCheckboxes();
    this._syncText();

    if (isBrowser) {
      this._glassEntry = radioGlass.register(this._orb, this);
    }
    this._syncState();
  }

  disconnectedCallback() {
    this._control.removeEventListener('click', this._onClick);
    this._control.removeEventListener('keydown', this._onKeyDown);
    this._control.removeEventListener('pointerenter', this._onPointerEnter);
    this._orb.removeEventListener('pointermove', this._onPointerMove);
    this._control.removeEventListener('pointerleave', this._onPointerLeave);
    this._control.removeEventListener('pointerdown', this._onPointerDown);
    this._control.removeEventListener('pointerup', this._onPointerUp);
    this._control.removeEventListener('pointercancel', this._onPointerUp);
    this._control.removeEventListener('focus', this._onFocus);
    this._subOptions.removeEventListener('click', this._onSubClick);
    this._subOptions.removeEventListener('keydown', this._onSubKeyDown);
    this._defaultSlot.removeEventListener('slotchange', this._onSlotMutation);
    this._childrenSlot.removeEventListener('slotchange', this._onSlotMutation);

    gsap.killTweensOf(this._orb);
    radioGlass.unregister(this._glassEntry);
    this._glassEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'label' || name === 'description' || name === 'badge' || name === 'value') {
      this._syncText();
    } else if (name === 'checked' || name === 'disabled') {
      this._syncState();
    }
  }

  _setCustomState(name, active) {
    if (!this._internals?.states) return;
    if (active) this._internals.states.add(name);
    else this._internals.states.delete(name);
  }

  _syncText() {
    if (this._labelText) {
      this._labelText.textContent = this.label || '';
    }
    const desc = this.description;
    this._descEl.textContent = desc;
    this._descEl.dataset.visible = desc ? 'true' : 'false';

    const badge = this.badge;
    this._badgeEl.textContent = badge;
    this._badgeEl.dataset.visible = badge ? 'true' : 'false';
  }

  _projectChildCheckboxes() {
    const children = this.childCheckboxes;
    for (const cb of children) {
      if (cb.getAttribute('slot') !== 'children') {
        cb.setAttribute('slot', 'children');
      }
    }
    this._setCustomState('has-children', children.length > 0);
  }

  _syncChildCheckboxes() {
    const active = this.checked && !this.isEffectivelyDisabled();
    const children = this.childCheckboxes;
    this._setCustomState('has-children', children.length > 0);
    for (const cb of children) {
      if (active) {
        if (cb.dataset.radioLocked === 'true') {
          cb.disabled = false;
          delete cb.dataset.radioLocked;
        }
      } else {
        if (!cb.disabled) {
          cb.dataset.radioLocked = 'true';
          cb.disabled = true;
        }
      }
    }
  }

  _syncState() {
    const isChecked = this.checked;
    const isDisabled = this.isEffectivelyDisabled();

    this._setCustomState('checked', isChecked);
    this._setCustomState('disabled', isDisabled);
    this._syncChildCheckboxes();

    this._control.setAttribute('aria-checked', isChecked ? 'true' : 'false');
    if (isDisabled) this._control.setAttribute('aria-disabled', 'true');
    else this._control.removeAttribute('aria-disabled');

    if (this._internals) {
      try {
        this._internals.ariaChecked = isChecked ? 'true' : 'false';
        this._internals.ariaDisabled = isDisabled ? 'true' : 'false';
      } catch (_) { }
    }

    if (this._glassEntry) {
      this._glassEntry.color = '';
      radioGlass.setChecked(this._glassEntry, isChecked);
    }
  }
}

// ============================================================================
// 4. <sil-radio-group> FORM-ASSOCIATED RADIOGROUP
// ============================================================================

/**
 * `<sil-radio-group>` — Form-associated WAI-ARIA radiogroup managing `<sil-radio>`
 * options with roving tabindex, arrow-key wraparound, `default` / `cards`
 * layouts, and native constraint validation.
 *
 * @element sil-radio-group
 * @slot - Child `<sil-radio>` options.
 * @fires sil-radio-change - Emitted when selected value changes (`{ value, previousValue, selectedOption }`).
 * @fires change - Native-compatible bubbling change event.
 */
export class SilRadioGroup extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'value', 'label', 'hint', 'error', 'required', 'required-indicator', 'disabled', 'orientation', 'size', 'variant', 'speed', 'class'];
  }

  constructor() {
    super();
    this._internals = this.attachInternals ? this.attachInternals() : null;
    this._shadow = this.attachShadow({ mode: 'open' });
    applyStyles(this._shadow, getRadioGroupSheet(), GROUP_STYLES);

    this._shadow.innerHTML = `
      <div class="fieldset">
        <div class="group-label" part="label"><span class="label-text"></span><span class="req-indicator" part="required-indicator" aria-hidden="true" hidden></span></div>
        <div class="options" part="options" role="radiogroup">
          <slot></slot>
        </div>
        <div class="hint" id="sil-rg-hint"></div>
        <div class="error" id="sil-rg-err" role="alert"></div>
      </div>
    `;

    this._labelWrap = this._shadow.querySelector('.group-label');
    this._labelText = this._shadow.querySelector('.label-text'); this._reqIndicator = this._shadow.querySelector('.req-indicator');
    this._optionsEl = this._shadow.querySelector('.options');
    this._hintEl = this._shadow.querySelector('.hint');
    this._errorEl = this._shadow.querySelector('.error');
    this._slot = this._shadow.querySelector('slot');

    this._customError = '';
    this._initialValue = null;
    this._syncing = false;

    this._onSelectRequest = (e) => {
      const radio = e.detail?.radio;
      if (!radio || this.disabled || radio.isEffectivelyDisabled()) return;
      e.stopPropagation();
      this._selectOption(radio, true);
    };

    this._onSlotChange = () => {
      if (this._initialValue === null) {
        this._captureInitialValue();
      }
      this._propagateSettings();
      this._syncSelectionFromValue();
      this._updateRovingTabIndex();
      this._updateFormState();
    };

    this._onKeyDown = (e) => {
      const enabled = this._getRadios().filter((r) => !r.isEffectivelyDisabled());
      if (!enabled.length) return;
      const current = enabled.find((r) => r === document.activeElement)
        || enabled.find((r) => r.checked)
        || enabled[0];
      const idx = Math.max(0, enabled.indexOf(current));
      const isRtl = this.orientation === 'horizontal'
        && isBrowser
        && getComputedStyle(this).direction === 'rtl';

      let target = null;
      if (e.key === 'ArrowDown' || e.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) {
        e.preventDefault();
        target = enabled[(idx + 1) % enabled.length];
      } else if (e.key === 'ArrowUp' || e.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) {
        e.preventDefault();
        target = enabled[(idx - 1 + enabled.length) % enabled.length];
      } else if (e.key === 'Home') {
        e.preventDefault();
        target = enabled[0];
      } else if (e.key === 'End') {
        e.preventDefault();
        target = enabled[enabled.length - 1];
      } else if (e.key === ' ' && current && !current.checked) {
        e.preventDefault();
        this._selectOption(current, true);
        return;
      }

      if (target) {
        target.focusOption();
        this._selectOption(target, true);
      }
    };
  }

  get name() { return this.getAttribute('name') ?? ''; }
  set name(v) {
    if (v === null || v === undefined) this.removeAttribute('name');
    else this.setAttribute('name', String(v));
  }

  get value() { return this.getAttribute('value') ?? ''; }
  set value(v) {
    if (v === null || v === undefined || v === '') this.removeAttribute('value');
    else this.setAttribute('value', String(v));
  }

  get label() { return this.getAttribute('label') ?? ''; }
  set label(v) {
    if (v === null || v === undefined) this.removeAttribute('label');
    else this.setAttribute('label', String(v));
  }

  get hint() { return this.getAttribute('hint') ?? ''; }
  set hint(v) {
    if (v === null || v === undefined) this.removeAttribute('hint');
    else this.setAttribute('hint', String(v));
  }

  get error() { return this.getAttribute('error') ?? ''; }
  set error(v) {
    if (v === null || v === undefined) this.removeAttribute('error');
    else this.setAttribute('error', String(v));
  }

  get required() { return this.hasAttribute('required'); }
  set required(v) {
    if (v) this.setAttribute('required', '');
    else this.removeAttribute('required');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) {
    if (v) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  get orientation() { return this.getAttribute('orientation') ?? 'vertical'; }
  set orientation(v) { this.setAttribute('orientation', v || 'vertical'); }

  get size() { return this.getAttribute('size') ?? 'md'; }
  set size(v) { this.setAttribute('size', v || 'md'); }

  get collapsible() { return this.hasAttribute('collapsible'); }
  set collapsible(v) {
    if (v) this.setAttribute('collapsible', '');
    else this.removeAttribute('collapsible');
  }

  /** Direct child `<sil-checkbox>` elements nested inside this radio option. */
  get childCheckboxes() {
    return Array.from(this.children).filter((el) => el.tagName === 'SIL-CHECKBOX');
  }

  /** Values of checked child `<sil-checkbox>` controls (empty array when parent radio is unchecked). */
  get childValues() {
    if (!this.checked) return [];
    return this.childCheckboxes
      .filter((cb) => cb.checked && !cb.disabled)
      .map((cb) => cb.value || cb.label);
  }

  get variant() {
    return this.getAttribute('variant') === 'cards' || this.classList.contains('cards') ? 'cards' : 'default';
  }
  set variant(v) { this.setAttribute('variant', v || 'default'); }

  get validity() { return this._internals?.validity; }
  get validationMessage() { return this._internals?.validationMessage ?? ''; }

  checkValidity() {
    return this._internals ? this._internals.checkValidity() : true;
  }

  reportValidity() {
    this._syncErrorState();
    return this._internals ? this._internals.reportValidity() : true;
  }

  setCustomValidity(message = '') {
    this._customError = String(message || '');
    this._updateFormState();
  }

  connectedCallback() {
    for (const prop of ['name', 'value', 'label', 'hint', 'error', 'required', 'requiredIndicator', 'disabled', 'orientation', 'size', 'variant']) {
      upgradeProperty(this, prop);
    }

    this.addEventListener('sil-radio-select-request', this._onSelectRequest);
    this.addEventListener('keydown', this._onKeyDown);
    this._slot.addEventListener('slotchange', this._onSlotChange);

    if (this._initialValue === null) {
      this._captureInitialValue();
    }
    this._syncChrome();
    this._propagateSettings();
    this._syncSelectionFromValue();
    this._updateRovingTabIndex();
    this._updateFormState();
  }

  disconnectedCallback() {
    this.removeEventListener('sil-radio-select-request', this._onSelectRequest);
    this.removeEventListener('keydown', this._onKeyDown);
    this._slot.removeEventListener('slotchange', this._onSlotChange);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'label' || name === 'hint' || name === 'error') {
      this._syncChrome();
      this._updateFormState();
    } else if (name === 'value' && !this._syncing) {
      this._syncSelectionFromValue();
      this._updateRovingTabIndex();
      this._updateFormState();
    } else if (name === 'size' || name === 'variant' || name === 'disabled' || name === 'speed' || name === 'class') {
      this._propagateSettings();
      this._updateRovingTabIndex();
      this._updateFormState();
    } else if (name === 'required' || name === 'required-indicator') { this._syncChrome(); if (name === 'required') this._updateFormState(); } else if (name === 'orientation' || name === 'name') {
      this._updateFormState();
    }
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._propagateSettings();
    this._updateRovingTabIndex();
    this._updateFormState();
  }

  formResetCallback() {
    this._customError = '';
    const initial = this._initialValue || ''; this._syncing = true; this.value = initial; for (const r of this._getRadios()) r.checked = Boolean(initial && r.value === initial); this._syncing = false;
    // reset selection synced above
    this._updateRovingTabIndex();
    this._updateFormState();
  }

  _captureInitialValue() {
    if (this.hasAttribute('value')) {
      this._initialValue = this.getAttribute('value') ?? '';
    } else {
      const initialChecked = this._getRadios().find((r) => r.hasAttribute('checked'));
      this._initialValue = initialChecked ? (initialChecked.value || initialChecked.label) : '';
      if (this._initialValue) {
        this._syncing = true;
        this.value = this._initialValue;
        this._syncing = false;
      }
    }
  }

  _getRadios() {
    const radios = Array.from(this.querySelectorAll('sil-radio'));
    if (typeof customElements !== 'undefined' && typeof customElements.upgrade === 'function') {
      for (const r of radios) {
        if (typeof r._syncState !== 'function') customElements.upgrade(r);
      }
    }
    return radios;
  }

  _propagateSettings() {
    const size = this.size || 'md';
    const variant = this.variant || 'default';
    const speed = this.getAttribute('speed');
    for (const r of this._getRadios()) {
      r.dataset.size = size;
      if (!r.hasAttribute('variant') && !r.classList.contains('card')) {
        r.dataset.variant = variant;
      }
      if (speed !== null) r.setAttribute('speed', speed);
      else r.removeAttribute('speed');
      r._syncState();
    }
  }

  _syncSelectionFromValue() {
    const val = this.value;
    const radios = this._getRadios();
    let matched = null;
    if (val) {
      matched = radios.find((r) => r.value === val) || null;
    } else {
      matched = radios.find((r) => r.checked) || null;
      if (matched) {
        this._syncing = true;
        this.value = matched.value;
        this._syncing = false;
      }
    }

    this._syncing = true;
    for (const r of radios) {
      r.checked = r === matched;
    }
    this._syncing = false;
  }

  _updateRovingTabIndex() {
    const radios = this._getRadios();
    if (!radios.length) return;
    const target = radios.find((r) => r.checked && !r.isEffectivelyDisabled())
      || radios.find((r) => !r.isEffectivelyDisabled());
    for (const r of radios) {
      r.setRovingTabIndex(r === target);
    }
  }

  _selectOption(radio, emit) {
    const prev = this.value;
    const nextVal = radio.value;
    if (prev === nextVal && radio.checked) return;

    this._syncing = true;
    this.value = nextVal;
    for (const r of this._getRadios()) {
      r.checked = r === radio;
    }
    this._syncing = false;

    radio._pulseSelect();
    this._updateRovingTabIndex();
    this._updateFormState();

    if (emit) {
      this.dispatchEvent(new CustomEvent('sil-radio-change', {
        bubbles: true,
        composed: true,
        detail: { value: nextVal, previousValue: prev, selectedOption: radio },
      }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
  }

  _syncChrome() {
    const label = this.label;
    this._labelText.textContent = label; syncRequiredIndicator(this, this._reqIndicator);
    this._labelWrap.dataset.visible = (label || !this._reqIndicator.hidden) ? 'true' : 'false';
    if (label) this._optionsEl.setAttribute('aria-label', label);
    else this._optionsEl.removeAttribute('aria-label');

    const hint = this.hint;
    this._hintEl.textContent = hint;
    this._hintEl.dataset.visible = hint ? 'true' : 'false';
  }

  _syncErrorState() {
    const externalError = this.error;
    const msg = externalError || this._customError || (this._internals?.validationMessage ?? '');
    const showInvalid = Boolean(externalError || (this._internals && !this._internals.validity.valid));
    if (this._internals?.states) {
      if (showInvalid) this._internals.states.add('invalid');
      else this._internals.states.delete('invalid');
    }
    if (showInvalid) {
      this.setAttribute('invalid', '');
      this._optionsEl.setAttribute('aria-invalid', 'true');
      if (msg) this._optionsEl.setAttribute('aria-describedby', 'sil-rg-err');
      else if (this.hint) this._optionsEl.setAttribute('aria-describedby', 'sil-rg-hint');
      else this._optionsEl.removeAttribute('aria-describedby');
    } else {
      this.removeAttribute('invalid');
      this._optionsEl.removeAttribute('aria-invalid');
      if (this.hint) this._optionsEl.setAttribute('aria-describedby', 'sil-rg-hint');
      else this._optionsEl.removeAttribute('aria-describedby');
    }

    this._errorEl.textContent = showInvalid ? msg : '';
    this._errorEl.dataset.visible = (showInvalid && msg) ? 'true' : 'false';

    for (const r of this._getRadios()) {
      if (r._glassEntry) radioGlass.setInvalid(r._glassEntry, showInvalid);
    }
  }

  _updateFormState() {
    if (this._internals) {
      this._internals.setFormValue(this.value ? this.value : null);
      if (this._customError) {
        this._internals.setValidity({ customError: true }, this._customError, this._optionsEl);
      } else if (this.required && !this.value) {
        this._internals.setValidity({ valueMissing: true }, 'Please select an option.', this._optionsEl);
      } else {
        this._internals.setValidity({});
      }
    }
    this._syncErrorState();
  }
}

export function defineRadio() {
  if (typeof customElements !== 'undefined') {
    if (!customElements.get('sil-radio')) {
      customElements.define('sil-radio', SilRadio);
    }
    if (!customElements.get('sil-radio-group')) {
      customElements.define('sil-radio-group', SilRadioGroup);
    }
  }
}

defineAttributeProperties(SilRadio, {
  "class": {
    "attribute": "class",
    "type": "string"
  }
});
defineAttributeProperties(SilRadioGroup, {
  "requiredIndicator": {
    "attribute": "required-indicator",
    "type": "string"
  },
  "speed": {
    "attribute": "speed",
    "type": "string"
  },
  "class": {
    "attribute": "class",
    "type": "string"
  }
});
