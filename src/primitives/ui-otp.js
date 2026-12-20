import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-otp.js
 * @description Standalone Silica UI OTP Verification Input (<sil-otp>) Web Component (Study 10).
 * Six-cell asymmetric digit box UI synced to an accessible numeric one-time-code input.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const OTP_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 550;
    margin-bottom: 10px;
  }
  .field-label[hidden] { display: none; }

  .otp-wrap {
    position: relative;
    width: min(100%, calc(var(--otp-len, 6) * 42px + (var(--otp-len, 6) - 1) * 7px));
  }

  .otp-boxes {
    display: grid;
    grid-template-columns: repeat(var(--otp-len, 6), 1fr);
    gap: 7px;
  }

  .otp-boxes span {
    height: 48px;
    display: grid;
    place-items: center;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-surface);
    font-size: 20px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: var(--sil-text);
  }

  .otp-boxes span.current {
    border-color: var(--sil-accent);
    background: var(--sil-accent-soft);
  }

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: text;
    font-size: 20px;
    border: 0;
    padding: 0;
  }

  .otp-wrap:focus-within .otp-boxes span.current {
    outline: 2px solid var(--sil-focus, var(--sil-accent));
    outline-offset: 2px;
  }

  :host([disabled]) .otp-boxes span {
    background: var(--sil-canvas);
    color: var(--sil-muted);
  }

  .helper {
    display: block;
    font-size: 11px;
    color: var(--sil-muted);
    line-height: 1.6;
    margin-top: 12px;
  }
  .helper[hidden] { display: none; }
`;

const sheet = createSheet(OTP_CSS);

export class SilOtp extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'value', 'length', 'label', 'helper', 'disabled', 'required', 'aria-label'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.innerHTML = `
      <label class="field-label" part="label" for="otp-input" hidden></label>
      <div class="otp-wrap" part="wrapper">
        <div class="otp-boxes" part="boxes" aria-hidden="true"></div>
        <input id="otp-input" part="input" inputmode="numeric" autocomplete="one-time-code">
      </div>
      <small id="otp-helper" class="helper" part="helper" hidden></small>
    `;
    applyStyles(this.shadowRoot, sheet, OTP_CSS);

    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._boxesEl = this.shadowRoot.querySelector('.otp-boxes');
    this._inputEl = this.shadowRoot.querySelector('input');
    this._helperEl = this.shadowRoot.querySelector('.helper');

    this._inputEl.addEventListener('select', () => this._renderBoxes());
    this._inputEl.addEventListener('keyup', () => this._renderBoxes());
    this._inputEl.addEventListener('click', () => this._renderBoxes());
    this._inputEl.addEventListener('input', () => {
      const len = this.length;
      const cleaned = this._inputEl.value.replace(/\D/g, '').slice(0, len);
      const caret = this._inputEl.value.slice(0, this._inputEl.selectionStart ?? 0).replace(/\D/g, '').length;
      this._inputEl.value = cleaned;
      this._inputEl.setSelectionRange(Math.min(caret, cleaned.length), Math.min(caret, cleaned.length));
      this.setAttribute('value', cleaned);
      this._renderBoxes();
      this.dispatchEvent(new CustomEvent('sil-otp-input', {
        bubbles: true,
        composed: true,
        detail: { value: cleaned, complete: cleaned.length === len }
      }));
      if (cleaned.length === len) {
        this.dispatchEvent(new CustomEvent('sil-otp-complete', {
          bubbles: true,
          composed: true,
          detail: { value: cleaned }
        }));
      }
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'value', 'length', 'label', 'helper', 'disabled', 'required']) upgradeProperty(this, p);
    this._initialValue ??= this.value;
    this._syncMeta();
  }

  attributeChangedCallback() {
    this._syncMeta();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  formResetCallback() {
    this.value = this._initialValue ?? '';
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncMeta();
  }

  clear() {
    if (!this._inputEl) return;
    this._inputEl.value = '';
    this.removeAttribute('value');
    this._renderBoxes();
  }

  _syncMeta() {
    if (!this._inputEl) return;
    const len = this.length;
    this._boxesEl.style.setProperty('--otp-len', String(len));
    this._inputEl.removeAttribute('maxlength');
    this._inputEl.pattern = `[0-9]{${len}}`;
    this._inputEl.disabled = (this.disabled || this._formDisabled);
    this._inputEl.required = this.required;
    this._inputEl.setAttribute('aria-describedby', 'otp-helper');

    const val = (this.getAttribute('value') || '').replace(/\D/g, '').slice(0, len);
    if (this._inputEl.value !== val) this._inputEl.value = val;

    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    this._labelEl.hidden = !label;
    if (!label) this._inputEl.setAttribute('aria-label', this.getAttribute('aria-label') || `${len}-digit verification code`);
    else this._inputEl.removeAttribute('aria-label');

    const helper = this.getAttribute('helper') || '';
    this._helperEl.textContent = helper;
    this._helperEl.hidden = !helper;

    this._renderBoxes();
  }

  _renderBoxes() {
    if (!this._boxesEl) return;
    const len = this.length;
    const val = this._inputEl.value;
    if (this._boxesEl.children.length !== len) {
      this._boxesEl.innerHTML = Array.from({ length: len }, () => '<span></span>').join('');
    }
    [...this._boxesEl.children].forEach((cell, i) => {
      cell.textContent = val[i] || '';
      const caret = this._inputEl.selectionStart ?? val.length;
      cell.classList.toggle('current', i === Math.min(caret, len - 1));
    });
    if (this._internals) {
      this._internals.setFormValue((this.disabled || this._formDisabled) ? null : val);
      const invalid = val.length > 0 && val.length !== len;
      const missing = this.required && !val;
      this._internals.setValidity(missing ? { valueMissing: true } : invalid ? { patternMismatch: true } : {}, missing ? 'Enter the verification code.' : invalid ? `Enter all ${len} digits.` : '', this._inputEl);
    }
  }

  get length() {
    const raw = this.getAttribute('length');
    if (raw === null || raw.trim() === '') return 6;
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) return 6;
    return Math.max(1, Math.min(12, Math.floor(value)));
  }
  set length(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) this.setAttribute('length', '6');
    else this.setAttribute('length', String(Math.max(1, Math.min(12, Math.floor(num)))));
  }
  get value() { return this._inputEl ? this._inputEl.value : (this.getAttribute('value') || ''); }
  set value(val) { this.setAttribute('value', String(val ?? '').replace(/\D/g, '').slice(0, this.length)); }
  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }
  get required() { return this.hasAttribute('required'); }
  set required(val) { this.toggleAttribute('required', Boolean(val)); }
  checkValidity() { return this._internals?.checkValidity() ?? this._inputEl.checkValidity(); }
  reportValidity() { return this._internals?.reportValidity() ?? this._inputEl.reportValidity(); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineOtp(tagName = 'sil-otp') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilOtp);
  }
}

defineAttributeProperties(SilOtp, {
  "label": {
    "attribute": "label",
    "type": "string"
  },
  "helper": {
    "attribute": "helper",
    "type": "string"
  }
});
