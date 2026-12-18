import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-header.js
 * @description Standalone Silica UI Workspace Header (<sil-header>) Web Component (Study 09).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const HEADER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .silica-header {
    border: 1px solid var(--sil-line);
    border-radius: 16px 5px 16px 16px;
    background: var(--sil-surface);
    overflow: hidden;
    box-sizing: border-box;
  }

  .shell-top {
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
  }

  .silica-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.7px;
    color: var(--sil-text);
  }

  .silica-mark {
    display: inline-block;
    width: 18px;
    height: 22px;
    border: 1px solid var(--sil-accent);
    border-radius: 9px 2px 9px 3px;
    transform: rotate(18deg);
    position: relative;
  }

  .silica-mark::after {
    content: "";
    position: absolute;
    inset: 4px;
    border-left: 1px solid var(--sil-accent);
    border-radius: 7px;
  }

  .shell-nav {
    display: flex;
    gap: 20px;
    margin-left: auto;
  }

  .nav-btn {
    border: 0;
    background: transparent;
    font-family: var(--sil-font-family-sans);
    font-size: 12px;
    color: var(--sil-muted);
    padding: 8px 0;
    position: relative;
    cursor: pointer;
  }

  .nav-btn:hover { color: var(--sil-text); }
  .nav-btn[aria-current="page"] { color: var(--sil-text); font-weight: 550; }
  .nav-btn[aria-current="page"]::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 14px;
    height: 2px;
    background: var(--sil-accent);
  }

  .nav-btn:focus-visible,
  .shell-menu:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .shell-menu {
    display: none;
    min-height: 36px;
    padding: 0 12px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 550 11px var(--sil-font-family-sans);
    cursor: pointer;
  }

  .actions-slot {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .shell-sub {
    border-top: 1px solid var(--sil-line);
    padding: 12px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 10px;
    color: var(--sil-muted);
  }

  .shell-sub[hidden] { display: none; }
  .shell-sub span:last-child { margin-left: auto; }

  .shell-content {
    padding: 24px 20px;
    border-top: 1px solid var(--sil-line);
  }

  .shell-content[hidden] { display: none; }

  @media (max-width: 600px) {
    .shell-top { gap: 14px; }
    .shell-menu { display: inline-flex; align-items: center; margin-left: auto; }
    .shell-nav { display: none; order: 4; width: 100%; margin: 0; gap: 24px; }
    .shell-nav.open { display: flex; }
    .actions-slot { display: none; }
  }
`;

const sheet = createSheet(HEADER_CSS);

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export class SilHeader extends HTMLElementBase {
  static get observedAttributes() {
    return ['brand', 'active', 'context', 'meta', 'items'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, HEADER_CSS);
    this._items = [];
    this.shadowRoot.innerHTML = `
      <div class="silica-header" part="header">
        <header class="shell-top" part="bar">
          <div class="silica-brand" part="brand"><i class="silica-mark" aria-hidden="true"></i><span class="brand-name"></span></div>
          <button type="button" class="shell-menu" part="menu-toggle" aria-expanded="false" aria-controls="shell-nav">Menu</button>
          <nav class="shell-nav" id="shell-nav" part="nav" aria-label="Workspace navigation"></nav>
          <div class="actions-slot"><slot name="actions"></slot></div>
        </header>
        <div class="shell-sub" part="subbar">
          <span data-context></span>
          <span>/</span>
          <span data-crumb></span>
          <span data-meta></span>
        </div>
        <div class="shell-content" part="content" hidden><slot></slot></div>
      </div>
    `;

    this._menuBtn = this.shadowRoot.querySelector('.shell-menu');
    this._navEl = this.shadowRoot.querySelector('.shell-nav');
    this._contentEl = this.shadowRoot.querySelector('.shell-content');
    this._defaultSlot = this.shadowRoot.querySelector('.shell-content slot');

    this._menuBtn.addEventListener('click', () => {
      const open = this._navEl.classList.toggle('open');
      this._menuBtn.setAttribute('aria-expanded', String(open));
    });
    this._defaultSlot.addEventListener('slotchange', () => this._syncContent());
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['brand', 'active', 'context', 'meta', 'items']) upgradeProperty(this, p);
    this._render();
    this._syncContent();
  }

  attributeChangedCallback(name) {
    if (!isBrowser) return;
    if (name === 'items') {
      try {
        const parsed = JSON.parse(this.getAttribute('items') || 'null');
        if (Array.isArray(parsed)) this._items = parsed;
      } catch { /* ignore */ }
    }
    this._render();
  }

  _syncContent() {
    if (!this._contentEl) return;
    const hasNodes = this._defaultSlot.assignedNodes({ flatten: true }).some(
      (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())
    );
    this._contentEl.hidden = !hasNodes;
  }

  _render() {
    if (!this._navEl) return;
    this.shadowRoot.querySelector('.brand-name').textContent = this.brand || 'silica';
    const ctx = this.getAttribute('context') || '';
    const meta = this.getAttribute('meta') || '';
    const active = this.active || String(this._items[0] || '');

    const sub = this.shadowRoot.querySelector('.shell-sub');
    sub.hidden = !ctx && !meta;
    sub.querySelector('[data-context]').textContent = ctx;
    sub.querySelector('[data-crumb]').textContent = active;
    sub.querySelector('[data-meta]').textContent = meta;

    this._navEl.innerHTML = this._items.map((item) => {
      const label = typeof item === 'string' ? item : item.label;
      const current = label === active ? ' aria-current="page"' : '';
      return `<button type="button" class="nav-btn" data-nav="${escapeHtml(label)}"${current}>${escapeHtml(label)}</button>`;
    }).join('');

    this._navEl.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.active = btn.dataset.nav;
        this._navEl.classList.remove('open');
        this._menuBtn.setAttribute('aria-expanded', 'false');
        this.dispatchEvent(new CustomEvent('sil-header-navigate', {
          bubbles: true,
          composed: true,
          detail: { item: this.active }
        }));
      });
    });
  }

  get brand() { return this.getAttribute('brand') || 'silica'; }
  set brand(val) { this.setAttribute('brand', String(val || 'silica')); }
  get active() { return this.getAttribute('active') || ''; }
  set active(val) { this.setAttribute('active', String(val || '')); }
  get items() { return this._items; }
  set items(val) { if (Array.isArray(val)) { this._items = val; this._render(); } }
}

export function defineHeader(tagName = 'sil-header') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilHeader);
  }
}

defineAttributeProperties(SilHeader, {
  "context": {
    "attribute": "context",
    "type": "string"
  },
  "meta": {
    "attribute": "meta",
    "type": "string"
  }
});
