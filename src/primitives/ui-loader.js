/**
 * @file ui-loader.js
 * @description Standalone Silica UI trace loader (<sil-loader>) Web Component.
 * A single asymmetric contour stroke follows the Silica silhouette.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const PATH_D = 'M14 2 H34 Q38 2 38 6 V26 Q38 38 26 38 H6 Q2 38 2 34 V14 Q2 2 14 2 Z';

const LOADER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-flex;
    align-items: center;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  :host([variant="card"]) {
    display: block;
  }

  .wrap {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 11px;
  }

  :host([variant="card"]) .wrap {
    display: flex;
    border: 1px solid var(--sil-line);
    background: var(--sil-surface);
    border-radius: 16px 5px 16px 5px;
    padding: 24px;
    gap: 20px;
  }

  .trace-loader {
    position: relative;
    width: 38px;
    height: 38px;
    color: var(--sil-accent);
    flex-shrink: 0;
    display: inline-block;
  }

  :host([size="sm"]) .trace-loader {
    width: 20px;
    height: 20px;
  }

  :host([size="lg"]) .trace-loader {
    width: 48px;
    height: 48px;
  }

  svg {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
    overflow: visible;
    display: block;
  }

  .track {
    stroke: var(--sil-line);
    stroke-width: 1;
  }

  .trace {
    stroke-dasharray: 20 112;
    animation: trace-loop 1.5s linear infinite;
  }

  .copy {
    display: grid;
    gap: 4px;
  }

  .copy:empty {
    display: none;
  }

  .label {
    font-size: 12px;
    font-weight: 500;
    color: var(--sil-text);
  }

  :host([variant="card"]) .label {
    font-size: 14px;
  }

  .description {
    font-size: 11px;
    color: var(--sil-muted);
  }

  @keyframes trace-loop {
    to {
      stroke-dashoffset: -132;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trace {
      animation: none;
      stroke-dasharray: 44 88;
      stroke-dashoffset: -12;
    }
  }

  @media (forced-colors: active) {
    .trace {
      stroke: Highlight;
    }
    .track {
      stroke: GrayText;
    }
  }
`;

const loaderSheet = createSheet(LOADER_CSS);

let cachedTemplate = null;
function getTemplate() {
  if (cachedTemplate) return cachedTemplate;
  const tpl = document.createElement('template');
  tpl.innerHTML = `
    <div class="wrap" part="wrapper" role="status" aria-live="polite">
      <span class="trace-loader" part="spinner" aria-hidden="true">
        <svg viewBox="0 0 40 40">
          <path class="track" d="${PATH_D}"/>
          <path class="trace" d="${PATH_D}"/>
        </svg>
      </span>
      <span class="copy" part="copy">
        <span class="label" part="label" hidden></span>
        <span class="description" part="description" hidden></span>
      </span>
    </div>
  `;
  cachedTemplate = tpl;
  return tpl;
}

export class SilLoader extends HTMLElementBase {
  static get observedAttributes() {
    return ['size', 'variant', 'label', 'description'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, loaderSheet, LOADER_CSS);
    this.shadowRoot.appendChild(getTemplate().content.cloneNode(true));
    this._wrapEl = this.shadowRoot.querySelector('.wrap');
    this._labelEl = this.shadowRoot.querySelector('.label');
    this._descEl = this.shadowRoot.querySelector('.description');
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'size');
    upgradeProperty(this, 'variant');
    upgradeProperty(this, 'label');
    upgradeProperty(this, 'description');
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._wrapEl) return;
    const label = this.getAttribute('label') || '';
    const desc = this.getAttribute('description') || '';
    this._labelEl.textContent = label;
    this._labelEl.hidden = !label;
    this._descEl.textContent = desc;
    this._descEl.hidden = !desc;
    if (!label && !desc) {
      this._wrapEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Loading');
    } else {
      this._wrapEl.removeAttribute('aria-label');
    }
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(val) {
    this.setAttribute('size', String(val || 'md'));
  }

  get variant() {
    return this.getAttribute('variant') || 'inline';
  }

  set variant(val) {
    this.setAttribute('variant', String(val || 'inline'));
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get description() {
    return this.getAttribute('description') || '';
  }

  set description(val) {
    if (val == null || val === '') this.removeAttribute('description');
    else this.setAttribute('description', String(val));
  }
}

export function defineLoader(tagName = 'sil-loader') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilLoader);
  }
}
