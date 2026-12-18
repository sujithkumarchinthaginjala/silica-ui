/**
 * @file ui-stepper.js
 * @description Standalone, repo-ready ES module for the Optical Stepper Deck
 * (<sil-stepper>, <sil-step>, <sil-step-panel>).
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

import gsap from 'gsap';
import {
  HTMLElementBase,
  upgradeProperty,
  isBrowser,
  prefersReducedMotion,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  SPATIAL_GLSL_SDF,
  getSpatialGlassEngine,
  vec2,
  vec4
} from '../utils/spatial-glass.js'; const upgrade = upgradeProperty;

// ============================================================================
// 1. COMPONENT-LEVEL OPTICAL GLASS SHADERS, RIPPLE & SWEEP EFFECTS
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const WAVE_GLSL = /* glsl */ `
  vec3 evalPondWave(vec2 fragPx, vec2 res, vec4 rData, float maxDist) {
    float isActive = rData.w;
    if (isActive < 0.001) return vec3(0.0);
    float p = rData.z;
    vec2 originPx = rData.xy * res;
    vec2 toFrag = fragPx - originPx;
    float dist = length(toFrag);
    vec2 dir = dist > 0.001 ? toFrag / dist : vec2(0.0);
    float waveFront = p * maxDist * 1.12;
    float delta = waveFront - dist;
    float behindMask = smoothstep(-8.0, 4.0, delta);
    float trailEnv = exp(-max(delta, 0.0) * 0.028);
    float slope = cos(delta * 0.24) * behindMask * trailEnv * smoothstep(0.0, 0.05, p) * pow(1.0 - p, 1.35) / (1.0 + dist * 0.004) * isActive * 1.25;
    float impact = exp(-dist * 0.14) * exp(-p * 8.0) * isActive;
    return vec3(dir * slope, impact);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uSize;
  uniform float uDark;
  uniform float uRadius;
  uniform float uHover;
  uniform vec2 uPointer;
  uniform float uSweep;
  uniform float uDir;
  uniform float uVert;
  uniform vec4 uRipple;
  uniform float uOpacity;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}
  ${WAVE_GLSL}

  void main() {
    vec2 px = vUv * uSize;
    vec2 halfSize = uSize * 0.5;
    vec2 p = px - halfSize;
    float d = sdRoundedBox(p, halfSize, uRadius);

    // Anti-aliased outer mask
    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (alphaMask <= 0.001) discard;

    // Multi-layered Obsidian glass edge & studio gloss reflection
    float edgeRim = smoothstep(-2.4, -0.25, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.26, 1.0, vUv.y);
    float bottomMask = smoothstep(0.42, 0.0, vUv.y);

    float curveY = 0.54 + 0.07 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.72, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFadeTop) * (0.35 + 0.65 * uHover);

    // Pointer-tracked internal crystal sheen
    vec2 aspect = vec2(uSize.x / max(uSize.y, 1.0), 1.0);
    float ptrDist = length((vUv - vec2(uPointer.x, mix(0.84, uPointer.y, 0.35))) * aspect);
    float internalSheen = exp(-ptrDist * 2.2) * uHover;

    // Directional refraction sweep band (horizontal or vertical)
    float axisCoord = mix(vUv.x, 1.0 - vUv.y, uVert);
    float slant = mix((vUv.y - 0.5) * 0.16, (vUv.x - 0.5) * 0.16, uVert);
    float sweepCoord = mix(axisCoord + slant, 1.0 - (axisCoord + slant), step(0.0, -uDir));
    float sweepPos = mix(-0.25, 1.25, uSweep);
    float sweepBand = exp(-pow((sweepCoord - sweepPos) * 5.0, 2.0)) * sin(uSweep * 3.14159265);

    // Water-pond click ripple wave across the crystal lens
    float maxDist = length(uSize);
    vec3 pond = evalPondWave(px, uSize, uRipple, maxDist);
    float waveSpec = clamp(dot(pond.xy, normalize(vec2(-0.55, 0.85))) * 0.32, -0.15, 0.48);
    float rippleRing = abs(pond.x) + abs(pond.y);
    float rippleFlash = pond.z * 0.28;

    vec3 rimCol = mix(vec3(0.96, 0.98, 1.0), uAccent, 0.24);
    vec3 rippleTint = mix(vec3(0.86, 0.90, 1.0), vec3(0.56, 0.50, 1.0), 0.38);

    vec3 col = mix(rimCol, rippleTint, clamp(rippleRing * 0.65 + sweepBand * 0.35, 0.0, 0.85));

    float glassAlpha =
      edgeRim * (0.24 * topMask + 0.06 * bottomMask) +
      innerBevel * (0.06 * topMask + 0.03 * bottomMask) +
      glossCoat * 0.10 +
      internalSheen * 0.12 +
      sweepBand * 0.26 +
      max(waveSpec, 0.0) * 0.36 +
      rippleRing * 0.10 +
      rippleFlash;

    gl_FragColor = vec4(col, clamp(glassAlpha, 0.0, 0.92) * alphaMask * uOpacity);
  }
`;

const STAGE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uHover;
  uniform vec2 uPointer;
  uniform float uSweep;
  uniform float uSweepPos;
  uniform float uOpacity;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uSize;
    vec2 halfSize = uSize * 0.5;
    vec2 p = px - halfSize;
    float d = sdRoundedBox(p, halfSize, uRadius);

    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (alphaMask <= 0.001) discard;

    float edgeRim = smoothstep(-2.2, -0.25, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.35, 1.0, vUv.y);
    float bottomMask = smoothstep(0.32, 0.0, vUv.y);

    vec2 aspect = vec2(uSize.x / max(uSize.y, 1.0), 1.0);
    float ptrDist = length((vUv - uPointer) * aspect);
    float ptrRim = edgeRim * exp(-ptrDist * 2.5) * uHover;
    float ptrCaustic = exp(-ptrDist * 3.2) * uHover * 0.09;

    float slant = (vUv.y - 0.5) * 0.18;
    float scanBand = exp(-pow((vUv.x + slant - uSweepPos) * 4.4, 2.0));
    float sweepLight = scanBand * uSweep;

    vec3 baseCol = vec3(0.96, 0.98, 1.0);
    vec3 col = mix(baseCol, uAccent, clamp(sweepLight * 0.32 + ptrRim * 0.22, 0.0, 0.65));

    float alpha =
      edgeRim * (0.20 * topMask + 0.05 * bottomMask) +
      innerBevel * (0.045 * topMask + 0.02 * bottomMask) +
      ptrRim * 0.28 +
      ptrCaustic * 0.45 +
      sweepLight * 0.18;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85) * alphaMask * uOpacity);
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

  register(id, element, host, mode = 'lens') {
    if (stepperItems.has(id)) return stepperItems.get(id);
    const core = getSpatialGlassEngine('surface');
    if (!core || !element) return null;

    const isStage = mode === 'stage';
    const entry = core.register(element, {
      host,
      fragmentShader: isStage ? STAGE_FRAGMENT_SHADER : FRAGMENT_SHADER,
      defaultRadius: isStage ? 12 : 8,
      minSize: 2,
      contourGlow: true,
      accentProps: ['--_primary', '--sil-primary'],
      defaultAccent: 'oklch(1 0 0)',
      uniforms: () => isStage
        ? ({
            uSize: { value: vec2(360, 140) },
            uHover: { value: 0.0 },
            uPointer: { value: vec2(0.25, 0.82) },
            uSweep: { value: 0.0 },
            uSweepPos: { value: 0.5 }
          })
        : ({
            uSize: { value: vec2(100, 48) },
            uDark: { value: core.isDark ? 1.0 : 0.0 },
            uHover: { value: 0.0 },
            uPointer: { value: vec2(0.5, 0.72) },
            uSweep: { value: 0.0 },
            uDir: { value: 1.0 },
            uVert: { value: 0.0 },
            uRipple: { value: vec4(0.5, 0.5, 0.0, 0.0) }
          })
    });

    if (entry) {
      stepperItems.set(id, entry);
    }
    return entry;
  },

  setHover(id, hovered, pointerX, pointerY) {
    const entry = stepperItems.get(id);
    if (!entry) return;
    const u = entry.material.uniforms;
    if (pointerX !== undefined && pointerY !== undefined && u.uPointer) {
      u.uPointer.value.set(pointerX, pointerY);
    }
    if (prefersReducedMotion()) {
      u.uHover.value = hovered ? 0.55 : 0.0;
      entry.engine.schedule();
      return;
    }
    gsap.killTweensOf(u.uHover);
    entry.engine.animate(entry, u.uHover, {
      value: hovered ? 1.0 : 0.0,
      duration: hovered ? 0.26 : 0.38,
      ease: 'power2.out'
    });
  },

  triggerRipple(id, normX = 0.5, normY = 0.5, duration = 1.05) {
    const entry = stepperItems.get(id);
    if (!entry || prefersReducedMotion()) return;
    const r = entry.material.uniforms.uRipple;
    if (!r) return;
    gsap.killTweensOf(r.value);
    r.value.set(normX, normY, 0.0, 1.0);
    entry.engine.animate(entry, r.value, {
      z: 1.0,
      w: 0.0,
      duration,
      ease: 'power2.out'
    });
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

  triggerStageSweep(id, direction = 1, duration = 0.58) {
    const entry = stepperItems.get(id);
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = direction >= 0 ? -0.15 : 1.15;
    entry.engine.animate(entry, u.uSweepPos, {
      value: direction >= 0 ? 1.15 : -0.15,
      duration,
      ease: 'power2.out'
    });
    entry.engine.fromTo(
      entry,
      u.uSweep,
      { value: 0 },
      {
        value: 1,
        duration: duration * 0.4,
        yoyo: true,
        repeat: 1,
        ease: 'sine.inOut'
      }
    );
  },

  unregister(id) {
    const entry = stepperItems.get(id);
    if (!entry) return;
    stepperItems.delete(id);
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uSweep, u.uSweepPos, u.uHover, u.uRipple?.value, u.uPointer?.value]);
  }
};
let instanceCounter = 0;

// ============================================================================
// 3. <sil-step> CHILD COMPONENT
// ============================================================================

const STEP_STYLES = /* css */ `
  :host {
    display: none;
  }
`;

const stepSheet = createSheet(STEP_STYLES);

/**
 * @tag sil-step
 * @summary Declarative step definition inside <sil-stepper>.
 * @fires {CustomEvent} sil-step-update - Reflected step metadata or state changed.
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
export class SilStep extends HTMLElementBase {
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
    if (oldValue !== value && this.isConnected) this.dispatchEvent(new CustomEvent('sil-step-update', { detail: { stepId: this.stepId, attribute: name, value }, bubbles: true, composed: true }));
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
    const stepper = this.closest('sil-stepper');
    if (stepper && typeof stepper._scheduleSync === 'function') {
      stepper._scheduleSync();
    }
  }
}

// ============================================================================
// 4. <sil-step-panel> CONTENT STAGE PANEL
// ============================================================================

const PANEL_STYLES = /* css */ `
  ${SPATIAL_GLASS_TOKENS}

  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-color-text-primary);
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
 * @tag sil-step-panel
 * @summary Content container paired with a corresponding <sil-step> by index or `step-id`.
 *
 * @slot - Content rendered inside the frosted optical glass stage when the paired step is active.
 * @attr {string} step-id - Optional identifier matching a <sil-step step-id="...">.
 * @prop {string} stepId - Reflected matching identifier.
 * @csspart content - Inner wrapper around the slotted panel content.
 */
export class SilStepPanel extends HTMLElementBase {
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
    const stepper = this.closest('sil-stepper');
    if (stepper && typeof stepper._scheduleSync === 'function') {
      stepper._scheduleSync();
    }
  }

  attributeChangedCallback() { this.closest('sil-stepper')?._scheduleSync?.(); }

  get stepId() {
    return this.getAttribute('step-id') || '';
  }
  set stepId(val) {
    if (val) this.setAttribute('step-id', String(val));
    else this.removeAttribute('step-id');
  }
}

// ============================================================================
// 5. <sil-stepper> OPTICAL STEPPER DECK
// ============================================================================

const STEPPER_STYLES = /* css */ `
  ${SPATIAL_GLASS_TOKENS}

  :host {
    --_font-family: var(--sil-font-family-sans);
    --_font-mono: var(--sil-font-family-mono);

    --_primary: var(--sil-color-action-primary);
    --_primary-soft: var(--sil-color-action-primary-soft);
    --_primary-ring: var(--sil-color-action-primary-ring);
    --_success: var(--sil-color-status-success);
    --_success-soft: var(--sil-color-status-success-soft);
    --_success-ring: var(--sil-color-status-success-ring);
    --_danger: var(--sil-color-status-danger);
    --_danger-soft: var(--sil-color-status-danger-soft);
    --_danger-ring: var(--sil-color-status-danger-ring);

    --_surface-rail: var(--sil-surface-rail, var(--sil-color-surface-recessed));
    --_surface-stage: var(--sil-surface-stage, var(--sil-color-surface-glass));
    --_surface-lens: var(--sil-surface-lens, var(--sil-color-surface-lens));
    --_border: var(--sil-color-border-subtle);
    --_border-strong: var(--sil-color-border-strong);
    --_divider: var(--sil-color-divider);
    --_text: var(--sil-color-text-primary);
    --_text-muted: var(--sil-color-text-secondary);
    --_text-subtle: var(--sil-color-text-muted);

    --_stepper-radius: var(--sil-stepper-radius, var(--sil-radius-card));
    --_plate-radius: var(--sil-plate-radius, var(--sil-radius-md));
    --_plate-height: var(--sil-plate-height, var(--sil-control-height-md, var(--sil-raw-height-md)));
    --_vertical-rail-width: var(--sil-vertical-rail-width, 288px);
    --_node-size: var(--sil-space-md);

    display: block;
    box-sizing: border-box;
    font-family: var(--_font-family);
    color: var(--sil-text);
    container-type: inline-size;
    --_font-size: var(--sil-font-size-md);
  }

  :host([size="sm"]) {
    --_font-size: var(--sil-font-size-sm);
    --_stepper-radius: var(--sil-stepper-radius, var(--sil-radius-card));
    --_plate-radius: var(--sil-plate-radius, var(--sil-radius-sm));
    --_plate-height: var(--sil-plate-height, var(--sil-control-height-sm, var(--sil-raw-height-sm)));
    --_node-size: var(--sil-space-md);
  }

  :host([size="md"]) {
    --_plate-height: var(--sil-plate-height, var(--sil-control-height-md, var(--sil-raw-height-md)));
    --_node-size: var(--sil-space-md);
  }

  :host([size="lg"]) {
    --_font-size: var(--sil-font-size-lg);
    --_stepper-radius: var(--sil-stepper-radius, var(--sil-radius-card));
    --_plate-radius: var(--sil-plate-radius, var(--sil-radius-lg));
    --_plate-height: var(--sil-plate-height, var(--sil-control-height-lg, var(--sil-raw-height-lg)));
    --_node-size: var(--sil-space-lg);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  /* ---- Architectural Workflow Shell ---- */
  .deck {
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-md);
    width: 100%;
  }

  :host([orientation="vertical"]:not([layout="inline"])) .deck {
    display: grid;
    grid-template-columns: var(--_vertical-rail-width) minmax(0, 1fr);
    gap: var(--sil-space-md);
    align-items: start;
  }

  @container (max-width: 680px) {
    :host([orientation="vertical"]:not([layout="inline"])) .deck {
      grid-template-columns: 1fr;
    }
  }

  /* ---- Open Hairline Step Container (Silica Bar Style) ---- */
  .rail-nav {
    position: relative;
    padding: 0;
    background: transparent;
    border: none;
    overflow-x: clip;
    overflow-y: visible;
    isolation: isolate;
  }

  .conduit-track,
  .step-node-wrap {
    display: none;
  }

  /* Sliding 2px Top (or Start in Vertical) Active Step Indicator Bar */
  .lens {
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 0;
    height: 2px;
    opacity: 0;
    border-radius: 0;
    pointer-events: none;
    z-index: 4;
    background: var(--sil-accent);
    border: none;
    box-shadow: none;
    transform-origin: center center;
    will-change: transform, opacity;
  }

  :host([orientation="vertical"]) .lens {
    width: 2px;
    height: 0;
  }

  /* ---- Milestone Row ---- */
  .step-list {
    position: relative;
    z-index: 3;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: var(--sil-space-xs);
    list-style: none;
    margin: 0;
    padding: 0;
  }

  :host([orientation="vertical"]) .step-list {
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-xs);
  }

  .step-item {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto;
    gap: var(--sil-space-xs);
    min-width: 0;
    align-items: stretch;
  }

  :host([orientation="vertical"]) .step-item {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto;
    gap: var(--sil-space-xs);
    align-items: stretch;
  }

  :host([orientation="vertical"]) .plate {
    grid-column: 1;
    grid-row: 1;
    border-top: 0;
    border-inline-start: 2px solid var(--sil-line);
    padding: 8px 12px;
  }

  :host([orientation="vertical"]) .plate[aria-current="step"] {
    border-inline-start-color: transparent;
  }

  :host([orientation="vertical"]) .plate[data-status="completed"]:not([aria-current="step"]) {
    border-inline-start-color: var(--_success);
  }

  :host([orientation="vertical"]) .plate[data-status="error"] {
    border-inline-start-color: var(--_danger);
  }

  :host([orientation="vertical"]) .inline-panel-host {
    grid-column: 1;
    grid-row: 2;
  }

  /* ---- Milestone Node ---- */
  .step-node {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_node-size);
    height: var(--_node-size);
    border-radius: var(--sil-radius-pill);
    background: var(--sil-surface);
    border: 1.5px solid var(--sil-line);
    box-shadow: none;
    color: var(--sil-muted);
    overflow: hidden;
    transition:
      border-color calc(.22s / var(--_speed,var(--sil-motion-speed,.8))) ease,
      background-color calc(.22s / var(--_speed,var(--sil-motion-speed,.8))) ease,
      transform calc(.22s / var(--_speed,var(--sil-motion-speed,.8))) cubic-bezier(0.22, 1, 0.36, 1);
  }

  .step-node::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    opacity: 0;
    pointer-events: none;
    transition: opacity calc(.22s / var(--_speed,var(--sil-motion-speed,.8))) ease;
  }

  .step-node > * {
    position: relative;
    z-index: 1;
  }

  .step-item[data-status="completed"] .step-node {
    border-color: var(--_success);
    color: var(--_success);
    box-shadow: none;
  }

  .step-item[data-status="completed"] .step-node::before {
    background: var(--_success-soft);
    opacity: 1;
  }

  .step-item[data-status="active"] .step-node {
    border-color: var(--_primary);
    color: var(--_primary);
    box-shadow: none;
    transform: scale(1.06);
  }

  .step-item[data-status="active"] .step-node::before {
    background: var(--_primary-soft);
    opacity: 1;
  }

  .step-item[data-status="error"] .step-node {
    border-color: var(--_danger);
    color: var(--_danger);
    box-shadow: none;
  }

  .step-item[data-status="error"] .step-node::before {
    background: var(--_danger-soft);
    opacity: 1;
  }

  .step-item[data-status="disabled"] .step-node {
    opacity: 0.42;
  }

  .node-ring {
    width: var(--sil-space-xs);
    height: var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    background: var(--_border-strong);
  }

  .node-core {
    width: var(--sil-space-xs);
    height: var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    background: var(--_primary);
  }

  .node-check {
    width: calc(var(--_node-size) * 0.56);
    height: calc(var(--_node-size) * 0.56);
    color: var(--_success);
  }

  .node-check path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .node-error {
    font-family: var(--_font-mono);
    font-size: var(--sil-font-size-xs);
    font-weight: 700;
    line-height: 1;
    color: var(--_danger);
  }

  /* ---- Clean Hairline Step Trigger (.plate) ---- */
  .plate {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--_plate-height);
    padding: 4px 6px;
    border: 0;
    border-top: 2px solid var(--sil-line);
    border-radius: 0;
    background: transparent;
    color: var(--sil-muted);
    font: inherit;
    text-align: start;
    cursor: pointer;
    outline: none;
    -webkit-appearance: none;
    appearance: none;
    transition:
      color calc(.18s / var(--_speed,var(--sil-motion-speed,.8))) ease,
      border-color calc(.18s / var(--_speed,var(--sil-motion-speed,.8))) ease;
    -webkit-tap-highlight-color: transparent;
  }

  .plate::before {
    display: none;
  }

  /* 44px minimum ergonomic hit target without shifting layout height */
  .plate::after {
    content: "";
    position: absolute;
    inset-inline: 0;
    top: 50%;
    height: 100%;
    min-height: var(--sil-touch-target-min);
    transform: translateY(-50%);
    pointer-events: auto;
  }

  .plate > * {
    position: relative;
    z-index: 1;
  }

  .plate:hover:not(:disabled) {
    color: var(--_text);
  }

  .plate:active:not(:disabled) {
    transform: translateY(1px);
  }

  .plate:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--sil-focus-shadow);
    z-index: 4;
  }

  .plate[aria-current="step"] {
    color: var(--_text);
    background: transparent;
    border-top-color: transparent;
  }

  .plate[data-status="completed"]:not([aria-current="step"]) {
    color: var(--_success);
    border-top-color: var(--_success);
  }

  .plate[data-status="error"] {
    color: var(--_danger);
    border-top-color: var(--_danger);
  }

  .plate:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  /* Squared Asymmetric Step Badge (matching .step-number) */
  .plate-index {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border: 1px solid var(--sil-line);
    border-radius: 7px 2px 7px 2px;
    display: grid;
    place-items: center;
    font-family: var(--_font-mono);
    font-size: 11px;
    font-weight: 550;
    font-variant-numeric: tabular-nums;
    color: var(--_text-subtle);
    transition: color calc(.18s / var(--_speed,var(--sil-motion-speed,.8))) ease, border-color calc(.18s / var(--_speed,var(--sil-motion-speed,.8))) ease, background-color calc(.18s / var(--_speed,var(--sil-motion-speed,.8))) ease;
  }

  .plate:hover:not(:disabled) .plate-index {
    color: var(--_text);
    border-color: var(--sil-muted);
  }

  .plate[data-status="completed"] .plate-index {
    border-color: var(--_success);
    color: var(--_success);
  }

  .plate[aria-current="step"] .plate-index {
    background: var(--sil-accent-soft);
    border-color: var(--sil-accent);
    color: var(--_primary);
  }

  .plate[data-status="error"] .plate-index {
    background: var(--_danger-soft);
    border-color: var(--_danger);
    color: var(--_danger);
  }

  /* Typographic Stack (Weight + Contrast Hierarchy) */
  .plate-meta {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
    flex: 1;
    gap: 0;
  }

  .plate-title {
    font-size: var(--_font-size);
    font-weight: 600;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .plate-subtitle {
    font-size: var(--sil-font-size-xs);
    font-weight: 400;
    line-height: 1.25;
    color: var(--_text-subtle);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: color calc(.18s / var(--_speed,var(--sil-motion-speed,.8))) ease;
  }

  .plate[aria-current="step"] .plate-subtitle {
    color: var(--_text-muted);
  }

  :host([size="sm"]) .plate-subtitle {
    display: none;
  }

  /* Right-Side Semantic Micro-Indicator inside Vertical/Inline Plates */
  .plate-status {
    display: none;
  }

  .glyph-ring {
    width: var(--sil-space-xs);
    height: var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    border: 1.5px solid var(--_border-strong);
  }

  .glyph-active {
    width: var(--sil-space-xs);
    height: var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    background: var(--_primary);
    box-shadow: 0 0 0 3px var(--_primary-soft);
  }

  .glyph-check {
    width: var(--sil-space-sm);
    height: var(--sil-space-sm);
    color: var(--_success);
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
    width: var(--sil-space-sm);
    height: var(--sil-space-sm);
    border-radius: var(--sil-radius-pill);
    background: var(--_danger-soft);
    color: var(--_danger);
    font-family: var(--_font-mono);
    font-size: var(--sil-font-size-xs);
    font-weight: 700;
    line-height: 1;
  }

  /* ---- Matte Content Body (.stage matching .step-body) ---- */
  .stage {
    position: relative;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: var(--sil-radius-md);
    padding: 20px;
    box-shadow: none;
    min-height: 112px;
    overflow: hidden;
  }

  .stage[hidden] {
    display: none;
  }

  .stage-header {
    display: none;
  }

  .stage-kicker {
    font-family: var(--_font-mono);
    font-size: var(--sil-font-size-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--_text-muted);
  }

  .stage-badge {
    display: inline-flex;
    align-items: center;
    gap: var(--sil-space-micro);
    padding-block: var(--sil-space-micro);
    padding-inline: var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    border: 1px solid var(--_border);
    background: var(--sil-color-action-hover);
    font-family: var(--_font-mono);
    font-size: var(--sil-font-size-xs);
    font-weight: 600;
    line-height: 1;
    color: var(--_text);
  }

  .stage-badge[data-status="active"] {
    color: var(--_primary);
    background: var(--_primary-soft);
    border-color: var(--_border-strong);
  }

  .stage-badge[data-status="completed"] {
    color: var(--_success);
    background: var(--_success-soft);
    border-color: var(--_success-ring);
  }

  .stage-badge[data-status="error"] {
    color: var(--_danger);
    background: var(--_danger-soft);
    border-color: var(--_danger-ring);
  }

  /* ---- Vertical Inline Accordion Slot (Connected Timeline Branch) ---- */
  .inline-panel-host {
    position: relative;
    overflow: hidden;
    padding-block: var(--sil-space-micro) 0;
    padding-inline: var(--sil-space-sm) 0;
  }

  .inline-panel-host::before {
    content: "";
    position: absolute;
    inset-block: var(--sil-space-xs) var(--sil-space-sm);
    inset-inline-start: 0;
    width: 2px;
    border-radius: var(--sil-radius-pill);
    background: linear-gradient(180deg, var(--_primary-ring), var(--_divider));
    pointer-events: none;
  }

  .inline-panel-inner {
    padding: 16px 20px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: var(--sil-radius-md);
    box-shadow: none;
  }

  /* Hidden light-DOM collector for step definitions */
  .steps-collector {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .plate,
    .plate::before,
    .plate-index,
    .plate-subtitle,
    .step-node,
    .step-node-wrap::after {
      transition: none;
    }
    .plate:active:not(:disabled),
    .step-item[data-status="active"] .step-node {
      transform: none;
    }
  }

  /* Responsive Container Fallback (< 520px switches seamlessly into Vertical Timeline!) */
  @container (max-width: 520px) {
    .step-list {
      display: flex;
      flex-direction: column;
      gap: var(--sil-space-xs);
    }
    .step-item {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto;
      gap: var(--sil-space-xs);
      align-items: stretch;
    }
    .plate {
      grid-column: 1;
      grid-row: 1;
    }
    .inline-panel-host {
      grid-column: 1;
      grid-row: 2;
    }
    .plate-title, .plate-subtitle {
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }

  :host(:state(disabled)) .rail-nav { opacity: 0.5; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (forced-colors: active) {
    .plate { color: CanvasText; border: 1px solid CanvasText; background: Canvas; }
    .plate::before { display: none; }
    .plate:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
    .plate[aria-current="step"] { outline: 2px solid Highlight; outline-offset: -4px; }
    .plate:disabled { color: GrayText; }
    .lens { background: Canvas !important; border: 1px solid Highlight; }
    .glyph-active, .node-core { background: Highlight; box-shadow: none; }
    .plate-index, .plate-title, .plate-subtitle { color: inherit; }

    .stage, .inline-panel-inner, .step-node, .stage-badge {
      border: 1px solid CanvasText;
    }
    .conduit-fill {
      background: Highlight;
      box-shadow: none;
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .plate, .stage, .lens, .inline-panel-inner {
      background: var(--sil-color-surface-solid);
    }
  }
`;

const stepperSheet = createSheet(STEPPER_STYLES);

/**
 * @tag sil-stepper
 * @summary Low-height Optical Stepper Deck with Three.js glass lens refraction,
 * continuous 2px optical fiber conduit, and Horizontal / Vertical Split / Vertical Inline stages.
 *
 * @slot - Accepts <sil-step> definitions and corresponding <sil-step-panel> content blocks.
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
 * @fires {CustomEvent<{index: number, previousIndex: number, stepId: string, step: SilStep, direction: number}>} sil-step-change - Fired when the active step changes.
 * @fires {CustomEvent<{index: number, stepId: string, reason: string}>} sil-step-blocked - Fired when linear mode or disabled state blocks navigation.
 * @fires {CustomEvent<{totalSteps: number}>} sil-complete - Fired when calling next() past the final step.
 *
 * @csspart rail - Open milestone timeline navigation container.
 * @csspart conduit - Continuous node-to-node optical fiber track.
 * @csspart conduit-fill - Animated luminous progress fill inside the conduit.
 * @csspart lens - Gliding Obsidian Spatial Glass crystal lens element tracked by Three.js.
 * @csspart node - Atomic orbital milestone jewel node above/beside each plate.
 * @csspart plate - Individual discrete Obsidian glass step plate button.
 * @csspart index - Tabular monospace step index (01, 02...).
 * @csspart title - Always-visible step title.
 * @csspart subtitle - Secondary step description (visible in md/lg).
 * @csspart status - Compact status micro-glyph container in vertical/stacked layout.
 * @csspart stage - Elevated Obsidian Spatial Glass content panel stage.
 * @csspart stage-header - Structured telemetry header strip inside the stage.
 *
 * @cssprop [--sil-primary=oklch(0.479254 0.201039 271.0724)] - Active primary accent token.
 * @cssprop [--sil-font-sans=Liter] - Inherited library font.
 * @cssprop [--sil-motion-speed=0.8] - Inherited motion multiplier.
 * @cssprop [--sil-control-height-sm=38px] - Small plate height.
 * @cssprop [--sil-control-height-md=46px] - Medium plate height.
 * @cssprop [--sil-control-height-lg=54px] - Large plate height.
 * @cssprop [--sil-danger=oklch(0.60 0.20 25)] - Error state accent token.
 * @cssprop [--sil-surface-rail] - Recessed rail glass background.
 * @cssprop [--sil-surface-stage] - Frosted content stage background.
 * @cssprop [--sil-plate-height=46px] - Height of each step plate.
 * @cssprop [--sil-vertical-rail-width=264px] - Width of the vertical left spine in split layout.
 */
export class SilStepper extends HTMLElementBase {
  static get observedAttributes() {
    return ['active', 'orientation', 'layout', 'size', 'linear', 'speed', 'label', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._instanceId = `sil-stepper-${++instanceCounter}`;
    this._stageId = `${this._instanceId}:stage`;
    this._activeIndex = 0;
    this._prevIndex = 0;
    this._steps = [];
    this._panels = [];
    this._plateButtons = [];
    this._stepNodes = [];
    this._syncQueued = false;
    this._resizeObserver = null;
    this._slotObserver = null;
    this._lensInitialized = false;
    this._lensTween = null;
    this._lensW = 0;
    this._lensH = 0;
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
      this._resizeObserver.observe(this._listEl);
    }

    this._slotObserver = new MutationObserver(records => { if (records.some(r => r.type === 'childList' || r.type === 'characterData' || ['label', 'description', 'step-id', 'status', 'disabled', 'error', 'completed'].includes(r.attributeName))) this._scheduleSync(); });
    this._slotObserver.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['label', 'description', 'step-id', 'status', 'disabled', 'error', 'completed'] });
    this._motionMedia = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    this._motionChanged = () => { this._stopMotion(); this._positionLens(true); this._updateConduit(true); glassEngine.schedule(); };
    this._motionMedia.addEventListener('change', this._motionChanged);

    this._syncFromChildren();

    // Register gliding lens & obsidian glass stage with Three.js Optical Refraction Engine
    const entry = glassEngine.register(this._instanceId, this._lensEl, this, 'lens');
    glassEngine.register(this._stageId, this._stageEl, this, 'stage');
    if (entry) {
      this._internals?.states?.add('webgl');
    } else {
      this._internals?.states?.delete('webgl');
    }

    this._onRailEnter = () => glassEngine.setHover(this._instanceId, true);
    this._onRailMove = (e) => {
      if (!this._lensEl || this._lensEl.hidden) return;
      const r = this._lensEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
      glassEngine.setHover(this._instanceId, true, nx, ny);
    };
    this._onRailLeave = () => glassEngine.setHover(this._instanceId, false);
    this._onStageEnter = () => glassEngine.setHover(this._stageId, true);
    this._onStageMove = (e) => {
      const r = this._stageEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
      glassEngine.setHover(this._stageId, true, nx, ny);
    };
    this._onStageLeave = () => glassEngine.setHover(this._stageId, false);

    this._railNav.addEventListener('pointerenter', this._onRailEnter);
    this._railNav.addEventListener('pointermove', this._onRailMove);
    this._railNav.addEventListener('pointerleave', this._onRailLeave);
    this._stageEl.addEventListener('pointerenter', this._onStageEnter);
    this._stageEl.addEventListener('pointermove', this._onStageMove);
    this._stageEl.addEventListener('pointerleave', this._onStageLeave);
  }

  disconnectedCallback() {
    this._stopMotion();
    for (const id of this._frames) cancelAnimationFrame(id); this._frames.clear();
    this._motionMedia?.removeEventListener('change', this._motionChanged);
    this._railNav?.removeEventListener('pointerenter', this._onRailEnter);
    this._railNav?.removeEventListener('pointermove', this._onRailMove);
    this._railNav?.removeEventListener('pointerleave', this._onRailLeave);
    this._stageEl?.removeEventListener('pointerenter', this._onStageEnter);
    this._stageEl?.removeEventListener('pointermove', this._onStageMove);
    this._stageEl?.removeEventListener('pointerleave', this._onStageLeave);
    glassEngine.unregister(this._instanceId);
    glassEngine.unregister(this._stageId);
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
    const entry = stepperItems.get(this._instanceId);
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
    const inherited = this.isConnected ? parseFloat(getComputedStyle(this).getPropertyValue('--sil-motion-speed')) : .8;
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
    if (!this._completed) { this._completed = true; this.dispatchEvent(new CustomEvent('sil-complete', { detail: { totalSteps: this._steps.length }, bubbles: true, composed: true })); }
    this._scheduleSync(); return true;
  }
  _blocked(index, reason) { if (this._statusEl) this._statusEl.textContent = reason === 'linear' ? 'Complete preceding steps before continuing.' : 'This step is unavailable or needs attention.'; this.dispatchEvent(new CustomEvent('sil-step-blocked', { detail: { index, stepId: this._steps[index]?.stepId || '', reason }, bubbles: true, composed: true })); }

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

    this._conduitTrack = document.createElement('div');
    this._conduitTrack.className = 'conduit-track';
    this._conduitTrack.setAttribute('part', 'conduit');
    this._conduitTrack.setAttribute('aria-hidden', 'true');

    this._conduitFill = document.createElement('div');
    this._conduitFill.className = 'conduit-fill';
    this._conduitFill.setAttribute('part', 'conduit-fill');
    this._conduitTrack.appendChild(this._conduitFill);

    this._lensEl = document.createElement('div');
    this._lensEl.className = 'lens';
    this._lensEl.setAttribute('part', 'lens');
    this._lensEl.setAttribute('aria-hidden', 'true');

    this._listEl = document.createElement('ol');
    this._listEl.className = 'step-list';
    this._listEl.setAttribute('role', 'list');

    this._railNav.append(this._conduitTrack, this._lensEl, this._listEl);

    this._stageEl = document.createElement('div');
    this._stageEl.className = 'stage';
    this._stageEl.setAttribute('part', 'stage');

    const stageHeader = document.createElement('div');
    stageHeader.className = 'stage-header';
    stageHeader.setAttribute('part', 'stage-header');

    this._stageKicker = document.createElement('span');
    this._stageKicker.className = 'stage-kicker';

    this._stageBadge = document.createElement('span');
    this._stageBadge.className = 'stage-badge';

    stageHeader.append(this._stageKicker, this._stageBadge);

    this._panelSlot = document.createElement('slot');
    this._panelSlot.name = 'active-panel';
    this._stageEl.append(stageHeader, this._panelSlot);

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
    this._steps = Array.from(this.children).filter((el) => el.tagName === 'SIL-STEP');
    this._panels = Array.from(this.children).filter((el) => el.tagName === 'SIL-STEP-PANEL');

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
    if (activeChanged) this.dispatchEvent(new CustomEvent('sil-step-change', { detail: { index: this._activeIndex, previousIndex: previous, stepId: this._steps[this._activeIndex]?.stepId || '', direction: Math.sign(this._activeIndex - previous) }, bubbles: true, composed: true }));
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
    this._stepNodes = [];
    const inlineMode = this._isInlineMode();

    this._steps.forEach((step, idx) => {
      const status = this._getStepStatus(step, idx);
      const isActive = idx === this._activeIndex;

      const li = document.createElement('li');
      li.className = 'step-item';
      li.setAttribute('data-status', status);

      const nodeWrap = document.createElement('div');
      nodeWrap.className = 'step-node-wrap';
      nodeWrap.setAttribute('aria-hidden', 'true');

      const stepNode = document.createElement('span');
      stepNode.className = 'step-node';
      stepNode.setAttribute('part', 'node');
      stepNode.appendChild(this._createNodeGlyph(status));
      nodeWrap.appendChild(stepNode);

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
      indexSpan.textContent = status === 'completed' ? '✓' : status === 'error' ? '!' : String(idx + 1);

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
      btn.addEventListener('click', (e) => this._handleStepClick(idx, e));
      btn.addEventListener('keydown', (e) => this._handleKeyDown(e, idx));

      li.append(nodeWrap, btn);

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
      this._stepNodes.push(stepNode);
    });
    this._syncStageHeader();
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

      li?.setAttribute('data-status', status);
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
        const indexSpan = btn.querySelector('.plate-index');
        if (indexSpan) {
          indexSpan.textContent = status === 'completed' ? '✓' : status === 'error' ? '!' : String(idx + 1);
        }
        const statusWrap = btn.querySelector('.plate-status');
        if (statusWrap) {
          statusWrap.replaceChildren(this._createStatusGlyph(status));
        }
        const stepNode = this._stepNodes[idx];
        if (stepNode) {
          stepNode.replaceChildren(this._createNodeGlyph(status));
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
    this._syncStageHeader();
  }

  _syncStageHeader() {
    if (!this._stageKicker || !this._stageBadge) return;
    const total = this._steps.length;
    const step = this._steps[this._activeIndex];
    if (!step || !total) {
      this._stageKicker.textContent = '';
      this._stageBadge.textContent = '';
      this._stageBadge.removeAttribute('data-status');
      return;
    }
    const status = this._getStepStatus(step, this._activeIndex);
    const num = String(this._activeIndex + 1).padStart(2, '0');
    const padTotal = String(total).padStart(2, '0');
    this._stageKicker.textContent = `STEP ${num} / ${padTotal} · ${step.label}`;
    const labels = {
      active: 'Active',
      completed: 'Completed',
      error: 'Attention Required',
      disabled: 'Unavailable',
      pending: 'Pending'
    };
    this._stageBadge.textContent = labels[status] || 'Active';
    this._stageBadge.setAttribute('data-status', status);
  }

  _createNodeGlyph(status) {
    if (status === 'completed') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('class', 'node-check');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M3.2 8.4 L6.4 11.6 L12.8 4.8');
      svg.appendChild(path);
      return svg;
    }
    if (status === 'active') {
      const core = document.createElement('span');
      core.className = 'node-core';
      return core;
    }
    if (status === 'error') {
      const err = document.createElement('span');
      err.className = 'node-error';
      err.textContent = '!';
      return err;
    }
    const ring = document.createElement('span');
    ring.className = 'node-ring';
    return ring;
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

  _handleStepClick(targetIndex, event) {
    const changed = this._setActiveInternal(targetIndex, true);
    if (!changed) return;
    const btn = this._plateButtons[targetIndex];
    if (btn && event && event.clientX) {
      const r = btn.getBoundingClientRect();
      const nx = r.width > 0 ? Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)) : 0.5;
      const ny = r.height > 0 ? Math.max(0, Math.min(1, 1 - (event.clientY - r.top) / r.height)) : 0.5;
      glassEngine.triggerRipple(this._instanceId, nx, ny, 1.05 / this.speed);
    } else {
      glassEngine.triggerRipple(this._instanceId, 0.5, 0.5, 1.05 / this.speed);
    }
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
    if (emitEvent) this.dispatchEvent(new CustomEvent('sil-step-change', { detail: { index: targetIndex, previousIndex, stepId: targetStep.stepId, step: targetStep, direction }, bubbles: true, composed: true }));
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
    this._syncStageHeader();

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

    const isVert =
      this.orientation === 'vertical' ||
      getComputedStyle(this._listEl).flexDirection === 'column';

    const targetX = btnRect.left - railRect.left - this._railNav.clientLeft;
    const targetY = btnRect.top - railRect.top - this._railNav.clientTop;
    const targetW = isVert ? 2 : btnRect.width;
    const targetH = isVert ? btnRect.height : 2;

    if (this._lensTween) {
      this._lensTween.kill();
      this._lensTween = null;
    }

    if (immediate || prefersReducedMotion()) {
      gsap.killTweensOf(this._lensEl);
      this._lensW = targetW;
      this._lensH = targetH;
      this._lensEl.style.width = `${targetW}px`;
      this._lensEl.style.height = `${targetH}px`;
      gsap.set(this._lensEl, {
        x: targetX,
        y: targetY,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      });
      glassEngine.scheduleSync();
      return;
    }

    const rawW = this._lensW || parseFloat(gsap.getProperty(this._lensEl, 'width'));
    const rawH = this._lensH || parseFloat(gsap.getProperty(this._lensEl, 'height'));
    let startScaleX = Number.isFinite(rawW) && rawW > 0 && targetW > 0 ? rawW / targetW : 1;
    let startScaleY = Number.isFinite(rawH) && rawH > 0 && targetH > 0 ? rawH / targetH : 1;
    if (Math.abs(rawW - targetW) <= 1.5) startScaleX = 1;
    if (Math.abs(rawH - targetH) <= 1.5) startScaleY = 1;
    this._lensW = targetW;
    this._lensH = targetH;

    const dur = 0.48 / this.speed;
    this._lensEl.style.width = `${targetW}px`;
    this._lensEl.style.height = `${targetH}px`;
    gsap.set(this._lensEl, {
      scaleX: startScaleX,
      scaleY: startScaleY,
      transformOrigin: '0 0'
    });

    this._lensTween = gsap.to(this._lensEl, {
      x: targetX,
      y: targetY,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      duration: dur,
      ease: 'expo.out',
      force3D: true,
      overwrite: 'auto',
      onUpdate: () => glassEngine.scheduleSync(),
    });
    glassEngine.triggerSweep(this._instanceId, direction, dur * 1.15, isVert);
    glassEngine.triggerStageSweep(this._stageId, direction, dur * 1.2);
  }

  _updateConduit(immediate = false) {
    if (!this._conduitFill || !this._conduitTrack || !this._railNav) return;
    if (this._steps.length < 2 || !this._stepNodes || this._stepNodes.length < 2) {
      this._conduitTrack.hidden = true;
      gsap.set(this._conduitFill, { scaleX: 0, scaleY: 0 });
      return;
    }

    const railRect = this._railNav.getBoundingClientRect();
    const firstRect = this._stepNodes[0].getBoundingClientRect();
    const lastRect = this._stepNodes[this._stepNodes.length - 1].getBoundingClientRect();
    if (!firstRect.width || !lastRect.width || !railRect.width) return;

    this._conduitTrack.hidden = false;
    const isVert =
      this.orientation === 'vertical' ||
      getComputedStyle(this._listEl).flexDirection === 'column';

    const activeNode = this._stepNodes[this._activeIndex] || this._stepNodes[0];
    const activeRect = activeNode.getBoundingClientRect();

    let props;
    if (isVert) {
      const cx = firstRect.left + firstRect.width / 2 - railRect.left - this._railNav.clientLeft;
      const startY = firstRect.top + firstRect.height / 2 - railRect.top - this._railNav.clientTop;
      const endY = lastRect.top + lastRect.height / 2 - railRect.top - this._railNav.clientTop;
      const activeY = activeRect.top + activeRect.height / 2 - railRect.top - this._railNav.clientTop;
      const trackLen = Math.max(0, endY - startY);
      Object.assign(this._conduitTrack.style, {
        left: `${cx - 1}px`,
        top: `${startY}px`,
        width: '2px',
        height: `${trackLen}px`
      });
      this._conduitFill.style.transformOrigin = '50% 0%';
      const progress = trackLen > 0 ? Math.max(0, Math.min(1, (activeY - startY) / trackLen)) : 0;
      props = { scaleY: progress, scaleX: 1 };
    } else {
      const cy = firstRect.top + firstRect.height / 2 - railRect.top - this._railNav.clientTop;
      const x0 = firstRect.left + firstRect.width / 2 - railRect.left - this._railNav.clientLeft;
      const x1 = lastRect.left + lastRect.width / 2 - railRect.left - this._railNav.clientLeft;
      const activeX = activeRect.left + activeRect.width / 2 - railRect.left - this._railNav.clientLeft;
      const minX = Math.min(x0, x1);
      const trackLen = Math.max(0, Math.abs(x1 - x0));
      Object.assign(this._conduitTrack.style, {
        left: `${minX}px`,
        top: `${cy - 1}px`,
        width: `${trackLen}px`,
        height: '2px'
      });
      const isRtl = x1 < x0;
      this._conduitFill.style.transformOrigin = isRtl ? '100% 50%' : '0% 50%';
      const progress = trackLen > 0 ? Math.max(0, Math.min(1, Math.abs(activeX - x0) / trackLen)) : 0;
      props = { scaleX: progress, scaleY: 1 };
    }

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

export function defineStepper() {
  if (isBrowser && 'customElements' in window) {
    if (!customElements.get('sil-step')) {
      customElements.define('sil-step', SilStep);
    }
    if (!customElements.get('sil-step-panel')) {
      customElements.define('sil-step-panel', SilStepPanel);
    }
    if (!customElements.get('sil-stepper')) {
      customElements.define('sil-stepper', SilStepper);
    }
  }
}
