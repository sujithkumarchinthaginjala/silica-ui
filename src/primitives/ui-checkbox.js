import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-checkbox.js
 * @description Standalone, repo-ready ES module for the Optical Specular
 * Checkbox (<sil-checkbox>) with crystalline diamond/check geometry, indeterminate
 * state, native form association, and Three.js Fresnel bevels.
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - Native Form Participation (`static formAssociated = true`, ElementInternals, Constraint Validation)
 * - ElementInternals & CustomStateSet (:state(checked), :state(indeterminate), :state(disabled), :state(invalid))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface + shared controlSizes
 * - SSR-safe lifecycle + Lazy property upgrade guards
 * - Unified SpatialGlassEngine core (./spatial-glass.js) with component-level specular sweep
 */

import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  prefersReducedMotion,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

// ============================================================================
// 2. <sil-checkbox> STYLESHEET
// ============================================================================

const CHECKBOX_CSS = /* css */ `
  ${controlSizes}
  ${SPATIAL_GLASS_TOKENS}

  :host {
    display: inline-flex;
    flex-direction: column;
    gap: var(--sil-space-micro);
    vertical-align: middle;
    box-sizing: border-box;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);

    --cb-box: 20px;
    --cb-radius: 6px 2px 6px 2px;
    --cb-primary: var(--sil-accent);
    --cb-soft: var(--sil-accent-soft);
    --cb-ring: var(--sil-accent);
    --cb-danger: var(--sil-color-status-danger);
  }

  :host([variant="card"]),
  :host(.card) {
    display: flex;
    width: 100%;
  }

  :host([size="sm"]) {
    --cb-box: 16px;
    --cb-radius: 5px 2px 5px 2px;
  }

  :host([size="md"]) {
    --cb-box: 20px;
    --cb-radius: 6px 2px 6px 2px;
  }

  :host([size="lg"]) {
    --cb-box: 24px;
    --cb-radius: 7px 3px 7px 3px;
  }

  :host([disabled]),
  :host(:state(disabled)) {
    color: var(--sil-muted);
    cursor: not-allowed;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .control-row {
    display: inline-flex;
    align-items: center;
    gap: var(--sil-space-xs);
    min-height: max(var(--_sil-height), var(--sil-touch-target-min));
    padding: var(--sil-space-micro) var(--sil-space-xs) var(--sil-space-micro) var(--sil-space-micro);
    border-radius: var(--_sil-radius);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }

  :host([variant="card"]) .control-row,
  :host(.card) .control-row {
    width: 100%;
    padding: var(--sil-space-xs) var(--sil-space-sm);
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: var(--sil-radius-card);
  }

  :host([variant="card"]:state(checked)) .control-row,
  :host([variant="card"][checked]) .control-row,
  :host(.card:state(checked)) .control-row,
  :host(.card[checked]) .control-row {
    border-color: var(--sil-accent);
  }

  :host([disabled]) .control-row,
  :host(:state(disabled)) .control-row {
    cursor: not-allowed;
    pointer-events: none;
  }

  .control-row:hover .box {
    border-color: var(--sil-muted);
  }

  .control-row:active .box {
    transform: translateY(1px);
  }

  .box {
    position: relative;
    width: var(--cb-box);
    height: var(--cb-box);
    border-radius: var(--cb-radius);
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      transform 120ms ease;
  }

  .native-input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    -webkit-appearance: none;
    appearance: none;
    cursor: inherit;
  }

  .box-fill {
    position: absolute;
    inset: 0;
    background: var(--sil-accent);
    opacity: 0;
    pointer-events: none;
    transition: opacity 160ms ease;
  }

  :host([checked]) .box,
  :host(:state(checked)) .box,
  :host([indeterminate]) .box,
  :host(:state(indeterminate)) .box {
    border-color: var(--sil-accent);
  }

  :host([checked]) .box-fill,
  :host(:state(checked)) .box-fill,
  :host([indeterminate]) .box-fill,
  :host(:state(indeterminate)) .box-fill {
    opacity: 1;
  }

  :host([disabled]) .box,
  :host(:state(disabled)) .box {
    background: var(--sil-canvas);
    border-color: var(--sil-line);
  }

  :host(:state(invalid)) .box,
  :host([error]) .box {
    border-color: var(--cb-danger);
  }

  @supports selector(:has(*)) {
    .box:has(.native-input:focus-visible) {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }
  }

  @supports not selector(:has(*)) {
    .control-row:focus-within .box {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }
  }

  .glyph {
    position: relative;
    z-index: 1;
    width: 72%;
    height: 72%;
    color: var(--sil-on-accent);
    pointer-events: none;
    overflow: visible;
  }

  .check-path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.3;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 22;
    stroke-dashoffset: 22;
    transition: stroke-dashoffset 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .indet-path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-dasharray: 14;
    stroke-dashoffset: 14;
    transition: stroke-dashoffset 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  :host([checked]:not([indeterminate])) .check-path,
  :host(:state(checked):not(:state(indeterminate))) .check-path {
    stroke-dashoffset: 0;
  }

  :host([indeterminate]) .indet-path,
  :host(:state(indeterminate)) .indet-path {
    stroke-dashoffset: 0;
  }

  .text-col {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: var(--sil-space-xs);
    min-width: 0;
  }

  .label-text {
    font-size: var(--_sil-font-size);
    line-height: 1.35;
    color: var(--g-text);
  }

  .label-text:empty {
    display: none;
  }

  .badge {
    display: none;
    padding: 0 var(--sil-space-xs);
    border-radius: var(--sil-radius-pill);
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    background: var(--cb-soft);
    color: var(--cb-primary);
    border: 1px solid var(--cb-ring);
  }

  .badge[data-visible="true"] {
    display: inline-flex;
    align-items: center;
  }

  .desc-text {
    font-size: 0.78rem;
    line-height: 1.4;
    color: var(--g-muted);
  }

  .desc-text:empty {
    display: none;
  }

  .error-text {
    font-size: 0.76rem;
    color: var(--cb-danger);
    padding-inline-start: calc(var(--cb-box) + var(--sil-space-sm));
    display: none;
  }

  :host(:state(invalid)) .error-text,
  :host([error]) .error-text {
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    .control-row, .box, .box-fill, .check-path, .indet-path {
      transition: none;
    }
  }

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .box,
    :host([variant="card"]) .control-row,
    :host(.card) .control-row {
      background: var(--sil-color-surface-solid);
    }
  }

  @media (forced-colors: active) {
    .box,
    :host([variant="card"]) .control-row,
    :host(.card) .control-row {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
    .glyph {
      color: Highlight;
    }
  }
`;

const checkboxSheet = createSheet(CHECKBOX_CSS);

// ============================================================================
// 3. <sil-checkbox> CUSTOM ELEMENT
// ============================================================================

/**
 * @tag sil-checkbox
 * @summary Optical glass form-associated checkbox with crystalline check and
 * indeterminate states, constraint validation, and Three.js Fresnel bevels.
 *
 * @slot - Label content (or set `label`).
 *
 * @attr {boolean} checked - Whether the checkbox is checked.
 * @attr {boolean} indeterminate - Renders a mixed horizontal bar (takes visual priority over checked until toggled).
 * @attr {boolean} disabled - Disables interaction and form submission.
 * @attr {boolean} required - Marks the checkbox as required for constraint validation.
 * @attr {string} name - Form field name used in FormData submissions.
 * @attr {string} value - Value submitted when checked (default: 'on').
 * @attr {'sm'|'md'|'lg'} size - Control size tier aligned to 38 / 46 / 54px rows (default: 'md').
 * @attr {'default'|'card'} variant - Surface presentation: compact row or optical glass card (class `.card` also supported).
 * @attr {string} label - Fallback text label when no default slot content is provided.
 * @attr {string} badge - Optional trailing pill badge.
 * @attr {string} description - Secondary helper description under the label.
 * @attr {string} error - Custom validation error message.
 *
 * @fires {CustomEvent<{checked: boolean, indeterminate: boolean, value: string, name: string}>} sil-checkbox-change - Fired on user toggle.
 * @fires {Event} change - Standard bubbling change event for form integrations.
 *
 * @csspart base - Interactive row wrapper.
 * @csspart box - Optical glass checkbox square.
 * @csspart glyph - SVG check/indeterminate vector icon.
 * @csspart label - Label text span.
 * @csspart badge - Trailing badge pill.
 * @csspart description - Description text span.
 * @csspart error - Validation feedback message.
 */
export class SilCheckbox extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['checked', 'indeterminate', 'disabled', 'required', 'name', 'value', 'size', 'variant', 'label', 'badge', 'description', 'error', 'class'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._domBuilt = false;
    this._bound = false;
    this._defaultChecked = false;
    this._formDisabled = false;
    this._manualError = '';
  }

  get checked() {
    return this.hasAttribute('checked');
  }
  set checked(val) {
    this.toggleAttribute('checked', Boolean(val));
  }

  get indeterminate() {
    return this.hasAttribute('indeterminate');
  }
  set indeterminate(val) {
    this.toggleAttribute('indeterminate', Boolean(val));
  }

  get disabled() {
    return this.hasAttribute('disabled') || this._formDisabled;
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get required() {
    return this.hasAttribute('required');
  }
  set required(val) {
    this.toggleAttribute('required', Boolean(val));
  }

  get name() {
    return this.getAttribute('name') || '';
  }
  set name(val) {
    if (val) this.setAttribute('name', String(val));
    else this.removeAttribute('name');
  }

  get value() {
    return this.getAttribute('value') || 'on';
  }
  set value(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('value', String(val));
    else this.removeAttribute('value');
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get variant() {
    return this.getAttribute('variant') === 'card' || this.classList.contains('card') ? 'card' : 'default';
  }
  set variant(val) {
    this.setAttribute('variant', val === 'card' ? 'card' : 'default');
  }

  get label() {
    return this.getAttribute('label') || '';
  }
  set label(val) {
    if (val) this.setAttribute('label', String(val));
    else this.removeAttribute('label');
  }

  get badge() {
    return this.getAttribute('badge') || '';
  }
  set badge(val) {
    if (val) this.setAttribute('badge', String(val));
    else this.removeAttribute('badge');
  }

  get description() {
    return this.getAttribute('description') || '';
  }
  set description(val) {
    if (val) this.setAttribute('description', String(val));
    else this.removeAttribute('description');
  }

  get error() {
    return this.getAttribute('error') || '';
  }
  set error(val) {
    if (val) this.setAttribute('error', String(val));
    else this.removeAttribute('error');
  }

  get form() {
    return this._internals?.form ?? null;
  }

  get validity() {
    return this._internals?.validity;
  }

  get validationMessage() {
    return this._internals?.validationMessage ?? '';
  }

  get willValidate() {
    return this._internals?.willValidate ?? false;
  }

  checkValidity() {
    this._syncFormState();
    return this._internals ? this._internals.checkValidity() : true;
  }

  reportValidity() {
    this._syncFormState();
    const valid = this._internals ? this._internals.reportValidity() : true;
    this._renderError(!valid ? this.validationMessage : '');
    return valid;
  }

  setCustomValidity(message = '') {
    this._manualError = String(message || '');
    this._syncFormState();
  }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncUI();
    this._syncFormState();
  }

  formResetCallback() {
    this.checked = this._defaultChecked;
    this.indeterminate = false;
    this._manualError = '';
    this.removeAttribute('error');
    this._syncUI();
    this._syncFormState();
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, checkboxSheet, CHECKBOX_CSS);

    const wrap = document.createElement('label');
    wrap.className = 'control-row';
    wrap.setAttribute('part', 'base');
    wrap.innerHTML = `
      <span class="box" part="box">
        <span class="box-fill" aria-hidden="true"></span>
        <input class="native-input" type="checkbox" aria-describedby="cb-err" />
        <svg class="glyph" part="glyph" viewBox="0 0 18 18" aria-hidden="true">
          <path class="check-path" d="M3.5 9.4 L7.2 13.0 L14.5 5.2" />
          <path class="indet-path" d="M4.2 9 L13.8 9" />
        </svg>
      </span>
      <span class="text-col">
        <span class="title-row">
          <span class="label-text" part="label"><slot></slot></span>
          <span class="badge" part="badge"></span>
        </span>
        <span class="desc-text" part="description"></span>
      </span>
    `;

    const err = document.createElement('span');
    err.id = 'cb-err';
    err.className = 'error-text';
    err.setAttribute('part', 'error');
    err.setAttribute('role', 'alert');

    this.shadowRoot.append(wrap, err);

    this._row = wrap;
    this._box = wrap.querySelector('.box');
    this._input = wrap.querySelector('.native-input');
    this._labelWrap = wrap.querySelector('.label-text');
    this._slot = wrap.querySelector('slot');
    this._badgeEl = wrap.querySelector('.badge');
    this._descEl = wrap.querySelector('.desc-text');
    this._errEl = err;
    this._domBuilt = true;
  }

  connectedCallback() {
    this._defaultChecked = this.hasAttribute('checked');
    this._buildDom();

    for (const prop of ['checked', 'indeterminate', 'disabled', 'required', 'name', 'value', 'size', 'variant', 'label', 'badge', 'description', 'error']) {
      upgradeProperty(this, prop);
    }

    if (!this._bound) {
      this._bindEvents();
      this._slot.addEventListener('slotchange', () => this._syncLabel());
      this._bound = true;
    }

    this._syncLabel();
    this._syncUI();
    this._syncFormState();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    if (name === 'label' || name === 'badge' || name === 'description') {
      this._syncLabel();
    }
    if (name === 'error') {
      this._manualError = newVal || '';
    }
    this._syncUI();
    this._syncFormState();
  }

  _syncLabel() {
    const hasSlotted = this._slot.assignedNodes({ flatten: true }).some(
      (n) => n.nodeType === 1 || n.textContent.trim().length > 0
    );
    const existingFallback = this._labelWrap.querySelector('span[data-fallback]');
    if (!hasSlotted) {
      let textNode = existingFallback;
      if (!textNode && this.label) {
        textNode = document.createElement('span');
        textNode.dataset.fallback = '';
        this._labelWrap.appendChild(textNode);
      }
      if (textNode) textNode.textContent = this.label;
    } else if (existingFallback) {
      existingFallback.remove();
    }
    const badge = this.badge;
    this._badgeEl.textContent = badge;
    this._badgeEl.dataset.visible = badge ? 'true' : 'false';
    this._descEl.textContent = this.description;
  }

  _syncUI() {
    if (!this._domBuilt) return;
    const isChecked = this.checked;
    const isIndet = this.indeterminate;
    const isDisabled = this.disabled;

    this._input.checked = isChecked;
    this._input.indeterminate = isIndet;
    this._input.disabled = isDisabled;
    this._input.required = this.required;
    this._input.setAttribute('aria-checked', isIndet ? 'mixed' : String(isChecked));

    if (this._internals?.states) {
      const st = this._internals.states;
      const set = (k, on) => (on ? st.add(k) : st.delete(k));
      set('checked', isChecked);
      set('indeterminate', isIndet);
      set('disabled', isDisabled);
    }
  }

  _syncFormState() {
    if (!this._internals || !this._domBuilt) return;
    this._internals.setFormValue(this.checked && !this.disabled ? this.value : null);

    let msg = '';
    let flags = {};
    if (this._manualError) {
      msg = this._manualError;
      flags = { customError: true };
    } else if (!this.disabled && this.required && !this.checked) {
      msg = 'Please check this box to proceed.';
      flags = { valueMissing: true };
    }

    const invalid = Boolean(msg);
    if (invalid) {
      this._internals.setValidity(flags, msg, this._input);
    } else {
      this._internals.setValidity({});
    }

    if (this._internals.states) {
      if (invalid && this._manualError) this._internals.states.add('invalid');
      else if (!invalid) this._internals.states.delete('invalid');
    }

    this._renderError(this._manualError || '');
  }

  _renderError(msg) {
    this._errEl.textContent = msg;
    const isInvalid = Boolean(msg);
    if (this._internals?.states) {
      if (isInvalid) this._internals.states.add('invalid');
      else this._internals.states.delete('invalid');
    }
    if (isInvalid) {
      this._input.setAttribute('aria-invalid', 'true');
    } else {
      this._input.removeAttribute('aria-invalid');
    }
  }

  _bindEvents() {
    this._row.addEventListener('pointerdown', () => {
      if (this.disabled || prefersReducedMotion()) return;
      this._box.style.transition = 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease, border-color 150ms ease';
      this._box.style.transform = 'scale(0.92)';
    });

    const resetPress = () => {
      if (prefersReducedMotion()) return;
      this._box.style.transform = 'scale(1)';
    };

    this._row.addEventListener('pointerup', resetPress);
    this._row.addEventListener('pointercancel', resetPress);

    this._input.addEventListener('change', () => {
      if (this.disabled) return;
      this.indeterminate = false;
      this.checked = this._input.checked;
      this._manualError = '';
      if (this.hasAttribute('error')) this.removeAttribute('error');

      this._syncUI();
      this._syncFormState();
      if (this.required) {
        this._renderError(this._internals && !this._internals.validity.valid ? this.validationMessage : '');
      }

      if (this.checked && !prefersReducedMotion()) {
        this._box.style.transition = 'transform 150ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease, border-color 150ms ease';
        this._box.style.transform = 'scale(1)';
      }

      const detail = {
        checked: this.checked,
        indeterminate: this.indeterminate,
        value: this.value,
        name: this.name
      };
      this.dispatchEvent(new CustomEvent('sil-checkbox-change', { bubbles: true, composed: true, detail }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });
  }
}

export function defineCheckbox() {
  if (typeof customElements !== 'undefined' && !customElements.get('sil-checkbox')) {
    customElements.define('sil-checkbox', SilCheckbox);
  }
}

defineAttributeProperties(SilCheckbox, {
  "class": {
    "attribute": "class",
    "type": "string"
  }
});
