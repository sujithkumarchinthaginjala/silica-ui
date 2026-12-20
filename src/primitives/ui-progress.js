import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-progress.js
 * @description Standalone Silica UI determinate progress bar (<sil-progress>) Web Component.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const PROGRESS_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .heading {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    font-size: 11px;
    margin-bottom: 10px;
  }

  .heading[hidden] {
    display: none;
  }

  .value-label {
    font-family: var(--sil-font-family-mono);
    font-size: 11px;
    color: var(--sil-muted);
    font-variant-numeric: tabular-nums;
  }

  .track {
    height: 4px;
    border-radius: 3px;
    background: var(--sil-line);
    overflow: hidden;
    position: relative;
  }

  :host([size="lg"]) .track {
    height: 6px;
  }

  .fill {
    width: 0%;
    height: 100%;
    background: var(--sil-accent);
    transition: width 180ms linear;
    position: relative;
  }

  .fill::after {
    content: "";
    position: absolute;
    right: 0;
    top: 0;
    height: 100%;
    width: 2px;
    background: var(--sil-surface);
  }

  :host([indeterminate]) .fill {
    width: 36% !important;
    animation: progress-slide 1.3s ease-in-out infinite;
  }

  @keyframes progress-slide {
    0% { transform: translateX(-110%); }
    100% { transform: translateX(300%); }
  }

  @media (prefers-reduced-motion: reduce) {
    .fill {
      transition: none;
    }
    :host([indeterminate]) .fill {
      animation: none;
      transform: translateX(65%);
    }
  }

  @media (forced-colors: active) {
    .track {
      border: 1px solid CanvasText;
    }
    .fill {
      background: Highlight;
    }
  }

  /* Study 10: Asymmetric Contour Ring Progress (variant="contour") */
  .contour-wrap {
    width: 108px;
    height: 108px;
    position: relative;
    margin: 12px 0;
  }

  .contour-wrap[hidden],
  .bar-wrap[hidden] {
    display: none;
  }

  .contour-wrap svg {
    width: 100%;
    height: 100%;
    fill: none;
    stroke-width: 1.2;
    overflow: visible;
    display: block;
  }

  .contour-track {
    stroke: var(--sil-line);
  }

  .contour-fill {
    fill: none;
    stroke: var(--sil-accent);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-dasharray: 100;
    stroke-dashoffset: 100;
    transition: stroke-dashoffset 160ms linear;
  }

  .contour-value {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 22px;
    font-weight: 500;
    letter-spacing: -1px;
    font-variant-numeric: tabular-nums;
    color: var(--sil-text);
  }

  @media (prefers-reduced-motion: reduce) {
    .contour-fill {
      transition: none;
    }
  }
`;

const SILICA_PATH = 'M14 2 H34 Q38 2 38 6 V26 Q38 38 26 38 H6 Q2 38 2 34 V14 Q2 2 14 2 Z';

const progressSheet = createSheet(PROGRESS_CSS);

let cachedTemplate = null;
function getTemplate() {
  if (cachedTemplate) return cachedTemplate;
  const tpl = document.createElement('template');
  tpl.innerHTML = `
    <div class="progress-root" part="root">
      <div class="heading" part="heading" hidden>
        <span class="label" part="label"><slot></slot></span>
        <span class="value-label" part="value">0%</span>
      </div>
      <div class="bar-wrap">
        <div class="track" part="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div class="fill" part="fill"></div>
        </div>
      </div>
      <div class="contour-wrap" part="contour" hidden role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path class="contour-track" d="${SILICA_PATH}"/>
          <path class="contour-fill" pathLength="100" d="${SILICA_PATH}"/>
        </svg>
        <span class="contour-value" part="contour-value">0%</span>
      </div>
    </div>
  `;
  cachedTemplate = tpl;
  return tpl;
}

export class SilProgress extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'max', 'label', 'show-value', 'indeterminate', 'size', 'variant'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, progressSheet, PROGRESS_CSS);
    this.shadowRoot.appendChild(getTemplate().content.cloneNode(true));
    this._headingEl = this.shadowRoot.querySelector('.heading');
    this._labelSlot = this.shadowRoot.querySelector('.label slot');
    this._valueEl = this.shadowRoot.querySelector('.value-label');
    this._barWrap = this.shadowRoot.querySelector('.bar-wrap');
    this._trackEl = this.shadowRoot.querySelector('.track');
    this._fillEl = this.shadowRoot.querySelector('.fill');
    this._contourWrap = this.shadowRoot.querySelector('.contour-wrap');
    this._contourFill = this.shadowRoot.querySelector('.contour-fill');
    this._contourValue = this.shadowRoot.querySelector('.contour-value');
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'value');
    upgradeProperty(this, 'max');
    upgradeProperty(this, 'label');
    upgradeProperty(this, 'size');
    upgradeProperty(this, 'showValue');
    upgradeProperty(this, 'indeterminate');
    upgradeProperty(this, 'variant');
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._trackEl) return;
    const isContour = this.variant === 'contour';
    const max = Math.max(1, Number(this.getAttribute('max')) || 100);
    const indet = this.hasAttribute('indeterminate');
    const rawVal = Number(this.getAttribute('value'));
    const val = Number.isFinite(rawVal) ? Math.min(max, Math.max(0, rawVal)) : 0;
    const pct = Math.round((val / max) * 100);

    const label = this.getAttribute('label') || '';
    if (this.childNodes.length === 0) {
      this._labelSlot.textContent = label;
    }

    const showValue = this.hasAttribute('show-value') ? this.getAttribute('show-value') !== 'false' : Boolean(label);
    this._headingEl.hidden = (!label && !showValue && this.childNodes.length === 0) || (isContour && !label);
    this._valueEl.hidden = isContour || indet || !showValue;
    this._valueEl.textContent = `${pct}%`;

    this._barWrap.hidden = isContour;
    this._contourWrap.hidden = !isContour;

    const activeBar = isContour ? this._contourWrap : this._trackEl;
    activeBar.setAttribute('aria-valuemax', String(max));
    if (label) activeBar.setAttribute('aria-label', label);
    else activeBar.removeAttribute('aria-label');

    if (indet) {
      activeBar.removeAttribute('aria-valuenow');
      activeBar.removeAttribute('aria-valuetext');
    } else {
      activeBar.setAttribute('aria-valuenow', String(val));
      activeBar.setAttribute('aria-valuetext', `${pct}%`);
      if (isContour) {
        this._contourFill.style.strokeDashoffset = String(100 - pct);
        this._contourValue.textContent = `${pct}%`;
      } else {
        this._fillEl.style.width = `${(val / max) * 100}%`;
      }
    }
  }

  get variant() { return this.getAttribute('variant') === 'contour' ? 'contour' : 'bar'; }
  set variant(val) { this.setAttribute('variant', val === 'contour' ? 'contour' : 'bar'); }

  get value() {
    const v = Number(this.getAttribute('value'));
    return Number.isFinite(v) ? v : 0;
  }

  set value(val) {
    this.setAttribute('value', String(val ?? 0));
  }

  get max() {
    return Math.max(1, Number(this.getAttribute('max')) || 100);
  }

  set max(val) {
    this.setAttribute('max', String(Math.max(1, Number(val) || 100)));
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get showValue() {
    return this.getAttribute('show-value') !== 'false';
  }

  set showValue(val) {
    this.setAttribute('show-value', val ? 'true' : 'false');
  }

  get indeterminate() {
    return this.hasAttribute('indeterminate');
  }

  set indeterminate(val) {
    if (val) this.setAttribute('indeterminate', '');
    else this.removeAttribute('indeterminate');
  }
}

export function defineProgress(tagName = 'sil-progress') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilProgress);
  }
}

defineAttributeProperties(SilProgress, {
  "size": {
    "attribute": "size",
    "type": "string"
  }
});
