/**
 * @file ui-table.js
 * @description Standalone Silica UI table / data-table / grouped-table (<sil-table>) Web Component.
 * Supports object arrays (`data`/`rows`), simple or rich `columns` schemas, grouped datasets,
 * sorting, searching, column filtering, multi-row selection, compact/striped/sticky-header modes,
 * pagination, and semantic light-DOM `<table>` progressive enhancement.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';
import { sanitizeUrl } from '../utils/url-policy.js';
import { defineDropdown } from './ui-dropdown.js';
import { definePagination } from './ui-pagination.js';

const TABLE_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    width: 100%;
    max-width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  :host([full-width]) {
    width: 100%;
  }

  .table-title {
    margin: 0 0 8px;
    padding: 0 2px;
    color: var(--sil-text);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.35;
  }

  .table-title[hidden] {
    display: none;
  }

  .table-shell {
    width: 100%;
    border: 1px solid var(--sil-line);
    border-radius: 15px 5px 15px 5px;
    overflow: visible;
    background: var(--sil-surface);
    box-sizing: border-box;
  }

  .table-toolbar {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-bottom: 0;
    border-radius: 14px 4px 0 0;
    background: var(--sil-surface);
    flex-wrap: wrap;
  }

  .table-toolbar[hidden] {
    display: none;
  }

  .table-search {
    flex: 1;
    min-width: 140px;
    height: 34px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: 9px 3px 9px 3px;
    color: var(--sil-text);
    padding: 0 10px;
    font: 12px/1.4 var(--sil-font-family-sans);
    box-sizing: border-box;
  }

  .table-search::placeholder {
    color: var(--sil-muted);
  }

  .table-search:focus-visible,
  .filter-select:focus-visible,
  .density-btn:focus-visible,
  .page-btn:focus-visible,
  .sort-btn:focus-visible,
  .table-scroll:focus-visible,
  input[type="checkbox"]:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .table-scroll:focus-visible {
    outline-offset: -3px;
  }

  .filter-select {
    min-width: 132px;
    max-width: 180px;
    flex-shrink: 0;
  }

  .filter-select[hidden] {
    display: none;
  }

  .density-btn,
  .page-btn {
    min-width: 34px;
    min-height: 34px;
    border: 1px solid var(--sil-line);
    border-radius: 8px 3px 8px 3px;
    background: var(--sil-surface);
    color: var(--sil-muted);
    font: 11px var(--sil-font-family-sans);
    padding: 0 10px;
    cursor: pointer;
    box-sizing: border-box;
  }

  .density-btn[aria-pressed="true"] {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
    border-color: var(--sil-accent);
  }

  .page-btn {
    min-height: 30px;
    font-size: 11px;
    color: var(--sil-text);
  }

  .page-btn:hover:not(:disabled),
  .density-btn:hover:not(:disabled) {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .page-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .table-selection {
    color: var(--sil-muted);
    font-size: 11px;
    line-height: 1.4;
    white-space: nowrap;
  }

  .table-selection[hidden] {
    display: none;
  }

  .table-scroll {
    overflow: auto;
    max-width: 100%;
    scrollbar-width: thin;
    scrollbar-color: var(--sil-line) transparent;
  }

  .s-table {
    border-collapse: separate;
    border-spacing: 0;
    width: 100%;
    table-layout: auto;
    font-size: 12px;
    line-height: 1.45;
    text-align: left;
    font-variant-numeric: tabular-nums;
  }

  .s-table caption {
    padding: 12px 16px 8px;
    text-align: left;
    background: transparent;
    color: var(--sil-text);
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    border-bottom: 0;
  }

  .s-table thead th {
    height: 38px;
    padding: 8px 16px;
    background: var(--sil-accent);
    color: var(--sil-on-accent);
    font-size: 11px;
    font-weight: 600;
    text-align: left;
    white-space: nowrap;
    border-bottom: 0;
    box-sizing: border-box;
  }

  :host([sticky-header]) .s-table thead th,
  .table-shell.sticky-head .s-table thead th {
    position: sticky;
    top: 0;
    background: var(--sil-accent);
    color: var(--sil-on-accent);
    z-index: 2;
  }

  .s-table tbody th[scope="row"],
  .s-table tbody td {
    height: 44px;
    padding: 10px 16px;
    background: transparent;
    color: var(--sil-text);
    font-size: 12px;
    font-weight: 400;
    border-bottom: 0;
    text-align: left;
    vertical-align: middle;
    box-sizing: border-box;
  }

  .s-table tbody th[scope="row"] {
    font-weight: 500;
  }

  .s-table tbody tr:last-child th,
  .s-table tbody tr:last-child td {
    border-bottom: 0;
  }

  .s-table tbody tr:nth-child(odd) {
    background: var(--sil-surface);
  }

  .s-table tbody tr:nth-child(even) {
    background: var(--sil-canvas);
  }

  .s-table tbody tr:hover {
    background: color-mix(in srgb, var(--sil-accent) 6%, var(--sil-surface));
  }

  .s-table tbody tr.clickable-row {
    cursor: pointer;
  }

  .s-table tbody tr.selected-row,
  .s-table tbody tr.selected-row th,
  .s-table tbody tr.selected-row td {
    background: var(--sil-accent-soft);
  }

  .s-table .align-right,
  .s-table .numeric,
  .s-table thead .numeric,
  .s-table tbody .numeric,
  .s-table tfoot .numeric {
    text-align: right;
    white-space: nowrap;
  }

  .s-table .align-center {
    text-align: center;
  }

  .s-table .nowrap {
    white-space: nowrap;
  }

  .s-table .cell-stack {
    display: inline-flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .s-table .cell-sub {
    font-size: 11px;
    color: var(--sil-muted);
    line-height: 1.35;
  }

  .s-table .cell-link {
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid var(--sil-line);
    transition: color 120ms ease, border-color 120ms ease;
  }

  .s-table .cell-link:hover {
    color: var(--sil-accent);
    border-bottom-color: var(--sil-accent);
  }

  .s-table .cell-link:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
    border-radius: 3px;
  }

  .s-table .selection-cell,
  .s-table thead .selection-cell,
  .s-table tbody .selection-cell {
    width: 38px;
    min-width: 38px;
    padding: 0 4px 0 14px;
    vertical-align: middle;
  }

  .s-table input[type="checkbox"] {
    accent-color: var(--sil-accent);
    display: block;
    margin: 0;
    width: 15px;
    height: 15px;
    cursor: pointer;
  }

  .s-table thead input[type="checkbox"] {
    accent-color: var(--sil-on-accent);
  }

  .sort-btn {
    padding: 0;
    display: inline-flex;
    gap: 5px;
    align-items: center;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 11px;
    font-weight: 600;
    min-height: 22px;
    line-height: 1.4;
    cursor: pointer;
  }

  .sort-btn:focus-visible {
    outline: 2px solid var(--sil-on-accent);
    outline-offset: 2px;
    border-radius: 3px;
  }

  .s-table .numeric .sort-btn,
  .s-table .align-right .sort-btn {
    flex-direction: row-reverse;
  }

  .s-table .group-label th {
    background: var(--sil-table-group);
    color: var(--sil-muted);
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.3px;
    padding: 8px 14px;
    border-bottom: 1px solid var(--sil-table-rule);
  }

  .s-table tbody + tbody tr.group-label th {
    border-top: 1px solid var(--sil-table-rule);
  }

  .s-table tfoot th,
  .s-table tfoot td {
    height: 42px;
    padding: 10px 16px;
    background: var(--sil-canvas);
    font-size: 12px;
    color: var(--sil-text);
    font-weight: 550;
    border-top: 0;
    border-bottom: 0;
    box-sizing: border-box;
  }

  .s-table tfoot th {
    text-align: left;
  }

  .s-table tfoot td {
    text-align: right;
  }

  .s-table tfoot tr:last-child > :first-child {
    border-bottom-left-radius: 4px;
  }

  .s-table tfoot tr:last-child > :last-child {
    border-bottom-right-radius: 14px;
  }

  .table-shell:has(.table-footer[hidden]) .s-table:not(:has(tfoot)) tbody tr:last-child > :first-child {
    border-bottom-left-radius: 4px;
  }

  .table-shell:has(.table-footer[hidden]) .s-table:not(:has(tfoot)) tbody tr:last-child > :last-child {
    border-bottom-right-radius: 14px;
  }

  .table-shell:has(.table-toolbar[hidden]) .s-table:not(:has(caption)) thead tr:first-child > :first-child {
    border-top-left-radius: 14px;
  }

  .table-shell:has(.table-toolbar[hidden]) .s-table:not(:has(caption)) thead tr:first-child > :last-child {
    border-top-right-radius: 4px;
  }

  .table-shell.compact .s-table thead th {
    height: 32px;
    padding: 6px 12px;
  }

  .table-shell.compact .s-table tbody th[scope="row"],
  .table-shell.compact .s-table tbody td {
    height: 34px;
    padding: 5px 12px;
  }

  .table-shell.compact .s-table .selection-cell {
    padding: 0 4px 0 12px;
  }

  .status-badge {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    border: 1px solid var(--sil-line);
    border-radius: 7px 2px 7px 2px;
    padding: 2px 7px;
    white-space: nowrap;
    font-size: 10px;
    line-height: 1.4;
    color: var(--sil-muted);
    background: transparent;
  }

  .status-badge::before {
    content: "";
    width: 3px;
    height: 9px;
    border-radius: 2px;
    background: currentColor;
    flex-shrink: 0;
  }

  .status-badge.success { color: var(--success); }
  .status-badge.warning { color: var(--warning); }
  .status-badge.danger { color: var(--danger); }
  .status-badge.info { color: var(--sil-accent); }

  .loading-bar {
    display: block;
    height: 10px;
    border-radius: 4px;
    background: linear-gradient(90deg, var(--sil-table-group) 0%, var(--sil-line) 50%, var(--sil-table-group) 100%);
    background-size: 200% 100%;
    animation: sil-table-pulse 1.4s ease infinite;
  }

  @keyframes sil-table-pulse {
    0% { background-position: 100% 0; }
    100% { background-position: -100% 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .loading-bar {
      animation: none;
    }
  }

  .empty-cell {
    text-align: center !important;
    padding: 32px 16px !important;
    color: var(--sil-muted) !important;
    height: auto !important;
  }

  .empty-cell svg {
    width: 52px;
    height: 40px;
    color: var(--sil-muted);
    margin: 0 auto 12px;
    display: block;
  }

  .empty-cell strong {
    display: block;
    font-size: 13px;
    font-weight: 550;
    color: var(--sil-text);
  }

  .empty-cell p {
    font-size: 12px;
    color: var(--sil-muted);
    margin: 6px auto 14px;
    max-width: 280px;
    line-height: 1.55;
  }

  .reset-btn {
    min-height: 34px;
    padding: 0 12px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font-family: var(--sil-font-family-sans);
    font-size: 11px;
    font-weight: 550;
    cursor: pointer;
  }

  .reset-btn:hover {
    background: var(--sil-accent-soft);
    border-color: var(--sil-muted);
  }

  .reset-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .table-footer {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 16px;
    border-top: 1px solid var(--sil-line);
    border-radius: 0 0 14px 4px;
    font-size: 11px;
    color: var(--sil-muted);
    background: transparent;
    flex-wrap: wrap;
  }

  .table-footer[hidden] {
    display: none;
  }

  .table-pagination {
    margin-left: auto;
  }

  .table-pagination[hidden] {
    display: none;
  }

  .result-count[hidden] {
    display: none;
  }

  @media (max-width: 500px) {
    .table-toolbar,
    .table-footer {
      padding: 10px;
    }
    .table-search {
      flex-basis: 100%;
      font-size: 16px;
    }
    .s-table thead th,
    .s-table tbody td,
    .s-table tbody th[scope="row"],
    .s-table tfoot th,
    .s-table tfoot td {
      padding-left: 10px;
      padding-right: 10px;
      font-size: 11px;
    }
  }
`;

const tableSheet = createSheet(TABLE_CSS);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeHref(href) {
  return sanitizeUrl(href, {
    allowedSchemes: ['https:', 'http:', 'mailto:', 'tel:'],
    allowRelative: true,
  });
}

function parseJsonAttr(el, attr) {
  const raw = el.getAttribute(attr);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function parseColumnsAttr(el) {
  const raw = el.getAttribute('columns');
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
}

function parseIdListAttr(el, attr) {
  const raw = el.getAttribute(attr);
  if (!raw) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
}

function formatHeaderLabel(key) {
  const str = String(key || '').trim();
  if (!str) return '';
  const spaced = str
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

const SAFE_CSS_LENGTH_RE = /^(?:\d+(?:\.\d+)?(?:px|em|rem|%|vw|vh|vmin|vmax|ch|ex|cm|mm|in|pt|pc)?|auto|min-content|max-content|fit-content)$/i;

function toCssLength(val) {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'number') {
    return Number.isFinite(val) && val >= 0 ? `${val}px` : '';
  }
  const s = String(val).trim();
  if (!SAFE_CSS_LENGTH_RE.test(s)) return '';
  return /^\d+(\.\d+)?$/.test(s) ? `${s}px` : s;
}

export class SilTable extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'caption',
      'aria-label',
      'searchable',
      'sortable',
      'selectable',
      'paginated',
      'page-size',
      'page',
      'compact',
      'striped',
      'full-width',
      'sticky-header',
      'max-height',
      'loading',
      'filter-column',
      'filter-label',
      'filter',
      'search',
      'sort-by',
      'sort-dir',
      'row-key',
      'selected-ids',
      'empty-text',
      'empty-heading',
      'empty-description',
      'empty-action',
      'columns',
      'rows',
      'data',
      'groups',
      'footer'
    ];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    defineDropdown();
    definePagination();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <div class="table-title" part="title" hidden></div>
      <div class="table-shell" part="shell">
        <div class="table-toolbar" part="toolbar" hidden>
          <input class="table-search" part="search" type="search" placeholder="Search..." aria-label="Search table">
          <sil-select class="filter-select" part="filter" size="sm" aria-label="Filter rows" hidden></sil-select>
          <button type="button" class="density-btn" part="density" aria-pressed="false">Compact</button>
        </div>
        <div class="table-scroll" part="scroll" tabindex="0" role="region" aria-label="Data table">
          <table class="s-table" part="table"></table>
        </div>
        <div class="table-footer" part="footer" hidden>
          <span class="table-selection" part="selection" role="status" hidden>No rows selected</span>
          <span class="result-count"></span>
          <sil-pagination class="table-pagination" part="pagination" size="sm" hidden></sil-pagination>
        </div>
      </div>
    `;
    applyStyles(this.shadowRoot, tableSheet, TABLE_CSS);

    this._columns = [];
    this._rows = [];
    this._groups = null;
    this._footer = null;
    this._query = '';
    this._filterVal = 'all';
    this._sortKey = '';
    this._sortAsc = true;
    this._page = 0;
    this._selectedIds = new Set();

    this._titleEl = this.shadowRoot.querySelector('.table-title');
    this._shell = this.shadowRoot.querySelector('.table-shell');
    this._toolbar = this.shadowRoot.querySelector('.table-toolbar');
    this._searchInput = this.shadowRoot.querySelector('.table-search');
    this._filterSelect = this.shadowRoot.querySelector('.filter-select');
    this._densityBtn = this.shadowRoot.querySelector('.density-btn');
    this._selectionBar = this.shadowRoot.querySelector('.table-selection');
    this._scrollEl = this.shadowRoot.querySelector('.table-scroll');
    this._tableEl = this.shadowRoot.querySelector('.s-table');
    this._footerEl = this.shadowRoot.querySelector('.table-footer');
    this._resultCountEl = this.shadowRoot.querySelector('.result-count');
    this._paginationEl = this.shadowRoot.querySelector('.table-pagination');

    this._bindControls();
  }

  _bindControls() {
    this._searchInput.addEventListener('input', () => {
      this._query = this._searchInput.value;
      this._page = 0;
      this._renderBodyAndFooter();
      this.dispatchEvent(new CustomEvent('sil-table-filter', {
        bubbles: true,
        composed: true,
        detail: { query: this._query, filter: this._filterVal }
      }));
    });

    this._filterSelect.addEventListener('change', () => {
      this._filterVal = this._filterSelect.value;
      this._page = 0;
      this._renderBodyAndFooter();
      this.dispatchEvent(new CustomEvent('sil-table-filter', {
        bubbles: true,
        composed: true,
        detail: { query: this._query, filter: this._filterVal }
      }));
    });

    this._densityBtn.addEventListener('click', () => {
      this.compact = !this.compact;
    });

    this._paginationEl.addEventListener('sil-page-change', (e) => {
      const next = Math.max(1, Number(e.detail?.page) || 1);
      this._page = next - 1;
      this._renderBodyAndFooter();
      this.dispatchEvent(new CustomEvent('sil-table-page', {
        bubbles: true,
        composed: true,
        detail: { page: this._page + 1 }
      }));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of [
      'columns', 'rows', 'data', 'groups', 'footer', 'caption',
      'searchable', 'sortable', 'selectable', 'paginated', 'compact',
      'striped', 'fullWidth', 'stickyHeader', 'maxHeight', 'loading',
      'pageSize', 'page', 'filterColumn', 'filterLabel', 'filter',
      'search', 'sortBy', 'sortDir', 'rowKey', 'selectedIds', 'emptyText'
    ]) {
      upgradeProperty(this, prop);
    }
    this._syncFromLightDom();
    this._renderAll();
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (!isBrowser || !this._tableEl) return;
    if (name === 'columns') {
      const parsed = parseColumnsAttr(this);
      if (Array.isArray(parsed)) this._columns = parsed;
    } else if (name === 'rows' || name === 'data') {
      const parsed = parseJsonAttr(this, name);
      if (Array.isArray(parsed)) {
        this._rows = parsed;
        this._groups = null;
      }
    } else if (name === 'groups') {
      const parsed = parseJsonAttr(this, 'groups');
      if (Array.isArray(parsed)) this._groups = parsed;
    } else if (name === 'footer') {
      const parsed = parseJsonAttr(this, 'footer');
      if (parsed) this._footer = parsed;
    } else if (name === 'search') {
      this._query = newVal ?? '';
      if (this._searchInput) this._searchInput.value = this._query;
      this._page = 0;
    } else if (name === 'filter') {
      this._filterVal = newVal || 'all';
      this._page = 0;
    } else if (name === 'sort-by') {
      this._sortKey = newVal || '';
    } else if (name === 'sort-dir') {
      this._sortAsc = newVal !== 'desc' && newVal !== 'descending';
    } else if (name === 'page') {
      this._page = Math.max(0, (Math.floor(Number(newVal) || 1)) - 1);
    } else if (name === 'selected-ids') {
      this._selectedIds = new Set(parseIdListAttr(this, 'selected-ids'));
    } else if (name === 'compact') {
      this._syncDensity();
      return;
    }
    this._renderAll();
  }

  /** Re-parses light-DOM <table> markup if its HTML changed after mount. */
  refresh() {
    this._syncFromLightDom(true);
    this._renderAll();
  }

  _syncFromLightDom(force = false) {
    if (!force && (this._rows.length || (this._groups && this._groups.length))) return;
    const rawTable = this.querySelector('table');
    if (!rawTable) return;
    const cap = rawTable.querySelector('caption');
    if (cap && !this.hasAttribute('caption')) {
      this.setAttribute('caption', cap.textContent.trim());
    }
    const headers = [...rawTable.querySelectorAll('thead th')];
    if (headers.length && (force || !this._columns.length)) {
      this._columns = headers.map((th, i) => ({
        key: th.dataset.key || `c${i}`,
        label: th.textContent.trim(),
        numeric: th.classList.contains('numeric') || th.dataset.align === 'right',
        align: th.dataset.align || (th.classList.contains('numeric') ? 'right' : 'left'),
        width: th.dataset.width || '',
        sortable: th.hasAttribute('data-sort') ? th.dataset.sort !== 'false' : undefined,
        rowHeader: i === 0
      }));
    }
    const bodies = [...rawTable.querySelectorAll('tbody')];
    if (bodies.length > 1 || rawTable.querySelector('tr.group-label')) {
      this._groups = bodies.map((tb) => {
        const grpRow = tb.querySelector('tr.group-label th, tr[data-group] th');
        const rows = [...tb.querySelectorAll('tr:not(.group-label):not([data-group])')].map((tr, ri) => {
          const obj = { _id: `${tb.rowIndex ?? 0}-${ri}` };
          const cells = [...tr.children];
          this._columns.forEach((col, ci) => {
            const cell = cells[ci];
            if (!cell) return;
            const badge = cell.querySelector('.status-badge, sil-badge');
            if (badge) {
              obj[col.key] = {
                badge: badge.textContent.trim(),
                tone: badge.getAttribute('variant') || ['success', 'warning', 'danger', 'info'].find((c) => badge.classList.contains(c)) || ''
              };
            } else {
              obj[col.key] = cell.textContent.trim();
            }
          });
          return obj;
        });
        return { label: grpRow ? grpRow.textContent.trim() : '', rows };
      });
    } else {
      const trs = [...rawTable.querySelectorAll('tbody tr')];
      this._rows = trs.map((tr, ri) => {
        const obj = { _id: String(ri) };
        const cells = [...tr.children];
        this._columns.forEach((col, ci) => {
          const cell = cells[ci];
          if (!cell) return;
          const badge = cell.querySelector('.status-badge, sil-badge');
          if (badge) {
            obj[col.key] = {
              badge: badge.textContent.trim(),
              tone: badge.getAttribute('variant') || ['success', 'warning', 'danger', 'info'].find((c) => badge.classList.contains(c)) || ''
            };
          } else {
            obj[col.key] = cell.textContent.trim();
          }
        });
        return obj;
      });
    }

    const tfootTr = rawTable.querySelector('tfoot tr');
    if (tfootTr) {
      this._footer = [...tfootTr.children].map((cell) => ({
        text: cell.textContent.trim(),
        colspan: Number(cell.getAttribute('colspan')) || 1,
        numeric: cell.classList.contains('numeric') || cell.tagName === 'TD',
        isHeader: cell.tagName === 'TH'
      }));
    }
    rawTable.hidden = true;
  }

  _syncDensity() {
    const on = this.compact;
    this._shell.classList.toggle('compact', on);
    this._densityBtn.setAttribute('aria-pressed', String(on));
  }

  get columns() { return this._columns; }
  set columns(val) {
    this._columns = Array.isArray(val)
      ? val
      : typeof val === 'string'
        ? val.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    if (isBrowser && this._tableEl) this._renderAll();
  }

  get rows() { return this._rows; }
  set rows(val) {
    this._rows = Array.isArray(val) ? val : [];
    this._groups = null;
    this._page = 0;
    if (isBrowser && this._tableEl) this._renderAll();
  }

  /** Alias for `rows` so `<sil-table data="...">` or `table.data = [...]` works directly. */
  get data() { return this._rows; }
  set data(val) { this.rows = val; }

  get groups() { return this._groups; }
  set groups(val) {
    this._groups = Array.isArray(val) ? val : null;
    this._page = 0;
    if (isBrowser && this._tableEl) this._renderAll();
  }

  get footer() { return this._footer; }
  set footer(val) {
    this._footer = val;
    if (isBrowser && this._tableEl) this._renderAll();
  }

  get caption() { return this.getAttribute('caption') || ''; }
  set caption(val) {
    if (val == null || val === '') this.removeAttribute('caption');
    else this.setAttribute('caption', String(val));
  }

  get searchable() { return this.hasAttribute('searchable'); }
  set searchable(val) { val ? this.setAttribute('searchable', '') : this.removeAttribute('searchable'); }

  get sortable() { return this.hasAttribute('sortable'); }
  set sortable(val) { val ? this.setAttribute('sortable', '') : this.removeAttribute('sortable'); }

  get selectable() { return this.hasAttribute('selectable'); }
  set selectable(val) { val ? this.setAttribute('selectable', '') : this.removeAttribute('selectable'); }

  get paginated() { return this.hasAttribute('paginated'); }
  set paginated(val) { val ? this.setAttribute('paginated', '') : this.removeAttribute('paginated'); }

  get compact() { return this.hasAttribute('compact'); }
  set compact(val) { val ? this.setAttribute('compact', '') : this.removeAttribute('compact'); }

  get striped() { return this.hasAttribute('striped'); }
  set striped(val) { val ? this.setAttribute('striped', '') : this.removeAttribute('striped'); }

  get fullWidth() { return this.hasAttribute('full-width'); }
  set fullWidth(val) { val ? this.setAttribute('full-width', '') : this.removeAttribute('full-width'); }

  get stickyHeader() { return this.hasAttribute('sticky-header'); }
  set stickyHeader(val) { val ? this.setAttribute('sticky-header', '') : this.removeAttribute('sticky-header'); }

  get maxHeight() { return this.getAttribute('max-height') || ''; }
  set maxHeight(val) {
    if (val == null || val === '') this.removeAttribute('max-height');
    else this.setAttribute('max-height', String(val));
  }

  get loading() { return this.hasAttribute('loading'); }
  set loading(val) { val ? this.setAttribute('loading', '') : this.removeAttribute('loading'); }

  get pageSize() { return Math.max(1, Number(this.getAttribute('page-size')) || 4); }
  set pageSize(val) { this.setAttribute('page-size', String(Math.max(1, Number(val) || 4))); }

  get page() { return this._page + 1; }
  set page(val) {
    const p = Math.max(1, Math.floor(Number(val) || 1));
    this._page = p - 1;
    if (isBrowser && this._tableEl) this._renderBodyAndFooter();
  }

  get search() { return this._query; }
  set search(val) {
    this._query = val == null ? '' : String(val);
    this._page = 0;
    if (this._searchInput) this._searchInput.value = this._query;
    if (isBrowser && this._tableEl) this._renderBodyAndFooter();
  }

  get filter() { return this._filterVal; }
  set filter(val) {
    this._filterVal = val ? String(val) : 'all';
    this._page = 0;
    if (this._filterSelect) this._filterSelect.value = this._filterVal;
    if (isBrowser && this._tableEl) this._renderBodyAndFooter();
  }

  get sortBy() { return this._sortKey; }
  set sortBy(val) {
    this._sortKey = val ? String(val) : '';
    if (isBrowser && this._tableEl) this._renderBodyAndFooter();
  }

  get sortDir() { return this._sortAsc ? 'asc' : 'desc'; }
  set sortDir(val) {
    this._sortAsc = val !== 'desc' && val !== 'descending';
    if (isBrowser && this._tableEl) this._renderBodyAndFooter();
  }

  get rowKey() { return this.getAttribute('row-key') || 'id'; }
  set rowKey(val) {
    if (val == null || val === '') this.removeAttribute('row-key');
    else this.setAttribute('row-key', String(val));
  }

  get filterColumn() { return this.getAttribute('filter-column') || ''; }
  set filterColumn(val) {
    if (val == null || val === '') this.removeAttribute('filter-column');
    else this.setAttribute('filter-column', String(val));
  }

  get filterLabel() { return this.getAttribute('filter-label') || 'All'; }
  set filterLabel(val) { this.setAttribute('filter-label', String(val || 'All')); }

  get emptyText() { return this.getAttribute('empty-text') || 'No matching rows.'; }
  set emptyText(val) { this.setAttribute('empty-text', String(val || 'No matching rows.')); }

  get selectedIds() { return [...this._selectedIds]; }
  set selectedIds(val) {
    const next = Array.isArray(val) ? val.map(String) : [];
    this._selectedIds = new Set(next);
    if (isBrowser && this._tableEl) this._renderBodyAndFooter();
  }

  get selectedRows() {
    return this._rows.filter((r, i) => this._selectedIds.has(this._rowId(r, i)));
  }

  /** Programmatically sorts by column key. */
  sort(key, direction) {
    if (!key) return;
    if (direction === 'asc' || direction === 'ascending') this._sortAsc = true;
    else if (direction === 'desc' || direction === 'descending') this._sortAsc = false;
    else if (this._sortKey === key) this._sortAsc = !this._sortAsc;
    else this._sortAsc = true;
    this._sortKey = key;
    this._renderBodyAndFooter();
  }

  /** Clears active search query and dropdown filter. */
  clearFilters() {
    this._query = '';
    this._filterVal = 'all';
    if (this._searchInput) this._searchInput.value = '';
    if (this._filterSelect) this._filterSelect.value = 'all';
    this._page = 0;
    this._renderBodyAndFooter();
  }

  /** Clears all row selections. */
  clearSelection() {
    this._selectedIds.clear();
    this._renderBodyAndFooter();
    this._emitSelect();
  }

  /** Selects all rows in the dataset. */
  selectAll() {
    this._rows.forEach((row, idx) => this._selectedIds.add(this._rowId(row, idx)));
    this._renderBodyAndFooter();
    this._emitSelect();
  }

  _normalizedColumns() {
    if (Array.isArray(this._columns) && this._columns.length) {
      return this._columns.map((col, idx) => {
        if (typeof col === 'string') {
          return { key: col, label: formatHeaderLabel(col), rowHeader: idx === 0 };
        }
        const key = String(col.key ?? col.field ?? `c${idx}`);
        const align = col.align || (col.numeric ? 'right' : 'left');
        return {
          ...col,
          key,
          label: col.label ?? col.header ?? formatHeaderLabel(key),
          numeric: Boolean(col.numeric || col.type === 'number' || align === 'right'),
          align,
          rowHeader: col.rowHeader ?? idx === 0
        };
      });
    }

    const sampleRow = this._rows[0] || this._groups?.[0]?.rows?.[0];
    if (!sampleRow || typeof sampleRow !== 'object' || Array.isArray(sampleRow)) return [];

    return Object.keys(sampleRow)
      .filter((k) => !k.startsWith('_'))
      .map((key, idx) => {
        const val = sampleRow[key];
        const numeric = typeof val === 'number';
        return {
          key,
          label: formatHeaderLabel(key),
          numeric,
          align: numeric ? 'right' : 'left',
          rowHeader: idx === 0
        };
      });
  }

  _rowId(row, idx) {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      const rk = this.rowKey;
      if (rk && row[rk] !== undefined) return String(row[rk]);
      if (row.id !== undefined) return String(row.id);
      if (row._id !== undefined) return String(row._id);
    }
    return String(idx);
  }

  _readCellValue(row, col, colIndex) {
    if (Array.isArray(row)) return row[colIndex];
    if (row && typeof row === 'object') return row[col.key];
    return '';
  }

  _cellText(val, row, col) {
    if (typeof col?.formatter === 'function') {
      const out = col.formatter(val, row, col);
      if (out && typeof out === 'object') return String(out.label ?? out.badge ?? out.text ?? '');
      return String(out ?? '');
    }
    if (val === true) return 'Yes';
    if (val === false) return 'No';
    if (val && typeof val === 'object') {
      return [val.label ?? val.badge ?? val.text ?? '', val.subtext ?? ''].filter(Boolean).join(' ');
    }
    return String(val ?? '');
  }

  _formatCell(val, row, col) {
    const formatted = typeof col?.formatter === 'function' ? col.formatter(val, row, col) : val;
    if (formatted && typeof formatted === 'object' && 'badge' in formatted) {
      const tone = ['success', 'warning', 'danger', 'info'].includes(formatted.tone) ? ` ${formatted.tone}` : '';
      return `<span class="status-badge${tone}">${escapeHtml(formatted.badge)}</span>`;
    }
    if (formatted && typeof formatted === 'object' && ('text' in formatted || 'label' in formatted)) {
      const main = escapeHtml(formatted.label ?? formatted.text ?? '');
      const href = sanitizeHref(formatted.href);
      const primary = href ? `<a class="cell-link" href="${escapeHtml(href)}">${main}</a>` : main;
      if (formatted.subtext) {
        return `<span class="cell-stack"><span>${primary}</span><span class="cell-sub">${escapeHtml(formatted.subtext)}</span></span>`;
      }
      return primary;
    }
    if (formatted === true) return 'Yes';
    if (formatted === false) return 'No';
    return escapeHtml(formatted ?? '');
  }

  _buildColGroup(cols) {
    const colGroup = document.createElement('colgroup');
    if (this.selectable) {
      const selCol = document.createElement('col');
      selCol.className = 'selection-col';
      selCol.style.width = '38px';
      colGroup.appendChild(selCol);
    }
    for (const c of cols) {
      const col = document.createElement('col');
      const w = toCssLength(c.width);
      const minW = toCssLength(c.minWidth);
      const maxW = toCssLength(c.maxWidth);
      if (w) col.style.width = w;
      else if (c.numeric) col.style.width = '1%';
      if (minW) col.style.minWidth = minW;
      if (maxW) col.style.maxWidth = maxW;
      colGroup.appendChild(col);
    }
    return colGroup;
  }

  _insertColGroup(cols) {
    const colGroup = this._buildColGroup(cols);
    const caption = this._tableEl.querySelector('caption');
    if (caption) caption.after(colGroup);
    else this._tableEl.prepend(colGroup);
  }

  _colClass(c, extra = '') {
    const cls = [];
    if (extra) cls.push(extra);
    if (c.numeric) cls.push('numeric');
    else if (c.align === 'right') cls.push('align-right');
    else if (c.align === 'center') cls.push('align-center');
    if (c.nowrap) cls.push('nowrap');
    return cls.length ? ` class="${cls.join(' ')}"` : '';
  }

  _renderAll() {
    if (!this._tableEl) return;
    const isInteractive = this.searchable || this.selectable || this.paginated || Boolean(this.filterColumn);
    if (isInteractive) this.setAttribute('data-mode', 'data');
    else this.removeAttribute('data-mode');

    const regionLabel = this.getAttribute('aria-label') || this.caption || 'Data table';
    this._scrollEl.setAttribute('aria-label', regionLabel);
    this._tableEl.setAttribute('aria-label', regionLabel);
    if (this._titleEl) {
      this._titleEl.textContent = this.caption || '';
      this._titleEl.hidden = !this.caption;
    }

    const maxH = toCssLength(this.maxHeight);
    this._scrollEl.style.maxHeight = maxH || '';
    this._shell.classList.toggle('sticky-head', this.stickyHeader || Boolean(maxH));

    this._toolbar.hidden = !(this.searchable || this.filterColumn || isInteractive);
    this._searchInput.hidden = !this.searchable;
    if (this._searchInput.value !== this._query) {
      this._searchInput.value = this._query;
    }

    const cols = this._normalizedColumns();
    if (this.filterColumn && !this._groups) {
      const filterColDef = cols.find((c) => c.key === this.filterColumn);
      const values = [...new Set(
        this._rows
          .map((r) => {
            const raw = r?.[this.filterColumn];
            return (raw && typeof raw === 'object') ? (raw.badge ?? raw.label ?? raw.text ?? '') : String(raw ?? '');
          })
          .filter(Boolean)
      )];
      this._filterSelect.hidden = false;
      this._filterSelect.setAttribute('aria-label', `Filter by ${filterColDef?.label || this.filterColumn}`);
      this._filterSelect.innerHTML = `<option value="all">${escapeHtml(this.filterLabel)}</option>` +
        values.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
      this._filterSelect.value = this._filterVal;
    } else {
      this._filterSelect.hidden = true;
    }

    this._selectionBar.hidden = !this.selectable;
    this._resultCountEl.hidden = !this.paginated;
    this._paginationEl.hidden = !this.paginated;
    this._footerEl.hidden = !(this.paginated || this.selectable);
    this._syncDensity();
    this._renderBodyAndFooter();
  }

  _renderBodyAndFooter() {
    const cols = this._normalizedColumns();
    if (!cols.length && !this.loading) {
      this._tableEl.innerHTML = '';
      return;
    }

    if (this.loading) {
      const loadCols = cols.length ? cols : [{ key: 'c0', label: 'Record' }, { key: 'c1', label: 'Status' }, { key: 'c2', label: 'Updated', numeric: true }];
      const headHtml = `<thead><tr>${loadCols.map((c) => `<th scope="col"${this._colClass(c)}>${escapeHtml(c.label)}</th>`).join('')}</tr></thead>`;
      const skeletonRows = Array.from({ length: Math.min(4, this.pageSize) }, (_, r) =>
        `<tr>${loadCols.map((c, ci) => `<td${this._colClass(c)}><span class="loading-bar" style="width:${ci === 0 ? (72 - r * 8) : 56}%"></span></td>`).join('')}</tr>`
      ).join('');
      this._tableEl.setAttribute('aria-busy', 'true');
      this._tableEl.innerHTML = `${headHtml}<tbody>${skeletonRows}</tbody>`;
      this._insertColGroup(loadCols);
      return;
    }
    this._tableEl.removeAttribute('aria-busy');

    if (this._groups && this._groups.length) {
      const headHtml = `<thead><tr>${cols.map((c) => `<th scope="col"${this._colClass(c)}>${escapeHtml(c.label)}</th>`).join('')}</tr></thead>`;
      const bodyHtml = this._groups.map((grp) => `
        <tbody>
          ${grp.label ? `<tr class="group-label"><th scope="rowgroup" colspan="${cols.length}">${escapeHtml(grp.label)}</th></tr>` : ''}
          ${(grp.rows || []).map((row) => `
            <tr>
              ${cols.map((c, ci) => {
                const isRowHdr = c.rowHeader ?? ci === 0;
                const tag = isRowHdr ? 'th scope="row"' : 'td';
                const endTag = isRowHdr ? 'th' : 'td';
                const rawVal = this._readCellValue(row, c, ci);
                return `<${tag}${this._colClass(c)}>${this._formatCell(rawVal, row, c)}</${endTag}>`;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      `).join('');
      this._tableEl.innerHTML = headHtml + bodyHtml + this._renderFooterRow();
      this._insertColGroup(cols);
      return;
    }

    const q = this._query.toLowerCase().trim();
    const filterCol = this.filterColumn;
    let filtered = this._rows.map((row, idx) => ({ row, idx, id: this._rowId(row, idx) }));

    if (q) {
      filtered = filtered.filter(({ row }) =>
        cols.some((c, ci) => this._cellText(this._readCellValue(row, c, ci), row, c).toLowerCase().includes(q))
      );
    }
    if (filterCol && this._filterVal !== 'all') {
      filtered = filtered.filter(({ row }) => {
        const raw = row?.[filterCol];
        const text = (raw && typeof raw === 'object') ? (raw.badge ?? raw.label ?? raw.text ?? '') : String(raw ?? '');
        return text === this._filterVal;
      });
    }

    if (!this._sortKey && this.sortable) {
      const defaultCol = cols.find((c) => c.sortable !== false);
      if (defaultCol) this._sortKey = defaultCol.key;
    }
    if (this._sortKey) {
      const colIdx = cols.findIndex((c) => c.key === this._sortKey);
      const col = colIdx >= 0 ? cols[colIdx] : null;
      const dir = this._sortAsc ? 1 : -1;
      filtered.sort((a, b) => {
        const av = col ? this._readCellValue(a.row, col, colIdx) : a.row?.[this._sortKey];
        const bv = col ? this._readCellValue(b.row, col, colIdx) : b.row?.[this._sortKey];
        if (typeof col?.sortValue === 'function') {
          const sa = col.sortValue(av, a.row);
          const sb = col.sortValue(bv, b.row);
          if (typeof sa === 'number' && typeof sb === 'number') return (sa - sb) * dir;
          return String(sa ?? '').localeCompare(String(sb ?? '')) * dir;
        }
        if (col?.numeric && av !== '' && bv !== '' && !Number.isNaN(Number(av)) && !Number.isNaN(Number(bv))) {
          return (Number(av) - Number(bv)) * dir;
        }
        return this._cellText(av, a.row, col).localeCompare(this._cellText(bv, b.row, col)) * dir;
      });
    }

    const total = filtered.length;
    const perPage = this.paginated ? this.pageSize : Math.max(1, total);
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    this._page = Math.max(0, Math.min(this._page, totalPages - 1));
    const shown = this.paginated ? filtered.slice(this._page * perPage, (this._page + 1) * perPage) : filtered;

    const selectHeaderHtml = this.selectable
      ? `<th class="selection-cell"><input type="checkbox" aria-label="Select all rows on this page" data-select-page></th>`
      : '';
    const headColsHtml = cols.map((c) => {
      const canSort = this.sortable && c.sortable !== false;
      const isSorted = canSort && this._sortKey === c.key;
      const sortAttr = isSorted ? ` aria-sort="${this._sortAsc ? 'ascending' : 'descending'}"` : (canSort ? ' aria-sort="none"' : '');
      const cls = this._colClass(c);
      const inner = canSort
        ? `<button type="button" class="sort-btn" data-sort-key="${escapeHtml(c.key)}">${escapeHtml(c.label)} <span aria-hidden="true">${isSorted ? (this._sortAsc ? '↑' : '↓') : '↕'}</span></button>`
        : escapeHtml(c.label);
      return `<th scope="col"${cls}${sortAttr}>${inner}</th>`;
    }).join('');

    const colSpanTotal = cols.length + (this.selectable ? 1 : 0);
    const hasActiveFilters = Boolean(q || (filterCol && this._filterVal !== 'all'));
    const emptyIcon = `<svg viewBox="0 0 52 40" fill="none" aria-hidden="true"><rect x="2" y="2" width="48" height="36" rx="5" stroke="currentColor"/><path d="M2 12h48M12 20h10m-10 8h10m10-8h8m-8 8h8" stroke="currentColor" stroke-linecap="round"/></svg>`;
    const emptyBlock = hasActiveFilters
      ? `<tr><td class="empty-cell" colspan="${colSpanTotal}">${emptyIcon}<strong>${escapeHtml(this.emptyText)}</strong><p>Try another search or reset your filters to see all records.</p><button type="button" class="reset-btn" data-reset-search>Clear filters</button></td></tr>`
      : `<tr><td class="empty-cell" colspan="${colSpanTotal}">${emptyIcon}<strong>${escapeHtml(this.getAttribute('empty-heading') || this.emptyText)}</strong><p>${escapeHtml(this.getAttribute('empty-description') || 'Column context stays visible, even before the first record.')}</p>${this.getAttribute('empty-action') ? `<button type="button" class="reset-btn" data-empty-action>${escapeHtml(this.getAttribute('empty-action'))}</button>` : ''}</td></tr>`;
    const rowsHtml = shown.length
      ? shown.map(({ row, idx, id }) => {
          const checked = this._selectedIds.has(id);
          const firstCellLabel = this._cellText(this._readCellValue(row, cols[0], 0), row, cols[0]);
          const selCell = this.selectable
            ? `<td class="selection-cell"><input type="checkbox" data-row-id="${escapeHtml(id)}" aria-label="Select ${escapeHtml(firstCellLabel)}" ${checked ? 'checked' : ''}></td>`
            : '';
          const cells = cols.map((c, ci) => {
            const isRowHdr = c.rowHeader ?? ci === 0;
            const tag = isRowHdr ? 'th scope="row"' : 'td';
            const endTag = isRowHdr ? 'th' : 'td';
            const rawVal = this._readCellValue(row, c, ci);
            return `<${tag}${this._colClass(c)}>${this._formatCell(rawVal, row, c)}</${endTag}>`;
          }).join('');
          return `<tr class="${checked ? 'selected-row' : ''}" data-row-idx="${idx}" data-row-key="${escapeHtml(id)}">${selCell}${cells}</tr>`;
        }).join('')
      : emptyBlock;

    this._tableEl.innerHTML = `<thead><tr>${selectHeaderHtml}${headColsHtml}</tr></thead><tbody>${rowsHtml}</tbody>${this._renderFooterRow()}`;
    this._insertColGroup(cols);

    this._tableEl.querySelector('[data-reset-search]')?.addEventListener('click', () => {
      this.clearFilters();
      this._searchInput.focus();
      this.dispatchEvent(new CustomEvent('sil-table-filter', {
        bubbles: true,
        composed: true,
        detail: { query: '', filter: 'all' }
      }));
    });

    this._tableEl.querySelector('[data-empty-action]')?.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('sil-table-empty-action', {
        bubbles: true,
        composed: true
      }));
    });

    this._tableEl.querySelectorAll('[data-sort-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-sort-key');
        this.sort(key);
        this.dispatchEvent(new CustomEvent('sil-table-sort', {
          bubbles: true,
          composed: true,
          detail: { key: this._sortKey, direction: this._sortAsc ? 'ascending' : 'descending' }
        }));
      });
    });

    this._tableEl.querySelectorAll('tbody tr[data-row-key]').forEach((tr) => {
      tr.addEventListener('click', (e) => {
        if (e.target.closest('input, button, a, select, label')) return;
        const idx = Number(tr.getAttribute('data-row-idx'));
        const id = tr.getAttribute('data-row-key');
        const row = this._rows[idx];
        if (!row) return;
        this.dispatchEvent(new CustomEvent('sil-table-row-click', {
          bubbles: true,
          composed: true,
          detail: { row, id, index: idx }
        }));
      });
    });

    if (this.selectable) {
      const pageMaster = this._tableEl.querySelector('[data-select-page]');
      const pageCountSelected = shown.filter(({ id }) => this._selectedIds.has(id)).length;
      if (pageMaster) {
        pageMaster.checked = shown.length > 0 && pageCountSelected === shown.length;
        pageMaster.indeterminate = pageCountSelected > 0 && pageCountSelected < shown.length;
        pageMaster.disabled = shown.length === 0;
        pageMaster.addEventListener('change', () => {
          shown.forEach(({ id }) => {
            if (pageMaster.checked) this._selectedIds.add(id);
            else this._selectedIds.delete(id);
          });
          this._renderBodyAndFooter();
          this._emitSelect();
        });
      }

      this._tableEl.querySelectorAll('[data-row-id]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const id = cb.getAttribute('data-row-id');
          if (cb.checked) this._selectedIds.add(id);
          else this._selectedIds.delete(id);
          this._renderBodyAndFooter();
          this.shadowRoot.querySelector(`[data-row-id="${CSS.escape(id)}"]`)?.focus();
          this._emitSelect();
        });
      });

      this._selectionBar.textContent = this._selectedIds.size
        ? `${this._selectedIds.size} row${this._selectedIds.size === 1 ? '' : 's'} selected`
        : 'No rows selected';
    }

    if (this.paginated) {
      const start = total ? this._page * perPage + 1 : 0;
      const end = Math.min((this._page + 1) * perPage, total);
      this._resultCountEl.textContent = total ? `${start}–${end} of ${total}` : '0 rows';
      this._paginationEl.setAttribute('total-pages', String(totalPages));
      this._paginationEl.setAttribute('page', String(this._page + 1));
      this._paginationEl.setAttribute('aria-label', `${this.caption || 'Table'} pagination`);
    }
  }

  _renderFooterRow() {
    if (!Array.isArray(this._footer) || !this._footer.length) return '';
    const cells = this._footer.map((cell) => {
      const tag = cell.isHeader ? 'th scope="row"' : 'td';
      const endTag = cell.isHeader ? 'th' : 'td';
      const colspan = cell.colspan > 1 ? ` colspan="${cell.colspan}"` : '';
      const cls = cell.numeric ? ' class="numeric"' : '';
      return `<${tag}${colspan}${cls}>${escapeHtml(cell.text)}</${endTag}>`;
    }).join('');
    return `<tfoot><tr>${cells}</tr></tfoot>`;
  }

  _emitSelect() {
    this.dispatchEvent(new CustomEvent('sil-table-select', {
      bubbles: true,
      composed: true,
      detail: { selectedIds: [...this._selectedIds], selectedRows: this.selectedRows }
    }));
  }
}

export function defineTable(tagName = 'sil-table') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilTable);
  }
}
