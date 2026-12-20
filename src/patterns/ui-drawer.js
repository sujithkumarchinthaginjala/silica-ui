import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-drawer.js
 * @description Standalone Silica UI Drawer / Sheet (<sil-drawer>) Web Component.
 * Edge-anchored temporary layer using native modal <dialog>, RAISED_CONTOUR_CSS,
 * Escape/backdrop dismissal, keyboard focus trapping, and focus return.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS
} from '../utils/core-dom.js';
import { renderIconSvg } from '../utils/icons.js';

const DRAWER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: contents;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  dialog.utility-drawer {
    position: fixed;
    inset: 16px 16px 16px auto;
    margin: 0;
    width: var(--drawer-width, 380px);
    max-width: calc(100vw - 32px);
    height: calc(100dvh - 32px);
    max-height: calc(100dvh - 32px);
    padding: 0;
    color: var(--sil-text);
    overflow: visible;
    box-sizing: border-box;
  }

  :host([placement="left"]) dialog.utility-drawer {
    inset: 16px auto 16px 16px;
  }

  :host([placement="bottom"]) dialog.utility-drawer {
    inset: auto 16px 16px 16px;
    width: calc(100vw - 32px);
    max-width: calc(100vw - 32px);
    height: min(520px, 80dvh);
    max-height: calc(100dvh - 32px);
  }

  dialog.utility-drawer::backdrop {
    background: var(--sil-color-backdrop);
  }

  dialog.utility-drawer[open] {
    display: flex;
    flex-direction: column;
    animation: drawer-in 200ms cubic-bezier(0.2, 0.7, 0.2, 1);
  }

  @keyframes drawer-in {
    from {
      opacity: 0;
      transform: translateX(12px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  :host([placement="left"]) dialog.utility-drawer[open] {
    animation-name: drawer-in-left;
  }

  @keyframes drawer-in-left {
    from {
      opacity: 0;
      transform: translateX(-12px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  :host([placement="bottom"]) dialog.utility-drawer[open] {
    animation-name: drawer-in-bottom;
  }

  @keyframes drawer-in-bottom {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .drawer-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 24px;
    border-bottom: 1px solid var(--sil-line);
    gap: 16px;
  }

  .drawer-top h4 {
    margin: 0;
    font-size: 19px;
    font-weight: 500;
    letter-spacing: -0.5px;
    line-height: 1.3;
    color: var(--sil-text);
  }

  .drawer-top p {
    margin: 6px 0 0;
    font-size: 11px;
    color: var(--sil-muted);
  }

  .drawer-top p:empty {
    display: none;
  }

  .close-btn {
    min-width: 36px;
    min-height: 36px;
    padding: 0 10px;
    background: var(--sil-surface);
    color: var(--sil-text);
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    display: grid;
    place-items: center;
    font: 18px/1 var(--sil-font-family-sans);
    cursor: pointer;
    flex-shrink: 0;
  }

  .close-btn:hover {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
    border-color: var(--sil-muted);
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .drawer-body {
    padding: 24px;
    overflow: auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .drawer-bottom {
    padding: 18px 24px;
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    border-top: 1px solid var(--sil-line);
  }

  .drawer-bottom:empty {
    display: none;
  }

  @media (max-width: 500px) {
    dialog.utility-drawer,
    :host([placement="left"]) dialog.utility-drawer {
      inset: auto 12px 12px 12px;
      width: calc(100vw - 24px);
      max-width: none;
      height: 80dvh;
      max-height: calc(100dvh - 24px);
    }
    .drawer-top,
    .drawer-body {
      padding: 20px;
    }
    .drawer-bottom {
      padding: 16px 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog.utility-drawer[open] {
      animation: none !important;
    }
  }
`;

const drawerSheet = createSheet(DRAWER_CSS);

function collectFocusables(root, host) {
  const sel = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]), sil-button:not([disabled]), sil-input:not([disabled]), sil-switch:not([disabled]), sil-checkbox:not([disabled])';
  const inside = [...root.querySelectorAll(sel)].filter((el) => el.offsetParent !== null || el === document.activeElement);
  const slotted = [...host.querySelectorAll(sel)].filter((el) => !el.closest('[slot="footer"]') && el.offsetParent !== null);
  const footerSlotted = [...host.querySelectorAll('[slot="footer"] ' + sel + ', [slot="footer"]')].filter((el) =>
    el.matches?.(sel) && el.offsetParent !== null
  );
  // Preserve visual DOM order: close btn -> body slotted -> footer slotted
  const closeBtn = root.querySelector('.close-btn');
  const set = new Set();
  if (closeBtn) set.add(closeBtn);
  slotted.forEach((n) => set.add(n));
  footerSlotted.forEach((n) => set.add(n));
  inside.forEach((n) => set.add(n));
  return [...set];
}

export class SilDrawer extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'placement', 'heading', 'description', 'persistent', 'solid-edges', 'contour'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <dialog class="raised-layer utility-drawer" part="dialog" aria-labelledby="drawer-heading">
        <span class="contour-light" aria-hidden="true"></span>
        <div class="drawer-top" part="header">
          <div>
            <h4 id="drawer-heading" part="heading"><slot name="heading"></slot></h4>
            <p class="drawer-desc" part="description"><slot name="description"></slot></p>
          </div>
          <button type="button" class="close-btn" part="close" aria-label="Close drawer">${renderIconSvg('close', { size: '15' })}</button>
        </div>
        <div class="drawer-body" part="body"><slot></slot></div>
        <div class="drawer-bottom" part="footer"><slot name="footer"></slot></div>
      </dialog>
    `;
    applyStyles(this.shadowRoot, drawerSheet, DRAWER_CSS);

    this._dialog = this.shadowRoot.querySelector('dialog');
    this._headingSlot = this.shadowRoot.querySelector('slot[name="heading"]');
    this._descSlot = this.shadowRoot.querySelector('slot[name="description"]');
    this._footerEl = this.shadowRoot.querySelector('.drawer-bottom');
    this._footerSlot = this.shadowRoot.querySelector('slot[name="footer"]');
    this._closeBtn = this.shadowRoot.querySelector('.close-btn');
    this._sourceEl = null;
    this._syncingOpen = false;

    this._onCloseBtn = () => this.close('close-button');
    this._onCancel = (e) => {
      e.preventDefault();
      if (!this.persistent) this.close('escape');
    };
    this._onBackdropClick = (e) => {
      if (e.target === this._dialog && !this.persistent) {
        const r = this._dialog.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) this.close('backdrop');
      }
    };
    this._onKeyDown = (e) => {
      if (e.key !== 'Tab' || !this._dialog.open) return;
      const items = collectFocusables(this._dialog, this);
      if (!items.length) return;
      const active = this.shadowRoot.activeElement || document.activeElement;
      const idx = items.indexOf(active);
      if (e.shiftKey && (idx <= 0)) {
        e.preventDefault();
        items[items.length - 1].focus();
      } else if (!e.shiftKey && idx === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      }
    };
    this._onSlotChange = () => this._syncSlots();
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'open');
    upgradeProperty(this, 'placement');
    upgradeProperty(this, 'heading');
    upgradeProperty(this, 'description');
    upgradeProperty(this, 'persistent');

    this._closeBtn.addEventListener('click', this._onCloseBtn);
    this._dialog.addEventListener('cancel', this._onCancel);
    this._dialog.addEventListener('click', this._onBackdropClick);
    this._dialog.addEventListener('keydown', this._onKeyDown);
    this._footerSlot.addEventListener('slotchange', this._onSlotChange);

    this._syncMeta();
    this._syncSlots();
    if (this.hasAttribute('open') && !this._dialog.open) {
      this.show();
    }
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._closeBtn.removeEventListener('click', this._onCloseBtn);
    this._dialog.removeEventListener('cancel', this._onCancel);
    this._dialog.removeEventListener('click', this._onBackdropClick);
    this._dialog.removeEventListener('keydown', this._onKeyDown);
    this._footerSlot.removeEventListener('slotchange', this._onSlotChange);
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._dialog) return;
    if (name === 'open') {
      if (this._syncingOpen) return;
      if (this.hasAttribute('open')) {
        if (!this._dialog.open) this.show();
      } else if (this._dialog.open) {
        this.close('attribute');
      }
    } else {
      this._syncMeta();
    }
  }

  _syncSlots() {
    if (!this._footerEl) return;
    const hasFooter = this._footerSlot.assignedNodes({ flatten: true }).some(
      (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())
    );
    this._footerEl.style.display = hasFooter ? 'flex' : 'none';
  }

  _syncMeta() {
    if (!this.querySelector('[slot="heading"]')) {
      this._headingSlot.textContent = this.getAttribute('heading') || '';
    }
    if (!this.querySelector('[slot="description"]')) {
      this._descSlot.textContent = this.getAttribute('description') || '';
    }
    const h = this.heading || 'Drawer';
    this._closeBtn.setAttribute('aria-label', `Close ${h}`);
  }

  show(sourceEl = null) {
    if (!isBrowser || !this._dialog || this._dialog.open) return;
    this._sourceEl = sourceEl instanceof HTMLElement ? sourceEl : (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    this._syncingOpen = true;
    try {
      if (!this.hasAttribute('open')) this.setAttribute('open', '');
      this._dialog.showModal();
    } finally {
      this._syncingOpen = false;
    }
    const firstInput = this.querySelector('input, select, textarea, sil-input, sil-button, button');
    if (firstInput && typeof firstInput.focus === 'function') firstInput.focus();
    else this._closeBtn.focus();

    this.dispatchEvent(new CustomEvent('sil-drawer-open', {
      bubbles: true,
      composed: true,
      detail: { id: this.id || '', placement: this.placement }
    }));
  }

  close(reason = 'programmatic') {
    if (!isBrowser || !this._dialog) return;
    const wasOpen = this._dialog.open;
    const hadAttr = this.hasAttribute('open');
    if (!wasOpen && !hadAttr) return;
    this._syncingOpen = true;
    try {
      if (wasOpen) this._dialog.close();
      if (hadAttr) this.removeAttribute('open');
    } finally {
      this._syncingOpen = false;
    }
    const target = this._sourceEl;
    this._sourceEl = null;
    if (target && target.isConnected && typeof target.focus === 'function') {
      target.focus();
    }
    if (wasOpen) {
      this.dispatchEvent(new CustomEvent('sil-drawer-close', {
        bubbles: true,
        composed: true,
        detail: { id: this.id || '', reason, placement: this.placement }
      }));
    }
  }

  hide(reason = 'programmatic') {
    this.close(reason);
  }

  get open() { return this.hasAttribute('open'); }
  set open(val) { val ? this.show() : this.close('property'); }

  get placement() {
    const p = (this.getAttribute('placement') || 'right').toLowerCase();
    return p === 'left' || p === 'bottom' ? p : 'right';
  }
  set placement(val) {
    this.setAttribute('placement', val === 'left' || val === 'bottom' ? val : 'right');
  }

  get heading() { return this.getAttribute('heading') || ''; }
  set heading(val) {
    if (val) this.setAttribute('heading', String(val));
    else this.removeAttribute('heading');
  }

  get description() { return this.getAttribute('description') || ''; }
  set description(val) {
    if (val) this.setAttribute('description', String(val));
    else this.removeAttribute('description');
  }

  get persistent() { return this.hasAttribute('persistent'); }
  set persistent(val) { val ? this.setAttribute('persistent', '') : this.removeAttribute('persistent'); }
}

export function defineDrawer(tagName = 'sil-drawer') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilDrawer);
  }
}

defineAttributeProperties(SilDrawer, {
  "solidEdges": {
    "attribute": "solid-edges",
    "type": "string"
  },
  "contour": {
    "attribute": "contour",
    "type": "string"
  }
});
