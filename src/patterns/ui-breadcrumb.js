import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-breadcrumb.js
 * @description Standalone Silica UI Breadcrumb (<sil-breadcrumb>, <sil-breadcrumb-item>) Web Components (Study 10).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const BREADCRUMB_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  nav ol {
    display: flex;
    list-style: none;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    margin: 0;
    padding: 0;
    font-size: 12px;
  }

  li {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  li + li::before {
    content: "/";
    color: var(--sil-line);
  }

  button.crumb-link {
    border: 0;
    background: transparent;
    color: var(--sil-muted);
    font: inherit;
    padding: 4px 2px;
    cursor: pointer;
    border-radius: 4px;
  }

  button.crumb-link:hover { color: var(--sil-accent); }
  button.crumb-link:focus-visible { outline: 2px solid var(--sil-focus); outline-offset: 2px; }

  .crumb-current {
    color: var(--sil-text);
    font-weight: 550;
  }

  .slot-host { display: none; }
`;

const sheet = createSheet(BREADCRUMB_CSS);

export class SilBreadcrumbItem extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'href', 'current'];
  }
}

export class SilBreadcrumb extends HTMLElementBase {
  static get observedAttributes() {
    return ['aria-label', 'items'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, BREADCRUMB_CSS);
    this._itemsProp = null;
    this.shadowRoot.innerHTML = `
      <nav part="nav" aria-label="Breadcrumb">
        <ol part="list"></ol>
      </nav>
      <div class="slot-host"><slot></slot></div>
    `;
    this._navEl = this.shadowRoot.querySelector('nav');
    this._listEl = this.shadowRoot.querySelector('ol');
    this._slotEl = this.shadowRoot.querySelector('.slot-host slot');
    this._slotEl.addEventListener('slotchange', () => this._render());
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'items');
    this._render();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._navEl) return;
    if (name === 'items') {
      try {
        const parsed = JSON.parse(this.getAttribute('items') || 'null');
        if (Array.isArray(parsed)) this._itemsProp = parsed;
      } catch { /* ignore */ }
    }
    this._render();
  }

  _render() {
    if (!this._listEl) return;
    this._navEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Breadcrumb');
    const items = Array.isArray(this._itemsProp)
      ? this._itemsProp.map((x) => (typeof x === 'string' ? { value: x, label: x } : { value: x.value ?? x.label, label: x.label ?? x.value, current: x.current }))
      : [...this.querySelectorAll('sil-breadcrumb-item')].map((el) => ({
          value: el.getAttribute('value') || el.textContent.trim(),
          label: el.textContent.trim(),
          current: el.hasAttribute('current')
        }));

    this._listEl.replaceChildren();
    items.forEach((item, idx) => {
      const li = document.createElement('li');
      const isLast = item.current || idx === items.length - 1;
      if (isLast) {
        const span = document.createElement('span');
        span.className = 'crumb-current';
        span.setAttribute('aria-current', 'page');
        span.textContent = item.label;
        li.appendChild(span);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'crumb-link';
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          this.dispatchEvent(new CustomEvent('sil-breadcrumb-change', {
            bubbles: true,
            composed: true,
            detail: { value: item.value, label: item.label, index: idx }
          }));
        });
        li.appendChild(btn);
      }
      this._listEl.appendChild(li);
    });
  }

  get items() { return this._itemsProp; }
  set items(val) { this._itemsProp = Array.isArray(val) ? val : null; this._render(); }
}

export function defineBreadcrumbItem(tagName = 'sil-breadcrumb-item') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilBreadcrumbItem);
  }
}

export function defineBreadcrumb(tagName = 'sil-breadcrumb') {
  defineBreadcrumbItem();
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilBreadcrumb);
  }
}

defineAttributeProperties(SilBreadcrumbItem, {
  "value": {
    "attribute": "value",
    "type": "string"
  },
  "href": {
    "attribute": "href",
    "type": "string"
  },
  "current": {
    "attribute": "current",
    "type": "boolean"
  }
});
