import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-textarea.js
 * @description Standalone Silica UI Textarea (<sil-textarea>) Web Component.
 * Asymmetric matte textarea with persistent label, helper/error copy, optional live
 * character counter, constraint validation, and native <form> association.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { REQUIRED_INDICATOR_CSS, syncRequiredIndicator } from '../utils/required-indicator.js';

const TEXTAREA_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  .label-row[hidden] {
    display: none;
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 550;
    color: var(--sil-text);
  }

  ${REQUIRED_INDICATOR_CSS}

  textarea {
    width: 100%;
    min-height: 130px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: 12px 4px 12px 4px;
    color: var(--sil-text);
    padding: 12px;
    font: 13px/1.7 var(--sil-font-family-sans);
    resize: vertical;
    box-sizing: border-box;
    transition: border-color 150ms ease, background 150ms ease;
  }

  textarea::placeholder {
    color: var(--sil-muted);
  }

  textarea:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  :host([error]) textarea {
    border-color: var(--danger);
  }

  textarea:disabled {
    background: var(--sil-canvas);
    color: var(--sil-muted);
    cursor: not-allowed;
    resize: none;
  }

  .textarea-footer {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    color: var(--sil-muted);
    font-size: 10px;
    margin-top: 8px;
  }

  .textarea-footer[hidden] {
    display: none;
  }

  .error-text {
    color: var(--danger);
  }

  .count {
    font-family: var(--sil-font-family-mono);
    font-variant-numeric: tabular-nums;
    margin-left: auto;
  }

  @media (max-width: 500px) {
    textarea {
      font-size: 16px;
    }
  }
`;

const textareaSheet = createSheet(TEXTAREA_CSS);

export class SilTextarea extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'value', 'label', 'placeholder', 'helper', 'error', 'rows', 'maxlength', 'show-count', 'disabled', 'readonly', 'required', 'required-indicator'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, textareaSheet, TEXTAREA_CSS);
    this.shadowRoot.innerHTML = `
      <div class="label-row" hidden>
        <label class="field-label" part="label" for="ta-input"></label>
        <span class="req-indicator" part="required-indicator" aria-hidden="true" hidden></span>
      </div>
      <textarea id="ta-input" part="textarea"></textarea>
      <div class="textarea-footer" part="footer" hidden>
        <span class="hint" part="helper"></span>
        <span class="count" part="count" hidden></span>
      </div>
    `;

    this._labelRowEl = this.shadowRoot.querySelector('.label-row');
    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._reqIndicator = this.shadowRoot.querySelector('.req-indicator');
    this._taEl = this.shadowRoot.querySelector('textarea');
    this._footerEl = this.shadowRoot.querySelector('.textarea-footer');
    this._hintEl = this.shadowRoot.querySelector('.hint');
    this._countEl = this.shadowRoot.querySelector('.count');

    this._onInput = () => {
      this._syncValueState();
      this.dispatchEvent(new CustomEvent('sil-textarea-input', {
        bubbles: true,
        composed: true,
        detail: { value: this._taEl.value, length: this._taEl.value.length }
      }));
    };

    this._onChange = () => {
      this.dispatchEvent(new CustomEvent('sil-textarea-change', {
        bubbles: true,
        composed: true,
        detail: { value: this._taEl.value, length: this._taEl.value.length }
      }));
    };
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'value', 'label', 'placeholder', 'helper', 'error', 'rows', 'maxlength', 'showCount', 'disabled', 'readonly', 'required', 'requiredIndicator']) {
      upgradeProperty(this, p);
    }
    if (this._initialValue === undefined) {
      this._initialValue = this.getAttribute('value') || '';
      this._taEl.value = this._initialValue;
    }
    this._taEl.addEventListener('input', this._onInput);
    this._taEl.addEventListener('change', this._onChange);
    this._syncAll();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._taEl.removeEventListener('input', this._onInput);
    this._taEl.removeEventListener('change', this._onChange);
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._taEl) return;
    if (name === 'value') {
      const next = this.getAttribute('value') ?? '';
      if (this._taEl.value !== next) this._taEl.value = next;
    }
    this._syncAll();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  formResetCallback() {
    this.value = this._initialValue || '';
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncAll();
  }

  checkValidity() {
    return this._internals ? this._internals.checkValidity() : this._taEl.checkValidity();
  }

  reportValidity() {
    return this._internals ? this._internals.reportValidity() : this._taEl.reportValidity();
  }

  _syncValueState() {
    if (!this._taEl) return;
    const len = this._taEl.value.length;
    const max = Number(this.getAttribute('maxlength'));
    const showCount = this.getAttribute('show-count') !== 'false' && (max > 0 || this.hasAttribute('show-count'));
    this._countEl.hidden = !showCount;
    if (showCount) {
      this._countEl.textContent = max > 0 ? `${len} / ${max}` : `${len}`;
    }

    const hint = this.getAttribute('error') || this.getAttribute('helper') || '';
    this._footerEl.hidden = !hint && !showCount;

    if (this._internals) {
      this._internals.setFormValue((this.disabled || this._formDisabled) ? null : this._taEl.value);
      if ((this.disabled || this._formDisabled)) {
        this._internals.setValidity({});
      } else if (!this._taEl.checkValidity()) {
        this._internals.setValidity(this._taEl.validity, this._taEl.validationMessage, this._taEl);
      } else {
        this._internals.setValidity({});
      }
    }
  }

  _syncAll() {
    if (!this._taEl) return;
    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    syncRequiredIndicator(this, this._reqIndicator);
    this._labelRowEl.hidden = !label && this._reqIndicator.hidden;
    this._taEl.placeholder = this.getAttribute('placeholder') || '';
    this._taEl.disabled = (this.disabled || this._formDisabled);
    this._taEl.readOnly = this.readonly;
    this._taEl.required = this.required;

    const rows = Number(this.getAttribute('rows'));
    if (rows > 0) this._taEl.rows = rows;
    const max = Number(this.getAttribute('maxlength'));
    if (max > 0) this._taEl.maxLength = max;
    else this._taEl.removeAttribute('maxlength');

    if (!label) this._taEl.setAttribute('aria-label', this.getAttribute('aria-label') || this._taEl.placeholder || 'Text area');
    else this._taEl.removeAttribute('aria-label');

    const error = this.getAttribute('error') || '';
    const helper = this.getAttribute('helper') || '';
    this._hintEl.textContent = error || helper;
    this._hintEl.classList.toggle('error-text', Boolean(error));
    this._taEl.setAttribute('aria-invalid', error ? 'true' : 'false');

    this._syncValueState();
  }

  get value() { return this._taEl ? this._taEl.value : (this.getAttribute('value') ?? ''); }
  set value(val) {
    const str = String(val ?? '');
    if (this._taEl) this._taEl.value = str;
    this.setAttribute('value', str);
    this._syncValueState();
  }

  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) { val ? this.setAttribute('label', String(val)) : this.removeAttribute('label'); }

  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(val) { val ? this.setAttribute('placeholder', String(val)) : this.removeAttribute('placeholder'); }

  get helper() { return this.getAttribute('helper') || ''; }
  set helper(val) { val ? this.setAttribute('helper', String(val)) : this.removeAttribute('helper'); }

  get error() { return this.getAttribute('error') || ''; }
  set error(val) { val ? this.setAttribute('error', String(val)) : this.removeAttribute('error'); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(val) { val ? this.setAttribute('readonly', '') : this.removeAttribute('readonly'); }

  get required() { return this.hasAttribute('required'); }
  set required(val) { val ? this.setAttribute('required', '') : this.removeAttribute('required'); }

  get showCount() { return this.getAttribute('show-count') !== 'false'; }
  set showCount(val) { this.setAttribute('show-count', val ? 'true' : 'false'); }
}

export function defineTextarea(tagName = 'sil-textarea') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilTextarea);
  }
}

defineAttributeProperties(SilTextarea, {
  "rows": {
    "attribute": "rows",
    "type": "string"
  },
  "maxlength": {
    "attribute": "maxlength",
    "type": "string"
  },
  "requiredIndicator": {
    "attribute": "required-indicator",
    "type": "string"
  }
});
