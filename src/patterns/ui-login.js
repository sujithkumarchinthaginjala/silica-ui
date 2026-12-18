import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-login.js
 * @description Standalone Silica UI Authentication (<sil-login>) Web Component (Study 11).
 * Split architectural login & registration surface with Sign in / Register mode toggle,
 * co-planar display heading, validation, password strength meter, and required-indicator support.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';
import { defineButton } from '../primitives/ui-button.js';
import { defineCheckbox } from '../primitives/ui-checkbox.js';
import { defineIcon } from '../primitives/ui-icon.js';
import { defineInput } from '../primitives/ui-input.js';

const LOGIN_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .auth-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
    gap: 0;
    align-items: stretch;
    border: 1px solid var(--sil-line);
    border-radius: 18px 0;
    background: var(--sil-surface);
    overflow: hidden;
    container: auth-grid / inline-size;
    --sil-control-radius-md: 9px 0;
    --sil-control-radius-sm: 9px 0;
    box-sizing: border-box;
  }

  .auth-architecture {
    position: relative;
    display: grid;
    grid-template-rows: auto 1fr;
    min-width: 0;
    overflow: hidden;
    background: var(--sil-canvas);
    border-inline-end: 1px solid var(--sil-line);
    padding: clamp(16px, 4cqi, 44px);
    isolation: isolate;
  }

  .auth-architecture::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), var(--sil-line) calc(25% - 1px) 25%);
    opacity: 0.46;
  }

  .auth-modes {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    z-index: 1;
  }

  .auth-modes[hidden] {
    display: none;
  }

  .auth-mode-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 36px;
    padding: 0 12px;
    border: 1px solid var(--sil-line);
    border-radius: 9px 0;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 550 11px/1 var(--sil-font-family-sans);
    cursor: pointer;
    transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
  }

  .auth-mode-btn:hover:not(:disabled):not([aria-pressed="true"]) {
    background: var(--sil-accent-soft);
    border-color: var(--sil-muted);
  }

  .auth-mode-btn[aria-pressed="true"] {
    background: var(--sil-accent);
    color: var(--sil-on-accent);
    border-color: var(--sil-accent);
  }

  .auth-mode-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .auth-mode-btn:focus-visible,
  .auth-link:focus-visible,
  .auth-terms details summary:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 3px;
  }

  .auth-structure {
    position: relative;
    grid-area: 2 / 1;
    min-height: 270px;
    align-self: stretch;
    margin-top: 16px;
    display: grid;
    place-items: center;
    container-type: size;
  }

  .auth-structure i {
    position: absolute;
    display: block;
    inset: 13% 15% 12% 12%;
    clip-path: polygon(0 23%, 100% 0, 100% 77%, 0 100%);
    background: var(--sil-line);
  }

  .auth-structure i:nth-child(2) {
    transform: translate(10%, -10%);
    background: var(--sil-accent-soft);
  }

  .auth-structure i:nth-child(3) {
    transform: translate(20%, -20%);
    background: var(--sil-raised);
  }

  .auth-structure i:nth-child(4) {
    transform: translate(20%, -20%);
    background: var(--sil-accent);
    clip-path: polygon(0 23%, 100% 0, 100% 1%, 1% 24%, 1% 99%, 0 100%);
    opacity: 0.7;
  }

  .auth-title {
    position: absolute;
    inset: auto;
    left: 63.1%;
    top: 35.5%;
    z-index: 1;
    width: 64%;
    margin: 0;
    transform-origin: center;
    transform: translate(-50%, -50%) skewY(atan2(-17.25cqh, 73cqw));
    color: var(--sil-text);
    font-family: inherit;
    font-size: clamp(23px, 11cqi, 34px);
    font-weight: 600;
    line-height: 1.05;
    letter-spacing: -0.04em;
    text-align: center;
    text-wrap: balance;
  }

  .auth-title span {
    color: var(--sil-accent);
    font-weight: 550;
  }

  .auth-title[hidden] {
    display: none;
  }

  .auth-card {
    border: 0;
    border-radius: 0;
    padding: clamp(20px, 5cqi, 58px);
    align-self: center;
    background: var(--sil-surface);
    min-width: 0;
  }

  .auth-grid[data-mode="register"] .auth-card {
    padding-block: clamp(16px, 2.5cqi, 24px);
  }

  .auth-card[hidden] {
    display: none;
  }

  .auth-intro {
    color: var(--sil-muted);
    font-size: 12px;
    line-height: 1.6;
    margin: 0 0 16px;
  }

  .auth-grid[data-mode="register"] .auth-intro {
    margin-bottom: 10px;
  }

  .auth-form {
    display: grid;
    gap: 12px;
  }

  .auth-form[data-auth="register"] {
    gap: 8px;
  }

  .auth-form [hidden] {
    display: none !important;
  }

  .auth-form sil-input::part(shell) {
    background: var(--sil-canvas);
    border-radius: 9px 0;
  }

  .auth-form sil-input::part(control) {
    font-size: 14px;
  }

  .auth-error {
    display: block;
    color: var(--sil-color-status-danger);
    font-size: 11px;
    line-height: 1.5;
    margin-top: 2px;
  }

  .auth-error:empty {
    display: none;
  }

  .auth-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .auth-row[hidden] {
    display: none;
  }

  .auth-terms {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px 10px;
    flex-wrap: wrap;
  }

  .auth-terms details {
    margin: 0;
    font-size: 11px;
    color: var(--sil-muted);
    line-height: 1.6;
  }

  .auth-terms details summary {
    cursor: pointer;
    color: var(--sil-text);
  }

  .auth-terms details[hidden] {
    display: none;
  }

  .auth-terms .auth-error {
    width: 100%;
    order: 1;
  }

  .auth-link {
    border: 0;
    background: transparent;
    padding: 4px 0;
    color: var(--sil-accent);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .auth-link:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .auth-submit {
    width: 100%;
  }

  .auth-submit::part(button) {
    width: 100%;
    border-radius: 9px 0;
    font-size: 13px;
  }

  .auth-status {
    margin: 0;
    font-size: 12px;
    color: var(--sil-muted);
    line-height: 1.6;
    min-height: 20px;
  }

  .auth-status:empty {
    display: none;
  }

  .auth-status[data-variant="success"] {
    color: var(--sil-color-status-success);
  }

  .auth-status[data-variant="error"] {
    color: var(--sil-color-status-danger);
  }

  .auth-foot {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--sil-line);
    color: var(--sil-muted);
    font-size: 11px;
    line-height: 1.6;
  }

  .auth-grid[data-mode="register"] .auth-foot {
    margin-top: 10px;
    padding-top: 8px;
  }

  .auth-footnote {
    display: block;
    margin-top: 2px;
  }

  .auth-footnote:empty {
    display: none;
  }

  .auth-strength {
    display: none;
    align-items: center;
    gap: 9px;
    margin-top: 4px;
    color: var(--sil-muted);
    font-size: 10px;
  }

  .auth-strength meter {
    width: 64px;
    height: 5px;
    border: 0;
    appearance: none;
    background: var(--sil-line);
    border-radius: 5px;
    overflow: hidden;
  }

  .auth-strength meter::-webkit-meter-bar {
    background: var(--sil-line);
    border: 0;
    height: 5px;
  }

  .auth-strength meter::-webkit-meter-optimum-value,
  .auth-strength meter::-moz-meter-bar {
    background: var(--sil-accent);
  }

  @container auth-grid (max-width: 580px) {
    .auth-architecture,
    .auth-card {
      grid-column: 1 / -1;
    }

    .auth-architecture {
      border-inline-end: 0;
      border-bottom: 1px solid var(--sil-line);
      display: grid;
      grid-template-rows: auto 1fr;
      min-height: 150px;
    }

    .auth-structure {
      position: absolute;
      inset: 0 10% 0 10%;
      min-height: 0;
      margin: 0;
    }

    .auth-structure i {
      opacity: 0.55;
    }

    .auth-title {
      left: 63.1%;
      top: 35.5%;
      width: 60%;
      font-size: clamp(20px, 6.5cqi, 28px);
    }
  }
`;

const loginSheet = createSheet(LOGIN_CSS);

const LOGIN_TEMPLATE = /* html */ `
  <section class="auth-grid" part="grid" data-mode="login">
    <div class="auth-architecture" part="architecture">
      <div class="auth-modes" role="group" aria-label="Authentication mode">
        <button type="button" class="auth-mode-btn" part="mode-button" data-auth-mode="login" aria-pressed="true" aria-controls="login-card">Sign in</button>
        <button type="button" class="auth-mode-btn" part="mode-button" data-auth-mode="register" aria-pressed="false" aria-controls="register-card">Register</button>
      </div>
      <div class="auth-structure" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
        <h4 class="auth-title" id="login-title"><span class="title-lead"></span><br><span class="title-accent"></span></h4>
        <h4 class="auth-title" id="register-title" hidden><span class="title-lead"></span><br><span class="title-accent"></span></h4>
      </div>
    </div>

    <article class="auth-card" id="login-card" part="card" aria-labelledby="login-title">
      <p class="auth-intro" data-login-intro></p>
      <form class="auth-form" data-auth="login" novalidate>
        <sil-input data-field="login-email" name="email" type="email" required></sil-input>
        <sil-input data-field="login-password" name="password" type="password" required></sil-input>
        <div class="auth-row" data-login-row>
          <sil-checkbox data-field="remember" name="remember">Remember me</sil-checkbox>
          <button class="auth-link" type="button" data-recover>Forgot password?</button>
        </div>
        <slot name="login-actions"></slot>
        <sil-button variant="primary" class="auth-submit" part="submit" data-auth-submit="login">
          <span class="submit-text">Sign in</span><sil-icon slot="suffix" name="arrow-right"></sil-icon>
        </sil-button>
        <p class="auth-status" part="status" role="status" aria-live="polite"></p>
        <button class="auth-link" type="button" data-retry="login" hidden>Try again</button>
      </form>
      <div class="auth-foot" part="footer">
        <span data-register-switch>New here? <button class="auth-link" type="button" data-auth-jump="register">Create an account</button></span>
        <span class="auth-footnote" data-footnote></span>
        <slot name="footer"></slot>
      </div>
    </article>

    <article class="auth-card" id="register-card" part="card" hidden aria-labelledby="register-title">
      <p class="auth-intro" data-register-intro></p>
      <form class="auth-form" data-auth="register" novalidate>
        <sil-input data-field="register-name" name="name" type="text" size="sm" maxlength="100" required></sil-input>
        <sil-input data-field="register-email" name="email" type="email" size="sm" required></sil-input>
        <div>
          <sil-input data-field="register-password" name="password" type="password" size="sm" minlength="8" required></sil-input>
          <div class="auth-strength" data-strength-wrap>
            <meter min="0" max="4" value="0" aria-label="Password strength"></meter>
            <span data-strength>Use at least 8 characters.</span>
          </div>
        </div>
        <div class="auth-terms">
          <sil-checkbox data-field="terms" name="terms" required>I agree to terms</sil-checkbox>
          <details data-terms-details>
            <summary data-terms-summary>Read terms</summary>
            <span data-terms-detail></span>
          </details>
          <span class="auth-error" data-terms-error></span>
        </div>
        <slot name="register-actions"></slot>
        <sil-button variant="primary" class="auth-submit" part="submit" data-auth-submit="register">
          <span class="submit-text">Create account</span><sil-icon slot="suffix" name="arrow-right"></sil-icon>
        </sil-button>
        <p class="auth-status" part="status" role="status" aria-live="polite"></p>
        <button class="auth-link" type="button" data-retry="register" hidden>Try again</button>
      </form>
      <div class="auth-foot" part="footer">
        Already have an account? <button class="auth-link" type="button" data-auth-jump="login">Sign in</button>
        <slot name="footer"></slot>
      </div>
    </article>
  </section>
`;

/**
 * Standalone authentication container supporting Sign in & Register workflows.
 */
export class SilLogin extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'mode', 'allow-register',
      'login-title', 'login-accent', 'register-title', 'register-accent',
      'login-intro', 'register-intro',
      'login-button-label', 'register-button-label',
      'name-label', 'name-placeholder',
      'email-label', 'email-placeholder',
      'password-label',
      'remember-label', 'show-remember',
      'forgot-label', 'show-forgot',
      'terms-label', 'terms-summary', 'terms-detail',
      'show-strength', 'min-password-length',
      'required-indicator', 'footnote',
      'loading', 'disabled', 'status', 'status-variant', 'demo-preview'
    ];
  }

  constructor() {
    super();
    this._previewTimer = null;
    if (!isBrowser) return;

    defineIcon();
    defineButton();
    defineCheckbox();
    defineInput();

    this._shadow = this.attachShadow({ mode: 'open' });
    applyStyles(this._shadow, loginSheet, LOGIN_CSS);
    this._shadow.innerHTML = LOGIN_TEMPLATE;

    this._grid = this._shadow.querySelector('.auth-grid');
    this._modesBar = this._shadow.querySelector('.auth-modes');
    this._modeButtons = [...this._shadow.querySelectorAll('[data-auth-mode]')];
    this._loginTitle = this._shadow.getElementById('login-title');
    this._registerTitle = this._shadow.getElementById('register-title');
    this._loginCard = this._shadow.getElementById('login-card');
    this._registerCard = this._shadow.getElementById('register-card');
    this._loginForm = this._shadow.querySelector('form[data-auth="login"]');
    this._registerForm = this._shadow.querySelector('form[data-auth="register"]');
    this._loginInputs = [...this._loginForm.querySelectorAll('sil-input[required]')];
    this._registerInputs = [...this._registerForm.querySelectorAll('sil-input[required]')];
    this._rememberBox = this._shadow.querySelector('[data-field="remember"]');
    this._recoverBtn = this._shadow.querySelector('[data-recover]');
    this._termsBox = this._shadow.querySelector('[data-field="terms"]');
    this._termsError = this._shadow.querySelector('[data-terms-error]');
    this._strengthWrap = this._shadow.querySelector('[data-strength-wrap]');
    this._strengthMeter = this._strengthWrap.querySelector('meter');
    this._strengthText = this._strengthWrap.querySelector('[data-strength]');

    this._bindEvents();
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of [
      'mode', 'allowRegister', 'loginTitle', 'loginAccent', 'registerTitle', 'registerAccent',
      'loginIntro', 'registerIntro', 'loginButtonLabel', 'registerButtonLabel',
      'nameLabel', 'namePlaceholder', 'emailLabel', 'emailPlaceholder', 'passwordLabel',
      'rememberLabel', 'showRemember', 'forgotLabel', 'showForgot',
      'termsLabel', 'termsSummary', 'termsDetail', 'showStrength', 'minPasswordLength',
      'requiredIndicator', 'footnote', 'loading', 'disabled', 'status', 'statusVariant', 'demoPreview'
    ]) {
      upgradeProperty(this, prop);
    }
    this._syncAll();
  }

  disconnectedCallback() {
    if (this._previewTimer) {
      clearTimeout(this._previewTimer);
      this._previewTimer = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._grid) return;
    this._syncAll();
  }

  get mode() {
    const raw = this.getAttribute('mode') || 'login';
    if (!this.allowRegister) return 'login';
    return raw === 'register' ? 'register' : 'login';
  }
  set mode(val) {
    const next = val === 'register' ? 'register' : 'login';
    this.setAttribute('mode', next);
  }

  get allowRegister() { return this.getAttribute('allow-register') !== 'false'; }
  set allowRegister(val) { this.setAttribute('allow-register', val ? 'true' : 'false'); }

  get loading() { return this.hasAttribute('loading'); }
  set loading(val) { this.toggleAttribute('loading', Boolean(val)); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { this.toggleAttribute('disabled', Boolean(val)); }

  get minPasswordLength() {
    const n = Number(this.getAttribute('min-password-length'));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 8;
  }
  set minPasswordLength(val) {
    const n = Number(val);
    if (Number.isFinite(n) && n > 0) this.setAttribute('min-password-length', String(Math.floor(n)));
    else this.removeAttribute('min-password-length');
  }

  /** Programmatically display status text under the active form. */
  setStatus(message = '', variant = 'neutral') {
    if (message) this.setAttribute('status', String(message));
    else this.removeAttribute('status');
    if (variant && variant !== 'neutral') this.setAttribute('status-variant', String(variant));
    else this.removeAttribute('status-variant');
  }

  /** Set an inline error on an inner field ('email' | 'password' | 'name' | 'terms'). */
  setFieldError(name, message = '', targetMode = this.mode) {
    if (!this._shadow) return;
    if (name === 'terms') {
      if (this._termsError) this._termsError.textContent = String(message || '');
      return;
    }
    const form = targetMode === 'register' ? this._registerForm : this._loginForm;
    const field = form?.querySelector(`sil-input[name="${name}"]`);
    if (!field) return;
    field.error = String(message || '');
    if (message) field.dataset.authTouched = 'true';
    else field.removeAttribute('error');
  }

  /** Clear all inline errors and status messages. */
  clearErrors() {
    if (!this._shadow) return;
    for (const field of [...this._loginInputs, ...this._registerInputs]) {
      field.error = '';
      field.removeAttribute('error');
      delete field.dataset.authTouched;
    }
    if (this._termsError) this._termsError.textContent = '';
    this.removeAttribute('status');
    this.removeAttribute('status-variant');
  }

  /** Clear password field values after authentication or reset. */
  clearPasswords() {
    if (!this._shadow) return;
    this._shadow.querySelectorAll('sil-input[type="password"]').forEach((field) => {
      field.value = '';
    });
  }

  /** Programmatically trigger validation and submission for the active form. */
  submit() {
    const form = this.mode === 'register' ? this._registerForm : this._loginForm;
    form?.requestSubmit();
  }

  /** Reset fields, errors, password meter, and status. */
  reset() {
    if (!this._shadow) return;
    this._loginForm.reset();
    this._registerForm.reset();
    for (const field of [...this._loginInputs, ...this._registerInputs]) {
      field.value = '';
    }
    if (this._rememberBox) this._rememberBox.checked = false;
    if (this._termsBox) this._termsBox.checked = false;
    this.clearErrors();
    this._updateStrength('');
    this._shadow.querySelectorAll('[data-retry]').forEach((btn) => { btn.hidden = true; });
    const first = this.mode === 'register' ? this._registerInputs[0] : this._loginInputs[0];
    first?.focus?.();
  }

  _bindEvents() {
    this._modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => this._switchMode(btn.dataset.authMode, btn.dataset.authMode === 'register'));
    });

    this._shadow.querySelectorAll('[data-auth-jump]').forEach((btn) => {
      btn.addEventListener('click', () => this._switchMode(btn.dataset.authJump, true));
    });

    this._recoverBtn.addEventListener('click', () => {
      if (this.disabled || this.loading) return;
      const emailField = this._loginForm.querySelector('sil-input[name="email"]');
      if (emailField && !this._validateField(emailField, 'login')) {
        emailField.focus();
        return;
      }
      const email = String(emailField?.value ?? '').trim();
      if (this.hasAttribute('demo-preview')) {
        this.setStatus('Reset preview ready. A connected app would send recovery instructions; no email was sent.', 'neutral');
      }
      this.dispatchEvent(new CustomEvent('sil-login-recover', {
        bubbles: true,
        composed: true,
        detail: { email }
      }));
    });

    this._shadow.querySelectorAll('[data-retry]').forEach((btn) => {
      btn.addEventListener('click', () => this.reset());
    });

    this._termsBox.addEventListener('change', () => {
      if (this._termsError.textContent) this._validateTerms();
      if (this.hasAttribute('status')) this.setStatus('');
    });

    for (const [modeName, form, fields] of [
      ['login', this._loginForm, this._loginInputs],
      ['register', this._registerForm, this._registerInputs]
    ]) {
      fields.forEach((field) => {
        field.addEventListener('blur', () => {
          if (field.dataset.authTouched === 'true') this._validateField(field, modeName);
        });
        field.addEventListener('input', () => {
          if (field.dataset.authTouched === 'true') this._validateField(field, modeName);
          if (this.hasAttribute('status')) this.setStatus('');
          if (modeName === 'register' && field.getAttribute('name') === 'password') {
            this._updateStrength(String(field.value ?? ''));
          }
        });
        field.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !this.disabled && !this.loading) {
            e.preventDefault();
            form.requestSubmit();
          }
        });
      });

      const submitBtn = form.querySelector('[data-auth-submit]');
      submitBtn.addEventListener('click', () => {
        if (!this.disabled && !this.loading) form.requestSubmit();
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (this.disabled || this.loading) return;

        const invalidFields = fields.filter((field) => !this._validateField(field, modeName));
        const termsOk = modeName === 'register' ? this._validateTerms() : true;
        if (invalidFields.length || !termsOk) {
          this.setStatus('Check the highlighted fields.', 'neutral');
          (invalidFields[0] || this._termsBox)?.focus?.();
          return;
        }

        const detail = modeName === 'login'
          ? {
            mode: 'login',
            email: String(fields[0]?.value ?? '').trim(),
            password: String(fields[1]?.value ?? ''),
            remember: Boolean(this._rememberBox?.checked)
          }
          : {
            mode: 'register',
            name: String(fields[0]?.value ?? '').trim(),
            email: String(fields[1]?.value ?? '').trim(),
            password: String(fields[2]?.value ?? ''),
            terms: Boolean(this._termsBox?.checked)
          };

        if (this.hasAttribute('demo-preview')) {
          this.loading = true;
          this.setStatus('Running local preview…', 'neutral');
          if (this._previewTimer) clearTimeout(this._previewTimer);
          this._previewTimer = setTimeout(() => {
            this._previewTimer = null;
            this.loading = false;
            this.setStatus(
              modeName === 'login'
                ? 'Sign-in preview complete. Your credentials were not verified or saved.'
                : 'Registration preview complete. No account was created.',
              'success'
            );
            this.clearPasswords();
            const retry = form.querySelector('[data-retry]');
            if (retry) retry.hidden = false;
          }, 650);
        }

        this.dispatchEvent(new CustomEvent('sil-login-submit', {
          bubbles: true,
          composed: true,
          detail
        }));
      });
    }
  }

  _switchMode(nextMode, focusHeading = false) {
    const mode = (!this.allowRegister || nextMode !== 'register') ? 'login' : 'register';
    const prev = this.mode;
    if (mode === 'register' && prev === 'login') {
      this._grid.style.minHeight = `${this._grid.getBoundingClientRect().height}px`;
    } else if (mode === 'login') {
      this._grid.style.removeProperty('min-height');
    }
    this.mode = mode;
    if (focusHeading) {
      const heading = mode === 'register' ? this._registerTitle : this._loginTitle;
      heading.tabIndex = -1;
      heading.focus();
    }
    if (prev !== mode) {
      this.dispatchEvent(new CustomEvent('sil-login-mode-change', {
        bubbles: true,
        composed: true,
        detail: { mode }
      }));
    }
  }

  _validateField(field, modeName) {
    const name = field.getAttribute('name') || '';
    const val = String(field.value ?? '');
    let message = '';
    if (!val.trim()) {
      message =
        name === 'name' ? 'Please enter your full name.' :
          name === 'email' ? 'Please enter your email address.' :
            'Please enter your password.';
    } else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim())) {
      message = 'Enter a valid email address.';
    } else if (modeName === 'register' && name === 'password' && val.length < this.minPasswordLength) {
      message = `Use at least ${this.minPasswordLength} characters.`;
    }
    field.error = message;
    if (message) field.dataset.authTouched = 'true';
    else field.removeAttribute('error');
    return !message;
  }

  _validateTerms() {
    const ok = Boolean(this._termsBox?.checked);
    this._termsError.textContent = ok ? '' : 'Please agree to the sample terms to continue.';
    return ok;
  }

  _updateStrength(val) {
    const minLen = this.minPasswordLength;
    const show = val.length > 0 && this.getAttribute('show-strength') !== 'false';
    this._strengthWrap.style.display = show ? 'flex' : 'none';
    const score = val.length
      ? Math.min(
        4,
        (val.length >= minLen ? 1 : 0) +
        (val.length >= minLen + 4 ? 1 : 0) +
        (/[a-z]/.test(val) && /[A-Z]/.test(val) ? 1 : 0) +
        (/\d/.test(val) && /[^\w\s]/.test(val) ? 1 : 0)
      )
      : 0;
    this._strengthMeter.value = score;
    const labels = [
      'Add length or variety.',
      'Fair · try a longer passphrase.',
      'Good · more length helps.',
      'Strong passphrase.',
      'Strong passphrase.'
    ];
    this._strengthText.textContent = val.length < minLen ? `Use at least ${minLen} characters.` : labels[score];
  }

  _syncAll() {
    const mode = this.mode;
    const allowReg = this.allowRegister;
    const disabled = this.disabled;
    const loading = this.loading;
    const reqIndicator = this.getAttribute('required-indicator');

    this._grid.dataset.mode = mode;
    this._modesBar.hidden = !allowReg;
    this._shadow.querySelector('[data-register-switch]').hidden = !allowReg;

    for (const btn of this._modeButtons) {
      const active = btn.dataset.authMode === mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.disabled = disabled || loading;
    }

    this._loginCard.hidden = mode !== 'login';
    this._loginTitle.hidden = mode !== 'login';
    this._registerCard.hidden = mode !== 'register' || !allowReg;
    this._registerTitle.hidden = mode !== 'register' || !allowReg;

    this._loginTitle.querySelector('.title-lead').textContent = this.getAttribute('login-title') ?? 'Step back';
    this._loginTitle.querySelector('.title-accent').textContent = this.getAttribute('login-accent') ?? 'into focus.';
    this._registerTitle.querySelector('.title-lead').textContent = this.getAttribute('register-title') ?? 'Start with';
    this._registerTitle.querySelector('.title-accent').textContent = this.getAttribute('register-accent') ?? 'clear ground.';

    this._shadow.querySelector('[data-login-intro]').textContent = this.getAttribute('login-intro') ?? 'Use your work email and password.';
    this._shadow.querySelector('[data-register-intro]').textContent = this.getAttribute('register-intro') ?? 'Enter your details to get started.';

    this._loginForm.querySelector('.submit-text').textContent = this.getAttribute('login-button-label') ?? 'Sign in';
    this._registerForm.querySelector('.submit-text').textContent = this.getAttribute('register-button-label') ?? 'Create account';

    const nameLabel = this.getAttribute('name-label') ?? 'Full name';
    const namePlaceholder = this.getAttribute('name-placeholder') ?? 'Alex Morgan';
    const emailLabel = this.getAttribute('email-label') ?? 'Email address';
    const emailPlaceholder = this.getAttribute('email-placeholder') ?? 'you@example.com';
    const passwordLabel = this.getAttribute('password-label') ?? 'Password';

    this._loginInputs[0].setAttribute('label', emailLabel);
    this._loginInputs[0].setAttribute('placeholder', emailPlaceholder);
    this._loginInputs[1].setAttribute('label', passwordLabel);
    this._registerInputs[0].setAttribute('label', nameLabel);
    this._registerInputs[0].setAttribute('placeholder', namePlaceholder);
    this._registerInputs[1].setAttribute('label', emailLabel);
    this._registerInputs[1].setAttribute('placeholder', emailPlaceholder);
    this._registerInputs[2].setAttribute('label', passwordLabel);
    this._registerInputs[2].setAttribute('minlength', String(this.minPasswordLength));

    for (const field of [...this._loginInputs, ...this._registerInputs]) {
      field.disabled = disabled || loading;
      if (reqIndicator === null) field.removeAttribute('required-indicator');
      else field.setAttribute('required-indicator', reqIndicator);
    }

    const showRemember = this.getAttribute('show-remember') !== 'false';
    const showForgot = this.getAttribute('show-forgot') !== 'false';
    this._rememberBox.hidden = !showRemember;
    this._rememberBox.textContent = this.getAttribute('remember-label') ?? 'Remember me';
    this._rememberBox.disabled = disabled || loading;
    this._recoverBtn.hidden = !showForgot;
    this._recoverBtn.textContent = this.getAttribute('forgot-label') ?? 'Forgot password?';
    this._recoverBtn.disabled = disabled || loading;
    this._shadow.querySelector('[data-login-row]').hidden = !showRemember && !showForgot;

    this._termsBox.textContent = this.getAttribute('terms-label') ?? 'I agree to terms';
    this._termsBox.disabled = disabled || loading;

    const termsDetail = this.getAttribute('terms-detail');
    const defaultDetail = 'This preview does not create an account, store personal data, or establish a service agreement. Replace this copy with your product\u2019s terms.';
    const detailText = termsDetail === null ? defaultDetail : termsDetail;
    const detailsEl = this._shadow.querySelector('[data-terms-details]');
    detailsEl.hidden = !detailText;
    this._shadow.querySelector('[data-terms-summary]').textContent = this.getAttribute('terms-summary') ?? 'Read terms';
    this._shadow.querySelector('[data-terms-detail]').textContent = detailText;

    const footnote = this.getAttribute('footnote') || '';
    this._shadow.querySelector('[data-footnote]').textContent = footnote;

    for (const form of [this._loginForm, this._registerForm]) {
      if (loading) form.setAttribute('aria-busy', 'true');
      else form.removeAttribute('aria-busy');
      const btn = form.querySelector('[data-auth-submit]');
      btn.loading = loading;
      btn.disabled = disabled || loading;
    }

    const statusText = this.getAttribute('status') || '';
    const statusVariant = this.getAttribute('status-variant') || 'neutral';
    this._shadow.querySelectorAll('.auth-status').forEach((el) => {
      el.textContent = statusText;
      if (statusVariant && statusVariant !== 'neutral') el.dataset.variant = statusVariant;
      else el.removeAttribute('data-variant');
    });
  }
}

export function defineLogin(tagName = 'sil-login') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilLogin);
  }
}

defineAttributeProperties(SilLogin, {
  "loginTitle": { "attribute": "login-title", "type": "string" },
  "loginAccent": { "attribute": "login-accent", "type": "string" },
  "registerTitle": { "attribute": "register-title", "type": "string" },
  "registerAccent": { "attribute": "register-accent", "type": "string" },
  "loginIntro": { "attribute": "login-intro", "type": "string" },
  "registerIntro": { "attribute": "register-intro", "type": "string" },
  "loginButtonLabel": { "attribute": "login-button-label", "type": "string" },
  "registerButtonLabel": { "attribute": "register-button-label", "type": "string" },
  "nameLabel": { "attribute": "name-label", "type": "string" },
  "namePlaceholder": { "attribute": "name-placeholder", "type": "string" },
  "emailLabel": { "attribute": "email-label", "type": "string" },
  "emailPlaceholder": { "attribute": "email-placeholder", "type": "string" },
  "passwordLabel": { "attribute": "password-label", "type": "string" },
  "rememberLabel": { "attribute": "remember-label", "type": "string" },
  "showRemember": { "attribute": "show-remember", "type": "booleanString" },
  "forgotLabel": { "attribute": "forgot-label", "type": "string" },
  "showForgot": { "attribute": "show-forgot", "type": "booleanString" },
  "termsLabel": { "attribute": "terms-label", "type": "string" },
  "termsSummary": { "attribute": "terms-summary", "type": "string" },
  "termsDetail": { "attribute": "terms-detail", "type": "string" },
  "showStrength": { "attribute": "show-strength", "type": "booleanString" },
  "requiredIndicator": { "attribute": "required-indicator", "type": "string" },
  "footnote": { "attribute": "footnote", "type": "string" },
  "status": { "attribute": "status", "type": "string" },
  "statusVariant": { "attribute": "status-variant", "type": "string" },
  "demoPreview": { "attribute": "demo-preview", "type": "boolean" }
});
