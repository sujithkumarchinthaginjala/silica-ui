import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-tag-input.js
 * @description Standalone Silica UI Tag Input (<sil-tag-input>) Web Component.
 * Inline asymmetric tag chips with Enter addition, duplicate/max guards, Backspace
 * deletion, remove button focus restoration, and native <form> association.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';

const TAG_INPUT_CSS = /* css */ `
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
    margin-bottom: 8px;
    color: var(--sil-text);
  }

  .field-label[hidden] {
    display: none;
  }

  .tag-shell {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    border: 1px solid var(--sil-line);
    background: var(--sil-surface);
    border-radius: 13px 4px 13px 4px;
    padding: 8px 10px;
    min-height: 52px;
    box-sizing: border-box;
    cursor: text;
  }

  .tag-shell:focus-within {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  :host([disabled]) .tag-shell {
    background: var(--sil-canvas);
    cursor: not-allowed;
  }

  .tag-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--sil-accent-soft);
    border: 1px solid var(--sil-line);
    border-radius: 8px 2px 8px 2px;
    padding: 4px 6px 4px 10px;
    font-size: 11px;
    color: var(--sil-text);
  }

  .tag-chip button {
    border: 0;
    background: none;
    color: var(--sil-muted);
    width: 24px;
    height: 24px;
    border-radius: 4px;
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
    display: grid;
    place-items: center;
  }

  .tag-chip button:hover:not(:disabled) {
    background: var(--sil-surface);
    color: var(--sil-text);
  }

  .tag-chip button:focus-visible {
    outline: 2px solid transparent;
    box-shadow: var(--sil-focus-shadow);
  }

  input {
    flex: 1;
    min-width: 100px;
    width: 100px;
    background: none;
    border: 0;
    outline: 0;
    color: var(--sil-text);
    padding: 5px;
    font-family: var(--sil-font-family-sans);
    font-size: 13px;
    min-height: 34px;
  }

  input::placeholder {
    color: var(--sil-muted);
  }

  input:disabled {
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

  .status {
    font-size: 11px;
    color: var(--sil-muted);
    min-height: 18px;
    margin: 8px 0 0;
  }

  .status:empty {
    display: none;
  }

  @media (max-width: 500px) {
    input {
      font-size: 16px;
    }
  }
`;

const tagSheet = createSheet(TAG_INPUT_CSS);

function parseTagsValue(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
      } catch {
        // fallback to comma split
      }
    }
    return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

export class SilTagInput extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'value', 'label', 'placeholder', 'helper', 'max', 'maxlength', 'allow-duplicates', 'disabled'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, tagSheet, TAG_INPUT_CSS);
    this.shadowRoot.innerHTML = `
      <label class="field-label" part="label" for="tag-input" hidden></label>
      <div class="tag-shell" part="shell">
        <input id="tag-input" part="input" type="text">
      </div>
      <small class="helper" part="helper" hidden></small>
      <p class="status" part="status" role="status"></p>
    `;

    this._tags = [];
    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._shellEl = this.shadowRoot.querySelector('.tag-shell');
    this._inputEl = this.shadowRoot.querySelector('input');
    this._helperEl = this.shadowRoot.querySelector('.helper');
    this._statusEl = this.shadowRoot.querySelector('.status');

    this._onShellClick = (e) => {
      if (e.target === this._shellEl && !(this.disabled || this._formDisabled)) this._inputEl.focus();
    };

    this._onKeyDown = (e) => {
      if ((this.disabled || this._formDisabled)) return;
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const candidate = this._inputEl.value.replace(/,$/, '').trim();
        if (candidate) this.addTag(candidate);
      } else if (e.key === 'Backspace' && !this._inputEl.value && this._tags.length) {
        this.removeTagAt(this._tags.length - 1);
      }
    };
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'value', 'tags', 'label', 'placeholder', 'helper', 'max', 'maxlength', 'allowDuplicates', 'disabled']) {
      upgradeProperty(this, p);
    }
    if (!this._tags.length && this.hasAttribute('value')) {
      this._tags = parseTagsValue(this.getAttribute('value'));
    }
    this._initialTags ??= [...this._tags];
    this._shellEl.addEventListener('click', this._onShellClick);
    this._inputEl.addEventListener('keydown', this._onKeyDown);
    this._syncAll();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._shellEl.removeEventListener('click', this._onShellClick);
    this._inputEl.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._inputEl) return;
    if (name === 'value') {
      const next = parseTagsValue(this.getAttribute('value'));
      if (JSON.stringify(next) !== JSON.stringify(this._tags)) {
        this._tags = next;
      }
    }
    this._syncAll();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  formResetCallback() {
    this.tags = [...(this._initialTags || [])];
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncAll();
  }

  addTag(rawValue) {
    const value = String(rawValue || '').trim();
    if (!value || (this.disabled || this._formDisabled)) return false;

    const max = Number(this.getAttribute('max')) || Infinity;
    if (this._tags.length >= max) {
      this._statusEl.textContent = `You can add up to ${max} labels.`;
      return false;
    }

    const allowDupes = this.hasAttribute('allow-duplicates');
    if (!allowDupes && this._tags.some((t) => t.toLowerCase() === value.toLowerCase())) {
      this._statusEl.textContent = 'That label already exists.';
      return false;
    }

    this._tags.push(value);
    this._inputEl.value = '';
    this._statusEl.textContent = `${value} added.`;
    this._commitTags();
    this.dispatchEvent(new CustomEvent('sil-tag-add', { bubbles: true, composed: true, detail: { tag: value, tags: [...this._tags] } }));
    return true;
  }

  removeTagAt(index) {
    if ((this.disabled || this._formDisabled) || index < 0 || index >= this._tags.length) return false;
    const [removed] = this._tags.splice(index, 1);
    this._statusEl.textContent = `${removed} removed.`;
    this._commitTags();
    this._inputEl.focus();
    this.dispatchEvent(new CustomEvent('sil-tag-remove', { bubbles: true, composed: true, detail: { tag: removed, tags: [...this._tags] } }));
    return true;
  }

  _commitTags() {
    const joined = this._tags.join(',');
    if (this.getAttribute('value') !== joined) {
      this.setAttribute('value', joined);
    }
    this._syncAll();
    this.dispatchEvent(new CustomEvent('sil-tag-change', {
      bubbles: true,
      composed: true,
      detail: { tags: [...this._tags], value: joined }
    }));
  }

  _syncAll() {
    if (!this._shellEl) return;
    this._shellEl.querySelectorAll('.tag-chip').forEach((c) => c.remove());

    this._tags.forEach((tag, i) => {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.setAttribute('part', 'tag');

      const txt = document.createElement('span');
      txt.textContent = tag;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = renderIconSvg('close', { size: '12' });
      btn.disabled = (this.disabled || this._formDisabled);
      btn.setAttribute('aria-label', `Remove ${tag}`);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeTagAt(i);
      });

      chip.append(txt, btn);
      this._inputEl.before(chip);
    });

    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    this._labelEl.hidden = !label;
    this._inputEl.placeholder = this.getAttribute('placeholder') || 'Add a label...';
    this._inputEl.disabled = (this.disabled || this._formDisabled);
    const maxlength = Number(this.getAttribute('maxlength'));
    if (maxlength > 0) this._inputEl.maxLength = maxlength;
    else this._inputEl.removeAttribute('maxlength');
    if (!label) this._inputEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Add labels');
    else this._inputEl.removeAttribute('aria-label');

    const helper = this.getAttribute('helper') || '';
    this._helperEl.textContent = helper;
    this._helperEl.hidden = !helper;

    if (this._internals) {
      this._internals.setFormValue((this.disabled || this._formDisabled) ? null : this._tags.join(','));
    }
  }

  get tags() { return [...this._tags]; }
  set tags(val) {
    this._tags = parseTagsValue(val);
    this._commitTags();
  }

  get value() { return this._tags.join(','); }
  set value(val) {
    this._tags = parseTagsValue(val);
    this._syncAll();
  }

  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) { val ? this.setAttribute('label', String(val)) : this.removeAttribute('label'); }

  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(val) { val ? this.setAttribute('placeholder', String(val)) : this.removeAttribute('placeholder'); }

  get helper() { return this.getAttribute('helper') || ''; }
  set helper(val) { val ? this.setAttribute('helper', String(val)) : this.removeAttribute('helper'); }

  get max() { return this.hasAttribute('max') ? Number(this.getAttribute('max')) : undefined; }
  set max(val) { val == null ? this.removeAttribute('max') : this.setAttribute('max', String(val)); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineTagInput(tagName = 'sil-tag-input') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilTagInput);
  }
}

defineAttributeProperties(SilTagInput, {
  "maxlength": {
    "attribute": "maxlength",
    "type": "string"
  },
  "allowDuplicates": {
    "attribute": "allow-duplicates",
    "type": "boolean"
  }
});
