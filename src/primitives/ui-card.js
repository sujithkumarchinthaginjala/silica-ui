/**
 * @file ui-card.js
 * @description Standalone, repo-ready ES module for the Optical Specular Slab
 * <sil-card> Web Component—designed for both standard web applications (products,
 * SaaS KPIs, pricing, editorial) and Agentic AI interfaces (approvals,
 * streaming reasoning, citations, model routing).
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state(interactive), :state(selected), :state(loading), :state(disabled))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface
 * - SSR-safe lifecycle (zero top-level DOM/CSSStyleSheet/WebGL access)
 * - Lazy property upgrade guards (React 19, Angular 21, Vue 3 interop)
 */

import {
  HTMLElementBase,
  isBrowser,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

// ============================================================================
// 3. <sil-card> STYLESHEET (LAZY PER-DOCUMENT adoptedStyleSheets)
// ============================================================================

const CARD_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    box-sizing: border-box;
    container-type: inline-size;

    --c-font: var(--sil-font-family-sans);
    --c-radius: var(--sil-radius-card);
    --c-pad: var(--sil-space-md);

    --c-primary: var(--sil-accent);
    --c-primary-soft: var(--sil-accent-soft);
    --c-primary-ring: var(--sil-accent);
  }

  :host([size="sm"]) {
    --c-radius: var(--sil-card-radius, 14px 5px 14px 5px);
    --c-pad: var(--sil-space-sm);
  }

  :host([size="md"]) {
    --c-radius: var(--sil-radius-card);
    --c-pad: var(--sil-space-md);
  }

  :host([size="lg"]) {
    --c-radius: var(--sil-card-radius, 22px 8px 22px 8px);
    --c-pad: var(--sil-space-lg);
  }

  :host([padding="none"]) { --c-pad: var(--sil-space-none); }
  :host([padding="sm"])   { --c-pad: var(--sil-space-sm); }
  :host([padding="md"])   { --c-pad: var(--sil-space-md); }
  :host([padding="lg"])   { --c-pad: var(--sil-space-lg); }

  :host([variant="elevated"]) {
    --g-bg: var(--sil-raised);
    --g-shadow: none;
  }

  :host([variant="recessed"]) {
    --g-bg: var(--sil-canvas);
    --g-shadow: none;
  }

  :host([variant="accent"]) {
    --g-border: var(--sil-accent);
    --g-bg: var(--sil-accent-soft);
  }

  /* Semantic Tones */
  :host([tone="primary"]) {
    --c-tone: var(--c-primary);
    --c-tone-ring: var(--c-primary-ring);
  }

  :host([tone="success"]) {
    --c-tone: var(--sil-color-status-success);
    --c-tone-ring: var(--sil-color-status-success-ring);
  }

  :host([tone="warning"]) {
    --c-tone: var(--sil-color-status-warning);
    --c-tone-ring: var(--sil-color-status-warning-ring);
  }

  :host([tone="danger"]) {
    --c-tone: var(--sil-color-status-danger);
    --c-tone-ring: var(--sil-color-status-danger-ring);
  }

  :host([tone]) .card-shell {
    border-color: var(--c-tone-ring, var(--g-border));
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .card-shell {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    border-radius: var(--c-radius);
    background: var(--g-bg);
    border: 1px solid var(--c-tone-ring, var(--g-border));
    box-shadow: none;
    color: var(--sil-text);
    font-family: var(--c-font);
    overflow: visible;
    transition: border-color 160ms ease, background-color 160ms ease, opacity 160ms ease;
  }

  /* Silica signature top-left index notch */
  .card-shell::before {
    content: "";
    position: absolute;
    width: 20px;
    height: 3px;
    top: -2px;
    left: 24px;
    background: var(--sil-muted);
    border-radius: 1px;
    pointer-events: none;
    z-index: 2;
    transition: width 160ms ease, background-color 160ms ease;
  }

  :host([interactive]) .card-shell,
  :host([selectable]) .card-shell,
  :host(:state(interactive)) .card-shell {
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  :host([interactive]) .card-shell:hover,
  :host([selectable]) .card-shell:hover,
  :host(:state(interactive)) .card-shell:hover {
    border-color: var(--sil-muted);
  }

  :host([interactive]) .card-shell:active,
  :host([selectable]) .card-shell:active,
  :host(:state(interactive)) .card-shell:active {
    background: var(--sil-accent-soft);
  }

  .card-shell:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  /* Selection adds color and expands index notch, never shadow */
  :host([selected]) .card-shell,
  :host(:state(selected)) .card-shell {
    border-color: var(--sil-accent);
    box-shadow: none;
  }

  :host([selected]) .card-shell::before,
  :host(:state(selected)) .card-shell::before {
    background: var(--sil-accent);
    width: 36px;
  }

  :host([disabled]) .card-shell,
  :host(:state(disabled)) .card-shell {
    background: var(--sil-canvas);
    color: var(--sil-muted);
    cursor: not-allowed;
    pointer-events: none;
  }

  /* Subtle Optical Light Scan for Loading / Streaming State */
  .loading-scan {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 3;
    display: none;
    background: linear-gradient(
      105deg,
      transparent 28%,
      var(--c-primary-soft) 50%,
      transparent 72%
    );
    transform: translateX(-100%);
  }

  :host([loading]) .loading-scan,
  :host(:state(loading)) .loading-scan {
    display: block;
    animation: opticalScan 1.9s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  }

  @keyframes opticalScan {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }

  /* Horizontal Split Orientation + @container Query Collapse */
  :host([orientation="horizontal"]) .card-shell {
    display: grid;
    grid-template-columns: minmax(180px, 38%) minmax(0, 1fr);
  }

  @container (max-width: 520px) {
    :host([orientation="horizontal"]) .card-shell {
      display: flex;
      flex-direction: column;
    }
  }

  .media-wrap {
    display: none;
    position: relative;
    overflow: hidden;
    color: var(--c-primary);
    border-bottom: 1px solid var(--g-divider);
  }

  .media-wrap.has-content {
    display: block;
  }

  :host([orientation="horizontal"]) .media-wrap {
    border-bottom: none;
    border-inline-end: 1px solid var(--g-divider);
  }

  @container (max-width: 520px) {
    :host([orientation="horizontal"]) .media-wrap {
      border-inline-end: none;
      border-bottom: 1px solid var(--g-divider);
    }
  }

  .content-col {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .header-wrap {
    display: none;
    padding: var(--c-pad) var(--c-pad) 0;
  }

  .header-wrap.has-content {
    display: block;
  }

  .body-wrap {
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-xs);
    flex: 1;
    padding: var(--c-pad);
    max-width: 65ch;
  }

  .header-wrap.has-content + .body-wrap {
    padding-top: var(--sil-space-xs);
  }

  .footer-wrap {
    display: none;
    padding: var(--sil-space-xs) var(--c-pad);
    border-top: 1px solid var(--g-divider);
  }

  .footer-wrap.has-content {
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    .card-shell {
      transition: none;
    }
    :host([interactive]) .card-shell:active,
    :host([selectable]) .card-shell:active,
    :host(:state(interactive)) .card-shell:active {
      transform: none;
    }
    :host([loading]) .loading-scan,
    :host(:state(loading)) .loading-scan {
      animation: none;
      opacity: 0.4;
      transform: none;
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .card-shell {
      background: var(--sil-color-surface-solid);
    }
  }

  @media (forced-colors: active) {
    .card-shell {
      border: 1px solid CanvasText;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    :host([loading]) .loading-scan,
    :host(:state(loading)) .loading-scan {
      display: none;
    }
  }
`;

const cardSheet = createSheet(CARD_CSS);

// ============================================================================
// 4. <sil-card> CUSTOM ELEMENT
// ============================================================================

/**
 * @tag sil-card
 * @summary Matte surface card with semantic tone borders and @container-responsive layouts.
 *
 * @slot - Main body content (clamped to 65ch prose limit).
 * @slot media - Optional full-bleed top or horizontal-left artwork / media slot.
 * @slot header - Optional top header row (eyebrows, status pills, timestamps).
 * @slot footer - Optional bottom metadata/link bar separated by a hairline divider.
 *
 * @attr {'glass'|'elevated'|'recessed'|'accent'} variant - Architectural surface finish (default: 'glass').
 * @attr {'primary'|'success'|'warning'|'danger'} tone - Optional semantic border ring & optical edge tint.
 * @attr {'vertical'|'horizontal'} orientation - Card layout orientation (default: 'vertical').
 * @attr {'none'|'sm'|'md'|'lg'} padding - Internal padding scale: 0 / 16 / 20 / 24px (default: 'md').
 * @attr {boolean} interactive - Enables hover elevation, keyboard activation, and `sil-card-click`.
 * @attr {boolean} selectable - Enables toggleable selection state and `sil-card-select` events.
 * @attr {boolean} selected - Reflects active selection state on selectable cards.
 * @attr {boolean} disabled - Disables hover states and interaction.
 * @attr {boolean} loading - Displays a quiet optical light scan across the glass surface.
 * @attr {string} card-id - Identifier included in emitted event payloads.
 *
 * @prop {string} variant - Gets or sets the surface variant.
 * @prop {string} tone - Gets or sets the semantic tone.
 * @prop {string} orientation - Gets or sets the card orientation ('vertical' | 'horizontal').
 * @prop {string} padding - Gets or sets the internal padding scale ('none' | 'sm' | 'md' | 'lg').
 * @prop {boolean} interactive - Gets or sets whether hover/click activation is enabled.
 * @prop {boolean} selectable - Gets or sets whether toggle selection is enabled.
 * @prop {boolean} selected - Gets or sets the selected state.
 * @prop {boolean} disabled - Gets or sets the disabled state.
 * @prop {boolean} loading - Gets or sets the loading state.
 * @prop {string} cardId - Gets or sets the `card-id` identifier.
 *
 * @fires {CustomEvent<{cardId: string, variant: string}>} sil-card-click - Fired when an interactive card is activated.
 * @fires {CustomEvent<{cardId: string, selected: boolean}>} sil-card-select - Fired when a selectable card toggles selection.
 *
 * @csspart base - Main optical glass card shell.
 * @csspart media - Media slot container.
 * @csspart header - Header slot container.
 * @csspart body - Default body slot container.
 * @csspart footer - Footer slot container.
 *
 * @cssprop [--sil-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--sil-primary-soft] - Soft primary highlight tint.
 * @cssprop [--sil-primary-ring] - Primary border ring tint.
 * @cssprop [--sil-success=oklch(0.56 0.15 152)] - Success semantic tone token.
 * @cssprop [--sil-warning=oklch(0.68 0.16 68)] - Warning semantic tone token.
 * @cssprop [--sil-danger=oklch(0.58 0.21 25)] - Danger semantic tone token.
 * @cssprop [--sil-card-radius=14px] - Outer card corner radius.
 * @cssprop [--sil-font-sans='Liter', system-ui, -apple-system, sans-serif] - Typography font family.
 */
export class SilCard extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'variant',
      'size',
      'tone',
      'orientation',
      'padding',
      'interactive',
      'selectable',
      'selected',
      'disabled',
      'loading',
      'card-id'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._domBuilt = false;
    this._bound = false;
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    if (val) this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
    else this.removeAttribute('size');
  }

  get variant() {
    return this.getAttribute('variant') || 'glass';
  }
  set variant(val) {
    if (val) this.setAttribute('variant', String(val));
    else this.removeAttribute('variant');
  }

  get tone() {
    return this.getAttribute('tone') || '';
  }
  set tone(val) {
    if (val) this.setAttribute('tone', String(val));
    else this.removeAttribute('tone');
  }

  get orientation() {
    return this.getAttribute('orientation') || 'vertical';
  }
  set orientation(val) {
    if (val) this.setAttribute('orientation', String(val));
    else this.removeAttribute('orientation');
  }

  get padding() {
    return this.getAttribute('padding') || 'md';
  }
  set padding(val) {
    if (val) this.setAttribute('padding', String(val));
    else this.removeAttribute('padding');
  }

  get interactive() {
    return this.hasAttribute('interactive');
  }
  set interactive(val) {
    this.toggleAttribute('interactive', Boolean(val));
  }

  get selectable() {
    return this.hasAttribute('selectable');
  }
  set selectable(val) {
    this.toggleAttribute('selectable', Boolean(val));
  }

  get selected() {
    return this.hasAttribute('selected');
  }
  set selected(val) {
    this.toggleAttribute('selected', Boolean(val));
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get loading() {
    return this.hasAttribute('loading');
  }
  set loading(val) {
    this.toggleAttribute('loading', Boolean(val));
  }

  get cardId() {
    return this.getAttribute('card-id') || '';
  }
  set cardId(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('card-id', String(val));
    else this.removeAttribute('card-id');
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
    applyStyles(this.shadowRoot, cardSheet, CARD_CSS);

    const shell = document.createElement('div');
    shell.className = 'card-shell';
    shell.setAttribute('part', 'base');
    shell.innerHTML = `
      <div class="loading-scan" aria-hidden="true"></div>

      <div class="media-wrap" part="media">
        <slot name="media"></slot>
      </div>

      <div class="content-col">
        <div class="header-wrap" part="header">
          <slot name="header"></slot>
        </div>
        <div class="body-wrap" part="body">
          <slot></slot>
        </div>
        <div class="footer-wrap" part="footer">
          <slot name="footer"></slot>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(shell);

    this._shell = shell;
    this._mediaWrap = shell.querySelector('.media-wrap');
    this._headerWrap = shell.querySelector('.header-wrap');
    this._footerWrap = shell.querySelector('.footer-wrap');

    this._mediaSlot = shell.querySelector('slot[name="media"]');
    this._headerSlot = shell.querySelector('slot[name="header"]');
    this._footerSlot = shell.querySelector('slot[name="footer"]');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of [
      'variant',
      'size',
      'tone',
      'orientation',
      'padding',
      'interactive',
      'selectable',
      'selected',
      'disabled',
      'loading',
      'cardId'
    ]) {
      this._upgradeProperty(prop);
    }

    this._syncSlots();
    this._syncAttributes();

    if (!this._bound) {
      this._mediaSlot.addEventListener('slotchange', () => this._syncSlots());
      this._headerSlot.addEventListener('slotchange', () => this._syncSlots());
      this._footerSlot.addEventListener('slotchange', () => this._syncSlots());
      this._bindPointerPhysics();
      this._bound = true;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    this._syncAttributes();
  }

  /** No-op compatibility hook for directional specular sweep triggers. */
  pulseSweep() {}

  _syncSlots() {
    const hasNodes = (slot) =>
      slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim().length > 0);
    this._mediaWrap.classList.toggle('has-content', hasNodes(this._mediaSlot));
    this._headerWrap.classList.toggle('has-content', hasNodes(this._headerSlot));
    this._footerWrap.classList.toggle('has-content', hasNodes(this._footerSlot));
  }

  _syncAttributes() {
    const isInteractive = this.interactive || this.selectable;
    const isDisabled = this.disabled;

    if (isInteractive && !isDisabled) {
      this._shell.tabIndex = 0;
      this._shell.setAttribute('role', this.selectable ? 'option' : 'button');
      this._shell.removeAttribute('aria-disabled');
      if (this.selectable) {
        this._shell.setAttribute('aria-selected', String(this.selected));
      } else {
        this._shell.removeAttribute('aria-selected');
      }
    } else if (isInteractive && isDisabled) {
      this._shell.removeAttribute('tabindex');
      this._shell.setAttribute('role', this.selectable ? 'option' : 'button');
      this._shell.setAttribute('aria-disabled', 'true');
      if (this.selectable) {
        this._shell.setAttribute('aria-selected', String(this.selected));
      } else {
        this._shell.removeAttribute('aria-selected');
      }
    } else {
      this._shell.removeAttribute('tabindex');
      this._shell.removeAttribute('role');
      this._shell.removeAttribute('aria-disabled');
      this._shell.removeAttribute('aria-selected');
    }

    this._shell.setAttribute('aria-busy', this.loading ? 'true' : 'false');

    if (this._internals?.states) {
      const st = this._internals.states;
      const set = (k, on) => (on ? st.add(k) : st.delete(k));
      set('interactive', isInteractive);
      set('selected', this.selected);
      set('loading', this.loading);
      set('disabled', isDisabled);
    }
  }

  _bindPointerPhysics() {
    const isActionable = () => !this.disabled && (this.interactive || this.selectable);

    const triggerActivate = () => {
      if (!isActionable()) return;
      const cardId = this.cardId;

      if (this.selectable) {
        const prev = this.selected;
        this.selected = !prev;
        const allowed = this.dispatchEvent(
          new CustomEvent('sil-card-select', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: { cardId, selected: this.selected }
          })
        );
        if (!allowed) {
          this.selected = prev;
        }
      } else {
        this.dispatchEvent(
          new CustomEvent('sil-card-click', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: { cardId, variant: this.variant }
          })
        );
      }
    };

    // Guard nested controls (native + Spatial Glass custom elements) so card click won't hijack them
    const nestedSelector =
      'button, a, input, select, textarea, sil-button, sil-select, sil-input, sil-tabs, sil-stepper, sil-snackbar, sil-toast, [role="button"], [role="tab"], [data-card-ignore]';

    this._shell.addEventListener('click', (e) => {
      const path = e.composedPath ? e.composedPath() : [];
      const hitInnerControl = path.some(
        (node) =>
          typeof HTMLElement !== 'undefined' &&
          node instanceof HTMLElement &&
          node !== this._shell &&
          node !== this &&
          typeof node.matches === 'function' &&
          node.matches(nestedSelector)
      );
      if (hitInnerControl) return;
      triggerActivate();
    });

    this._shell.addEventListener('keydown', (e) => {
      if (e.target !== this._shell) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerActivate();
      }
    });
  }
}

// ============================================================================
// 5. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

export function defineCard() {
  if (isBrowser && 'customElements' in window && !customElements.get('sil-card')) {
    customElements.define('sil-card', SilCard);
  }
}
