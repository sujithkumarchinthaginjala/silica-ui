import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * ============================================================================
 * <sil-tabs> & <sil-tab-panel> — Optical Liquid-Crystal Lens Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-tabs.js';
 *
 *   <sil-tabs value="overview" size="md" orientation="horizontal">
 *     <sil-tab-panel value="overview" label="Overview">
 *       <p>Overview panel content</p>
 *     </sil-tab-panel>
 *     <sil-tab-panel value="reasoning" label="Reasoning">
 *       <p>Reasoning panel content</p>
 *     </sil-tab-panel>
 *     <sil-tab-panel value="archive" label="Archived" disabled></sil-tab-panel>
 *   </sil-tabs>
 *
 * Standalone Segmented Control (omit panel content):
 *   <sil-tabs size="sm" value="day">
 *     <sil-tab-panel value="day" label="24H"></sil-tab-panel>
 *     <sil-tab-panel value="week" label="7D"></sil-tab-panel>
 *   </sil-tabs>
 *
 * Attributes on <sil-tabs>:
 *   - value: active tab value
 *   - size: "sm" | "md" (default) | "lg"
 *   - orientation: "horizontal" (default) | "vertical"
 *
 * Events:
 *   - "change": CustomEvent with `detail: { value, label, index }`
 *
 * Theme & Token Sync:
 *   - Tracks `<html data-theme="dark">` / `<html data-theme="light">` automatically.
 *   - Inherits `--sil-primary`, `--sil-primary-soft`, and `--sil-primary-ring` from CSS.
 * ============================================================================
 */

import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  SPATIAL_GLASS_TOKENS,
  getSpatialGlassEngine,
  upgradeProperty
} from '../utils/spatial-glass.js';

/**
 * Returns the shared SpatialGlassEngine instance used by <sil-tabs>.
 */
export function getTabsGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <sil-tab-panel> Light-DOM Panel Container
// ============================================================================

export class SilTabPanel extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'label', 'disabled'];
  }

  get value() { return this.getAttribute('value') || ''; }
  set value(val) {
    if (val === null || val === undefined || val === '') this.removeAttribute('value');
    else this.setAttribute('value', String(val));
  }

  get label() { return this.getAttribute('label') || ''; }
  set label(val) {
    if (val === null || val === undefined || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { this.toggleAttribute('disabled', Boolean(val)); }

  connectedCallback() {
    for (const prop of ['value', 'label', 'disabled']) upgradeProperty(this, prop);
    this.setAttribute('role', 'tabpanel');
  }
}

// ============================================================================
// 3. <sil-tabs> Custom Element (Optical Liquid-Crystal Lens + GSAP Motion)
// ============================================================================

const TABS_TEMPLATE_HTML = `
  <style>
    ${SPATIAL_GLASS_TOKENS}
    ${controlSizes}
    :host {
      display: block;
      width: 100%;
      --tabs-font: var(--sil-font-family-sans);

      --g-rail-bg: transparent;
      --g-rail-border: var(--sil-line);
      --g-rail-shadow: none;

      --g-lens-bg: var(--sil-accent-soft);
      --g-lens-border: transparent;
      --g-lens-shadow: none;

      --tab-active-color: var(--sil-accent);
    }

    .tabs-root {
      display: flex;
      flex-direction: column;
      gap: 0;
      width: 100%;
    }

    :host([orientation="vertical"]) .tabs-root {
      flex-direction: row;
      align-items: flex-start;
      gap: var(--sil-space-md);
    }

    .rail-wrap {
      display: flex;
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
      margin-bottom: -2px;
    }

    .rail-wrap::-webkit-scrollbar {
      display: none;
    }

    :host([orientation="vertical"]) .rail-wrap {
      flex-shrink: 0;
      overflow: visible;
    }

    .tablist {
      position: relative;
      display: flex;
      align-items: center;
      gap: 4px;
      width: 100%;
      padding: 0 0 5px;
      border-radius: 0;
      background: transparent;
      border: 0;
      border-bottom: 1px solid var(--g-rail-border);
      box-shadow: none;
      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    :host([orientation="vertical"]) .tablist {
      flex-direction: column;
      align-items: stretch;
      width: auto;
      padding: 0 6px 0 0;
      border-bottom: 0;
      border-inline-end: 1px solid var(--g-rail-border);
      min-width: 176px;
    }

    /* Matte Active Selection Fill + Bottom Index Bar */
    .lens {
      position: absolute;
      top: 0;
      inset-inline-start: 0;
      border-radius: var(--_sil-radius);
      background: var(--g-lens-bg);
      border: 0;
      box-shadow: none;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      overflow: visible;
      transform-origin: center center;
      will-change: transform, opacity;
    }

    /* Clean 18px bottom hairline bar matching Silica Tabs */
    .lens-beam {
      position: absolute;
      inset-inline-start: 14px;
      width: 18px;
      bottom: -6px;
      height: 2px;
      border-radius: 0;
      background: var(--sil-accent);
      opacity: 1;
      pointer-events: none;
    }

    :host([orientation="vertical"]) .lens-beam {
      inset-inline-start: auto;
      inset-inline-end: -7px;
      top: 22%;
      bottom: 22%;
      width: 2px;
      height: auto;
      background: var(--sil-accent);
    }

    .tab-btn {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding: 0 14px;
      border: none;
      border-radius: var(--_sil-radius);
      background: transparent;
      color: var(--sil-muted);
      font-family: var(--tabs-font);
      font-size: var(--_sil-font-size);
      font-weight: 550;
      letter-spacing: -0.15px;
      line-height: 1;
      white-space: nowrap;
      cursor: pointer;
      user-select: none;
      -webkit-appearance: none;
      appearance: none;
      -webkit-tap-highlight-color: transparent;
      transition: color 160ms ease, opacity 160ms ease;

      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    :host([orientation="vertical"]) .tab-btn {
      justify-content: flex-start;
      padding: 0.64rem 1rem;
    }

    .tab-btn:hover:not(:disabled) {
      color: var(--sil-text);
    }

    .tab-btn:active:not(:disabled) {
      transform: translateY(1px);
    }

    .tab-btn::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: max(100%, var(--sil-touch-target-min));
      min-height: max(100%, var(--sil-touch-target-min));
    }

    .tab-btn[aria-selected="true"] {
      color: var(--sil-accent);
    }

    .tab-btn:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--sil-focus-shadow);
    }

    .tab-btn:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    /* Sizes */
    :host([size="sm"]) .tablist {
      padding: 0 0 5px;
      border-radius: 0;
    }

    :host([size="sm"]) .lens,
    :host([size="sm"]) .tab-btn {
      border-radius: var(--_sil-radius);
    }

    :host([size="sm"]) .tab-btn {
      padding: 0 var(--sil-space-3);
      font-size: var(--_sil-font-size);
    }

    :host([size="lg"]) .tablist {
      padding: 0 0 5px;
      border-radius: 0;
    }

    :host([size="lg"]) .lens,
    :host([size="lg"]) .tab-btn {
      border-radius: var(--_sil-radius);
    }

    :host([size="lg"]) .tab-btn {
      padding: 0 var(--sil-space-md);
      font-size: var(--_sil-font-size);
    }

    .panels-wrap {
      flex: 1;
      min-width: 0;
      width: 100%;
      padding: 20px 4px 8px;
      min-height: 112px;
    }

    .panels-wrap.is-empty {
      display: none;
    }

    @media (max-width: 640px) {
      :host([orientation="vertical"]) .tabs-root {
        flex-direction: column;
      }
      :host([orientation="vertical"]) .tablist {
        width: 100%;
        border-inline-end: 0;
        border-bottom: 1px solid var(--g-rail-border);
        padding: 0 0 5px;
      }
    }

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .lens {
        background: var(--sil-accent-soft);
      }
    }
  </style>

  <div class="tabs-root" part="root">
    <div class="rail-wrap">
      <div class="tablist" part="tablist" role="tablist">
        <div class="lens" part="lens" aria-hidden="true">
          <div class="lens-beam"></div>
        </div>
      </div>
    </div>
    <div class="panels-wrap" part="panels">
      <slot></slot>
    </div>
  </div>
`;

let _tabsTemplate = null;
function getTabsTemplate() {
  if (!_tabsTemplate) {
    _tabsTemplate = document.createElement('template');
    _tabsTemplate.innerHTML = TABS_TEMPLATE_HTML;
  }
  return _tabsTemplate;
}

export class SilTabs extends HTMLElementBase {
  static get observedAttributes() {
    return ['value', 'size', 'orientation', 'label', 'aria-label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(getTabsTemplate().content.cloneNode(true));

    this._tablist = this.shadowRoot.querySelector('.tablist');
    this._lens = this.shadowRoot.querySelector('.lens');
    this._panelsWrap = this.shadowRoot.querySelector('.panels-wrap');
    this._slot = this.shadowRoot.querySelector('slot');

    this._bound = false;

    this._items = [];
    this._tabButtons = [];
    this._activeIndex = -1;
    this._resizeObserver = null;

    this._onSlotChange = this._onSlotChange.bind(this);
  }

  get value() {
    return this.getAttribute('value') || '';
  }

  set value(val) {
    if (val === null || val === undefined || val === '') {
      this.removeAttribute('value');
    } else {
      this.setAttribute('value', String(val));
    }
  }

  connectedCallback() {
    for (const prop of ['value', 'size', 'orientation', 'label']) {
      upgradeProperty(this, prop);
    }

    if (!this._bound) {
      this._slot.addEventListener('slotchange', this._onSlotChange);
      this._bound = true;
    }

    this._syncItems();

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => {
        this._positionLens(this._activeIndex, { animate: false });
      });
      this._resizeObserver.observe(this._tablist);
    }
  }

  disconnectedCallback() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._tablist) return;
    if (name === 'value') {
      const idx = this._items.findIndex((item) => item.value === newVal);
      if (idx >= 0 && !this._items[idx].disabled && idx !== this._activeIndex) {
        this._activateIndex(idx, { animate: true, emit: false });
      } else if (idx >= 0 && this._items[idx].disabled && this._activeIndex >= 0) {
        this.setAttribute('value', this._items[this._activeIndex].value);
      }
    } else if (name === 'size' || name === 'orientation') {
      this._tablist.setAttribute(
        'aria-orientation',
        this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'
      );
      requestAnimationFrame(() => this._positionLens(this._activeIndex, { animate: false }));
    } else if (name === 'label' || name === 'aria-label') {
      this._syncTablistLabel();
    }
  }

  _syncTablistLabel() {
    if (!this._tablist) return;
    const lbl = (this.getAttribute('aria-label') || this.getAttribute('label') || '').trim();
    if (lbl) this._tablist.setAttribute('aria-label', lbl);
    else this._tablist.removeAttribute('aria-label');
  }

  _onSlotChange() {
    this._syncItems();
  }

  _syncItems() {
    const panels = Array.from(this.querySelectorAll(':scope > sil-tab-panel'));
    this._items = panels.map((panel, i) => ({
      panel,
      value: panel.getAttribute('value') || `tab-${i}`,
      label: panel.getAttribute('label') || `Tab ${i + 1}`,
      disabled: panel.hasAttribute('disabled'),
      hasContent: panel.innerHTML.trim().length > 0
    }));

    const anyContent = this._items.some((item) => item.hasContent);
    this._panelsWrap.classList.toggle('is-empty', !anyContent);

    this._tablist.setAttribute(
      'aria-orientation',
      this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'
    );
    this._syncTablistLabel();

    // Rebuild tab buttons while preserving the optical glass lens element
    this._tablist.querySelectorAll('.tab-btn').forEach((btn) => btn.remove());
    this._tabButtons = [];

    this._items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-value', item.value);
      btn.setAttribute('aria-selected', 'false');
      btn.disabled = item.disabled;
      btn.textContent = item.label;
      if ('ariaControlsElements' in btn) {
        btn.ariaControlsElements = [item.panel];
      }
      if (!item.panel.hasAttribute('aria-label') && !item.panel.hasAttribute('aria-labelledby')) {
        item.panel.setAttribute('aria-label', item.label);
        item.panel.dataset.uiGeneratedLabel = item.label;
      } else if (item.panel.dataset.uiGeneratedLabel === item.panel.getAttribute('aria-label')) {
        item.panel.setAttribute('aria-label', item.label);
        item.panel.dataset.uiGeneratedLabel = item.label;
      }

      btn.addEventListener('click', () => {
        if (item.disabled) return;
        this._activateIndex(idx, { animate: true, emit: true });
      });

      btn.addEventListener('keydown', (e) => this._handleKeyDown(e, idx));

      this._tablist.appendChild(btn);
      this._tabButtons.push(btn);
    });

    // Resolve initial active tab
    let initialIdx = this._items.findIndex(
      (item) => item.value === this.value && !item.disabled
    );
    if (initialIdx < 0) {
      initialIdx = this._items.findIndex((item) => !item.disabled);
    }

    if (initialIdx >= 0) {
      this._activateIndex(initialIdx, { animate: false, emit: false });
      requestAnimationFrame(() => this._positionLens(this._activeIndex, { animate: false }));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          this._positionLens(this._activeIndex, { animate: false });
        });
      }
    } else {
      this._activeIndex = -1;
      this._items.forEach(item => { item.panel.hidden = true; });
      this._lens.style.opacity = '0';
    }
  }

  _handleKeyDown(e, currentIdx) {
    const isVert = this.getAttribute('orientation') === 'vertical';
    const prevKey = isVert ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = isVert ? 'ArrowDown' : 'ArrowRight';
    const count = this._items.length;
    if (!count) return;

    let targetIdx = -1;
    if (e.key === nextKey) {
      e.preventDefault();
      for (let step = 1; step <= count; step++) {
        const candidate = (currentIdx + step) % count;
        if (!this._items[candidate].disabled) {
          targetIdx = candidate;
          break;
        }
      }
    } else if (e.key === prevKey) {
      e.preventDefault();
      for (let step = 1; step <= count; step++) {
        const candidate = (currentIdx - step + count) % count;
        if (!this._items[candidate].disabled) {
          targetIdx = candidate;
          break;
        }
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIdx = this._items.findIndex((item) => !item.disabled);
    } else if (e.key === 'End') {
      e.preventDefault();
      for (let i = count - 1; i >= 0; i--) {
        if (!this._items[i].disabled) {
          targetIdx = i;
          break;
        }
      }
    }

    if (targetIdx >= 0 && targetIdx !== currentIdx) {
      this._activateIndex(targetIdx, { animate: true, emit: true });
      this._tabButtons[targetIdx].focus();
    }
  }

  _activateIndex(index, { animate = true, emit = false } = {}) {
    if (index < 0 || index >= this._items.length || this._items[index].disabled) return;
    const prevIndex = this._activeIndex;
    const direction = prevIndex >= 0 ? (index >= prevIndex ? 1 : -1) : 1;
    this._activeIndex = index;

    const activeItem = this._items[index];
    if (this.getAttribute('value') !== activeItem.value) {
      this.setAttribute('value', activeItem.value);
    }

    // Update ARIA states & roving tabindex
    this._tabButtons.forEach((btn, i) => {
      const isSelected = i === index;
      btn.setAttribute('aria-selected', String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;
    });

    // Move the optical liquid-crystal lens
    this._positionLens(index, { animate });

    // Update panels with directional CSS transition
    const isVert = this.getAttribute('orientation') === 'vertical';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._items.forEach((item, i) => {
      const isSelected = i === index;
      item.panel.hidden = !isSelected;

      if (isSelected && item.hasContent) {
        if (!animate || reduced) {
          item.panel.style.transition = 'none';
          item.panel.style.opacity = '1';
          item.panel.style.transform = '';
        } else {
          item.panel.style.transition = 'none';
          item.panel.style.opacity = '0';
          item.panel.style.transform = isVert
            ? `translate3d(0, ${direction * 6}px, 0)`
            : `translate3d(${direction * 6}px, 0, 0)`;
          void item.panel.offsetWidth;
          item.panel.style.transition = 'opacity 160ms ease-out, transform 180ms cubic-bezier(0.16, 1, 0.3, 1)';
          item.panel.style.opacity = '1';
          item.panel.style.transform = 'translate3d(0, 0, 0)';
        }
      }
    });

    if (emit) {
      const detail = {
        value: activeItem.value,
        label: activeItem.label,
        index
      };
      this.dispatchEvent(
        new CustomEvent('sil-tabs-change', {
          bubbles: true,
          composed: true,
          detail
        })
      );
      this.dispatchEvent(
        new CustomEvent('change', {
          bubbles: true,
          composed: true,
          detail
        })
      );
    }
  }

  _positionLens(index, { animate = true } = {}) {
    const targetBtn = this._tabButtons[index];
    if (!targetBtn) return;

    const targetX = targetBtn.offsetLeft;
    const targetY = targetBtn.offsetTop;
    const targetW = targetBtn.offsetWidth;
    const targetH = targetBtn.offsetHeight;
    if (targetW <= 0 || targetH <= 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._lens.style.transition = (!animate || reduced)
      ? 'none'
      : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), width 180ms cubic-bezier(0.16, 1, 0.3, 1), height 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms ease-out';
    this._lens.style.width = `${targetW}px`;
    this._lens.style.height = `${targetH}px`;
    this._lens.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    this._lens.style.opacity = '1';
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
export function defineTabs() {
  if (typeof customElements !== 'undefined') {
    if (!customElements.get('sil-tab-panel')) {
      customElements.define('sil-tab-panel', SilTabPanel);
    }
    if (!customElements.get('sil-tabs')) {
      customElements.define('sil-tabs', SilTabs);
    }
  }
}

defineAttributeProperties(SilTabs, {
  "size": {
    "attribute": "size",
    "type": "string"
  },
  "orientation": {
    "attribute": "orientation",
    "type": "string"
  }
});
