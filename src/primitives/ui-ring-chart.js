import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-ring-chart.js
 * @description Standalone Silica UI Composition / Ring Chart (<sil-ring-chart>) Web Component (Study 09).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const DEFAULT_SEGMENTS = [];

const RING_CHART_CSS = /* css */ `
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

  .ring-layout { display: grid; grid-template-columns: 180px 1fr; align-items: center; gap: 32px; }
  .ring-figure { position: relative; }
  .ring-figure svg { width: 100%; height: auto; display: block; transform: rotate(-90deg); }
  .ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .ring-center strong { font-size: 30px; font-weight: 500; letter-spacing: -1px; line-height: 1.1; }
  .ring-center strong small { font-size: 12px; letter-spacing: 0; }
  .ring-center > small { font-size: 9px; color: var(--sil-muted); margin-top: 6px; letter-spacing: 0.4px; }

  .ring-legend { list-style: none; padding: 0; margin: 0; display: grid; gap: 20px; }
  .ring-legend li { display: grid; grid-template-columns: 8px 1fr auto; gap: 10px; font-size: 12px; align-items: center; }
  .ring-legend i { height: 8px; width: 8px; border-radius: 2px; display: block; }
  .ring-legend b { font-weight: 500; font-variant-numeric: tabular-nums; }

  @media (max-width: 600px) {
    .visual-card { padding: 18px; }
    .ring-layout { grid-template-columns: 130px 1fr; gap: 18px; }
    .ring-legend { gap: 14px; }
    .ring-legend li { font-size: 11px; gap: 6px; }
  }
`;

const sheet = createSheet(RING_CHART_CSS);

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export class SilRingChart extends HTMLElementBase {
  static get observedAttributes() {
    return ['title', 'subtitle', 'total-label', 'center-value', 'center-unit', 'center-caption', 'segments'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, RING_CHART_CSS);
    this._segments = DEFAULT_SEGMENTS;
    this.shadowRoot.innerHTML = `<div class="visual-card" part="card"></div>`;
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['title', 'subtitle', 'totalLabel', 'centerValue', 'centerUnit', 'centerCaption', 'segments']) upgradeProperty(this, p);
    this._render();
  }

  attributeChangedCallback(name) {
    if (!isBrowser) return;
    if (name === 'segments') {
      try {
        const parsed = JSON.parse(this.getAttribute('segments') || 'null');
        if (Array.isArray(parsed)) this._segments = parsed;
      } catch { /* ignore */ }
    }
    this._render();
  }

  _render() {
    const card = this.shadowRoot?.querySelector('.visual-card');
    if (!card) return;
    let offset = 0;
    const circles = this._segments.filter((s) => !s.isRemainder).map((s) => {
      const pct = Math.max(0, Math.min(100, Number(s.percent) || 0));
      const dashOffset = offset === 0 ? '' : ` stroke-dashoffset="-${offset}"`;
      offset += pct + 2;
      return `<circle cx="80" cy="80" r="62" pathLength="100" fill="none" stroke="${escapeHtml(s.color || 'var(--sil-chart-1)')}" stroke-width="12" stroke-dasharray="${pct} ${100 - pct}"${dashOffset}/>`;
    }).join('');

    const ariaSummary = this._segments.map((s) => `${s.label} ${s.valueText}`).join(', ') || this.title || 'Composition chart';
    const cVal = this.getAttribute('center-value') || '';
    const cUnit = this.getAttribute('center-unit') || '';
    const cCap = this.getAttribute('center-caption') || '';

    card.innerHTML = `
      <div class="visual-top">
        <div>
          <h4>${escapeHtml(this.title || 'Composition')}</h4>
          <p class="note">${escapeHtml(this.subtitle || (this._segments.length ? '' : 'No data yet'))}</p>
        </div>
        <span class="note">${escapeHtml(this.getAttribute('total-label') || '')}</span>
      </div>
      <div class="ring-layout">
        <div class="ring-figure">
          <svg viewBox="0 0 160 160" role="img" aria-label="${escapeHtml(ariaSummary)}">
            <circle cx="80" cy="80" r="62" fill="none" stroke="var(--sil-line)" stroke-width="12"/>
            ${circles}
          </svg>
          <div class="ring-center" aria-hidden="true">
            <strong>${escapeHtml(cVal)}<small>${escapeHtml(cUnit)}</small></strong>
            <small>${escapeHtml(cCap)}</small>
          </div>
        </div>
        <ul class="ring-legend">
          ${this._segments.map((s) => `
            <li>
              <i style="background:${escapeHtml(s.color || 'var(--sil-chart-1)')}"></i>
              <span>${escapeHtml(s.label)}</span>
              <b>${escapeHtml(s.valueText)}</b>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }

  get title() { return this.getAttribute('title') || ''; }
  set title(val) { val ? this.setAttribute('title', String(val)) : this.removeAttribute('title'); }
  get subtitle() { return this.getAttribute('subtitle') || ''; }
  set subtitle(val) { val ? this.setAttribute('subtitle', String(val)) : this.removeAttribute('subtitle'); }
  get totalLabel() { return this.getAttribute('total-label') || ''; }
  set totalLabel(val) { val ? this.setAttribute('total-label', String(val)) : this.removeAttribute('total-label'); }
  get segments() { return this._segments; }
  set segments(val) { if (Array.isArray(val)) { this._segments = val; this._render(); } }
}

export function defineRingChart(tagName = 'sil-ring-chart') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilRingChart);
  }
}

defineAttributeProperties(SilRingChart, {
  "centerValue": {
    "attribute": "center-value",
    "type": "string"
  },
  "centerUnit": {
    "attribute": "center-unit",
    "type": "string"
  },
  "centerCaption": {
    "attribute": "center-caption",
    "type": "string"
  }
});
