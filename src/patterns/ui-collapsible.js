import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-collapsible.js
 * @description Minimal Silica UI Collapsible (<sil-collapsible>) disclosure Web Component.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';
import { renderIconSvg } from '../utils/icons.js';

const COLLAPSIBLE_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .box {
    border: 1px solid var(--sil-line);
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-surface);
    overflow: hidden;
  }

  .trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    min-height: 40px;
    padding: 8px 14px;
    border: 0;
    background: transparent;
    color: var(--sil-text);
    font: 550 12.5px/1.3 var(--sil-font-family-sans);
    text-align: left;
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .trigger:hover:not(:disabled) {
    background: var(--sil-canvas);
  }

  .trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: -2px;
  }

  .trigger:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .chevron {
    display: inline-flex;
    width: 14px;
    height: 14px;
    color: var(--sil-muted);
    flex-shrink: 0;
    transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .chevron svg {
    width: 14px;
    height: 14px;
    display: block;
  }

  :host([open]) .chevron {
    transform: rotate(180deg);
  }

  .panel {
    padding: 0 14px 12px;
    border-top: 1px solid var(--sil-line);
    padding-top: 10px;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--sil-muted);
  }

  .panel[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .trigger, .chevron { transition: none; }
  }
`;

const collapsibleSheet = createSheet(COLLAPSIBLE_CSS);

export class SilCollapsible extends HTMLElementBase {
  static get observedAttributes() {
    return ['heading', 'open', 'disabled'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <div class="box" part="root">
        <button type="button" class="trigger" part="trigger" aria-expanded="false" aria-controls="panel">
          <span class="heading"><slot name="heading"></slot></span>
          <span class="chevron" aria-hidden="true">${renderIconSvg('chevron-down', { size: 14 })}</span>
        </button>
        <div class="panel" id="panel" part="content" hidden>
          <slot></slot>
        </div>
      </div>
    `;
    applyStyles(this.shadowRoot, collapsibleSheet, COLLAPSIBLE_CSS);
    this._btn = this.shadowRoot.querySelector('.trigger');
    this._headingSlot = this.shadowRoot.querySelector('.heading');
    this._panel = this.shadowRoot.querySelector('.panel');
    this._btn.addEventListener('click', () => this.toggle());
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['heading', 'open', 'disabled']) upgradeProperty(this, p);
    this._sync();
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._btn) return;
    this._sync();
  }

  toggle(force) {
    if (this.disabled) return;
    const next = typeof force === 'boolean' ? force : !this.open;
    if (next === this.open) return;
    if (next) this.setAttribute('open', '');
    else this.removeAttribute('open');
    this._sync();
    this.dispatchEvent(new CustomEvent('sil-collapsible-change', {
      bubbles: true,
      composed: true,
      detail: { open: next }
    }));
  }

  _sync() {
    const isOpen = this.open;
    this._btn.disabled = this.disabled;
    this._btn.setAttribute('aria-expanded', String(isOpen));
    this._panel.hidden = !isOpen;
    if (!this.querySelector('[slot="heading"]')) {
      this._headingSlot.textContent = this.heading || 'Details';
    }
  }

  get heading() { return this.getAttribute('heading') || ''; }
  set heading(val) {
    if (val == null || val === '') this.removeAttribute('heading');
    else this.setAttribute('heading', String(val));
  }

  get open() { return this.hasAttribute('open'); }
  set open(val) { val ? this.setAttribute('open', '') : this.removeAttribute('open'); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineCollapsible(tagName = 'sil-collapsible') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilCollapsible);
  }
}

defineAttributeProperties(SilCollapsible, {
  "heading": { "attribute": "heading", "type": "string" },
  "open": { "attribute": "open", "type": "boolean" },
  "disabled": { "attribute": "disabled", "type": "boolean" }
});
