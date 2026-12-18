import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-combobox.js
 * @description Standalone Silica UI Searchable Combobox (<sil-combobox>) Web Component (Study 10).
 * Accessible ARIA combobox with raised option list, ArrowUp/ArrowDown/Enter/Escape/Tab navigation,
 * active descendant tracking, and native <form> association via ElementInternals.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';

const COMBOBOX_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 550;
    margin-bottom: 8px;
  }
  .field-label[hidden] { display: none; }

  .combo-wrap {
    position: relative;
    max-width: 360px;
  }

  input {
    width: 100%;
    height: 44px;
    padding: 0 36px 0 12px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 12px var(--sil-font-family-sans);
    box-sizing: border-box;
  }

  input::placeholder { color: var(--sil-muted); }
  input:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }
  input:disabled { background: var(--sil-canvas); color: var(--sil-muted); cursor: not-allowed; }

  .chevron {
    position: absolute;
    right: 13px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: var(--sil-muted);
    display: inline-flex;
  }

  .combo-list {
    position: absolute;
    top: calc(100% + 7px);
    left: 0;
    width: 100%;
    padding: 6px;
    z-index: 30;
    max-height: 220px;
    overflow: auto;
    box-sizing: border-box;
  }

  .combo-list[hidden] { display: none; }

  .combo-option {
    padding: 10px 10px;
    font-size: 12px;
    border-radius: 8px 3px 8px 3px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .combo-option:hover,
  .combo-option[data-active="true"] {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .combo-check {
    display: inline-flex;
    color: var(--sil-accent);
    flex-shrink: 0;
  }

  .combo-empty {
    padding: 14px;
    font-size: 12px;
    color: var(--sil-muted);
  }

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

const sheet = createSheet(COMBOBOX_CSS);

let nextComboId = 0;

export class SilCombobox extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'label', 'placeholder', 'value', 'helper', 'empty-text', 'options', 'disabled'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, COMBOBOX_CSS);
    this._uid = ++nextComboId;
    this._options = [];
    this._selected = '';
    this._filtered = [];
    this._activeIdx = -1;

    this.shadowRoot.innerHTML = `
      <label class="field-label" part="label" for="cb-input-${this._uid}" hidden></label>
      <div class="combo-wrap">
        <input id="cb-input-${this._uid}" part="input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="cb-list-${this._uid}" autocomplete="off">
        ${renderIconSvg('chevron-down', { className: 'chevron', size: '15', ariaHidden: true })}
        <div class="raised-layer combo-list" part="list" id="cb-list-${this._uid}" role="listbox" hidden>
          <span class="contour-light" aria-hidden="true"></span>
          <div class="combo-items"></div>
        </div>
      </div>
      <small class="helper" part="helper" hidden></small>
    `;

    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._inputEl = this.shadowRoot.querySelector('input');
    this._listEl = this.shadowRoot.querySelector('.combo-list');
    this._itemsEl = this.shadowRoot.querySelector('.combo-items');
    this._helperEl = this.shadowRoot.querySelector('.helper');

    this._inputEl.addEventListener('input', () => this._openAndRender(true));
    this._inputEl.addEventListener('click', () => { if (this._listEl.hidden) this._openAndRender(false); });
    this._inputEl.addEventListener('blur', () => this._close());
    this._inputEl.addEventListener('keydown', (e) => this._onKeyDown(e));
    this._listEl.addEventListener('pointerdown', (e) => e.preventDefault());
    this._listEl.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-index]');
      if (opt) this._pick(Number(opt.dataset.index));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'label', 'placeholder', 'value', 'helper', 'emptyText', 'options', 'disabled']) {
      upgradeProperty(this, p);
    }
    this._initialValue ??= this.getAttribute('value') || '';
    this._selected = this.getAttribute('value') || '';
    if (this._selected && !this._inputEl.value) this._syncInputFromSelected();
    this._syncMeta();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._inputEl) return;
    if (name === 'options') {
      try {
        const parsed = JSON.parse(this.getAttribute('options') || 'null');
        if (Array.isArray(parsed)) this._options = parsed;
      } catch { /* ignore */ }
      if (this._selected) this._syncInputFromSelected();
    } else if (name === 'value') {
      this._selected = this.getAttribute('value') || '';
      this._syncInputFromSelected();
    }
    this._syncMeta();
  }

  _syncInputFromSelected() {
    if (!this._inputEl) return;
    const match = this._normalizeOptions().find((o) => o.value === this._selected);
    this._inputEl.value = match ? match.label : this._selected;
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

  _normalizeOptions() {
    return this._options.map((o) =>
      typeof o === 'object' && o !== null ? { value: String(o.value ?? o.label), label: String(o.label ?? o.value) } : { value: String(o), label: String(o) }
    );
  }

  _openAndRender(filterByInput = true) {
    if ((this.disabled || this._formDisabled)) return;
    const options = this._normalizeOptions();
    const rawQuery = this._inputEl.value.toLowerCase();
    const selectedOpt = options.find((o) => o.value === this._selected);
    const shouldShowAll = !filterByInput && selectedOpt && rawQuery === selectedOpt.label.toLowerCase();
    this._filtered = shouldShowAll ? options : options.filter((o) => o.label.toLowerCase().includes(rawQuery));
    this._listEl.hidden = false;
    this._inputEl.setAttribute('aria-expanded', 'true');
    this._activeIdx = -1;
    this._inputEl.removeAttribute('aria-activedescendant');

    if (!this._filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'combo-empty';
      empty.textContent = this.emptyText || 'No matching options.';
      this._itemsEl.replaceChildren(empty);
      return;
    }

    this._itemsEl.replaceChildren();
    this._filtered.forEach((opt, i) => {
      const div = document.createElement('div');
      div.className = 'combo-option';
      div.setAttribute('role', 'option');
      div.id = `cb-opt-${this._uid}-${i}`;
      const isSelected = this._selected === opt.value;
      div.setAttribute('aria-selected', String(isSelected));
      div.dataset.index = String(i);
      const labelSpan = document.createElement('span');
      labelSpan.textContent = opt.label;
      div.appendChild(labelSpan);
      if (isSelected) {
        const checkWrap = document.createElement('span');
        checkWrap.className = 'combo-check';
        checkWrap.setAttribute('aria-hidden', 'true');
        checkWrap.innerHTML = renderIconSvg('check', { size: '14' });
        div.appendChild(checkWrap);
      }
      this._itemsEl.appendChild(div);
    });
  }

  _close() {
    this._listEl.hidden = true;
    this._inputEl.setAttribute('aria-expanded', 'false');
    this._inputEl.removeAttribute('aria-activedescendant');
    this._activeIdx = -1;
  }

  _pick(index) {
    const item = this._filtered[index];
    if (!item) return;
    this._selected = item.value;
    this._inputEl.value = item.label;
    this.setAttribute('value', item.value);
    if (this._internals) this._internals.setFormValue((this.disabled || this._formDisabled) ? null : item.value);
    this._close();
    this.dispatchEvent(new CustomEvent('sil-combobox-change', {
      bubbles: true,
      composed: true,
      detail: { value: item.value, label: item.label }
    }));
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'Tab') {
      this._close();
      return;
    }
    if (e.key === 'Enter' && !this._listEl.hidden && this._activeIdx >= 0) {
      e.preventDefault();
      this._pick(this._activeIdx);
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (this._listEl.hidden) this._openAndRender(false);
    if (!this._filtered.length) return;
    this._activeIdx = this._activeIdx < 0
      ? (e.key === 'ArrowDown' ? 0 : this._filtered.length - 1)
      : (this._activeIdx + (e.key === 'ArrowDown' ? 1 : -1) + this._filtered.length) % this._filtered.length;
    this._itemsEl.querySelectorAll('[role="option"]').forEach((el, i) => {
      el.dataset.active = String(i === this._activeIdx);
    });
    const activeEl = this._itemsEl.children[this._activeIdx];
    if (activeEl) {
      this._inputEl.setAttribute('aria-activedescendant', activeEl.id);
      activeEl.scrollIntoView?.({ block: 'nearest' });
    }
  }

  _syncMeta() {
    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    this._labelEl.hidden = !label;
    this._inputEl.placeholder = this.getAttribute('placeholder') || 'Search options';
    this._inputEl.disabled = (this.disabled || this._formDisabled);
    if (!label) this._inputEl.setAttribute('aria-label', this.getAttribute('aria-label') || this._inputEl.placeholder);
    else this._inputEl.removeAttribute('aria-label');
    this._listEl.setAttribute('aria-label', label || 'Options');

    const helper = this.getAttribute('helper') || '';
    this._helperEl.textContent = helper;
    this._helperEl.hidden = !helper;

    if (this._internals) this._internals.setFormValue((this.disabled || this._formDisabled) ? null : this._selected);
  }

  focus(options) {
    this._inputEl?.focus(options);
  }

  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }
  get value() { return this._selected; }
  set value(val) {
    this._selected = String(val ?? '');
    this._syncInputFromSelected();
    if (val) this.setAttribute('value', this._selected);
    else this.removeAttribute('value');
    this._syncMeta();
  }
  get options() { return this._options; }
  set options(val) {
    if (!Array.isArray(val)) return;
    this._options = val;
    if (this._selected) this._syncInputFromSelected();
    if (this._listEl && !this._listEl.hidden) this._openAndRender(false);
  }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineCombobox(tagName = 'sil-combobox') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilCombobox);
  }
}

defineAttributeProperties(SilCombobox, {
  "label": {
    "attribute": "label",
    "type": "string"
  },
  "placeholder": {
    "attribute": "placeholder",
    "type": "string"
  },
  "helper": {
    "attribute": "helper",
    "type": "string"
  },
  "emptyText": {
    "attribute": "empty-text",
    "type": "string"
  }
});
