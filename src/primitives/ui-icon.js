/**
 * @file ui-icon.js
 * @description Standalone Silica UI Icon (<sil-icon>) Web Component.
 * Renders normalized Silica core glyphs, registered custom icons (e.g. Lucide),
 * or slotted SVGs at consistent 14/16/18px semantic scales and 1.6 stroke weight.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { controlSizes } from '../tokens/control-sizes.js';
import { renderIconSvg, subscribeIconRegistry } from '../utils/icons.js';

const PRESET_SIZES = new Set(['sm', 'md', 'lg']);

const ICON_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${controlSizes}
  :host {
    --_icon-px: var(--_sil-icon-size, 16px);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
    line-height: 0;
    color: inherit;
    flex-shrink: 0;
    box-sizing: border-box;
  }

  :host([hidden]) {
    display: none !important;
  }

  .icon-frame {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_icon-px);
    height: var(--_icon-px);
    color: inherit;
    box-sizing: border-box;
  }

  :host([tile]) .icon-frame {
    width: calc(var(--_icon-px) + 18px);
    height: calc(var(--_icon-px) + 18px);
    border: 1px solid var(--sil-line);
    border-radius: var(--sil-radius-icon, 10px 3px 10px 3px);
    background: var(--sil-surface);
    color: var(--sil-accent);
  }

  .glyph-mount {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_icon-px);
    height: var(--_icon-px);
  }

  .glyph-mount svg,
  ::slotted(svg) {
    width: var(--_icon-px);
    height: var(--_icon-px);
    display: block;
    flex-shrink: 0;
    stroke: currentColor;
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

const iconSheet = createSheet(ICON_CSS);

let cachedTemplate = null;
function getTemplate() {
  if (cachedTemplate) return cachedTemplate;
  const tpl = document.createElement('template');
  tpl.innerHTML = `
    <span class="icon-frame" part="frame">
      <span class="glyph-mount" part="svg"></span>
      <slot></slot>
    </span>
  `;
  cachedTemplate = tpl;
  return tpl;
}

export class SilIcon extends HTMLElementBase {
  static get observedAttributes() {
    return ['name', 'size', 'stroke-width', 'label', 'tile'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, iconSheet, ICON_CSS);
    this.shadowRoot.appendChild(getTemplate().content.cloneNode(true));
    this._frameEl = this.shadowRoot.querySelector('.icon-frame');
    this._mountEl = this.shadowRoot.querySelector('.glyph-mount');
    this._slotEl = this.shadowRoot.querySelector('slot');
    this._unsubscribe = null;
    this._onSlotChange = () => this._render();
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'name');
    upgradeProperty(this, 'size');
    upgradeProperty(this, 'strokeWidth');
    upgradeProperty(this, 'label');
    upgradeProperty(this, 'tile');
    this._slotEl.addEventListener('slotchange', this._onSlotChange);
    this._unsubscribe = subscribeIconRegistry(() => this._render());
    this._render();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    this._slotEl.removeEventListener('slotchange', this._onSlotChange);
    if (this._unsubscribe) {
      this._unsubscribe();
      this._unsubscribe = null;
    }
  }

  attributeChangedCallback() {
    if (!isBrowser || !this._mountEl) return;
    this._render();
  }

  get name() {
    return this.getAttribute('name') || '';
  }

  set name(val) {
    if (val == null || val === '') this.removeAttribute('name');
    else this.setAttribute('name', String(val));
  }

  get size() {
    return this.getAttribute('size') || 'md';
  }

  set size(val) {
    if (val == null || val === '') this.removeAttribute('size');
    else this.setAttribute('size', String(val));
  }

  get strokeWidth() {
    const raw = this.getAttribute('stroke-width');
    const parsed = raw == null ? 1.6 : Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1.6;
  }

  set strokeWidth(val) {
    if (val == null || val === '') this.removeAttribute('stroke-width');
    else this.setAttribute('stroke-width', String(val));
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get tile() {
    return this.hasAttribute('tile');
  }

  set tile(val) {
    if (val) this.setAttribute('tile', '');
    else this.removeAttribute('tile');
  }

  _render() {
    if (!this._mountEl) return;
    const rawSize = (this.getAttribute('size') || '').trim();
    if (!rawSize || PRESET_SIZES.has(rawSize)) {
      this.style.removeProperty('--_icon-px');
    } else if (/^\d+(\.\d+)?$/.test(rawSize)) {
      this.style.setProperty('--_icon-px', `${rawSize}px`);
    } else {
      this.style.setProperty('--_icon-px', rawSize);
    }

    const svg = renderIconSvg(this.name, {
      strokeWidth: this.strokeWidth,
      ariaHidden: true
    });

    if (svg) {
      this._mountEl.innerHTML = svg;
      this._mountEl.hidden = false;
    } else {
      this._mountEl.innerHTML = '';
      this._mountEl.hidden = true;
    }

    const labelText = this.label.trim();
    if (labelText) {
      this._frameEl.setAttribute('role', 'img');
      this._frameEl.setAttribute('aria-label', labelText);
      this._frameEl.removeAttribute('aria-hidden');
    } else {
      this._frameEl.removeAttribute('role');
      this._frameEl.removeAttribute('aria-label');
      this._frameEl.setAttribute('aria-hidden', 'true');
    }
  }
}

export function defineIcon(tagName = 'sil-icon') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilIcon);
  }
}
