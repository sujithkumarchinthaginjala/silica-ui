import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-tooltip.js
 * @description Standalone Silica UI Tooltip (<sil-tooltip>) Web Component.
 * Raised floating tooltip bubble using RAISED_CONTOUR_CSS with hover, focus, tap,
 * Escape dismissal, and aria-describedby wiring.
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

const TOOLTIP_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: inline-block;
    position: relative;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .tooltip-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
  }

  .tooltip-bubble {
    position: absolute;
    bottom: calc(100% + 8px);
    left: 0;
    max-width: min(220px, calc(100vw - 24px));
    width: max-content;
    padding: 7px 10px;
    font-size: 11px;
    line-height: 1.4;
    color: var(--sil-text);
    z-index: 80;
    border-radius: 8px 3px 8px 3px;
    box-shadow: var(--sil-overlay-shadow);
    white-space: normal;
  }

  :host([placement="bottom"]) .tooltip-bubble {
    bottom: auto;
    top: calc(100% + 10px);
  }

  :host([placement="right"]) .tooltip-bubble {
    bottom: auto;
    top: 50%;
    left: calc(100% + 10px);
    transform: translateY(-50%);
  }

  :host([placement="left"]) .tooltip-bubble {
    bottom: auto;
    top: 50%;
    left: auto;
    right: calc(100% + 10px);
    transform: translateY(-50%);
  }

  :host([align="end"]) .tooltip-bubble {
    left: auto;
    right: 0;
  }

  .tooltip-bubble[hidden] {
    display: none;
  }

  .tooltip-text:empty {
    display: none;
  }

  .sr-desc {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
    pointer-events: none;
  }
`;

const tooltipSheet = createSheet(TOOLTIP_CSS);

let nextId = 0;

export class SilTooltip extends HTMLElementBase {
  static get observedAttributes() {
    return ['text', 'placement', 'open', 'disabled', 'solid-edges', 'contour'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._tipId = `sil-tip-${++nextId}`;
    this._descId = `sil-tip-desc-${nextId}`;
    this.shadowRoot.innerHTML = `
      <div class="tooltip-wrap" part="wrapper">
        <span class="trigger-slot" part="trigger"><slot></slot></span>
        <div class="raised-layer tooltip-bubble" part="bubble" role="tooltip" id="${this._tipId}" hidden>
          <span class="contour-light" aria-hidden="true"></span>
          <span class="tooltip-text"><slot name="content"></slot></span>
        </div>
        <span class="sr-desc"><slot name="aria-description"></slot></span>
      </div>
    `;
    applyStyles(this.shadowRoot, tooltipSheet, TOOLTIP_CSS);
    this._syncingOpen = false;
    this._describedTarget = null;
    this._srDescEl = null;

    this._wrapEl = this.shadowRoot.querySelector('.tooltip-wrap');
    this._bubbleEl = this.shadowRoot.querySelector('.tooltip-bubble');
    this._contentSlot = this.shadowRoot.querySelector('slot[name="content"]');
    this._triggerSlot = this.shadowRoot.querySelector('.trigger-slot slot');
    this._dismissedByEsc = false;

    this._onEnter = () => this.show();
    this._onLeave = () => {
      if (!this._hasFocusWithin()) this.hide();
    };
    this._onFocusIn = () => this.show();
    this._onFocusOut = () => this.hide();
    this._onClick = () => {
      if (this._bubbleEl.hidden) this.show();
      else this.hide();
    };
    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && !this._bubbleEl.hidden) {
        this._dismissedByEsc = true;
        this.hide();
      }
    };
    this._onSlotChange = () => {
      this._syncText();
      this._syncTriggerAria();
    };
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'text');
    upgradeProperty(this, 'placement');
    upgradeProperty(this, 'open');
    upgradeProperty(this, 'disabled');

    this._wrapEl.addEventListener('pointerenter', this._onEnter);
    this._wrapEl.addEventListener('pointerleave', this._onLeave);
    this.addEventListener('focusin', this._onFocusIn);
    this.addEventListener('focusout', this._onFocusOut);
    this._triggerSlot.addEventListener('click', this._onClick);
    this.addEventListener('keydown', this._onKeyDown);
    this._triggerSlot.addEventListener('slotchange', this._onSlotChange);
    this._contentSlot.addEventListener('slotchange', this._onSlotChange);

    this._syncText();
    this._syncTriggerAria();
    if (this.hasAttribute('open')) this.show();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._wrapEl.removeEventListener('pointerenter', this._onEnter);
    this._wrapEl.removeEventListener('pointerleave', this._onLeave);
    this.removeEventListener('focusin', this._onFocusIn);
    this.removeEventListener('focusout', this._onFocusOut);
    this._triggerSlot.removeEventListener('click', this._onClick);
    this.removeEventListener('keydown', this._onKeyDown);
    this._triggerSlot.removeEventListener('slotchange', this._onSlotChange);
    this._contentSlot.removeEventListener('slotchange', this._onSlotChange);
    this._detachDescFromTarget(this._describedTarget);
    this._describedTarget = null;
    if (this._srDescEl && this._srDescEl.parentNode === this) {
      this._srDescEl.remove();
    }
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._bubbleEl) return;
    if (name === 'open') {
      if (this._syncingOpen) return;
      if (this.hasAttribute('open')) this.show();
      else this.hide();
    } else {
      this._syncText();
      this._syncTriggerAria();
    }
  }

  _hasFocusWithin() {
    const active = document.activeElement;
    return Boolean(active && this.contains(active));
  }

  _getDescriptionText() {
    const contentEl = this.querySelector('[slot="content"]');
    if (contentEl) return (contentEl.textContent || '').trim();
    return (this.getAttribute('text') || '').trim();
  }

  _detachDescFromTarget(target) {
    if (!target) return;
    const existing = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    const remaining = existing.filter((id) => id !== this._descId);
    if (remaining.length) target.setAttribute('aria-describedby', remaining.join(' '));
    else target.removeAttribute('aria-describedby');
  }

  _syncTriggerAria() {
    const descText = this._getDescriptionText();
    const candidates = Array.from(this.children).filter((el) => el !== this._srDescEl && el.getAttribute('slot') !== 'content' && el.getAttribute('slot') !== 'aria-description');
    const target = candidates.find((el) => el.matches('button, a, input, sil-button, [tabindex]'))
      || candidates.find((el) => el.querySelector('button, a, input, sil-button, [tabindex]'))?.querySelector('button, a, input, sil-button, [tabindex]')
      || candidates[0]
      || null;

    if (this._describedTarget && this._describedTarget !== target) {
      this._detachDescFromTarget(this._describedTarget);
      this._describedTarget = null;
    }

    if (!target || !descText) {
      if (target) this._detachDescFromTarget(target);
      this._describedTarget = null;
      if (this._srDescEl) this._srDescEl.textContent = '';
      return;
    }

    if (!this._srDescEl) {
      this._srDescEl = document.createElement('span');
      this._srDescEl.id = this._descId;
      this._srDescEl.setAttribute('slot', 'aria-description');
      this._srDescEl.dataset.silTooltipDesc = 'true';
    }
    this._srDescEl.textContent = descText;
    if (this._srDescEl.parentNode !== this) {
      this.appendChild(this._srDescEl);
    }

    const tokens = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (!tokens.includes(this._descId)) {
      tokens.push(this._descId);
      target.setAttribute('aria-describedby', tokens.join(' '));
    } else if (target.localName === 'sil-button' && typeof target._syncState === 'function') {
      target._syncState();
    }
    this._describedTarget = target;
  }

  _syncText() {
    if (!this.querySelector('[slot="content"]')) {
      const nextText = this.getAttribute('text') || '';
      if (this._contentSlot.textContent !== nextText) {
        this._contentSlot.textContent = nextText;
      }
    }
    if (this.disabled) this.hide();
  }

  show() {
    if (!isBrowser || this.disabled || !this._bubbleEl || !this._bubbleEl.hidden) return;
    const hasContent = Boolean(this.getAttribute('text') || this.querySelector('[slot="content"]'));
    if (!hasContent) return;
    this._dismissedByEsc = false;
    this._bubbleEl.hidden = false;
    this._syncingOpen = true;
    try {
      if (!this.hasAttribute('open')) this.setAttribute('open', '');
    } finally {
      this._syncingOpen = false;
    }
    this.dispatchEvent(new CustomEvent('sil-tooltip-open', { bubbles: true, composed: true }));
  }

  hide() {
    if (!isBrowser || !this._bubbleEl) return;
    const wasVisible = !this._bubbleEl.hidden;
    this._bubbleEl.hidden = true;
    this._syncingOpen = true;
    try {
      if (this.hasAttribute('open')) this.removeAttribute('open');
    } finally {
      this._syncingOpen = false;
    }
    if (wasVisible) {
      this.dispatchEvent(new CustomEvent('sil-tooltip-close', { bubbles: true, composed: true }));
    }
  }

  get text() { return this.getAttribute('text') || ''; }
  set text(val) { val ? this.setAttribute('text', String(val)) : this.removeAttribute('text'); }

  get placement() { return this.getAttribute('placement') || 'top'; }
  set placement(val) { this.setAttribute('placement', String(val || 'top')); }

  get open() { return Boolean(this._bubbleEl && !this._bubbleEl.hidden); }
  set open(val) {
    if (val) this.show();
    else this.hide();
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineTooltip(tagName = 'sil-tooltip') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilTooltip);
  }
}

defineAttributeProperties(SilTooltip, {
  "solidEdges": {
    "attribute": "solid-edges",
    "type": "string"
  },
  "contour": {
    "attribute": "contour",
    "type": "string"
  }
});
