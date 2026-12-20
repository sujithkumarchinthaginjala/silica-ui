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
} from '../utils/core-dom.js';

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

  .plot-wrap {
    position: relative;
  }

  .chart-tip {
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
    transform: translate(-50%, calc(-100% - 10px));
    z-index: 20;
  }

  .chart-tip[hidden] {
    display: none;
  }

  .visual-chart .point {
    fill: var(--sil-surface);
    stroke: var(--sil-chart-1);
    stroke-width: 2;
    cursor: pointer;
    transition: r 120ms ease;
  }

  .visual-chart .point:hover,
  .visual-chart .point:focus-visible {
    r: 5;
    outline: none;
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

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgEl(tag, attrs = {}, text = '') {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v));
  }
  if (text) el.textContent = text;
  return el;
}

function normalizeSeries(input) {
  if (input === null || input === undefined) return DEFAULT_SERIES;
  if (typeof input !== 'object' || Array.isArray(input)) {
    console.warn('[sil-line-chart] Invalid series payload: expected a plain object.');
    return DEFAULT_SERIES;
  }

  const normalized = {};
  for (const [key, rawEntry] of Object.entries(input)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
      console.warn(`[sil-line-chart] Rejected invalid series entry "${key}".`);
      continue;
    }

    const rawValues = Array.isArray(rawEntry.values) ? rawEntry.values : [];
    const rawLabels = Array.isArray(rawEntry.labels) ? rawEntry.labels : [];
    const values = [];
    const labels = [];
    let rejectedCount = 0;

    for (let i = 0; i < rawValues.length; i++) {
      const val = rawValues[i];
      if (typeof val === 'number' && Number.isFinite(val)) {
        values.push(val);
        labels.push(String(rawLabels[i] ?? ''));
      } else {
        rejectedCount++;
      }
    }

    if (rejectedCount > 0) {
      console.warn(`[sil-line-chart] Rejected ${rejectedCount} non-finite value(s) in series "${key}".`);
    }

    const entry = {
      label: typeof rawEntry.label === 'string' ? rawEntry.label : String(rawEntry.label ?? key),
      caption: typeof rawEntry.caption === 'string' ? rawEntry.caption : String(rawEntry.caption ?? ''),
      labels,
      values,
    };

    if (typeof rawEntry.max === 'number' && Number.isFinite(rawEntry.max) && rawEntry.max > 0) {
      entry.max = rawEntry.max;
    }

    Object.defineProperty(normalized, key, {
      value: entry,
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
  return normalized;
}

export class SilLineChart extends HTMLElementBase {
  static get observedAttributes() {
    return ['title', 'subtitle', 'unit', 'period', 'series'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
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
        <div class="plot-wrap" data-plot></div>
        <details class="visual-data">
          <summary>View chart data</summary>
          <table>
            <thead><tr><th scope="col">Period</th><th scope="col">Value</th></tr></thead>
            <tbody data-rows></tbody>
          </table>
        </details>
      </div>
    `;
    applyStyles(this.shadowRoot, sheet, LINE_CHART_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['title', 'subtitle', 'unit', 'period', 'series']) upgradeProperty(this, p);
    this._render();
  }

  attributeChangedCallback(name) {
    if (!isBrowser) return;
    if (name === 'series') {
      const raw = this.getAttribute('series');
      if (!raw) {
        this._series = DEFAULT_SERIES;
      } else {
        try {
          const parsed = JSON.parse(raw);
          this._series = normalizeSeries(parsed);
        } catch {
          console.warn('[sil-line-chart] Invalid JSON in series attribute.');
          this._series = DEFAULT_SERIES;
        }
      }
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
    const max = Math.max(1, current.max || (values.length ? Math.max(...values, 1) : 1));

    this.shadowRoot.querySelector('h4').textContent = this.title || 'Trend';
    this.shadowRoot.querySelector('[data-sub]').textContent = this.subtitle || '';

    const sum = values.reduce((a, b) => a + b, 0);
    const unit = this.unit || '';
    const totalEl = this.shadowRoot.querySelector('[data-total]');
    const totalNodes = [document.createTextNode(unit ? `${sum} ` : String(sum))];
    if (unit) {
      const smallEl = document.createElement('small');
      smallEl.textContent = unit;
      totalNodes.push(smallEl);
    }
    totalEl.replaceChildren(...totalNodes);
    this.shadowRoot.querySelector('[data-period-cap]').textContent = current.caption || '';

    const tabsEl = this.shadowRoot.querySelector('.visual-tabs');
    tabsEl.hidden = keys.length <= 1;
    const tabButtons = keys.map((k) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.period = k;
      btn.setAttribute('aria-pressed', String(k === activeKey));
      btn.textContent = this._series[k].label || k;
      btn.addEventListener('click', () => {
        this.period = k;
        this.dispatchEvent(new CustomEvent('sil-chart-period', {
          bubbles: true,
          composed: true,
          detail: { period: this.period }
        }));
      });
      return btn;
    });
    tabsEl.replaceChildren(...tabButtons);

    const points = values.map((v, i) => [
      values.length === 1 ? 278 : 36 + (i * 484) / (values.length - 1),
      176 - (v / max) * 144
    ]);

    const svgEl = createSvgEl('svg', {
      class: 'visual-chart',
      viewBox: '0 0 550 208',
      role: 'group',
      'aria-label': `${this.title || 'Line chart'}; detailed values below`
    });

    const plotEl = this.shadowRoot.querySelector('[data-plot]');
    const tipEl = document.createElement('div');
    tipEl.className = 'chart-tip';
    tipEl.setAttribute('role', 'tooltip');
    tipEl.hidden = true;

    const showTip = (circle, text) => {
      tipEl.textContent = text;
      const pr = plotEl.getBoundingClientRect();
      const cr = circle.getBoundingClientRect();
      tipEl.style.left = `${cr.left - pr.left + cr.width / 2}px`;
      tipEl.style.top = `${cr.top - pr.top}px`;
      tipEl.hidden = false;
    };
    const hideTip = () => { tipEl.hidden = true; };

    [0, 0.5, 1].forEach((n) => {
      const y = 176 - n * 144;
      svgEl.appendChild(createSvgEl('path', { class: 'grid', d: `M36 ${y}H520` }));
      svgEl.appendChild(createSvgEl('text', { x: 2, y: y + 4 }, String(Math.round(max * n))));
    });

    const line = points.map((p) => p.join(',')).join(' ');
    if (points.length > 1) {
      svgEl.appendChild(createSvgEl('polygon', { class: 'area', points: `36,176 ${line} 520,176` }));
      svgEl.appendChild(createSvgEl('polyline', { class: 'series', points: line }));
    }

    points.forEach((p, i) => {
      const anchor = i === 0 ? 'start' : i === values.length - 1 ? 'end' : 'middle';
      const label = `${labels[i] ?? ''}: ${values[i]}${unit ? ` ${unit}` : ''}`;
      const circle = createSvgEl('circle', {
        class: 'point',
        cx: p[0],
        cy: p[1],
        r: 3.5,
        tabindex: '0',
        role: 'img',
        'aria-label': label,
      });
      circle.addEventListener('pointerenter', () => showTip(circle, label));
      circle.addEventListener('pointerleave', hideTip);
      circle.addEventListener('focus', () => showTip(circle, label));
      circle.addEventListener('blur', hideTip);
      svgEl.appendChild(circle);
      svgEl.appendChild(createSvgEl('text', { x: p[0], y: 201, 'text-anchor': anchor }, labels[i] ?? ''));
    });

    plotEl.replaceChildren(svgEl, tipEl);

    const rowNodes = values.map((v, i) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = labels[i] ?? '';
      const td = document.createElement('td');
      td.textContent = String(v);
      tr.append(th, td);
      return tr;
    });
    this.shadowRoot.querySelector('[data-rows]').replaceChildren(...rowNodes);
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
    this._series = normalizeSeries(val);
    this._render();
  }
}

export function defineLineChart(tagName = 'sil-line-chart') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilLineChart);
  }
}
