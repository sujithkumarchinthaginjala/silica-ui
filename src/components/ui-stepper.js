/**
 * @file ui-stepper.js
 * @description Standalone, repo-ready ES module for the Optical Stepper Deck
 * (<ui-stepper>, <ui-step>, <ui-step-panel>).
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM + adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state())
 * - Public ::part() & --ui-* OKLCH Design Token Surface
 * - SSR-safe lifecycle (zero top-level DOM/WebGL access)
 * - Three.js Scissor-Tested Optical Refraction Engine (with CSS glass fallback)
 * - GSAP Optical Liquid-Crystal Kinematics (with reduced-motion support)
 * - WAI-ARIA Navigation + Roving Tabindex Keyboard Support
 */

import * as THREE from 'three';
import gsap from 'gsap';
import {
  HTMLElementBase,
  upgradeProperty as upgrade,
  isBrowser,
  prefersReducedMotion,
  createSheet,
  applyStyles,
  SPATIAL_GLSL_SDF,
  getSpatialGlassEngine
} from './spatial-glass.js';

// ============================================================================
// 1. COMPONENT-LEVEL OPTICAL GLASS SHADER & DIRECTIONAL SWEEP EFFECT
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uSize;
  uniform float uDark;
  uniform float uRadius;
  uniform float uSweep;
  uniform float uDir;
  uniform float uVert;
  uniform float uOpacity;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}

  void main() {
    vec2 halfSize = uSize * 0.5;
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundedBox(p, halfSize, uRadius);

    // Anti-aliased outer mask
    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (alphaMask <= 0.001) discard;

    // Fresnel edge bevel
    float edgeDist = clamp(-d, 0.0, 18.0);
    float bevel = exp(-edgeDist * 0.38);
    float rimLine = 1.0 - smoothstep(0.0, 1.35, abs(d + 0.75));

    // Top studio specular gradient
    float topGrad = smoothstep(0.0, 1.0, vUv.y);
    float caustic = pow(topGrad, 2.2) * 0.22;

    // Directional refraction sweep band (horizontal or vertical)
    float axisCoord = mix(vUv.x, 1.0 - vUv.y, uVert);
    float slant = mix((vUv.y - 0.5) * 0.16, (vUv.x - 0.5) * 0.16, uVert);
    float sweepCoord = mix(axisCoord + slant, 1.0 - (axisCoord + slant), step(0.0, -uDir));
    float sweepPos = mix(-0.25, 1.25, uSweep);
    float sweepBand = exp(-pow((sweepCoord - sweepPos) * 5.2, 2.0)) * sin(uSweep * 3.14159265);

    // Base glass tint (Light vs Dark)
    vec3 lightGlass = vec3(1.0, 1.0, 1.0);
    vec3 darkGlass  = vec3(0.14, 0.16, 0.20);
    vec3 baseCol = mix(lightGlass, darkGlass, uDark);

    // Accent chromatic rim scatter
    vec3 rimCol = mix(vec3(1.0), uAccent, 0.28);
    vec3 sweepCol = mix(vec3(1.0), uAccent, 0.35);

    vec3 col = baseCol;
    col += rimCol * bevel * mix(0.24, 0.18, uDark);
    col += vec3(1.0) * caustic * mix(0.45, 0.18, uDark);
    col += sweepCol * sweepBand * mix(0.42, 0.32, uDark);
    col = mix(col, rimCol, rimLine * mix(0.62, 0.48, uDark));

    float baseAlpha = mix(0.08, 0.12, uDark);
    float finalAlpha = clamp((baseAlpha + bevel * 0.22 + rimLine * 0.38 + sweepBand * 0.26) * alphaMask * uOpacity, 0.0, 0.92);

    gl_FragColor = vec4(col, finalAlpha);
  }
`;

  const stepperItems = new Map();

    const glassEngine = {
      schedule() {
        getSpatialGlassEngine('surface')?.schedule();
      },

        scheduleSync() {
          getSpatialGlassEngine('surface')?.scheduleSync();
        },

    register(id, element, host) {
      if (stepperItems.has(id)) return stepperItems.get(id);
      const core = getSpatialGlassEngine('surface');
      if (!core || !element) return null;

        const entry = core.register(element, {
          host,
          fragmentShader: FRAGMENT_SHADER,
          defaultRadius: 8,
          minSize: 2,
          accentProps: ['--_primary', '--ui-primary'],
          defaultAccent: 'oklch(0.479254 0.201039 271.0724)',
          uniforms: () => ({
            uSize: { value: new THREE.Vector2(100, 44) },
            uDark: { value: core.isDark ? 1.0 : 0.0 },
            uSweep: { value: 0.0 },
            uDir: { value: 1.0 },
            uVert: { value: 0.0 }
          })
        });

      if (entry) {
        stepperItems.set(id, entry);
      }
      return entry;
  },

  triggerSweep(id, direction = 1, duration = 0.46, isVert = false) {
    const entry = stepperItems.get(id);
    if (!entry || prefersReducedMotion()) return;
      const u = entry.material.uniforms;
      gsap.killTweensOf(u.uSweep);
      u.uDir.value = direction >= 0 ? 1.0 : -1.0;
      u.uVert.value = isVert ? 1.0 : 0.0;
      u.uSweep.value = 0.0;
      entry.engine.animate(entry, u.uSweep, {
        value: 1.0,
        duration,
        ease: 'power2.out'
      });
  },

  unregister(id) {
    const entry = stepperItems.get(id);
    if (!entry) return;
    stepperItems.delete(id);
    entry.engine.unregister(entry, [entry.material.uniforms.uSweep]);
  }
};
let instanceCounter = 0;

// ============================================================================
// 3. <ui-step> CHILD COMPONENT
// ============================================================================

const STEP_STYLES = /* css */ `
  :host {
    display: none;
  }
`;

const stepSheet = createSheet(STEP_STYLES);

/**
 * @tag ui-step
 * @summary Declarative step definition inside <ui-stepper>.
 * @fires {CustomEvent} ui-step-update - Reflected step metadata or state changed.
 *
 * @attr {string} label - Primary title of the step (always visible on the plate).
 * @attr {string} description - Secondary subtitle displayed in md/lg tiers.
 * @attr {string} step-id - Optional unique identifier for programmatic lookup.
 * @attr {'pending'|'active'|'completed'|'error'|'disabled'} status - Explicit visual state override.
 * @attr {boolean} disabled - Prevents user selection of this step.
 * @attr {boolean} error - Marks the step with an error state and micro-glyph.
 * @prop {string} label - Reflected title.
 * @prop {string} description - Reflected subtitle.
 * @prop {string} stepId - Reflected identifier.
 * @prop {string} status - Reflected visual state.
 * @prop {boolean} disabled - Reflected disabled state.
 * @prop {boolean} error - Reflected error state.
 * @prop {boolean} completed - Reflected completion state.
 * @attr {boolean} completed - Marks the step as completed with an animated checkmark.
 */
export class UiStep extends HTMLElementBase {
  static get observedAttributes() {
    return ['label', 'description', 'step-id', 'status', 'disabled', 'error', 'completed'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
  }

  connectedCallback() {
    for (const prop of ['label', 'description', 'stepId', 'status', 'disabled', 'error', 'completed']) upgrade(this, prop);
    applyStyles(this.shadowRoot, stepSheet, STEP_STYLES);
    this._syncStates();
    this._notifyParent();
  }

  attributeChangedCallback(name, oldValue, value) {
    this._syncStates();
    this._notifyParent();
    if (oldValue !== value && this.isConnected) this.dispatchEvent(new CustomEvent('ui-step-update', { detail: { stepId: this.stepId, attribute: name, value }, bubbles: true, composed: true }));
  }

  get status() { return this.getAttribute('status') || 'pending'; }
  set status(value) { this.setAttribute('status', String(value)); }

  get label() {
    return this.getAttribute('label') || this.textContent.trim() || 'Step';
  }
  set label(val) {
    this.setAttribute('label', String(val ?? ''));
  }

  get description() {
    return this.getAttribute('description') || '';
  }
  set description(val) {
    if (val) this.setAttribute('description', String(val));
    else this.removeAttribute('description');
  }

  get stepId() {
    return this.getAttribute('step-id') || '';
  }
  set stepId(val) {
    if (val) this.setAttribute('step-id', String(val));
    else this.removeAttribute('step-id');
  }

  get disabled() {
    return this.hasAttribute('disabled') || this.getAttribute('status') === 'disabled';
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get error() {
    return this.hasAttribute('error') || this.getAttribute('status') === 'error';
  }
  set error(val) {
    this.toggleAttribute('error', Boolean(val));
  }

  get completed() {
    return this.hasAttribute('completed') || this.getAttribute('status') === 'completed';
  }
  set completed(val) {
    this.toggleAttribute('completed', Boolean(val));
  }

  _syncStates() {
    if (!this._internals || !this._internals.states) return;
    const states = this._internals.states;
    const toggle = (name, on) => (on ? states.add(name) : states.delete(name));
    toggle('disabled', this.disabled);
    toggle('error', this.error);
    toggle('completed', this.completed);
  }

  _notifyParent() {
    const stepper = this.closest('ui-stepper');
    if (stepper && typeof stepper._scheduleSync === 'function') {
      stepper._scheduleSync();
    }
  }
}

// ============================================================================
// 4. <ui-step-panel> CONTENT STAGE PANEL
// ============================================================================

const PANEL_STYLES = /* css */ `
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--ui-font-sans, 'Liter', system-ui, sans-serif);
    color: var(--_text, var(--ui-text, oklch(0.18 0.01 250)));
  }

  :host([hidden]) {
    display: none;
  }

  .panel-inner {
    box-sizing: border-box;
    width: 100%;
  }
`;

const panelSheet = createSheet(PANEL_STYLES);

/**
 * @tag ui-step-panel
 * @summary Content container paired with a corresponding <ui-step> by index or `step-id`.
 *
 * @slot - Content rendered inside the frosted optical glass stage when the paired step is active.
 * @attr {string} step-id - Optional identifier matching a <ui-step step-id="...">.
 * @prop {string} stepId - Reflected matching identifier.
 * @csspart content - Inner wrapper around the slotted panel content.
 */
export class UiStepPanel extends HTMLElementBase {
  static get observedAttributes() {
    return ['step-id'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
  }

  connectedCallback() {
    upgrade(this, 'stepId');
    applyStyles(this.shadowRoot, panelSheet, PANEL_STYLES);
    if (!this.shadowRoot.querySelector('.panel-inner')) {
      const wrap = document.createElement('div');
      wrap.className = 'panel-inner';
      wrap.setAttribute('part', 'content');
      wrap.appendChild(document.createElement('slot'));
      this.shadowRoot.appendChild(wrap);
    }
    this.setAttribute('role', 'region');
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    const stepper = this.closest('ui-stepper');
    if (stepper && typeof stepper._scheduleSync === 'function') {
      stepper._scheduleSync();
    }
  }

  attributeChangedCallback() { this.closest('ui-stepper')?._scheduleSync?.(); }

  get stepId() {
    return this.getAttribute('step-id') || '';
  }
  set stepId(val) {
    if (val) this.setAttribute('step-id', String(val));
    else this.removeAttribute('step-id');
  }
}

// ============================================================================
// 5. <ui-stepper> OPTICAL STEPPER DECK
// ============================================================================

const STEPPER_STYLES = /* css */ `
  :host {
    --_font-family: var(--ui-font-sans, var(--ui-font-family, 'Liter', system-ui, sans-serif));
    --_font-mono: var(--ui-font-mono, ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace);

    --_primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --_primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--_primary) 14%, transparent));
    --_danger: var(--ui-danger, oklch(0.60 0.20 25));
    --_danger-soft: var(--ui-danger-soft, color-mix(in oklch, var(--_danger) 14%, transparent));

    --_surface-rail: var(--ui-surface-rail, oklch(0.96 0.004 250 / 0.72));
    --_surface-stage: var(--ui-surface-stage, oklch(0.99 0.002 250 / 0.78));
    --_surface-lens: var(--ui-surface-lens, oklch(1 0 0 / 0.72));
    --_border: var(--ui-border, oklch(0.20 0.01 250 / 0.10));
    --_border-strong: var(--ui-border-strong, oklch(0.20 0.01 250 / 0.18));
    --_text: var(--ui-text, oklch(0.18 0.01 250));
    --_text-muted: var(--ui-text-muted, oklch(0.46 0.01 250));
    --_text-subtle: var(--ui-text-subtle, oklch(0.48 0.01 250));

    --_stepper-radius: var(--ui-stepper-radius, var(--ui-control-radius-md,11px));
    --_plate-radius: var(--ui-plate-radius, calc(var(--_stepper-radius) - 2px));
    --_plate-height: var(--ui-plate-height, var(--ui-control-height-md, 46px));
    --_vertical-rail-width: var(--ui-vertical-rail-width, 264px);

    display: block;
    box-sizing: border-box;
    font-family: var(--_font-family);
    color: var(--_text);
    container-type: inline-size;
    --_font-size:var(--ui-control-font-size-md,.9rem);
  }

  :host([size="sm"]) {
    --_font-size:var(--ui-control-font-size-sm,.8rem);
    --_stepper-radius:var(--ui-stepper-radius,var(--ui-control-radius-sm,9px));
    --_plate-height: var(--ui-plate-height, var(--ui-control-height-sm, 38px));
  }

  :host([size="md"]) {
    --_plate-height: var(--ui-plate-height, var(--ui-control-height-md, 46px));
  }

  :host([size="lg"]) {
    --_font-size:var(--ui-control-font-size-lg,1rem);
    --_stepper-radius:var(--ui-stepper-radius,var(--ui-control-radius-lg,12px));
    --_plate-height: var(--ui-plate-height, var(--ui-control-height-lg, 54px));
  }

  /* Automatic Dark Mode via ancestor [data-theme="dark"] or media query */
  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --_primary:var(--ui-primary,oklch(0.668762 0.174564 266.802));
    --_surface-rail: var(--ui-surface-rail, oklch(0.16 0.008 250 / 0.72));
    --_surface-stage: var(--ui-surface-stage, oklch(0.14 0.008 250 / 0.78));
    --_surface-lens: var(--ui-surface-lens, oklch(0.24 0.01 250 / 0.68));
    --_border: var(--ui-border, oklch(0.96 0.004 250 / 0.10));
    --_border-strong: var(--ui-border-strong, oklch(0.96 0.004 250 / 0.18));
    --_text: var(--ui-text, oklch(0.95 0.005 250));
    --_text-muted: var(--ui-text-muted, oklch(0.70 0.01 250));
    --_text-subtle: var(--ui-text-subtle, oklch(0.70 0.01 250));
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  /* ---- Master Deck Shell ---- */
  .deck {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  :host([orientation="vertical"]:not([layout="inline"])) .deck {
    display: grid;
    grid-template-columns: var(--_vertical-rail-width) minmax(0, 1fr);
    gap: 16px;
    align-items: start;
  }

  @container (max-width: 680px) {
    :host([orientation="vertical"]:not([layout="inline"])) .deck {
      grid-template-columns: 1fr;
    }
  }

  /* ---- Recessed Optical Rail ---- */
  .rail-nav {
    position: relative;
    background: var(--_surface-rail);
    border: 1px solid var(--_border);
    border-radius: var(--_stepper-radius);
    padding: 4px;
    backdrop-filter: blur(16px) saturate(140%);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    overflow: hidden;
  }

  /* Continuous 2px Optical Fiber Conduit */
  .conduit-track {
    position: absolute;
    pointer-events: none;
    z-index: 2;
    background: var(--_border);
    overflow: hidden;
  }

  .conduit-fill {
    position: absolute;
    inset: 0;
    background: var(--_primary);
    transform-origin: 0 0;
  }

  /* Horizontal Conduit (Top Edge) */
  :host(:not([orientation="vertical"])) .conduit-track {
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
  }

  /* Vertical Conduit (Left Edge) */
  :host([orientation="vertical"]) .conduit-track {
    top: 0;
    bottom: 0;
    left: 0;
    width: 2px;
  }

  /* Gliding Optical Glass Lens (DOM + WebGL target) */
  .lens {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    opacity: 0;
    border-radius: var(--_plate-radius);
    pointer-events: none;
    z-index: 1;
    background: var(--_surface-lens);
    border: 1px solid var(--_border-strong);
    box-shadow:
      0 2px 10px oklch(0 0 0 / 0.06),
      inset 0 1px 0 oklch(1 0 0 / 0.45);
    transform-origin: center center;
    will-change: transform, width, height, opacity;
  }



  /* ---- Step List ---- */
  .step-list {
    position: relative;
    z-index: 2;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 4px;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  :host([orientation="vertical"]) .step-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .step-item {
    position: relative;
    min-width: 0;
  }

  /* ---- Step Plate Button ---- */
  .plate {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--_plate-height);
    padding: 6px 12px;
    border: none;
    border-radius: var(--_plate-radius);
    background: transparent;
    color: var(--_text-muted);
    font: inherit;
    text-align: start;
    cursor: pointer;
    outline: none;
    transition: color calc(.16s / var(--_speed,var(--ui-motion-speed,.8))) ease, opacity calc(.16s / var(--_speed,var(--ui-motion-speed,.8))) ease;
    -webkit-tap-highlight-color: transparent;
  }

  .plate:hover:not(:disabled) {
    color: var(--_text);
  }

  .plate:focus-visible {
    box-shadow: 0 0 0 2px var(--_primary);
  }

  .plate[aria-current="step"] {
    color: var(--_text);
  }

  .plate:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  /* Tabular Monospace Index */
  .plate-index {
    flex-shrink: 0;
    font-family: var(--_font-mono);
    font-size: calc(var(--_font-size) * .8);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
    color: var(--_text-subtle);
    transition: color calc(.16s / var(--_speed,var(--ui-motion-speed,.8))) ease;
  }

  .plate[aria-current="step"] .plate-index {
    color: var(--_primary);
  }

  .plate[data-status="error"] .plate-index {
    color: var(--_danger);
  }

  /* Text Stack (Always Visible) */
  .plate-meta {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
    flex: 1;
    gap: 1px;
  }

  .plate-title {
    font-size: var(--_font-size);
    font-weight: 600;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host([size="lg"]) .plate-title {
    font-size: var(--_font-size);
  }

  .plate-subtitle {
    font-size: calc(var(--_font-size) * .8);
    line-height: 1.25;
    color: var(--_text-subtle);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host([size="sm"]) .plate-subtitle {
    display: none;
  }

  /* Status Micro-Glyph */
  .plate-status {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 50%;
  }

  .glyph-ring {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    border: 1.5px solid var(--_border-strong);
  }

  .glyph-active {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--_primary);
    box-shadow: 0 0 0 3px var(--_primary-soft);
  }

  .glyph-check {
    width: 14px;
    height: 14px;
    color: var(--_primary);
  }

  .glyph-check path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .glyph-error {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--_danger-soft);
    color: var(--_danger);
    font-family: var(--_font-mono);
    font-size: calc(var(--_font-size) * .8);
    font-weight: 700;
    line-height: 1;
  }

  /* ---- Frosted Optical Glass Content Stage ---- */
  .stage {
    position: relative;
    background: var(--_surface-stage);
    border: 1px solid var(--_border);
    border-radius: var(--_stepper-radius);
    padding: 20px 24px;
    backdrop-filter: blur(16px) saturate(140%);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    min-height: 140px;
    overflow: hidden;
  }

  .stage[hidden] {
    display: none;
  }

  /* ---- Vertical Inline Accordion Slot ---- */
  .inline-panel-host {
    overflow: hidden;
    padding: 0 12px 0 34px;
  }

  .inline-panel-inner {
    margin: 4px 0 12px;
    padding: 16px 20px;
    background: var(--_surface-stage);
    border: 1px solid var(--_border);
    border-radius: var(--_plate-radius);
  }

  /* Hidden light-DOM collector for step definitions */
  .steps-collector {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .plate, .plate-index {
      transition: none;
    }
  }

  @container (max-width: 520px) {
    .step-list { display:flex; flex-direction:column; }
    .plate-title,.plate-subtitle { white-space:normal; overflow-wrap:anywhere; }
  }
  :host(:state(disabled)) .rail-nav { opacity:.5; }
  .sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  @media (forced-colors: active) {
    .plate { color:CanvasText; }
    .plate:focus-visible { outline:2px solid Highlight; outline-offset:-2px; }
    .plate[aria-current="step"] { outline:2px solid Highlight; outline-offset:-4px; }
    .plate:disabled { color:GrayText; }
    .lens { background:Canvas!important; }
    .glyph-active { background:Highlight; }
    .plate-index,.plate-title,.plate-subtitle { color:inherit; }

    .rail-nav, .stage, .lens {
      border: 1px solid CanvasText;
    }
    .conduit-fill {
      background: Highlight;
    }
  }
`;

const stepperSheet = createSheet(STEPPER_STYLES);

/**
 * @tag ui-stepper
 * @summary Low-height Optical Stepper Deck with Three.js glass lens refraction,
 * continuous 2px optical fiber conduit, and Horizontal / Vertical Split / Vertical Inline stages.
 *
 * @slot - Accepts <ui-step> definitions and corresponding <ui-step-panel> content blocks.
 *
 * @attr {number} active - Zero-based index of the currently active step (default: 0).
 * @attr {'horizontal'|'vertical'} orientation - Rail orientation (default: 'horizontal').
 * @attr {'split'|'inline'} layout - Vertical content placement: side-by-side 'split' or accordion 'inline' (default: 'split').
 * @attr {'sm'|'md'|'lg'} size - Low-height plate tier: sm (38px), md (46px), lg (54px) (default: 'md').
 * @attr {boolean} linear - When present, users cannot jump ahead past uncompleted steps.
 * @attr {number} speed - GSAP animation speed multiplier (e.g., 0.4, 0.8, 1.2; default: CSS token or 0.8).
 * @attr {string} label - Accessible aria-label for the stepper <nav> landmark.
 *
 * @attr {boolean} disabled - Disables step navigation.
 * @prop {boolean} disabled - Reflected disabled state.
 * @prop {string} label - Reflected navigation label.
 * @prop {number} active - Gets or sets the active zero-based step index.
 * @prop {'horizontal'|'vertical'} orientation - Gets or sets orientation.
 * @prop {'split'|'inline'} layout - Gets or sets vertical layout mode.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets the size tier.
 * @prop {boolean} linear - Gets or sets linear progression enforcement.
 * @prop {number} speed - Gets or sets GSAP animation speed multiplier.
 *
 * @fires {CustomEvent<{index: number, previousIndex: number, stepId: string, step: UiStep, direction: number}>} ui-step-change - Fired when the active step changes.
 * @fires {CustomEvent<{index: number, stepId: string, reason: string}>} ui-step-blocked - Fired when linear mode or disabled state blocks navigation.
 * @fires {CustomEvent<{totalSteps: number}>} ui-complete - Fired when calling next() past the final step.
 *
 * @csspart rail - Recessed optical glass rail container.
 * @csspart conduit - Continuous 2px optical fiber track.
 * @csspart conduit-fill - Animated luminous progress fill inside the conduit.
 * @csspart lens - Gliding optical glass lens element tracked by Three.js.
 * @csspart plate - Individual step plate button.
 * @csspart index - Tabular monospace step index (01, 02...).
 * @csspart title - Always-visible step title.
 * @csspart subtitle - Secondary step description (visible in md/lg).
 * @csspart status - Right-aligned status micro-glyph container.
 * @csspart stage - Frosted optical glass content panel stage.
 *
 * @cssprop [--ui-primary=oklch(0.479254 0.201039 271.0724)] - Active primary accent token.
 * @cssprop [--ui-font-sans=Liter] - Inherited library font.
 * @cssprop [--ui-motion-speed=0.8] - Inherited motion multiplier.
 * @cssprop [--ui-control-height-sm=38px] - Small plate height.
 * @cssprop [--ui-control-height-md=46px] - Medium plate height.
 * @cssprop [--ui-control-height-lg=54px] - Large plate height.
 * @cssprop [--ui-danger=oklch(0.60 0.20 25)] - Error state accent token.
 * @cssprop [--ui-surface-rail] - Recessed rail glass background.
 * @cssprop [--ui-surface-stage] - Frosted content stage background.
 * @cssprop [--ui-plate-height=46px] - Height of each step plate.
 * @cssprop [--ui-vertical-rail-width=264px] - Width of the vertical left spine in split layout.
 */
export class UiStepper extends HTMLElementBase {
  static get observedAttributes() {
    return ['active', 'orientation', 'layout', 'size', 'linear', 'speed', 'label', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._instanceId = `ui-stepper-${++instanceCounter}`;
    this._activeIndex = 0;
    this._prevIndex = 0;
    this._steps = [];
    this._panels = [];
    this._plateButtons = [];
    this._syncQueued = false;
    this._resizeObserver = null;
    this._slotObserver = null;
    this._lensInitialized = false;
    this._lensTween = null;
    this._activePanelEl = null;
    this._frames = new Set();
    this._reflecting = false;
  }

  connectedCallback() {
    applyStyles(this.shadowRoot, stepperSheet, STEPPER_STYLES);
    this._buildDom();

    // Lazy property upgrade guard (React 19 / Angular / Vue interop)
    for (const prop of ['orientation', 'layout', 'size', 'linear', 'speed', 'label', 'disabled', 'active']) {
      this._upgradeProperty(prop);
    }

    if (!this.hasAttribute('size')) this.setAttribute('size', 'md');
    if (!this.hasAttribute('orientation')) this.setAttribute('orientation', 'horizontal');
    if (!this.hasAttribute('layout')) this.setAttribute('layout', 'split');

    if (isBrowser && 'ResizeObserver' in window) {
      this._resizeObserver = new ResizeObserver(() => {
        this._positionLens(true);
        this._updateConduit(true);
      });
      this._resizeObserver.observe(this._railNav);
    }

    this._slotObserver = new MutationObserver(records => { if (records.some(r => r.type === 'childList' || r.type === 'characterData' || ['label', 'description', 'step-id', 'status', 'disabled', 'error', 'completed'].includes(r.attributeName))) this._scheduleSync(); });
    this._slotObserver.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['label', 'description', 'step-id', 'status', 'disabled', 'error', 'completed'] });
    this._motionMedia = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    this._motionChanged = () => { this._stopMotion(); this._positionLens(true); this._updateConduit(true); glassEngine.schedule(); };
    this._motionMedia.addEventListener('change', this._motionChanged);

    this._syncFromChildren();

    // Register gliding lens with Three.js Optical Refraction Engine
    const entry = glassEngine.register(this._instanceId, this._lensEl, this);
    if (entry) {
      this._internals?.states?.add('webgl');
    } else {
      this._internals?.states?.delete('webgl');
    }
  }

  disconnectedCallback() {
    this._stopMotion();
    for (const id of this._frames) cancelAnimationFrame(id); this._frames.clear();
    this._motionMedia?.removeEventListener('change', this._motionChanged);
    glassEngine.unregister(this._instanceId);
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._slotObserver) {
      this._slotObserver.disconnect();
      this._slotObserver = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || this._reflecting) return;
    if (name === 'active') {
      if (!this._listEl || !this._steps.length) return;
      if (!this._setActiveInternal(Number(newVal), true)) this._reflectActive();
    } else if (this.isConnected && this._listEl) {
      if (name === 'label') {
        this._railNav.setAttribute('aria-label', this.label);
        return;
      }
      if (name === 'speed') {
        if (this.hasAttribute('speed')) this._deckEl.style.setProperty('--_speed', String(this.speed));
        else this._deckEl.style.removeProperty('--_speed');
        return;
      }
      this._syncCustomStates();
      if (name === 'disabled' || name === 'linear') {
        this._updateStepButtons();
        return;
      }
      this._renderSteps();
      this._syncPanels(0, true);
      this._frame(() => { this._positionLens(true); this._updateConduit(true); });
    }
  }
  _reflectActive() { this._reflecting = true; this.setAttribute('active', String(this._activeIndex)); this._reflecting = false; }
  get label() { return this.getAttribute('label') || 'Progress steps'; }
  set label(value) { this.setAttribute('label', String(value)); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }
  _frame(callback) { const id = requestAnimationFrame(() => { this._frames.delete(id); if (this.isConnected) callback(); }); this._frames.add(id); }
  _stopMotion() {
    if (this._lensTween) {
      this._lensTween.kill();
      this._lensTween = null;
    }
    gsap.killTweensOf([this._lensEl, this._conduitFill, ...this._plateButtons, ...this._panels].filter(Boolean));
    const entry = glassEngine.items.get(this._instanceId);
    entry?.sweepTween?.kill();
    for (const panel of this._panels) { panel.style.removeProperty('transform'); panel.style.removeProperty('opacity'); }
  }

  // ---- Properties ----
  get active() {
    return this._steps.length ? this._activeIndex : Math.max(0, parseInt(this.getAttribute('active'), 10) || 0);
  }
  set active(val) {
    const num = Math.max(0, parseInt(val, 10) || 0);
    if (!this._steps.length) this.setAttribute('active', String(num)); else this._setActiveInternal(num, true);
  }

  get orientation() {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }
  set orientation(val) {
    this.setAttribute('orientation', val === 'vertical' ? 'vertical' : 'horizontal');
  }

  get layout() {
    return this.getAttribute('layout') === 'inline' ? 'inline' : 'split';
  }
  set layout(val) {
    this.setAttribute('layout', val === 'inline' ? 'inline' : 'split');
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get linear() {
    return this.hasAttribute('linear');
  }
  set linear(val) {
    this.toggleAttribute('linear', Boolean(val));
  }

  get speed() {
    const s = parseFloat(this.getAttribute('speed'));
    const inherited = this.isConnected ? parseFloat(getComputedStyle(this).getPropertyValue('--ui-motion-speed')) : .8;
    return Number.isFinite(s) && s > 0 ? s : Number.isFinite(inherited) && inherited > 0 ? inherited : .8;
  }
  set speed(val) {
    const n = parseFloat(val);
    if (Number.isFinite(n) && n > 0) this.setAttribute('speed', String(n));
  }

  // ---- Public API ----
  goTo(index) {
    return this._setActiveInternal(index, true);
  }

  next() {
    const current = this._steps[this.active];
    if (!current || this.disabled || current.disabled || current.error) { this._blocked(this.active, 'error-or-disabled'); return false; }
    if (this.linear && this._steps.slice(0, this.active).some(step => step.error || !step.completed)) { this._blocked(this.active, 'linear'); return false; }
    const next = this.active + 1;
    if (next < this._steps.length && this._steps[next].disabled) { this._blocked(next, 'disabled'); return false; }
    current.completed = true;
    if (next < this._steps.length) return this._setActiveInternal(next, true);
    if (!this._completed) { this._completed = true; this.dispatchEvent(new CustomEvent('ui-complete', { detail: { totalSteps: this._steps.length }, bubbles: true, composed: true })); }
    this._scheduleSync(); return true;
  }
  _blocked(index, reason) { if (this._statusEl) this._statusEl.textContent = reason === 'linear' ? 'Complete preceding steps before continuing.' : 'This step is unavailable or needs attention.'; this.dispatchEvent(new CustomEvent('ui-step-blocked', { detail: { index, stepId: this._steps[index]?.stepId || '', reason }, bubbles: true, composed: true })); }

  prev() {
    if (this._activeIndex > 0) {
      return this._setActiveInternal(this._activeIndex - 1, true);
    }
    return false;
  }

  setStepState(index, state) {
    const step = this._steps[index];
    if (!step) return;
    step.removeAttribute('completed');
    step.removeAttribute('error');
    step.removeAttribute('disabled');
    step.removeAttribute('status');

    if (state === 'completed') step.completed = true;
    else if (state === 'error') {
      step.error = true;
      this._shakePlate(index);
    } else if (state === 'disabled') step.disabled = true;
    else if (state === 'active') this.goTo(index);

    this._updateStepButtons();
  }

  reset() {
    for (const step of this._steps) {
      step.removeAttribute('completed');
      step.removeAttribute('error');
      if (['completed', 'error'].includes(step.status)) step.removeAttribute('status');
    }
    this._completed = false;
    const first = this._steps.findIndex(step => !step.disabled);
    if (first >= 0) this._setActiveInternal(first, true);
    this._scheduleSync();
  }

  // ---- Internal DOM & Rendering ----
  _upgradeProperty(prop) {
    if (Object.prototype.hasOwnProperty.call(this, prop)) {
      const value = this[prop];
      delete this[prop];
      this[prop] = value;
    }
  }

  _buildDom() {
    if (this._deckEl) return;

    this._deckEl = document.createElement('div');
    this._deckEl.className = 'deck';

    this._railNav = document.createElement('nav');
    this._railNav.className = 'rail-nav';
    this._railNav.setAttribute('part', 'rail');
    this._railNav.setAttribute('aria-label', this.getAttribute('label') || 'Progress steps');

    const conduitTrack = document.createElement('div');
    conduitTrack.className = 'conduit-track';
    conduitTrack.setAttribute('part', 'conduit');
    conduitTrack.setAttribute('aria-hidden', 'true');

    this._conduitFill = document.createElement('div');
    this._conduitFill.className = 'conduit-fill';
    this._conduitFill.setAttribute('part', 'conduit-fill');
    conduitTrack.appendChild(this._conduitFill);

    this._lensEl = document.createElement('div');
    this._lensEl.className = 'lens';
    this._lensEl.setAttribute('part', 'lens');
    this._lensEl.setAttribute('aria-hidden', 'true');

    this._listEl = document.createElement('ol');
    this._listEl.className = 'step-list';
    this._listEl.setAttribute('role', 'list');

    this._railNav.append(conduitTrack, this._lensEl, this._listEl);

    this._stageEl = document.createElement('div');
    this._stageEl.className = 'stage';
    this._stageEl.setAttribute('part', 'stage');

    this._panelSlot = document.createElement('slot');
    this._panelSlot.name = 'active-panel';
    this._stageEl.appendChild(this._panelSlot);

    this._collector = document.createElement('div');
    this._collector.className = 'steps-collector';
    this._collector.appendChild(document.createElement('slot'));

    this._statusEl = document.createElement('span'); this._statusEl.className = 'sr-only'; this._statusEl.setAttribute('role', 'status');
    this._deckEl.append(this._railNav, this._stageEl, this._collector, this._statusEl);
    this.shadowRoot.appendChild(this._deckEl);
  }

  _scheduleSync() {
    if (this._syncQueued) return;
    this._syncQueued = true;
    queueMicrotask(() => {
      this._syncQueued = false;
      if (this.isConnected) this._syncFromChildren();
    });
  }

  _syncFromChildren() {
    const prevSteps = this._steps;
    const prevPanels = this._panels;
    this._steps = Array.from(this.children).filter((el) => el.tagName === 'UI-STEP');
    this._panels = Array.from(this.children).filter((el) => el.tagName === 'UI-STEP-PANEL');

    const previous = this._activeIndex;
    const attrActive = parseInt(this.getAttribute('active'), 10);
    if (!Number.isNaN(attrActive)) {
      this._activeIndex = Math.max(0, Math.min(attrActive, Math.max(0, this._steps.length - 1)));
    } else if (this._activeIndex >= this._steps.length) {
      this._activeIndex = Math.max(0, this._steps.length - 1);
    }

    const stepsChanged =
      prevSteps.length !== this._steps.length ||
      this._steps.some((el, i) => prevSteps[i] !== el);
    const panelsChanged =
      prevPanels.length !== this._panels.length ||
      this._panels.some((el, i) => prevPanels[i] !== el);
    const activeChanged = previous !== this._activeIndex;

    if (this._steps.length) this._reflectActive();
    if (activeChanged) this.dispatchEvent(new CustomEvent('ui-step-change', { detail: { index: this._activeIndex, previousIndex: previous, stepId: this._steps[this._activeIndex]?.stepId || '', direction: Math.sign(this._activeIndex - previous) }, bubbles: true, composed: true }));
    this._syncCustomStates();

    if (stepsChanged || this._plateButtons.length !== this._steps.length) {
      this._renderSteps();
    } else {
      this._updateStepButtons();
    }

    if (!this._lensInitialized || activeChanged || panelsChanged) {
      const direction = activeChanged ? Math.sign(this._activeIndex - previous) : 1;
      this._syncPanels(direction, !this._lensInitialized);
    } else {
      this._syncPanelLabels();
    }

    if (!this._lensInitialized) {
      this._frame(() => {
        this._positionLens(true);
        this._updateConduit(true);
        this._lensInitialized = true;
      });
    } else if (activeChanged) {
      const direction = Math.sign(this._activeIndex - previous);
      this._positionLens(false, direction);
      this._updateConduit(false);
    } else if (stepsChanged) {
      this._frame(() => {
        this._positionLens(true);
        this._updateConduit(true);
      });
    }
  }

  _syncCustomStates() {
    if (!this._internals || !this._internals.states) return;
    const states = this._internals.states;
    const toggle = (name, on) => (on ? states.add(name) : states.delete(name));
    toggle('vertical', this.orientation === 'vertical');
    toggle('horizontal', this.orientation === 'horizontal');
    toggle('inline', this.orientation === 'vertical' && this.layout === 'inline');
    toggle('linear', this.linear);
    toggle('disabled', this.disabled);
    toggle('error', Boolean(this._steps[this.active]?.error));
    toggle('completed', this._steps.length > 0 && this._steps.every(step => step.completed));
  }

  _isInlineMode() {
    return this.orientation === 'vertical' && this.layout === 'inline';
  }

  _getStepStatus(step, index) {
    if (this.disabled || step.disabled) return 'disabled';
    if (step.error) return 'error';
    if (index === this._activeIndex) return 'active';
    if (step.completed) return 'completed';
    return 'pending';
  }

  _renderSteps() {
    if (!this._listEl) return;
    const focused = this.shadowRoot.activeElement; const focusedIndex = Number(focused?.dataset.index);
    gsap.killTweensOf(this._plateButtons);
    this._listEl.replaceChildren();
    this._plateButtons = [];
    const inlineMode = this._isInlineMode();

    this._steps.forEach((step, idx) => {
      const status = this._getStepStatus(step, idx);
      const isActive = idx === this._activeIndex;

      const li = document.createElement('li');
      li.className = 'step-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plate';
      btn.setAttribute('part', 'plate');
      btn.setAttribute('data-index', String(idx));
      btn.setAttribute('data-status', status);
      btn.tabIndex = isActive ? 0 : -1;
      btn.disabled = status === 'disabled';

      if (isActive) btn.setAttribute('aria-current', 'step');
      if (status === 'error') btn.setAttribute('aria-invalid', 'true');
      btn.setAttribute('aria-label', `${idx + 1}. ${step.label}${step.description ? ', ' + step.description : ''}, ${status}`);

      const indexSpan = document.createElement('span');
      indexSpan.className = 'plate-index';
      indexSpan.setAttribute('part', 'index');
      indexSpan.textContent = String(idx + 1).padStart(2, '0');

      const meta = document.createElement('span');
      meta.className = 'plate-meta';

      const title = document.createElement('span');
      title.className = 'plate-title';
      title.setAttribute('part', 'title');
      title.textContent = step.label;
      meta.appendChild(title);

      if (step.description) {
        const sub = document.createElement('span');
        sub.className = 'plate-subtitle';
        sub.setAttribute('part', 'subtitle');
        sub.textContent = step.description;
        meta.appendChild(sub);
      }

      const statusWrap = document.createElement('span');
      statusWrap.className = 'plate-status';
      statusWrap.setAttribute('part', 'status');
      statusWrap.setAttribute('aria-hidden', 'true');
      statusWrap.appendChild(this._createStatusGlyph(status));

      btn.append(indexSpan, meta, statusWrap);
      btn.addEventListener('click', () => this._handleStepClick(idx));
      btn.addEventListener('keydown', (e) => this._handleKeyDown(e, idx));

      li.appendChild(btn);

      if (inlineMode && isActive && this._panels.length > 0) {
        const inlineHost = document.createElement('div');
        inlineHost.className = 'inline-panel-host';
        const inner = document.createElement('div');
        inner.className = 'inline-panel-inner';
        const slot = document.createElement('slot');
        slot.name = 'inline-active-panel';
        inner.appendChild(slot);
        inlineHost.appendChild(inner);
        li.appendChild(inlineHost);
      }

      this._listEl.appendChild(li);
      this._plateButtons.push(btn);
    });
    const target = (Number.isInteger(focusedIndex) && this._plateButtons[focusedIndex] && !this._plateButtons[focusedIndex].disabled ? this._plateButtons[focusedIndex] : this._plateButtons.find(b => !b.disabled && b.hasAttribute('aria-current')) || this._plateButtons.find(b => !b.disabled));
    this._plateButtons.forEach(b => b.tabIndex = b === target ? 0 : -1);
    if (focused && target) target.focus({ preventScroll: true });
  }

  _updateStepButtons() {
    if (!this._listEl || this._plateButtons.length !== this._steps.length) {
      this._renderSteps();
      return;
    }

    const inlineMode = this._isInlineMode();
    const listItems = Array.from(this._listEl.children);
    let inlineHost = this._listEl.querySelector('.inline-panel-host');

    if (!inlineMode && inlineHost) {
      inlineHost.remove();
      inlineHost = null;
    }

    this._steps.forEach((step, idx) => {
      const btn = this._plateButtons[idx];
      const li = listItems[idx];
      const status = this._getStepStatus(step, idx);
      const prevStatus = btn.getAttribute('data-status');
      const isActive = idx === this._activeIndex;

      btn.setAttribute('data-status', status);
      btn.disabled = status === 'disabled';

      if (isActive) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');

      if (status === 'error') btn.setAttribute('aria-invalid', 'true');
      else btn.removeAttribute('aria-invalid');

      btn.setAttribute(
        'aria-label',
        `${idx + 1}. ${step.label}${step.description ? ', ' + step.description : ''}, ${status}`
      );

      const title = btn.querySelector('.plate-title');
      if (title && title.textContent !== step.label) {
        title.textContent = step.label;
      }

      const meta = btn.querySelector('.plate-meta');
      let sub = btn.querySelector('.plate-subtitle');
      if (step.description) {
        if (!sub && meta) {
          sub = document.createElement('span');
          sub.className = 'plate-subtitle';
          sub.setAttribute('part', 'subtitle');
          meta.appendChild(sub);
        }
        if (sub && sub.textContent !== step.description) {
          sub.textContent = step.description;
        }
      } else if (sub) {
        sub.remove();
      }

      if (prevStatus !== status) {
        const statusWrap = btn.querySelector('.plate-status');
        if (statusWrap) {
          statusWrap.replaceChildren(this._createStatusGlyph(status));
        }
      }

      if (inlineMode && isActive && this._panels.length > 0 && li) {
        if (!inlineHost) {
          inlineHost = document.createElement('div');
          inlineHost.className = 'inline-panel-host';
          const inner = document.createElement('div');
          inner.className = 'inline-panel-inner';
          const slot = document.createElement('slot');
          slot.name = 'inline-active-panel';
          inner.appendChild(slot);
          inlineHost.appendChild(inner);
        }
        if (inlineHost.parentElement !== li) {
          li.appendChild(inlineHost);
        }
      }
    });

    const focused = this.shadowRoot.activeElement;
    const target =
      (focused && this._plateButtons.includes(focused) && !focused.disabled ? focused : null) ||
      this._plateButtons.find((b) => !b.disabled && b.hasAttribute('aria-current')) ||
      this._plateButtons.find((b) => !b.disabled);
    this._plateButtons.forEach((b) => { b.tabIndex = b === target ? 0 : -1; });
  }

  _syncPanelLabels() {
    const activeStep = this._steps[this._activeIndex];
    if (!this._activePanelEl || !activeStep) return;
    const name = activeStep.label || 'Step content';
    if (!this._activePanelEl.hasAttribute('aria-label') || this._activePanelEl.getAttribute('aria-label') === this._activePanelEl._managedLabel) {
      this._activePanelEl.setAttribute('aria-label', name);
      this._activePanelEl._managedLabel = name;
    }
  }

  _createStatusGlyph(status) {
    if (status === 'completed') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('class', 'glyph-check');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M3.2 8.4 L6.4 11.6 L12.8 4.8');
      svg.appendChild(path);
      return svg;
    }
    if (status === 'active') {
      const dot = document.createElement('span');
      dot.className = 'glyph-active';
      return dot;
    }
    if (status === 'error') {
      const badge = document.createElement('span');
      badge.className = 'glyph-error';
      badge.textContent = '!';
      return badge;
    }
    const ring = document.createElement('span');
    ring.className = 'glyph-ring';
    return ring;
  }

  _handleStepClick(targetIndex) {
    this._setActiveInternal(targetIndex, true);
  }

  _handleKeyDown(event, idx) {
    const available = this._plateButtons.filter(b => !b.disabled), current = available.indexOf(this._plateButtons[idx]);
    const vertical = getComputedStyle(this._listEl).flexDirection === 'column', rtl = getComputedStyle(this).direction === 'rtl';
    let target;
    if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = available.length - 1;
    else if (event.key === (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight')) target = Math.min(current + 1, available.length - 1);
    else if (event.key === (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft')) target = Math.max(current - 1, 0);
    else return;
    event.preventDefault(); this._plateButtons.forEach(b => b.tabIndex = -1); if (available[target]) { available[target].tabIndex = 0; available[target].focus(); }
  }

  _setActiveInternal(targetIndex, emitEvent) {
    if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= this._steps.length) return false;
    const targetStep = this._steps[targetIndex];
    if (this.disabled || targetStep.disabled) { if (emitEvent) this._blocked(targetIndex, 'disabled'); return false; }
    if (this.linear && targetIndex > this._activeIndex && this._steps.slice(0, targetIndex).some(step => step.error || !step.completed)) {
      this._shakePlate(targetIndex); if (emitEvent) this._blocked(targetIndex, 'linear'); return false;
    }
    const previousIndex = this._activeIndex;
    if (previousIndex === targetIndex) { this._reflectActive(); return true; }
    const direction = targetIndex > previousIndex ? 1 : -1;
    this._prevIndex = previousIndex; this._activeIndex = targetIndex; this._reflectActive();
    this._syncCustomStates(); this._updateStepButtons(); this._syncPanels(direction, false);
    if (this._statusEl) this._statusEl.textContent = '';
    this._positionLens(false, direction);
    this._updateConduit(false);
    if (emitEvent) this.dispatchEvent(new CustomEvent('ui-step-change', { detail: { index: targetIndex, previousIndex, stepId: targetStep.stepId, step: targetStep, direction }, bubbles: true, composed: true }));
    return true;
  }

  _syncPanels(direction = 1, immediate = false) {
    const hasPanels = this._panels.length > 0;
    const inlineMode = this._isInlineMode();
    if (this._stageEl) {
      this._stageEl.hidden = !hasPanels || inlineMode;
    }
    if (!hasPanels) return;
    gsap.killTweensOf(this._panels);
    for (const panel of this._panels) { panel.style.removeProperty('transform'); panel.style.removeProperty('opacity'); }

    const activeStep = this._steps[this._activeIndex];
    const activeStepId = activeStep ? activeStep.stepId : '';
    const slotName = inlineMode ? 'inline-active-panel' : 'active-panel';

    let activePanel = null;
    this._panels.forEach((panel, idx) => {
      const matchById = activeStepId && panel.stepId === activeStepId;
      const matchByIndex = !activeStepId && idx === this._activeIndex;
      const isMatch = !activePanel && (matchById || matchByIndex);

      if (isMatch) {
        activePanel = panel;
        panel.hidden = false;
        panel.setAttribute('slot', slotName);
        const name = activeStep?.label || 'Step content';
        if (!panel.hasAttribute('aria-label') || panel.getAttribute('aria-label') === panel._managedLabel) { panel.setAttribute('aria-label', name); panel._managedLabel = name; }
      } else {
        panel.hidden = true;
        panel.removeAttribute('slot');
      }
    });
    this._activePanelEl = activePanel;

    if (activePanel && !immediate && !prefersReducedMotion()) {
      const dur = 0.34 / this.speed;
      const isVert = this.orientation === 'vertical';
      gsap.fromTo(
        activePanel,
        {
          opacity: 0,
          x: isVert ? 0 : direction * 14,
          y: isVert ? direction * 12 : 0,
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: dur,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
        }
      );
    }
  }

  _positionLens(immediate = false, direction = 1) {
    const activeBtn = this._plateButtons[this._activeIndex];
    if (!this._lensEl || !this._railNav) return;
    this._lensEl.hidden = !activeBtn;
    if (!activeBtn) { glassEngine.schedule(); return; }

    const railRect = this._railNav.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    if (btnRect.width === 0 || btnRect.height === 0) return;

    const targetX = btnRect.left - railRect.left - this._railNav.clientLeft;
    const targetY = btnRect.top - railRect.top - this._railNav.clientTop;
    const targetW = btnRect.width;
    const targetH = btnRect.height;

    if (this._lensTween) {
      this._lensTween.kill();
      this._lensTween = null;
    }

    if (immediate || prefersReducedMotion()) {
      gsap.killTweensOf(this._lensEl);
      gsap.set(this._lensEl, {
        x: targetX,
        y: targetY,
        width: targetW,
        height: targetH,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      });
      glassEngine.scheduleSync();
      return;
    }

    const rawW = parseFloat(gsap.getProperty(this._lensEl, 'width'));
    const rawH = parseFloat(gsap.getProperty(this._lensEl, 'height'));
    const sameW = Number.isFinite(rawW) && Math.abs(rawW - targetW) <= 0.5;
    const sameH = Number.isFinite(rawH) && Math.abs(rawH - targetH) <= 0.5;

    const isVert =
      this.orientation === 'vertical' ||
      getComputedStyle(this._listEl).flexDirection === 'column';

    const dur = 0.48 / this.speed;
    const tweenVars = {
      x: targetX,
      y: targetY,
      opacity: 1,
      duration: dur,
      ease: 'expo.out',
      force3D: true,
      overwrite: 'auto',
      onUpdate: () => glassEngine.scheduleSync(),
    };
    if (sameW) gsap.set(this._lensEl, { width: targetW });
    else tweenVars.width = targetW;
    if (sameH) gsap.set(this._lensEl, { height: targetH });
    else tweenVars.height = targetH;

    this._lensTween = gsap.to(this._lensEl, tweenVars);
    glassEngine.triggerSweep(this._instanceId, direction, dur * 1.15, isVert);
  }

  _updateConduit(immediate = false) {
    if (!this._conduitFill) return;
    if (!this._steps.length) { gsap.set(this._conduitFill, { scaleX: 0, scaleY: 0 }); return; }
    const progress = (this._activeIndex + 1) / this._steps.length;
    const isVert = this.orientation === 'vertical';

    const props = isVert
      ? { scaleY: progress, scaleX: 1 }
      : { scaleX: progress, scaleY: 1 };

    if (immediate || prefersReducedMotion()) {
      gsap.set(this._conduitFill, props);
    } else {
      gsap.to(this._conduitFill, {
        ...props,
        duration: 0.46 / this.speed,
        ease: 'expo.out',
        force3D: true,
        overwrite: 'auto',
      });
    }
  }

  _shakePlate(index) {
    const btn = this._plateButtons[index];
    if (!btn || prefersReducedMotion()) return;
    gsap.fromTo(
      btn,
      { x: -4 },
      {
        x: 0,
        duration: 0.36 / this.speed,
        ease: 'elastic.out(1.2, 0.35)',
        clearProps: 'x',
      }
    );
  }
}

// ============================================================================
// 6. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

if (isBrowser && 'customElements' in window) {
  if (!customElements.get('ui-step')) {
    customElements.define('ui-step', UiStep);
  }
  if (!customElements.get('ui-step-panel')) {
    customElements.define('ui-step-panel', UiStepPanel);
  }
  if (!customElements.get('ui-stepper')) {
    customElements.define('ui-stepper', UiStepper);
  }
}
