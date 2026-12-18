import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-snackbar.js
 * @description Standalone, repo-ready ES module for <sil-snackbar> and the
 * zero-setup programmatic `Snackbar` facade.
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 */

import gsap from 'gsap';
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
// 1. <sil-snackbar> — MONOLITHIC TELEMETRY DOCK
// ============================================================================

const SNACKBAR_CSS = /* css */ `
  ${NOTIFY_GLASS_TOKENS}

  :host {
    position: fixed;
    bottom: 20px;
    z-index: 1100;
    pointer-events: none;
    box-sizing: border-box;
    --accent-color: var(--sil-color-action-primary);
  }

  :host([inline]) {
    position: relative;
    bottom: auto;
    left: auto !important;
    transform: none !important;
    display: inline-block;
    max-width: 100%;
    z-index: auto;
  }

  :host([position="bottom-center"]),
  :host(:not([position])) {
    left: 50%;
    transform: translateX(-50%);
  }

  :host([position="bottom-left"]) {
    left: 20px;
    transform: none;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .dock-chassis {
    position: relative;
    display: none;
    align-items: stretch;
    min-height: var(--_sil-height);
    max-width: min(460px, calc(100vw - 24px));
    border-radius: var(--sil-snackbar-radius, var(--sil-radius-raised));
    background: var(--sil-raised);
    border: 1px solid var(--sil-overlay-edge);
    box-shadow: var(--sil-overlay-shadow);
    font-family: var(--_notify-font);
    color: var(--sil-text);
    overflow: visible;
    pointer-events: auto;
    opacity: 0;
    will-change: transform, opacity;
  }

  :host([inline]) .dock-chassis {
    max-width: 100%;
  }

  .dock-chassis:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 3px;
  }

  .left-chassis {
    display: flex;
    align-items: center;
    gap: var(--sil-space-xs);
    padding: var(--sil-space-micro) var(--sil-space-sm);
    flex: 1;
    min-width: 0;
  }

  :host([size="sm"]) .left-chassis {
    padding: var(--sil-space-micro) var(--sil-space-xs);
    gap: var(--sil-space-xs);
  }

  :host([size="lg"]) .left-chassis {
    padding: var(--sil-space-micro) var(--sil-space-sm);
    gap: var(--sil-space-xs);
  }

  .status-filament {
    width: 2px;
    height: calc(var(--_sil-height) * 0.48);
    min-height: 18px;
    border-radius: 1px;
    background: var(--accent-color);
    flex-shrink: 0;
    transition: background-color 0.25s ease;
  }

  .slot-viewport {
    overflow: hidden;
    flex: 1;
    min-width: 0;
  }

  .telemetry-msg {
    display: block;
    font-size: var(--_sil-font-size);
    line-height: 1.35;
    color: var(--g-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .msg-text:not(:empty) + slot {
    display: none;
  }

  .right-chassis {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--sil-space-micro) var(--sil-space-xs);
    background: var(--sil-canvas);
    border-inline-start: 1px solid var(--sil-line);
    border-start-end-radius: 6px;
    border-end-end-radius: 16px;
    flex-shrink: 0;
  }

  :host([size="sm"]) .right-chassis { padding: var(--sil-space-micro) var(--sil-space-xs); }
  .close-btn {
    position: relative;
    -webkit-appearance: none;
    appearance: none;
    width: calc(var(--_sil-height) * 0.6);
    height: calc(var(--_sil-height) * 0.6);
    min-width: 24px;
    min-height: 24px;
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
    transition: background-color 0.15s ease, color 0.15s ease;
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

  .decay-track {
    position: absolute;
    bottom: 0;
    left: 10px;
    right: 10px;
    height: 1.5px;
    background: var(--sil-line);
    pointer-events: none;
  }

  .decay-filament {
    width: 100%;
    height: 100%;
    background: var(--accent-color);
    transform-origin: left center;
    will-change: transform;
  }

  @media (max-width: 420px) {
    .telemetry-msg {
      white-space: normal;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .status-filament, .close-btn {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .dock-chassis {
      border: 1px solid CanvasText;
    }
    .right-chassis {
      border-inline-start: 1px solid CanvasText;
    }
    .dock-chassis:focus-visible,
    .close-btn:focus-visible {
      outline: 2px solid Highlight;
    }
    .status-filament, .decay-filament {
      background: Highlight;
    }
  }
`;

const snackbarSheet = createSheet(SNACKBAR_CSS);

/**
 * @tag sil-snackbar
 * @summary Strictly single-slot split-chassis bottom command instrument with
 * 1.5px bottom decay filament, minimalist close icon, silent Escape dismissal,
 * and Mechanical Shutter Replace (width morph + vertical slot-roll swap).
 *
 * @slot - Optional fallback telemetry message when `show({ message })` or `message` attribute is not set.
 *
 * @attr {'bottom-center'|'bottom-left'} position - Viewport anchor (default: 'bottom-center').
 * @attr {'info'|'success'|'warning'|'error'} variant - Semantic status accent (default: 'info').
 * @attr {'sm'|'md'|'lg'} size - Shared size scale: sm (38px), md (46px), lg (54px) (default: 'md').
 * @attr {string} message - Declarative message text shown when `open` is set.
 * @attr {number} duration - Auto-dismiss duration in ms; 0 disables auto-dismiss (default: 5000).
 * @attr {boolean} open - Declaratively opens or closes the snackbar.
 * @attr {boolean} inline - Renders statically inline for preview/documentation layouts.
 *
 * @prop {'bottom-center'|'bottom-left'} position - Gets or sets viewport anchor.
 * @prop {'info'|'success'|'warning'|'error'} variant - Gets or sets semantic variant.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets size tier.
 * @prop {string} message - Gets or sets current message.
 * @prop {number} duration - Gets or sets default auto-dismiss duration in ms.
 * @prop {boolean} open - Gets or sets open state.
 *
 * @fires {CustomEvent<{message: string, variant: string, role: string, ariaLive: string}>} sil-snackbar-open - Fired when the snackbar opens from a closed state.
 * @fires {CustomEvent<{message: string, variant: string, role: string, ariaLive: string}>} sil-snackbar-replace - Fired when show() replaces an already open snackbar in-place.
 * @fires {CustomEvent<{message: string, variant: string, reason: string}>} sil-snackbar-dismiss - Fired when the snackbar dismisses.
 *
 * @csspart chassis - Main split-chassis optical glass bar.
 * @csspart left - Left message compartment.
 * @csspart filament - 2px vertical semantic status filament.
 * @csspart message - Telemetry message text.
 * @csspart right - Recessed right close-button compartment.
 * @csspart close - Centered minimalist close icon button.
 * @csspart timer - Bottom 1.5px decay filament track.
 *
 * @cssprop [--sil-primary=oklch(0.479254 0.201039 271.0724)] - Default accent color (Iris/Sapphire).
 * @cssprop [--sil-success] - Success accent color.
 * @cssprop [--sil-warning] - Warning accent color.
 * @cssprop [--sil-danger] - Error accent color.
 * @cssprop [--sil-motion-speed=0.8] - GSAP animation speed multiplier.
 * @cssprop [--sil-control-height-sm=38px] - Small chassis height.
 * @cssprop [--sil-control-height-md=46px] - Medium chassis height.
 * @cssprop [--sil-control-height-lg=54px] - Large chassis height.
 */
export class SilSnackbar extends HTMLElementBase {
  static get observedAttributes() {
    return ['position', 'variant', 'size', 'message', 'duration', 'open', 'inline'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._glassEntry = null;
    this._isOpen = false;
    this._timerTween = null;
    this._current = null;
    this._domBuilt = false;
    this._bound = false;
    this._reflecting = false;
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  get position() {
    return this.getAttribute('position') || 'bottom-center';
  }
  set position(val) {
    this.setAttribute('position', val === 'bottom-left' ? 'bottom-left' : 'bottom-center');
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

  get message() {
    return this._current?.message ?? (this.getAttribute('message') || this.textContent.trim() || '');
  }
  set message(val) {
    const next = String(val ?? '');
    this.setAttribute('message', next);
  }

  get duration() {
    const attr = parseFloat(this.getAttribute('duration'));
    return Number.isFinite(attr) ? attr : 5000;
  }
  set duration(val) {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 0) this.setAttribute('duration', String(n));
  }

  get open() {
    return this._isOpen;
  }
  set open(val) {
    if (val) {
      if (!this._isOpen) {
        this.show({
          message: this.message,
          variant: this.variant,
          duration: this._effectiveDuration()
        });
      }
    } else if (this._isOpen) {
      this.dismiss('programmatic');
    }
  }

  _effectiveDuration() {
    return this.hasAttribute('inline') && !this.hasAttribute('duration') ? 0 : this.duration;
  }

  _upgradeProperty(prop) {
    if (Object.prototype.hasOwnProperty.call(this, prop)) {
      const value = this[prop];
      delete this[prop];
      this[prop] = value;
    }
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, snackbarSheet, SNACKBAR_CSS);

    const chassis = document.createElement('div');
    chassis.className = 'dock-chassis raised-layer';
    chassis.setAttribute('part', 'chassis');
    chassis.setAttribute('role', 'status');
    chassis.setAttribute('aria-live', 'polite');
    chassis.tabIndex = 0;

    chassis.innerHTML = `
      <span class="contour-light" aria-hidden="true"></span>
      <div class="left-chassis" part="left">
        <span class="status-filament" part="filament" aria-hidden="true"></span>
        <div class="slot-viewport">
          <span class="telemetry-msg" part="message"><span class="msg-text"></span><slot></slot></span>
        </div>
      </div>
      <div class="right-chassis" part="right">
        <button type="button" class="close-btn" part="close" aria-label="Dismiss notification">
          ${renderIconSvg('close', { size: '15' })}
        </button>
      </div>
      <div class="decay-track" part="timer" aria-hidden="true">
        <div class="decay-filament"></div>
      </div>
    `;

    this.shadowRoot.appendChild(chassis);
    this._chassis = chassis;
    this._msgEl = chassis.querySelector('.telemetry-msg');
    this._msgTextEl = chassis.querySelector('.msg-text');
    this._closeBtn = chassis.querySelector('.close-btn');
    this._decayTrack = chassis.querySelector('.decay-track');
    this._filament = chassis.querySelector('.decay-filament');
    this._domBuilt = true;
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    this._closeBtn.addEventListener('click', () => this.dismiss('close'));

    const pause = () => {
      if (this._timerTween) this._timerTween.pause();
      if (this._internals?.states) this._internals.states.add('paused');
    };
    const resume = () => {
      if (this._timerTween && this._isOpen) this._timerTween.resume();
      if (this._internals?.states) this._internals.states.delete('paused');
    };

    this._chassis.addEventListener('pointerenter', () => {
      pause();
      glassEngine.setHover(this._glassEntry, true);
    });
    this._chassis.addEventListener('pointermove', (e) => {
      const rect = this._chassis.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      glassEngine.setPointer(this._glassEntry, normX, normY);
    });
    this._chassis.addEventListener('pointerleave', () => {
      resume();
      glassEngine.setHover(this._glassEntry, false);
      glassEngine.setPointer(this._glassEntry, 0.5, 0.72);
    });
    this._chassis.addEventListener('focusin', pause);
    this._chassis.addEventListener('focusout', resume);
  }

  connectedCallback() {
    this._buildDom();
    for (const prop of ['position', 'variant', 'size', 'message', 'duration', 'open']) {
      this._upgradeProperty(prop);
    }
    if (!this.hasAttribute('position')) this.setAttribute('position', 'bottom-center');
    if (!this.hasAttribute('size')) this.setAttribute('size', 'md');
    this._bindEvents();

    this._glassEntry = glassEngine.register(this._chassis, this);

    if (this.hasAttribute('open') && !this._isOpen) {
      this.show({
        message: this.message,
        variant: this.variant,
        duration: this._effectiveDuration()
      });
    }
  }

  disconnectedCallback() {
    if (this._timerTween) {
      this._timerTween.kill();
      this._timerTween = null;
    }
    gsap.killTweensOf([this._chassis, this._msgEl, this._filament].filter(Boolean));
    if (isBrowser) {
      document.removeEventListener('keydown', this._onKeyDown);
    }
    glassEngine.unregister(this._glassEntry);
    this._glassEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || this._reflecting || !this._domBuilt) return;
    if (name === 'variant') {
      const isAlert = newVal === 'error';
      this._chassis.setAttribute('role', isAlert ? 'alert' : 'status');
      this._chassis.setAttribute('aria-live', isAlert ? 'assertive' : 'polite');
      glassEngine.scheduleSync();
    } else if (name === 'size') {
      glassEngine.scheduleSync();
    } else if (name === 'message' && this._isOpen) {
      this.show({ message: newVal || '', variant: this.variant, duration: this._effectiveDuration() });
    } else if (name === 'open') {
      if (newVal !== null && !this._isOpen) {
        this.show({
          message: this.message,
          variant: this.variant,
          duration: this._effectiveDuration()
        });
      } else if (newVal === null && this._isOpen) {
        this.dismiss('programmatic');
      }
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' && this._isOpen && !this.hasAttribute('inline')) {
      e.preventDefault();
      this.dismiss('escape-key');
    }
  }

  _startFilamentTimer(durationMs) {
    if (this._timerTween) this._timerTween.kill();
    if (!durationMs || durationMs <= 0) {
      this._decayTrack.style.display = 'none';
      return;
    }
    this._decayTrack.style.display = 'block';
    gsap.set(this._filament, { scaleX: 1 });
    this._timerTween = gsap.to(this._filament, {
      scaleX: 0,
      duration: durationMs / 1000,
      ease: 'none',
      onComplete: () => this.dismiss('timeout')
    });
  }

  show({ message = '', variant = 'info', duration = 5000, size } = {}) {
    this._buildDom();
    const wasOpen = this._isOpen;
    this._current = { message, variant, duration };

    this._reflecting = true;
    this.setAttribute('variant', variant);
    if (size) this.setAttribute('size', size);
    this.setAttribute('open', '');
    this._reflecting = false;

    const isAlert = variant === 'error';
    this._chassis.setAttribute('role', isAlert ? 'alert' : 'status');
    this._chassis.setAttribute('aria-live', isAlert ? 'assertive' : 'polite');

    const applyContent = () => {
      this._msgTextEl.textContent = message || '';
    };

    const speed = getMotionSpeed(this);

    if (!wasOpen) {
      applyContent();
      this._isOpen = true;
      if (this._internals?.states) this._internals.states.add('open');
      this._chassis.style.display = 'flex';
      this._chassis.style.width = 'auto';
      if (isBrowser && !this.hasAttribute('inline')) {
        document.addEventListener('keydown', this._onKeyDown);
      }

      if (prefersReducedMotion() || this.hasAttribute('inline')) {
        gsap.set(this._chassis, { opacity: 1, y: 0, scale: 1 });
        glassEngine.scheduleSync();
      } else {
        gsap.killTweensOf(this._chassis);
        gsap.fromTo(
          this._chassis,
          { opacity: 0, y: 18, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34 / speed,
            ease: 'expo.out',
            force3D: true,
            onUpdate: glassEngine.scheduleSync
          }
        );
        glassEngine.pulseSweep(this._glassEntry, 0.52 / speed);
      }
    } else {
      // Mechanical Shutter Replace: width morph + vertical slot-roll swap + WebGL sweep
      const prevWidth = this._chassis.getBoundingClientRect().width;
      if (prefersReducedMotion()) {
        applyContent();
        this._chassis.style.width = 'auto';
        glassEngine.scheduleSync();
      } else {
        gsap.killTweensOf([this._chassis, this._msgEl]);
        gsap.to(this._msgEl, {
          y: -14,
          opacity: 0,
          duration: 0.13 / speed,
          ease: 'power2.in',
          onComplete: () => {
            applyContent();
            this._chassis.style.width = 'auto';
            const nextWidth = this._chassis.getBoundingClientRect().width;
            gsap.fromTo(
              this._chassis,
              { width: prevWidth },
              {
                width: nextWidth,
                duration: 0.32 / speed,
                ease: 'expo.out',
                clearProps: 'width',
                onUpdate: glassEngine.scheduleSync
              }
            );
            gsap.fromTo(
              this._msgEl,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.24 / speed, ease: 'expo.out' }
            );
          }
        });
        glassEngine.pulseSweep(this._glassEntry, 0.48 / speed);
      }
    }

    this._startFilamentTimer(duration);

    this.dispatchEvent(
      new CustomEvent(wasOpen ? 'sil-snackbar-replace' : 'sil-snackbar-open', {
        bubbles: true,
        composed: true,
        detail: {
          message,
          variant,
          role: this._chassis.getAttribute('role'),
          ariaLive: this._chassis.getAttribute('aria-live')
        }
      })
    );
  }

  dismiss(reason = 'programmatic') {
    if (!this._isOpen) return;
    this._isOpen = false;
    if (this._timerTween) this._timerTween.kill();
    if (this._internals?.states) this._internals.states.delete('open');
    this._reflecting = true;
    this.removeAttribute('open');
    this._reflecting = false;
    if (isBrowser) document.removeEventListener('keydown', this._onKeyDown);

    this.dispatchEvent(
      new CustomEvent('sil-snackbar-dismiss', {
        bubbles: true,
        composed: true,
        detail: {
          message: this._current?.message || '',
          variant: this._current?.variant || 'info',
          reason
        }
      })
    );

    const finish = () => {
      if (!this._isOpen && this._chassis) {
        this._chassis.style.display = 'none';
        glassEngine.scheduleSync();
      }
    };

    if (prefersReducedMotion()) {
      this._chassis.style.opacity = '0';
      finish();
    } else {
      gsap.killTweensOf(this._chassis);
      gsap.to(this._chassis, {
        opacity: 0,
        y: 14,
        scale: 0.97,
        duration: 0.22 / getMotionSpeed(this),
        ease: 'expo.out',
        onUpdate: glassEngine.scheduleSync,
        onComplete: finish
      });
    }
  }
}

// ============================================================================
// 2. SAFE CUSTOM ELEMENT REGISTRATION & `Snackbar` FACADE
// ============================================================================

export function defineSnackbar() {
  if (isBrowser && 'customElements' in window && !customElements.get('sil-snackbar')) {
    customElements.define('sil-snackbar', SilSnackbar);
  }
}

function ensureSnackbar() {
  if (!isBrowser) return null;
  let dock = document.querySelector('sil-snackbar:not([inline])');
  if (!dock) {
    dock = document.createElement('sil-snackbar');
    dock.setAttribute('position', 'bottom-center');
    document.body.appendChild(dock);
  }
  return dock;
}

export const Snackbar = {
  configure({ position, size } = {}) {
    const dock = ensureSnackbar();
    if (!dock) return;
    if (position) dock.position = position;
    if (size) dock.size = size;
  },
  show(opts = {}) {
    const dock = ensureSnackbar();
    if (dock) dock.show(opts);
    return dock;
  },
  dismiss() {
    const dock = isBrowser ? document.querySelector('sil-snackbar:not([inline])') : null;
    if (dock) dock.dismiss('programmatic');
  }
};

defineAttributeProperties(SilSnackbar, {
  "inline": {
    "attribute": "inline",
    "type": "boolean"
  }
});
