import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-command.js
 * @description Standalone Silica UI command search palette (<sil-command>, <sil-command-item>).
 * Raised floating surface with contour light, filter-as-you-type search, keyboard arrows,
 * Escape reset, numbered index, and kbd shortcut display.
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

const COMMAND_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .command-box {
    padding: 12px;
    border-radius: var(--sil-radius-raised);
    box-sizing: border-box;
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 550;
    margin-bottom: 6px;
    color: var(--sil-text);
  }

  .field-label[hidden] {
    display: none;
  }

  .search-input {
    width: 100%;
    border: 0;
    border-bottom: 1px solid var(--sil-line);
    border-radius: 0;
    background: transparent;
    color: var(--sil-text);
    padding: 10px 4px;
    font: 13px/1.6 var(--sil-font-family-sans);
    min-height: 44px;
    margin-bottom: 8px;
    box-sizing: border-box;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }

  .search-input::placeholder {
    color: var(--sil-muted);
  }

  .search-input:focus,
  .search-input:focus-visible {
    outline: none;
    border-bottom-color: var(--sil-focus);
    box-shadow: 0 2px 0 0 var(--sil-focus);
  }

  @media (forced-colors: active) {
    .search-input:focus-visible {
      outline: 2px solid Highlight;
    }
  }

  .command-option:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .command-list {
    display: grid;
    gap: 4px;
  }

  .command-option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    padding: 10px 12px;
    border: 0;
    border-radius: 10px 3px 10px 3px;
    background: transparent;
    color: var(--sil-text);
    min-height: 44px;
    font-family: var(--sil-font-family-sans);
    font-size: 12px;
    cursor: pointer;
    box-sizing: border-box;
  }

  .command-option:hover:not(:disabled),
  .command-option:focus-visible {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .command-option:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .cmd-index {
    font-family: var(--sil-font-family-mono);
    font-size: 9px;
    color: var(--sil-muted);
    width: 22px;
    flex-shrink: 0;
  }

  .cmd-label {
    flex: 1;
    min-width: 0;
  }

  kbd {
    margin-left: auto;
    font-family: var(--sil-font-family-mono);
    font-size: 9px;
    color: var(--sil-muted);
    border: 1px solid var(--sil-line);
    border-radius: 4px;
    padding: 2px 6px;
    background: var(--sil-surface);
  }

  .command-empty {
    padding: 22px 12px;
    color: var(--sil-muted);
    font-size: 12px;
    margin: 0;
    text-align: center;
  }

  .slot-host {
    display: none;
  }
`;

const commandSheet = createSheet(COMMAND_CSS);

export class SilCommandItem extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'shortcut', 'disabled'];
  }
  get value() { return this.getAttribute('value') || this.textContent.trim(); }
  set value(val) { this.setAttribute('value', String(val || '')); }
  get shortcut() { return this.getAttribute('shortcut') || ''; }
  set shortcut(val) {
    if (val) this.setAttribute('shortcut', String(val));
    else this.removeAttribute('shortcut');
  }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export class SilCommand extends HTMLElementBase {
  static get observedAttributes() {
    return ['label', 'placeholder', 'empty-text', 'items', 'solid-edges', 'contour'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, commandSheet, COMMAND_CSS);
    this.shadowRoot.innerHTML = `
      <div class="raised-layer command-box" part="surface">
        <span class="contour-light" aria-hidden="true"></span>
        <label class="field-label" part="label" for="cmd-input" hidden></label>
        <input class="search-input" part="input" id="cmd-input" type="search" autocomplete="off">
        <div class="command-list" part="list" role="listbox"></div>
        <p class="command-empty" part="empty" hidden></p>
        <div class="slot-host"><slot></slot></div>
      </div>
    `;

    this._itemsProp = null;
    this._labelEl = this.shadowRoot.querySelector('.field-label');
    this._inputEl = this.shadowRoot.querySelector('.search-input');
    this._listEl = this.shadowRoot.querySelector('.command-list');
    this._emptyEl = this.shadowRoot.querySelector('.command-empty');
    this._slotEl = this.shadowRoot.querySelector('.slot-host slot');

    this._onInput = () => {
      this._renderList();
      this.dispatchEvent(new CustomEvent('sil-command-query', {
        bubbles: true,
        composed: true,
        detail: { query: this._inputEl.value }
      }));
    };

    this._onSlotChange = () => this._renderList();

    this._onKeyDown = (e) => {
      const options = [...this._listEl.querySelectorAll('.command-option:not(:disabled)')];
      if (!options.length) {
        if (e.key === 'Escape') {
          this._inputEl.value = '';
          this._renderList();
          this._inputEl.focus();
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        const cur = options.indexOf(this.shadowRoot.activeElement);
        let nextIdx = 0;
        if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = options.length - 1;
        else if (e.key === 'ArrowDown') nextIdx = cur < 0 ? 0 : (cur + 1) % options.length;
        else nextIdx = cur <= 0 ? options.length - 1 : (cur - 1 + options.length) % options.length;
        options[nextIdx].focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (this.shadowRoot.activeElement !== this._inputEl) {
          this._inputEl.focus();
        } else if (this._inputEl.value) {
          this._inputEl.value = '';
          this._renderList();
        }
      }
    };
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'label');
    upgradeProperty(this, 'placeholder');
    upgradeProperty(this, 'emptyText');
    upgradeProperty(this, 'items');
    this._inputEl.addEventListener('input', this._onInput);
    this._slotEl.addEventListener('slotchange', this._onSlotChange);
    this.shadowRoot.addEventListener('keydown', this._onKeyDown);
    this._syncMeta();
    this._renderList();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._inputEl.removeEventListener('input', this._onInput);
    this._slotEl.removeEventListener('slotchange', this._onSlotChange);
    this.shadowRoot.removeEventListener('keydown', this._onKeyDown);
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._inputEl) return;
    if (name === 'items') {
      try {
        const parsed = JSON.parse(this.getAttribute('items') || 'null');
        if (Array.isArray(parsed)) this._itemsProp = parsed;
      } catch {
        // Ignore malformed JSON attribute
      }
    }
    this._syncMeta();
    this._renderList();
  }

  _syncMeta() {
    const label = this.getAttribute('label') || '';
    this._labelEl.textContent = label;
    this._labelEl.hidden = !label;
    const ph = this.getAttribute('placeholder') || 'Search workspace actions...';
    this._inputEl.placeholder = ph;
    this._inputEl.setAttribute('aria-label', label || ph);
    this._listEl.setAttribute('aria-label', label || 'Command options');
    this._emptyEl.textContent = this.getAttribute('empty-text') || 'No matching actions. Try another word.';
  }

  _collectItems() {
    if (Array.isArray(this._itemsProp)) {
      return this._itemsProp.map((item) => ({
        value: String(item.value ?? item.id ?? item.label ?? ''),
        label: String(item.label ?? item.title ?? item.value ?? ''),
        shortcut: item.shortcut ? String(item.shortcut) : '',
        disabled: Boolean(item.disabled)
      }));
    }
    return [...this.querySelectorAll('sil-command-item')].map((el) => ({
      value: el.getAttribute('value') || el.textContent.trim(),
      label: el.textContent.trim(),
      shortcut: el.getAttribute('shortcut') || '',
      disabled: el.hasAttribute('disabled')
    }));
  }

  _renderList() {
    if (!this._listEl) return;
    const q = this._inputEl.value.toLowerCase().trim();
    const items = this._collectItems().filter((item) =>
      item.label.toLowerCase().includes(q) || item.shortcut.toLowerCase().includes(q)
    );

    this._listEl.replaceChildren();
    this._emptyEl.hidden = items.length > 0;

    items.forEach((item, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'command-option';
      btn.setAttribute('role', 'option');
      btn.setAttribute('part', 'option');
      if (item.disabled) btn.disabled = true;

      const idxSpan = document.createElement('span');
      idxSpan.className = 'cmd-index';
      idxSpan.textContent = String(i + 1).padStart(2, '0');

      const labelSpan = document.createElement('span');
      labelSpan.className = 'cmd-label';
      labelSpan.textContent = item.label;

      btn.append(idxSpan, labelSpan);

      if (item.shortcut) {
        const kbd = document.createElement('kbd');
        kbd.textContent = item.shortcut;
        btn.appendChild(kbd);
      }

      btn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('sil-command-select', {
          bubbles: true,
          composed: true,
          detail: { value: item.value, label: item.label, shortcut: item.shortcut }
        }));
      });

      this._listEl.appendChild(btn);
    });
  }

  get items() { return this._itemsProp ?? this._collectItems(); }
  set items(val) {
    this._itemsProp = Array.isArray(val) ? val : null;
    this._renderList();
  }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) {
    if (val) this.setAttribute('label', String(val));
    else this.removeAttribute('label');
  }

  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(val) {
    if (val) this.setAttribute('placeholder', String(val));
    else this.removeAttribute('placeholder');
  }

  get emptyText() { return this.getAttribute('empty-text') || ''; }
  set emptyText(val) {
    if (val) this.setAttribute('empty-text', String(val));
    else this.removeAttribute('empty-text');
  }
}

export function defineCommandItem(tagName = 'sil-command-item') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilCommandItem);
  }
}

export function defineCommand(tagName = 'sil-command') {
  defineCommandItem();
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilCommand);
  }
}

defineAttributeProperties(SilCommand, {
  "solidEdges": {
    "attribute": "solid-edges",
    "type": "string"
  },
  "contour": {
    "attribute": "contour",
    "type": "string"
  }
});
