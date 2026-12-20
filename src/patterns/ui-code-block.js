import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-code-block.js
 * @description Minimal Silica UI Code Block (<sil-code-block>) Web Component.
 * Monospace viewer with optional filename/language header, line numbers, wrap toggle,
 * and embedded <sil-copy-button> — pairs cleanly with <sil-message> and <sil-conversation>.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';
import { renderIconSvg } from '../utils/icons.js';
import { defineCopyButton } from '../primitives/ui-copy-button.js';

const CODE_BLOCK_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    width: 100%;
    max-width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .shell {
    width: 100%;
    border: 1px solid var(--sil-line);
    border-radius: 13px 4px 13px 4px;
    background: var(--sil-surface);
    overflow: hidden;
    box-sizing: border-box;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 36px;
    padding: 5px 8px 5px 12px;
    background: var(--sil-canvas);
    border-bottom: 1px solid var(--sil-line);
    box-sizing: border-box;
  }

  .header[hidden] {
    display: none;
  }

  .meta {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .file-icon {
    display: inline-flex;
    width: 13px;
    height: 13px;
    color: var(--sil-muted);
    flex-shrink: 0;
  }

  .file-icon svg {
    width: 13px;
    height: 13px;
    display: block;
  }

  .filename {
    font: 550 11.5px/1.2 var(--sil-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    color: var(--sil-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .filename[hidden] {
    display: none;
  }

  .lang {
    display: inline-flex;
    align-items: center;
    padding: 2px 6px;
    border: 1px solid var(--sil-line);
    border-radius: 5px 2px 5px 2px;
    background: var(--sil-surface);
    color: var(--sil-muted);
    font: 600 9.5px/1.1 var(--sil-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    flex-shrink: 0;
  }

  .lang[hidden] {
    display: none;
  }

  .body {
    overflow: auto;
    max-width: 100%;
    padding: 12px 14px;
    box-sizing: border-box;
    scrollbar-width: thin;
    scrollbar-color: var(--sil-line) transparent;
  }

  .body:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: -2px;
  }

  pre {
    margin: 0;
    font: 450 12px/1.6 var(--sil-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    color: var(--sil-text);
    tab-size: 2;
  }

  code {
    font: inherit;
    display: block;
    white-space: pre;
  }

  :host([wrap]) code {
    white-space: pre-wrap;
    word-break: break-word;
  }

  .code-line {
    display: flex;
    gap: 14px;
  }

  .ln {
    min-width: 24px;
    text-align: right;
    color: var(--sil-muted);
    opacity: 0.55;
    user-select: none;
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }

  .line-text {
    flex: 1;
    min-width: 0;
  }

  .slot-host {
    display: none;
  }
`;

const codeBlockSheet = createSheet(CODE_BLOCK_CSS);

export class SilCodeBlock extends HTMLElementBase {
  static get observedAttributes() {
    return ['filename', 'language', 'code', 'line-numbers', 'wrap', 'hide-copy', 'max-height'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    defineCopyButton();
    this.attachShadow({ mode: 'open' });
    this._codeProp = null;
    this.shadowRoot.innerHTML = `
      <div class="shell" part="shell">
        <div class="header" part="header">
          <div class="meta">
            <span class="file-icon" aria-hidden="true">${renderIconSvg('terminal', { size: 13 })}</span>
            <span class="filename" part="filename" hidden></span>
            <span class="lang" part="language" hidden></span>
          </div>
          <sil-copy-button size="sm" icon-only part="copy"></sil-copy-button>
        </div>
        <div class="body" part="body" tabindex="0" role="region" aria-label="Code snippet">
          <pre><code part="code"></code></pre>
        </div>
      </div>
      <div class="slot-host"><slot></slot></div>
    `;
    applyStyles(this.shadowRoot, codeBlockSheet, CODE_BLOCK_CSS);
    this._header = this.shadowRoot.querySelector('.header');
    this._filenameEl = this.shadowRoot.querySelector('.filename');
    this._langEl = this.shadowRoot.querySelector('.lang');
    this._copyBtn = this.shadowRoot.querySelector('sil-copy-button');
    this._body = this.shadowRoot.querySelector('.body');
    this._codeEl = this.shadowRoot.querySelector('code');
    this._slot = this.shadowRoot.querySelector('.slot-host slot');
    this._slot.addEventListener('slotchange', () => this._render());
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['filename', 'language', 'code', 'lineNumbers', 'wrap', 'hideCopy', 'maxHeight']) {
      upgradeProperty(this, p);
    }
    this._render();
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._codeEl) return;
    this._render();
  }

  _resolvedCode() {
    if (this._codeProp !== null) return this._codeProp;
    if (this.hasAttribute('code')) return this.getAttribute('code') || '';
    const pre = this.querySelector('pre, code');
    return (pre ? pre.textContent : this.textContent) || '';
  }

  _render() {
    const filename = this.filename;
    const language = this.language;
    const hideCopy = this.hideCopy;
    const codeText = this._resolvedCode().replace(/^\n+|\n+$/g, '');

    this._filenameEl.textContent = filename;
    this._filenameEl.hidden = !filename;
    this._langEl.textContent = language;
    this._langEl.hidden = !language;
    this._copyBtn.hidden = hideCopy;
    this._copyBtn.setAttribute('value', codeText);
    this._header.hidden = !filename && !language && hideCopy;

    const regionLabel = filename ? `Code snippet: ${filename}` : language ? `${language} code snippet` : 'Code snippet';
    this._body.setAttribute('aria-label', regionLabel);
    const maxH = this.maxHeight;
    this._body.style.maxHeight = maxH || '';

    this._codeEl.replaceChildren();
    if (this.lineNumbers) {
      const lines = codeText.split('\n');
      lines.forEach((line, idx) => {
        const row = document.createElement('span');
        row.className = 'code-line';
        const ln = document.createElement('span');
        ln.className = 'ln';
        ln.setAttribute('aria-hidden', 'true');
        ln.textContent = String(idx + 1);
        const txt = document.createElement('span');
        txt.className = 'line-text';
        txt.textContent = line || ' ';
        row.appendChild(ln);
        row.appendChild(txt);
        this._codeEl.appendChild(row);
      });
    } else {
      this._codeEl.textContent = codeText;
    }
  }

  get filename() { return this.getAttribute('filename') || ''; }
  set filename(val) { val == null || val === '' ? this.removeAttribute('filename') : this.setAttribute('filename', String(val)); }

  get language() { return this.getAttribute('language') || ''; }
  set language(val) { val == null || val === '' ? this.removeAttribute('language') : this.setAttribute('language', String(val)); }

  get code() { return this._resolvedCode(); }
  set code(val) {
    this._codeProp = val == null ? null : String(val);
    if (this._codeEl) this._render();
  }

  get lineNumbers() { return this.hasAttribute('line-numbers'); }
  set lineNumbers(val) { val ? this.setAttribute('line-numbers', '') : this.removeAttribute('line-numbers'); }

  get wrap() { return this.hasAttribute('wrap'); }
  set wrap(val) { val ? this.setAttribute('wrap', '') : this.removeAttribute('wrap'); }

  get hideCopy() { return this.hasAttribute('hide-copy'); }
  set hideCopy(val) { val ? this.setAttribute('hide-copy', '') : this.removeAttribute('hide-copy'); }

  get maxHeight() { return this.getAttribute('max-height') || ''; }
  set maxHeight(val) { val == null || val === '' ? this.removeAttribute('max-height') : this.setAttribute('max-height', String(val)); }
}

export function defineCodeBlock(tagName = 'sil-code-block') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilCodeBlock);
  }
}

defineAttributeProperties(SilCodeBlock, {
  "filename": { "attribute": "filename", "type": "string" },
  "language": { "attribute": "language", "type": "string" },
  "code": { "attribute": "code", "type": "string" },
  "lineNumbers": { "attribute": "line-numbers", "type": "boolean" },
  "wrap": { "attribute": "wrap", "type": "boolean" },
  "hideCopy": { "attribute": "hide-copy", "type": "boolean" },
  "maxHeight": { "attribute": "max-height", "type": "string" }
});
