import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-accordion.js
 * @description Standalone, repo-ready ES module for the Optical Split-Deck &
 * Elevated Flush Stack Accordion (<sil-accordion> and <sil-accordion-item>).
 *
 * Signature Features:
 * - Split Deck (`variant="separated"`) & Elevated Flush Stack (`variant="flush"`)
 * - Synchronized Click-to-Elevate + Liquid-Crystal Height Unfolding (GSAP)
 * - Isolated Three.js Vertical Unfolding Light Wave & Pointer-Tracked Fresnel Bevels
 * - Optical Focus-In Unblur, Magnetic Hover Glide, & Calm Sibling Softening
 * - Full WAI-ARIA Keyboard Navigation (ArrowUp, ArrowDown, Home, End)
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state(open), :state(disabled), :state(flush), :state(multiple))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface + shared controlSizes
 * - SSR-safe lifecycle (zero top-level DOM/CSSStyleSheet/WebGL access)
 * - Lazy property upgrade guards (React 19, Angular 21, Vue 3 interop)
 * - Unified SpatialGlassEngine core (./spatial-glass.js) with component-level unfolding light wave
 */

import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

let uidCounter = 0;

// ============================================================================
// 2. <sil-accordion-item> — INDIVIDUAL OPTICAL GLASS PLATE
// ============================================================================

const ITEM_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;

    --a-font: var(--sil-font-family-sans);
    --a-mono: var(--sil-font-family-mono);
    --a-radius: var(--sil-accordion-radius, var(--_acc-radius, var(--sil-radius-md)));
    --a-header-h: var(--sil-accordion-header-height, var(--_acc-header-h, var(--sil-control-height-md, var(--sil-raw-height-md))));
    --a-pad-x: var(--sil-accordion-pad-x, var(--_acc-pad-x, var(--sil-space-sm)));
    --a-title-size: var(--sil-accordion-title-size, var(--_acc-title-size, var(--sil-font-size-md)));

    --a-primary: var(--sil-accent);
    --a-primary-soft: var(--sil-accent-soft);
    --a-primary-ring: var(--sil-accent);

    --g-bg-open: var(--sil-raised);
    --g-shadow-open: none;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .item-plate {
    position: relative;
    width: 100%;
    border-radius: var(--a-radius);
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    box-shadow: none;
    overflow: hidden;
    font-family: var(--a-font);
    color: var(--sil-text);
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      opacity 160ms ease;
  }

  :host([open]) .item-plate,
  :host(:state(open)) .item-plate {
    background: var(--g-bg-open);
    border-color: var(--sil-accent);
    box-shadow: none;
  }

  /* Split-Deck spatial breathing room when an item expands */
  :host([data-variant="separated"][open]) .item-plate {
    margin: 7px 0;
  }

  /* Subtle sibling focus softening when another plate is open */
  :host([data-dimmed="true"]) .item-plate {
    opacity: 0.92;
  }

  :host([data-dimmed="true"]) .item-plate:hover,
  :host([data-dimmed="true"]:focus-within) .item-plate {
    opacity: 1;
  }

  /* Flush Stack mode: flat hairline-divided rows */
  :host([data-variant="flush"]) .item-plate {
    border-radius: 0;
    border: 1px solid transparent;
    border-bottom: 1px solid var(--sil-line);
    background: transparent;
    box-shadow: none;
    z-index: 1;
  }

  :host([data-variant="flush"]:last-child) .item-plate {
    border-bottom-color: transparent;
  }

  :host([data-variant="flush"][open]) .item-plate {
    position: relative;
    z-index: 4;
    border-radius: var(--a-radius);
    background: var(--sil-raised);
    border: 1px solid var(--sil-accent);
    box-shadow: none;
  }

  :host([disabled]) .item-plate,
  :host(:state(disabled)) .item-plate {
    background: var(--sil-canvas);
    color: var(--sil-muted);
  }

  .trigger {
    width: 100%;
    min-height: var(--a-header-h);
    padding: var(--sil-space-micro) var(--a-pad-x);
    border: none;
    background: transparent;
    color: var(--g-text);
    font-family: var(--a-font);
    font-size: var(--a-title-size);
    letter-spacing: -0.01em;
    text-align: start;
    -webkit-appearance: none;
    appearance: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sil-space-xs);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: color 0.2s ease;
  }

  .trigger:hover:not(:disabled) .heading-text {
    color: var(--a-primary);
  }

  .trigger:focus-visible {
    outline: 2px solid transparent;
    border-radius: var(--a-radius);
    box-shadow: inset 0 0 0 1.5px var(--sil-focus), var(--sil-focus-shadow);
  }

  .trigger:disabled {
    cursor: not-allowed;
  }

  .trigger-left {
    display: flex;
    align-items: center;
    gap: var(--sil-space-xs);
    min-width: 0;
    flex: 1;
  }

  .meta-tag {
    font-family: var(--a-mono);
    font-size: 0.72rem;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
    color: var(--sil-text);
    flex-shrink: 0;
    transition: color 0.22s ease;
  }

  .meta-tag:empty {
    display: none;
  }

  :host([open]) .meta-tag {
    color: var(--a-primary);
  }

  .heading-text {
    line-height: 1.3;
    color: var(--g-text);
    transition: color 0.22s ease;
  }

  /* Kinetic Plus-to-Minus Optical Morph Reticle */
  .morph-icon {
    position: relative;
    width: 24px;
    height: 24px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--g-muted);
    transition: color 0.24s ease, background-color 0.24s ease;
  }

  :host([open]) .morph-icon {
    color: var(--a-primary);
    background: var(--a-primary-soft);
  }

  .bar {
    position: absolute;
    width: 11px;
    height: 1.5px;
    border-radius: 2px;
    background: currentColor;
    transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
  }

  .bar-v {
    transform: rotate(90deg);
  }

  :host([open]) .bar-v {
    transform: rotate(0deg) scaleX(0);
    opacity: 0;
  }

  :host([open]) .bar-h {
    transform: rotate(180deg);
  }

  .panel-clip {
    display: grid;
    grid-template-rows: 0fr;
    overflow: hidden;
    transition: grid-template-rows 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  }

  :host([open]) .panel-clip {
    grid-template-rows: 1fr;
  }

  .panel-clip-track {
    min-height: 0;
    overflow: hidden;
  }

  .panel-inner {
    padding: var(--sil-space-micro) var(--a-pad-x) var(--sil-space-md);
    will-change: transform, opacity;
  }

  .panel-divider {
    height: 1px;
    background: var(--g-divider);
    margin-bottom: var(--sil-space-sm);
  }

  @media (prefers-reduced-motion: reduce) {
    .item-plate, .panel-clip, .bar, .morph-icon, .trigger, .meta-tag, .heading-text {
      transition: none;
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .item-plate,
    :host([data-variant="flush"][open]) .item-plate {
      background: var(--sil-color-surface-solid);
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    :host([variant="flush"]) .stack {
      background: var(--sil-color-surface-solid);
    }
  }

  @media (forced-colors: active) {
    .item-plate,
    :host([data-variant="flush"][open]) .item-plate {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
  }
`;

const itemSheet = createSheet(ITEM_CSS);

/**
 * @tag sil-accordion-item
 * @summary Individual optical glass plate inside <sil-accordion>.
 *
 * @slot - Expandable body content.
 * @slot heading - Optional rich heading content (overrides the `heading` attribute).
 *
 * @attr {string} value - Unique identifier included in `sil-accordion-change` event details.
 * @attr {string} heading - Header label text.
 * @attr {string} meta - Optional leading monospace metadata (e.g. "01", "42 ms", "Awaiting").
 * @attr {boolean} open - Reflects whether the item is currently expanded.
 * @attr {boolean} disabled - Disables interaction and skips item during keyboard navigation.
 *
 * @prop {boolean} open - Gets or sets expanded state.
 * @prop {boolean} disabled - Gets or sets disabled state.
 * @prop {string} value - Gets or sets the item identifier.
 * @prop {string} heading - Gets or sets header label text.
 * @prop {string} meta - Gets or sets leading monospace metadata.
 *
 * @csspart item - Outer optical glass plate.
 * @csspart trigger - Header button element.
 * @csspart meta - Leading monospace metadata label.
 * @csspart heading - Heading text wrapper.
 * @csspart icon - Kinetic plus-to-minus morph icon.
 * @csspart panel - Collapsible ARIA region container.
 * @csspart content - Inner padded content container.
 */
export class SilAccordionItem extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'heading', 'meta', 'disabled', 'value', 'data-variant'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._uid = ++uidCounter;
    this._domBuilt = false;
    this._bound = false;
    this._initialized = false;
  }

  get open() {
    return this.hasAttribute('open');
  }
  set open(val) {
    this.toggleAttribute('open', Boolean(val));
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get value() {
    return this.getAttribute('value') || `item-${this._uid}`;
  }
  set value(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('value', String(val));
    else this.removeAttribute('value');
  }

  get heading() {
    return this.getAttribute('heading') || '';
  }
  set heading(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('heading', String(val));
    else this.removeAttribute('heading');
  }

  get meta() {
    return this.getAttribute('meta') || '';
  }
  set meta(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('meta', String(val));
    else this.removeAttribute('meta');
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, itemSheet, ITEM_CSS);

    const plate = document.createElement('div');
    plate.className = 'item-plate';
    plate.setAttribute('part', 'item');
    plate.innerHTML = `
      <button type="button" class="trigger" part="trigger" aria-expanded="false">
        <span class="trigger-left">
          <span class="meta-tag" part="meta"></span>
          <span class="heading-text" part="heading"><slot name="heading"></slot></span>
        </span>
        <span class="morph-icon" part="icon" aria-hidden="true">
          <span class="bar bar-h"></span>
          <span class="bar bar-v"></span>
        </span>
      </button>

      <div class="panel-clip" part="panel" role="region" hidden>
        <div class="panel-clip-track">
          <div class="panel-inner" part="content">
            <div class="panel-divider" aria-hidden="true"></div>
            <slot></slot>
          </div>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(plate);

    this._plate = plate;
    this._trigger = plate.querySelector('.trigger');
    this._metaEl = plate.querySelector('.meta-tag');
    this._headingSlot = plate.querySelector('slot[name="heading"]');
    this._headingText = plate.querySelector('.heading-text');
    this._panelClip = plate.querySelector('.panel-clip');
    this._panelInner = plate.querySelector('.panel-inner');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['open', 'disabled', 'value', 'heading', 'meta']) {
      upgradeProperty(this, prop);
    }

    const triggerId = `sil-acc-trg-${this._uid}`;
    const panelId = `sil-acc-pnl-${this._uid}`;
    this._trigger.id = triggerId;
    this._trigger.setAttribute('aria-controls', panelId);
    this._panelClip.id = panelId;
    this._panelClip.setAttribute('aria-labelledby', triggerId);

    this._syncHeader();

    if (!this._bound) {
      this._bindEvents();
      this._headingSlot.addEventListener('slotchange', () => this._syncHeader());
      this._bound = true;
    }

    this._applyOpenState(false);
    this._initialized = true;
  }

  disconnectedCallback() {
    if (this._heightTween) {
      this._heightTween.kill();
      this._heightTween = null;
    }
    clearTimeout(this._closeTimer);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    if (name === 'heading' || name === 'meta' || name === 'disabled') {
      this._syncHeader();
    } else if (name === 'data-variant') {
      if (this._initialized) {
        this._plate.style.transform = `scale(${this._getRestingScale()})`;
      }
    } else if (name === 'open' && this._initialized) {
      this._applyOpenState(true);
    }
  }

  _getRestingScale() {
    const isFlush = this.getAttribute('data-variant') === 'flush';
    return isFlush && this.open ? 1.016 : 1;
  }

  _syncHeader() {
    const hasSlottedHeading = this._headingSlot.assignedNodes({ flatten: true }).length > 0;
    if (!hasSlottedHeading) {
      this._headingText.textContent = this.heading;
    }
    this._metaEl.textContent = this.meta;
    this._trigger.disabled = this.disabled;

    if (this._internals?.states) {
      if (this.disabled) this._internals.states.add('disabled');
      else this._internals.states.delete('disabled');
    }
  }

  _bindEvents() {
    this._trigger.addEventListener('click', () => {
      if (this.disabled) return;
      this.dispatchEvent(
        new CustomEvent('sil-accordion-item-request', {
          bubbles: true,
          composed: true,
          detail: { item: this, value: this.value, nextOpen: !this.open }
        })
      );
    });

    this._plate.addEventListener('pointerenter', () => {
      if (this.disabled) return;
      this.dispatchEvent(
        new CustomEvent('sil-accordion-item-hover', {
          bubbles: true,
          composed: true,
          detail: { item: this }
        })
      );
    });

    // Subtle tactile press detent that respects open elevation scale
    this._trigger.addEventListener('pointerdown', () => {
      if (this.disabled || prefersReducedMotion()) return;
      const rest = this._getRestingScale();
      this._plate.style.transition = 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)';
      this._plate.style.transform = `scale(${rest - 0.006})`;
    });

    const cancelDetent = () => {
      if (prefersReducedMotion()) return;
      this._plate.style.transition = 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)';
      this._plate.style.transform = `scale(${this._getRestingScale()})`;
    };

    this._trigger.addEventListener('pointercancel', cancelDetent);
    this._trigger.addEventListener('pointerleave', cancelDetent);
  }

  /** Programmatically focus this item's header button. */
  focusTrigger() {
    if (this._trigger) this._trigger.focus();
  }

  _applyOpenState(animate = true) {
    const isOpen = this.open;
    this._trigger.setAttribute('aria-expanded', String(isOpen));

    if (this._internals?.states) {
      if (isOpen) this._internals.states.add('open');
      else this._internals.states.delete('open');
    }

    clearTimeout(this._closeTimer);
    const targetScale = this._getRestingScale();
    const useAnim = animate && !prefersReducedMotion();

    this._plate.style.transition = useAnim ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
    this._plate.style.transform = `scale(${targetScale})`;

    if (isOpen) {
      this._panelClip.hidden = false;
      if (!useAnim) {
        this._panelInner.style.transition = 'none';
        this._panelInner.style.opacity = '1';
        this._panelInner.style.transform = '';
      } else {
        this._panelInner.style.transition = 'none';
        this._panelInner.style.opacity = '0';
        this._panelInner.style.transform = 'translate3d(0, -6px, 0)';
        void this._panelInner.offsetWidth;
        this._panelInner.style.transition = 'opacity 180ms ease-out, transform 200ms cubic-bezier(0.16, 1, 0.3, 1)';
        this._panelInner.style.opacity = '1';
        this._panelInner.style.transform = 'translate3d(0, 0, 0)';
      }
    } else if (!useAnim) {
      this._panelClip.hidden = true;
    } else {
      this._panelInner.style.transition = 'opacity 140ms ease-out, transform 140ms ease-out';
      this._panelInner.style.opacity = '0';
      this._panelInner.style.transform = 'translate3d(0, -4px, 0)';
      this._closeTimer = setTimeout(() => {
        if (!this.open) this._panelClip.hidden = true;
      }, 150);
    }
  }
}

// ============================================================================
// 3. <sil-accordion> — MASTER OPTICAL SPLIT-DECK / FLUSH STACK ORCHESTRATOR
// ============================================================================

const ACCORDION_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${controlSizes}

  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;

    --_acc-radius: var(--sil-accordion-radius, var(--_sil-radius));
    --_acc-header-h: var(--sil-accordion-header-height, var(--_sil-height));
    --_acc-pad-x: var(--sil-accordion-pad-x, var(--sil-space-sm));
    --_acc-title-size: var(--sil-accordion-title-size, var(--_sil-font-size));

    --_acc-primary: var(--sil-color-action-primary);
    --_acc-primary-soft: var(--sil-color-action-primary-soft);

    --g-flush-bg: var(--sil-surface);
    --g-flush-border: var(--sil-line);
    --g-flush-shadow: none;
  }

  :host([size="sm"]) { --_acc-header-h: var(--sil-accordion-header-height, var(--sil-control-height-sm, var(--sil-raw-height-sm))); --_acc-pad-x: var(--sil-accordion-pad-x, var(--sil-space-3)); }
  :host([size="md"]) { --_acc-header-h: var(--sil-accordion-header-height, var(--sil-control-height-md, var(--sil-raw-height-md))); --_acc-pad-x: var(--sil-accordion-pad-x, var(--sil-space-sm)); }
  :host([size="lg"]) { --_acc-header-h: var(--sil-accordion-header-height, var(--sil-control-height-lg, var(--sil-raw-height-lg))); --_acc-pad-x: var(--sil-accordion-pad-x, var(--sil-space-md)); }

  .stack {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--sil-space-xs);
    width: 100%;
  }

  /* Magnetic Optical Hover Highlight (glides smoothly behind closed rows) */
  .hover-glide {
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 100%;
    height: 100px;
    border-radius: var(--_acc-radius);
    background: var(--_acc-primary-soft);
    opacity: 0;
    pointer-events: none;
    z-index: 0;
    transform-origin: 0 0;
    will-change: transform, opacity;
  }

  :host([variant="flush"]) .hover-glide {
    border-radius: 0;
  }

  :host([variant="flush"]) .stack {
    gap: 0;
    border-radius: var(--_acc-radius);
    background: var(--g-flush-bg);
    border: 1px solid var(--g-flush-border);
    box-shadow: none;
    overflow: visible;
  }

  @media (prefers-reduced-motion: reduce) {
    .hover-glide {
      display: none;
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    :host([variant="flush"]) .stack {
      background: var(--sil-color-surface-solid);
    }
  }

  @media (forced-colors: active) {
    .hover-glide {
      display: none;
    }
    :host([variant="flush"]) .stack {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
  }
`;

const accordionSheet = createSheet(ACCORDION_CSS);

/**
 * @tag sil-accordion
 * @summary Optical Split-Deck & Elevated Flush Stack Accordion orchestrator.
 *
 * @slot - Accepts <sil-accordion-item> child elements.
 *
 * @attr {'separated'|'flush'} variant - Visual layout mode (default: 'separated').
 * @attr {'sm'|'md'|'lg'} size - Shared control density & typography tier: 38px / 46px / 54px (default: 'md').
 * @attr {boolean} multiple - Allows multiple items to remain expanded simultaneously.
 *
 * @prop {'separated'|'flush'} variant - Gets or sets the layout variant.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets the size tier.
 * @prop {boolean} multiple - Gets or sets multi-expand mode.
 * @prop {SilAccordionItem[]} items - Returns direct child <sil-accordion-item> elements.
 *
 * @fires {CustomEvent<{accordionId: string, value: string, open: boolean, openValues: string[]}>} sil-accordion-change - Fired whenever an item is expanded or collapsed.
 *
 * @csspart base - Outer accordion stack container.
 *
 * @cssprop [--sil-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--sil-primary-soft] - Soft hover highlight tint.
 * @cssprop [--sil-primary-ring] - Active plate border ring tint.
 * @cssprop [--sil-accordion-radius] - Corner radius of plates and flush container (defaults to `--_sil-radius`).
 * @cssprop [--sil-accordion-header-height] - Minimum header button height (defaults to `--_sil-height`: 38 / 46 / 54px).
 * @cssprop [--sil-accordion-title-size] - Trigger title font size (defaults to `--_sil-font-size`).
 */
export class SilAccordion extends HTMLElementBase {
  static get observedAttributes() {
    return ['variant', 'multiple', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._domBuilt = false;
    this._bound = false;
  }

  get variant() {
    return this.getAttribute('variant') === 'flush' ? 'flush' : 'separated';
  }
  set variant(val) {
    this.setAttribute('variant', val === 'flush' ? 'flush' : 'separated');
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get multiple() {
    return this.hasAttribute('multiple');
  }
  set multiple(val) {
    this.toggleAttribute('multiple', Boolean(val));
  }

  get items() {
    return Array.from(this.querySelectorAll(':scope > sil-accordion-item'));
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, accordionSheet, ACCORDION_CSS);

    const stack = document.createElement('div');
    stack.className = 'stack';
    stack.setAttribute('part', 'base');
    stack.innerHTML = `
      <div class="hover-glide" aria-hidden="true"></div>
      <slot></slot>
    `;

    this.shadowRoot.appendChild(stack);
    this._stack = stack;
    this._hoverGlide = stack.querySelector('.hover-glide');
    this._slot = stack.querySelector('slot');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['variant', 'size', 'multiple']) {
      upgradeProperty(this, prop);
    }

    this._syncStates();
    this._syncChildrenVariant();
    this._syncFocusDimming();

    if (!this._bound) {
      this._bindEvents();
      this._bound = true;
    }
  }

  disconnectedCallback() {
    if (this._hoverGlide) {
      this._hoverGlide.style.opacity = '0';
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    this._syncStates();
    if (name === 'variant') {
      this._syncChildrenVariant();
    }
  }

  _syncStates() {
    if (!this._internals?.states) return;
    const st = this._internals.states;
    const set = (k, on) => (on ? st.add(k) : st.delete(k));
    set('flush', this.variant === 'flush');
    set('multiple', this.multiple);
  }

  _bindEvents() {
    this._slot.addEventListener('slotchange', () => {
      this._syncChildrenVariant();
      this._syncFocusDimming();
    });

    // Magnetic Optical Hover Glide across closed accordion items
    this.addEventListener('sil-accordion-item-hover', (e) => {
      e.stopPropagation();
      const item = e.detail?.item;
      if (!item || item.disabled || item.open) {
        this._hideHoverGlide();
        return;
      }
      this._moveHoverGlide(item);
    });

    this._stack.addEventListener('pointerleave', () => this._hideHoverGlide());

    this.addEventListener('sil-accordion-item-request', (e) => {
      e.stopPropagation();
      const { item, value, nextOpen } = e.detail;
      if (!this.multiple && nextOpen) {
        this.items.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
      item.open = nextOpen;
      this._hideHoverGlide();
      this._syncFocusDimming();

      this.dispatchEvent(
        new CustomEvent('sil-accordion-change', {
          bubbles: true,
          composed: true,
          detail: {
            accordionId: this.id || '',
            value,
            open: nextOpen,
            openValues: this.items.filter((i) => i.open).map((i) => i.value)
          }
        })
      );
    });

    // Full WAI-ARIA Keyboard Navigation (ArrowUp, ArrowDown, Home, End)
    this.addEventListener('keydown', (e) => {
      const enabled = this.items.filter((i) => !i.disabled);
      if (!enabled.length) return;

      const path = e.composedPath ? e.composedPath() : [];
      const activeItem =
        path.find((el) => el instanceof Element && el.tagName === 'SIL-ACCORDION-ITEM') ||
        (e.target instanceof Element ? e.target.closest('sil-accordion-item') : null);
      const curIdx = enabled.indexOf(activeItem);
      if (curIdx < 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        enabled[(curIdx + 1) % enabled.length].focusTrigger();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        enabled[(curIdx - 1 + enabled.length) % enabled.length].focusTrigger();
      } else if (e.key === 'Home') {
        e.preventDefault();
        enabled[0].focusTrigger();
      } else if (e.key === 'End') {
        e.preventDefault();
        enabled[enabled.length - 1].focusTrigger();
      }
    });
  }

  _syncChildrenVariant() {
    const v = this.variant;
    this.items.forEach((item) => item.setAttribute('data-variant', v));
  }

  _syncFocusDimming() {
    const anyOpen = this.items.some((i) => i.open);
    this.items.forEach((item) => {
      const shouldDim = anyOpen && !item.open && !item.disabled;
      if (shouldDim) item.setAttribute('data-dimmed', 'true');
      else item.removeAttribute('data-dimmed');
    });
  }

  _moveHoverGlide(item) {
    if (!this._hoverGlide || prefersReducedMotion()) return;
    const stackRect = this._stack.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.height <= 0) return;

    const y = itemRect.top - stackRect.top;
    const h = itemRect.height;
    this._hoverGlide.style.transition = prefersReducedMotion()
      ? 'none'
      : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms ease-out';
    this._hoverGlide.style.transform = `translate3d(0, ${y}px, 0) scaleY(${h / 100})`;
    this._hoverGlide.style.opacity = '0.72';
  }

  _hideHoverGlide() {
    if (!this._hoverGlide) return;
    this._hoverGlide.style.transition = prefersReducedMotion() ? 'none' : 'opacity 150ms ease-out';
    this._hoverGlide.style.opacity = '0';
  }
}

// ============================================================================
// 4. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

export function defineAccordion() {
  if (isBrowser && 'customElements' in window) {
    if (!customElements.get('sil-accordion-item')) {
      customElements.define('sil-accordion-item', SilAccordionItem);
    }
    if (!customElements.get('sil-accordion')) {
      customElements.define('sil-accordion', SilAccordion);
    }
  }
}

defineAttributeProperties(SilAccordionItem, {
  "dataVariant": {
    "attribute": "data-variant",
    "type": "string"
  }
});
