/**
 * ============================================================================
 * <sil-button> — Clean Refractive Optical Glass Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-button.js';
 *
 *   <sil-button size="sm">Compact Action</sil-button>
 *   <sil-button size="md">Deploy Snapshot</sil-button>
 *   <sil-button size="lg" variant="accent">Confirm Release</sil-button>
 *   <sil-button loading>Processing</sil-button>
 *   <sil-button disabled>Unavailable</sil-button>
 *
 * Theme Sync:
 *   Automatically tracks `<html data-theme="dark">` or `<html data-theme="light">`.
 *   Defaults to Light Mode if `data-theme` is not set.
 * ============================================================================
 */

import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  SPATIAL_GLASS_TOKENS,
  getSpatialGlassEngine,
  ensureThemeTokens,
  upgradeProperty
} from '../utils/spatial-glass.js';

/**
 * Returns the shared SpatialGlassEngine instance used by <sil-button>.
 */
export function getGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <sil-button> Custom Element
// ============================================================================

const BUTTON_TEMPLATE_HTML = `
  <style>
    ${SPATIAL_GLASS_TOKENS}
    ${controlSizes}
    :host {
      display: inline-block;
      --btn-font: var(--sil-font-family-sans);

      --g-accent-text: var(--sil-on-accent);
      --g-accent-bg: var(--sil-accent);
      --g-accent-border: var(--sil-accent);
    }

    button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--sil-space-xs);
      font-family: var(--btn-font);
      font-weight: 550;
      letter-spacing: -0.15px;
      line-height: 1;
      color: var(--sil-text);
      background: var(--sil-surface);
      border: 1px solid var(--sil-line);
      border-radius: var(--_sil-radius);
      padding: 0 var(--_sil-pad-x);
      font-size: var(--_sil-font-size);
      white-space: nowrap;
      cursor: pointer;
      user-select: none;
      -webkit-appearance: none;
      appearance: none;
      -webkit-tap-highlight-color: transparent;
      box-shadow: none;
      transition:
        background 160ms ease,
        border-color 160ms ease,
        color 160ms ease,
        transform 160ms ease;
      box-sizing: border-box;
      min-height: var(--_sil-height);
    }

    button:hover:not(:disabled) {
      background: var(--sil-accent-soft);
      border-color: var(--sil-muted);
    }

    button:active:not(:disabled) {
      transform: translateY(1px);
      background: var(--sil-accent-hover);
      border-color: var(--sil-accent-hover);
      color: var(--sil-on-accent);
    }

    button::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: max(100%, var(--sil-touch-target-min));
      min-height: max(100%, var(--sil-touch-target-min));
    }

    ::slotted(sil-icon),
    ::slotted(svg) {
      width: var(--_sil-icon-size);
      height: var(--_sil-icon-size);
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      pointer-events: none;
    }

    .label {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--sil-space-xs);
      line-height: 1;
    }

    .label[hidden] {
      display: none;
    }

    :host([icon]) button {
      width: var(--_sil-height);
      padding: 0;
    }

    button:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }

    :host([variant="primary"]) button:focus-visible,
    :host([variant="accent"]) button:focus-visible {
      border-color: var(--sil-focus);
      box-shadow: inset 0 0 0 1.5px var(--sil-on-accent), var(--sil-focus-shadow);
    }

    /* Sizes */
    :host([size="sm"]) button {
      padding: 0 var(--_sil-pad-x);
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
    }

    :host([size="lg"]) button {
      padding: 0 var(--_sil-pad-x);
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
    }

    /* Standardized Variants: primary (alias accent) | secondary (alias default) | ghost | danger */
    :host([variant="primary"]) button,
    :host([variant="accent"]) button {
      color: var(--sil-on-accent);
      border-color: var(--sil-accent);
      background: var(--sil-accent);
      gap: var(--sil-space-xs);
    }

    :host([variant="primary"]) button:hover:not(:disabled),
    :host([variant="accent"]) button:hover:not(:disabled) {
      background: var(--sil-accent-hover);
      border-color: var(--sil-accent-hover);
      color: var(--sil-on-accent);
    }

    :host([variant="ghost"]) button {
      color: var(--sil-accent);
      background: transparent;
      border-color: transparent;
      box-shadow: none;
    }

    :host([variant="ghost"]) button:hover:not(:disabled) {
      background: var(--sil-accent-soft);
      border-color: transparent;
    }

    :host([variant="ghost"]) button:active:not(:disabled) {
      background: var(--sil-accent-hover);
      border-color: var(--sil-accent-hover);
      color: var(--sil-on-accent);
    }

    :host([variant="danger"]) button {
      color: var(--sil-color-status-danger);
      border-color: var(--sil-color-status-danger-ring);
      background: var(--sil-color-status-danger-soft);
    }

    :host([variant="danger"]) button:hover:not(:disabled) {
      border-color: var(--sil-color-status-danger);
      background: var(--sil-color-status-danger-soft);
    }

    /* Disabled & Loading */
    button:disabled {
      cursor: not-allowed;
      background: var(--sil-canvas);
      border-color: var(--sil-line);
      color: var(--sil-muted);
      opacity: 1;
    }

    :host([variant="primary"][loading]) button,
    :host([variant="accent"][loading]) button {
      background: var(--sil-canvas);
      border-color: var(--sil-line);
      color: var(--sil-muted);
    }

    :host([loading]) button {
      cursor: wait;
    }

    .spinner {
      display: none;
      box-sizing: border-box;
      flex-shrink: 0;
      width: 13px;
      height: 13px;
      border: 1.5px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    :host([loading]) .spinner {
      display: inline-block;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none !important;
      }
      button:active:not(:disabled) {
        transform: none;
      }
      .spinner {
        animation: none;
      }
    }
  </style>

  <button type="button" part="button">
    <span class="spinner" aria-hidden="true"></span>
    <slot name="icon"></slot>
    <span class="label"><slot></slot></span>
    <slot name="suffix"></slot>
  </button>
`;

let _buttonTemplate = null;
function getButtonTemplate() {
  if (!_buttonTemplate) {
    _buttonTemplate = document.createElement('template');
    _buttonTemplate.innerHTML = BUTTON_TEMPLATE_HTML;
  }
  return _buttonTemplate;
}

export class SilButton extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return ['size', 'variant', 'loading', 'disabled', 'type', 'name', 'value', 'formnovalidate', 'aria-label', 'aria-describedby', 'aria-description'];
  }

  constructor() {
    super();
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._formDisabled = false;
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this.shadowRoot.appendChild(getButtonTemplate().content.cloneNode(true));
    this._btn = this.shadowRoot.querySelector('button');
    this._labelWrap = this.shadowRoot.querySelector('.label');
    this._defaultSlot = this.shadowRoot.querySelector('slot:not([name])');
    this._onSlotChange = () => this._syncSlotPresence();
    this._bound = false;
  }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(value) { this.setAttribute('size', String(value ?? 'md')); }
  get variant() { return this.getAttribute('variant') || 'secondary'; }
  set variant(value) { this.setAttribute('variant', String(value ?? 'secondary')); }
  get type() { return this.getAttribute('type') || 'button'; }
  set type(value) { this.setAttribute('type', String(value ?? 'button')); }
  get name() { return this.getAttribute('name') || ''; }
  set name(value) { if (value == null || value === '') this.removeAttribute('name'); else this.setAttribute('name', String(value)); }
  get value() { return this.getAttribute('value') ?? ''; }
  set value(value) { if (value == null) this.removeAttribute('value'); else this.setAttribute('value', String(value)); }
  get formNoValidate() { return this.hasAttribute('formnovalidate'); }
  set formNoValidate(value) { this.toggleAttribute('formnovalidate', Boolean(value)); }
  get form() { return this._internals?.form ?? this.closest?.('form') ?? null; }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }
  get loading() { return this.hasAttribute('loading'); }
  set loading(value) { this.toggleAttribute('loading', Boolean(value)); }

  formDisabledCallback(disabled) {
    this._formDisabled = Boolean(disabled);
    this._syncState();
  }

  click() {
    this._btn?.click();
  }

  connectedCallback() {
    ensureThemeTokens(this.ownerDocument);
    for (const prop of ['size', 'variant', 'type', 'disabled', 'loading', 'name', 'value', 'formNoValidate']) {
      upgradeProperty(this, prop);
    }

    if (!this._bound) {
      this._bindEvents();
      this._bound = true;
    }
    this._defaultSlot?.addEventListener('slotchange', this._onSlotChange);
    this._syncSlotPresence();
    this._syncState();
  }

  disconnectedCallback() {
    this._defaultSlot?.removeEventListener('slotchange', this._onSlotChange);
  }

  attributeChangedCallback() {
    if (!this._btn) return;
    this._syncState();
  }

  _isEffectivelyDisabled() {
    return this.hasAttribute('disabled') || this.hasAttribute('loading') || this._formDisabled;
  }

  _syncState() {
    const isDisabled = this._isEffectivelyDisabled();
    this._btn.disabled = isDisabled;
    this._btn.setAttribute('aria-busy', this.hasAttribute('loading') ? 'true' : 'false');
    const typeAttr = this.getAttribute('type');
    this._btn.type = typeAttr || 'button';
    const ariaLabel = this.getAttribute('aria-label');
    if (ariaLabel) this._btn.setAttribute('aria-label', ariaLabel);
    else this._btn.removeAttribute('aria-label');

    let ariaDesc = (this.getAttribute('aria-description') || '').trim();
    if (!ariaDesc && this.hasAttribute('aria-describedby')) {
      const root = this.getRootNode?.();
      const ids = (this.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      ariaDesc = ids.map((id) => {
        const ref = (root && typeof root.getElementById === 'function' ? root.getElementById(id) : null)
          || document.getElementById(id);
        return ref?.textContent?.trim() || '';
      }).filter(Boolean).join(' ');
    }
    if (ariaDesc) this._btn.setAttribute('aria-description', ariaDesc);
    else this._btn.removeAttribute('aria-description');
  }

  _activateFormAction() {
    if (this._isEffectivelyDisabled()) return;
    const type = (this.getAttribute('type') || 'button').toLowerCase();
    if (type !== 'submit' && type !== 'reset') return;
    const form = this.form;
    if (!form) return;

    if (type === 'reset') {
      form.reset();
      return;
    }

    const proxy = document.createElement('button');
    proxy.type = 'submit';
    proxy.tabIndex = -1;
    proxy.setAttribute('aria-hidden', 'true');
    proxy.style.cssText = 'position:fixed;width:0;height:0;opacity:0;pointer-events:none;margin:0;padding:0;border:0;';
    const btnName = this.getAttribute('name');
    if (btnName) {
      proxy.name = btnName;
      proxy.value = this.getAttribute('value') ?? '';
    }
    if (this.hasAttribute('formnovalidate')) {
      proxy.formNoValidate = true;
    }
    form.appendChild(proxy);
    try {
      if (typeof form.requestSubmit === 'function') {
        form.requestSubmit(proxy);
      } else {
        proxy.click();
      }
    } finally {
      proxy.remove();
    }
  }

  _syncSlotPresence() {
    if (!this._labelWrap || !this._defaultSlot) return;
    const hasLabel = this._defaultSlot.assignedNodes({ flatten: true }).some(
      (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim().length > 0)
    );
    this._labelWrap.hidden = !hasLabel;
  }

  _bindEvents() {
    const btn = this._btn;

    btn.addEventListener('click', (e) => {
      if (this._isEffectivelyDisabled()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      const silClick = new CustomEvent('sil-click', {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail: {
          variant: this.variant,
          size: this.size
        }
      });
      if (!this.dispatchEvent(silClick)) {
        e.preventDefault();
        return;
      }

      const type = (this.getAttribute('type') || 'button').toLowerCase();
      if ((type === 'submit' || type === 'reset') && this.form) {
        const root = this.getRootNode?.();
        if (root && typeof root.addEventListener === 'function') {
          let handled = false;
          const onRootClick = (ev) => {
            if (ev !== e) return;
            handled = true;
            if (!ev.defaultPrevented) {
              this._activateFormAction();
            }
          };
          root.addEventListener('click', onRootClick, { once: true });
          queueMicrotask(() => {
            root.removeEventListener('click', onRootClick);
            if (!handled && !e.defaultPrevented) {
              this._activateFormAction();
            }
          });
        } else if (!e.defaultPrevented) {
          this._activateFormAction();
        }
      }
    });

    btn.addEventListener('keydown', (e) => {
      if (btn.disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        btn.style.transition = 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease, border-color 150ms ease, color 150ms ease';
      }
    });
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
export function defineButton() {
  if (typeof customElements !== 'undefined' && !customElements.get('sil-button')) {
    customElements.define('sil-button', SilButton);
  }
}
