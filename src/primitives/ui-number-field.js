/**
 * @file ui-number-field.js
 * @description Standalone Silica UI Number Field (<sil-number-field>) Web Component.
 * Adjacent decrement/increment stepper buttons, numeric clamping, tabular numerals,
 * 36/44/52px shared sizing contract, and native <form> association.
 */

import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';

const NUMBER_FIELD_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${controlSizes}
  :host {
    display: inline-block;
    width: 100%;
    max-width: 260px;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 550;
    margin-bottom: 8px;
    color: var(--sil-text);
  }

  .field-label[hidden] {
    display: none;
  }

  .number-shell {
    display: flex;
    align-items: center;
    border: 1px solid var(--sil-line);
    border-radius: var(--_sil-radius);
    background: var(--sil-surface);
    min-height: var(--_sil-height);
    overflow: hidden;
    box-sizing: border-box;
  }

  .number-shell:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  .step-btn {
    width: var(--_sil-height);
    height: var(--_sil-height);
    border: 0;
    color: var(--sil-accent);
    background: transparent;
    display: inline-grid;
    place-items: center;
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
  }

  .step-btn:hover:not(:disabled) {
    background: var(--sil-accent-soft);
  }

  .step-btn:disabled {
    color: var(--sil-muted);
    opacity: 0.4;
    cursor: not-allowed;
  }

  .step-btn:focus-visible,
  input:focus-visible {
    outline: 2px solid transparent;
    box-shadow: inset 0 0 0 2px var(--sil-focus);
  }

  input {
    appearance: textfield;
    -moz-appearance: textfield;
    border: 0;
    width: 100%;
    min-width: 0;
    text-align: center;
    background: transparent;
    color: var(--sil-text);
    height: var(--_sil-height);
    font-family: var(--sil-font-family-sans);
    font-size: 15px;
    font-variant-numeric: tabular-nums;
    padding: 0 4px;
    box-sizing: border-box;
  }

  input::-webkit-inner-spin-button,
  input::-webkit-outer-spin-button {
    -webkit-appearance: none;
    appearance: none;
    margin: 0;
  }

  :host([disabled]) .number-shell {
    background: var(--sil-canvas);
  }

  :host([disabled]) input {
    color: var(--sil-muted);
    cursor: not-allowed;
  }

  .helper {
    display: block;
    color: var(--sil-muted);
    font-size: 11px;
    line-height: 1.65;
    margin-top: 8px;
  }

  .helper[hidden] {
    display: none;
  }

  @media (max-width: 500px) {
    input {
      font-size: 16px;
    }
  }
`;

const numberSheet = createSheet(NUMBER_FIELD_CSS);

export class SilNumberField extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'value', 'min', 'max', 'step', 'size', 'label', 'helper', 'disabled', 'readonly'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, numberSheet, NUMBER_FIELD_CSS);
    this.shadowRoot.innerHTML = `
      <label class="field-label" part="label" for="num-input" hidden></label>
      <div class="number-shell" part="shell">
        <button type="button" class="step-btn" part="decrement" data-dec aria-label="Decrease value">${renderIconSvg('minus', { size: '14' })}</button>
        <input id="num-input" part="input" type="number">
        <button type="button" class="step-btn" part="increment" data-inc aria-label="Increase value">${renderIconSvg('plus', { size: '14' })}</button>
      </div>
      <small class="helper" part="helper" hidden></small>
    `;

    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._decBtn = this.shadowRoot.querySelector('[data-dec]');
    this._incBtn = this.shadowRoot.querySelector('[data-inc]');
    this._inputEl = this.shadowRoot.querySelector('input');
    this._helperEl = this.shadowRoot.querySelector('.helper');

    this._onDec = () => this._stepBy(-1);
    this._onInc = () => this._stepBy(1);
    this._onCommit = () => this._commitRaw();
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'value', 'min', 'max', 'step', 'size', 'label', 'helper', 'disabled', 'readonly']) {
      upgradeProperty(this, p);
    }
    this._initialValue ??= this.getAttribute('value') ?? '0';
    this._decBtn.addEventListener('click', this._onDec);
    this._incBtn.addEventListener('click', this._onInc);
    this._inputEl.addEventListener('change', this._onCommit);
    this._syncAll();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._decBtn.removeEventListener('click', this._onDec);
    this._incBtn.removeEventListener('click', this._onInc);
    this._inputEl.removeEventListener('change', this._onCommit);
  }

  attributeChangedCallback() {
    this._syncAll();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  formResetCallback() {
    this.value = Number(this._initialValue ?? 0);
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncAll();
  }

  _clamp(val) {
    const hasMin = this.hasAttribute('min');
    const hasMax = this.hasAttribute('max');
    const min = hasMin ? Number(this.getAttribute('min')) : -Infinity;
    const max = hasMax ? Number(this.getAttribute('max')) : Infinity;
    let num = Number(val);
    if (!Number.isFinite(num)) num = hasMin ? min : 0;
    num = Math.max(min, Math.min(max, num));
    return num;
  }

  _stepBy(dir) {
    if ((this.disabled || this._formDisabled) || this.readonly) return;
    const step = Number(this.getAttribute('step')) || 1;
    const next = this._clamp(this.value + dir * step);
    const decimals = String(step).includes('.') ? String(step).split('.')[1].length : 0;
    const formatted = decimals ? Number(next.toFixed(decimals)) : Math.round(next);
    this._setValueAndEmit(formatted);
  }

  _commitRaw() {
    const next = this._clamp(this._inputEl.value);
    this._setValueAndEmit(next);
  }

  _setValueAndEmit(next) {
    this.setAttribute('value', String(next));
    this._syncAll();
    this.dispatchEvent(new CustomEvent('sil-number-change', {
      bubbles: true,
      composed: true,
      detail: { value: next }
    }));
  }

  _syncAll() {
    if (!this._inputEl) return;
    const minAttr = this.getAttribute('min');
    const maxAttr = this.getAttribute('max');
    const stepAttr = this.getAttribute('step') || '1';
    const current = this._clamp(this.getAttribute('value') ?? (minAttr ?? 0));

    if (minAttr !== null) this._inputEl.min = minAttr;
    else this._inputEl.removeAttribute('min');
    if (maxAttr !== null) this._inputEl.max = maxAttr;
    else this._inputEl.removeAttribute('max');

    this._inputEl.step = stepAttr;
    this._inputEl.value = String(current);
    this._inputEl.disabled = (this.disabled || this._formDisabled);
    this._inputEl.readOnly = this.readonly;

    const min = minAttr !== null ? Number(minAttr) : -Infinity;
    const max = maxAttr !== null ? Number(maxAttr) : Infinity;
    this._decBtn.disabled = (this.disabled || this._formDisabled) || this.readonly || current <= min;
    this._incBtn.disabled = (this.disabled || this._formDisabled) || this.readonly || current >= max;

    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    this._labelEl.hidden = !label;
    if (!label) {
      this._inputEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Number value');
    } else {
      this._inputEl.removeAttribute('aria-label');
    }
    this._decBtn.setAttribute('aria-label', label ? `Decrease ${label}` : 'Decrease value');
    this._incBtn.setAttribute('aria-label', label ? `Increase ${label}` : 'Increase value');

    const helper = this.getAttribute('helper') || '';
    this._helperEl.textContent = helper;
    this._helperEl.hidden = !helper;

    if (this._internals) {
      this._internals.setFormValue((this.disabled || this._formDisabled) ? null : String(current));
    }
  }

  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }

  get value() {
    const raw = this._inputEl ? this._inputEl.value : this.getAttribute('value');
    return this._clamp(raw ?? 0);
  }
  set value(val) {
    this.setAttribute('value', String(this._clamp(val)));
  }

  get min() { return this.hasAttribute('min') ? Number(this.getAttribute('min')) : undefined; }
  set min(val) { val == null ? this.removeAttribute('min') : this.setAttribute('min', String(val)); }

  get max() { return this.hasAttribute('max') ? Number(this.getAttribute('max')) : undefined; }
  set max(val) { val == null ? this.removeAttribute('max') : this.setAttribute('max', String(val)); }

  get step() { return Number(this.getAttribute('step') || 1); }
  set step(val) { this.setAttribute('step', String(val || 1)); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(val) { this.setAttribute('size', String(val || 'md')); }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) { val ? this.setAttribute('label', String(val)) : this.removeAttribute('label'); }

  get helper() { return this.getAttribute('helper') || ''; }
  set helper(val) { val ? this.setAttribute('helper', String(val)) : this.removeAttribute('helper'); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(val) { val ? this.setAttribute('readonly', '') : this.removeAttribute('readonly'); }
}

export function defineNumberField(tagName = 'sil-number-field') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilNumberField);
  }
}
