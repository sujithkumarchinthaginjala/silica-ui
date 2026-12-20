import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-kbd.js
 * @description Minimal Silica UI Keyboard Shortcut (<sil-kbd>) Web Component.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const KBD_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    vertical-align: middle;
    font-family: var(--sil-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  }

  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    border: 1px solid var(--sil-line);
    border-bottom-width: 2px;
    border-radius: 6px 2px 6px 2px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 550 10.5px/1 var(--sil-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    letter-spacing: 0.02em;
    box-sizing: border-box;
    white-space: nowrap;
    user-select: none;
  }

  :host([size="sm"]) kbd {
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    font-size: 9.5px;
    border-radius: 5px 2px 5px 2px;
  }

  .plus {
    font-size: 10px;
    color: var(--sil-muted);
    user-select: none;
  }
`;

const kbdSheet = createSheet(KBD_CSS);

export class SilKbd extends HTMLElementBase {
  static get observedAttributes() {
    return ['keys', 'size'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._wrap = document.createElement('span');
    this._wrap.style.display = 'inline-flex';
    this._wrap.style.alignItems = 'center';
    this._wrap.style.gap = '3px';
    this.shadowRoot.appendChild(this._wrap);
    applyStyles(this.shadowRoot, kbdSheet, KBD_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['keys', 'size']) upgradeProperty(this, p);
    this._render();
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._wrap) return;
    this._render();
  }

  _render() {
    this._wrap.replaceChildren();
    const rawKeys = (this.getAttribute('keys') || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (rawKeys.length) {
      rawKeys.forEach((k, idx) => {
        if (idx > 0) {
          const plus = document.createElement('span');
          plus.className = 'plus';
          plus.setAttribute('aria-hidden', 'true');
          plus.textContent = '+';
          this._wrap.appendChild(plus);
        }
        const kbd = document.createElement('kbd');
        kbd.setAttribute('part', 'key');
        kbd.textContent = k;
        this._wrap.appendChild(kbd);
      });
    } else {
      const kbd = document.createElement('kbd');
      kbd.setAttribute('part', 'key');
      const slot = document.createElement('slot');
      kbd.appendChild(slot);
      this._wrap.appendChild(kbd);
    }
  }

  get keys() { return this.getAttribute('keys') || ''; }
  set keys(val) {
    if (val == null || val === '') this.removeAttribute('keys');
    else this.setAttribute('keys', Array.isArray(val) ? val.join(',') : String(val));
  }

  get size() { return this.getAttribute('size') === 'sm' ? 'sm' : 'md'; }
  set size(val) {
    if (val === 'sm') this.setAttribute('size', 'sm');
    else this.removeAttribute('size');
  }
}

export function defineKbd(tagName = 'sil-kbd') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilKbd);
  }
}

defineAttributeProperties(SilKbd, {
  "keys": { "attribute": "keys", "type": "string" },
  "size": { "attribute": "size", "type": "string" }
});
