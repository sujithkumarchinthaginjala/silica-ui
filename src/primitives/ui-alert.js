/**
 * @file ui-alert.js
 * @description Standalone Silica UI inline alert (<sil-alert>) Web Component.
 * Crisp matte notice container with full-height semantic left seam, tinted icon well,
 * responsive inline action alignment, and dismissible support.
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

const VARIANTS = new Set(['info', 'success', 'warning', 'danger']);
const SYMBOL_NAMES = { info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

const ALERT_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    --_alert-color: var(--sil-accent);
    --_alert-soft: var(--sil-accent-soft);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([variant="success"]) {
    --_alert-color: var(--sil-color-status-success, var(--success));
    --_alert-soft: var(--sil-color-status-success-soft, var(--sil-accent-soft));
  }

  :host([variant="warning"]) {
    --_alert-color: var(--sil-color-status-warning, var(--warning));
    --_alert-soft: var(--sil-color-status-warning-soft, var(--sil-accent-soft));
  }

  :host([variant="danger"]) {
    --_alert-color: var(--sil-color-status-danger, var(--danger));
    --_alert-soft: var(--sil-color-status-danger-soft, var(--sil-accent-soft));
  }

  .alert {
    position: relative;
    display: flex;
    align-items: center;
    gap: 11px;
    min-height: 46px;
    padding: 8px 13px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-bottom-color: var(--_alert-color);
    box-shadow: inset 0 -2px 0 0 var(--_alert-color);
    border-radius: 12px 4px 12px 4px;
    color: var(--sil-text);
    font-family: var(--sil-font-family-sans);
    box-sizing: border-box;
  }

  .symbol {
    width: 28px;
    height: 28px;
    background: var(--_alert-soft);
    color: var(--_alert-color);
    display: grid;
    place-items: center;
    border-radius: 8px 2px 8px 2px;
    flex-shrink: 0;
  }

  .copy {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 14px;
  }

  .text-group {
    flex: 1 1 200px;
    min-width: 0;
    display: grid;
    gap: 2px;
  }

  .title {
    display: block;
    font-size: 12.5px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.01em;
    color: var(--sil-text);
  }

  .description {
    display: block;
    font-size: 12px;
    color: var(--sil-text);
    line-height: 1.45;
  }

  .title[hidden],
  .description[hidden],
  .title-attr[hidden],
  .desc-attr[hidden] {
    display: none;
  }

  .actions {
    display: inline-flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    flex-shrink: 0;
  }

  .actions[hidden] {
    display: none;
  }

  .close-btn {
    border: 0;
    background: transparent;
    color: var(--sil-muted);
    width: 28px;
    height: 28px;
    border-radius: 7px 2px 7px 2px;
    display: grid;
    place-items: center;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
    margin: 0 -2px 0 0;
    transition: background 140ms ease, color 140ms ease;
  }

  .close-btn:hover {
    background: var(--_alert-soft);
    color: var(--_alert-color);
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .close-btn[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .close-btn {
      transition: none !important;
    }
  }

  @media (forced-colors: active) {
    .alert {
      border-color: CanvasText;
    }
  }
`;

const alertSheet = createSheet(ALERT_CSS);

let cachedTemplate = null;
function getTemplate() {
  if (cachedTemplate) return cachedTemplate;
  const tpl = document.createElement('template');
  tpl.innerHTML = `
    <div class="alert" part="alert" role="status">
      <span class="symbol" part="symbol" aria-hidden="true"><slot name="icon">${renderIconSvg('info', { size: '14' })}</slot></span>
      <div class="copy" part="body">
        <div class="text-group">
          <strong class="title" part="title"><span class="title-attr" hidden></span><slot name="title"></slot></strong>
          <div class="description" part="description"><span class="desc-attr" hidden></span><slot></slot></div>
        </div>
        <div class="actions" part="actions" hidden><slot name="actions"></slot></div>
      </div>
      <button type="button" class="close-btn" part="close" aria-label="Dismiss alert" hidden>${renderIconSvg('close', { size: '14' })}</button>
    </div>
  `;
  cachedTemplate = tpl;
  return tpl;
}

export class SilAlert extends HTMLElementBase {
  static get observedAttributes() {
    return ['variant', 'title', 'description', 'dismissible'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, alertSheet, ALERT_CSS);
    this.shadowRoot.appendChild(getTemplate().content.cloneNode(true));
    this._alertEl = this.shadowRoot.querySelector('.alert');
    this._iconSlot = this.shadowRoot.querySelector('slot[name="icon"]');
    this._titleEl = this.shadowRoot.querySelector('.title');
    this._descEl = this.shadowRoot.querySelector('.description');
    this._titleAttrEl = this.shadowRoot.querySelector('.title-attr');
    this._titleSlot = this.shadowRoot.querySelector('slot[name="title"]');
    this._descAttrEl = this.shadowRoot.querySelector('.desc-attr');
    this._defaultSlot = this.shadowRoot.querySelector('.description slot');
    this._actionsEl = this.shadowRoot.querySelector('.actions');
    this._actionsSlot = this.shadowRoot.querySelector('slot[name="actions"]');
    this._closeBtn = this.shadowRoot.querySelector('.close-btn');
    this._onClose = () => this.dismiss();
    this._onSlotChange = () => this._syncSlots();
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'variant');
    upgradeProperty(this, 'title');
    upgradeProperty(this, 'description');
    upgradeProperty(this, 'dismissible');
    this._closeBtn.addEventListener('click', this._onClose);
    this._actionsSlot.addEventListener('slotchange', this._onSlotChange);
    this._titleSlot.addEventListener('slotchange', this._onSlotChange);
    this._defaultSlot.addEventListener('slotchange', this._onSlotChange);
    this._sync();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._closeBtn.removeEventListener('click', this._onClose);
    this._actionsSlot.removeEventListener('slotchange', this._onSlotChange);
    this._titleSlot.removeEventListener('slotchange', this._onSlotChange);
    this._defaultSlot.removeEventListener('slotchange', this._onSlotChange);
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._alertEl) return;
    this._sync();
  }

  _hasDefaultSlotContent() {
    return Array.from(this.childNodes).some(
      (n) => (n.nodeType === 1 && !n.hasAttribute('slot')) || (n.nodeType === 3 && n.textContent.trim().length > 0)
    );
  }

  _syncSlots() {
    if (!this._actionsEl) return;
    const hasActions = this._actionsSlot.assignedNodes({ flatten: true }).some(
      (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())
    );
    this._actionsEl.hidden = !hasActions;
  }

  _sync() {
    const v = this.variant;
    const iconMarkup = renderIconSvg(SYMBOL_NAMES[v] || 'info', { size: '14' });
    if (this._lastVariant !== v) {
      this._lastVariant = v;
      this._iconSlot.innerHTML = iconMarkup;
    }
    this._alertEl.setAttribute('role', v === 'danger' || v === 'warning' ? 'alert' : 'status');

    const titleAttr = this.getAttribute('title');
    const hasSlottedTitle = Boolean(this.querySelector('[slot="title"]'));
    const hasTitle = hasSlottedTitle || Boolean(titleAttr);
    this._titleAttrEl.textContent = (!hasSlottedTitle && titleAttr) ? titleAttr : '';
    this._titleAttrEl.hidden = hasSlottedTitle || !titleAttr;
    this._titleEl.hidden = !hasTitle;

    const descAttr = this.getAttribute('description');
    const hasSlottedDesc = this._hasDefaultSlotContent();
    const hasDesc = hasSlottedDesc || Boolean(descAttr);
    this._descAttrEl.textContent = (!hasSlottedDesc && descAttr) ? descAttr : '';
    this._descAttrEl.hidden = hasSlottedDesc || !descAttr;
    this._descEl.hidden = !hasDesc;
    this._descEl.style.color = hasTitle ? 'var(--sil-muted)' : 'var(--sil-text)';

    this._closeBtn.hidden = !this.hasAttribute('dismissible');
    this._syncSlots();
  }

  dismiss() {
    const ev = new CustomEvent('sil-alert-dismiss', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { variant: this.variant }
    });
    if (this.dispatchEvent(ev)) {
      this.hidden = true;
    }
  }

  get variant() {
    const v = (this.getAttribute('variant') || 'info').toLowerCase();
    return VARIANTS.has(v) ? v : 'info';
  }

  set variant(val) {
    const v = String(val || 'info').toLowerCase();
    this.setAttribute('variant', VARIANTS.has(v) ? v : 'info');
  }

  get title() {
    return this.getAttribute('title') || '';
  }

  set title(val) {
    if (val == null || val === '') this.removeAttribute('title');
    else this.setAttribute('title', String(val));
  }

  get description() {
    return this.getAttribute('description') || '';
  }

  set description(val) {
    if (val == null || val === '') this.removeAttribute('description');
    else this.setAttribute('description', String(val));
  }

  get dismissible() {
    return this.hasAttribute('dismissible');
  }

  set dismissible(val) {
    this.toggleAttribute('dismissible', Boolean(val));
  }
}

export function defineAlert(tagName = 'sil-alert') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilAlert);
  }
}
