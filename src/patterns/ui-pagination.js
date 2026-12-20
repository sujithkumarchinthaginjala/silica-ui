import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-pagination.js
 * @description Standalone Silica UI Pagination (<sil-pagination>) Web Component.
 * Follows shadcn/ui pagination anatomy (Previous, smart ellipsis page range, active page, Next)
 * styled strictly with Silica tokens and opposite-diagonal asymmetric radii.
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

const PAGINATION_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    max-width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  nav {
    display: flex;
    justify-content: center;
    max-width: 100%;
  }

  .pagination-list {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .page-item {
    display: inline-flex;
    align-items: center;
  }

  .page-btn,
  .nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 34px;
    height: 34px;
    padding: 0 10px;
    border: 1px solid transparent;
    border-radius: 10px 3px 10px 3px;
    background: transparent;
    color: var(--sil-text);
    font: 500 12.5px/1 var(--sil-font-family-sans);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    box-sizing: border-box;
    user-select: none;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .nav-btn {
    padding: 0 11px;
    color: var(--sil-muted);
  }

  .nav-btn.icon-only {
    width: 34px;
    padding: 0;
  }

  .page-btn:hover:not(:disabled):not([aria-current="page"]),
  .nav-btn:hover:not(:disabled) {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .page-btn[aria-current="page"] {
    background: var(--sil-accent);
    color: var(--sil-on-accent);
    border-color: var(--sil-accent);
    font-weight: 600;
  }

  .page-btn:focus-visible,
  .nav-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .page-btn:disabled,
  .nav-btn:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  .page-ellipsis {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 34px;
    color: var(--sil-muted);
    user-select: none;
  }

  .page-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }

  .page-icon svg {
    width: 14px;
    height: 14px;
    display: block;
  }

  /* Compact size="sm" */
  :host([size="sm"]) .pagination-list {
    gap: 4px;
  }

  :host([size="sm"]) .page-btn,
  :host([size="sm"]) .nav-btn {
    min-width: 28px;
    height: 28px;
    padding: 0 8px;
    border-radius: 8px 2px 8px 2px;
    font-size: 11.5px;
  }

  :host([size="sm"]) .nav-btn.icon-only {
    width: 28px;
    padding: 0;
  }

  :host([size="sm"]) .page-ellipsis {
    width: 24px;
    height: 28px;
  }

  :host([disabled]) .page-btn,
  :host([disabled]) .nav-btn {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .page-btn,
    .nav-btn {
      transition: none;
    }
  }
`;

const paginationSheet = createSheet(PAGINATION_CSS);

function clampInt(val, fallback, min, max = Infinity) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function buildPageRange(current, total, siblingCount) {
  const totalNumbers = siblingCount * 2 + 5; // first + last + current + 2*siblings + 2*ellipsis
  if (total <= totalNumbers) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, total);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < total - 1;

  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + 2 * siblingCount;
    return [
      ...Array.from({ length: leftCount }, (_, i) => i + 1),
      'ellipsis',
      total
    ];
  }
  if (showLeftDots && !showRightDots) {
    const rightCount = 3 + 2 * siblingCount;
    return [
      1,
      'ellipsis',
      ...Array.from({ length: rightCount }, (_, i) => total - rightCount + 1 + i)
    ];
  }
  return [
    1,
    'ellipsis',
    ...Array.from({ length: rightSibling - leftSibling + 1 }, (_, i) => leftSibling + i),
    'ellipsis',
    total
  ];
}

export class SilPagination extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'page',
      'total-pages',
      'sibling-count',
      'size',
      'prev-label',
      'next-label',
      'aria-label',
      'disabled',
      'hide-labels'
    ];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <nav part="nav" role="navigation" aria-label="Pagination">
        <ul class="pagination-list" part="list"></ul>
      </nav>
    `;
    applyStyles(this.shadowRoot, paginationSheet, PAGINATION_CSS);
    this._navEl = this.shadowRoot.querySelector('nav');
    this._listEl = this.shadowRoot.querySelector('ul');
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['page', 'totalPages', 'siblingCount', 'size', 'prevLabel', 'nextLabel', 'disabled', 'hideLabels']) {
      upgradeProperty(this, p);
    }
    this._render();
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._listEl) return;
    this._render();
  }

  _iconWrap(name) {
    const span = document.createElement('span');
    span.className = 'page-icon';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = renderIconSvg(name, { size: 14 });
    return span;
  }

  _goTo(nextPage) {
    if (this.disabled) return;
    const total = this.totalPages;
    const prev = this.page;
    const clamped = clampInt(nextPage, prev, 1, total);
    if (clamped === prev) return;
    this.setAttribute('page', String(clamped));
    this.dispatchEvent(new CustomEvent('sil-page-change', {
      bubbles: true,
      composed: true,
      detail: { page: clamped, previousPage: prev, totalPages: total }
    }));
  }

  _render() {
    if (!this._listEl) return;
    const total = this.totalPages;
    const current = clampInt(this.getAttribute('page'), 1, 1, total);
    const siblings = this.siblingCount;
    const isDisabled = this.disabled;
    const hideLabels = this.hideLabels;
    const prevLabel = this.prevLabel;
    const nextLabel = this.nextLabel;

    this._navEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Pagination');
    this._listEl.replaceChildren();

    // Previous
    const prevLi = document.createElement('li');
    prevLi.className = 'page-item';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = hideLabels ? 'nav-btn icon-only' : 'nav-btn';
    prevBtn.setAttribute('part', 'prev');
    prevBtn.setAttribute('aria-label', `Go to previous page`);
    prevBtn.disabled = isDisabled || current <= 1;
    prevBtn.appendChild(this._iconWrap('chevron-left'));
    if (!hideLabels) {
      const lbl = document.createElement('span');
      lbl.textContent = prevLabel;
      prevBtn.appendChild(lbl);
    }
    prevBtn.addEventListener('click', () => this._goTo(current - 1));
    prevLi.appendChild(prevBtn);
    this._listEl.appendChild(prevLi);

    // Pages + smart ellipsis
    const items = buildPageRange(current, total, siblings);
    items.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'page-item';
      if (entry === 'ellipsis') {
        const span = document.createElement('span');
        span.className = 'page-ellipsis';
        span.setAttribute('part', 'ellipsis');
        span.setAttribute('aria-hidden', 'true');
        span.innerHTML = renderIconSvg('ellipsis', { size: 14 });
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = 'More pages';
        li.appendChild(span);
        li.appendChild(sr);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'page-btn';
        btn.setAttribute('part', entry === current ? 'page active' : 'page');
        btn.setAttribute('aria-label', `Page ${entry}`);
        if (entry === current) btn.setAttribute('aria-current', 'page');
        btn.disabled = isDisabled;
        btn.textContent = String(entry);
        btn.addEventListener('click', () => this._goTo(entry));
        li.appendChild(btn);
      }
      this._listEl.appendChild(li);
    });

    // Next
    const nextLi = document.createElement('li');
    nextLi.className = 'page-item';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = hideLabels ? 'nav-btn icon-only' : 'nav-btn';
    nextBtn.setAttribute('part', 'next');
    nextBtn.setAttribute('aria-label', `Go to next page`);
    nextBtn.disabled = isDisabled || current >= total;
    if (!hideLabels) {
      const lbl = document.createElement('span');
      lbl.textContent = nextLabel;
      nextBtn.appendChild(lbl);
    }
    nextBtn.appendChild(this._iconWrap('chevron-right'));
    nextBtn.addEventListener('click', () => this._goTo(current + 1));
    nextLi.appendChild(nextBtn);
    this._listEl.appendChild(nextLi);
  }

  get page() { return clampInt(this.getAttribute('page'), 1, 1, this.totalPages); }
  set page(val) { this.setAttribute('page', String(clampInt(val, 1, 1, this.totalPages))); }

  get totalPages() { return clampInt(this.getAttribute('total-pages'), 1, 1); }
  set totalPages(val) { this.setAttribute('total-pages', String(clampInt(val, 1, 1))); }

  get siblingCount() { return clampInt(this.getAttribute('sibling-count'), 1, 0, 4); }
  set siblingCount(val) { this.setAttribute('sibling-count', String(clampInt(val, 1, 0, 4))); }

  get size() { return this.getAttribute('size') === 'sm' ? 'sm' : 'md'; }
  set size(val) {
    if (val === 'sm') this.setAttribute('size', 'sm');
    else this.removeAttribute('size');
  }

  get prevLabel() { return this.getAttribute('prev-label') || 'Previous'; }
  set prevLabel(val) {
    if (val == null || val === '') this.removeAttribute('prev-label');
    else this.setAttribute('prev-label', String(val));
  }

  get nextLabel() { return this.getAttribute('next-label') || 'Next'; }
  set nextLabel(val) {
    if (val == null || val === '') this.removeAttribute('next-label');
    else this.setAttribute('next-label', String(val));
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  get hideLabels() { return this.hasAttribute('hide-labels'); }
  set hideLabels(val) { val ? this.setAttribute('hide-labels', '') : this.removeAttribute('hide-labels'); }
}

export function definePagination(tagName = 'sil-pagination') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilPagination);
  }
}

defineAttributeProperties(SilPagination, {
  "page": { "attribute": "page", "type": "number" },
  "totalPages": { "attribute": "total-pages", "type": "number" },
  "siblingCount": { "attribute": "sibling-count", "type": "number" },
  "size": { "attribute": "size", "type": "string" },
  "prevLabel": { "attribute": "prev-label", "type": "string" },
  "nextLabel": { "attribute": "next-label", "type": "string" },
  "disabled": { "attribute": "disabled", "type": "boolean" },
  "hideLabels": { "attribute": "hide-labels", "type": "boolean" }
});
