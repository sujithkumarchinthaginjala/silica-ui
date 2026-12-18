import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-input-group.js
 * @description Standalone Silica UI Input Group (<sil-input-group>) Web Component (Study 10).
 * Attached prefix label + input + integrated action button with form association & pattern validation.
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

const GROUP_CSS = /* css */ `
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
    max-width: 440px;
    margin-bottom: 10px;
  }
  .label-row[hidden] { display: none; }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 550;
  }

  ${REQUIRED_INDICATOR_CSS}

  .input-cluster {
    display: flex;
    align-items: center;
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-canvas);
    overflow: hidden;
    max-width: 440px;
    box-sizing: border-box;
  }

  .input-cluster:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  :host([aria-invalid="true"]) .input-cluster,
  .input-cluster.invalid {
    border-color: var(--danger);
  }

  .prefix {
    padding-left: 12px;
    color: var(--sil-muted);
    font-size: 12px;
    white-space: nowrap;
  }
  .prefix[hidden] { display: none; }

  input {
    width: 0;
    flex: 1;
    min-width: 0;
    border: 0;
    background: transparent;
    color: var(--sil-text);
    font: inherit;
    font-size: 12px;
    height: 42px;
    padding: 0 8px;
    outline: none !important;
    box-shadow: none !important;
  }

  input:disabled { color: var(--sil-muted); cursor: not-allowed; }

  .cluster-btn {
    border: 0;
    border-left: 1px solid var(--sil-line);
    background: var(--sil-surface);
    color: var(--sil-text);
    align-self: stretch;
    padding: 0 14px;
    font: inherit;
    font-size: 11px;
    font-weight: 550;
    cursor: pointer;
  }

  .cluster-btn:hover:not(:disabled) {
    color: var(--sil-accent);
    background: var(--sil-accent-soft);
  }

  .cluster-btn:focus-visible { outline: 2px solid var(--sil-focus); outline-offset: -2px; }
  .cluster-btn[hidden] { display: none; }

  .helper {
    display: block;
    font-size: 11px;
    color: var(--sil-muted);
    line-height: 1.6;
    margin-top: 10px;
  }
  .helper[hidden] { display: none; }

  @media (max-width: 500px) { input { font-size: 16px; } }
`;

const sheet = createSheet(GROUP_CSS);

export class SilInputGroup extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'label', 'prefix', 'value', 'placeholder', 'action-label', 'pattern', 'helper', 'disabled', 'required', 'required-indicator'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, sheet, GROUP_CSS);
    this.shadowRoot.innerHTML = `
      <div class="label-row" hidden>
        <label class="field-label" part="label" for="ig-input"></label>
        <span class="req-indicator" part="required-indicator" aria-hidden="true" hidden></span>
      </div>
      <div class="input-cluster" part="cluster">
        <span class="prefix" part="prefix" hidden></span>
        <input id="ig-input" part="input">
        <button type="button" class="cluster-btn" part="action" hidden></button>
      </div>
      <small class="helper" part="helper" hidden></small>
    `;

    this._labelRowEl = this.shadowRoot.querySelector('.label-row');
    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._reqIndicator = this.shadowRoot.querySelector('.req-indicator');
    this._clusterEl = this.shadowRoot.querySelector('.input-cluster');
    this._prefixEl = this.shadowRoot.querySelector('.prefix');
    this._inputEl = this.shadowRoot.querySelector('input');
    this._actionBtn = this.shadowRoot.querySelector('.cluster-btn');
    this._helperEl = this.shadowRoot.querySelector('.helper');

    this._inputEl.addEventListener('input', () => {
      if (this._internals) this._syncValidity();
      this.dispatchEvent(new CustomEvent('sil-input-group-input', {
        bubbles: true,
        composed: true,
        detail: { value: this._inputEl.value }
      }));
    });

    this._actionBtn.addEventListener('click', () => {
      const valid = this.checkValidity();
      this._clusterEl.classList.toggle('invalid', !valid);
      this._inputEl.setAttribute('aria-invalid', String(!valid));
      this.dispatchEvent(new CustomEvent('sil-input-group-action', {
        bubbles: true,
        composed: true,
        detail: { value: this._inputEl.value, valid }
      }));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'label', 'prefix', 'value', 'placeholder', 'actionLabel', 'pattern', 'helper', 'disabled', 'required', 'requiredIndicator']) {
      upgradeProperty(this, p);
    }
    if (this._initialValue === undefined) {
      this._initialValue = this.getAttribute('value') || '';
      this._inputEl.value = this._initialValue;
    }
    this._sync();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._inputEl) return;
    if (name === 'value' && this._inputEl.value !== (this.getAttribute('value') ?? '')) {
      this._inputEl.value = this.getAttribute('value') ?? '';
    }
    this._sync();
  }

  formDisabledCallback(disabled) { this._formDisabled = Boolean(disabled); this._sync(); }
  formStateRestoreCallback(state) { if (typeof state === 'string') this.value = state; }

  _syncValidity() {
    if (!this._internals || !this._inputEl) return;
    const input = this._inputEl;
    this._internals.setFormValue((this.disabled || this._formDisabled) ? null : input.value);
    this._internals.setValidity(input.disabled || input.validity.valid ? {} : input.validity, input.disabled ? '' : input.validationMessage, input);
  }
  reportValidity() { this._syncValidity(); return this._internals?.reportValidity() ?? this._inputEl.reportValidity(); }

  formResetCallback() {
    this.value = this._initialValue || '';
  }

  checkValidity() {
    this._syncValidity(); return this._internals?.checkValidity() ?? this._inputEl.checkValidity();
  }

  _sync() {
    if (!this._inputEl) return;
    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    syncRequiredIndicator(this, this._reqIndicator);
    this._labelRowEl.hidden = !label && this._reqIndicator.hidden;

    const prefix = this.getAttribute('prefix') || '';
    this._prefixEl.textContent = prefix;
    this._prefixEl.hidden = !prefix;

    const actionLabel = this.getAttribute('action-label') || '';
    this._actionBtn.textContent = actionLabel;
    this._actionBtn.hidden = !actionLabel;
    this._actionBtn.disabled = (this.disabled || this._formDisabled);

    this._inputEl.placeholder = this.getAttribute('placeholder') || '';
    this._inputEl.disabled = (this.disabled || this._formDisabled);
    this._inputEl.required = this.hasAttribute('required');
    const pat = this.getAttribute('pattern');
    if (pat) this._inputEl.pattern = pat;
    else this._inputEl.removeAttribute('pattern');
    if (!label) this._inputEl.setAttribute('aria-label', this.getAttribute('aria-label') || prefix || 'Value');
    else this._inputEl.removeAttribute('aria-label');

    const helper = this.getAttribute('helper') || '';
    this._helperEl.textContent = helper;
    this._helperEl.hidden = !helper;

    if (this._internals) this._syncValidity();
  }

  get value() { return this._inputEl ? this._inputEl.value : (this.getAttribute('value') || ''); }
  set value(val) {
    const str = String(val ?? '');
    if (this._inputEl) this._inputEl.value = str;
    this.setAttribute('value', str);
    if (this._internals) this._internals.setFormValue((this.disabled || this._formDisabled) ? null : str);
  }
  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineInputGroup(tagName = 'sil-input-group') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilInputGroup);
  }
}

defineAttributeProperties(SilInputGroup, {
  "label": {
    "attribute": "label",
    "type": "string"
  },
  "prefix": {
    "attribute": "prefix",
    "type": "string"
  },
  "placeholder": {
    "attribute": "placeholder",
    "type": "string"
  },
  "actionLabel": {
    "attribute": "action-label",
    "type": "string"
  },
  "pattern": {
    "attribute": "pattern",
    "type": "string"
  },
  "helper": {
    "attribute": "helper",
    "type": "string"
  },
  "required": {
    "attribute": "required",
    "type": "boolean"
  },
  "requiredIndicator": {
    "attribute": "required-indicator",
    "type": "string"
  }
});
