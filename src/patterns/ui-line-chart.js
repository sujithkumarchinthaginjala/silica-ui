/**
 * @file ui-line-chart.js
 * @description Standalone Silica UI Trend / Line Chart (<sil-line-chart>) Web Component (Study 09).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const DEFAULT_SERIES = {};

const LINE_CHART_CSS = /* css */ `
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

  h4 {
    font-size: 14px;
    font-weight: 550;
    margin: 0 0 6px;
  }

  .sub {
    font-size: 11px;
    line-height: 1.6;
    color: var(--sil-muted);
    margin: 0;
  }

  .visual-number {
    font-size: 36px;
    line-height: 1.1;
    letter-spacing: -1.5px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    margin: 12px 0 6px;
  }

  .visual-number small {
    font-size: 12px;
    letter-spacing: 0;
    color: var(--sil-muted);
    font-weight: 400;
  }

  .visual-tabs {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .visual-tabs button {
    border: 1px solid transparent;
    background: none;
    color: var(--sil-muted);
    padding: 7px 10px;
    border-radius: 6px;
    font: inherit;
    font-size: 11px;
    cursor: pointer;
  }

  .visual-tabs button:hover {
    color: var(--sil-text);
  }

  .visual-tabs button:focus-visible,
  summary:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .visual-tabs button[aria-pressed="true"] {
    border-color: var(--sil-line);
    background: var(--sil-canvas);
    color: var(--sil-text);
  }

  svg.visual-chart {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .visual-chart text {
    fill: var(--sil-muted);
    font: 11px var(--sil-font-family-sans);
  }

  .visual-chart .grid {
    stroke: var(--sil-chart-grid);
    stroke-dasharray: 3 5;
    stroke-width: 1;
  }

  .visual-chart .series {
    fill: none;
    stroke: var(--sil-chart-1);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .visual-chart .point {
    fill: var(--sil-surface);
    stroke: var(--sil-chart-1);
    stroke-width: 2;
  }

  .visual-chart .area {
    fill: var(--sil-accent-soft);
  }

  .visual-data {
    margin-top: 16px;
    font-size: 11px;
    color: var(--sil-muted);
  }

  .visual-data summary {
    cursor: pointer;
    padding: 8px 0;
  }

  .visual-data table {
    width: 100%;
    border-collapse: collapse;
    color: var(--sil-text);
  }

  .visual-data th,
  .visual-data td {
    text-align: left;
    padding: 8px;
    border-bottom: 1px solid var(--sil-line);
  }

  @media (max-width: 600px) {
    .visual-card { padding: 18px; }
    .visual-top { gap: 12px; }
  }
`;

const sheet = createSheet(LINE_CHART_CSS);

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export class SilLineChart extends HTMLElementBase {
  static get observedAttributes() {
    return ['title', 'subtitle', 'unit', 'period', 'series'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, LINE_CHART_CSS);
    this._series = DEFAULT_SERIES;
    this.shadowRoot.innerHTML = `
      <div class="visual-card" part="card">
        <div class="visual-top">
          <div>
            <h4 part="title"></h4>
            <p class="sub" data-sub></p>
            <div class="visual-number" data-total></div>
            <p class="sub" data-period-cap></p>
          </div>
          <div class="visual-tabs" part="tabs" role="group" aria-label="Chart period"></div>
        </div>
        <div data-plot></div>
        <details class="visual-data">
          <summary>View chart data</summary>
          <table>
            <thead><tr><th scope="col">Period</th><th scope="col">Value</th></tr></thead>
            <tbody data-rows></tbody>
          </table>
        </details>
      </div>
    `;
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['title', 'subtitle', 'unit', 'period', 'series']) upgradeProperty(this, p);
    this._render();
  }

  attributeChangedCallback(name) {
    if (!isBrowser) return;
    if (name === 'series') {
      try {
        const parsed = JSON.parse(this.getAttribute('series') || 'null');
        if (parsed && typeof parsed === 'object') this._series = parsed;
      } catch { /* ignore */ }
    }
    this._render();
  }

  _render() {
    if (!this.shadowRoot) return;
    const keys = Object.keys(this._series);
    if (!keys.length) {
      this.shadowRoot.querySelector('h4').textContent = this.title || 'No data yet';
      this.shadowRoot.querySelector('[data-sub]').textContent = this.subtitle || 'Supply a series to display a chart.';
      for (const selector of ['[data-total]', '[data-period-cap]', '.visual-tabs', '[data-plot]', 'tbody']) {
        this.shadowRoot.querySelector(selector)?.replaceChildren();
      }
      return;
    }
    const activeKey = keys.includes(this.period) ? this.period : keys[0];
    const current = this._series[activeKey];
    const values = current.values || [];
    const labels = current.labels || [];
    const max = Math.max(1, current.max || Math.max(...values, 1));

    this.shadowRoot.querySelector('h4').textContent = this.title || 'Trend';
    this.shadowRoot.querySelector('[data-sub]').textContent = this.subtitle || '';

    const sum = values.reduce((a, b) => a + b, 0);
    const unit = this.unit || '';
    this.shadowRoot.querySelector('[data-total]').innerHTML = `${sum} <small>${escapeHtml(unit)}</small>`;
    this.shadowRoot.querySelector('[data-period-cap]').textContent = current.caption || '';

    const tabsEl = this.shadowRoot.querySelector('.visual-tabs');
    tabsEl.hidden = keys.length <= 1;
    tabsEl.innerHTML = keys.map((k) =>
      `<button type="button" data-period="${escapeHtml(k)}" aria-pressed="${k === activeKey}">${escapeHtml(this._series[k].label || k)}</button>`
    ).join('');
    tabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.period = btn.dataset.period;
        this.dispatchEvent(new CustomEvent('sil-chart-period', {
          bubbles: true,
          composed: true,
          detail: { period: this.period }
        }));
      });
    });

    const points = values.map((v, i) => [
      values.length === 1 ? 278 : 36 + (i * 484) / (values.length - 1),
      176 - (v / max) * 144
    ]);
    let svg = `<svg class="visual-chart" viewBox="0 0 550 208" role="img" aria-label="${escapeHtml(this.title || 'Line chart')}; detailed values below"><title>${escapeHtml(current.label || activeKey)}</title>`;
    [0, 0.5, 1].forEach((n) => {
      const y = 176 - n * 144;
      svg += `<path class="grid" d="M36 ${y}H520"/><text x="2" y="${y + 4}">${Math.round(max * n)}</text>`;
    });
    const line = points.map((p) => p.join(',')).join(' ');
    if (points.length > 1) {
      svg += `<polygon class="area" points="36,176 ${line} 520,176"/><polyline class="series" points="${line}"/>`;
    }
    points.forEach((p, i) => {
      const anchor = i === 0 ? 'start' : i === values.length - 1 ? 'end' : 'middle';
      svg += `<circle class="point" cx="${p[0]}" cy="${p[1]}" r="3"><title>${escapeHtml(labels[i])}: ${values[i]}</title></circle>`;
      svg += `<text x="${p[0]}" y="201" text-anchor="${anchor}">${escapeHtml(labels[i])}</text>`;
    });
    svg += '</svg>';

    this.shadowRoot.querySelector('[data-plot]').innerHTML = svg;
    this.shadowRoot.querySelector('[data-rows]').innerHTML = values.map((v, i) =>
      `<tr><th scope="row">${escapeHtml(labels[i])}</th><td>${v}</td></tr>`
    ).join('');
  }

  get title() { return this.getAttribute('title') || ''; }
  set title(val) { val ? this.setAttribute('title', String(val)) : this.removeAttribute('title'); }
  get subtitle() { return this.getAttribute('subtitle') || ''; }
  set subtitle(val) { val ? this.setAttribute('subtitle', String(val)) : this.removeAttribute('subtitle'); }
  get unit() { return this.getAttribute('unit') || ''; }
  set unit(val) { val ? this.setAttribute('unit', String(val)) : this.removeAttribute('unit'); }
  get period() { return this.getAttribute('period') || 'week'; }
  set period(val) { this.setAttribute('period', String(val || 'week')); }
  get series() { return this._series; }
  set series(val) {
    if (val && typeof val === 'object') {
      this._series = val;
      this._render();
    }
  }
}

export function defineLineChart(tagName = 'sil-line-chart') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilLineChart);
  }
}
