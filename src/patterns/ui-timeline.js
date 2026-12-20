import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-timeline.js
 * @description Minimal Silica UI Timeline (<sil-timeline>) Web Component.
 * Vertical activity, audit, or tracking feed with status dots/icons and timestamps.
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

const TIMELINE_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
  }

  li {
    position: relative;
    display: grid;
    grid-template-columns: 22px 1fr;
    gap: 12px;
    padding-bottom: 18px;
  }

  li:last-child {
    padding-bottom: 0;
  }

  :host([compact]) li {
    padding-bottom: 12px;
  }

  :host([compact]) li:last-child {
    padding-bottom: 0;
  }

  .rail {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .rail::after {
    content: "";
    flex: 1;
    width: 1px;
    margin-top: 6px;
    background: var(--sil-line);
  }

  li:last-child .rail::after {
    display: none;
  }

  .marker {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 10px;
    height: 10px;
    margin-top: 4px;
    border-radius: 4px 1px 4px 1px;
    border: 1.5px solid var(--sil-line);
    background: var(--sil-surface);
    color: var(--sil-muted);
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .marker.has-icon {
    width: 22px;
    height: 22px;
    margin-top: 0;
    border-radius: 7px 2px 7px 2px;
    border-width: 1px;
  }

  .marker svg {
    width: 12px;
    height: 12px;
    display: block;
  }

  .marker[data-status="accent"] {
    border-color: var(--sil-accent);
    background: var(--sil-accent);
    color: var(--sil-on-accent);
  }

  .marker[data-status="accent"].has-icon {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .marker[data-status="success"] {
    border-color: var(--success, var(--sil-accent));
    background: var(--success, var(--sil-accent));
    color: var(--sil-surface);
  }

  .marker[data-status="warning"] {
    border-color: var(--warning, var(--sil-accent));
    background: var(--warning, var(--sil-accent));
    color: var(--sil-surface);
  }

  .marker[data-status="danger"] {
    border-color: var(--danger, var(--sil-accent));
    background: var(--danger, var(--sil-accent));
    color: var(--sil-surface);
  }

  .content {
    min-width: 0;
    padding-top: 0;
  }

  .row-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .title {
    margin: 0;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--sil-text);
    line-height: 1.35;
  }

  .time {
    font-size: 11px;
    color: var(--sil-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .desc {
    margin: 3px 0 0;
    font-size: 12px;
    line-height: 1.45;
    color: var(--sil-muted);
  }

  .meta {
    display: inline-block;
    margin-top: 5px;
    padding: 2px 7px;
    border-radius: 6px 2px 6px 2px;
    background: var(--sil-canvas);
    color: var(--sil-muted);
    font-size: 10.5px;
    font-weight: 500;
  }
`;

const timelineSheet = createSheet(TIMELINE_CSS);

export class SilTimeline extends HTMLElementBase {
  static get observedAttributes() {
    return ['items', 'compact', 'aria-label'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._itemsProp = [];
    this._list = document.createElement('ol');
    this._list.setAttribute('part', 'list');
    this.shadowRoot.appendChild(this._list);
    applyStyles(this.shadowRoot, timelineSheet, TIMELINE_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['items', 'compact']) upgradeProperty(this, p);
    this._render();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._list) return;
    if (name === 'items') {
      try {
        const parsed = JSON.parse(this.getAttribute('items') || '[]');
        if (Array.isArray(parsed)) this._itemsProp = parsed;
      } catch { /* ignore invalid JSON */ }
    }
    this._render();
  }

  _render() {
    this._list.setAttribute('aria-label', this.getAttribute('aria-label') || 'Timeline');
    this._list.replaceChildren();
    const list = Array.isArray(this._itemsProp) ? this._itemsProp : [];
    list.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const li = document.createElement('li');
      li.setAttribute('part', 'item');

      const rail = document.createElement('div');
      rail.className = 'rail';
      rail.setAttribute('aria-hidden', 'true');

      const marker = document.createElement('span');
      const status = item.status || 'default';
      marker.className = item.icon ? 'marker has-icon' : 'marker';
      marker.setAttribute('data-status', status);
      marker.setAttribute('part', 'marker');
      if (item.icon) {
        const svg = renderIconSvg(item.icon, { size: 12 });
        if (svg) marker.innerHTML = svg;
      }
      rail.appendChild(marker);

      const content = document.createElement('div');
      content.className = 'content';

      const head = document.createElement('div');
      head.className = 'row-head';
      const title = document.createElement('h4');
      title.className = 'title';
      title.textContent = String(item.title || '');
      head.appendChild(title);
      if (item.time) {
        const time = document.createElement('span');
        time.className = 'time';
        time.textContent = String(item.time);
        head.appendChild(time);
      }
      content.appendChild(head);

      if (item.description) {
        const desc = document.createElement('p');
        desc.className = 'desc';
        desc.textContent = String(item.description);
        content.appendChild(desc);
      }

      if (item.meta) {
        const meta = document.createElement('span');
        meta.className = 'meta';
        meta.textContent = String(item.meta);
        content.appendChild(meta);
      }

      li.appendChild(rail);
      li.appendChild(content);
      this._list.appendChild(li);
    });
  }

  get items() { return Array.isArray(this._itemsProp) ? this._itemsProp : []; }
  set items(val) {
    this._itemsProp = Array.isArray(val) ? val : [];
    this._render();
  }

  get compact() { return this.hasAttribute('compact'); }
  set compact(val) { val ? this.setAttribute('compact', '') : this.removeAttribute('compact'); }
}

export function defineTimeline(tagName = 'sil-timeline') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilTimeline);
  }
}

defineAttributeProperties(SilTimeline, {
  "compact": { "attribute": "compact", "type": "boolean" }
});
