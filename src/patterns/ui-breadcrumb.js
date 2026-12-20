import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-breadcrumb.js
 * @description Standalone Silica UI Breadcrumb (<sil-breadcrumb>, <sil-breadcrumb-item>) Web Components.
 * Renders a matte asymmetric pill trail with slash separators, optional leading icon,
 * and a high-contrast active chip for the current page.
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
import { sanitizeUrl } from '../utils/url-policy.js';

const BREADCRUMB_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    max-width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  nav {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    padding: 2px 2px 2px 10px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-canvas);
    box-sizing: border-box;
  }

  nav ol {
    display: flex;
    list-style: none;
    align-items: center;
    gap: 7px;
    flex-wrap: wrap;
    margin: 0;
    padding: 0;
    font-size: 11.5px;
    line-height: 1.2;
  }

  li {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }

  .crumb-sep {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 11px;
    height: 11px;
    color: var(--sil-muted);
    opacity: 0.55;
    flex-shrink: 0;
    user-select: none;
  }

  .crumb-sep svg {
    width: 11px;
    height: 11px;
    display: block;
  }

  .crumb-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 11px;
    height: 11px;
    flex-shrink: 0;
    opacity: 0.85;
  }

  .crumb-icon svg {
    width: 11px;
    height: 11px;
    display: block;
  }

  a.crumb-link,
  button.crumb-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 0;
    background: transparent;
    color: var(--sil-muted);
    font: inherit;
    font-weight: 500;
    padding: 4px 2px;
    cursor: pointer;
    border-radius: 6px 2px 6px 2px;
    text-decoration: none;
    transition: color 150ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  a.crumb-link:hover,
  button.crumb-link:hover {
    color: var(--sil-text);
  }

  a.crumb-link:focus-visible,
  button.crumb-link:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .crumb-current {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 7px 2px 7px 2px;
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
    border: 1px solid color-mix(in srgb, var(--sil-accent) 25%, transparent);
    font-weight: 600;
    white-space: nowrap;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .slot-host { display: none; }

  @media (prefers-reduced-motion: reduce) {
    a.crumb-link,
    button.crumb-link,
    .crumb-current {
      transition: none;
    }
  }
`;

const sheet = createSheet(BREADCRUMB_CSS);

export class SilBreadcrumbItem extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'href', 'current', 'icon'];
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['value', 'href', 'current', 'icon']) upgradeProperty(this, p);
  }
}

export class SilBreadcrumb extends HTMLElementBase {
  static get observedAttributes() {
    return ['aria-label', 'items', 'icon'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._itemsProp = null;
    this.shadowRoot.innerHTML = `
      <nav part="nav" aria-label="Breadcrumb">
        <ol part="list"></ol>
      </nav>
      <div class="slot-host"><slot></slot></div>
    `;
    applyStyles(this.shadowRoot, sheet, BREADCRUMB_CSS);
    this._navEl = this.shadowRoot.querySelector('nav');
    this._listEl = this.shadowRoot.querySelector('ol');
    this._slotEl = this.shadowRoot.querySelector('.slot-host slot');
    this._slotEl.addEventListener('slotchange', () => this._render());
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'items');
    upgradeProperty(this, 'icon');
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

  _buildIconNode(name) {
    if (!name) return null;
    const svg = renderIconSvg(name, { size: 11 });
    if (!svg) return null;
    const wrap = document.createElement('span');
    wrap.className = 'crumb-icon';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = svg;
    return wrap;
  }

  _render() {
    if (!this._listEl) return;
    this._navEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Breadcrumb');
    const defaultIcon = this.hasAttribute('icon') ? this.getAttribute('icon') : 'grid';
    const items = Array.isArray(this._itemsProp)
      ? this._itemsProp.map((x) => (typeof x === 'string'
          ? { value: x, label: x, href: '', icon: '', current: false }
          : { value: x.value ?? x.label, label: x.label ?? x.value, href: x.href || '', icon: x.icon || '', current: Boolean(x.current) }))
      : [...this.querySelectorAll('sil-breadcrumb-item')].map((el) => ({
          value: el.getAttribute('value') || el.textContent.trim(),
          label: el.textContent.trim(),
          href: el.getAttribute('href') || '',
          icon: el.getAttribute('icon') || '',
          current: el.hasAttribute('current')
        }));

    this._listEl.replaceChildren();
    items.forEach((item, idx) => {
      const li = document.createElement('li');
      if (idx > 0) {
        const sep = document.createElement('span');
        sep.className = 'crumb-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.innerHTML = renderIconSvg('chevron-right', { size: 11, strokeWidth: 1.8 });
        li.appendChild(sep);
      }
      const isLast = item.current || idx === items.length - 1;
      const iconName = item.icon || (idx === 0 && defaultIcon && defaultIcon !== 'none' ? defaultIcon : '');
      const iconEl = this._buildIconNode(iconName);

      if (isLast) {
        const span = document.createElement('span');
        span.className = 'crumb-current';
        span.setAttribute('part', 'current');
        span.setAttribute('aria-current', 'page');
        if (iconEl) span.appendChild(iconEl);
        const text = document.createElement('span');
        text.textContent = item.label;
        span.appendChild(text);
        li.appendChild(span);
      } else {
        const safeHref = item.href ? sanitizeUrl(item.href, { allowRelative: true, allowMailtoTel: false }) : '';
        const el = safeHref ? document.createElement('a') : document.createElement('button');
        el.className = 'crumb-link';
        el.setAttribute('part', 'link');
        if (safeHref) {
          el.setAttribute('href', safeHref);
        } else {
          el.type = 'button';
        }
        if (iconEl) el.appendChild(iconEl);
        const text = document.createElement('span');
        text.textContent = item.label;
        el.appendChild(text);
        el.addEventListener('click', () => {
          this.dispatchEvent(new CustomEvent('sil-breadcrumb-change', {
            bubbles: true,
            composed: true,
            detail: { value: item.value, label: item.label, index: idx }
          }));
        });
        li.appendChild(el);
      }
      this._listEl.appendChild(li);
    });
  }

  get items() { return this._itemsProp; }
  set items(val) { this._itemsProp = Array.isArray(val) ? val : null; this._render(); }

  get icon() { return this.getAttribute('icon') ?? 'grid'; }
  set icon(val) {
    if (val === null || val === undefined) this.removeAttribute('icon');
    else this.setAttribute('icon', String(val));
  }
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
  "icon": {
    "attribute": "icon",
    "type": "string"
  },
  "current": {
    "attribute": "current",
    "type": "boolean"
  }
});
