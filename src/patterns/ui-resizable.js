import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-resizable.js
 * @description Standalone Silica UI Resizable Split Panels (<sil-resizable>) Web Component (Study 10).
 * Dual-pane split container with accessible separator handle supporting pointer drag & arrow keys.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const RESIZABLE_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .split-demo {
    display: flex;
    height: var(--split-height, 220px);
    overflow: hidden;
    border: 1px solid var(--sil-line);
    border-radius: 16px 5px 16px 16px;
    background: var(--sil-surface);
    --split: 40%;
    box-sizing: border-box;
  }

  .split-left {
    width: var(--split);
    flex-shrink: 0;
    background: var(--sil-canvas);
  }

  .split-pane {
    padding: 18px;
    min-width: 0;
    overflow: auto;
    box-sizing: border-box;
  }

  .split-right {
    flex: 1;
  }

  .split-handle {
    position: relative;
    flex: 0 0 18px;
    cursor: col-resize;
    touch-action: none;
    outline-offset: -3px;
    background: var(--sil-surface);
  }

  .split-handle:focus-visible {
    outline: 2px solid var(--sil-focus);
  }

  .split-handle::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 8px;
    width: 1px;
    background: var(--sil-line);
  }

  .split-handle::after {
    content: "";
    position: absolute;
    width: 5px;
    height: 24px;
    border-radius: 3px;
    background: var(--sil-muted);
    left: 6px;
    top: calc(50% - 12px);
  }

  .split-handle:hover::after,
  .split-handle:focus-visible::after {
    background: var(--sil-accent);
  }

  @media (max-width: 500px) {
    .split-demo { height: var(--split-height, 240px); }
    .split-pane { padding: 12px; }
  }
`;

const sheet = createSheet(RESIZABLE_CSS);

export class SilResizable extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'min', 'max', 'label'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, RESIZABLE_CSS);
    this.shadowRoot.innerHTML = `
      <div class="split-demo" part="container">
        <div class="split-pane split-left" id="split-left" part="start"><slot name="start"></slot></div>
        <div class="split-handle" part="handle" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="split-left"></div>
        <div class="split-pane split-right" part="end"><slot name="end"></slot></div>
      </div>
    `;

    this._wrapEl = this.shadowRoot.querySelector('.split-demo');
    this._handleEl = this.shadowRoot.querySelector('.split-handle');

    this._handleEl.addEventListener('keydown', (e) => {
      const cur = this.value;
      const min = this.min;
      const max = this.max;
      let next = cur;
      if (e.key === 'ArrowLeft') next = cur - 5;
      else if (e.key === 'ArrowRight') next = cur + 5;
      else if (e.key === 'Home') next = min;
      else if (e.key === 'End') next = max;
      else return;
      e.preventDefault();
      this.value = next;
    });

    this._handleEl.addEventListener('pointerdown', (e) => {
      this._handleEl.setPointerCapture?.(e.pointerId);
      this._handleEl.focus();
      e.preventDefault();
    });

    this._handleEl.addEventListener('pointermove', (e) => {
      if (!this._handleEl.hasPointerCapture?.(e.pointerId)) return;
      const r = this._wrapEl.getBoundingClientRect();
      if (!r.width) return;
      this.value = ((e.clientX - r.left - 9) / r.width) * 100;
    });

    this._handleEl.addEventListener('pointerup', (e) => {
      if (this._handleEl.hasPointerCapture?.(e.pointerId)) {
        this._handleEl.releasePointerCapture(e.pointerId);
      }
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['value', 'min', 'max', 'label']) upgradeProperty(this, p);
    this._sync();
  }

  attributeChangedCallback() { this._sync(); }

  _sync() {
    if (!this._wrapEl) return;
    const min = this.min;
    const max = this.max;
    const val = Math.max(min, Math.min(max, Math.round(Number(this.getAttribute('value') ?? 40))));
    this._wrapEl.style.setProperty('--split', `${val}%`);
    this._handleEl.setAttribute('aria-label', this.getAttribute('label') || 'Resize panels');
    this._handleEl.setAttribute('aria-valuemin', String(min));
    this._handleEl.setAttribute('aria-valuemax', String(max));
    this._handleEl.setAttribute('aria-valuenow', String(val));
    this._handleEl.setAttribute('aria-valuetext', `${val}% primary pane width`);
  }

  get min() { return Number(this.getAttribute('min') ?? 25); }
  set min(val) { this.setAttribute('min', String(val)); }
  get max() { return Number(this.getAttribute('max') ?? 65); }
  set max(val) { this.setAttribute('max', String(val)); }
  get value() { return Math.max(this.min, Math.min(this.max, Math.round(Number(this.getAttribute('value') ?? 40)))); }
  set value(val) {
    const clamped = Math.max(this.min, Math.min(this.max, Math.round(Number(val) || 40)));
    this.setAttribute('value', String(clamped));
    this.dispatchEvent(new CustomEvent('sil-resizable-change', {
      bubbles: true,
      composed: true,
      detail: { value: clamped }
    }));
  }
}

export function defineResizable(tagName = 'sil-resizable') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilResizable);
  }
}

defineAttributeProperties(SilResizable, {
  "label": {
    "attribute": "label",
    "type": "string"
  }
});
