/**
 * @file ui-empty.js
 * @description Standalone Silica UI empty state (<sil-empty>) Web Component.
 * Dashed asymmetric frame with layered geometric glyph, heading, description, and action slot.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';

const EMPTY_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .empty-box {
    padding: 32px 24px;
    border: 1px dashed var(--sil-line);
    border-radius: 18px 5px 18px 5px;
    text-align: center;
    background: var(--sil-surface);
    box-sizing: border-box;
  }

  .glyph {
    position: relative;
    width: 42px;
    height: 40px;
    margin: 0 auto 20px;
    border: 1px solid var(--sil-line);
    border-radius: 13px 3px 13px 3px;
  }

  .glyph::before {
    content: "";
    position: absolute;
    inset: 8px -7px -7px 8px;
    border: 1px solid var(--sil-line);
    border-radius: 13px 3px 13px 3px;
    z-index: 0;
  }

  .glyph-inner {
    position: relative;
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    color: var(--sil-muted);
    font-size: 19px;
    background: var(--sil-surface);
    border-radius: inherit;
    z-index: 1;
  }

  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    color: var(--sil-text);
  }

  p {
    font-size: 12px;
    color: var(--sil-muted);
    line-height: 1.7;
    margin: 9px auto 20px;
    max-width: 280px;
  }

  p:empty {
    display: none;
  }

  .actions {
    display: flex;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .actions:empty {
    display: none;
  }
`;

const emptySheet = createSheet(EMPTY_CSS);

let cachedTemplate = null;
function getTemplate() {
  if (cachedTemplate) return cachedTemplate;
  const tpl = document.createElement('template');
  tpl.innerHTML = `
    <div class="empty-box" part="container">
      <div class="glyph" part="glyph" aria-hidden="true">
        <span class="glyph-inner"><slot name="icon">${renderIconSvg('plus', { size: '18' })}</slot></span>
      </div>
      <h4 part="heading"><slot name="heading"></slot></h4>
      <p part="description"><slot name="description"></slot></p>
      <div class="actions" part="actions"><slot></slot></div>
    </div>
  `;
  cachedTemplate = tpl;
  return tpl;
}

export class SilEmpty extends HTMLElementBase {
  static get observedAttributes() {
    return ['heading', 'description'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, emptySheet, EMPTY_CSS);
    this.shadowRoot.appendChild(getTemplate().content.cloneNode(true));
    this._headingSlot = this.shadowRoot.querySelector('slot[name="heading"]');
    this._descSlot = this.shadowRoot.querySelector('slot[name="description"]');
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'heading');
    upgradeProperty(this, 'description');
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._headingSlot) return;
    if (!this.querySelector('[slot="heading"]')) {
      this._headingSlot.textContent = this.getAttribute('heading') || '';
    }
    if (!this.querySelector('[slot="description"]')) {
      this._descSlot.textContent = this.getAttribute('description') || '';
    }
  }

  get heading() {
    return this.getAttribute('heading') || '';
  }

  set heading(val) {
    if (val == null || val === '') this.removeAttribute('heading');
    else this.setAttribute('heading', String(val));
  }

  get description() {
    return this.getAttribute('description') || '';
  }

  set description(val) {
    if (val == null || val === '') this.removeAttribute('description');
    else this.setAttribute('description', String(val));
  }
}

export function defineEmpty(tagName = 'sil-empty') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilEmpty);
  }
}
