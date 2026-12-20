/**
 * @file ui-activity-grid.js
 * @description Standalone Silica UI Activity / Heatmap Grid (<sil-activity-grid>) Web Component (Study 09).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';

const DEFAULT_COUNTS = [];

const ACTIVITY_CSS = /* css */ `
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
    margin-bottom: 16px;
  }

  h4 { font-size: 14px; font-weight: 550; margin: 0 0 6px; }
  .note { font-size: 11px; line-height: 1.6; color: var(--sil-muted); margin: 0; }

  .activity-grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(14, minmax(0, 1fr));
    gap: 5px;
    margin: 20px 0;
  }

  .day-tip {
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

  .day-tip[hidden] { display: none; }

  .activity-grid button {
    aspect-ratio: 1;
    padding: 0;
    border: 1px solid var(--sil-line);
    background: var(--sil-canvas);
    border-radius: 5px 2px 5px 2px;
    cursor: pointer;
    min-width: 0;
  }

  .activity-grid button[data-level="1"] { background: var(--sil-accent-soft); }
  .activity-grid button[data-level="2"] { background: color-mix(in srgb, var(--sil-accent) 48%, var(--sil-surface)); }
  .activity-grid button[data-level="3"] { background: var(--sil-accent); }
  .activity-grid button[aria-pressed="true"],
  .activity-grid button:focus-visible { outline: 2px solid var(--sil-focus); outline-offset: 2px; }

  .activity-key { display: flex; align-items: center; gap: 6px; font-size: 10px; color: var(--sil-muted); }
  .activity-key i { width: 10px; height: 10px; border-radius: 3px 1px 3px 1px; background: var(--sil-accent); display: inline-block; }

  @media (max-width: 600px) {
    .visual-card { padding: 18px; }
    .activity-grid { gap: 4px; }
  }
`;

const sheet = createSheet(ACTIVITY_CSS);

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export class SilActivityGrid extends HTMLElementBase {
  static get observedAttributes() {
    return ['title', 'subtitle', 'month', 'values'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._values = DEFAULT_COUNTS;
    this.shadowRoot.innerHTML = `<div class="visual-card" part="card"></div>`;
    applyStyles(this.shadowRoot, sheet, ACTIVITY_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['title', 'subtitle', 'month', 'values']) upgradeProperty(this, p);
    this._render();
  }

  attributeChangedCallback(name) {
    if (!isBrowser) return;
    if (name === 'values') {
      try {
        const parsed = JSON.parse(this.getAttribute('values') || 'null');
        if (Array.isArray(parsed)) this._values = parsed.map((n) => Number(n) || 0);
      } catch { /* ignore */ }
    }
    this._render();
  }

  _render() {
    const card = this.shadowRoot?.querySelector('.visual-card');
    if (!card) return;
    const month = this.getAttribute('month') || '';
    card.innerHTML = `
      <div class="visual-top">
        <div>
          <h4>${escapeHtml(this.title || 'Activity')}</h4>
          <p class="note">${escapeHtml(this.subtitle || `Daily contributions · 1–${this._values.length} ${month} · sample data`)}</p>
        </div>
      </div>
      <div class="activity-grid" role="group" aria-label="Daily contributions">
        ${this._values.map((n, i) => {
          const lvl = n === 0 ? 0 : n < 4 ? 1 : n < 7 ? 2 : 3;
          return `<button type="button" data-day="${i + 1}" data-count="${n}" data-level="${lvl}" data-tip="${escapeHtml(month.slice(0, 3))} ${i + 1} · ${n} contributions" aria-pressed="false" aria-label="${escapeHtml(month)} ${i + 1}: ${n} contributions"></button>`;
        }).join('')}
        <div class="day-tip" role="tooltip" data-day-tip hidden></div>
      </div>
      <div class="visual-top" style="margin:0;align-items:center">
        <p class="note" role="status" data-detail>Select a day to inspect its activity.</p>
        <div class="activity-key">Less <i style="background:var(--sil-canvas);border:1px solid var(--sil-line)"></i><i style="background:var(--sil-accent-soft)"></i><i></i> More</div>
      </div>
    `;

    const buttons = card.querySelectorAll('[data-day]');
    const detail = card.querySelector('[data-detail]');
    const grid = card.querySelector('.activity-grid');
    const tip = card.querySelector('[data-day-tip]');
    const showTip = (btn) => {
      if (!tip || !grid) return;
      tip.textContent = btn.dataset.tip || '';
      const gr = grid.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      tip.style.left = `${br.left - gr.left + br.width / 2}px`;
      tip.style.top = `${br.top - gr.top}px`;
      tip.hidden = false;
    };
    const hideTip = () => { if (tip) tip.hidden = true; };
    buttons.forEach((btn) => {
      btn.addEventListener('pointerenter', () => showTip(btn));
      btn.addEventListener('pointerleave', hideTip);
      btn.addEventListener('focus', () => showTip(btn));
      btn.addEventListener('blur', hideTip);
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const day = Number(btn.dataset.day);
        const count = Number(btn.dataset.count);
        detail.textContent = `${month} ${day} · ${count} contributions.`;
        this.dispatchEvent(new CustomEvent('sil-activity-select', {
          bubbles: true,
          composed: true,
          detail: { day, count, month }
        }));
      });
    });
  }

  get title() { return this.getAttribute('title') || ''; }
  set title(val) { val ? this.setAttribute('title', String(val)) : this.removeAttribute('title'); }
  get subtitle() { return this.getAttribute('subtitle') || ''; }
  set subtitle(val) { val ? this.setAttribute('subtitle', String(val)) : this.removeAttribute('subtitle'); }
  get month() { return this.getAttribute('month') || ''; }
  set month(val) { this.setAttribute('month', String(val || '')); }
  get values() { return this._values; }
  set values(val) { if (Array.isArray(val)) { this._values = val.map((n) => Number(n) || 0); this._render(); } }
}

export function defineActivityGrid(tagName = 'sil-activity-grid') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilActivityGrid);
  }
}
