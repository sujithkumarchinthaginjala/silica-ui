import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-prompt-input.js
 * @description Standalone Silica UI AI Prompt Composer (<sil-prompt-input>) Web Component (Study 12).
 * Two-band Silica drafting dock with model popover seam, bottom focus hairline, clipboard
 * pasted-content cards (collapsible preview + inline insert), file/image chips, and drag-drop.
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
import { defineButton } from '../primitives/ui-button.js';
import { defineIcon } from '../primitives/ui-icon.js';
import { defineLoader } from '../primitives/ui-loader.js';

const PROMPT_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: block;
    position: relative;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .composer {
    position: relative;
    border: 1px solid var(--sil-line);
    border-radius: 16px 5px 16px 5px;
    background: var(--sil-surface);
    display: grid;
    transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
    box-sizing: border-box;
    overflow: visible;
  }

  .composer:focus-within {
    border-bottom-color: var(--sil-focus);
    box-shadow: inset 0 -2px 0 0 var(--sil-focus);
  }

  :host([status="streaming"]) .composer,
  :host([status="submitted"]) .composer {
    border-bottom-color: var(--sil-accent);
    box-shadow: inset 0 -2px 0 0 var(--sil-accent);
  }

  .composer[data-dragover="true"] {
    border-color: var(--sil-accent);
    border-style: dashed;
    background: var(--sil-accent-soft);
  }

  :host([disabled]) .composer {
    opacity: 0.6;
  }

  /* Slim upper index seam */
  .prompt-seam {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 28px;
    padding: 4px 10px;
    background: var(--sil-canvas);
    border-bottom: 1px solid var(--sil-line);
    border-radius: 15px 4px 0 0;
  }

  .seam-left,
  .seam-right {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .model-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
  }

  .model-chip,
  .model-static {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 22px;
    padding: 0 7px;
    border: 1px solid transparent;
    border-radius: 7px 2px 7px 2px;
    background: transparent;
    color: var(--sil-text);
    font: 550 10.5px/1 var(--sil-font-family-mono);
    letter-spacing: 0.01em;
  }

  .model-chip {
    cursor: pointer;
    transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
  }

  .model-chip:hover:not(:disabled),
  .model-chip[aria-expanded="true"] {
    background: var(--sil-surface);
    border-color: var(--sil-line);
  }

  .model-chip:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .model-chip:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .model-spark {
    color: var(--sil-accent);
    display: inline-flex;
    align-items: center;
  }

  .model-caret {
    color: var(--sil-muted);
    display: inline-flex;
    align-items: center;
    transition: transform 140ms ease;
  }

  .model-chip[aria-expanded="true"] .model-caret {
    transform: rotate(180deg);
  }

  .model-chip[hidden],
  .model-static[hidden],
  .model-menu[hidden],
  .seam-live[hidden],
  .seam-count[hidden],
  .seam-hint[hidden],
  .attachments[hidden],
  .paste-body[hidden],
  sil-button[hidden] {
    display: none;
  }

  .model-menu {
    position: absolute;
    left: 0;
    bottom: calc(100% + 7px);
    min-width: 168px;
    padding: 5px;
    display: grid;
    gap: 2px;
    z-index: 30;
  }

  .model-opt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 8px 2px 8px 2px;
    font: 500 11.5px/1.2 var(--sil-font-family-sans);
    color: var(--sil-text);
    cursor: pointer;
    transition: background 120ms ease, color 120ms ease;
  }

  .model-opt:hover,
  .model-opt:focus-visible {
    background: var(--sil-surface);
    outline: none;
  }

  .model-opt[aria-selected="true"] {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
    font-weight: 600;
  }

  .model-opt-check {
    display: inline-flex;
    opacity: 0;
    color: var(--sil-accent);
  }

  .model-opt[aria-selected="true"] .model-opt-check {
    opacity: 1;
  }

  .seam-live {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font: 550 10px/1 var(--sil-font-family-mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--sil-accent);
  }

  .seam-count,
  .seam-hint {
    font: 500 10px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
    white-space: nowrap;
  }

  /* Attachment & Pasted Content strip */
  .attachments {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 8px;
    padding: 9px 12px 6px;
    border-bottom: 1px dashed var(--sil-line);
    background: var(--sil-surface);
  }

  .paste-card {
    display: grid;
    gap: 6px;
    min-width: 196px;
    max-width: 100%;
    flex: 1 1 220px;
    padding: 7px 9px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-canvas);
    box-sizing: border-box;
  }

  .paste-card[data-expanded="true"] {
    flex-basis: 100%;
  }

  .paste-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
  }

  .paste-toggle {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    flex: 1;
    padding: 2px 4px 2px 0;
    border: 0;
    background: transparent;
    color: var(--sil-text);
    font: 500 11.5px/1.2 var(--sil-font-family-sans);
    text-align: left;
    cursor: pointer;
  }

  .paste-toggle:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
    border-radius: 4px;
  }

  .paste-icon {
    color: var(--sil-accent);
    display: inline-flex;
    flex-shrink: 0;
  }

  .paste-title-wrap {
    display: grid;
    gap: 2px;
    min-width: 0;
    flex: 1;
  }

  .paste-snippet {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--sil-text);
    font-weight: 550;
  }

  .paste-meta {
    font: 500 10px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
    letter-spacing: 0.02em;
  }

  .paste-controls,
  .attach-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .paste-body {
    border-top: 1px solid var(--sil-line);
    padding-top: 6px;
    display: grid;
    gap: 6px;
  }

  .paste-pre {
    margin: 0;
    max-height: 140px;
    overflow: auto;
    padding: 7px 9px;
    border: 1px solid var(--sil-line);
    border-radius: 7px 2px 7px 2px;
    background: var(--sil-surface);
    font: 11px/1.5 var(--sil-font-family-mono);
    color: var(--sil-text);
    white-space: pre-wrap;
    word-break: break-word;
  }

  .paste-foot {
    display: flex;
    justify-content: flex-end;
  }

  .paste-inline-btn {
    border: 0;
    background: transparent;
    padding: 2px 4px;
    font: 550 10.5px/1 var(--sil-font-family-sans);
    color: var(--sil-accent);
    cursor: pointer;
    border-radius: 4px;
  }

  .paste-inline-btn:hover {
    text-decoration: underline;
  }

  .paste-inline-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .file-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 240px;
    padding: 4px 6px 4px 8px;
    border: 1px solid var(--sil-line);
    border-radius: 9px 2px 9px 2px;
    background: var(--sil-canvas);
    font-size: 11.5px;
    color: var(--sil-text);
  }

  .file-thumb {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    object-fit: cover;
    border: 1px solid var(--sil-line);
    flex-shrink: 0;
  }

  .file-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .file-size {
    font: 500 10px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
    flex-shrink: 0;
  }

  .chip-remove::part(button) {
    min-height: 20px;
    width: 20px;
    padding: 0;
  }

  /* Uncluttered drafting row */
  .prompt-entry {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: end;
    gap: 8px;
    padding: 8px 10px 9px;
    background: var(--sil-surface);
    border-radius: 0 0 15px 4px;
  }

  .entry-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .prompt-input {
    width: 100%;
    min-height: 28px;
    max-height: 168px;
    border: 0;
    outline: none;
    resize: none;
    padding: 4px 2px;
    background: transparent;
    color: var(--sil-text);
    font: 13px/1.55 var(--sil-font-family-sans);
    box-sizing: border-box;
    align-self: center;
  }

  .prompt-input::placeholder {
    color: var(--sil-muted);
  }

  .submit-btn::part(button) {
    border-radius: 9px 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .composer,
    .model-chip,
    .model-caret,
    .model-opt {
      transition: none !important;
    }
  }
`;

const promptSheet = createSheet(PROMPT_CSS);

function parseList(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function makeAttachmentId() {
  return `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Architectural AI prompt composer with model switcher, pasted-content box, clipboard images, and drag-drop.
 */
export class SilPromptInput extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'placeholder', 'status', 'model', 'models', 'allow-attachments', 'paste-threshold', 'disabled', 'maxlength', 'submit-label', 'stop-label'];
  }

  constructor() {
    super();
    this._modelsData = [];
    this._attachmentsData = [];
    this._objectUrls = new Set();
    this._menuOpen = false;
    this._onDocPointerDown = (e) => {
      if (!this._menuOpen) return;
      const path = e.composedPath?.() || [];
      if (!path.includes(this._modelWrap)) this._closeMenu();
    };
    if (!isBrowser) return;

    defineButton();
    defineIcon();
    defineLoader();

    this._shadow = this.attachShadow({ mode: 'open' });
    applyStyles(this._shadow, promptSheet, PROMPT_CSS);
    this._shadow.innerHTML = `
      <div class="composer" part="composer" data-dragover="false">
        <div class="prompt-seam" part="seam">
          <div class="seam-left">
            <div class="model-wrap" data-model-wrap>
              <button type="button" class="model-chip" part="model" data-model-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Select model" hidden>
                <span class="model-spark" aria-hidden="true"><sil-icon name="spark" size="12"></sil-icon></span>
                <span data-model-label></span>
                <span class="model-caret" aria-hidden="true"><sil-icon name="chevron-up" size="11"></sil-icon></span>
              </button>
              <span class="model-static" data-model-static hidden>
                <span class="model-spark" aria-hidden="true"><sil-icon name="spark" size="12"></sil-icon></span>
                <span data-static-label>Prompt</span>
              </span>
              <div class="model-menu raised-layer" role="listbox" aria-label="Available models" data-model-menu hidden></div>
            </div>
            <slot name="tools"></slot>
          </div>
          <div class="seam-right">
            <span class="seam-live" data-seam-live hidden>
              <sil-loader size="sm"></sil-loader>
              <span>Streaming</span>
            </span>
            <span class="seam-count" data-seam-count hidden></span>
            <span class="seam-hint" data-seam-hint>Enter ↵</span>
          </div>
        </div>

        <div class="attachments" part="attachments" data-attachments hidden>
          <slot name="attachments"></slot>
        </div>

        <div class="prompt-entry" part="entry">
          <input type="file" multiple hidden data-file-input>
          <sil-button variant="ghost" size="sm" icon data-attach-btn aria-label="Attach files">
            <sil-icon slot="icon" name="paperclip"></sil-icon>
          </sil-button>
          <textarea class="prompt-input" part="textarea" rows="1" aria-label="Prompt"></textarea>
          <div class="entry-actions" part="actions">
            <slot name="actions"></slot>
            <sil-button variant="primary" size="sm" icon class="submit-btn" part="submit" data-submit aria-label="Send prompt">
              <sil-icon slot="icon" name="arrow-up" data-submit-icon></sil-icon>
            </sil-button>
          </div>
        </div>
      </div>
    `;

    this._composer = this._shadow.querySelector('.composer');
    this._modelWrap = this._shadow.querySelector('[data-model-wrap]');
    this._modelTrigger = this._shadow.querySelector('[data-model-trigger]');
    this._modelLabel = this._shadow.querySelector('[data-model-label]');
    this._modelStatic = this._shadow.querySelector('[data-model-static]');
    this._staticLabel = this._shadow.querySelector('[data-static-label]');
    this._modelMenu = this._shadow.querySelector('[data-model-menu]');
    this._seamLive = this._shadow.querySelector('[data-seam-live]');
    this._seamCount = this._shadow.querySelector('[data-seam-count]');
    this._seamHint = this._shadow.querySelector('[data-seam-hint]');

    this._attachmentsEl = this._shadow.querySelector('[data-attachments]');
    this._textarea = this._shadow.querySelector('.prompt-input');
    this._fileInput = this._shadow.querySelector('[data-file-input]');
    this._attachBtn = this._shadow.querySelector('[data-attach-btn]');
    this._submitBtn = this._shadow.querySelector('[data-submit]');
    this._submitIcon = this._shadow.querySelector('[data-submit-icon]');

    this._textarea.addEventListener('input', () => {
      this._autoResize();
      this._syncTelemetry();
      this.dispatchEvent(new CustomEvent('sil-prompt-input', {
        bubbles: true,
        composed: true,
        detail: { value: this.value }
      }));
    });

    this._textarea.addEventListener('paste', (e) => this._handlePaste(e));

    this._textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        this._handleActionClick();
      } else if (e.key === 'Escape' && this._menuOpen) {
        e.preventDefault();
        this._closeMenu();
      }
    });

    this._composer.addEventListener('dragover', (e) => {
      if (this.disabled || !this.allowAttachments) return;
      if (e.dataTransfer?.types?.includes('Files')) {
        e.preventDefault();
        this._composer.dataset.dragover = 'true';
      }
    });

    this._composer.addEventListener('dragleave', (e) => {
      if (!this._composer.contains(e.relatedTarget)) {
        this._composer.dataset.dragover = 'false';
      }
    });

    this._composer.addEventListener('drop', (e) => {
      this._composer.dataset.dragover = 'false';
      if (this.disabled || !this.allowAttachments) return;
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length) {
        e.preventDefault();
        this._appendFiles(files);
      }
    });

    this._attachBtn.addEventListener('click', () => {
      if (!this.disabled) this._fileInput.click();
    });

    this._fileInput.addEventListener('change', () => {
      const files = Array.from(this._fileInput.files || []);
      if (files.length) this._appendFiles(files);
      this._fileInput.value = '';
    });

    this._modelTrigger.addEventListener('click', () => {
      if (this.disabled || this.status === 'streaming' || this.status === 'submitted') return;
      this._toggleMenu();
    });

    this._modelTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (!this._menuOpen) this._openMenu();
        this._focusOption(e.key === 'ArrowUp' ? -1 : 0);
      } else if (e.key === 'Escape' && this._menuOpen) {
        e.preventDefault();
        this._closeMenu();
      }
    });

    this._modelMenu.addEventListener('keydown', (e) => {
      const opts = Array.from(this._modelMenu.querySelectorAll('[role="option"]'));
      if (!opts.length) return;
      const activeIdx = opts.indexOf(this._shadow.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        opts[(activeIdx + 1) % opts.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        opts[(activeIdx - 1 + opts.length) % opts.length]?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const opt = opts[activeIdx >= 0 ? activeIdx : 0];
        if (opt) this._selectModel(opt.dataset.value);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this._closeMenu(true);
      }
    });

    this._submitBtn.addEventListener('click', () => this._handleActionClick());
  }

  connectedCallback() {
    if (!isBrowser) return;
    document.addEventListener('pointerdown', this._onDocPointerDown);
      for (const prop of ['value', 'placeholder', 'status', 'model', 'models', 'attachments', 'allowAttachments', 'pasteThreshold', 'disabled', 'maxlength', 'submitLabel', 'stopLabel']) {
        upgradeProperty(this, prop);
      }
      this._sync();
    }

    disconnectedCallback() {
      if (!isBrowser) return;
      document.removeEventListener('pointerdown', this._onDocPointerDown);
      this._revokeUrls();
    }

    attributeChangedCallback(name, oldVal, newVal) {
      if (oldVal === newVal || !isBrowser || !this._textarea) return;
      if (name === 'value' && this._textarea.value !== (newVal ?? '')) {
        this._textarea.value = newVal ?? '';
        this._autoResize();
      }
      if (name === 'models') {
        this._modelsData = parseList(newVal);
      }
      this._sync();
    }

  get value() { return this._textarea ? this._textarea.value : (this.getAttribute('value') || ''); }
  set value(val) {
      const next = String(val ?? '');
      if (this._textarea) {
        this._textarea.value = next;
        this._autoResize();
        this._syncTelemetry();
      }
      if (next) this.setAttribute('value', next);
      else this.removeAttribute('value');
    }

  get status() {
      const s = (this.getAttribute('status') || 'idle').toLowerCase();
      return s === 'streaming' || s === 'submitted' || s === 'error' ? s : 'idle';
    }
  set status(val) { this.setAttribute('status', String(val || 'idle')); }

  get model() {
      const explicit = this.getAttribute('model');
      if (explicit) return explicit;
      const first = this._modelsData[0];
      return typeof first === 'string' ? first : (first?.value ?? first?.label ?? '');
    }
  set model(val) {
      if (val) this.setAttribute('model', String(val));
      else this.removeAttribute('model');
    }

  get models() { return this._modelsData; }
  set models(val) {
      this._modelsData = parseList(val);
      this._sync();
    }

  get attachments() { return this._attachmentsData; }
  set attachments(val) {
      this._attachmentsData = Array.isArray(val) ? val : [];
      this._renderAttachments();
    }

  get allowAttachments() { return this.getAttribute('allow-attachments') !== 'false'; }
  set allowAttachments(val) { this.setAttribute('allow-attachments', val ? 'true' : 'false'); }

  get pasteThreshold() {
      const raw = this.getAttribute('paste-threshold');
      if (raw === null || raw === '') return 240;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : 240;
    }
  set pasteThreshold(val) {
      this.setAttribute('paste-threshold', String(Math.max(0, Number(val) || 0)));
    }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { this.toggleAttribute('disabled', Boolean(val)); }

    focus(options) {
      this._textarea?.focus(options);
    }

    /** Programmatically appends a file or pasted content entry to the composer attachment strip. */
    addAttachment(entry) {
      if (!entry) return;
      if (typeof entry === 'string') {
        this._addPastedText(entry);
        return;
      }
      const normalized = entry.kind === 'paste' || typeof entry.content === 'string'
        ? {
          id: entry.id || makeAttachmentId(),
          kind: 'paste',
          name: entry.name || 'Pasted content',
          content: String(entry.content || ''),
          lines: String(entry.content || '').split(/\r?\n/).length,
          chars: String(entry.content || '').length,
          expanded: Boolean(entry.expanded)
        }
        : {
          id: entry.id || makeAttachmentId(),
          kind: 'file',
          name: entry.name || 'Attachment',
          size: entry.size || 0,
          type: entry.type || '',
          previewUrl: entry.previewUrl || '',
          file: entry.file || null
        };
      this.attachments = [...this._attachmentsData, normalized];
      this._emitAttachments();
    }

    clear() {
      this._revokeUrls();
      this.value = '';
      this.attachments = [];
      this._emitAttachments();
    }

    _revokeUrls() {
      for (const url of this._objectUrls) {
        try { URL.revokeObjectURL(url); } catch { /* ignore */ }
      }
      this._objectUrls.clear();
    }

    _appendFiles(fileList) {
      const items = fileList.map((f) => {
        let previewUrl = '';
        if (f.type?.startsWith('image/') && typeof URL?.createObjectURL === 'function') {
          previewUrl = URL.createObjectURL(f);
          this._objectUrls.add(previewUrl);
        }
        return {
          id: makeAttachmentId(),
          kind: 'file',
          name: f.name || 'Clipboard image',
          size: f.size || 0,
          type: f.type || '',
          previewUrl,
          file: f
        };
      });
      if (items.length) {
        this.attachments = [...this._attachmentsData, ...items];
        this._emitAttachments();
      }
    }

    _addPastedText(raw) {
      const clean = String(raw || '').trim();
      if (!clean) return;
      const lines = clean.split(/\r?\n/).length;
      this.attachments = [
        ...this._attachmentsData,
        {
          id: makeAttachmentId(),
          kind: 'paste',
          name: 'Pasted content',
          content: clean,
          lines,
          chars: clean.length,
          expanded: false
        }
      ];
      this._emitAttachments();
    }

    _handlePaste(e) {
      if (this.disabled || !this.allowAttachments) return;
      const cd = e.clipboardData;
      if (!cd) return;

      const files = Array.from(cd.files || []);
      if (files.length) {
        e.preventDefault();
        this._appendFiles(files);
        return;
      }

      const threshold = this.pasteThreshold;
      if (threshold <= 0) return;

      const text = cd.getData('text/plain') || '';
      const lineCount = text.split(/\r?\n/).length;
      if (text.length >= threshold || lineCount >= 5) {
        e.preventDefault();
        this._addPastedText(text);
      }
    }

    _toggleMenu() {
      if (this._menuOpen) this._closeMenu();
      else this._openMenu();
    }

    _openMenu() {
      if (!this._modelsData.length) return;
      this._menuOpen = true;
      this._modelMenu.hidden = false;
      this._modelTrigger.setAttribute('aria-expanded', 'true');
    }

    _closeMenu(restoreFocus = false) {
      this._menuOpen = false;
      this._modelMenu.hidden = true;
      this._modelTrigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) this._modelTrigger.focus();
    }

    _focusOption(index) {
      const opts = Array.from(this._modelMenu.querySelectorAll('[role="option"]'));
      if (!opts.length) return;
      const selectedIdx = opts.findIndex((o) => o.getAttribute('aria-selected') === 'true');
      const target = selectedIdx >= 0 ? opts[selectedIdx] : (index < 0 ? opts[opts.length - 1] : opts[0]);
      target?.focus();
    }

    _selectModel(next) {
      if (!next) return;
      if (next !== this.getAttribute('model')) {
        this.setAttribute('model', next);
      }
      this._closeMenu(true);
      this.dispatchEvent(new CustomEvent('sil-prompt-model-change', {
        bubbles: true,
        composed: true,
        detail: { model: this.model }
      }));
    }

    _autoResize() {
      if (!this._textarea) return;
      this._textarea.style.height = 'auto';
      this._textarea.style.height = `${Math.min(168, Math.max(28, this._textarea.scrollHeight))}px`;
    }

    _syncTelemetry() {
      if (!this._seamCount || !this._seamHint) return;
      const isBusy = this.status === 'streaming' || this.status === 'submitted';
      const len = this.value.length;
      const maxLen = this.getAttribute('maxlength');
      this._seamLive.hidden = !isBusy;
      if (!isBusy && len > 0) {
        this._seamCount.textContent = maxLen ? `${len} / ${maxLen}` : `${len} ch`;
        this._seamCount.hidden = false;
      } else {
        this._seamCount.hidden = true;
      }
      this._seamHint.hidden = isBusy;
    }

    _handleActionClick() {
      if (this.disabled) return;
      if (this.status === 'streaming' || this.status === 'submitted') {
        this.dispatchEvent(new CustomEvent('sil-prompt-stop', { bubbles: true, composed: true, detail: {} }));
        return;
      }
      const text = this.value.trim();
      const attachments = this._attachmentsData.map((a) => ({ ...a }));
      if (!text && !attachments.length) return;
      const pastedBlocks = attachments
        .filter((a) => a.kind === 'paste' && a.content)
        .map((a) => a.content);
      const fullText = [text, ...pastedBlocks].filter(Boolean).join('\n\n');

      this.dispatchEvent(new CustomEvent('sil-prompt-submit', {
        bubbles: true,
        composed: true,
      detail: { value: text || 'Review pasted content', rawValue: text, fullText, model: this.model, attachments }
      }));
    }

    _emitAttachments() {
      this.dispatchEvent(new CustomEvent('sil-prompt-attachments-change', {
        bubbles: true,
        composed: true,
        detail: { attachments: [...this._attachmentsData] }
      }));
    }

    _removeAttachment(index) {
      const target = this._attachmentsData[index];
      if (target?.previewUrl && this._objectUrls.has(target.previewUrl)) {
        try { URL.revokeObjectURL(target.previewUrl); } catch { /* ignore */ }
        this._objectUrls.delete(target.previewUrl);
      }
      this._attachmentsData = this._attachmentsData.filter((_, i) => i !== index);
      this._renderAttachments();
      this._emitAttachments();
    }

    _renderAttachments() {
      if (!this._attachmentsEl) return;
      this._attachmentsEl.querySelectorAll('.paste-card, .file-chip').forEach((n) => n.remove());
      this._attachmentsData.forEach((item, index) => {
        const isPaste = item?.kind === 'paste' || (typeof item?.content === 'string' && !item?.file);
        if (isPaste) {
          const card = document.createElement('div');
          card.className = 'paste-card';
          const expanded = Boolean(item.expanded);
          card.dataset.expanded = String(expanded);

          const head = document.createElement('div');
          head.className = 'paste-head';

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'paste-toggle';
          toggleBtn.setAttribute('aria-expanded', String(expanded));

          const iconWrap = document.createElement('span');
          iconWrap.className = 'paste-icon';
          iconWrap.setAttribute('aria-hidden', 'true');
          const icon = document.createElement('sil-icon');
          icon.setAttribute('name', 'file-text');
          icon.setAttribute('size', '13');
          iconWrap.appendChild(icon);

          const titleWrap = document.createElement('span');
          titleWrap.className = 'paste-title-wrap';
          const snippet = document.createElement('span');
          snippet.className = 'paste-snippet';
          const firstLine = String(item.content || '').split(/\r?\n/).find((l) => l.trim()) || item.name || 'Pasted content';
          snippet.textContent = firstLine.trim();
          const meta = document.createElement('span');
          meta.className = 'paste-meta';
          const lines = item.lines || String(item.content || '').split(/\r?\n/).length;
          const chars = item.chars || String(item.content || '').length;
          meta.textContent = `PASTED · ${lines} ${lines === 1 ? 'line' : 'lines'} · ${chars} ch`;
          titleWrap.append(snippet, meta);

          const chev = document.createElement('sil-icon');
          chev.setAttribute('name', expanded ? 'chevron-up' : 'chevron-down');
          chev.setAttribute('size', '12');

          toggleBtn.append(iconWrap, titleWrap, chev);
          toggleBtn.addEventListener('click', () => {
            item.expanded = !item.expanded;
            this._renderAttachments();
          });

          const remove = document.createElement('sil-button');
          remove.className = 'chip-remove';
          remove.setAttribute('variant', 'ghost');
          remove.setAttribute('size', 'sm');
          remove.setAttribute('icon', '');
          remove.setAttribute('aria-label', 'Remove pasted content');
          const rmIcon = document.createElement('sil-icon');
          rmIcon.setAttribute('slot', 'icon');
          rmIcon.setAttribute('name', 'close');
          remove.appendChild(rmIcon);
          remove.addEventListener('click', () => this._removeAttachment(index));

          head.append(toggleBtn, remove);
          card.appendChild(head);

          const body = document.createElement('div');
          body.className = 'paste-body';
          body.hidden = !expanded;
          const pre = document.createElement('pre');
          pre.className = 'paste-pre';
          pre.textContent = item.content || '';
          const foot = document.createElement('div');
          foot.className = 'paste-foot';
          const inlineBtn = document.createElement('button');
          inlineBtn.type = 'button';
          inlineBtn.className = 'paste-inline-btn';
          inlineBtn.textContent = 'Insert into prompt';
          inlineBtn.addEventListener('click', () => {
            const cur = this.value;
            this.value = cur ? `${cur}\n${item.content}` : item.content;
            this._removeAttachment(index);
            this.focus();
          });
          foot.appendChild(inlineBtn);
          body.append(pre, foot);
          card.appendChild(body);
          this._attachmentsEl.appendChild(card);
          return;
        }

        const chip = document.createElement('span');
        chip.className = 'file-chip';
        if (item?.previewUrl) {
          const img = document.createElement('img');
          img.className = 'file-thumb';
          img.src = item.previewUrl;
          img.alt = item.name || 'Image attachment';
          chip.appendChild(img);
        } else {
          const fIcon = document.createElement('sil-icon');
          fIcon.setAttribute('name', 'paperclip');
          fIcon.setAttribute('size', '12');
          chip.appendChild(fIcon);
        }
        const nameText = typeof item === 'string' ? item : (item?.name || `File ${index + 1}`);
        const nameSpan = document.createElement('span');
        nameSpan.className = 'file-name';
        nameSpan.textContent = nameText;
        chip.appendChild(nameSpan);

        const sz = formatBytes(item?.size);
        if (sz) {
          const szSpan = document.createElement('span');
          szSpan.className = 'file-size';
          szSpan.textContent = sz;
          chip.appendChild(szSpan);
        }

        const remove = document.createElement('sil-button');
        remove.className = 'chip-remove';
        remove.setAttribute('variant', 'ghost');
        remove.setAttribute('size', 'sm');
        remove.setAttribute('icon', '');
        remove.setAttribute('aria-label', `Remove ${nameText}`);
        const icon = document.createElement('sil-icon');
        icon.setAttribute('slot', 'icon');
        icon.setAttribute('name', 'close');
        remove.appendChild(icon);
        remove.addEventListener('click', () => this._removeAttachment(index));
        chip.appendChild(remove);
        this._attachmentsEl.appendChild(chip);
      });
      this._attachmentsEl.hidden = !this._attachmentsData.length;
    }

    _renderModels() {
      if (!this._modelMenu) return;
      const isBusy = this.status === 'streaming' || this.status === 'submitted';
      const disabled = this.disabled || isBusy;
      const current = this.model;
      this._modelMenu.innerHTML = '';

      if (this._modelsData.length) {
        let currentLabel = current;
        this._modelsData.forEach((entry) => {
          const val = typeof entry === 'string' ? entry : (entry?.value ?? entry?.label ?? '');
          const label = typeof entry === 'string' ? entry : (entry?.label ?? entry?.value ?? '');
          const selected = val === current;
          if (selected) currentLabel = label;

          const opt = document.createElement('div');
          opt.className = 'model-opt';
          opt.setAttribute('role', 'option');
          opt.setAttribute('tabindex', '-1');
          opt.setAttribute('aria-selected', String(selected));
          opt.dataset.value = val;

          const span = document.createElement('span');
          span.textContent = label;
          const checkWrap = document.createElement('span');
          checkWrap.className = 'model-opt-check';
          checkWrap.setAttribute('aria-hidden', 'true');
          const checkIcon = document.createElement('sil-icon');
          checkIcon.setAttribute('name', 'check');
          checkIcon.setAttribute('size', '12');
          checkWrap.appendChild(checkIcon);

          opt.append(span, checkWrap);
          opt.addEventListener('click', () => this._selectModel(val));
          this._modelMenu.appendChild(opt);
        });

        this._modelLabel.textContent = currentLabel || 'Model';
        this._modelTrigger.disabled = disabled;
        this._modelTrigger.hidden = false;
        this._modelStatic.hidden = true;
      } else {
        this._closeMenu();
        this._modelTrigger.hidden = true;
        this._staticLabel.textContent = current || 'Prompt';
        this._modelStatic.hidden = false;
      }
    }

    _sync() {
      if (!this._textarea) return;
      const isBusy = this.status === 'streaming' || this.status === 'submitted';
      const disabled = this.disabled;

      this._textarea.placeholder = this.getAttribute('placeholder') || 'Ask anything…';
      this._textarea.disabled = disabled;
      const maxLen = this.getAttribute('maxlength');
      if (maxLen) this._textarea.setAttribute('maxlength', maxLen);
      else this._textarea.removeAttribute('maxlength');
      if (this.hasAttribute('value') && this._textarea.value !== (this.getAttribute('value') ?? '')) {
        this._textarea.value = this.getAttribute('value') ?? '';
      }
      this._autoResize();

      this._attachBtn.hidden = !this.allowAttachments;
      this._attachBtn.disabled = disabled || isBusy;

      this._renderModels();
      this._syncTelemetry();

      this._submitBtn.disabled = disabled;
      const labelAttr = isBusy ? this.getAttribute('stop-label') : this.getAttribute('submit-label');
      this._submitBtn.setAttribute('aria-label', labelAttr || (isBusy ? 'Stop streaming' : 'Send prompt'));
      this._submitIcon.setAttribute('name', isBusy ? 'stop' : 'arrow-up');
      this._renderAttachments();
    }
  }

export function definePromptInput(tagName = 'sil-prompt-input') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilPromptInput);
  }
}

defineAttributeProperties(SilPromptInput, {
  "placeholder": { "attribute": "placeholder", "type": "string" },
  "maxlength": { "attribute": "maxlength", "type": "string" },
  "submitLabel": { "attribute": "submit-label", "type": "string" },
  "stopLabel": { "attribute": "stop-label", "type": "string" }
});
