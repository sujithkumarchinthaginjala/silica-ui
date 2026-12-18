/**
 * @file ui-skeleton.js
 * @description Standalone Silica UI skeleton placeholder (<sil-skeleton>) Web Component.
 * Features quiet breathing pulse and an upper hairline trace; hides placeholder from
 * assistive tech until revealed and renders statically when reduced motion is preferred.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const SKELETON_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
  }

  .stage {
    border: 1px solid var(--sil-line);
    border-radius: 16px 5px 16px 5px;
    padding: 22px;
    background: var(--sil-surface);
    min-height: 140px;
    box-sizing: border-box;
  }

  :host([variant="line"]) .stage,
  :host([variant="block"]) .stage {
    border: 0;
    padding: 0;
    background: transparent;
    min-height: 0;
    border-radius: 0;
  }

  .skel {
    display: block;
    position: relative;
    overflow: hidden;
    background: var(--sil-line);
    opacity: 0.46;
    border-radius: 7px 2px 7px 2px;
    animation: skeleton-breathe 2.1s ease-in-out infinite;
  }

  .skel::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 1px;
    background: var(--sil-muted);
    opacity: 0.65;
    transform: translateX(-100%);
    animation: skeleton-trace 2.1s ease-in-out infinite;
  }

  .skel.avatar {
    width: 36px;
    height: 36px;
    border-radius: 10px 3px 10px 3px;
    flex-shrink: 0;
  }

  .skel.line {
    height: 9px;
  }

  .skel.line.title {
    width: 52%;
    height: 13px;
  }

  .skel.line.short {
    width: 33%;
  }

  .skel.button {
    width: 100px;
    height: 32px;
    margin-top: 22px;
  }

  .skel.block {
    width: 100%;
    height: var(--skeleton-height, 96px);
    border-radius: 12px 4px 12px 4px;
  }

  .person {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .lines {
    display: grid;
    gap: 9px;
    flex: 1;
  }

  .body {
    display: grid;
    gap: 12px;
    margin-top: 24px;
  }

  .table-rows {
    display: grid;
  }

  .table-row {
    display: grid;
    grid-template-columns: 30px 1.2fr 0.7fr 0.6fr;
    gap: 16px;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid var(--sil-line);
  }

  .table-row:last-child {
    border-bottom: 0;
  }

  .table-row .skel {
    height: 9px;
  }

  .table-row .skel:first-child {
    width: 16px;
    height: 16px;
  }

  .content[hidden],
  .placeholder[hidden] {
    display: none;
  }

  @keyframes skeleton-breathe {
    0%, 100% { opacity: 0.33; }
    50% { opacity: 0.52; }
  }

  @keyframes skeleton-trace {
    0%, 20% { transform: translateX(-100%); }
    80%, 100% { transform: translateX(100%); }
  }

  @media (prefers-reduced-motion: reduce) {
    .skel,
    .skel::after {
      animation: none !important;
    }
    .skel {
      opacity: 0.45;
    }
    .skel::after {
      display: none;
    }
  }
`;

const skeletonSheet = createSheet(SKELETON_CSS);

export class SilSkeleton extends HTMLElementBase {
  static get observedAttributes() {
    return ['variant', 'rows', 'revealed'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, skeletonSheet, SKELETON_CSS);
    this.shadowRoot.innerHTML = `
      <div class="stage" part="stage" aria-busy="true">
        <div class="placeholder" part="placeholder" aria-hidden="true"></div>
        <div class="content" part="content" hidden><slot></slot></div>
      </div>
    `;
    this._stageEl = this.shadowRoot.querySelector('.stage');
    this._placeholderEl = this.shadowRoot.querySelector('.placeholder');
    this._contentEl = this.shadowRoot.querySelector('.content');
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'variant');
    upgradeProperty(this, 'rows');
    upgradeProperty(this, 'revealed');
    this._render();
  }

  attributeChangedCallback() {
    this._render();
  }

  _render() {
    if (!this._stageEl) return;
    const revealed = this.revealed;
    const variant = this.variant;
    const rows = Math.max(1, Math.min(12, Number(this.getAttribute('rows')) || 4));

    this._stageEl.setAttribute('aria-busy', String(!revealed));
    this._placeholderEl.hidden = revealed;
    this._contentEl.hidden = !revealed;

    if (revealed) return;

    if (variant === 'table') {
      this._placeholderEl.innerHTML = `
        <div class="table-rows">
          ${Array.from({ length: rows }, () => `
            <div class="table-row">
              <span class="skel"></span>
              <span class="skel"></span>
              <span class="skel"></span>
              <span class="skel"></span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (variant === 'line') {
      this._placeholderEl.innerHTML = `
        <div class="lines">
          ${Array.from({ length: rows }, (_, i) => `<span class="skel line${i === rows - 1 && rows > 1 ? ' short' : ''}"></span>`).join('')}
        </div>
      `;
    } else if (variant === 'block') {
      this._placeholderEl.innerHTML = `<span class="skel block"></span>`;
    } else {
      this._placeholderEl.innerHTML = `
        <div class="person">
          <span class="skel avatar"></span>
          <div class="lines">
            <span class="skel line title"></span>
            <span class="skel line short"></span>
          </div>
        </div>
        <div class="body">
          <span class="skel line"></span>
          <span class="skel line"></span>
          <span class="skel line short"></span>
        </div>
        <span class="skel button"></span>
      `;
    }
  }

  get variant() {
    return this.getAttribute('variant') || 'profile';
  }

  set variant(val) {
    this.setAttribute('variant', String(val || 'profile'));
  }

  get rows() {
    return Math.max(1, Math.min(12, Number(this.getAttribute('rows')) || 4));
  }

  set rows(val) {
    this.setAttribute('rows', String(val || 4));
  }

  get revealed() {
    return this.hasAttribute('revealed');
  }

  set revealed(val) {
    if (val) this.setAttribute('revealed', '');
    else this.removeAttribute('revealed');
  }
}

export function defineSkeleton(tagName = 'sil-skeleton') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilSkeleton);
  }
}
