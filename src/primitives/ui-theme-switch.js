import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-theme-switch.js
 * @description Standalone Silica UI Theme Switch (<sil-theme-switch>) Web Component.
 * Theme-dynamic segmented switch matching the Silica studio tone toggle, supporting
 * polarity (Light / Dark), cool/warm pairs, all 4 Silica themes (Chalk, Atelier, Graphite, Nocturne),
 * or any custom theme combination.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  SILICA_THEMES,
  SILICA_THEME_PREFERENCES,
  getTheme,
  setTheme,
  getThemeController,
  getSystemPrefersDark,
  resolveThemePreference
} from '../utils/core-dom.js';
import { renderIconSvg } from '../utils/icons.js';

const THEME_META = Object.freeze({
  system: { label: 'System', short: 'System', icon: 'monitor', tone: 'system' },
  light: { label: 'Chalk', short: 'Light', icon: 'sun', tone: 'light' },
  atelier: { label: 'Atelier', short: 'Atelier', icon: 'sun', tone: 'light' },
  dark: { label: 'Graphite', short: 'Dark', icon: 'moon', tone: 'dark' },
  nocturne: { label: 'Nocturne', short: 'Nocturne', icon: 'moon', tone: 'dark' }
});

const THEME_SWITCH_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    max-width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .switch-track {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px;
    padding: 3px;
    border: 1px solid var(--sil-line);
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-canvas);
    box-sizing: border-box;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .switch-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 0;
    border-radius: 9px 3px 9px 3px;
    padding: 6px 11px;
    background: transparent;
    color: var(--sil-muted);
    font: 550 11.5px/1.2 var(--sil-font-family-sans);
    cursor: pointer;
    white-space: nowrap;
    user-select: none;
    box-sizing: border-box;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      box-shadow 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .switch-btn:hover:not(:disabled):not([aria-checked="true"]) {
    color: var(--sil-text);
  }

  .switch-btn[aria-checked="true"] {
    background: var(--sil-raised);
    color: var(--sil-text);
    box-shadow: 0 1px 3px color-mix(in srgb, var(--sil-text) 14%, transparent);
  }

  .switch-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 1px;
  }

  .switch-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .switch-btn.icon-only {
    width: 30px;
    height: 28px;
    padding: 0;
  }

  .switch-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }

  .switch-icon svg {
    width: 14px;
    height: 14px;
    display: block;
  }

  .switch-swatch {
    width: 7px;
    height: 7px;
    border-radius: 3px 1px 3px 1px;
    flex-shrink: 0;
    border: 1px solid color-mix(in srgb, var(--sil-text) 20%, transparent);
  }

  .switch-swatch[data-swatch="light"] { background: var(--sil-raw-chalk-accent, var(--sil-accent)); }
  .switch-swatch[data-swatch="atelier"] { background: var(--sil-raw-atelier-accent, var(--sil-accent)); }
  .switch-swatch[data-swatch="dark"] { background: var(--sil-raw-graphite-accent, var(--sil-accent)); }
  .switch-swatch[data-swatch="nocturne"] { background: var(--sil-raw-nocturne-accent, var(--sil-accent)); }

  /* Compact size="sm" */
  :host([size="sm"]) .switch-track {
    padding: 2px;
    border-radius: 10px 3px 10px 3px;
  }

  :host([size="sm"]) .switch-btn {
    padding: 4px 8px;
    border-radius: 7px 2px 7px 2px;
    font-size: 11px;
    gap: 5px;
  }

  :host([size="sm"]) .switch-btn.icon-only {
    width: 26px;
    height: 24px;
    padding: 0;
  }

  :host([size="sm"]) .switch-icon,
  :host([size="sm"]) .switch-icon svg {
    width: 12px;
    height: 12px;
  }

  :host([disabled]) .switch-track {
    opacity: 0.6;
  }

  @media (prefers-reduced-motion: reduce) {
    .switch-track,
    .switch-btn {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .switch-track {
      border-color: CanvasText;
    }

    .switch-btn[aria-checked="true"] {
      background: Highlight;
      color: HighlightText;
      outline: 2px solid Highlight;
      outline-offset: -1px;
    }

    .switch-btn:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
`;

const themeSwitchSheet = createSheet(THEME_SWITCH_CSS);

function themeTone(name) {
  return name === 'dark' || name === 'nocturne' ? 'dark' : 'light';
}

export class SilThemeSwitch extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'value',
      'mode',
      'pair',
      'themes',
      'include-system',
      'size',
      'icon-only',
      'no-sync',
      'no-apply',
      'disabled',
      'aria-label'
    ];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <div class="switch-track" part="track" role="radiogroup" aria-label="Theme"></div>
    `;
    applyStyles(this.shadowRoot, themeSwitchSheet, THEME_SWITCH_CSS);
    this._trackEl = this.shadowRoot.querySelector('.switch-track');
    this._themesProp = null;
    this._observer = null;
    this._subscribedController = null;
    this._unsubscribeController = null;
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['value', 'mode', 'pair', 'themes', 'includeSystem', 'size', 'iconOnly', 'noSync', 'noApply', 'disabled']) {
      upgradeProperty(this, p);
    }
    this._setupObserver();
    this._render();
  }

  disconnectedCallback() {
    this._teardownSync();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._trackEl) return;
    if (name === 'no-sync') this._setupObserver();
    this._render();
  }

  _teardownSync() {
    if (this._unsubscribeController) {
      this._unsubscribeController();
      this._unsubscribeController = null;
    }
    this._subscribedController = null;
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
  }

  _attachController() {
    if (this.noSync) return;
    const doc = this.ownerDocument || document;
    const controller = getThemeController(doc);
    if (controller === this._subscribedController) return;
    if (this._unsubscribeController) {
      this._unsubscribeController();
      this._unsubscribeController = null;
    }
    this._subscribedController = controller;
    if (controller) {
      this._unsubscribeController = controller.subscribe(() => {
        if (!this.hasAttribute('value')) this._render();
      });
    }
  }

  _setupObserver() {
    this._teardownSync();
    const doc = this.ownerDocument || document;
    if (this.noSync || !doc?.documentElement) return;
    this._attachController();
    if (typeof MutationObserver !== 'undefined') {
      this._observer = new MutationObserver(() => {
        this._attachController();
        if (!this.hasAttribute('value')) {
          const pref = this._activePreference();
          const theme = this._activeTheme();
          if (pref !== this._lastRenderedPref || theme !== this._lastRenderedTheme) {
            this._render();
          }
        }
      });
      this._observer.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }
  }

  _activePreference() {
    const explicit = this.getAttribute('value');
    if (explicit && SILICA_THEME_PREFERENCES.includes(explicit)) return explicit;
    if (!this.noSync) {
      const controller = getThemeController(this.ownerDocument || document);
      if (controller) return controller.getPreference();
    }
    return getTheme();
  }

  _activeTheme() {
    const explicit = this.getAttribute('value');
    if (explicit && SILICA_THEMES.includes(explicit)) return explicit;
    if (explicit === 'system') {
      return resolveThemePreference('system', getSystemPrefersDark(this.ownerDocument || document));
    }
    if (!this.noSync) {
      const controller = getThemeController(this.ownerDocument || document);
      if (controller) return controller.getTheme();
    }
    return getTheme();
  }

  _resolveOptions(active) {
    const custom = Array.isArray(this._themesProp)
      ? this._themesProp
      : (this.getAttribute('themes') || '').split(',').map((s) => s.trim()).filter(Boolean);
    const validCustom = custom.filter((t) => SILICA_THEME_PREFERENCES.includes(t));
    if (validCustom.length) {
      return validCustom.map((id) => ({
        id,
        label: id === 'system' ? 'System' : (THEME_META[id]?.label || id),
        icon: THEME_META[id]?.icon || 'sun',
        swatch: id !== 'system' && validCustom.filter((x) => x !== 'system').length > 2 ? id : ''
      }));
    }

    const mode = this.mode;
    if (mode === 'system') {
      return [
        { id: 'system', label: 'System', icon: 'monitor', swatch: '' },
        { id: 'light', label: 'Light', icon: 'sun', swatch: '' },
        { id: 'dark', label: 'Dark', icon: 'moon', swatch: '' }
      ];
    }
    if (mode === 'all') {
      const palettes = ['light', 'atelier', 'dark', 'nocturne'].map((id) => ({
        id,
        label: THEME_META[id].label,
        icon: '',
        swatch: id
      }));
      if (this.includeSystem) {
        return [{ id: 'system', label: 'System', icon: 'monitor', swatch: '' }, ...palettes];
      }
      return palettes;
    }
    if (mode === 'pair') {
      const pairIds = this.pair === 'warm' ? ['atelier', 'nocturne'] : ['light', 'dark'];
      return pairIds.map((id) => ({
        id,
        label: THEME_META[id].label,
        icon: THEME_META[id].icon,
        swatch: ''
      }));
    }

    // Default mode="polarity": Light / Dark toggle preserving cool (light/dark) or warm (atelier/nocturne) family
    const isWarm = active === 'atelier' || active === 'nocturne';
    const lightTarget = isWarm ? 'atelier' : 'light';
    const darkTarget = isWarm ? 'nocturne' : 'dark';
    return [
      { id: lightTarget, label: 'Light', icon: 'sun', swatch: '' },
      { id: darkTarget, label: 'Dark', icon: 'moon', swatch: '' }
    ];
  }

  _select(nextPref) {
    if (this.disabled || !SILICA_THEME_PREFERENCES.includes(nextPref)) return;
    const doc = this.ownerDocument || document;
    const prevPref = this._activePreference();
    const prevTheme = this._activeTheme();
    let nextTheme;

    if (!this.noApply) {
      const controller = getThemeController(doc);
      if (controller) {
        this._attachController();
        nextTheme = controller.set(nextPref);
      } else {
        nextTheme = setTheme(nextPref);
      }
    } else {
      nextTheme = resolveThemePreference(nextPref, getSystemPrefersDark(doc));
    }

    if (this.hasAttribute('value')) {
      this.setAttribute('value', nextPref);
    }
    this._render();

    if (nextPref !== prevPref) {
      this.dispatchEvent(new CustomEvent('sil-theme-preference-change', {
        bubbles: true,
        composed: true,
        detail: {
          preference: nextPref,
          previousPreference: prevPref,
          theme: nextTheme,
          previousTheme: prevTheme,
          tone: themeTone(nextTheme)
        }
      }));
    }
    if (nextTheme !== prevTheme) {
      this.dispatchEvent(new CustomEvent('sil-theme-change', {
        bubbles: true,
        composed: true,
        detail: {
          theme: nextTheme,
          previousTheme: prevTheme,
          tone: themeTone(nextTheme),
          preference: nextPref,
          previousPreference: prevPref
        }
      }));
    }
  }

  _render() {
    if (!this._trackEl) return;
    this._attachController();
    const activePref = this._activePreference();
    const active = this._activeTheme();
    this._lastRenderedPref = activePref;
    this._lastRenderedTheme = active;
    const focusedOption = this.shadowRoot?.activeElement?.getAttribute?.('data-theme-option') || null;
    const options = this._resolveOptions(active);
    const hasSystemOption = options.some((opt) => opt.id === 'system');
    const iconOnly = this.iconOnly;
    const isDisabled = this.disabled;

    this._trackEl.setAttribute('aria-label', this.getAttribute('aria-label') || 'Theme switch');
    this._trackEl.replaceChildren();

    const buttons = [];
    options.forEach((opt, idx) => {
      const isSelected = hasSystemOption
        ? opt.id === activePref
        : (opt.id === active || (this.mode === 'polarity' && themeTone(opt.id) === themeTone(active) && !this.hasAttribute('themes')));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = iconOnly ? 'switch-btn icon-only' : 'switch-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('part', isSelected ? 'option active' : 'option');
      btn.setAttribute('data-theme-option', opt.id);
      btn.setAttribute('aria-checked', String(isSelected));
      btn.setAttribute('aria-label', opt.label);
      btn.tabIndex = isSelected ? 0 : -1;
      btn.disabled = isDisabled;

      if (opt.swatch) {
        const dot = document.createElement('span');
        dot.className = 'switch-swatch';
        dot.setAttribute('data-swatch', opt.swatch);
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      } else if (opt.icon) {
        const iconSpan = document.createElement('span');
        iconSpan.className = 'switch-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.innerHTML = renderIconSvg(opt.icon, { size: 14, strokeWidth: 1.7 });
        btn.appendChild(iconSpan);
      }

      if (!iconOnly || opt.swatch) {
        if (!(iconOnly && !opt.swatch)) {
          const text = document.createElement('span');
          text.textContent = opt.label;
          btn.appendChild(text);
        }
      }

      btn.addEventListener('click', () => this._select(opt.id));
      btn.addEventListener('keydown', (e) => {
        const rtl = getComputedStyle(this).direction === 'rtl';
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + (rtl ? -1 : 1) + buttons.length) % buttons.length;
        else if (e.key === 'ArrowDown') nextIdx = (idx + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx + (rtl ? 1 : -1) + buttons.length) % buttons.length;
        else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = buttons.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          const targetOpt = options[nextIdx];
          this._select(targetOpt.id);
          const nextBtn = this._trackEl.querySelector(`[data-theme-option="${targetOpt.id}"]`);
          nextBtn?.focus();
        }
      });

      buttons.push(btn);
      this._trackEl.appendChild(btn);
    });

    // Ensure at least one button is tabbable if active theme is outside current option list
    if (buttons.length && !buttons.some((b) => b.tabIndex === 0)) {
      buttons[0].tabIndex = 0;
    }

    if (focusedOption) {
      const restored = this._trackEl.querySelector(`[data-theme-option="${focusedOption}"]`);
      if (restored && !restored.disabled) restored.focus();
    }
  }

  get preference() { return this._activePreference(); }

  get value() {
    const explicit = this.getAttribute('value');
    if (explicit && SILICA_THEME_PREFERENCES.includes(explicit)) return explicit;
    return this.mode === 'system' || this.includeSystem ? this._activePreference() : this._activeTheme();
  }
  set value(val) {
    if (val == null || val === '') this.removeAttribute('value');
    else this.setAttribute('value', String(val));
  }

  get mode() {
    const m = this.getAttribute('mode');
    return m === 'all' || m === 'pair' || m === 'system' ? m : 'polarity';
  }
  set mode(val) {
    if (val === 'all' || val === 'pair' || val === 'system') this.setAttribute('mode', val);
    else this.removeAttribute('mode');
  }

  get includeSystem() { return this.hasAttribute('include-system'); }
  set includeSystem(val) { val ? this.setAttribute('include-system', '') : this.removeAttribute('include-system'); }

  get pair() { return this.getAttribute('pair') === 'warm' ? 'warm' : 'cool'; }
  set pair(val) {
    if (val === 'warm') this.setAttribute('pair', 'warm');
    else this.removeAttribute('pair');
  }

  get themes() {
    if (Array.isArray(this._themesProp)) return this._themesProp;
    const raw = this.getAttribute('themes') || '';
    return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  }
  set themes(val) {
    if (Array.isArray(val)) {
      this._themesProp = val.filter((t) => SILICA_THEME_PREFERENCES.includes(t));
      this._render();
    } else if (typeof val === 'string' && val.trim()) {
      this._themesProp = null;
      this.setAttribute('themes', val);
    } else {
      this._themesProp = null;
      this.removeAttribute('themes');
    }
  }

  get size() { return this.getAttribute('size') === 'sm' ? 'sm' : 'md'; }
  set size(val) {
    if (val === 'sm') this.setAttribute('size', 'sm');
    else this.removeAttribute('size');
  }

  get iconOnly() { return this.hasAttribute('icon-only'); }
  set iconOnly(val) { val ? this.setAttribute('icon-only', '') : this.removeAttribute('icon-only'); }

  get noSync() { return this.hasAttribute('no-sync'); }
  set noSync(val) { val ? this.setAttribute('no-sync', '') : this.removeAttribute('no-sync'); }

  get noApply() { return this.hasAttribute('no-apply'); }
  set noApply(val) { val ? this.setAttribute('no-apply', '') : this.removeAttribute('no-apply'); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }
}

export function defineThemeSwitch(tagName = 'sil-theme-switch') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilThemeSwitch);
  }
}

defineAttributeProperties(SilThemeSwitch, {
  "value": { "attribute": "value", "type": "string" },
  "mode": { "attribute": "mode", "type": "string" },
  "pair": { "attribute": "pair", "type": "string" },
  "includeSystem": { "attribute": "include-system", "type": "boolean" },
  "size": { "attribute": "size", "type": "string" },
  "iconOnly": { "attribute": "icon-only", "type": "boolean" },
  "noSync": { "attribute": "no-sync", "type": "boolean" },
  "noApply": { "attribute": "no-apply", "type": "boolean" },
  "disabled": { "attribute": "disabled", "type": "boolean" }
});
