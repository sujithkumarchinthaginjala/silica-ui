import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-slider.js
 * @description Standalone Silica UI Slider (<sil-slider>) Web Component.
 * Matte range slider with asymmetric 7px 2px thumb, live <output> pill, ticks,
 * aria-valuetext, and native <form> association via ElementInternals.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const SLIDER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .range-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    font-size: 12px;
    font-weight: 550;
  }

  .range-head[hidden] {
    display: none;
  }

  output {
    font-family: var(--sil-font-family-mono);
    font-size: 12px;
    color: var(--sil-accent);
    border: 1px solid var(--sil-line);
    border-radius: 8px 2px 8px 2px;
    padding: 4px 9px;
    background: var(--sil-surface);
    font-variant-numeric: tabular-nums;
  }

  output[hidden] {
    display: none;
  }

  .silica-range {
    appearance: none;
    -webkit-appearance: none;
    width: 100%;
    height: 4px;
    margin: 12px 0;
    background: var(--sil-line);
    border-radius: 2px;
    cursor: pointer;
    accent-color: var(--sil-accent);
  }

  .silica-range:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 6px;
  }

  .silica-range:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .silica-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 17px;
    height: 25px;
    background: var(--sil-accent);
    border: 3px solid var(--sil-surface);
    outline: 1px solid var(--sil-accent);
    border-radius: 7px 2px 7px 2px;
  }

  .silica-range::-moz-range-thumb {
    width: 12px;
    height: 20px;
    background: var(--sil-accent);
    border: 3px solid var(--sil-surface);
    outline: 1px solid var(--sil-accent);
    border-radius: 7px 2px 7px 2px;
  }

  .range-ticks {
    display: flex;
    justify-content: space-between;
    color: var(--sil-muted);
    font-family: var(--sil-font-family-mono);
    font-size: 9px;
    margin-top: 10px;
  }

  .range-ticks[hidden] {
    display: none;
  }

  .helper {
    display: block;
    color: var(--sil-muted);
    font-size: 11px;
    line-height: 1.7;
    margin-top: 10px;
  }

  .helper[hidden] {
    display: none;
  }
`;

const sliderSheet = createSheet(SLIDER_CSS);

export class SilSlider extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'value', 'min', 'max', 'step', 'unit', 'label', 'helper', 'ticks', 'show-output', 'disabled'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, sliderSheet, SLIDER_CSS);
    this.shadowRoot.innerHTML = `
      <div class="range-head" part="header">
        <label part="label" for="range-input"></label>
        <output part="output" for="range-input"></output>
      </div>
      <input id="range-input" part="input" type="range" class="silica-range">
      <div class="range-ticks" part="ticks" aria-hidden="true" hidden></div>
      <small class="helper" part="helper" hidden></small>
    `;

    this._headEl = this.shadowRoot.querySelector('.range-head');
    this._labelEl = this.shadowRoot.querySelector('label');
    this._outputEl = this.shadowRoot.querySelector('output');
    this._inputEl = this.shadowRoot.querySelector('input');
    this._ticksEl = this.shadowRoot.querySelector('.range-ticks');
    this._helperEl = this.shadowRoot.querySelector('.helper');

    this._onInput = () => {
      this._defaultValueSynced = true;
      this.setAttribute('value', this._inputEl.value);
      this._syncDisplay();
      this.dispatchEvent(new CustomEvent('sil-slider-input', {
        bubbles: true,
        composed: true,
        detail: { value: this.value, formatted: this._formattedValue() }
      }));
    };

    this._onChange = () => {
      this.dispatchEvent(new CustomEvent('sil-slider-change', {
        bubbles: true,
        composed: true,
        detail: { value: this.value, formatted: this._formattedValue() }
      }));
    };
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'value', 'min', 'max', 'step', 'unit', 'label', 'helper', 'ticks', 'showOutput', 'disabled']) {
      upgradeProperty(this, p);
    }
    this._initialValue ??= this.getAttribute('value') ?? '50';
    this._inputEl.addEventListener('input', this._onInput);
    this._inputEl.addEventListener('change', this._onChange);
    this._syncAll();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._inputEl.removeEventListener('input', this._onInput);
    this._inputEl.removeEventListener('change', this._onChange);
  }

  attributeChangedCallback() {
    this._syncAll();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  formResetCallback() {
    this.value = this._initialValue ?? '50';
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncAll();
  }

  _formattedValue() {
    const unit = this.getAttribute('unit') || '';
    return `${this._inputEl ? this._inputEl.value : this.value}${unit}`;
  }

  _syncDisplay() {
    if (!this._inputEl) return;
    const formatted = this._formattedValue();
    this._outputEl.textContent = formatted;
    const unit = this.getAttribute('unit') || '';
    const unitText = unit === '%' ? ' percent' : (unit ? ` ${unit}` : '');
    this._inputEl.setAttribute('aria-valuetext', `${this._inputEl.value}${unitText}`);
    if (this._internals) {
      this._internals.setFormValue((this.disabled || this._formDisabled) ? null : this._inputEl.value);
    }
  }

  _syncAll() {
    if (!this._inputEl) return;
    const min = this.getAttribute('min') ?? '0';
    const max = this.getAttribute('max') ?? '100';
    const step = this.getAttribute('step') ?? '1';
    const val = this.getAttribute('value') ?? '50';

    this._inputEl.min = min;
    this._inputEl.max = max;
    this._inputEl.step = step;
    if (this._inputEl.value !== val) this._inputEl.value = val;
    this._inputEl.disabled = (this.disabled || this._formDisabled);

    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    if (!label) {
      this._inputEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Slider');
    } else {
      this._inputEl.removeAttribute('aria-label');
    }

    const showOutput = this.getAttribute('show-output') !== 'false';
    this._outputEl.hidden = !showOutput;
    this._headEl.hidden = !label && !showOutput;

    const ticksAttr = this.getAttribute('ticks');
    if (ticksAttr !== null && ticksAttr !== 'false') {
      const nMin = Number(min) || 0;
      const nMax = Number(max) || 100;
      const marks = ticksAttr && ticksAttr !== 'true' && ticksAttr !== ''
        ? ticksAttr.split(',').map((s) => s.trim())
        : [nMin, nMin + (nMax - nMin) * 0.25, nMin + (nMax - nMin) * 0.5, nMin + (nMax - nMin) * 0.75, nMax].map((n) => Number.isInteger(n) ? String(n) : n.toFixed(1));
      this._ticksEl.hidden = false;
      this._ticksEl.replaceChildren(...marks.map(mark => { const span = document.createElement('span'); span.textContent = mark; return span; }));
    } else {
      this._ticksEl.hidden = true;
    }

    const helper = this.getAttribute('helper') || '';
    this._helperEl.textContent = helper;
    this._helperEl.hidden = !helper;

    this._syncDisplay();
  }

  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }

  get value() { return Number(this._inputEl ? this._inputEl.value : (this.getAttribute('value') ?? 50)); }
  set value(val) { this.setAttribute('value', String(val ?? 0)); }

  get min() { return Number(this.getAttribute('min') ?? 0); }
  set min(val) { this.setAttribute('min', String(val)); }

  get max() { return Number(this.getAttribute('max') ?? 100); }
  set max(val) { this.setAttribute('max', String(val)); }

  get step() { return Number(this.getAttribute('step') ?? 1); }
  set step(val) { this.setAttribute('step', String(val)); }

  get unit() { return this.getAttribute('unit') || ''; }
  set unit(val) { val ? this.setAttribute('unit', String(val)) : this.removeAttribute('unit'); }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) { val ? this.setAttribute('label', String(val)) : this.removeAttribute('label'); }

  get helper() { return this.getAttribute('helper') || ''; }
  set helper(val) { val ? this.setAttribute('helper', String(val)) : this.removeAttribute('helper'); }

  get showOutput() { return this.getAttribute('show-output') !== 'false'; }
  set showOutput(val) { this.setAttribute('show-output', val ? 'true' : 'false'); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineSlider(tagName = 'sil-slider') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilSlider);
  }
}

defineAttributeProperties(SilSlider, {
  "ticks": {
    "attribute": "ticks",
    "type": "string"
  }
});
