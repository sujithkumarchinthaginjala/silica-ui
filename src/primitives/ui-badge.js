import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-badge.js
 * @description Standalone Silica UI status badge (<sil-badge>) Web Component.
 * Matte container with a 3px vertical left seam indicator and asymmetric corners.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const VARIANTS = new Set(['neutral', 'success', 'warning', 'danger', 'info']);

const BADGE_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-flex;
    vertical-align: middle;
    --_badge-color: var(--sil-muted);
  }

  :host([variant="success"]) {
    --_badge-color: var(--success);
  }

  :host([variant="warning"]) {
    --_badge-color: var(--warning);
  }

  :host([variant="danger"]) {
    --_badge-color: var(--danger);
  }

  :host([variant="info"]) {
    --_badge-color: var(--sil-accent);
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid var(--sil-line);
    border-radius: 7px 2px 7px 2px;
    padding: 3px 8px;
    white-space: nowrap;
    font-family: var(--sil-font-family-sans);
    font-size: 10px;
    font-weight: 500;
    line-height: 1.4;
    color: var(--_badge-color);
    background: var(--sil-surface);
    box-sizing: border-box;
  }

  :host([size="sm"]) .badge {
    padding: 2px 6px;
    font-size: 9px;
  }

  :host([size="lg"]) .badge {
    padding: 4px 10px;
    font-size: 11px;
  }

  .badge::before {
    content: "";
    width: 3px;
    height: 9px;
    border-radius: 2px;
    background: currentColor;
    flex-shrink: 0;
  }

  :host([dot="false"]) .badge::before {
    display: none;
  }

  @media (forced-colors: active) {
    .badge {
      border-color: CanvasText;
    }
  }
`;

const badgeSheet = createSheet(BADGE_CSS);

let cachedTemplate = null;
function getTemplate() {
  if (cachedTemplate) return cachedTemplate;
  const tpl = document.createElement('template');
  tpl.innerHTML = `<span class="badge" part="badge"><slot></slot></span>`;
  cachedTemplate = tpl;
  return tpl;
}

export class SilBadge extends HTMLElementBase {
  static get observedAttributes() {
    return ['variant', 'size', 'dot'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, badgeSheet, BADGE_CSS);
    this.shadowRoot.appendChild(getTemplate().content.cloneNode(true));
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'variant');
    upgradeProperty(this, 'size');
    upgradeProperty(this, 'dot');
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    const raw = (this.getAttribute('variant') || 'neutral').toLowerCase();
    if (!VARIANTS.has(raw) && this.hasAttribute('variant')) {
      this.setAttribute('variant', 'neutral');
    }
  }

  get variant() {
    const v = (this.getAttribute('variant') || 'neutral').toLowerCase();
    return VARIANTS.has(v) ? v : 'neutral';
  }

  set variant(val) {
    const v = String(val || 'neutral').toLowerCase();
    this.setAttribute('variant', VARIANTS.has(v) ? v : 'neutral');
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(val) {
    if (val) this.setAttribute('size', String(val));
    else this.removeAttribute('size');
  }
}

export function defineBadge(tagName = 'sil-badge') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilBadge);
  }
}

defineAttributeProperties(SilBadge, {
  "dot": {
    "attribute": "dot",
    "type": "string"
  }
});
