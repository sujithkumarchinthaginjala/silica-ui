import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-copy-button.js
 * @description Minimal Silica UI Copy Button (<sil-copy-button>) Web Component.
 * One-click clipboard copy with transient check confirmation state.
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

const COPY_BTN_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    font-family: var(--sil-font-family-sans);
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 34px;
    padding: 0 11px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 500 12px/1 var(--sil-font-family-sans);
    cursor: pointer;
    box-sizing: border-box;
    white-space: nowrap;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  button:hover:not(:disabled) {
    background: var(--sil-canvas);
    border-color: var(--sil-muted);
  }

  button[data-copied="true"] {
    background: var(--sil-accent-soft);
    border-color: var(--sil-accent);
    color: var(--sil-accent);
  }

  button:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  button.icon-only {
    width: 34px;
    padding: 0;
  }

  :host([size="sm"]) button {
    min-height: 28px;
    padding: 0 9px;
    border-radius: 8px 2px 8px 2px;
    font-size: 11px;
  }

  :host([size="sm"]) button.icon-only {
    width: 28px;
    padding: 0;
  }

  .ic {
    display: inline-flex;
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  }

  .ic svg {
    width: 13px;
    height: 13px;
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    button { transition: none; }
  }
`;

const copyBtnSheet = createSheet(COPY_BTN_CSS);

export class SilCopyButton extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'label', 'copied-label', 'size', 'icon-only', 'timeout', 'disabled'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._copied = false;
    this._timer = null;
    this.shadowRoot.innerHTML = `<button type="button" part="button"></button>`;
    applyStyles(this.shadowRoot, copyBtnSheet, COPY_BTN_CSS);
    this._btn = this.shadowRoot.querySelector('button');
    this._btn.addEventListener('click', () => this.copy());
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['value', 'label', 'copiedLabel', 'size', 'iconOnly', 'timeout', 'disabled']) {
      upgradeProperty(this, p);
    }
    this._render();
  }

  disconnectedCallback() {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._btn) return;
    this._render();
  }

  async copy() {
    if (this.disabled) return false;
    const text = this.value;
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      }
    } catch {
      ok = false;
    }
    if (ok) {
      this._copied = true;
      this._render();
      if (this._timer) clearTimeout(this._timer);
      this._timer = setTimeout(() => {
        this._copied = false;
        this._render();
      }, this.timeout);
    }
    this.dispatchEvent(new CustomEvent('sil-copy', {
      bubbles: true,
      composed: true,
      detail: { value: text, ok }
    }));
    return ok;
  }

  _render() {
    const iconOnly = this.iconOnly;
    const lbl = this._copied ? this.copiedLabel : this.label;
    this._btn.className = iconOnly ? 'icon-only' : '';
    this._btn.disabled = this.disabled;
    this._btn.setAttribute('data-copied', String(this._copied));
    this._btn.setAttribute('aria-label', lbl);
    this._btn.replaceChildren();
    const ic = document.createElement('span');
    ic.className = 'ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.innerHTML = renderIconSvg(this._copied ? 'check' : 'copy', { size: 13 });
    this._btn.appendChild(ic);
    if (!iconOnly) {
      const span = document.createElement('span');
      span.textContent = lbl;
      this._btn.appendChild(span);
    }
  }

  get value() { return this.getAttribute('value') || ''; }
  set value(val) {
    if (val == null) this.removeAttribute('value');
    else this.setAttribute('value', String(val));
  }

  get label() { return this.getAttribute('label') || 'Copy'; }
  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get copiedLabel() { return this.getAttribute('copied-label') || 'Copied'; }
  set copiedLabel(val) {
    if (val == null || val === '') this.removeAttribute('copied-label');
    else this.setAttribute('copied-label', String(val));
  }

  get size() { return this.getAttribute('size') === 'sm' ? 'sm' : 'md'; }
  set size(val) {
    if (val === 'sm') this.setAttribute('size', 'sm');
    else this.removeAttribute('size');
  }

  get iconOnly() { return this.hasAttribute('icon-only'); }
  set iconOnly(val) { val ? this.setAttribute('icon-only', '') : this.removeAttribute('icon-only'); }

  get timeout() {
    const n = Number(this.getAttribute('timeout'));
    return Number.isFinite(n) && n >= 200 ? n : 1600;
  }
  set timeout(val) {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 200) this.setAttribute('timeout', String(Math.floor(n)));
    else this.removeAttribute('timeout');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineCopyButton(tagName = 'sil-copy-button') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilCopyButton);
  }
}

defineAttributeProperties(SilCopyButton, {
  "value": { "attribute": "value", "type": "string" },
  "label": { "attribute": "label", "type": "string" },
  "copiedLabel": { "attribute": "copied-label", "type": "string" },
  "size": { "attribute": "size", "type": "string" },
  "iconOnly": { "attribute": "icon-only", "type": "boolean" },
  "timeout": { "attribute": "timeout", "type": "number" },
  "disabled": { "attribute": "disabled", "type": "boolean" }
});
