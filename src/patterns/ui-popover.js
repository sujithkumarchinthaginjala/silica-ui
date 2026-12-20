import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-popover.js
 * @description Minimal Silica UI Popover (<sil-popover>) Web Component.
 * Anchored floating panel with clean matte border, no contour glow, Escape/outside-click dismissal.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const POPOVER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    position: relative;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .trigger-wrap {
    display: inline-flex;
  }

  .trigger-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 13px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 500 12.5px/1 var(--sil-font-family-sans);
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .trigger-btn:hover {
    background: var(--sil-canvas);
    border-color: var(--sil-muted);
  }

  .trigger-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .panel {
    position: absolute;
    z-index: 60;
    min-width: 220px;
    max-width: min(340px, calc(100vw - 24px));
    padding: 12px 14px;
    border: 1px solid var(--sil-line);
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-raised, var(--sil-surface));
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    box-sizing: border-box;
    top: calc(100% + 6px);
    left: 0;
  }

  :host([placement="top"]) .panel {
    top: auto;
    bottom: calc(100% + 6px);
  }

  :host([align="end"]) .panel {
    left: auto;
    right: 0;
  }

  :host([align="center"]) .panel {
    left: 50%;
    transform: translateX(-50%);
  }

  .panel[hidden] {
    display: none;
  }
`;

const popoverSheet = createSheet(POPOVER_CSS);

export class SilPopover extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'placement', 'align', 'label', 'aria-label'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <div class="trigger-wrap">
        <slot name="trigger">
          <button type="button" class="trigger-btn" part="trigger" aria-expanded="false" aria-haspopup="dialog"></button>
        </slot>
      </div>
      <div class="panel" part="content" role="dialog" hidden>
        <slot></slot>
      </div>
    `;
    applyStyles(this.shadowRoot, popoverSheet, POPOVER_CSS);
    this._panel = this.shadowRoot.querySelector('.panel');
    this._triggerWrap = this.shadowRoot.querySelector('.trigger-wrap');
    this._fallbackBtn = this.shadowRoot.querySelector('.trigger-btn');
    this._onDocClick = (e) => {
      if (!this.open) return;
      const path = e.composedPath ? e.composedPath() : [];
      if (!path.includes(this)) this.close();
    };
    this._onDocKey = (e) => {
      if (this.open && e.key === 'Escape') {
        e.preventDefault();
        this.close();
        this._focusTrigger();
      }
    };
    this._triggerWrap.addEventListener('click', (e) => {
      if (e.target.closest('slot[name="trigger"]') || e.composedPath().includes(this._fallbackBtn) || this.querySelector('[slot="trigger"]')?.contains(e.target)) {
        this.toggle();
      }
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['open', 'placement', 'align', 'label']) upgradeProperty(this, p);
    this._sync();
    if (this.open) this._attach();
  }

  disconnectedCallback() {
    this._detach();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._panel) return;
    if (name === 'open') {
      if (this.open) this._attach();
      else this._detach();
    }
    this._sync();
  }

  _attach() {
    document.addEventListener('pointerdown', this._onDocClick);
    document.addEventListener('keydown', this._onDocKey);
  }

  _detach() {
    document.removeEventListener('pointerdown', this._onDocClick);
    document.removeEventListener('keydown', this._onDocKey);
  }

  _focusTrigger() {
    const slotted = this.querySelector('[slot="trigger"]');
    if (slotted && typeof slotted.focus === 'function') slotted.focus();
    else this._fallbackBtn?.focus();
  }

  show() {
    if (this.open) return;
    this.setAttribute('open', '');
    this._sync();
    this._attach();
    this.dispatchEvent(new CustomEvent('sil-popover-open-change', {
      bubbles: true, composed: true, detail: { open: true }
    }));
  }

  close() {
    if (!this.open) return;
    this.removeAttribute('open');
    this._sync();
    this._detach();
    this.dispatchEvent(new CustomEvent('sil-popover-open-change', {
      bubbles: true, composed: true, detail: { open: false }
    }));
  }

  toggle() {
    if (this.open) this.close();
    else this.show();
  }

  _sync() {
    const isOpen = this.open;
    this._panel.hidden = !isOpen;
    this._panel.setAttribute('aria-label', this.getAttribute('aria-label') || this.label || 'Popover');
    if (this._fallbackBtn) {
      this._fallbackBtn.textContent = this.label;
      this._fallbackBtn.setAttribute('aria-expanded', String(isOpen));
    }
    const slotted = this.querySelector('[slot="trigger"]');
    if (slotted) slotted.setAttribute('aria-expanded', String(isOpen));
  }

  get open() { return this.hasAttribute('open'); }
  set open(val) { val ? this.show() : this.close(); }

  get placement() { return this.getAttribute('placement') === 'top' ? 'top' : 'bottom'; }
  set placement(val) {
    if (val === 'top') this.setAttribute('placement', 'top');
    else this.removeAttribute('placement');
  }

  get align() {
    const a = this.getAttribute('align');
    return a === 'end' || a === 'center' ? a : 'start';
  }
  set align(val) {
    if (val === 'end' || val === 'center') this.setAttribute('align', val);
    else this.removeAttribute('align');
  }

  get label() { return this.getAttribute('label') || 'Open'; }
  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }
}

export function definePopover(tagName = 'sil-popover') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilPopover);
  }
}

defineAttributeProperties(SilPopover, {
  "open": { "attribute": "open", "type": "boolean" },
  "placement": { "attribute": "placement", "type": "string" },
  "align": { "attribute": "align", "type": "string" },
  "label": { "attribute": "label", "type": "string" }
});
