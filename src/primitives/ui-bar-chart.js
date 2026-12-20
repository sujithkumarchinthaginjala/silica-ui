/**
 * @file ui-bar-chart.js
 * @description Standalone Silica UI Comparison / Target Bar Chart (<sil-bar-chart>) Web Component (Study 09).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const DEFAULT_ITEMS = [];

const BAR_CHART_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .visual-card {
    padding: 24px;
    border: 1px solid var(--sil-line);
    border-radius: 18px 6px 18px 18px;
    background: var(--sil-surface);
    min-width: 0;
    box-sizing: border-box;
  }

  .visual-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 24px;
  }

  h4 { font-size: 14px; font-weight: 550; margin: 0 0 6px; }
  .note { font-size: 11px; line-height: 1.6; color: var(--sil-muted); margin: 0; }

  .bar-list { display: grid; gap: 18px; position: relative; }
  .bar-item { position: relative; }
  .bar-label { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; margin-bottom: 8px; }
  .bar-label strong { font-weight: 500; font-variant-numeric: tabular-nums; }
  .bar-track { height: 12px; background: var(--sil-canvas); border: 1px solid var(--sil-line); border-radius: 5px 2px 5px 2px; position: relative; }
  .bar-track i { display: block; height: 100%; background: var(--sil-chart-1); border-radius: 4px 1px 4px 1px; }
  .bar-tip {
    position: absolute;
    pointer-events: none;
    padding: 5px 9px;
    font: 500 10.5px/1.3 var(--sil-font-family-mono);
    color: var(--sil-text);
    background: var(--sil-raised);
    border: 1px solid var(--sil-overlay-edge);
    border-radius: 8px 3px 8px 3px;
    box-shadow: var(--sil-overlay-shadow);
    white-space: nowrap;
    transform: translate(-50%, calc(-100% - 8px));
    z-index: 20;
  }
  .bar-tip[hidden] { display: none; }
  .target-line { position: absolute; top: -4px; bottom: -4px; border-left: 1px dashed var(--sil-muted); pointer-events: none; }
  .bar-scale { display: flex; justify-content: space-between; font-size: 10px; color: var(--sil-muted); margin-top: 16px; }
  .foot-note { margin-top: 18px; font-size: 11px; color: var(--sil-muted); line-height: 1.6; }

  @media (max-width: 600px) { .visual-card { padding: 18px; } }
`;

const sheet = createSheet(BAR_CHART_CSS);

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export class SilBarChart extends HTMLElementBase {
  static get observedAttributes() {
    return ['title', 'subtitle', 'target', 'target-label', 'note', 'items'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._items = DEFAULT_ITEMS;
    this.shadowRoot.innerHTML = `<div class="visual-card" part="card"></div>`;
    applyStyles(this.shadowRoot, sheet, BAR_CHART_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['title', 'subtitle', 'target', 'targetLabel', 'note', 'items']) upgradeProperty(this, p);
    this._render();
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

  _render() {
    const card = this.shadowRoot?.querySelector('.visual-card');
    if (!card) return;
    const target = this.target;
    const hasTarget = Number.isFinite(target) && target >= 0 && target <= 100;
    const targetText = this.getAttribute('target-label') || (hasTarget ? `Target ${target}%` : '');

    card.innerHTML = `
      <div class="visual-top">
        <div>
          <h4>${escapeHtml(this.title || 'Comparison')}</h4>
          <p class="note">${escapeHtml(this.subtitle || (this._items.length ? '' : 'No data yet'))}</p>
        </div>
        ${targetText ? `<span class="note">${escapeHtml(targetText)}</span>` : ''}
      </div>
      <div class="bar-list">
        ${this._items.map((item) => {
          const val = Math.max(0, Math.min(100, Number(item.value) || 0));
          return `
            <div class="bar-item" data-tip="${escapeHtml(`${item.label} · ${val}%`)}" tabindex="0">
              <div class="bar-label"><span>${escapeHtml(item.label)}</span><strong>${val}%</strong></div>
              <div class="bar-track" aria-hidden="true">
                <i style="width:${val}%"></i>
                ${hasTarget ? `<span class="target-line" style="left:${target}%"></span>` : ''}
              </div>
            </div>
          `;
        }).join('')}
        <div class="bar-tip" role="tooltip" data-bar-tip hidden></div>
      </div>
      <div class="bar-scale"><span>0%</span><span>50%</span><span>100%</span></div>
      ${this.note ? `<p class="foot-note">${escapeHtml(this.note)}</p>` : ''}
    `;

    const list = card.querySelector('.bar-list');
    const tip = card.querySelector('[data-bar-tip]');
    const showTip = (el) => {
      if (!tip || !list) return;
      tip.textContent = el.dataset.tip || '';
      const lr = list.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      tip.style.left = `${er.left - lr.left + er.width / 2}px`;
      tip.style.top = `${er.top - lr.top}px`;
      tip.hidden = false;
    };
    const hideTip = () => { if (tip) tip.hidden = true; };
    card.querySelectorAll('.bar-item').forEach((el) => {
      el.addEventListener('pointerenter', () => showTip(el));
      el.addEventListener('pointerleave', hideTip);
      el.addEventListener('focus', () => showTip(el));
      el.addEventListener('blur', hideTip);
    });
  }

  get title() { return this.getAttribute('title') || ''; }
  set title(val) { val ? this.setAttribute('title', String(val)) : this.removeAttribute('title'); }
  get subtitle() { return this.getAttribute('subtitle') || ''; }
  set subtitle(val) { val ? this.setAttribute('subtitle', String(val)) : this.removeAttribute('subtitle'); }
  get target() { return this.hasAttribute('target') ? Number(this.getAttribute('target')) : 75; }
  set target(val) { val == null ? this.removeAttribute('target') : this.setAttribute('target', String(val)); }
  get targetLabel() { return this.getAttribute('target-label') || ''; }
  set targetLabel(val) { val ? this.setAttribute('target-label', String(val)) : this.removeAttribute('target-label'); }
  get note() { return this.getAttribute('note') ?? 'The small dashed marker shows the planning target.'; }
  set note(val) { val == null ? this.removeAttribute('note') : this.setAttribute('note', String(val)); }
  get items() { return this._items; }
  set items(val) {
    if (Array.isArray(val)) { this._items = val; this._render(); }
  }
}

export function defineBarChart(tagName = 'sil-bar-chart') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilBarChart);
  }
}
