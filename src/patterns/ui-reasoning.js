import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-reasoning.js
 * @description Standalone Silica UI Reasoning / Chain-of-Thought (<sil-reasoning>) Web Component (Study 12).
 * Lightweight inline collapsible trace with Silica's 2px vertical accent guide when expanded.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';
import { defineLoader } from '../primitives/ui-loader.js';

const REASONING_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .reasoning-root {
    display: grid;
    gap: 6px;
  }

  .reasoning-trigger {
    width: fit-content;
    max-width: 100%;
    min-height: 28px;
    padding: 2px 6px 2px 0;
    border: 0;
    border-radius: 6px 2px 6px 2px;
    background: transparent;
    color: var(--sil-muted);
    font: 500 12px/1.2 var(--sil-font-family-sans);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: color 140ms ease;
  }

  .reasoning-trigger:hover,
  .reasoning-root[data-open="true"] .reasoning-trigger,
  .reasoning-root[data-active="true"] .reasoning-trigger {
    color: var(--sil-text);
  }

  .reasoning-trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .reasoning-lead-icon {
    color: var(--sil-accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .reasoning-lead-icon[hidden] {
    display: none;
  }

  .reasoning-meta {
    font: 500 10.5px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
  }

  .reasoning-chevron {
    display: inline-flex;
    color: var(--sil-muted);
    transition: transform 160ms ease;
  }

  .reasoning-root[data-open="true"] .reasoning-chevron {
    transform: rotate(180deg);
  }

  .reasoning-body {
    margin-inline-start: 6px;
    padding: 2px 0 2px 12px;
    border-inline-start: 2px solid var(--sil-line);
    display: grid;
    gap: 8px;
  }

  .reasoning-root[data-active="true"] .reasoning-body {
    border-inline-start-color: var(--sil-accent);
  }

  .reasoning-body[hidden] {
    display: none;
  }

  .reasoning-prose {
    white-space: pre-wrap;
    color: var(--sil-muted);
    font-size: 12px;
    line-height: 1.6;
  }

  .reasoning-prose[hidden],
  .reasoning-steps[hidden] {
    display: none;
  }

  .reasoning-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 7px;
  }

  .reasoning-step {
    display: grid;
    grid-template-columns: 18px minmax(0, 1fr);
    gap: 8px;
    align-items: start;
    font-size: 12px;
    line-height: 1.5;
  }

  .step-idx {
    font: 550 10px/1.6 var(--sil-font-family-mono);
    color: var(--sil-accent);
  }

  .step-title {
    font-weight: 500;
    color: var(--sil-text);
  }

  .step-detail {
    color: var(--sil-muted);
    font-size: 11px;
    margin-top: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .reasoning-trigger,
    .reasoning-chevron {
      transition: none !important;
    }
  }
`;

const reasoningSheet = createSheet(REASONING_CSS);

/**
 * Collapsible Chain-of-Thought / reasoning trace with live streaming timer.
 */
export class SilReasoning extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'streaming', 'duration', 'label', 'text', 'auto-collapse'];
  }

  constructor() {
    super();
    this._stepsData = [];
    this._manualToggled = false;
    this._streamStart = 0;
    this._timer = null;
    this._elapsedSec = 0;
    if (!isBrowser) return;

    defineLoader();
    this._shadow = this.attachShadow({ mode: 'open' });
    applyStyles(this._shadow, reasoningSheet, REASONING_CSS);
    this._shadow.innerHTML = `
      <div class="reasoning-root" part="root" data-open="false" data-active="false">
        <button type="button" class="reasoning-trigger" part="trigger" aria-expanded="false" aria-controls="reasoning-body">
          <sil-loader size="sm" class="reasoning-lead-icon" data-loader hidden></sil-loader>
          <span class="reasoning-lead-icon" data-spark aria-hidden="true">${renderIconSvg('spark', { size: '13' })}</span>
          <span class="reasoning-title" part="label">Reasoning</span>
          <span class="reasoning-meta" part="duration"></span>
          <span class="reasoning-chevron" aria-hidden="true">${renderIconSvg('chevron-down', { size: '13' })}</span>
        </button>
        <div class="reasoning-body" id="reasoning-body" part="body" hidden>
          <ol class="reasoning-steps" hidden></ol>
          <div class="reasoning-prose" hidden></div>
          <slot></slot>
        </div>
      </div>
    `;

    this._root = this._shadow.querySelector('.reasoning-root');
    this._trigger = this._shadow.querySelector('.reasoning-trigger');
    this._loaderEl = this._shadow.querySelector('[data-loader]');
    this._sparkEl = this._shadow.querySelector('[data-spark]');
    this._titleEl = this._shadow.querySelector('.reasoning-title');
    this._metaEl = this._shadow.querySelector('.reasoning-meta');
    this._bodyEl = this._shadow.querySelector('.reasoning-body');
    this._stepsEl = this._shadow.querySelector('.reasoning-steps');
    this._proseEl = this._shadow.querySelector('.reasoning-prose');

    this._trigger.addEventListener('click', () => {
      this._manualToggled = true;
      this.open = !this.open;
      this.dispatchEvent(new CustomEvent('sil-reasoning-toggle', {
        bubbles: true,
        composed: true,
        detail: { open: this.open }
      }));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of ['open', 'streaming', 'duration', 'label', 'text', 'autoCollapse', 'steps']) {
      upgradeProperty(this, prop);
    }
    this._syncState();
  }

  disconnectedCallback() {
    this._stopTimer();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._root) return;
    if (name === 'streaming') {
      this._handleStreamingChange(this.streaming);
    }
    this._syncState();
  }

  get open() { return this.hasAttribute('open'); }
  set open(val) { this.toggleAttribute('open', Boolean(val)); }

  get streaming() { return this.hasAttribute('streaming'); }
  set streaming(val) { this.toggleAttribute('streaming', Boolean(val)); }

  get autoCollapse() { return this.getAttribute('auto-collapse') !== 'false'; }
  set autoCollapse(val) { this.setAttribute('auto-collapse', val ? 'true' : 'false'); }

  get steps() { return this._stepsData; }
  set steps(val) {
    this._stepsData = Array.isArray(val) ? val : [];
    this._renderSteps();
  }

  _handleStreamingChange(isStreaming) {
    if (isStreaming) {
      this._manualToggled = false;
      this._streamStart = Date.now();
      this._elapsedSec = 0;
      if (!this.open) this.open = true;
      this._startTimer();
    } else {
      this._stopTimer();
      if (this._streamStart && !this.hasAttribute('duration')) {
        const secs = Math.max(1, Math.round((Date.now() - this._streamStart) / 1000));
        this.setAttribute('duration', String(secs));
      }
      if (this.autoCollapse && !this._manualToggled) {
        this.open = false;
      }
    }
  }

  _startTimer() {
    this._stopTimer();
    this._timer = setInterval(() => {
      if (!this.streaming) {
        this._stopTimer();
        return;
      }
      this._elapsedSec = (Date.now() - this._streamStart) / 1000;
      this._metaEl.textContent = `${this._elapsedSec.toFixed(1)}s`;
    }, 100);
  }

  _stopTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _renderSteps() {
    if (!this._stepsEl) return;
    if (!this._stepsData.length) {
      this._stepsEl.innerHTML = '';
      this._stepsEl.hidden = true;
      return;
    }
    this._stepsEl.hidden = false;
    this._stepsEl.innerHTML = '';
    this._stepsData.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'reasoning-step';
      const title = typeof step === 'string' ? step : (step?.title || '');
      const detail = typeof step === 'object' ? (step?.detail || '') : '';
      const num = document.createElement('span');
      num.className = 'step-idx';
      num.textContent = String(idx + 1).padStart(2, '0');
      const content = document.createElement('div');
      const titleEl = document.createElement('div');
      titleEl.className = 'step-title';
      titleEl.textContent = title;
      content.appendChild(titleEl);
      if (detail) {
        const detEl = document.createElement('div');
        detEl.className = 'step-detail';
        detEl.textContent = detail;
        content.appendChild(detEl);
      }
      li.append(num, content);
      this._stepsEl.appendChild(li);
    });
  }

  _syncState() {
    if (!this._root) return;
    const isOpen = this.open;
    const isStreaming = this.streaming;
    const customLabel = this.getAttribute('label');
    const duration = this.getAttribute('duration');
    const text = this.getAttribute('text') || '';

    this._root.dataset.open = String(isOpen);
    this._root.dataset.active = String(isStreaming);
    this._trigger.setAttribute('aria-expanded', String(isOpen));
    this._bodyEl.hidden = !isOpen;
    this._loaderEl.hidden = !isStreaming;
    this._sparkEl.hidden = isStreaming;

    if (customLabel) {
      this._titleEl.textContent = customLabel;
    } else if (isStreaming) {
      this._titleEl.textContent = 'Thinking';
    } else if (duration) {
      this._titleEl.textContent = `Thought for ${duration}s`;
    } else {
      this._titleEl.textContent = 'Reasoning';
    }

    if (isStreaming) {
      if (!this._timer) {
        this._streamStart = this._streamStart || Date.now();
        this._startTimer();
      }
      this._metaEl.textContent = `${this._elapsedSec.toFixed(1)}s`;
    } else {
      this._metaEl.textContent = '';
    }

    this._proseEl.textContent = text;
    this._proseEl.hidden = !text;
    this._renderSteps();
  }
}

export function defineReasoning(tagName = 'sil-reasoning') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilReasoning);
  }
}

defineAttributeProperties(SilReasoning, {
  "duration": { "attribute": "duration", "type": "string" },
  "label": { "attribute": "label", "type": "string" },
  "text": { "attribute": "text", "type": "string" }
});
