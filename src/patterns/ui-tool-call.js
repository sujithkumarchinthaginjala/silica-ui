import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-tool-call.js
 * @description Standalone Silica UI Tool Call / Execution Trace (<sil-tool-call>) Web Component (Study 12).
 * Lightweight TraceLine + TraceCollapsible pattern matching <sil-reasoning>, composing <sil-button>
 * and <sil-loader> with a 2px vertical left trace guide and optional Silica code output block.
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
import { defineButton } from '../primitives/ui-button.js';
import { defineLoader } from '../primitives/ui-loader.js';

const TOOL_CALL_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .trace-root {
    display: grid;
    gap: 5px;
    --_trace-seam: var(--sil-line);
  }

  .trace-root[data-status="running"] { --_trace-seam: var(--sil-accent); }
  .trace-root[data-status="approval-required"] { --_trace-seam: var(--sil-color-status-warning); }
  .trace-root[data-status="completed"] { --_trace-seam: var(--sil-color-status-success); }
  .trace-root[data-status="error"],
  .trace-root[data-status="denied"] { --_trace-seam: var(--sil-color-status-danger); }

  :host([variant="card"]) .trace-root {
    border: 1px solid var(--sil-line);
    border-inline-start: 2.5px solid var(--_trace-seam);
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-surface);
    padding: 8px 12px;
  }

  .trace-trigger {
    width: fit-content;
    max-width: 100%;
    min-height: 26px;
    padding: 2px 6px 2px 0;
    border: 0;
    border-radius: 6px 2px 6px 2px;
    background: transparent;
    color: var(--sil-muted);
    font: 500 12px/1.3 var(--sil-font-family-sans);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    text-align: left;
    transition: color 140ms ease;
  }

  .trace-trigger[data-collapsible="false"] {
    cursor: default;
  }

  .trace-trigger:hover:not([data-collapsible="false"]),
  .trace-root[data-open="true"] .trace-trigger,
  .trace-root[data-status="running"] .trace-trigger,
  .trace-root[data-status="approval-required"] .trace-trigger {
    color: var(--sil-text);
  }

  .trace-trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .trace-icon {
    color: var(--_trace-seam);
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .trace-root[data-status="pending"] .trace-icon,
  .trace-root[data-status="completed"] .trace-icon {
    color: var(--sil-muted);
  }

  .trace-root[data-status="completed"] .trace-icon[data-success="true"] {
    color: var(--sil-color-status-success);
  }

  .trace-icon[hidden],
  .trace-chevron[hidden],
  .trace-meta[hidden],
  .trace-body[hidden],
  .tool-section[hidden],
  .tool-confirm[hidden] {
    display: none;
  }

  .trace-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .trace-root[data-status="error"] .trace-title,
  .trace-root[data-status="denied"] .trace-title {
    color: var(--sil-color-status-danger);
  }

  .trace-meta {
    font: 500 10.5px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
    white-space: nowrap;
  }

  .trace-chevron {
    display: inline-flex;
    color: var(--sil-muted);
    transition: transform 160ms ease;
  }

  .trace-root[data-open="true"] .trace-chevron {
    transform: rotate(180deg);
  }

  .trace-body {
    margin-inline-start: 6px;
    padding: 4px 0 4px 12px;
    border-inline-start: 2px solid var(--_trace-seam);
    display: grid;
    gap: 8px;
  }

  .tool-section {
    display: grid;
    gap: 4px;
  }

  .tool-section-label {
    font: 550 9.5px/1.2 var(--sil-font-family-mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sil-muted);
  }

  .tool-code {
    margin: 0;
    padding: 9px 11px;
    max-height: 180px;
    overflow: auto;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-surface);
    font: 11px/1.55 var(--sil-font-family-mono);
    color: var(--sil-text);
    white-space: pre-wrap;
    word-break: break-word;
  }

  .tool-error {
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--sil-color-status-danger);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-color-status-danger-soft);
    color: var(--sil-color-status-danger);
    font-size: 11.5px;
    line-height: 1.5;
  }

  .tool-confirm {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    padding: 8px 10px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-surface);
  }

  .tool-confirm-copy {
    font-size: 11.5px;
    color: var(--sil-text);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .tool-confirm-actions {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  @media (prefers-reduced-motion: reduce) {
    .trace-trigger,
    .trace-chevron {
      transition: none !important;
    }
  }
`;

const toolCallSheet = createSheet(TOOL_CALL_CSS);

function formatPayload(val) {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'string') return val.trim();
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

const VALID_STATUSES = new Set(['pending', 'running', 'approval-required', 'completed', 'error', 'denied']);

/**
 * Collapsible AI execution trace & optional human-in-the-loop approval component.
 */
export class SilToolCall extends HTMLElementBase {
  static get observedAttributes() {
    return ['name', 'title', 'status', 'variant', 'duration', 'input', 'output', 'error', 'reason', 'open', 'approve-label', 'deny-label'];
  }

  constructor() {
    super();
    this._inputValue = undefined;
    this._outputValue = undefined;
    if (!isBrowser) return;

    defineButton();
    defineLoader();
    this._shadow = this.attachShadow({ mode: 'open' });
    applyStyles(this._shadow, toolCallSheet, TOOL_CALL_CSS);
    this._shadow.innerHTML = `
      <div class="trace-root" part="panel" data-status="pending" data-open="false">
        <button type="button" class="trace-trigger" part="trigger" aria-expanded="false" aria-controls="tool-body" data-collapsible="true">
          <sil-loader size="sm" class="trace-icon" data-loader hidden></sil-loader>
          <span class="trace-icon" data-icon aria-hidden="true">${renderIconSvg('terminal', { size: '13' })}</span>
          <span class="trace-title" part="title">Tool call</span>
          <span class="trace-meta" part="duration" hidden></span>
          <span class="trace-chevron" aria-hidden="true">${renderIconSvg('chevron-down', { size: '13' })}</span>
        </button>
        <div class="trace-body" id="tool-body" part="body" hidden>
          <div class="tool-section" data-input-wrap hidden>
            <span class="tool-section-label">Input</span>
            <pre class="tool-code" data-input-code></pre>
          </div>
          <div class="tool-section" data-output-wrap hidden>
            <pre class="tool-code" data-output-code></pre>
          </div>
          <div class="tool-section" data-error-wrap hidden>
            <p class="tool-error" data-error-msg></p>
          </div>
          <slot></slot>
          <div class="tool-confirm" part="confirmation" hidden>
            <span class="tool-confirm-copy">
              ${renderIconSvg('shield', { size: '13' })}
              <span data-reason-text>Approve before executing this tool?</span>
            </span>
            <div class="tool-confirm-actions">
              <sil-button size="sm" variant="secondary" data-deny>Deny</sil-button>
              <sil-button size="sm" variant="primary" data-approve>Approve</sil-button>
            </div>
          </div>
        </div>
      </div>
    `;

    this._panel = this._shadow.querySelector('.trace-root');
    this._trigger = this._shadow.querySelector('.trace-trigger');
    this._loaderEl = this._shadow.querySelector('[data-loader]');
    this._iconEl = this._shadow.querySelector('[data-icon]');
    this._titleEl = this._shadow.querySelector('.trace-title');
    this._metaEl = this._shadow.querySelector('.trace-meta');
    this._chevronEl = this._shadow.querySelector('.trace-chevron');
    this._bodyEl = this._shadow.querySelector('.trace-body');
    this._inputWrap = this._shadow.querySelector('[data-input-wrap]');
    this._inputCode = this._shadow.querySelector('[data-input-code]');
    this._outputWrap = this._shadow.querySelector('[data-output-wrap]');
    this._outputCode = this._shadow.querySelector('[data-output-code]');
    this._errorWrap = this._shadow.querySelector('[data-error-wrap]');
    this._errorMsg = this._shadow.querySelector('[data-error-msg]');
    this._confirmBar = this._shadow.querySelector('.tool-confirm');
    this._reasonEl = this._shadow.querySelector('[data-reason-text]');
    this._denyBtn = this._shadow.querySelector('[data-deny]');
    this._approveBtn = this._shadow.querySelector('[data-approve]');

    this._trigger.addEventListener('click', () => {
      if (this._trigger.dataset.collapsible === 'false') return;
      this.open = !this.open;
      this.dispatchEvent(new CustomEvent('sil-tool-toggle', {
        bubbles: true,
        composed: true,
        detail: { open: this.open }
      }));
    });

    this._approveBtn.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('sil-tool-approve', {
        bubbles: true,
        composed: true,
        detail: { name: this.name, input: this.input }
      }));
    });

    this._denyBtn.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('sil-tool-deny', {
        bubbles: true,
        composed: true,
        detail: { name: this.name, input: this.input }
      }));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of ['name', 'title', 'status', 'variant', 'duration', 'input', 'output', 'error', 'reason', 'open', 'approveLabel', 'denyLabel']) {
      upgradeProperty(this, prop);
    }
    this._sync();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._panel) return;
    if (name === 'status' && newVal === 'approval-required' && !this.open) {
      this.open = true;
    }
    this._sync();
  }

  get open() { return this.hasAttribute('open'); }
  set open(val) { this.toggleAttribute('open', Boolean(val)); }

  get status() {
    const val = (this.getAttribute('status') || 'pending').toLowerCase();
    return VALID_STATUSES.has(val) ? val : 'pending';
  }
  set status(val) { this.setAttribute('status', String(val || 'pending')); }

  get input() {
    return this._inputValue !== undefined ? this._inputValue : (this.getAttribute('input') ?? '');
  }
  set input(val) {
    this._inputValue = val;
    this._sync();
  }

  get output() {
    return this._outputValue !== undefined ? this._outputValue : (this.getAttribute('output') ?? '');
  }
  set output(val) {
    this._outputValue = val;
    this._sync();
  }

  _sync() {
    if (!this._panel) return;
    const status = this.status;
    const isRunning = status === 'running';
    const rawLabel = this.getAttribute('title') || this.getAttribute('name') || 'Tool call';
    const duration = this.getAttribute('duration') || '';

    const inputStr = formatPayload(this.input);
    const outputStr = formatPayload(this.output);
    const errStr = this.getAttribute('error') || '';
    const hasDetails = Boolean(outputStr || errStr || inputStr || status === 'approval-required');

    const isOpen = hasDetails && (this.open || status === 'approval-required');

    this._panel.dataset.status = status;
    this._panel.dataset.open = String(isOpen);
    this._trigger.dataset.collapsible = String(hasDetails);
    this._trigger.setAttribute('aria-expanded', String(isOpen));
    this._bodyEl.hidden = !isOpen;
    this._chevronEl.hidden = !hasDetails;

    this._loaderEl.hidden = !isRunning;
    this._iconEl.hidden = isRunning;

    this._titleEl.textContent = rawLabel;
    this._metaEl.textContent = duration;
    this._metaEl.hidden = !duration;

    this._inputCode.textContent = inputStr;
    this._inputWrap.hidden = !inputStr || (Boolean(outputStr) && !this.hasAttribute('variant'));

    this._outputCode.textContent = outputStr;
    this._outputWrap.hidden = !outputStr;

    this._errorMsg.textContent = errStr;
    this._errorWrap.hidden = !errStr;

    this._confirmBar.hidden = status !== 'approval-required';
    this._reasonEl.textContent = this.getAttribute('reason') || 'Approve before executing this tool?';
    this._approveBtn.textContent = this.getAttribute('approve-label') || 'Approve';
    this._denyBtn.textContent = this.getAttribute('deny-label') || 'Deny';
  }
}

export function defineToolCall(tagName = 'sil-tool-call') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilToolCall);
  }
}

defineAttributeProperties(SilToolCall, {
  "name": { "attribute": "name", "type": "string" },
  "title": { "attribute": "title", "type": "string" },
  "variant": { "attribute": "variant", "type": "string" },
  "duration": { "attribute": "duration", "type": "string" },
  "error": { "attribute": "error", "type": "string" },
  "reason": { "attribute": "reason", "type": "string" },
  "approveLabel": { "attribute": "approve-label", "type": "string" },
  "denyLabel": { "attribute": "deny-label", "type": "string" }
});
