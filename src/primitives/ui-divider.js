import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-divider.js
 * @description Minimal Silica UI Divider / Separator (<sil-divider>) Web Component.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const DIVIDER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-muted);
  }

  :host([orientation="vertical"]) {
    display: inline-block;
    width: auto;
    height: 100%;
    min-height: 18px;
    vertical-align: middle;
  }

  .sep {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }

  .line {
    flex: 1;
    height: 0;
    border: 0;
    border-top: 1px solid var(--sil-line);
    margin: 0;
  }

  :host([dashed]) .line {
    border-top-style: dashed;
  }

  .label {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.03em;
    color: var(--sil-muted);
    white-space: nowrap;
  }

  .label[hidden] {
    display: none;
  }

  :host([orientation="vertical"]) .sep {
    height: 100%;
    width: 1px;
    flex-direction: column;
    gap: 0;
  }

  :host([orientation="vertical"]) .line {
    width: 0;
    height: 100%;
    border-top: 0;
    border-left: 1px solid var(--sil-line);
  }

  :host([orientation="vertical"][dashed]) .line {
    border-left-style: dashed;
  }
`;

const dividerSheet = createSheet(DIVIDER_CSS);

export class SilDivider extends HTMLElementBase {
  static get observedAttributes() {
    return ['orientation', 'label', 'dashed'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <div class="sep" part="root" role="separator" aria-orientation="horizontal">
        <span class="line" part="line" aria-hidden="true"></span>
        <span class="label" part="label" hidden></span>
        <span class="line line-end" part="line" aria-hidden="true" hidden></span>
      </div>
    `;
    applyStyles(this.shadowRoot, dividerSheet, DIVIDER_CSS);
    this._root = this.shadowRoot.querySelector('.sep');
    this._labelEl = this.shadowRoot.querySelector('.label');
    this._lineEnd = this.shadowRoot.querySelector('.line-end');
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['orientation', 'label', 'dashed']) upgradeProperty(this, p);
    this._sync();
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._root) return;
    this._sync();
  }

  _sync() {
    const isVert = this.orientation === 'vertical';
    this._root.setAttribute('aria-orientation', isVert ? 'vertical' : 'horizontal');
    const lbl = !isVert ? this.label : '';
    this._labelEl.textContent = lbl;
    this._labelEl.hidden = !lbl;
    this._lineEnd.hidden = !lbl;
  }

  get orientation() { return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'; }
  set orientation(val) {
    if (val === 'vertical') this.setAttribute('orientation', 'vertical');
    else this.removeAttribute('orientation');
  }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get dashed() { return this.hasAttribute('dashed'); }
  set dashed(val) { val ? this.setAttribute('dashed', '') : this.removeAttribute('dashed'); }
}

export function defineDivider(tagName = 'sil-divider') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilDivider);
  }
}

defineAttributeProperties(SilDivider, {
  "orientation": { "attribute": "orientation", "type": "string" },
  "label": { "attribute": "label", "type": "string" },
  "dashed": { "attribute": "dashed", "type": "boolean" }
});
