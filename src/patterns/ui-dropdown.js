import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * ============================================================================
 * <sil-select> — Clean Refractive Optical Glass Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-dropdown.js';
 *
 *   <sil-select
 *     size="md"
 *     variant="default"
 *     placeholder="Select model"
 *     value="gemini-3-pro"
 *   >
 *     <option value="gemini-3-pro" data-meta="Reasoning">Gemini 3.1 Pro</option>
 *     <option value="gemini-3-flash" data-meta="Fast">Gemini 3 Flash</option>
 *   </sil-select>
 *
 * Attributes:
 *   - size: "sm" | "md" (default) | "lg"
 *   - variant: "default" | "accent"
 *   - value: currently selected option value
 *   - placeholder: label shown when no option is selected
 *   - disabled: boolean attribute to disable interaction
 *
 * Events:
 *   - "change": CustomEvent with `detail: { value, label }`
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
  RAISED_CONTOUR_CSS,
  getSpatialGlassEngine,
  upgradeProperty
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';

/**
 * Returns the shared SpatialGlassEngine instance used by <sil-select>.
 */
export function getDropdownGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <sil-select> Custom Element
// ============================================================================

const DROPDOWN_TEMPLATE_HTML = `
  <style>
    ${SPATIAL_GLASS_TOKENS}
    ${RAISED_CONTOUR_CSS}
    ${controlSizes}
    :host {
      position: relative;
      display: inline-block;
      min-width: 224px;
      --dd-font: var(--sil-font-family-sans);

      --g-menu-bg: var(--sil-raised);
      --g-menu-shadow: var(--sil-shadow-raised);

      --item-hover: var(--sil-accent-soft);
      --item-selected-bg: var(--sil-accent-soft);
      --item-selected-ring: var(--sil-accent);
      --item-indicator: var(--sil-accent);

      --g-accent-text: var(--sil-accent);
      --g-accent-bg: var(--sil-accent-soft);
      --g-accent-border: var(--sil-accent);
      --g-accent-check: var(--sil-accent);
    }

    :host([size="sm"]) {
      min-width: 172px;
    }

    :host([size="lg"]) {
      min-width: 264px;
    }

    .trigger {
      position: relative;
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--sil-space-xs);
      font-family: var(--dd-font);
      font-weight: 550;
      letter-spacing: -0.15px;
      line-height: 1;
      color: var(--sil-text);
      background: var(--sil-surface);
      border: 1px solid var(--sil-line);
      border-radius: var(--_sil-radius);
      padding: 0 var(--_sil-field-pad-x);
      font-size: var(--_sil-font-size);
      cursor: pointer;
      user-select: none;
      -webkit-appearance: none;
      appearance: none;
      -webkit-tap-highlight-color: transparent;
      box-shadow: none;
      transition:
        background 160ms ease,
        border-color 160ms ease;
      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    .trigger:hover:not(:disabled) {
      background: var(--sil-accent-soft);
      border-color: var(--sil-muted);
    }

    .trigger:active:not(:disabled) {
      transform: translateY(1px);
    }

    .trigger::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: max(100%, var(--sil-touch-target-min));
      min-height: max(100%, var(--sil-touch-target-min));
    }

    :host([error]) .trigger {
      border-color: var(--sil-color-status-danger);
    }

    .trigger:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }

    .trigger:disabled {
      cursor: not-allowed;
      background: var(--sil-canvas);
      color: var(--sil-muted);
      border-color: var(--sil-line);
    }

    .trigger-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .trigger-label.is-placeholder {
      color: var(--sil-muted);
    }

    .chevron {
      width: 1em;
      height: 1em;
      flex-shrink: 0;
      opacity: 0.72;
      will-change: transform;
    }

    /* Sizes */
    :host([size="sm"]) .trigger {
      padding: 0 var(--_sil-field-pad-x);
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
    }

    :host([size="lg"]) .trigger {
      padding: 0 var(--_sil-field-pad-x);
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
    }

    /* Accent Variant */
    :host([variant="accent"]) .trigger {
      color: var(--sil-accent);
      border-color: var(--sil-accent);
    }

    :host([variant="accent"]) .option-indicator {
      color: var(--sil-accent);
    }

    /* Raised Popover Menu with Exposed Translucent Perimeter & Contour Light */
    .menu {
      position: absolute;
      top: calc(100% + var(--sil-space-xs));
      inset-inline-start: 0;
      width: 100%;
      box-sizing: border-box;
      z-index: 200;
      padding: var(--sil-space-xs);
      border-radius: var(--sil-radius-raised);
      background: var(--sil-raised);
      border: 1px solid var(--sil-overlay-edge);
      box-shadow: var(--sil-overlay-shadow);
      display: none;
      opacity: 0;
      overflow: visible;
      transform-origin: top left;
      will-change: transform, opacity;
    }

    .option {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--sil-space-xs);
      width: 100%;
      min-height: 40px;
      padding: 0 10px;
      border: none;
      border-radius: var(--sil-radius-item);
      background: transparent;
      color: var(--sil-text);
      font-family: var(--dd-font);
      font-size: var(--sil-font-size-md);
      letter-spacing: 0;
      text-align: start;
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
      user-select: none;
      transition: background-color 140ms ease, color 140ms ease;
    }

    :host([size="sm"]) .option {
      min-height: 36px;
      padding: 0 10px;
      font-size: var(--sil-font-size-sm);
    }

    :host([size="lg"]) .option {
      min-height: 44px;
      padding: 0 12px;
      font-size: var(--sil-font-size-lg);
    }

    .option:hover,
    .option.is-active,
    .option:focus-visible {
      background: var(--sil-accent-soft);
      color: var(--sil-accent);
      outline: none;
    }

    .option-fill {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      box-shadow: inset 0 0 0 1px transparent;
    }

    .option[aria-selected="true"] .option-fill {
      box-shadow: inset 0 0 0 1px var(--item-selected-ring);
    }

    .option-main {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      min-width: 0;
      overflow: visible;
    }

    .option-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Crystalline Diamond-Reticle Indicator */
    .option-indicator {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      color: var(--item-indicator);
      opacity: 0;
      transform: scale(0.55) rotate(-45deg);
      transform-origin: center center;
      will-change: transform, opacity;
    }

    .option[aria-selected="true"] .option-indicator {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }

    .option-meta {
      position: relative;
      z-index: 1;
      font-size: 0.74rem;
      color: var(--g-muted);
      flex-shrink: 0;
    }

    /* Hidden slot for declarative <option> children */
    .source-slot {
      display: none;
    }

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .trigger, .menu {
        background: var(--sil-color-surface-solid);
      }
    }
  </style>

  <button
    type="button"
    class="trigger"
    part="trigger"
    aria-haspopup="listbox"
    aria-expanded="false"
  >
    <span class="trigger-label"></span>
    ${renderIconSvg('chevron-down', { className: 'chevron', ariaHidden: true })}
  </button>

  <div class="menu raised-layer" part="menu" role="listbox"><span class="contour-light" aria-hidden="true"></span></div>
  <div class="source-slot"><slot></slot></div>
`;

let _dropdownTemplate = null;
function getDropdownTemplate() {
  if (!_dropdownTemplate) {
    _dropdownTemplate = document.createElement('template');
    _dropdownTemplate.innerHTML = DROPDOWN_TEMPLATE_HTML;
  }
  return _dropdownTemplate;
}

export class SilSelect extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['size', 'variant', 'placeholder', 'value', 'disabled', 'required', 'name', 'error'];
  }

  constructor() {
    super();
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._formDisabled = false;
    this._defaultValue = null;
    this._manualError = '';
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.appendChild(getDropdownTemplate().content.cloneNode(true));

    this._trigger = this.shadowRoot.querySelector('.trigger');
    this._labelEl = this.shadowRoot.querySelector('.trigger-label');
    this._chevron = this.shadowRoot.querySelector('.chevron');
    this._menu = this.shadowRoot.querySelector('.menu');
    this._slot = this.shadowRoot.querySelector('slot');

    this._bound = false;

    this._isOpen = false;
    this._isSelecting = false;
    this._options = [];
    this._activeIndex = -1;

    this._onDocumentPointerDown = this._onDocumentPointerDown.bind(this);
    this._onDocumentKeyDown = this._onDocumentKeyDown.bind(this);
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

  get name() { return this.getAttribute('name') || ''; }
  set name(value) { if (value == null || value === '') this.removeAttribute('name'); else this.setAttribute('name', String(value)); }
  get required() { return this.hasAttribute('required'); }
  set required(value) { this.toggleAttribute('required', Boolean(value)); }
  get size() { return this.getAttribute('size') || 'md'; }
  set size(value) { this.setAttribute('size', String(value ?? 'md')); }
  get variant() { return this.getAttribute('variant') || 'default'; }
  set variant(value) { this.setAttribute('variant', String(value ?? 'default')); }
  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(value) { this.setAttribute('placeholder', String(value ?? '')); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }

  get form() { return this._internals?.form ?? null; }
  get validity() { return this._internals?.validity; }
  get validationMessage() { return this._internals?.validationMessage ?? ''; }
  get willValidate() { return this._internals?.willValidate ?? false; }

  checkValidity() {
    this._syncFormState();
    return this._internals ? this._internals.checkValidity() : true;
  }

  reportValidity() {
    this._syncFormState();
    return this._internals ? this._internals.reportValidity() : true;
  }

  setCustomValidity(message = '') {
    this._manualError = String(message || '');
    this._syncState();
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncState();
  }

  formResetCallback() {
    this._manualError = '';
    this.value = this._defaultValue ?? '';
    this._syncState();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') {
      this.value = state;
      this._syncState();
    }
  }

  connectedCallback() {
    if (this._defaultValue === null) {
      this._defaultValue = this.getAttribute('value') ?? '';
    }
    for (const prop of ['value', 'name', 'required', 'size', 'variant', 'placeholder', 'disabled', 'error']) {
      upgradeProperty(this, prop);
    }

    this._syncOptions();

    if (!this._bound) {
      this._bindEvents();
      this._slot.addEventListener('slotchange', this._onSlotChange);
      this._bound = true;
    }

    this._syncState();
  }

  disconnectedCallback() {
    this._forceCloseImmediate();
  }

  _forceCloseImmediate() {
    clearTimeout(this._closeTimer);
    clearTimeout(this._selectTimer);
    this._isOpen = false;
    this._isSelecting = false;
    if (this._trigger) this._trigger.setAttribute('aria-expanded', 'false');
    if (this._menu) {
      this._menu.style.opacity = '0';
      this._menu.style.display = 'none';
      this._menu.style.height = 'auto';
    }
    if (this._chevron) {
      this._chevron.style.transform = 'rotate(0deg)';
    }
    document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    document.removeEventListener('keydown', this._onDocumentKeyDown);
  }

  attributeChangedCallback() {
    if (!this._trigger) return;
    this._syncState();
  }

  _onSlotChange() {
    this._syncOptions();
  }

  _syncOptions() {
    const optionNodes = Array.from(this.querySelectorAll('option'));
    this._options = optionNodes.map((opt) => ({
      value: opt.getAttribute('value') ?? opt.textContent.trim(),
      label: opt.textContent.trim(),
      meta: opt.getAttribute('data-meta') || '',
      disabled: opt.disabled || Boolean(opt.closest('optgroup[disabled]'))
    }));

    this._menu.innerHTML = '<span class="contour-light" aria-hidden="true"></span>';
    const total = this._options.length;

    this._options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.setAttribute('role', 'option');
      btn.setAttribute('data-value', opt.value);
      btn.setAttribute('aria-selected', String(opt.value === this.value));
      btn.disabled = opt.disabled;
      btn.setAttribute('aria-disabled', String(opt.disabled));
      btn.tabIndex = -1;
      // Earlier options sit above later options so each emerges cleanly from behind the one above it
      btn.style.zIndex = String(total - idx);

      btn.innerHTML = `
        <span class="option-fill" aria-hidden="true"></span>
        <span class="option-main">
          <svg class="option-indicator" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
              stroke="currentColor"
              stroke-width="1.35"
              stroke-linejoin="round"
            />
            <circle cx="8" cy="8" r="2.1" fill="currentColor" />
          </svg>
          <span class="option-text"></span>
        </span>
      `;

      // Safe text assignment (prevents HTML injection from option labels/meta)
      btn.querySelector('.option-text').textContent = opt.label;
      if (opt.meta) {
        const metaSpan = document.createElement('span');
        metaSpan.className = 'option-meta';
        metaSpan.textContent = opt.meta;
        btn.appendChild(metaSpan);
      }

      btn.addEventListener('pointerenter', () => this._setActiveIndex(idx));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._selectOption(opt.value);
      });

      this._menu.appendChild(btn);
    });

    this._syncState();
  }

  _isEffectivelyDisabled() {
    return this.hasAttribute('disabled') || this._formDisabled;
  }

  _syncFormState() {
    if (!this._internals) return;
    const isDisabled = this._isEffectivelyDisabled();
    this._internals.setFormValue(isDisabled ? null : this.value);

    if (this._manualError) {
      this._internals.setValidity({ customError: true }, this._manualError, this._trigger);
    } else if (!isDisabled && this.required && !this.value) {
      this._internals.setValidity({ valueMissing: true }, 'Please select an option.', this._trigger);
    } else {
      this._internals.setValidity({});
    }
  }

  _syncState() {
    const isDisabled = this._isEffectivelyDisabled();
    this._trigger.disabled = isDisabled;
    if (this.hasAttribute('error') || this._manualError) this._trigger.setAttribute('aria-invalid', 'true');
    else this._trigger.removeAttribute('aria-invalid');
    if (isDisabled && this._isOpen) {
      this._forceCloseImmediate();
    }

    const selected = this._options.find((o) => o.value === this.value);
    if (selected) {
      this._labelEl.textContent = selected.label;
      this._labelEl.classList.remove('is-placeholder');
    } else {
      this._labelEl.textContent = this.getAttribute('placeholder') || 'Select option';
      this._labelEl.classList.add('is-placeholder');
    }

    const itemEls = this._menu.querySelectorAll('.option');
    itemEls.forEach((el) => {
      const match = el.getAttribute('data-value') === this.value;
      el.setAttribute('aria-selected', String(match));
    });

    this._syncFormState();
  }

  _bindEvents() {
    const trigger = this._trigger;
    const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    trigger.addEventListener('pointerleave', () => {
      if (!reducedMotion()) {
        trigger.style.transition = 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease, border-color 150ms ease';
        trigger.style.transform = 'scale(1)';
      }
    });

    trigger.addEventListener('pointerdown', () => {
      if (trigger.disabled || reducedMotion()) return;
      trigger.style.transition = 'transform 100ms ease-out';
      trigger.style.transform = 'scale(0.985)';
    });

    trigger.addEventListener('pointerup', () => {
      if (trigger.disabled || reducedMotion()) return;
      trigger.style.transform = 'scale(1)';
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });

    trigger.addEventListener('keydown', (e) => {
      if (trigger.disabled) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        if (!this._isOpen) {
          e.preventDefault();
          e.stopPropagation();
          this.open();
        }
      }
    });
  }

  _setActiveIndex(index) {
    if (index >= 0 && (!this._options[index] || this._options[index].disabled)) return;
    const items = this._menu.querySelectorAll('.option');
    items.forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
    });
    this._activeIndex = index;
  }

  _selectOption(value) {
    if (this._isSelecting) return;
    if (!this._options.some(option => option.value === value && !option.disabled)) return;

    const prevBtn = this._menu.querySelector('.option[aria-selected="true"]');
    const itemEls = Array.from(this._menu.querySelectorAll('.option'));
    const targetBtn = itemEls.find((el) => el.getAttribute('data-value') === value);

    const selected = this._options.find((o) => o.value === value);
    this.value = value;
    this._syncState();

    const detail = {
      value,
      label: selected ? selected.label : value
    };
    this.dispatchEvent(
      new CustomEvent('sil-select-change', {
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

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !targetBtn) {
      this.close();
      this._trigger.focus();
      return;
    }

    this._isSelecting = true;

    clearTimeout(this._selectTimer);
    this._selectTimer = setTimeout(() => {
      this._isSelecting = false;
      this.close();
      this._trigger.focus();
    }, 90);
  }

  _onDocumentPointerDown(e) {
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(this)) {
      this.close();
    }
  }

  _onDocumentKeyDown(e) {
    if (!this._isOpen) return;
    const enabled = this._options.map((option, index) => option.disabled ? -1 : index).filter(index => index >= 0);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[(enabled.indexOf(this._activeIndex) + 1) % enabled.length]);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[(enabled.indexOf(this._activeIndex) + enabled.length - 1) % enabled.length]);
        break;
      case 'Home':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[0]);
        break;
      case 'End':
        e.preventDefault();
        if (enabled.length) this._setActiveIndex(enabled[enabled.length - 1]);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (this._activeIndex >= 0 && this._options[this._activeIndex]) {
          this._selectOption(this._options[this._activeIndex].value);
        }
        break;
      case 'Escape':
        e.preventDefault();
        this.close();
        this._trigger.focus();
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  toggle() {
    if (this._isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    if (this._isOpen || this._isEffectivelyDisabled()) return;
    this._isOpen = true;
    this._isSelecting = false;
    if (this._selectTl) this._selectTl.kill();
    this._trigger.setAttribute('aria-expanded', 'true');

    // Close any other open <sil-select> instances on the page
    document.querySelectorAll('sil-select').forEach((dd) => {
      if (dd !== this && dd._isOpen) dd.close();
    });

    const selectedIdx = this._options.findIndex((o) => o.value === this.value && !o.disabled);
    this._setActiveIndex(selectedIdx >= 0 ? selectedIdx : this._options.findIndex(o => !o.disabled));

    clearTimeout(this._closeTimer);
    const items = Array.from(this._menu.querySelectorAll('.option'));
    this._menu.style.display = 'block';
    this._menu.style.height = 'auto';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    items.forEach((el) => {
      el.style.transition = 'none';
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    this._chevron.style.transition = reduced ? 'none' : 'transform 160ms ease-out';
    this._chevron.style.transform = 'rotate(180deg)';

    if (reduced) {
      this._menu.style.transition = 'none';
      this._menu.style.opacity = '1';
      this._menu.style.transform = 'none';
    } else {
      this._menu.style.transition = 'none';
      this._menu.style.opacity = '0';
      this._menu.style.transform = 'translate3d(0, -4px, 0) scale(0.97)';
      void this._menu.offsetWidth;
      this._menu.style.transition = 'opacity 140ms ease-out, transform 160ms cubic-bezier(0.16, 1, 0.3, 1)';
      this._menu.style.opacity = '1';
      this._menu.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }

    document.addEventListener('pointerdown', this._onDocumentPointerDown);
    document.addEventListener('keydown', this._onDocumentKeyDown);
  }

  close() {
    if (!this._isOpen) return;
    this._isOpen = false;
    this._isSelecting = false;
    clearTimeout(this._selectTimer);
    clearTimeout(this._closeTimer);
    this._trigger.setAttribute('aria-expanded', 'false');

    document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    document.removeEventListener('keydown', this._onDocumentKeyDown);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._chevron.style.transition = reduced ? 'none' : 'transform 140ms ease-out';
    this._chevron.style.transform = 'rotate(0deg)';
    if (reduced) {
      this._menu.style.opacity = '0';
      this._menu.style.display = 'none';
      this._menu.style.height = 'auto';
    } else {
      this._menu.style.transition = 'opacity 110ms ease-out, transform 120ms ease-out';
      this._menu.style.opacity = '0';
      this._menu.style.transform = 'translate3d(0, -4px, 0) scale(0.97)';
      this._closeTimer = setTimeout(() => {
        if (!this._isOpen) {
          this._menu.style.display = 'none';
          this._menu.style.height = 'auto';
        }
      }, 125);
    }
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
export function defineDropdown() {
  if (typeof customElements !== 'undefined' && !customElements.get('sil-select')) {
    customElements.define('sil-select', SilSelect);
  }
}

defineAttributeProperties(SilSelect, {
  "error": {
    "attribute": "error",
    "type": "boolean"
  }
});

export const defineSelect = defineDropdown;
