/**
 * @file ui-modal.js
 * @description Standalone, repo-ready ES module for the Morphing Optical Glass
 * Modal (<ui-modal> and <ui-modal-view>).
 *
 * Signature Interactions:
 * - Geometry-Clipped Trigger-to-Modal Morph (1:1 rect morph with zero text stretch)
 * - Multi-View Fluid Height Morphing (<ui-modal-view name="...">)
 * - Interactive Pull-to-Rewind Handle (with rubber-band resistance on persistent modals)
 * - Native Top-Layer <dialog> + In-Layer Three.js Fresnel Glass via SpatialGlassEngine
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state(open), :state(persistent), :state(dragging))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface
 * - SSR-safe lifecycle (zero top-level DOM/CSSStyleSheet/WebGL access)
 * - Lazy property upgrade guards (React 19, Angular 21, Vue 3 interop)
 */

import * as THREE from 'three';
import gsap from 'gsap';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLSL_SDF,
  SpatialGlassEngine
} from './spatial-glass.js';

// ============================================================================
// 1. COMPONENT-LEVEL TOP-LAYER WEBGL FRESNEL BEVEL SHADER & EFFECTS
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const MODAL_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uHover;
  uniform float uOpacity;
  uniform float uSweep;
  uniform float uSweepPos;
  uniform vec2 uPointer;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;

    float d = sdRoundedBox(centered, halfSize, uRadius);
    float mask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (mask <= 0.001) discard;

    // Crisp optical glass Fresnel edge bevel
    float edgeRim = smoothstep(-2.4, -0.22, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.26, 1.0, vUv.y);
    float bottomMask = smoothstep(0.36, 0.0, vUv.y);

    // Pointer-tracked specular rim
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float ptrDist = length((vUv - uPointer) * aspect);
    float ptrRim = edgeRim * exp(-ptrDist * 2.4) * uHover;
    float ptrCaustic = exp(-ptrDist * 3.2) * uHover * 0.09;

    // Directional refraction sheen during morph / view resize
    float slant = (vUv.y - 0.5) * 0.16;
    float band = exp(-pow((vUv.x + slant - uSweepPos) * 4.6, 2.0));
    float sweepLight = band * uSweep;

    vec3 baseCol = uIsDark > 0.5 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 1.0, 1.0);
    vec3 col = mix(baseCol, uAccent, clamp(sweepLight * 0.36 + ptrRim * 0.28, 0.0, 0.75));

    float alpha = 0.0;
    if (uIsDark > 0.5) {
      alpha =
        edgeRim * (0.30 * topMask + 0.08 * bottomMask) +
        innerBevel * (0.06 * topMask + 0.02 * bottomMask) +
        ptrRim * 0.42 +
        ptrCaustic * 0.40 +
        sweepLight * 0.24;
    } else {
      alpha =
        edgeRim * (0.56 * topMask + 0.14 * bottomMask) +
        innerBevel * (0.11 * topMask + 0.03 * bottomMask) +
        ptrRim * 0.48 +
        ptrCaustic * 0.48 +
        sweepLight * 0.36;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.90) * mask * uOpacity);
  }
`;

class ModalGlassController {
  constructor(canvas, surfaceEl, hostEl) {
    this.canvas = canvas;
    this.surface = surfaceEl;
    this.host = hostEl;
    this.engine = new SpatialGlassEngine({
      canvas,
      layer: 'modal',
      ownsCanvas: false
    });
    this.entry = null;
  }

  start() {
    if (!isBrowser || this.entry) return;
    this.entry = this.engine.register(this.surface, {
      host: this.host,
      fragmentShader: MODAL_FRAGMENT_SHADER,
      defaultRadius: 20,
      minSize: 8,
      accentProps: ['--m-tone', '--m-primary', '--ui-primary'],
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(480, 320) },
        uHover: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: new THREE.Vector2(0.5, 0.75) }
      })
    });
  }

  stop() {
    if (!this.entry) return;
    const u = this.entry.material.uniforms;
    this.engine.unregister(this.entry, [u.uHover, u.uSweep, u.uSweepPos, u.uPointer.value]);
    this.entry = null;
  }

  dispose() {
    this.stop();
    this.engine.destroy();
  }

  schedule() {
    this.engine.schedule();
  }

  scheduleSync() {
    this.engine.scheduleSync();
  }

  invalidateAccent() {
    this.engine.invalidateAccent(this.entry);
  }

  setHover(hovered) {
    if (!this.entry || prefersReducedMotion()) return;
    this.engine.animate(this.entry, this.entry.material.uniforms.uHover, {
      value: hovered ? 1.0 : 0.0,
      duration: 0.26,
      ease: 'power2.out'
    });
  }

  setPointer(nx, ny) {
    if (!this.entry || prefersReducedMotion()) return;
    this.engine.animate(this.entry, this.entry.material.uniforms.uPointer.value, {
      x: nx,
      y: ny,
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }

  pulseSweep(duration = 0.52) {
    if (!this.entry || prefersReducedMotion()) return;
    const u = this.entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = -0.22;

    this.engine.animate(this.entry, u.uSweepPos, {
      value: 1.22,
      duration,
      ease: 'power2.out'
    });

    this.engine.fromTo(
      this.entry,
      u.uSweep,
      { value: 0 },
      {
        value: 1,
        duration: duration * 0.3,
        ease: 'power2.out',
        onComplete: () => {
          if (!this.entry) return;
          this.engine.animate(this.entry, u.uSweep, {
            value: 0,
            duration: duration * 0.7,
            ease: 'power3.out'
          });
        }
      }
    );
  }
}

// ============================================================================
// 2. <ui-modal-view> SUB-VIEW ELEMENT (MULTI-VIEW HEIGHT MORPHING)
// ============================================================================

/**
 * @tag ui-modal-view
 * @summary Declarative sub-view panel inside <ui-modal> for fluid height morphing.
 *
 * @attr {string} name - Unique view identifier referenced by <ui-modal view="..."> or `data-modal-view`.
 * @attr {boolean} active - Managed automatically by the parent <ui-modal>.
 */
export class UiModalView extends HTMLElementBase {
  connectedCallback() {
    this.style.display = this.hasAttribute('active') ? 'block' : 'none';
  }
}

// ============================================================================
// 3. <ui-modal> STYLESHEET (LAZY PER-DOCUMENT adoptedStyleSheets)
// ============================================================================

const MODAL_CSS = /* css */ `
  :host {
    display: contents;
    --m-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);
    --m-radius: var(--ui-modal-radius, 20px);
    --m-w: 480px;

    --m-primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --m-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--m-primary) 12%, transparent));
    --m-primary-ring: var(--ui-primary-ring, color-mix(in oklch, var(--m-primary) 34%, transparent));

    /* Light Mode Optical Glass Tokens */
    --g-text: oklch(0.185 0.020 260);
    --g-muted: oklch(0.48 0.016 256);
    --g-border: oklch(0.185 0.020 260 / 0.12);
    --g-hover: oklch(0.185 0.020 260 / 0.06);
    --g-handle: oklch(0.185 0.020 260 / 0.16);
    --g-backdrop: oklch(0.16 0.015 260 / 0.22);
    --g-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.94) 0%,
      oklch(0.972 0.004 250 / 0.84) 100%
    );
    --g-shadow:
      inset 0 1.5px 0 oklch(1 0 0 / 0.98),
      0 24px 60px -18px oklch(0.185 0.020 260 / 0.24),
      0 6px 18px -6px oklch(0.185 0.020 260 / 0.10);
  }

  :host([size="sm"]) { --m-w: 390px; --m-radius: 18px; }
  :host([size="md"]) { --m-w: 480px; --m-radius: 20px; }
  :host([size="lg"]) { --m-w: 660px; --m-radius: 22px; }

  :host([tone="danger"]) {
    --m-tone: var(--ui-danger, oklch(0.58 0.21 25));
    --m-tone-ring: var(--ui-danger-ring, color-mix(in oklch, var(--m-tone) 36%, transparent));
  }

  :host([tone="warning"]) {
    --m-tone: var(--ui-warning, oklch(0.68 0.16 68));
    --m-tone-ring: var(--ui-warning-ring, color-mix(in oklch, var(--m-tone) 38%, transparent));
  }

  :host([tone="success"]) {
    --m-tone: var(--ui-success, oklch(0.56 0.15 152));
    --m-tone-ring: var(--ui-success-ring, color-mix(in oklch, var(--m-tone) 34%, transparent));
  }

  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --m-primary: var(--ui-primary, oklch(0.668762 0.174564 266.802));
    --g-text: oklch(0.95 0.005 260);
    --g-muted: oklch(0.64 0.013 260);
    --g-border: oklch(1 0 0 / 0.13);
    --g-hover: oklch(1 0 0 / 0.08);
    --g-handle: oklch(1 0 0 / 0.20);
    --g-backdrop: oklch(0.04 0.006 260 / 0.56);
    --g-bg: linear-gradient(
      180deg,
      oklch(0.19 0.008 260 / 0.90) 0%,
      oklch(0.13 0.008 260 / 0.84) 100%
    );
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.20),
      0 28px 72px -16px oklch(0 0 0 / 0.82),
      0 6px 20px -4px oklch(0 0 0 / 0.55);
  }

  :host-context([data-theme="dark"]):host([tone="success"]),
  :host-context(.dark):host([tone="success"]) {
    --m-tone: var(--ui-success, oklch(0.75 0.15 158));
  }

  :host-context([data-theme="dark"]):host([tone="warning"]),
  :host-context(.dark):host([tone="warning"]) {
    --m-tone: var(--ui-warning, oklch(0.80 0.16 78));
  }

  :host-context([data-theme="dark"]):host([tone="danger"]),
  :host-context(.dark):host([tone="danger"]) {
    --m-tone: var(--ui-danger, oklch(0.70 0.19 25));
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  dialog.native-dialog {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    overflow: hidden;
    display: none;
  }

  dialog.native-dialog[open] {
    display: block;
  }

  dialog.native-dialog::backdrop {
    background: transparent;
  }

  .backdrop-layer {
    position: fixed;
    inset: 0;
    background: var(--g-backdrop);
    backdrop-filter: blur(10px) saturate(125%);
    -webkit-backdrop-filter: blur(10px) saturate(125%);
    opacity: 0;
    z-index: 0;
  }

  .modal-webgl {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 2;
  }

  .morph-shell {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1;
    border-radius: var(--m-radius);
    background: var(--g-bg);
    border: 1px solid var(--m-tone-ring, var(--g-border));
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    box-shadow: var(--g-shadow);
    color: var(--g-text);
    font-family: var(--m-font);
    overflow: hidden;
    opacity: 0;
    will-change: transform, width, height, border-radius, opacity;
  }

  .content-stage {
    width: var(--stage-w, 480px);
    max-width: calc(100vw - 24px);
    display: flex;
    flex-direction: column;
    opacity: 0;
    will-change: opacity, transform;
  }

  .grab-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    height: 36px;
    padding: 0 12px;
    cursor: grab;
    user-select: none;
    touch-action: none;
    flex-shrink: 0;
  }

  .grab-bar:active {
    cursor: grabbing;
  }

  .grab-pill {
    width: 36px;
    height: 4px;
    border-radius: 999px;
    background: var(--g-handle);
    transition: width 0.2s ease, background-color 0.2s ease;
  }

  .grab-bar:hover .grab-pill {
    width: 46px;
    background: var(--m-primary);
  }

  .close-btn {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--g-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: background-color 0.16s ease, color 0.16s ease;
  }

  .close-btn:hover {
    background: var(--g-hover);
    color: var(--g-text);
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--m-primary);
    outline-offset: 1px;
  }

  .body-viewport {
    padding: 0.35rem 1.45rem 1.4rem;
    max-height: calc(100vh - 84px);
    overflow-y: auto;
    scrollbar-width: thin;
  }

  :host([placement="sheet"]) .body-viewport {
    max-height: calc(100vh - 68px);
  }

  @media (prefers-reduced-motion: reduce) {
    .grab-pill, .close-btn {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .backdrop-layer,
    .morph-shell {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    .morph-shell {
      border: 1px solid CanvasText;
    }
  }
`;

const modalSheet = createSheet(MODAL_CSS);

// ============================================================================
// 4. <ui-modal> CUSTOM ELEMENT
// ============================================================================

/**
 * @tag ui-modal
 * @summary Native Top-Layer <dialog> modal featuring 1:1 geometry-clipped trigger morphing,
 * multi-view fluid height morphing (<ui-modal-view>), interactive pull-to-rewind dismissal,
 * and an in-layer Three.js Fresnel optical bevel shader powered by SpatialGlassEngine.
 *
 * @slot - Modal content or multiple <ui-modal-view name="..."> sub-views.
 *         Any descendant with `data-modal-view="target"` switches views smoothly;
 *         any descendant with `data-modal-close="reason"` closes the modal.
 *
 * @attr {boolean} open - Reflects whether the modal is currently open.
 * @attr {'sm'|'md'|'lg'} size - Width tier: sm (390px), md (480px), lg (660px) (default: 'md').
 * @attr {'center'|'sheet'} placement - Modal position: centered dialog or right floating sheet (default: 'center').
 * @attr {'warning'|'danger'|'success'} tone - Optional semantic border & Fresnel highlight tone.
 * @attr {string} view - Active <ui-modal-view> name for multi-view height morphing.
 * @attr {boolean} persistent - Prevents dismissal via backdrop click, Escape key, or pull-to-rewind.
 * @attr {number|string} speed - GSAP animation speed multiplier (default: inherits `--ui-motion-speed` or 0.8).
 *
 * @prop {boolean} open - Gets or sets open state.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets size tier.
 * @prop {'center'|'sheet'} placement - Gets or sets placement mode.
 * @prop {string} tone - Gets or sets semantic tone.
 * @prop {string} view - Gets or sets active view name.
 * @prop {boolean} persistent - Gets or sets persistent mode.
 * @prop {string} speed - Gets or sets speed attribute override.
 *
 * @fires {CustomEvent<{id: string, placement: string}>} ui-modal-open - Fired when the modal opens.
 * @fires {CustomEvent<{id: string, view: string}>} ui-modal-view - Fired when switching between <ui-modal-view> panels.
 * @fires {CustomEvent<{id: string, reason: string}>} ui-modal-close - Fired when the modal finishes closing.
 * @fires {CustomEvent<{id: string, trigger: string}>} ui-modal-blocked - Fired when persistent mode blocks dismissal.
 *
 * @csspart dialog - Native top-layer <dialog> container.
 * @csspart backdrop - Blurred ambient backdrop layer.
 * @csspart surface - Morphing optical glass shell.
 * @csspart content - Crisp fixed-width inner content stage.
 * @csspart handle - Top pull-to-rewind grab bar.
 * @csspart close - Minimalist close (x) icon button.
 * @csspart body - Scrollable modal body viewport.
 *
 * @cssprop [--ui-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--ui-modal-radius=20px] - Modal outer corner radius.
 * @cssprop [--ui-motion-speed=0.8] - GSAP animation speed multiplier.
 */
export class UiModal extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'view', 'size', 'placement', 'tone', 'persistent', 'speed'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._domBuilt = false;
    this._bound = false;
    this._glass = null;
    this._isOpen = false;
    this._isClosing = false;
    this._sourceEl = null;
    this._fallbackFocusEl = null;
    this._sourcePrevStyle = null;
    this._targetRect = null;
    this._initialView = null;

    // Pull-to-rewind drag state
    this._dragging = false;
    this._dragStartX = 0;
    this._dragStartY = 0;

    this._onWindowResize = () => {
      if (this._isOpen && !this._isClosing) this._recenterImmediate();
    };
  }

  get open() {
    return this._isOpen;
  }
  set open(val) {
    if (val) this.show();
    else this.close('property');
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get placement() {
    return this.getAttribute('placement') === 'sheet' ? 'sheet' : 'center';
  }
  set placement(val) {
    this.setAttribute('placement', val === 'sheet' ? 'sheet' : 'center');
  }

  get tone() {
    return this.getAttribute('tone') || '';
  }
  set tone(val) {
    if (val) this.setAttribute('tone', String(val));
    else this.removeAttribute('tone');
  }

  get view() {
    return this.getAttribute('view') || '';
  }
  set view(val) {
    if (val) this.setView(String(val));
    else this.removeAttribute('view');
  }

  get persistent() {
    return this.hasAttribute('persistent');
  }
  set persistent(val) {
    this.toggleAttribute('persistent', Boolean(val));
  }

  get speed() {
    return this.getAttribute('speed') || '';
  }
  set speed(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('speed', String(val));
    else this.removeAttribute('speed');
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, modalSheet, MODAL_CSS);

    const dialog = document.createElement('dialog');
    dialog.className = 'native-dialog';
    dialog.setAttribute('part', 'dialog');
    dialog.innerHTML = `
      <div class="backdrop-layer" part="backdrop" aria-hidden="true"></div>
      <div class="morph-shell" part="surface">
        <div class="content-stage" part="content">
          <div class="grab-bar" part="handle" title="Drag to rewind and close">
            <span class="grab-pill" aria-hidden="true"></span>
            <button type="button" class="close-btn" part="close" aria-label="Close modal">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          <div class="body-viewport" part="body">
            <slot></slot>
          </div>
        </div>
      </div>
      <canvas class="modal-webgl" aria-hidden="true"></canvas>
    `;

    this.shadowRoot.appendChild(dialog);

    this._dialog = dialog;
    this._backdrop = dialog.querySelector('.backdrop-layer');
    this._shell = dialog.querySelector('.morph-shell');
    this._stage = dialog.querySelector('.content-stage');
    this._grabBar = dialog.querySelector('.grab-bar');
    this._closeBtn = dialog.querySelector('.close-btn');
    this._canvas = dialog.querySelector('.modal-webgl');
    this._glass = new ModalGlassController(this._canvas, this._shell, this);
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['size', 'placement', 'tone', 'view', 'persistent', 'speed']) {
      upgradeProperty(this, prop);
    }

    this._initialView = this.getAttribute('view') || null;
    this._syncViews(false);
    this._syncCustomStates();

    if (!this._bound) {
      this._bindEvents();
      this._bound = true;
    }

    if (isBrowser) {
      window.addEventListener('resize', this._onWindowResize, { passive: true });
    }

    if (this.hasAttribute('open') && !this._isOpen) {
      this.show();
    }
  }

  disconnectedCallback() {
    if (isBrowser) {
      window.removeEventListener('resize', this._onWindowResize);
    }
    this._restoreSourceElement(false);
    this._glass?.dispose();
    if (this._dialog?.open) {
      this._dialog.close();
    }
    this._isOpen = false;
    this._isClosing = false;
    gsap.killTweensOf([this._backdrop, this._shell, this._stage].filter(Boolean));
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    if (name === 'view') {
      this._syncViews(this._isOpen);
    } else if (name === 'tone') {
      this._glass?.invalidateAccent();
    } else if (name === 'persistent') {
      this._syncCustomStates();
    } else if (name === 'open') {
      if (newVal !== null && !this._isOpen) this.show();
      else if (newVal === null && this._isOpen) this.close('attribute');
    } else if ((name === 'size' || name === 'placement') && this._isOpen) {
      this._recenterImmediate();
    }
  }

  _syncCustomStates() {
    if (!this._internals?.states) return;
    const st = this._internals.states;
    const set = (k, on) => (on ? st.add(k) : st.delete(k));
    set('open', this._isOpen);
    set('persistent', this.persistent);
    set('dragging', this._dragging);
  }

  _bindEvents() {
    this._closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close('close-button');
    });

    this._backdrop.addEventListener('click', () => {
      if (this.persistent) this._rebound('backdrop');
      else this.close('backdrop');
    });

    this._dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (this.persistent) this._rebound('escape');
      else this.close('escape');
    });

    // Delegate [data-modal-view] and [data-modal-close] inside slotted light DOM
    this.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const viewBtn = target.closest('[data-modal-view]');
      if (viewBtn) {
        this.setView(viewBtn.getAttribute('data-modal-view'));
        return;
      }
      const closeBtn = target.closest('[data-modal-close]');
      if (closeBtn) {
        this.close(closeBtn.getAttribute('data-modal-close') || 'action');
      }
    });

    // Pointer-tracked Fresnel rim illumination
    this._shell.addEventListener('pointerenter', () => this._glass.setHover(true));
    this._shell.addEventListener('pointermove', (e) => {
      const rect = this._shell.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, 1.0 - (e.clientY - rect.top) / rect.height));
        this._glass.setPointer(nx, ny);
      }
    });
    this._shell.addEventListener('pointerleave', () => {
      this._glass.setHover(false);
      this._glass.setPointer(0.5, 0.75);
    });

    this._bindPullToRewind();
  }

  _measureTargetGeometry() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isSheet = this.placement === 'sheet';
    const sizeMap = { sm: 390, md: 480, lg: 660 };
    const desiredW = sizeMap[this.size] || 480;
    const width = Math.min(desiredW, vw - 24);

    this._stage.style.setProperty('--stage-w', `${width}px`);
    const naturalH = this._stage.offsetHeight || 240;
    const height = isSheet ? vh - 32 : Math.min(naturalH, vh - 40);

    const x = isSheet ? vw - width - 16 : Math.round((vw - width) * 0.5);
    const y = isSheet ? 16 : Math.round((vh - height) * 0.5);
    const radius = parseFloat(getComputedStyle(this).getPropertyValue('--m-radius')) || 20;

    return { x, y, width, height, radius };
  }

  _recenterImmediate() {
    const t = this._measureTargetGeometry();
    this._targetRect = t;
    gsap.set(this._shell, {
      x: t.x,
      y: t.y,
      width: t.width,
      height: t.height,
      borderRadius: t.radius
    });
    this._glass?.scheduleSync();
  }

  /** Switch to a named <ui-modal-view> with fluid optical glass height morphing. */
  setView(viewName) {
    if (!viewName || this.getAttribute('view') === viewName) return;
    this.setAttribute('view', viewName);
    this.dispatchEvent(
      new CustomEvent('ui-modal-view', {
        bubbles: true,
        composed: true,
        detail: { id: this.id || '', view: viewName }
      })
    );
  }

  _syncViews(animate = false) {
    const views = Array.from(this.querySelectorAll(':scope > ui-modal-view'));
    if (!views.length) return;

    const targetName = this.getAttribute('view') || views[0].getAttribute('name');
    const prevRect = animate ? this._shell.getBoundingClientRect() : null;

    views.forEach((v) => {
      const isMatch = v.getAttribute('name') === targetName;
      v.toggleAttribute('active', isMatch);
      v.style.display = isMatch ? 'block' : 'none';
    });

    if (!animate || !this._isOpen || !prevRect) return;

    const nextTarget = this._measureTargetGeometry();
    this._targetRect = nextTarget;
    const speed = getMotionSpeed(this);
    const activeView = views.find((v) => v.getAttribute('name') === targetName);

    if (prefersReducedMotion()) {
      gsap.set(this._shell, {
        x: nextTarget.x,
        y: nextTarget.y,
        width: nextTarget.width,
        height: nextTarget.height
      });
      this._glass?.scheduleSync();
      return;
    }

    gsap.fromTo(
      this._shell,
      { height: prevRect.height, y: prevRect.top },
      {
        height: nextTarget.height,
        y: nextTarget.y,
        duration: 0.42 / speed,
        ease: 'expo.out',
        overwrite: 'auto',
        onUpdate: () => this._glass?.scheduleSync()
      }
    );

    if (activeView) {
      gsap.fromTo(
        activeView,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34 / speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
    }

    this._glass.pulseSweep(0.48 / speed);
  }

  _bindPullToRewind() {
    const onDown = (e) => {
      if (e.target.closest('button') || !this._isOpen || this._isClosing) return;
      this._dragging = true;
      this._dragStartX = e.clientX;
      this._dragStartY = e.clientY;
      this._syncCustomStates();
      this._grabBar.setPointerCapture(e.pointerId);
    };

    const onMove = (e) => {
      if (!this._dragging || !this._targetRect) return;
      const dx = e.clientX - this._dragStartX;
      const dy = e.clientY - this._dragStartY;
      const isSheet = this.placement === 'sheet';
      const isPersistent = this.persistent;

      const resist = isPersistent ? 0.22 : 0.78;
      const pullDist = isSheet ? Math.max(0, dx) : Math.hypot(dx * 0.5, Math.max(0, dy));
      const progress = Math.min(1, pullDist / 190);

      const t = this._targetRect;
      const scale = isPersistent ? 1 - progress * 0.02 : 1 - progress * 0.14;

      gsap.set(this._shell, {
        x: t.x + dx * resist,
        y: isSheet ? t.y : t.y + dy * resist,
        scale
      });
      this._glass?.scheduleSync();

      if (!isPersistent) {
        gsap.set(this._backdrop, { opacity: Math.max(0.22, 1 - progress * 0.72) });
      }
    };

    const onUp = (e) => {
      if (!this._dragging || !this._targetRect) return;
      this._dragging = false;
      this._syncCustomStates();
      const dx = e.clientX - this._dragStartX;
      const dy = e.clientY - this._dragStartY;
      const isSheet = this.placement === 'sheet';
      const dist = isSheet ? dx : Math.hypot(dx * 0.5, Math.max(0, dy));

      if (!this.persistent && dist > 82) {
        this.close('pull-rewind');
      } else {
        const t = this._targetRect;
        const speed = getMotionSpeed(this);
        gsap.to(this._shell, {
          x: t.x,
          y: t.y,
          scale: 1,
          duration: 0.44 / speed,
          ease: 'expo.out',
          onUpdate: () => this._glass?.scheduleSync()
        });
        gsap.to(this._backdrop, {
          opacity: 1,
          duration: 0.28 / speed,
          ease: 'power2.out'
        });
        if (this.persistent && dist > 30) {
          this._glass.pulseSweep(0.45 / speed);
        }
      }
    };

    this._grabBar.addEventListener('pointerdown', onDown);
    this._grabBar.addEventListener('pointermove', onMove);
    this._grabBar.addEventListener('pointerup', onUp);
    this._grabBar.addEventListener('pointercancel', onUp);
  }

  _hideSourceElement(el) {
    if (!el || typeof HTMLElement === 'undefined' || !(el instanceof HTMLElement)) return;
    this._sourcePrevStyle = {
      opacity: el.style.opacity,
      pointerEvents: el.style.pointerEvents
    };
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
  }

  _restoreSourceElement(restoreFocus = true) {
    if (this._sourceEl && typeof HTMLElement !== 'undefined' && this._sourceEl instanceof HTMLElement && this._sourcePrevStyle) {
      this._sourceEl.style.opacity = this._sourcePrevStyle.opacity;
      this._sourceEl.style.pointerEvents = this._sourcePrevStyle.pointerEvents;
      if (restoreFocus && typeof this._sourceEl.focus === 'function') {
        this._sourceEl.focus();
      }
    } else if (restoreFocus && this._fallbackFocusEl && typeof this._fallbackFocusEl.focus === 'function' && this._fallbackFocusEl.isConnected) {
      this._fallbackFocusEl.focus();
    }
    this._sourcePrevStyle = null;
    this._fallbackFocusEl = null;
  }

  /**
   * Open the modal. Pass an optional trigger HTMLElement (`sourceEl`) to morph
   * its exact bounding geometry seamlessly into the optical glass modal.
   */
  show(sourceEl = null) {
    if (!isBrowser) return;
    this._buildDom();
    if (this._isOpen) return;

    this._isOpen = true;
    this._isClosing = false;
    this._sourceEl = sourceEl || null;
    this._fallbackFocusEl = !sourceEl ? document.activeElement : null;

    if (this._initialView) {
      this.setAttribute('view', this._initialView);
      this._syncViews(false);
    }

    if (!this.hasAttribute('open')) this.setAttribute('open', '');
    this._syncCustomStates();

    if (!this._dialog.open) this._dialog.showModal();
    this._glass.start();

    const t = this._measureTargetGeometry();
    this._targetRect = t;
    const speed = getMotionSpeed(this);

    gsap.killTweensOf([this._backdrop, this._shell, this._stage]);

    const srcRect =
      this._sourceEl && typeof this._sourceEl.getBoundingClientRect === 'function'
        ? this._sourceEl.getBoundingClientRect()
        : null;
    const srcRadius = this._sourceEl
      ? parseFloat(getComputedStyle(this._sourceEl).borderRadius) || 14
      : 16;

    if (this._sourceEl) {
      this._hideSourceElement(this._sourceEl);
    }

    if (prefersReducedMotion()) {
      gsap.set(this._backdrop, { opacity: 1 });
      gsap.set(this._shell, {
        x: t.x,
        y: t.y,
        width: t.width,
        height: t.height,
        borderRadius: t.radius,
        scale: 1,
        opacity: 1
      });
      gsap.set(this._stage, { opacity: 1, y: 0 });
      this._glass.scheduleSync();
    } else if (srcRect && srcRect.width >= 10) {
      // 1:1 Geometry-Clipped Trigger-to-Modal Morph
      gsap.fromTo(
        this._backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.38 / speed, ease: 'power3.out' }
      );

      gsap.fromTo(
        this._shell,
        {
          x: srcRect.left,
          y: srcRect.top,
          width: srcRect.width,
          height: srcRect.height,
          borderRadius: srcRadius,
          scale: 1,
          opacity: 0.92
        },
        {
          x: t.x,
          y: t.y,
          width: t.width,
          height: t.height,
          borderRadius: t.radius,
          opacity: 1,
          duration: 0.48 / speed,
          ease: 'expo.out',
          onUpdate: () => this._glass?.scheduleSync()
        }
      );

      gsap.fromTo(
        this._stage,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.30 / speed,
          delay: 0.14 / speed,
          ease: 'power3.out'
        }
      );

      this._glass.pulseSweep(0.56 / speed);
    } else {
      // Clean fallback entrance when opened programmatically without a trigger element
      gsap.fromTo(
        this._backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.34 / speed, ease: 'power3.out' }
      );

      gsap.fromTo(
        this._shell,
        {
          x: t.x,
          y: t.y + 18,
          width: t.width,
          height: t.height,
          borderRadius: t.radius,
          scale: 0.96,
          opacity: 0
        },
        {
          x: t.x,
          y: t.y,
          scale: 1,
          opacity: 1,
          duration: 0.42 / speed,
          ease: 'expo.out',
          onUpdate: () => this._glass?.scheduleSync()
        }
      );

      gsap.fromTo(
        this._stage,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.28 / speed, delay: 0.08 / speed, ease: 'power3.out' }
      );

      this._glass.pulseSweep(0.52 / speed);
    }

    this.dispatchEvent(
      new CustomEvent('ui-modal-open', {
        bubbles: true,
        composed: true,
        detail: { id: this.id || '', placement: this.placement }
      })
    );
  }

  /** Close the modal, smoothly rewinding into `sourceEl` if one was provided. */
  close(reason = 'programmatic') {
    if (!this._isOpen || this._isClosing) return;
    this._isClosing = true;

    const finish = () => {
      this._isOpen = false;
      this._isClosing = false;
      if (this._glass) this._glass.stop();
      if (this._dialog.open) this._dialog.close();
      if (this.hasAttribute('open')) this.removeAttribute('open');
      this._syncCustomStates();
      this._restoreSourceElement(true);

      this.dispatchEvent(
        new CustomEvent('ui-modal-close', {
          bubbles: true,
          composed: true,
          detail: { id: this.id || '', reason }
        })
      );
    };

    const srcRect =
      this._sourceEl && typeof this._sourceEl.getBoundingClientRect === 'function'
        ? this._sourceEl.getBoundingClientRect()
        : null;
    const srcRadius = this._sourceEl
      ? parseFloat(getComputedStyle(this._sourceEl).borderRadius) || 14
      : 16;

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const speed = getMotionSpeed(this);
    gsap.killTweensOf([this._backdrop, this._shell, this._stage]);

    gsap.to(this._stage, {
      opacity: 0,
      duration: 0.14 / speed,
      ease: 'power2.in'
    });

    gsap.to(this._backdrop, {
      opacity: 0,
      duration: 0.30 / speed,
      ease: 'power2.out'
    });

    if (srcRect && srcRect.width >= 10) {
      gsap.to(this._shell, {
        x: srcRect.left,
        y: srcRect.top,
        width: srcRect.width,
        height: srcRect.height,
        borderRadius: srcRadius,
        scale: 1,
        opacity: 0.85,
        duration: 0.36 / speed,
        ease: 'expo.out',
        onUpdate: () => this._glass?.scheduleSync(),
        onComplete: finish
      });
    } else {
      const t = this._targetRect || this._measureTargetGeometry();
      gsap.to(this._shell, {
        y: t.y + 14,
        scale: 0.96,
        opacity: 0,
        duration: 0.24 / speed,
        ease: 'power3.in',
        onUpdate: () => this._glass?.scheduleSync(),
        onComplete: finish
      });
    }
  }

  _rebound(trigger) {
    if (!prefersReducedMotion()) {
      const speed = getMotionSpeed(this);
      gsap.fromTo(
        this._shell,
        { scale: 1.025 },
        {
          scale: 1,
          duration: 0.38 / speed,
          ease: 'elastic.out(1.2, 0.45)',
          onUpdate: () => this._glass?.scheduleSync()
        }
      );
      this._glass.pulseSweep(0.46 / speed);
    }

    this.dispatchEvent(
      new CustomEvent('ui-modal-blocked', {
        bubbles: true,
        composed: true,
        detail: { id: this.id || '', trigger }
      })
    );
  }
}

// ============================================================================
// 5. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

if (isBrowser && 'customElements' in window) {
  if (!customElements.get('ui-modal-view')) {
    customElements.define('ui-modal-view', UiModalView);
  }
  if (!customElements.get('ui-modal')) {
    customElements.define('ui-modal', UiModal);
  }
}
