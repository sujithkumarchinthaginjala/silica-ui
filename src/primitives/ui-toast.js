/**
 * @file ui-toast.js
 * @description Standalone, repo-ready ES module for <sil-toast>, <sil-toast-stack>,
 * and the zero-setup programmatic `Toast` facade.
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 */

import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  createSheet,
  applyStyles,
  NOTIFY_GLASS_TOKENS,
  glassEngine
} from '../utils/notify-glass.js';
import { renderIconSvg } from '../utils/icons.js';

// ============================================================================
// 1. <sil-toast> — KINETIC APERTURE SLIP
// ============================================================================

const TOAST_CSS = /* css */ `
  ${NOTIFY_GLASS_TOKENS}

  :host {
    display: block;
    pointer-events: auto;
    box-sizing: border-box;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .aperture-wrap {
    position: relative;
    display: flex;
    align-items: stretch;
    container-type: inline-size;
    width: min(380px, calc(100vw - 24px));
    min-width: 260px;
    max-width: 420px;
  }

  :host([inline]) .aperture-wrap {
    width: min(380px, 100%);
  }

  /* 2px Vertical Optical Edge Slit (flares on unzip/collapse) */
  .edge-slit {
    position: absolute;
    top: 6px;
    bottom: 6px;
    inset-inline-end: -1px;
    width: 2px;
    background: var(--accent-color);
    opacity: 0;
    pointer-events: none;
    z-index: 4;
  }

  .toast-blade {
    position: relative;
    width: 100%;
    min-height: calc(var(--_sil-height) + var(--sil-space-xs));
    padding: var(--sil-space-xs) var(--sil-space-sm);
    border-radius: var(--sil-toast-radius, var(--sil-radius-raised));
    background: var(--sil-raised);
    border: 1px solid var(--sil-overlay-edge);
    box-shadow: var(--sil-overlay-shadow);
    display: flex;
    align-items: center;
    gap: var(--sil-space-xs);
    overflow: visible;
    font-family: var(--_notify-font);
    color: var(--sil-text);
    touch-action: pan-y;
    user-select: none;
    will-change: transform, opacity, clip-path;
  }

  .toast-blade:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 3px;
  }

  /* 1.5px Precision Perimeter Decay Filament along TOP edge */
  .decay-track {
    position: absolute;
    top: 0;
    left: 12px;
    right: 12px;
    height: 1.5px;
    background: var(--sil-line);
    pointer-events: none;
  }

  .decay-filament {
    width: 100%;
    height: 100%;
    background: var(--accent-color);
    transform-origin: left center;
    will-change: transform, opacity;
  }

  .decay-filament.is-pending {
    animation: pendingPulse 1.1s ease-in-out infinite;
  }

  @keyframes pendingPulse {
    0%, 100% { opacity: 0.25; transform: scaleX(0.35); transform-origin: left center; }
    50% { opacity: 1; transform: scaleX(1); transform-origin: center center; }
  }

  .status-pin {
    width: 2px;
    align-self: stretch;
    min-height: 24px;
    border-radius: 1px;
    background: var(--accent-color);
    flex-shrink: 0;
    transition: background-color 0.25s ease;
  }

  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-micro);
  }

  .title {
    font-size: var(--_sil-font-size);
    font-weight: 600;
    line-height: 1.28;
    color: var(--g-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .desc {
    font-size: calc(var(--_sil-font-size) * 0.86);
    line-height: 1.38;
    color: var(--g-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .desc:empty {
    display: none;
  }

  .desc-text:not(:empty) + slot {
    display: none;
  }

  .close-btn {
    position: relative;
    -webkit-appearance: none;
    appearance: none;
    width: calc(var(--_sil-height) * 0.6);
    height: calc(var(--_sil-height) * 0.6);
    min-width: 24px;
    min-height: 24px;
    align-self: center;
    border: none;
    border-radius: calc(var(--_sil-radius) * 0.65);
    background: transparent;
    color: var(--g-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    padding: 0;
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
    transform: scale(0.94);
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--accent-color);
    outline-offset: 1px;
  }

  .close-btn[hidden] {
    display: none;
  }

  @container (max-width: 320px) {
    .title {
      white-space: normal;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .decay-filament.is-pending {
      animation: none;
    }
    .status-pin, .close-btn {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .toast-blade {
      border: 1px solid CanvasText;
    }
    .toast-blade:focus-visible,
    .close-btn:focus-visible {
      outline: 2px solid Highlight;
    }
    .status-pin, .decay-filament {
      background: Highlight;
    }
  }
`;

const toastSheet = createSheet(TOAST_CSS);

/**
 * @tag sil-toast
 * @summary Kinetic Aperture Slip toast blade with 2px optical edge slit entrance,
 * 1.5px top decay filament, swipe-to-dismiss, and in-place async promise morphing.
 *
 * @slot - Optional fallback body text when `description` is omitted.
 * @slot action - Optional trailing action control placed before the dismiss button.
 *
 * @attr {'info'|'success'|'warning'|'error'|'pending'} variant - Semantic visual state (default: 'info').
 * @attr {'sm'|'md'|'lg'} size - Shared size scale (default: 'md').
 * @attr {string} title - Primary toast heading.
 * @attr {string} description - Secondary two-line clamped message.
 * @attr {number} duration - Auto-dismiss duration in ms; 0 disables auto-dismiss (default: 5200).
 * @attr {boolean} dismissible - Whether the dismiss button is shown (default: true).
 * @attr {boolean} inline - Renders statically inline for preview/documentation layouts.
 *
 * @prop {'info'|'success'|'warning'|'error'|'pending'} variant - Reflected semantic variant.
 * @prop {'sm'|'md'|'lg'} size - Reflected size tier.
 * @prop {string} title - Reflected toast heading.
 * @prop {string} description - Reflected secondary message.
 * @prop {number} duration - Auto-dismiss duration in milliseconds.
 * @prop {boolean} dismissible - Whether the close button is enabled.
 *
 * @fires {CustomEvent<{id: string, variant: string, title: string, role: string, ariaLive: string}>} sil-toast-open - Fired when the toast blade mounts and opens.
 * @fires {CustomEvent<{id: string, variant: string, title: string, ariaLive: string}>} sil-toast-morph - Fired when morph() updates an active toast in-place.
 * @fires {CustomEvent<{id: string, variant: string, reason: string}>} sil-toast-dismiss - Fired when the toast begins dismissing.
 *
 * @csspart blade - Main optical glass toast container.
 * @csspart timer - Top 1.5px decay filament track.
 * @csspart pin - Left 2px vertical semantic status bar.
 * @csspart body - Title and description stack.
 * @csspart title - Primary toast heading.
 * @csspart description - Secondary two-line clamped message.
 * @csspart close - Centered minimalist close icon button.
 *
 * @cssprop [--sil-primary=oklch(0.479254 0.201039 271.0724)] - Default info accent color (Iris/Sapphire).
 * @cssprop [--sil-success] - Success accent color.
 * @cssprop [--sil-warning] - Warning accent color.
 * @cssprop [--sil-danger] - Error accent color.
 * @cssprop [--sil-motion-speed=0.8] - GSAP animation speed multiplier.
 * @cssprop [--sil-control-height-sm=38px] - Shared small height base.
 * @cssprop [--sil-control-height-md=46px] - Shared medium height base.
 * @cssprop [--sil-control-height-lg=54px] - Shared large height base.
 */
export class SilToast extends HTMLElementBase {
  static get observedAttributes() {
    return ['variant', 'size', 'title', 'description', 'duration', 'dismissible', 'inline'];
  }

  get inline() { return this.hasAttribute('inline'); }
  set inline(value) { this.toggleAttribute('inline', Boolean(value)); }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._glassEntry = null;
    this._timerTween = null;
    this._entranceTl = null;
    this._dismissed = false;
    this._config = {};
    this._dragStartX = null;
    this._dragDx = 0;
    this._domBuilt = false;
    this._bound = false;
    this._reflecting = false;
  }

  _upgradeProperty(prop) {
    if (Object.prototype.hasOwnProperty.call(this, prop)) {
      const value = this[prop];
      delete this[prop];
      this[prop] = value;
    }
  }

  get variant() {
    return this.getAttribute('variant') || 'info';
  }
  set variant(val) {
    this.setAttribute('variant', String(val || 'info'));
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get title() {
    return this._config.title ?? (this.getAttribute('title') || '');
  }
  set title(val) {
    const next = String(val ?? '');
    this._config.title = next;
    this.setAttribute('title', next);
    if (this._titleEl) this._titleEl.textContent = next;
  }

  get description() {
    return this._config.description ?? (this.getAttribute('description') || '');
  }
  set description(val) {
    const next = String(val ?? '');
    this._config.description = next;
    if (next) this.setAttribute('description', next);
    else this.removeAttribute('description');
    if (this._descTextEl) this._descTextEl.textContent = next;
  }

  get duration() {
    if (this._config.duration !== undefined) return this._config.duration;
    const attr = parseFloat(this.getAttribute('duration'));
    return Number.isFinite(attr) ? attr : 5200;
  }
  set duration(val) {
    const n = Number(val);
    this._config.duration = Number.isFinite(n) ? n : 5200;
    this.setAttribute('duration', String(this._config.duration));
    if (this._domBuilt && this.isConnected) this._syncTimer();
  }

  get dismissible() {
    if (this._config.dismissible !== undefined) return this._config.dismissible;
    return this.getAttribute('dismissible') !== 'false';
  }
  set dismissible(val) {
    const next = Boolean(val);
    this._config.dismissible = next;
    this.setAttribute('dismissible', String(next));
    if (this._closeBtn) this._closeBtn.hidden = !next;
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, toastSheet, TOAST_CSS);

    const wrap = document.createElement('div');
    wrap.className = 'aperture-wrap';
    wrap.innerHTML = `
      <span class="edge-slit" aria-hidden="true"></span>
      <div class="toast-blade raised-layer" part="blade" tabindex="0">
        <span class="contour-light" aria-hidden="true"></span>
        <div class="decay-track" part="timer" aria-hidden="true">
          <div class="decay-filament"></div>
        </div>
        <span class="status-pin" part="pin" aria-hidden="true"></span>
        <div class="body" part="body">
          <span class="title" part="title"></span>
          <span class="desc" part="description"><span class="desc-text"></span><slot></slot></span>
        </div>
        <slot name="action"></slot>
        <button type="button" class="close-btn" part="close" aria-label="Dismiss notification">
          ${renderIconSvg('close', { size: '15' })}
        </button>
      </div>
    `;

    this.shadowRoot.appendChild(wrap);
    this._blade = this.shadowRoot.querySelector('.toast-blade');
    this._slit = this.shadowRoot.querySelector('.edge-slit');
    this._filament = this.shadowRoot.querySelector('.decay-filament');
    this._decayTrack = this.shadowRoot.querySelector('.decay-track');
    this._titleEl = this.shadowRoot.querySelector('.title');
    this._descEl = this.shadowRoot.querySelector('.desc');
    this._descTextEl = this.shadowRoot.querySelector('.desc-text');
    this._closeBtn = this.shadowRoot.querySelector('.close-btn');
    this._domBuilt = true;
  }

  _syncRole() {
    if (!this._blade) return;
    const isAlert = (this._config.variant || this.variant) === 'error';
    this._blade.setAttribute('role', isAlert ? 'alert' : 'status');
    this._blade.setAttribute('aria-live', isAlert ? 'assertive' : 'polite');
  }

  configure(opts = {}) {
    this._buildDom();
    const attrDur = parseFloat(this.getAttribute('duration'));
    this._config = {
      id: opts.id || this._config.id || `blade-${Math.random().toString(36).slice(2, 7)}`,
      title: opts.title ?? (this.getAttribute('title') || 'System Telemetry'),
      description: opts.description ?? (this.getAttribute('description') || ''),
      variant: opts.variant || this.getAttribute('variant') || 'info',
      duration: opts.duration ?? (Number.isFinite(attrDur) ? attrDur : 5200),
      dismissible: opts.dismissible !== undefined ? Boolean(opts.dismissible) : this.getAttribute('dismissible') !== 'false'
    };

    this._reflecting = true;
    this.setAttribute('variant', this._config.variant);
    if (opts.size) this.setAttribute('size', opts.size);
    this._reflecting = false;

    this._syncRole();
    this._titleEl.textContent = this._config.title;
    this._descTextEl.textContent = this._config.description || '';
    this._closeBtn.hidden = !this._config.dismissible;

    this._syncTimer();
    glassEngine.scheduleSync();
  }

  /** In-place Async Morph (Pending -> Resolved / Error) with WebGL Refraction Sweep */
  morph(nextOpts = {}) {
    this.configure({ ...this._config, ...nextOpts });
    glassEngine.pulseSweep(this._glassEntry, 0.54 / getMotionSpeed(this));
    this.dispatchEvent(
      new CustomEvent('sil-toast-morph', {
        bubbles: true,
        composed: true,
        detail: {
          id: this._config.id,
          variant: this._config.variant,
          title: this._config.title,
          ariaLive: this._blade.getAttribute('aria-live')
        }
      })
    );
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || this._reflecting || !this._domBuilt) return;
    if (name === 'variant') {
      this._config.variant = newVal || 'info';
      this._syncRole();
      this._syncTimer();
      glassEngine.scheduleSync();
    } else if (name === 'title') {
      this._config.title = newVal || '';
      this._titleEl.textContent = this._config.title;
    } else if (name === 'description') {
      this._config.description = newVal || '';
      this._descTextEl.textContent = this._config.description;
    } else if (name === 'duration') {
      const parsed = parseFloat(newVal);
      this._config.duration = Number.isFinite(parsed) ? parsed : 5200;
      if (this.isConnected) this._syncTimer();
    } else if (name === 'dismissible') {
      this._config.dismissible = newVal !== 'false';
      this._closeBtn.hidden = !this._config.dismissible;
    } else if (name === 'size') {
      glassEngine.scheduleSync();
    }
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.dismiss('close');
    });

    this._blade.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._config.dismissible !== false) {
        e.preventDefault();
        e.stopPropagation();
        this.dismiss('escape-key');
      }
    });

    const pause = () => {
      if (this._timerTween) this._timerTween.pause();
      if (this._internals?.states) this._internals.states.add('paused');
    };
    const resume = () => {
      if (this._timerTween && !this._dismissed) this._timerTween.resume();
      if (this._internals?.states) this._internals.states.delete('paused');
    };

    this._blade.addEventListener('pointerenter', () => {
      pause();
      glassEngine.setHover(this._glassEntry, true);
    });
    this._blade.addEventListener('pointermove', (e) => {
      const rect = this._blade.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      glassEngine.setPointer(this._glassEntry, normX, normY);
    });
    this._blade.addEventListener('pointerleave', () => {
      resume();
      glassEngine.setHover(this._glassEntry, false);
      glassEngine.setPointer(this._glassEntry, 0.5, 0.72);
    });
    this._blade.addEventListener('focusin', pause);
    this._blade.addEventListener('focusout', resume);

    // Spatial Swipe Dismissal with subtle magnetic resistance
    this._blade.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      this._dragStartX = e.clientX;
      this._dragDx = 0;
      this._blade.setPointerCapture(e.pointerId);
      pause();
    });

    this._blade.addEventListener('pointermove', (e) => {
      if (this._dragStartX === null) return;
      this._dragDx = (e.clientX - this._dragStartX) * 0.82;
      const opacity = Math.max(0.28, 1 - Math.abs(this._dragDx) / 210);
      this._blade.style.transition = 'none';
      this._blade.style.transform = `translate3d(${this._dragDx}px, 0, 0)`;
      this._blade.style.opacity = String(opacity);
      glassEngine.scheduleSync();
    });

    const finishDrag = () => {
      if (this._dragStartX === null) return;
      this._dragStartX = null;
      if (Math.abs(this._dragDx) > 84) {
        this.dismiss('swipe', this._dragDx >= 0 ? 1 : -1);
      } else {
        this._blade.style.transition = prefersReducedMotion() ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease-out';
        this._blade.style.transform = 'translate3d(0, 0, 0)';
        this._blade.style.opacity = '1';
        resume();
      }
    };

    this._blade.addEventListener('pointerup', finishDrag);
    this._blade.addEventListener('pointercancel', finishDrag);
  }

  connectedCallback() {
    this._buildDom();
    for (const prop of ['variant', 'size', 'title', 'description', 'duration', 'dismissible']) {
      this._upgradeProperty(prop);
    }
    if (!this.hasAttribute('size')) this.setAttribute('size', 'md');
    if (!this._config.id) {
      this.configure({ variant: this.getAttribute('variant') || 'info' });
    }
    this._bindEvents();

    this._glassEntry = glassEngine.register(this._blade, this);
    if (this._internals?.states) this._internals.states.add('open');

    // Entrance: Unzip horizontally from the 2px vertical optical edge slit
    if (!prefersReducedMotion() && !this.hasAttribute('inline')) {
      this._blade.style.opacity = '1';
      this._blade.style.transform = 'translate3d(0, 0, 0)';
      this._blade.style.transition = 'opacity 180ms ease-out, transform 200ms cubic-bezier(0.16, 1, 0.3, 1)';
    } else {
      glassEngine.scheduleSync();
    }

    this.dispatchEvent(
      new CustomEvent('sil-toast-open', {
        bubbles: true,
        composed: true,
        detail: {
          id: this._config.id,
          variant: this._config.variant,
          title: this._config.title,
          role: this._blade.getAttribute('role'),
          ariaLive: this._blade.getAttribute('aria-live')
        }
      })
    );
  }

  disconnectedCallback() {
    if (this._timerTween) {
      this._timerTween.kill();
      this._timerTween = null;
    }
    if (this._entranceTl) {
      this._entranceTl.kill();
      this._entranceTl = null;
    }
    clearTimeout(this._timerId);
    clearTimeout(this._dismissTimer);
    glassEngine.unregister(this._glassEntry);
    this._glassEntry = null;
  }

  _syncTimer() {
    if (this._timerTween) this._timerTween.kill();
    const isPending = this._config.variant === 'pending';
    this._filament.classList.toggle('is-pending', isPending);

    if (isPending) {
      this._decayTrack.style.display = 'block';
      return;
    }

    const dur = this._config.duration;
    if (!dur || dur <= 0) {
      this._decayTrack.style.display = 'none';
      return;
    }

    this._decayTrack.style.display = 'block';
    this._filament.style.transition = 'none';
    this._filament.style.opacity = '1';
    this._filament.style.transform = 'scaleX(1)';
    clearTimeout(this._timerId);
    if (!prefersReducedMotion()) {
      void this._filament.offsetWidth;
      this._filament.style.transition = `transform ${dur}ms linear`;
      this._filament.style.transform = 'scaleX(0)';
    }
    this._timerId = setTimeout(() => this.dismiss('timeout'), dur);
  }

  dismiss(reason = 'programmatic', swipeDir = 1) {
    if (this._dismissed) return;
    this._dismissed = true;
    if (this._timerTween) this._timerTween.kill();
    if (this._entranceTl) this._entranceTl.kill();
    if (this._internals?.states) this._internals.states.delete('open');

    this.dispatchEvent(
      new CustomEvent('sil-toast-dismiss', {
        bubbles: true,
        composed: true,
        detail: { id: this._config.id, variant: this._config.variant, reason }
      })
    );

    const finish = () => {
      const stack = this.closest('sil-toast-stack');
      this.remove();
      if (stack && typeof stack.relayout === 'function') stack.relayout();
    };

    if (prefersReducedMotion()) {
      finish();
    } else {
      clearTimeout(this._timerId);
      this._blade.style.transition = 'opacity 150ms ease-out, transform 150ms ease-out';
      this._blade.style.opacity = '0';
      this._blade.style.transform = `translate3d(${reason === 'swipe' ? swipeDir * 48 : 10}px, 0, 0)`;
      clearTimeout(this._dismissTimer);
      this._dismissTimer = setTimeout(finish, 160);
    }
  }
}

// ============================================================================
// 2. <sil-toast-stack> — MAGNETIC OPTICAL CARD DECK
// ============================================================================

const STACK_CSS = /* css */ `
  :host {
    position: fixed;
    z-index: 1050;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    width: min(390px, calc(100vw - 24px));
  }

  :host([position="top-right"]),
  :host(:not([position])) {
    top: 20px;
    right: 16px;
    align-items: flex-end;
  }

  :host([position="bottom-right"]) {
    bottom: 18px;
    right: 16px;
    align-items: flex-end;
  }

  :host([position="top-center"]) {
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    align-items: center;
  }

  :host([position="bottom-left"]) {
    bottom: 18px;
    left: 16px;
    align-items: flex-start;
  }

  .deck-stage {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    pointer-events: none;
  }

  :host([position="bottom-right"]) .deck-stage,
  :host([position="bottom-left"]) .deck-stage {
    flex-direction: column-reverse;
  }
`;

const stackSheet = createSheet(STACK_CSS);

/**
 * @tag sil-toast-stack
 * @summary Viewport-anchored container managing stacked <sil-toast> blades in a
 * Magnetic 3D Card Deck (fans open on hover/focus) or Expanded list mode.
 *
 * @slot - Accepts <sil-toast> elements.
 *
 * @attr {'top-right'|'bottom-right'|'top-center'|'bottom-left'} position - Viewport anchor (default: 'top-right').
 * @attr {'deck'|'expanded'} mode - Stacking layout mode (default: 'deck').
 *
 * @prop {'top-right'|'bottom-right'|'top-center'|'bottom-left'} position - Gets or sets viewport anchor.
 * @prop {'deck'|'expanded'} mode - Gets or sets stacking mode.
 *
 * @csspart stage - Inner flex stack container hosting slotted <sil-toast> blades.
 */
export class SilToastStack extends HTMLElementBase {
  static get observedAttributes() {
    return ['position', 'mode'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._hovered = false;
    this._domBuilt = false;
    this._bound = false;
  }

  get position() {
    return this.getAttribute('position') || 'top-right';
  }
  set position(val) {
    this.setAttribute('position', String(val || 'top-right'));
  }

  get mode() {
    return this.getAttribute('mode') || 'deck';
  }
  set mode(val) {
    this.setAttribute('mode', val === 'expanded' ? 'expanded' : 'deck');
  }

  _upgradeProperty(prop) {
    if (Object.prototype.hasOwnProperty.call(this, prop)) {
      const value = this[prop];
      delete this[prop];
      this[prop] = value;
    }
  }

  connectedCallback() {
    if (!this._domBuilt) {
      applyStyles(this.shadowRoot, stackSheet, STACK_CSS);
      const stage = document.createElement('div');
      stage.className = 'deck-stage';
      stage.setAttribute('part', 'stage');
      stage.setAttribute('role', 'region');
      stage.setAttribute('aria-label', 'Notifications');
      stage.appendChild(document.createElement('slot'));
      this.shadowRoot.appendChild(stage);
      this._domBuilt = true;
    }

    this._upgradeProperty('position');
    this._upgradeProperty('mode');
    if (!this.hasAttribute('position')) this.setAttribute('position', 'top-right');
    if (!this.hasAttribute('mode')) this.setAttribute('mode', 'deck');

    if (!this._bound) {
      this._bound = true;
      this._onEnter = () => {
        this._hovered = true;
        this.relayout();
      };
      this._onLeave = () => {
        this._hovered = false;
        this.relayout();
      };
      this.addEventListener('pointerenter', this._onEnter);
      this.addEventListener('pointerleave', this._onLeave);
      this.addEventListener('focusin', this._onEnter);
      this.addEventListener('focusout', this._onLeave);
    }
  }

  disconnectedCallback() {
    if (this._bound) {
      this.removeEventListener('pointerenter', this._onEnter);
      this.removeEventListener('pointerleave', this._onLeave);
      this.removeEventListener('focusin', this._onEnter);
      this.removeEventListener('focusout', this._onLeave);
      this._bound = false;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this.relayout();
  }

  show(opts = {}) {
    const toast = document.createElement('sil-toast');
    toast.configure(opts);
    this.prepend(toast);
    this.relayout();
    return toast;
  }

  dismissAll() {
    Array.from(this.querySelectorAll('sil-toast')).forEach((t) => t.dismiss('clear-all'));
  }

  relayout() {
    const toasts = Array.from(this.querySelectorAll('sil-toast'));
    const isDeck = this.mode === 'deck' && !this._hovered;
    if (this._internals?.states) {
      if (isDeck) this._internals.states.delete('expanded');
      else this._internals.states.add('expanded');
    }
    const isBottom = this.position.startsWith('bottom');
    const speed = getMotionSpeed(this);

    toasts.forEach((toast, idx) => {
      toast.style.zIndex = String(100 - idx);

      if (isDeck && idx > 0) {
        const clamped = Math.min(idx, 3);
        const scale = 1 - clamped * 0.048;
        const yShift = (isBottom ? 1 : -1) * (clamped * 50);
        const opacity = idx > 2 ? 0 : 1 - clamped * 0.24;
        toast.style.transition = prefersReducedMotion() ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease-out';
        toast.style.transform = `translate3d(0, ${yShift}px, 0) scale(${scale})`;
        toast.style.opacity = String(opacity);
      } else {
        toast.style.transition = prefersReducedMotion() ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease-out';
        toast.style.transform = 'translate3d(0, 0, 0) scale(1)';
        toast.style.opacity = '1';
      }
    });
  }
}

// ============================================================================
// 3. SAFE CUSTOM ELEMENT REGISTRATION & `Toast` FACADE
// ============================================================================

export function defineToast() {
  if (isBrowser && 'customElements' in window) {
    if (!customElements.get('sil-toast')) customElements.define('sil-toast', SilToast);
    if (!customElements.get('sil-toast-stack')) customElements.define('sil-toast-stack', SilToastStack);
  }
}

function ensureToastStack() {
  if (!isBrowser) return null;
  defineToast();
  let stack = document.querySelector('sil-toast-stack');
  if (!stack) {
    stack = document.createElement('sil-toast-stack');
    stack.setAttribute('position', 'top-right');
    stack.setAttribute('mode', 'deck');
    document.body.appendChild(stack);
  }
  return stack;
}

const toastOptions = (options) => typeof options === 'string' ? { title: options } : (options || {});

export const Toast = {
  configure({ position, mode } = {}) {
    const stack = ensureToastStack();
    if (!stack) return;
    if (position) stack.position = position;
    if (mode) stack.mode = mode;
  },
  show(opts = {}) {
    const stack = ensureToastStack();
    return stack ? stack.show(toastOptions(opts)) : null;
  },
  info(title, description) { return Toast.show({ title, description, variant: 'info' }); },
  success(title, description) { return Toast.show({ title, description, variant: 'success' }); },
  warning(title, description) { return Toast.show({ title, description, variant: 'warning' }); },
  error(title, description) { return Toast.show({ title, description, variant: 'error' }); },
  dismissAll() {
    const stack = isBrowser ? document.querySelector('sil-toast-stack') : null;
    if (stack) stack.dismissAll();
  },
  promise(asyncFn, { pending = {}, resolved = {}, error = {} } = {}) {
    const stack = ensureToastStack();
    if (!stack) return null;
    const pendingOptions = toastOptions(pending);
    const blade = stack.show({
      ...pendingOptions,
      title: pendingOptions.title || 'Executing...',
      description: pendingOptions.description || '',
      variant: 'pending',
      duration: 0,
      dismissible: false
    });
    Promise.resolve()
      .then(() => (typeof asyncFn === 'function' ? asyncFn() : asyncFn))
      .then((res) => {
        const cfg = toastOptions(typeof resolved === 'function' ? resolved(res) : resolved);
        blade.morph({ ...cfg, variant: 'success', duration: cfg.duration ?? 4500, dismissible: true });
      })
      .catch((err) => {
        const cfg = toastOptions(typeof error === 'function' ? error(err) : error);
        blade.morph({ ...cfg, variant: 'error', duration: cfg.duration ?? 5500, dismissible: true });
      });
    return blade;
  }
};
