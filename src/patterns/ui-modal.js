/**
 * @file ui-modal.js
 * @description Standalone, repo-ready ES module for the Morphing Optical Glass
 * Modal (<sil-dialog> and <sil-dialog-view>).
 *
 * Signature Interactions:
 * - Geometry-Clipped Trigger-to-Modal Morph (1:1 rect morph with zero text stretch)
 * - Multi-View Fluid Height Morphing (<sil-dialog-view name="...">)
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

import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';
// Tooltip import removed with drag handle

// ============================================================================
// 1. NON-BREAKING MODAL LIFECYCLE STUB (CONTOUR LIGHT VIA CSS RAISED_CONTOUR_CSS)
// ============================================================================

class ModalGlassController {
  constructor(canvas, surfaceEl, hostEl) {
    this.canvas = canvas;
    this.surface = surfaceEl;
    this.host = hostEl;
    this.entry = null;
  }
  start() {}
  stop() {}
  dispose() {}
  schedule() {}
  scheduleSync() {}
  invalidateAccent() {}
  setHover() {}
  setPointer() {}
  pulseSweep() {}
}

// ============================================================================
// 2. <sil-dialog-view> SUB-VIEW ELEMENT (MULTI-VIEW HEIGHT MORPHING)
// ============================================================================

/**
 * @tag sil-dialog-view
 * @summary Declarative sub-view panel inside <sil-dialog> for fluid height morphing.
 *
 * @attr {string} name - Unique view identifier referenced by <sil-dialog view="..."> or `data-modal-view`.
 * @attr {boolean} active - Managed automatically by the parent <sil-dialog>.
 */
export class SilDialogView extends HTMLElementBase {
  static get observedAttributes() { return ['name', 'active']; }

  get name() { return this.getAttribute('name') || ''; }
  set name(value) { this.setAttribute('name', String(value ?? '')); }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name !== 'name' || oldValue === newValue || !this.isConnected) return;
    const dialog = this.parentElement;
    if (dialog?.localName === 'sil-dialog' && dialog._domBuilt) dialog._syncViews(dialog.open);
  }

  connectedCallback() {
    upgradeProperty(this, 'name');
    this.style.display = this.hasAttribute('active') ? 'block' : 'none';
  }
}

// ============================================================================
// 3. <sil-dialog> STYLESHEET (LAZY PER-DOCUMENT adoptedStyleSheets)
// ============================================================================

const MODAL_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: contents;
    --m-font: var(--sil-font-family-sans);
    --m-radius: var(--sil-dialog-radius, var(--sil-radius-raised));
    --m-w: 480px;

    --m-primary: var(--sil-accent);
    --m-primary-soft: var(--sil-accent-soft);
    --m-primary-ring: var(--sil-accent);

    --g-handle: var(--sil-muted);
    --g-backdrop: var(--sil-color-backdrop);
    --g-bg: var(--sil-raised);
    --g-shadow: var(--sil-overlay-shadow);
  }

  :host([size="sm"]) { --m-w: 390px; --m-radius: var(--sil-radius-raised); }
  :host([size="md"]) { --m-w: 480px; --m-radius: var(--sil-radius-raised); }
  :host([size="lg"]) { --m-w: 660px; --m-radius: var(--sil-radius-raised); }

  :host([tone="danger"]) {
    --m-tone: var(--sil-color-status-danger);
    --m-tone-ring: var(--sil-color-status-danger-ring);
  }

  :host([tone="warning"]) {
    --m-tone: var(--sil-color-status-warning);
    --m-tone-ring: var(--sil-color-status-warning-ring);
  }

  :host([tone="success"]) {
    --m-tone: var(--sil-color-status-success);
    --m-tone-ring: var(--sil-color-status-success-ring);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  dialog.native-dialog {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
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

  .sr-desc {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
    pointer-events: none;
  }

  .backdrop-layer {
    position: fixed;
    inset: 0;
    background: var(--g-backdrop);
    opacity: 0;
    z-index: 0;
  }

  .modal-webgl {
    display: none;
  }

  .morph-shell {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1;
    border-radius: var(--m-radius);
    background: var(--g-bg);
    border: 1px solid var(--m-tone-ring, var(--sil-overlay-edge));
    box-shadow: var(--g-shadow);
    color: var(--sil-text);
    font-family: var(--m-font);
    overflow: visible;
    opacity: 0;
    will-change: transform, opacity;
  }

  .content-stage {
    width: var(--stage-w, 480px);
    max-width: calc(100vw - 24px);
    display: flex;
    flex-direction: column;
    border-radius: inherit;
    overflow: hidden;
    opacity: 0;
    will-change: opacity, transform;
  }

  .modal-head {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    position: relative;
    height: 36px;
    padding: 0 var(--sil-space-sm);
    flex-shrink: 0;
  }

  .close-btn {
    position: absolute;
    inset-inline-end: var(--sil-space-sm);
    top: 50%;
    transform: translateY(-50%);
    width: 28px;
    height: 28px;
    border: none;
    border-radius: var(--sil-radius-sm);
    background: transparent;
    color: var(--g-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    -webkit-appearance: none;
    appearance: none;
    transition: background-color 0.16s ease, color 0.16s ease;
  }

  .close-btn::after {
    content: '';
    position: absolute;
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
    min-width: var(--sil-touch-target-min);
    min-height: var(--sil-touch-target-min);
  }

  .close-btn:hover {
    background: var(--g-hover);
    color: var(--g-text);
  }

  .close-btn:active {
    transform: translateY(-50%) scale(0.94);
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--sil-color-focus-ring);
    outline-offset: 2px;
  }

  .body-viewport {
    padding: var(--sil-space-micro) var(--sil-space-md) var(--sil-space-md);
    max-height: calc(100vh - 84px);
    max-height: calc(100dvh - 84px);
    overflow-y: auto;
    scrollbar-width: thin;
  }

  :host([placement="sheet"]) .body-viewport {
    max-height: calc(100vh - 68px);
    max-height: calc(100dvh - 68px);
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .backdrop-layer, .morph-shell {
      background: var(--sil-color-surface-solid);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .grab-pill, .close-btn {
      transition: none;
    }
    .close-btn:active {
      transform: translateY(-50%);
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
// 4. <sil-dialog> CUSTOM ELEMENT
// ============================================================================

/**
 * @tag sil-dialog
 * @summary Native Top-Layer <dialog> modal featuring 1:1 geometry-clipped trigger morphing,
 * multi-view fluid height morphing (<sil-dialog-view>), interactive pull-to-rewind dismissal,
 * and an in-layer Three.js Fresnel optical bevel shader powered by SpatialGlassEngine.
 *
 * @slot - Modal content or multiple <sil-dialog-view name="..."> sub-views.
 *         Any descendant with `data-modal-view="target"` switches views smoothly;
 *         any descendant with `data-modal-close="reason"` closes the modal.
 *
 * @attr {boolean} open - Reflects whether the modal is currently open.
 * @attr {'sm'|'md'|'lg'} size - Width tier: sm (390px), md (480px), lg (660px) (default: 'md').
 * @attr {'center'|'sheet'} placement - Modal position: centered dialog or right floating sheet (default: 'center').
 * @attr {'warning'|'danger'|'success'} tone - Optional semantic border & Fresnel highlight tone.
 * @attr {string} view - Active <sil-dialog-view> name for multi-view height morphing.
 * @attr {boolean} persistent - Prevents dismissal via backdrop click, Escape key, or pull-to-rewind.
 * @attr {number|string} speed - GSAP animation speed multiplier (default: inherits `--sil-motion-speed` or 0.8).
 *
 * @prop {boolean} open - Gets or sets open state.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets size tier.
 * @prop {'center'|'sheet'} placement - Gets or sets placement mode.
 * @prop {string} tone - Gets or sets semantic tone.
 * @prop {string} view - Gets or sets active view name.
 * @prop {boolean} persistent - Gets or sets persistent mode.
 * @prop {string} speed - Gets or sets speed attribute override.
 *
 * @fires {CustomEvent<{id: string, placement: string}>} sil-dialog-open - Fired when the modal opens.
 * @fires {CustomEvent<{id: string, view: string}>} sil-dialog-view - Fired when switching between <sil-dialog-view> panels.
 * @fires {CustomEvent<{id: string, reason: string}>} sil-dialog-close - Fired when the modal finishes closing.
 * @fires {CustomEvent<{id: string, trigger: string}>} sil-dialog-blocked - Fired when persistent mode blocks dismissal.
 *
 * @csspart dialog - Native top-layer <dialog> container.
 * @csspart backdrop - Blurred ambient backdrop layer.
 * @csspart surface - Morphing optical glass shell.
 * @csspart content - Crisp fixed-width inner content stage.
 * @csspart handle - Top pull-to-rewind grab bar.
 * @csspart close - Minimalist close (x) icon button.
 * @csspart body - Scrollable modal body viewport.
 *
 * @cssprop [--sil-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--sil-dialog-radius=20px] - Modal outer corner radius.
 * @cssprop [--sil-motion-speed=0.8] - GSAP animation speed multiplier.
 */
export class SilDialog extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'view', 'size', 'placement', 'tone', 'persistent', 'speed', 'label', 'aria-label', 'aria-labelledby', 'aria-describedby'];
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

  get label() {
    return this.getAttribute('label') || '';
  }
  set label(val) {
    if (val) this.setAttribute('label', String(val));
    else this.removeAttribute('label');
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
      <div class="morph-shell raised-layer" part="surface">
        <span class="contour-light" aria-hidden="true"></span>
        <div class="content-stage" part="content">
          <div class="modal-head" part="header">
            <button type="button" class="close-btn" part="close" aria-label="Close modal">
              ${renderIconSvg('close', { size: '15' })}
            </button>
          </div>
          <div class="body-viewport" part="body">
            <slot></slot>
          </div>
        </div>
      </div>
      <span class="sr-desc" id="dialog-desc"></span>
      <canvas class="modal-webgl" aria-hidden="true"></canvas>
    `;

    this.shadowRoot.appendChild(dialog);

    this._dialog = dialog;
    this._descEl = dialog.querySelector('#dialog-desc');
    this._defaultSlot = dialog.querySelector('.body-viewport slot');
    this._backdrop = dialog.querySelector('.backdrop-layer');
    this._shell = dialog.querySelector('.morph-shell');
    this._stage = dialog.querySelector('.content-stage');
    this._closeBtn = dialog.querySelector('.close-btn');
    this._canvas = dialog.querySelector('.modal-webgl');
    this._glass = new ModalGlassController(this._canvas, this._shell, this);
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['size', 'placement', 'tone', 'view', 'persistent', 'speed', 'label']) {
      upgradeProperty(this, prop);
    }

    this._initialView = this.getAttribute('view') || null;
    this._syncViews(false);
    this._syncCustomStates();
    this._syncA11y();

    if (!this._bound) {
      this._bindEvents();
      this._defaultSlot?.addEventListener('slotchange', () => this._syncA11y());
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
    clearTimeout(this._closeTimer);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    if (name === 'view') {
      this._syncViews(this._isOpen);
      this._syncA11y();
    } else if (name === 'tone') {
      this._glass?.invalidateAccent();
    } else if (name === 'persistent') {
      this._syncCustomStates();
    } else if (name === 'label' || name === 'aria-label' || name === 'aria-labelledby' || name === 'aria-describedby') {
      this._syncA11y();
    } else if (name === 'open') {
      if (newVal !== null && !this._isOpen) this.show();
      else if (newVal === null && this._isOpen) this.close('attribute');
    } else if ((name === 'size' || name === 'placement') && this._isOpen) {
      this._recenterImmediate();
    }
  }

  _resolveIdsText(idsAttr) {
    const ids = String(idsAttr || '').trim().split(/\s+/).filter(Boolean);
    if (!ids.length) return '';
    const root = this.getRootNode?.();
    const parts = [];
    for (const id of ids) {
      const target = (root && typeof root.getElementById === 'function' ? root.getElementById(id) : null)
        || document.getElementById(id);
      const txt = target?.textContent?.trim();
      if (txt) parts.push(txt);
    }
    return parts.join(' ').trim();
  }

  _syncA11y() {
    if (!this._dialog) return;
    let accessibleName = (this.getAttribute('aria-label') || this.getAttribute('label') || '').trim();
    if (!accessibleName && this.hasAttribute('aria-labelledby')) {
      accessibleName = this._resolveIdsText(this.getAttribute('aria-labelledby'));
    }
    if (!accessibleName) {
      const activeView = this.getAttribute('view');
      const scope = activeView
        ? (this.querySelector(`sil-dialog-view[name="${CSS.escape(activeView)}"]`) || this)
        : this;
      const heading = scope.querySelector('h1, h2, h3, h4, h5, h6, [role="heading"], .dialog-title');
      accessibleName = heading?.textContent?.trim() || '';
    }
    if (accessibleName) this._dialog.setAttribute('aria-label', accessibleName);
    else this._dialog.removeAttribute('aria-label');

    let accessibleDesc = (this.getAttribute('aria-description') || '').trim();
    if (!accessibleDesc && this.hasAttribute('aria-describedby')) {
      accessibleDesc = this._resolveIdsText(this.getAttribute('aria-describedby'));
    }
    if (this._descEl) this._descEl.textContent = accessibleDesc;
    if (accessibleDesc) this._dialog.setAttribute('aria-describedby', 'dialog-desc');
    else this._dialog.removeAttribute('aria-describedby');
  }

  _syncCustomStates() {
    if (!this._internals?.states) return;
    const st = this._internals.states;
    const set = (k, on) => (on ? st.add(k) : st.delete(k));
    set('open', this._isOpen);
    set('persistent', this.persistent);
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

    // Drag-to-rewind removed for minimal modal UX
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
    Object.assign(this._shell.style, {
      transform: `translate3d(${t.x}px, ${t.y}px, 0)`,
      width: `${t.width}px`,
      height: `${t.height}px`,
      borderRadius: `${t.radius}px`,
    });
    this._glass?.scheduleSync();
  }

  /** Switch to a named <sil-dialog-view> with fluid optical glass height morphing. */
  setView(viewName) {
    if (!viewName || this.getAttribute('view') === viewName) return;
    this.setAttribute('view', viewName);
    this.dispatchEvent(
      new CustomEvent('sil-dialog-view', {
        bubbles: true,
        composed: true,
        detail: { id: this.id || '', view: viewName }
      })
    );
  }

  _syncViews(animate = false) {
    const views = Array.from(this.querySelectorAll(':scope > sil-dialog-view'));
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

    const useAnim = !prefersReducedMotion();
    Object.assign(this._shell.style, {
      transition: useAnim ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), height 180ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
      transform: `translate3d(${nextTarget.x}px, ${nextTarget.y}px, 0)`,
      width: `${nextTarget.width}px`,
      height: `${nextTarget.height}px`,
    });
    if (activeView) {
      if (useAnim) {
        activeView.style.transition = 'none';
        activeView.style.opacity = '0';
        activeView.style.transform = 'translate3d(0, 6px, 0)';
        void activeView.offsetWidth;
        activeView.style.transition = 'opacity 160ms ease-out, transform 180ms cubic-bezier(0.16, 1, 0.3, 1)';
      }
      activeView.style.opacity = '1';
      activeView.style.transform = 'translate3d(0, 0, 0)';
    }
    this._glass?.scheduleSync();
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
    this._syncA11y();

    if (!this._dialog.open) this._dialog.showModal();
    this._glass.start();

    clearTimeout(this._closeTimer);
    const t = this._measureTargetGeometry();
    this._targetRect = t;

    if (this._sourceEl) {
      this._hideSourceElement(this._sourceEl);
    }

    const useAnim = !prefersReducedMotion();
    if (!useAnim) {
      Object.assign(this._backdrop.style, { transition: 'none', opacity: '1' });
      Object.assign(this._shell.style, {
        transition: 'none',
        transform: `translate3d(${t.x}px, ${t.y}px, 0) scale(1)`,
        width: `${t.width}px`,
        height: `${t.height}px`,
        borderRadius: `${t.radius}px`,
        opacity: '1',
      });
      Object.assign(this._stage.style, { transition: 'none', opacity: '1', transform: 'translate3d(0, 0, 0)' });
    } else {
      Object.assign(this._backdrop.style, { transition: 'none', opacity: '0' });
      Object.assign(this._shell.style, {
        transition: 'none',
        width: `${t.width}px`,
        height: `${t.height}px`,
        borderRadius: `${t.radius}px`,
        transform: `translate3d(${t.x}px, ${t.y}px, 0) scale(0.96)`,
        opacity: '0',
      });
      Object.assign(this._stage.style, { transition: 'none', opacity: '1', transform: 'translate3d(0, 0, 0)' });
      void this._shell.offsetWidth;
      Object.assign(this._backdrop.style, { transition: 'opacity 150ms ease-out', opacity: '1' });
      Object.assign(this._shell.style, {
        transition: 'opacity 160ms ease-out, transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        transform: `translate3d(${t.x}px, ${t.y}px, 0) scale(1)`,
        opacity: '1',
      });
    }
    this._glass.scheduleSync();

    this.dispatchEvent(
      new CustomEvent('sil-dialog-open', {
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
        new CustomEvent('sil-dialog-close', {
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

    const t = this._targetRect || this._measureTargetGeometry();
    Object.assign(this._backdrop.style, { transition: 'opacity 140ms ease-out', opacity: '0' });
    Object.assign(this._shell.style, {
      transition: 'opacity 140ms ease-out, transform 150ms ease-out',
      transform: `translate3d(${t.x}px, ${t.y}px, 0) scale(0.96)`,
      opacity: '0',
    });
    clearTimeout(this._closeTimer);
    this._closeTimer = setTimeout(finish, 160);
  }

  _rebound(trigger) {
    if (!prefersReducedMotion() && this._targetRect) {
      const t = this._targetRect;
      this._shell.style.transition = 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)';
      this._shell.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) scale(1.015)`;
      setTimeout(() => {
        if (this._isOpen && !this._isClosing && this._shell) {
          this._shell.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) scale(1)`;
        }
      }, 90);
    }

    this.dispatchEvent(
      new CustomEvent('sil-dialog-blocked', {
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

export function defineModal() {
  if (isBrowser && 'customElements' in window) {
    if (!customElements.get('sil-dialog-view')) {
      customElements.define('sil-dialog-view', SilDialogView);
    }
    if (!customElements.get('sil-dialog')) {
      customElements.define('sil-dialog', SilDialog);
    }
  }
}

export const defineDialog = defineModal;
