/**
 * @file ui-file-picker.js
 * @description Standalone Silica UI File Picker (<sil-file-picker>) Web Component.
 * Dashed asymmetric dropzone with drag-and-drop & click selection, max-files/max-size
 * validation, file list with KB display and accessible remove button, and FormData support.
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

const FILE_PICKER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .upload-zone {
    border: 1px dashed var(--sil-muted);
    border-radius: 18px 5px 18px 5px;
    background: var(--sil-surface);
    padding: 26px;
    text-align: center;
    transition: background 150ms ease, border-color 150ms ease;
    box-sizing: border-box;
  }

  .upload-zone.dragging {
    background: var(--sil-accent-soft);
    border-style: solid;
    border-color: var(--sil-accent);
  }

  :host([disabled]) .upload-zone {
    background: var(--sil-canvas);
    border-color: var(--sil-line);
    opacity: 0.65;
  }

  .upload-zone strong {
    font-size: 14px;
    font-weight: 500;
    display: block;
    color: var(--sil-text);
  }

  .upload-zone p {
    font-size: 11px;
    color: var(--sil-muted);
    margin: 8px 0 18px;
  }

  .browse-btn {
    min-height: 36px;
    padding: 0 14px;
    background: var(--sil-surface);
    color: var(--sil-text);
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    font-family: var(--sil-font-family-sans);
    font-size: 11px;
    font-weight: 550;
    cursor: pointer;
    transition: background 140ms ease, border-color 140ms ease;
  }

  .browse-btn:hover:not(:disabled) {
    background: var(--sil-accent-soft);
    border-color: var(--sil-muted);
  }

  .browse-btn:focus-visible,
  .remove-btn:focus-visible {
    outline: 2px solid transparent;
    border-color: var(--sil-focus);
    box-shadow: var(--sil-focus-shadow);
  }

  .browse-btn:disabled {
    cursor: not-allowed;
    color: var(--sil-muted);
  }

  .upload-list {
    list-style: none;
    padding: 0;
    margin: 14px 0 0;
    display: grid;
    gap: 8px;
  }

  .upload-list[hidden] {
    display: none;
  }

  .upload-list li {
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 12px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    font-size: 11px;
    background: var(--sil-surface);
  }

  .upload-list li span {
    flex: 1;
    overflow-wrap: anywhere;
  }

  .upload-list li small {
    color: var(--sil-muted);
    white-space: nowrap;
  }

  .remove-btn {
    background: none;
    border: 0;
    color: var(--sil-muted);
    font-size: 18px;
    line-height: 1;
    width: 30px;
    height: 30px;
    border-radius: 6px;
    cursor: pointer;
    display: grid;
    place-items: center;
  }

  .remove-btn:hover {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .status {
    font-size: 11px;
    color: var(--sil-muted);
    min-height: 18px;
    margin: 12px 0 0;
  }

  @media (max-width: 500px) {
    .upload-zone {
      padding: 24px 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .upload-zone,
    .browse-btn {
      transition: none;
    }
  }
`;

const filePickerSheet = createSheet(FILE_PICKER_CSS);

export class SilFilePicker extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['name', 'accept', 'multiple', 'max-files', 'max-size', 'heading', 'helper', 'button-label', 'disabled'];
  }

  constructor() {
    super();
    this._internals = isBrowser && typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    applyStyles(this.shadowRoot, filePickerSheet, FILE_PICKER_CSS);
    this.shadowRoot.innerHTML = `
      <div class="upload-zone" part="dropzone">
        <strong class="zone-heading" part="heading"></strong>
        <p class="zone-helper" part="helper"></p>
        <button type="button" class="browse-btn" part="button"></button>
        <input type="file" hidden>
      </div>
      <ul class="upload-list" part="list" aria-label="Selected files" hidden></ul>
      <p class="status" part="status" role="status"></p>
    `;

    this._files = [];
    this._zoneEl = this.shadowRoot.querySelector('.upload-zone');
    this._headingEl = this.shadowRoot.querySelector('.zone-heading');
    this._helperEl = this.shadowRoot.querySelector('.zone-helper');
    this._browseBtn = this.shadowRoot.querySelector('.browse-btn');
    this._fileInput = this.shadowRoot.querySelector('input[type="file"]');
    this._listEl = this.shadowRoot.querySelector('.upload-list');
    this._statusEl = this.shadowRoot.querySelector('.status');

    this._onBrowse = () => { if (!(this.disabled || this._formDisabled)) this._fileInput.click(); };
    this._onInputChange = () => {
      this._acceptFiles(this._fileInput.files);
      this._fileInput.value = '';
    };
    this._onDragOver = (e) => {
      if ((this.disabled || this._formDisabled)) return;
      e.preventDefault();
      this._zoneEl.classList.add('dragging');
    };
    this._onDragLeave = () => this._zoneEl.classList.remove('dragging');
    this._onDrop = (e) => {
      if ((this.disabled || this._formDisabled)) return;
      e.preventDefault();
      this._zoneEl.classList.remove('dragging');
      if (e.dataTransfer?.files?.length) this._acceptFiles(e.dataTransfer.files);
    };
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['name', 'accept', 'multiple', 'maxFiles', 'maxSize', 'heading', 'helper', 'buttonLabel', 'disabled']) {
      upgradeProperty(this, p);
    }
    this._browseBtn.addEventListener('click', this._onBrowse);
    this._fileInput.addEventListener('change', this._onInputChange);
    this._zoneEl.addEventListener('dragover', this._onDragOver);
    this._zoneEl.addEventListener('dragleave', this._onDragLeave);
    this._zoneEl.addEventListener('drop', this._onDrop);
    this._syncMeta();
    this._renderList();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._browseBtn.removeEventListener('click', this._onBrowse);
    this._fileInput.removeEventListener('change', this._onInputChange);
    this._zoneEl.removeEventListener('dragover', this._onDragOver);
    this._zoneEl.removeEventListener('dragleave', this._onDragLeave);
    this._zoneEl.removeEventListener('drop', this._onDrop);
  }

  attributeChangedCallback() {
    this._syncMeta();
  }

  formResetCallback() {
    this.clear();
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncMeta();
  }

  _acceptFiles(incoming) {
    const maxFiles = this.maxFiles;
    const maxSize = this.maxSize;
    const multi = this.multiple;
    let rejected = 0;

    if (!multi && incoming.length) {
      this._files = [];
    }

    for (const file of incoming) {
      if (file.size > maxSize || this._files.length >= maxFiles) {
        rejected++;
        continue;
      }
      if (!this._files.some((f) => f.name === file.name && f.size === file.size)) {
        this._files.push(file);
      }
      if (!multi) break;
    }

    this._renderList();
    this._statusEl.textContent = `${this._files.length} file${this._files.length === 1 ? '' : 's'} selected.` +
      (rejected ? ` ${rejected} file${rejected === 1 ? '' : 's'} exceed limits.` : '');
    this.dispatchEvent(new CustomEvent('sil-file-change', {
      bubbles: true,
      composed: true,
      detail: { files: [...this._files], rejected }
    }));
  }

  removeAt(index) {
    if (index < 0 || index >= this._files.length) return;
    this._files.splice(index, 1);
    this._renderList();
    this._statusEl.textContent = this._files.length
      ? `${this._files.length} file${this._files.length === 1 ? '' : 's'} selected.`
      : 'Local preview only. Files are not uploaded.';
    this._browseBtn.focus();
    this.dispatchEvent(new CustomEvent('sil-file-change', {
      bubbles: true,
      composed: true,
      detail: { files: [...this._files], rejected: 0 }
    }));
  }

  clear() {
    this._files = [];
    this._renderList();
    if (this._statusEl) this._statusEl.textContent = 'Local preview only. Files are not uploaded.';
  }

  _syncMeta() {
    if (!this._zoneEl) return;
    const maxFiles = this.maxFiles;
    const maxMb = Math.round(this.maxSize / (1024 * 1024));
    this._headingEl.textContent = this.getAttribute('heading') || 'Bring your files into the workspace';
    this._helperEl.textContent = this.getAttribute('helper') || `Drop files here or browse. Maximum ${maxFiles} files, ${maxMb} MB each.`;
    this._browseBtn.textContent = this.getAttribute('button-label') || 'Choose files';
    this._browseBtn.disabled = (this.disabled || this._formDisabled);
    this._fileInput.multiple = this.multiple;
    this._fileInput.disabled = (this.disabled || this._formDisabled);
    const accept = this.getAttribute('accept');
    if (accept) this._fileInput.accept = accept;
    else this._fileInput.removeAttribute('accept');
  }

  _renderList() {
    if (!this._listEl) return;
    this._listEl.replaceChildren();
    this._listEl.hidden = this._files.length === 0;

    this._files.forEach((file, i) => {
      const li = document.createElement('li');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = file.name;
      const sizeSmall = document.createElement('small');
      sizeSmall.textContent = `${Math.max(1, Math.round(file.size / 1024))} KB`;
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-btn';
      removeBtn.innerHTML = renderIconSvg('close', { size: '14' });
      removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
      removeBtn.addEventListener('click', () => this.removeAt(i));
      li.append(nameSpan, sizeSmall, removeBtn);
      this._listEl.appendChild(li);
    });

    if (!this._files.length && !this._statusEl.textContent) {
      this._statusEl.textContent = 'Local preview only. Files are not uploaded.';
    }

    if (this._internals && typeof FormData !== 'undefined') {
      if (!(this.disabled || this._formDisabled) && this._files.length && this.name) {
        const fd = new FormData();
        this._files.forEach((f) => fd.append(this.name, f));
        this._internals.setFormValue(fd);
      } else {
        this._internals.setFormValue(null);
      }
    }
  }

  get files() { return [...this._files]; }

  get name() { return this.getAttribute('name') || ''; }
  set name(val) { val ? this.setAttribute('name', String(val)) : this.removeAttribute('name'); }

  get accept() { return this.getAttribute('accept') || ''; }
  set accept(val) { val ? this.setAttribute('accept', String(val)) : this.removeAttribute('accept'); }

  get multiple() { return this.hasAttribute('multiple'); }
  set multiple(val) { val ? this.setAttribute('multiple', '') : this.removeAttribute('multiple'); }

  get maxFiles() { return Math.max(1, Number(this.getAttribute('max-files')) || 5); }
  set maxFiles(val) { this.setAttribute('max-files', String(Math.max(1, Number(val) || 5))); }

  get maxSize() { return Math.max(1024, Number(this.getAttribute('max-size')) || 10 * 1024 * 1024); }
  set maxSize(val) { this.setAttribute('max-size', String(Math.max(1024, Number(val) || 10 * 1024 * 1024))); }

  get heading() { return this.getAttribute('heading') || ''; }
  set heading(val) { val ? this.setAttribute('heading', String(val)) : this.removeAttribute('heading'); }

  get helper() { return this.getAttribute('helper') || ''; }
  set helper(val) { val ? this.setAttribute('helper', String(val)) : this.removeAttribute('helper'); }

  get buttonLabel() { return this.getAttribute('button-label') || ''; }
  set buttonLabel(val) { val ? this.setAttribute('button-label', String(val)) : this.removeAttribute('button-label'); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineFilePicker(tagName = 'sil-file-picker') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilFilePicker);
  }
}
