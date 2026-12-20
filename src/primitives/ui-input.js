import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * ============================================================================
 * <sil-input> — Clean Refractive Optical Glass Form Input Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-input.js';
 *
 *   <!-- Email with domain restrictions & custom error messages -->
 *   <sil-input
 *     type="email"
 *     name="email"
 *     label="Work Email"
 *     placeholder="alex@acme.io"
 *     required
 *     clearable
 *     allowed-domains="acme.io,google.com,spatial.dev"
 *     blocked-domains="tempmail.com,mailinator.com"
 *     error-required="Work email is required."
 *     error-domain="Please use an approved company domain."
 *   ></sil-input>
 *
 *   <!-- Password with strength meter & live policy pills -->
 *   <sil-input
 *     type="password"
 *     name="password"
 *     label="Vault Password"
 *     required
 *     minlength="8"
 *     require-upper
 *     require-lower
 *     require-number
 *     require-symbol
 *     show-strength
 *   ></sil-input>
 *
 *   <!-- Mobile number with searchable optical glass dial-code picker -->
 *   <sil-input
 *     type="tel"
 *     name="mobile"
 *     dial-code="+91"
 *     label="Mobile Number"
 *     placeholder="98765 43210"
 *     minlength="10"
 *     maxlength="12"
 *     required
 *     clearable
 *   ></sil-input>
 *
 *   <!-- Custom optical glass Calendar & Time pickers -->
 *   <sil-input type="date" name="deploy-date" label="Release Date" value="2026-12-15"></sil-input>
 *   <sil-input type="time" name="deploy-time" label="Maintenance Window" value="14:30"></sil-input>
 *
 * Dynamic Error API (JavaScript):
 *   inputEl.setErrorMessages({ required: 'Custom required text', domain: 'Custom domain text' });
 *   inputEl.setError('Server rejected this email.');
 *   inputEl.clearError();
 *   const isValid = inputEl.validate();
 *   inputEl.reset();
 *
 * Attributes:
 *   - type: "text" | "email" | "password" | "search" | "number" | "tel" | "url" | "date" | "time" | "textarea"
 *   - size: "sm" | "md" (default) | "lg"
 *   - speed: "0.4" | "0.8" (default) | "1.2" | "slow" | "normal" | "fast" | number
 *   - dial-code: enables country dial-code picker when type="tel" (e.g. "+91", "+1")
 *   - restrict: "alpha" | "alpha-space" | "numeric" | "decimal" | "alphanumeric" |
 *               "alphanumeric-underscore" | "no-spaces" | "phone" | custom RegExp pattern
 *   - allowed-domains / blocked-domains: comma-separated domain lists for type="email"
 *   - require-upper / require-lower / require-number / require-symbol / show-strength
 *   - clearable / show-count / required / readonly / disabled / rows / min / max / step / minlength / maxlength / pattern
 *   - error / error-required / error-email / error-domain / error-blocked-domain /
 *     error-password / error-url / error-tel / error-number / error-min / error-max /
 *     error-minlength / error-maxlength / error-pattern / error-restrict
 *
 * Events:
 *   - "input": CustomEvent with `detail: { name, value, dialCode?, fullNumber? }`
 *   - "change": CustomEvent with `detail: { name, value, dialCode?, fullNumber? }`
 *
 * Theme & Token Sync:
 *   - Automatically tracks `<html data-theme="dark">` / `<html data-theme="light">`.
 *   - Inherits `--sil-primary`, `--sil-primary-soft`, `--sil-primary-ring`, `--sil-danger`,
 *     `--sil-danger-soft`, `--sil-danger-ring`, `--sil-success`, `--sil-warning`, and `--sil-motion-speed`.
 * ============================================================================
 */

import { controlSizes } from '../tokens/control-sizes.js';
import { irisLight, irisDark } from '../tokens/iris-palette.js';
import {
  HTMLElementBase,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS,
  SPATIAL_GLSL_SDF,
  prefersReducedMotion,
  getSpatialGlassEngine,
  ensureThemeTokens,
  upgradeProperty,
  vec2
} from '../utils/spatial-glass.js';
import { renderIconSvg } from '../utils/icons.js';
import { REQUIRED_INDICATOR_CSS, syncRequiredIndicator } from '../utils/required-indicator.js';

// ============================================================================
// 1. Component-Level Optical Glass Effects for <sil-input>
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uHover;
  uniform float uFocus;
  uniform float uError;
  uniform float uOpacity;
  uniform float uSweep;
  uniform float uSweepPos;
  uniform vec2 uPointer;

  ${SPATIAL_GLSL_SDF}

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;

    float d = sdRoundedBox(centered, halfSize, uRadius);
    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (alphaMask <= 0.001) discard;

    // Multi-layered architectural glass bevel & upper studio gloss
    float edgeRim = smoothstep(-2.2, -0.25, d);
    float innerBevel = smoothstep(-8.0, -0.8, d);
    float topMask = smoothstep(0.24, 1.0, vUv.y);
    float bottomMask = smoothstep(0.45, 0.0, vUv.y);

    float curveY = 0.56 + 0.05 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.74, vUv.y);
    float glossCoat = glossBand * (0.5 + 0.5 * glossFadeTop) * max(uHover, uFocus);

    // Pointer-reactive sheen
    float sheenDist = length((vUv - vec2(uPointer.x, 0.85)) * vec2(1.0, 2.4));
    float internalSheen = exp(-sheenDist * 2.4) * (0.55 * uHover + 0.35 * uFocus);

    // Directional specular refraction sweep on focus or validation pulse
    float slant = (vUv.y - 0.5) * 0.14;
    float scanBand = exp(-pow((vUv.x + slant - uSweepPos) * 5.0, 2.0));
    float refractionSweep = scanBand * uSweep;
    float rimBoost = edgeRim * (uFocus * 0.24 + uSweep * 0.28);

    if (uIsDark <= 0.5) {
      vec3 specCol = vec3(1.0);
      vec3 coolCol = vec3(0.56, 0.64, 0.78);
      vec3 focusAccent = ${irisLight.glsl};
      vec3 errAccent = vec3(0.75, 0.14, 0.14);
      vec3 crystalCol = mix(mix(specCol, coolCol, bottomMask * 0.45), focusAccent, clamp(uFocus * 0.45 + refractionSweep * 0.35, 0.0, 0.75));
      crystalCol = mix(crystalCol, errAccent, uError * 0.62);

      float lightAlpha =
        edgeRim * (0.40 * topMask + 0.12 * bottomMask) +
        innerBevel * (0.12 * topMask + 0.04 * bottomMask) +
        glossCoat * 0.14 +
        internalSheen * 0.10 +
        refractionSweep * 0.18 +
        rimBoost * 0.42;

      gl_FragColor = vec4(crystalCol, clamp(lightAlpha, 0.0, 0.84) * alphaMask * uOpacity);
      return;
    }

    vec3 baseCol = vec3(0.96, 0.98, 1.0);
    vec3 errCol = vec3(1.0, 0.55, 0.55);
    vec3 iris = ${irisDark.glsl};
    vec3 col = mix(mix(baseCol, iris, refractionSweep * 0.35), errCol, uError * 0.55);

    float glassAlpha =
      edgeRim * (0.26 * topMask + 0.07 * bottomMask) +
      innerBevel * (0.06 * topMask + 0.03 * bottomMask) +
      glossCoat * 0.075 +
      internalSheen * 0.065 +
      refractionSweep * 0.22 +
      rimBoost * 0.48;

    gl_FragColor = vec4(col, clamp(glassAlpha, 0.0, 0.90) * alphaMask * uOpacity);
  }
`;

const inputGlass = {
  schedule() {
    getSpatialGlassEngine('surface')?.schedule();
  },

  scheduleSync() {
    getSpatialGlassEngine('surface')?.scheduleSync();
  },

  register(element) {
    const core = getSpatialGlassEngine('surface');
    if (!core || !element) return null;
    return core.register(element, {
      fragmentShader: FRAGMENT_SHADER,
      defaultRadius: 11,
      minSize: 2,
      uniforms: () => ({
        uResolution: { value: vec2(280, 46) },
        uHover: { value: 0.0 },
        uFocus: { value: 0.0 },
        uError: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: vec2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uFocus, u.uError, u.uSweep, u.uSweepPos, u.uPointer.value]);
  },

  setHover(entry, isHovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: isHovered ? 1.0 : 0.0,
      duration: 0.28,
      ease: 'power2.out'
    });
  },

  setFocus(entry, isFocused, speed = 0.8) {
    if (!entry) return;
    const u = entry.material.uniforms;
    if (prefersReducedMotion()) {
      u.uFocus.value = isFocused ? 1.0 : 0.0;
      entry.engine.schedule();
      return;
    }
    entry.engine.animate(entry, u.uFocus, {
      value: isFocused ? 1.0 : 0.0,
      duration: 0.28 / speed,
      ease: 'power2.out'
    });
    if (isFocused) {
      this.pulseSweep(entry, 0.52 / speed);
    }
  },

  setError(entry, isError) {
    if (!entry) return;
    if (prefersReducedMotion()) {
      entry.material.uniforms.uError.value = isError ? 1.0 : 0.0;
      entry.engine.schedule();
      return;
    }
    entry.engine.animate(entry, entry.material.uniforms.uError, {
      value: isError ? 1.0 : 0.0,
      duration: 0.25,
      ease: 'power2.out'
    });
  },

  pulseSweep(entry, duration = 0.5) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    u.uSweepPos.value = 1.18;

    entry.engine.fromTo(
      entry,
      u.uSweep,
      { value: 0 },
      {
        value: 1,
        duration: duration * 0.32,
        ease: 'power2.out',
        onComplete: () => {
          entry.engine.animate(entry, u.uSweep, {
            value: 0,
            duration: duration * 0.68,
            ease: 'power3.out'
          });
        }
      }
    );
  },

  setPointer(entry, normX, normY) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: normX,
      y: normY,
      duration: 0.28,
      ease: 'power2.out'
    });
  }
};

/**
 * Returns the shared SpatialGlassEngine instance used by <sil-input>.
 */
export function getInputGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. Constants, Validation Maps & Country Dial Codes
// ============================================================================

export const DEFAULT_ERROR_MESSAGES = {
  required: 'This field is required.',
  email: 'Please enter a valid email address.',
  domain: 'Email domain is not permitted.',
  blockedDomain: 'Disposable or blocked email domains are not allowed.',
  password: 'Password does not meet the required strength rules.',
  url: 'Please enter a valid URL (including https://).',
  tel: 'Please enter a valid phone number.',
  number: 'Please enter a valid number.',
  min: 'Value must be at least {min}.',
  max: 'Value must be at most {max}.',
  minlength: 'Must be at least {minlength} characters.',
  maxlength: 'Must be no more than {maxlength} characters.',
  pattern: 'Input format does not match the required pattern.',
  restrict: 'Only permitted characters are allowed.'
};

const RESTRICT_FILTERS = {
  alpha: /[^a-zA-Z]/g,
  'alpha-space': /[^a-zA-Z\s]/g,
  numeric: /[^0-9]/g,
  decimal: /[^0-9.-]/g,
  alphanumeric: /[^a-zA-Z0-9]/g,
  'alphanumeric-underscore': /[^a-zA-Z0-9_]/g,
  'no-spaces': /\s/g,
  phone: /[^0-9\s\-]/g
};

export const DIAL_CODES = [
  { code: '+91', iso: 'IN', name: 'India' },
  { code: '+1', iso: 'US', name: 'United States' },
  { code: '+44', iso: 'GB', name: 'United Kingdom' },
  { code: '+971', iso: 'AE', name: 'United Arab Emirates' },
  { code: '+65', iso: 'SG', name: 'Singapore' },
  { code: '+49', iso: 'DE', name: 'Germany' },
  { code: '+61', iso: 'AU', name: 'Australia' },
  { code: '+81', iso: 'JP', name: 'Japan' },
  { code: '+33', iso: 'FR', name: 'France' },
  { code: '+1', iso: 'CA', name: 'Canada' },
  { code: '+31', iso: 'NL', name: 'Netherlands' },
  { code: '+41', iso: 'CH', name: 'Switzerland' }
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const ICONS = {
  email: renderIconSvg('mail', { size: '15' }),
  password: renderIconSvg('lock', { size: '15' }),
  search: renderIconSvg('search', { size: '15' }),
  tel: renderIconSvg('phone', { size: '15' }),
  url: renderIconSvg('globe', { size: '15' }),
  date: renderIconSvg('calendar', { size: '15' }),
  time: renderIconSvg('clock', { size: '15' }),
  valid: renderIconSvg('valid', { size: '15' }),
  error: renderIconSvg('danger', { size: '15' })
};

// ============================================================================
// 3. <sil-input> Custom Element Template & Class
// ============================================================================

const INPUT_TEMPLATE_HTML = `
  <style>
    ${controlSizes}
    ${SPATIAL_GLASS_TOKENS}
    ${RAISED_CONTOUR_CSS}
    :host {
      display: block;
      width: 100%;
      position: relative;
      --input-font: var(--sil-font-family-sans);

      --g-text: var(--sil-text);
      --g-muted: var(--sil-muted);
      --g-placeholder: var(--sil-muted);
      --g-bg: var(--sil-surface);
      --g-popover-bg: var(--sil-raised);
      --g-border: var(--sil-line);
      --g-shadow: none;
      --g-shadow-focus: none;
      --g-popover-shadow: var(--sil-shadow-raised);

      --i-primary: var(--sil-accent);
      --i-primary-soft: var(--sil-accent-soft);
      --i-primary-ring: var(--sil-accent);

      --i-danger: var(--sil-color-status-danger);
      --i-danger-soft: var(--sil-color-status-danger-soft);
      --i-danger-ring: var(--sil-color-status-danger);

      --i-success: var(--sil-color-status-success);
      --i-warning: var(--sil-color-status-warning);
      --i-icon-hover: var(--sil-accent-soft);
      --i-divider: var(--sil-line);
    }

    :host(.has-popover-open) {
      z-index: 150;
    }

    .field-root {
      display: flex;
      flex-direction: column;
      gap: var(--sil-space-xs);
      width: 100%;
      font-family: var(--input-font);
    }

    .field-anchor {
      position: relative;
      width: 100%;
    }

    .label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--sil-space-xs);
      min-height: 1.15rem;
    }

    .label-row:empty {
      display: none;
    }

    .field-label {
      font-size: 12px;
      font-weight: 550;
      letter-spacing: 0;
      color: var(--sil-text);
      display: inline-flex;
      align-items: center;
      gap: var(--sil-space-micro);
      transition: color 160ms ease;
    }

    .label-meta {
      display: inline-flex;
      align-items: center;
      gap: var(--sil-space-xs);
      margin-inline-start: auto;
      flex-shrink: 0;
    }

    ${REQUIRED_INDICATOR_CSS}

    .char-count {
      font-size: var(--sil-font-size-xs);
      color: var(--g-muted);
      display: none;
      font-variant-numeric: tabular-nums;
    }

    :host([show-count]) .char-count {
      display: inline-block;
    }

    /* Matte Silica Input Shell + Indexed Vertical State Bar */
    .input-shell {
      box-sizing: border-box;
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--sil-space-xs);
      width: 100%;
      font-size: var(--_sil-font-size);
      border-radius: var(--_sil-radius);
      padding: 0 var(--_sil-field-pad-x);
      padding-inline-start: 14px;
      height: var(--_sil-height);
      min-height: var(--_sil-height);
      background: var(--sil-surface);
      border: 1px solid var(--sil-line);
      box-shadow: none;
      overflow: hidden;
      transition:
        background-color 160ms ease,
        border-color 160ms ease;
    }

    /* Trailing vertical state bar from Silica / Contour */
    .input-shell::after {
      content: "";
      width: 4px;
      height: 13px;
      border-radius: 2px;
      background: var(--sil-line);
      flex-shrink: 0;
      transition: background-color 150ms ease, height 150ms ease;
    }

    .input-shell.is-focused::after,
    .input-shell:focus-within::after {
      background: var(--sil-accent);
      height: 20px;
    }

    .input-shell.is-error::after {
      background: var(--sil-color-status-danger);
      height: 7px;
    }

    .input-shell.is-valid::after {
      background: var(--sil-color-status-success);
      height: 13px;
    }

    .input-shell.is-disabled::after {
      background: transparent;
      border: 1px solid var(--sil-line);
    }

    .input-shell:not(.is-disabled):not(.is-focused):hover {
      border-color: var(--sil-muted);
    }

    .input-shell:focus-within {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }

    :host([type="textarea"]) .input-shell {
      align-items: flex-start;
      padding: var(--sil-space-3) var(--_sil-field-pad-x);
      height: auto;
      min-height: 92px;
    }

    :host([type="date"]) .input-shell,
    :host([type="time"]) .input-shell {
      cursor: pointer;
    }

    /* Sizes */
    :host([size="sm"]) .input-shell {
      height: var(--_sil-height);
      min-height: var(--_sil-height);
      padding: 0 var(--_sil-field-pad-x);
      border-radius: var(--_sil-radius);
    }

    :host([size="sm"]) .native-control {
      font-size: var(--_sil-font-size);
    }

    :host([size="lg"]) .input-shell {
      height: var(--_sil-height);
      min-height: var(--_sil-height);
      padding: 0 var(--_sil-field-pad-x);
      border-radius: var(--_sil-radius);
    }

    :host([size="lg"]) .native-control {
      font-size: var(--_sil-font-size);
    }

    .input-shell.is-focused {
      outline: 2px solid transparent;
      outline-offset: 2px;
      border-color: var(--sil-focus);
      box-shadow: var(--sil-focus-shadow);
    }

    .input-shell.is-error {
      border-color: var(--sil-color-status-danger);
    }

    .input-shell.is-error:focus-within,
    .input-shell.is-error.is-focused {
      border-color: var(--sil-color-status-danger);
      box-shadow: 0 0 0 1px var(--sil-color-status-danger), 0 0 0 4px var(--sil-color-status-danger-soft);
    }

    .input-shell.is-valid {
      border-color: var(--sil-color-status-success);
    }

    .input-shell.is-disabled {
      background: var(--sil-canvas);
      cursor: not-allowed;
    }

    .input-shell.is-disabled .native-control {
      color: var(--sil-muted);
    }

    /* Integrated Dial Code Trigger for Mobile Number Field */
    .dial-trigger {
      display: none;
      align-items: center;
      gap: var(--sil-space-micro);
      padding: var(--sil-space-micro) var(--sil-space-xs);
      margin-inline-start: calc(var(--sil-space-micro) * -1);
      border: none;
      border-radius: var(--sil-radius-sm);
      -webkit-appearance: none;
      appearance: none;
      background: transparent;
      color: var(--g-text);
      font-family: var(--input-font);
      font-size: calc(var(--_sil-font-size) * 0.9333);
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 0.16s ease, color 0.16s ease;
    }

    .dial-trigger.is-visible {
      display: inline-flex;
    }

    .dial-trigger:hover {
      box-shadow: inset 0 0 0 1px currentColor;
    }

    .dial-iso {
      font-size: 0.68rem;
      letter-spacing: 0.04em;
      padding: 0.12rem 0.34rem;
      border-radius: 5px;
      color: var(--i-primary);
      border: 1px solid var(--i-primary-ring);
    }

    .dial-code-val {
      font-variant-numeric: tabular-nums;
    }

    .dial-chevron {
      width: 12px;
      height: 12px;
      opacity: 0.65;
      transition: transform 0.2s ease;
    }

    .dial-trigger[aria-expanded="true"] .dial-chevron {
      transform: rotate(180deg);
    }

    .dial-divider {
      display: none;
      width: 1px;
      height: 20px;
      background: var(--i-divider);
      flex-shrink: 0;
    }

    .dial-divider.is-visible {
      display: block;
    }

    /* Superseded by Silica 2px focus outline + trailing vertical state bar */
    .focus-beam {
      display: none;
    }

    /* Leading Icon */
    .leading-icon {
      display: none;
      align-items: center;
      justify-content: center;
      color: var(--g-muted);
      flex-shrink: 0;
      width: var(--_sil-icon-size);
      height: var(--_sil-icon-size);
      transition: color 0.2s ease;
    }

    .leading-icon svg,
    .status-icon svg {
      width: 100%;
      height: 100%;
    }

    .leading-icon.is-visible {
      display: inline-flex;
    }

    .input-shell.is-focused .leading-icon {
      color: var(--i-primary);
    }

    .input-shell.is-error .leading-icon {
      color: var(--i-danger);
    }

    /* Native Input / Textarea */
    .native-control {
      flex: 1;
      min-width: 0;
      width: 100%;
      height: 100%;
      border: none;
      outline: none;
      background: transparent;
      color: var(--sil-text);
      font-family: var(--input-font);
      font-size: var(--_sil-font-size);
      letter-spacing: 0;
      line-height: 1.4;
      padding: 0;
      caret-color: var(--sil-accent);
      -webkit-appearance: none;
      appearance: none;
    }

    :host([type="date"]) .native-control,
    :host([type="time"]) .native-control {
      cursor: pointer;
      user-select: none;
    }

    :host([type="textarea"]) .native-control {
      padding: 0;
      resize: vertical;
      min-height: 74px;
    }

    .native-control::placeholder {
      color: var(--g-placeholder);
    }

    .native-control:disabled {
      cursor: not-allowed;
    }

    .native-control::-webkit-search-cancel-button {
      -webkit-appearance: none;
      appearance: none;
    }

    /* Trailing Controls */
    .trailing-group {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      flex-shrink: 0;
    }

    .icon-btn {
      position: relative;
      display: none;
      align-items: center;
      justify-content: center;
      width: var(--sil-space-md);
      height: var(--sil-space-md);
      border: none;
      border-radius: var(--sil-radius-sm);
      background: transparent;
      color: var(--g-muted);
      cursor: pointer;
      padding: 0;
      -webkit-appearance: none;
      appearance: none;
      transition: background-color 0.16s ease, color 0.16s ease, transform 0.12s ease;
    }

    .icon-btn::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: var(--sil-touch-target-min);
      min-height: var(--sil-touch-target-min);
    }

    .icon-btn.is-visible {
      display: inline-flex;
    }

    .icon-btn:hover {
      background: var(--i-icon-hover);
      color: var(--g-text);
    }

    .icon-btn:active {
      transform: scale(0.94);
    }

    .icon-btn:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--sil-focus-shadow);
    }

    .status-icon {
      display: none;
      align-items: center;
      justify-content: center;
      width: var(--_sil-icon-size);
      height: var(--_sil-icon-size);
      flex-shrink: 0;
    }

    .status-icon.is-valid {
      display: inline-flex;
      color: var(--i-success);
    }

    .status-icon.is-error {
      display: inline-flex;
      color: var(--i-danger);
    }

    /* Raised Floating Popover (Dial Code, Calendar, Time Picker) */
    .glass-popover {
      position: absolute;
      top: calc(100% + var(--sil-space-xs));
      inset-inline-start: 0;
      z-index: 160;
      display: none;
      opacity: 0;
      border-radius: var(--sil-radius-raised);
      background: var(--sil-raised);
      border: 1px solid var(--sil-line);
      box-shadow: var(--sil-shadow-raised);
      padding: var(--sil-space-xs);
      transform-origin: top left;
      will-change: transform, opacity;
    }

    .dial-popover {
      width: 256px;
    }

    .dial-search {
      width: 100%;
      box-sizing: border-box;
      padding: var(--sil-space-xs);
      margin-bottom: var(--sil-space-xs);
      border-radius: var(--sil-radius-sm);
      border: 1px solid var(--i-divider);
      background: transparent;
      color: var(--g-text);
      font-family: var(--input-font);
      font-size: 0.8rem;
      outline: none;
    }

    .dial-search:focus {
      border-color: var(--i-primary-ring);
    }

    .dial-list {
      max-height: 210px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      scrollbar-width: thin;
    }

    .dial-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--sil-space-xs);
      width: 100%;
      padding: var(--sil-space-xs);
      border: none;
      border-radius: var(--sil-radius-sm);
      background: transparent;
      color: var(--g-text);
      font-family: var(--input-font);
      font-size: 0.82rem;
      cursor: pointer;
      text-align: start;
      -webkit-appearance: none;
      appearance: none;
      transition: background-color 0.15s ease;
    }

    .dial-option:hover {
      box-shadow: inset 0 0 0 1px currentColor;
    }

    .dial-option.is-selected {
      color: var(--i-primary);
    }

    .dial-opt-left {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }

    .dial-opt-iso {
      font-size: 0.68rem;
      color: var(--g-muted);
      width: 22px;
    }

    .dial-opt-code {
      font-size: 0.78rem;
      color: var(--g-muted);
      font-variant-numeric: tabular-nums;
    }

    .dial-option.is-selected .dial-opt-code,
    .dial-option.is-selected .dial-opt-iso {
      color: var(--i-primary);
    }

    /* Custom Optical Glass Calendar Popover */
    .calendar-popover {
      width: 292px;
      padding: var(--sil-space-sm);
    }

    .cal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--sil-space-xs);
    }

    .cal-month-title {
      font-size: 0.88rem;
      color: var(--g-text);
      letter-spacing: 0.01em;
    }

    .cal-nav-btn {
      position: relative;
      width: 28px;
      height: 28px;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: var(--g-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      -webkit-appearance: none;
      appearance: none;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .cal-nav-btn::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      min-width: var(--sil-touch-target-min);
      min-height: var(--sil-touch-target-min);
    }

    .cal-nav-btn:hover {
      box-shadow: inset 0 0 0 1px currentColor;
      color: var(--g-text);
      border-color: var(--i-divider);
    }

    .cal-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.15rem;
      margin-bottom: 0.35rem;
    }

    .cal-weekday {
      text-align: center;
      font-size: 0.7rem;
      color: var(--g-muted);
      padding: 0.2rem 0;
    }

    .cal-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.2rem;
    }

    .cal-day {
      height: 32px;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: var(--g-text);
      font-family: var(--input-font);
      font-size: 0.8rem;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }

    .cal-day:hover:not(:disabled) {
      box-shadow: inset 0 0 0 1px currentColor;
    }

    .cal-day.is-outside {
      opacity: 0.32;
    }

    .cal-day.is-today {
      border-color: var(--i-primary-ring);
    }

    .cal-day.is-selected {
      border-color: var(--i-primary-ring);
      color: var(--i-primary);
    }

    .popover-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 0.7rem;
      padding-top: 0.55rem;
      border-top: 1px solid var(--i-divider);
    }

    .pop-link-btn {
      border: none;
      background: transparent;
      color: var(--g-muted);
      font-family: var(--input-font);
      font-size: 0.76rem;
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease;
    }

    .pop-link-btn:hover {
      box-shadow: inset 0 0 0 1px currentColor;
      color: var(--g-text);
    }

    .pop-link-btn.is-primary {
      color: var(--i-primary);
    }

    /* Custom Optical Glass Time Picker Popover */
    .time-popover {
      width: 268px;
      padding: var(--sil-space-sm);
    }

    .time-columns {
      display: grid;
      grid-template-columns: 1fr 1fr 0.85fr;
      gap: var(--sil-space-xs);
    }

    .time-col-head {
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--g-muted);
      text-align: center;
      margin-bottom: 0.4rem;
    }

    .time-scroll {
      max-height: 176px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      padding-inline-end: var(--sil-space-micro);
      scrollbar-width: thin;
    }

    .time-pill {
      padding: 0.38rem 0.25rem;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: var(--g-text);
      font-family: var(--input-font);
      font-size: 0.82rem;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      text-align: center;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .time-pill:hover {
      box-shadow: inset 0 0 0 1px currentColor;
    }

    .time-pill.is-selected {
      border-color: var(--i-primary-ring);
      color: var(--i-primary);
    }

    /* Password Strength Meter & Live Rules */
    .strength-wrap {
      display: none;
      flex-direction: column;
      gap: var(--sil-space-xs);
      margin-top: var(--sil-space-micro);
    }

    .strength-wrap.is-visible {
      display: flex;
    }

    .strength-bars {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--sil-space-micro);
      height: 4px;
    }

    .strength-seg {
      border-radius: 999px;
      background: var(--g-border);
      transition: background-color 0.28s ease;
    }

    .strength-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.45rem;
    }

    .strength-label {
      font-size: var(--sil-font-size-xs);
      color: var(--g-muted);
    }

    .rule-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .rule-pill {
      font-size: var(--sil-font-size-xs);
      padding: 0.16rem 0.52rem;
      border-radius: var(--sil-radius-pill);
      border: 1px solid var(--g-border);
      color: var(--g-muted);
      transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
    }

    .rule-pill.is-met {
      color: var(--i-success);
      border-color: var(--sil-color-status-success-ring);
    }

    /* Helper & Dynamic Error Message Row */
    .feedback-row {
      min-height: 1.1rem;
      display: flex;
      align-items: flex-start;
      gap: var(--sil-space-micro);
      overflow: hidden;
    }

    .feedback-row:empty {
      display: none;
    }

    .helper-text {
      font-size: 11px;
      color: var(--sil-muted);
      line-height: 1.45;
    }

    .error-text {
      font-size: 11px;
      color: var(--sil-color-status-danger);
      line-height: 1.45;
      display: none;
      will-change: transform, opacity;
    }

    .error-text.is-visible {
      display: block;
    }

    .helper-text.is-hidden {
      display: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .input-shell, .input-shell::after, .field-label, .leading-icon, .icon-btn, .dial-trigger, .dial-chevron, .dial-option, .cal-nav-btn, .cal-day, .time-pill, .rule-pill {
        transition: none !important;
      }
      .icon-btn:active {
        transform: none;
      }
    }
  </style>

  <div class="field-root" part="root">
    <div class="label-row">
      <label class="field-label" part="label" for="control">
        <span class="label-text"></span>
      </label>
      <span class="label-meta">
        <span class="req-indicator" part="required-indicator" aria-hidden="true" hidden></span>
        <span class="char-count" part="count"></span>
      </span>
    </div>

    <div class="field-anchor">
      <div class="input-shell" part="shell">
        <button type="button" class="dial-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Select country dial code">
          <span class="dial-iso">IN</span>
          <span class="dial-code-val">+91</span>
          ${renderIconSvg('chevron-down', { className: 'dial-chevron', ariaHidden: true })}
        </button>
        <span class="dial-divider" aria-hidden="true"></span>
        <span class="leading-icon" aria-hidden="true"></span>
        <div class="control-mount" style="display: contents;"></div>
        <span class="trailing-group">
          <button type="button" class="icon-btn btn-clear" aria-label="Clear input">
            ${renderIconSvg('close', { size: '14' })}
          </button>
          <button type="button" class="icon-btn btn-eye" aria-label="Toggle password visibility" aria-pressed="false">
            ${renderIconSvg('eye', { className: 'eye-open', size: '15' })}
            ${renderIconSvg('eye-off', { className: 'eye-closed', size: '15', style: 'display:none;' })}
          </button>
          <button type="button" class="icon-btn btn-picker" aria-label="Open picker">
            ${renderIconSvg('calendar', { className: 'picker-cal', size: '15', style: 'display:none;' })}
            ${renderIconSvg('clock', { className: 'picker-clock', size: '15', style: 'display:none;' })}
          </button>
          <span class="status-icon" aria-hidden="true"></span>
        </span>
        <span class="focus-beam" aria-hidden="true"></span>
      </div>

      <!-- Floating Optical Glass Popover Container -->
      <div class="glass-popover" part="popover"></div>
    </div>

    <div class="strength-wrap" aria-live="polite">
      <div class="strength-bars">
        <span class="strength-seg"></span>
        <span class="strength-seg"></span>
        <span class="strength-seg"></span>
        <span class="strength-seg"></span>
      </div>
      <div class="strength-meta">
        <span class="strength-label">Strength: Standby</span>
        <div class="rule-pills"></div>
      </div>
    </div>

    <div class="feedback-row">
      <span id="helper" class="helper-text" part="helper"></span>
      <span id="error" class="error-text" part="error" role="alert" aria-live="polite"></span>
    </div>
  </div>
`;

let _inputTemplate = null;
function getInputTemplate() {
  if (!_inputTemplate) {
    _inputTemplate = document.createElement('template');
    _inputTemplate.innerHTML = INPUT_TEMPLATE_HTML;
  }
  return _inputTemplate;
}

export class SilInput extends HTMLElementBase {
  static formAssociated = true;

  static get observedAttributes() {
    return [
      'type', 'name', 'label', 'placeholder', 'value', 'helper', 'size', 'speed', 'dial-code',
      'required', 'required-indicator', 'disabled', 'readonly', 'clearable', 'rows',
      'minlength', 'maxlength', 'min', 'max', 'step', 'pattern', 'restrict',
      'allowed-domains', 'blocked-domains',
      'require-upper', 'require-lower', 'require-number', 'require-symbol', 'show-strength', 'show-count',
      'error', 'error-required', 'error-email', 'error-domain', 'error-blocked-domain',
      'error-password', 'error-url', 'error-tel', 'error-number',
      'error-min', 'error-max', 'error-minlength', 'error-maxlength', 'error-pattern', 'error-restrict'
    ];
  }

  constructor() {
    super();
    const internals = this.attachInternals?.();
    this._internals = typeof internals?.setFormValue === 'function' ? internals : null;
    this._formDisabled = false;
    this._pendingValue = undefined;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(getInputTemplate().content.cloneNode(true));

    this._shell = this.shadowRoot.querySelector('.input-shell');
    this._labelText = this.shadowRoot.querySelector('.label-text');
    this._reqIndicator = this.shadowRoot.querySelector('.req-indicator');
    this._countEl = this.shadowRoot.querySelector('.char-count');
    this._dialTrigger = this.shadowRoot.querySelector('.dial-trigger');
    this._dialIsoEl = this.shadowRoot.querySelector('.dial-iso');
    this._dialCodeEl = this.shadowRoot.querySelector('.dial-code-val');
    this._dialDivider = this.shadowRoot.querySelector('.dial-divider');
    this._leadingIcon = this.shadowRoot.querySelector('.leading-icon');
    this._mount = this.shadowRoot.querySelector('.control-mount');
    this._btnClear = this.shadowRoot.querySelector('.btn-clear');
    this._btnEye = this.shadowRoot.querySelector('.btn-eye');
    this._eyeOpen = this.shadowRoot.querySelector('.eye-open');
    this._eyeClosed = this.shadowRoot.querySelector('.eye-closed');
    this._btnPicker = this.shadowRoot.querySelector('.btn-picker');
    this._pickerCalIcon = this.shadowRoot.querySelector('.picker-cal');
    this._pickerClockIcon = this.shadowRoot.querySelector('.picker-clock');
    this._statusIcon = this.shadowRoot.querySelector('.status-icon');
    this._focusBeam = this.shadowRoot.querySelector('.focus-beam');
    this._popover = this.shadowRoot.querySelector('.glass-popover');
    this._strengthWrap = this.shadowRoot.querySelector('.strength-wrap');
    this._strengthSegs = Array.from(this.shadowRoot.querySelectorAll('.strength-seg'));
    this._strengthLabel = this.shadowRoot.querySelector('.strength-label');
    this._rulePills = this.shadowRoot.querySelector('.rule-pills');
    this._helperEl = this.shadowRoot.querySelector('.helper-text');
    this._errorEl = this.shadowRoot.querySelector('.error-text');

    this._engine = null;
    this._control = null;
    this._glassEntry = null;
    this._bound = false;
    this._touched = false;
    this._isPasswordVisible = false;
    this._customMessages = {};
    this._manualError = '';
    this._lastErrorKey = null;
    this._lastErrorMessage = '';

    // Structured state for dial code, custom date, and custom time
    this._dialCode = '+91';
    this._dialIso = 'IN';
    this._rawDate = ''; // YYYY-MM-DD
    this._rawTime = ''; // HH:MM (24h)
    this._calViewYear = new Date().getFullYear();
    this._calViewMonth = new Date().getMonth();
    this._popoverMode = null; // 'dial' | 'date' | 'time' | null

    this._onDocPointerDown = this._onDocPointerDown.bind(this);
    this._onDocKeyDown = this._onDocKeyDown.bind(this);
  }

  get dialCode() {
    return this._dialCode;
  }

  get value() {
    if (!this._control) return this._pendingValue ?? this.getAttribute('value') ?? '';
    const type = this.getAttribute('type') || 'text';
    if (type === 'date') return this._rawDate;
    if (type === 'time') return this._rawTime;
    return this._control ? this._control.value : (this.getAttribute('value') || '');
  }

  set value(val) {
    const next = val === null || val === undefined ? '' : String(val);
    if (!this._control) {
      this._pendingValue = next;
      return;
    }
    const type = this.getAttribute('type') || 'text';
    if (type === 'date') {
      this._rawDate = next;
      if (this._control) this._control.value = this._formatDateDisplay(next);
    } else if (type === 'time') {
      this._rawTime = next;
      if (this._control) this._control.value = this._formatTimeDisplay(next);
    } else if (this._control && this._control.value !== next) {
      this._control.value = next;
    }
    this._updateAuxiliaryUI();
    if (this._touched) {
      this.validate({ silent: true });
    } else {
      this._syncFormState();
    }
  }

  get form() { return this._internals?.form ?? null; }
  get validity() { return this._internals?.validity; }
  get validationMessage() { return this._internals?.validationMessage ?? ''; }
  get willValidate() { return this._internals?.willValidate ?? false; }
  checkValidity() { return this._internals?.checkValidity() ?? this.validate({ silent: true }); }
  reportValidity() { return this._internals?.reportValidity() ?? this.validate(); }

  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
    if (this._control) this._syncAllAttributes();
  }

  formResetCallback() {
    this.reset();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  _isDisabled() {
    return this._formDisabled || this.hasAttribute('disabled');
  }

  _syncFormState(issue) {
    if (!this._internals || !this._control) return;
    this._internals.setFormValue(this._isDisabled() ? null : this.value);
    if (issue === undefined) issue = this._getValidationIssue();
    if (issue && this.willValidate) {
      this._internals.setValidity({ [issue.flag]: true }, issue.message, this._control);
    } else {
      this._internals.setValidity({});
    }
  }

  /**
   * Dynamically override one or more validation error messages at runtime.
   * Immediately refreshes the visible error if that rule is currently active.
   */
  setErrorMessages(map = {}) {
    this._customMessages = { ...this._customMessages, ...map };
    if (this._lastErrorKey && !this._manualError) {
      this.validate({ silent: true });
    } else {
      this._syncFormState();
    }
  }

  /**
   * Programmatically display a custom error message (e.g., from an API response).
   */
  setError(message) {
    this._manualError = message ? String(message) : '';
    if (this._manualError) {
      this._renderError(this._manualError, { animate: true });
      this._syncFormState();
    } else {
      this.clearError();
    }
  }

  clearError() {
    this._manualError = '';
    this._lastErrorKey = null;
    this._lastErrorMessage = '';
    this._shell.classList.remove('is-error');
    if (this._engine) this._engine.setError(this._glassEntry, false);
    this._errorEl.textContent = '';
    this._errorEl.classList.remove('is-visible');
    this._helperEl.classList.remove('is-hidden');
    if (this._control) {
      this._control.removeAttribute('aria-invalid');
      this._control.setAttribute('aria-describedby', 'helper');
    }
    this._updateStatusIcon('idle');
    this._syncFormState();
  }

  reset() {
    this.closePopover();
    this._touched = false;
    this._manualError = '';
    this._syncDialCode();
    this.value = this.getAttribute('value') || '';
    this.clearError();
    this._updateAuxiliaryUI();
  }

  connectedCallback() {
    ensureThemeTokens(this.ownerDocument);
    this._engine = inputGlass;
    upgradeProperty(this, 'type');
    upgradeProperty(this, 'value');
    if (!this._control) {
      this._syncDialCode();
      this._mountControl();
    }
    for (const prop of [
      'name', 'label', 'placeholder', 'helper', 'size', 'speed',
      'required', 'requiredIndicator', 'disabled', 'readonly', 'clearable', 'rows',
      'minlength', 'maxlength', 'min', 'max', 'step', 'pattern', 'restrict',
      'allowedDomains', 'blockedDomains',
      'requireUpper', 'requireLower', 'requireNumber', 'requireSymbol', 'showStrength', 'showCount',
      'error', 'errorRequired', 'errorEmail', 'errorDomain', 'errorBlockedDomain',
      'errorPassword', 'errorUrl', 'errorTel', 'errorNumber',
      'errorMin', 'errorMax', 'errorMinlength', 'errorMaxlength', 'errorPattern', 'errorRestrict',
      'value'
    ]) {
      upgradeProperty(this, prop);
    }
    this._glassEntry = inputGlass.register(this._shell);

    if (!this._bound) {
      this._bindShellEvents();
      this._bound = true;
    }

    this._syncAllAttributes();

    const initErr = this.getAttribute('error');
    if (initErr) {
      this._manualError = initErr;
      this._renderError(initErr, { animate: false });
      this._syncFormState();
    }
  }

  disconnectedCallback() {
    this.closePopover();
    if (this._engine) {
      this._engine.unregister(this._glassEntry);
    }
    this._glassEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._control) return;

    if (name === 'type') {
      this._mountControl();
    }

    if (name === 'dial-code') this._syncDialCode();

    if (name === 'error') {
      this.setError(newVal);
      return;
    }

    this._syncAllAttributes();

    if (name.startsWith('error-') && this._lastErrorKey && !this._manualError) {
      this.validate({ silent: true });
    }
  }

  _syncDialCode() {
    this._dialCode = this.getAttribute('dial-code') || '+91';
    this._dialIso = DIAL_CODES.find(item => item.code === this._dialCode)?.iso || 'GL';
    this._dialCodeEl.textContent = this._dialCode;
    this._dialIsoEl.textContent = this._dialIso;
  }

  _getSpeedMultiplier() {
    const attr = this.getAttribute('speed');
    if (attr) {
      if (attr === 'slow') return 0.4;
      if (attr === 'normal') return 0.8;
      if (attr === 'fast') return 1.2;
      const parsed = parseFloat(attr);
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }
    const cssVal = parseFloat(
      getComputedStyle(this).getPropertyValue('--sil-motion-speed') ||
      getComputedStyle(document.documentElement).getPropertyValue('--sil-motion-speed')
    );
    return !Number.isNaN(cssVal) && cssVal > 0 ? cssVal : 0.8;
  }

  _formatDateDisplay(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return '';
    const [y, m, d] = isoStr.split('-').map(Number);
    return `${MONTH_SHORT[m - 1]} ${String(d).padStart(2, '0')}, ${y}`;
  }

  _formatTimeDisplay(timeStr) {
    if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return '';
    const [h24, m] = timeStr.split(':').map(Number);
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
  }

  _mountControl() {
    const type = this.getAttribute('type') || 'text';
    const isTextarea = type === 'textarea';
    const isCustomPicker = type === 'date' || type === 'time';
    const prevVal = this.value;
    this._pendingValue = undefined;

    this._mount.innerHTML = '';
    const el = document.createElement(isTextarea ? 'textarea' : 'input');
    el.className = 'native-control';
    el.id = 'control';
    el.setAttribute('aria-describedby', 'helper');

    if (!isTextarea) {
      if (isCustomPicker) {
        el.type = 'text';
        el.readOnly = true;
      } else {
        el.type = type === 'password' && this._isPasswordVisible ? 'text' : type;
      }
    } else {
      el.rows = parseInt(this.getAttribute('rows') || '3', 10);
    }

    if (type === 'date') {
      this._rawDate = prevVal;
      el.value = this._formatDateDisplay(prevVal);
      if (prevVal && /^\d{4}-\d{2}-\d{2}$/.test(prevVal)) {
        const [y, m] = prevVal.split('-').map(Number);
        this._calViewYear = y;
        this._calViewMonth = m - 1;
      }
    } else if (type === 'time') {
      this._rawTime = prevVal;
      el.value = this._formatTimeDisplay(prevVal);
    } else {
      el.value = prevVal;
    }

    el.addEventListener('focus', () => this._handleFocus());
    el.addEventListener('blur', () => {
      if (!this._popoverMode) this._handleBlur();
    });
    el.addEventListener('input', (e) => this._handleInput(e));

    if (isCustomPicker) {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.hasAttribute('disabled') || this.hasAttribute('readonly')) return;
        this._togglePopover(type);
      });
    }

    this._mount.appendChild(el);
    this._control = el;
  }

  _bindShellEvents() {
    this._shell.addEventListener('pointerenter', () => {
      if (this.hasAttribute('disabled') || !this._engine) return;
      this._engine.setHover(this._glassEntry, true);
    });

    this._shell.addEventListener('pointermove', (e) => {
      if (this.hasAttribute('disabled') || !this._engine) return;
      const rect = this._shell.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      this._engine.setPointer(this._glassEntry, normX, normY);
    });

    this._shell.addEventListener('pointerleave', () => {
      if (!this._engine) return;
      this._engine.setHover(this._glassEntry, false);
      this._engine.setPointer(this._glassEntry, 0.5, 0.72);
    });

    this._dialTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.hasAttribute('disabled') || this.hasAttribute('readonly')) return;
      this._togglePopover('dial');
    });

    this._btnPicker.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.hasAttribute('disabled') || this.hasAttribute('readonly')) return;
      const type = this.getAttribute('type');
      if (type === 'date' || type === 'time') {
        this._togglePopover(type);
      }
    });

    this._btnClear.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.hasAttribute('disabled') || this.hasAttribute('readonly')) return;
      this.value = '';
      this._manualError = '';
      this._updateAuxiliaryUI();
      if (this._touched) this.validate({ silent: true });
      this._control.focus();
      this._emitEvent('input');
      this._emitEvent('change');
    });

    this._btnEye.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.hasAttribute('disabled')) return;
      this._isPasswordVisible = !this._isPasswordVisible;
      this._control.type = this._isPasswordVisible ? 'text' : 'password';
      this._btnEye.setAttribute('aria-pressed', String(this._isPasswordVisible));
      this._eyeOpen.style.display = this._isPasswordVisible ? 'none' : 'block';
      this._eyeClosed.style.display = this._isPasswordVisible ? 'block' : 'none';
      this._control.focus();
    });
  }

  // ==========================================================================
  // Floating Optical Glass Popovers: Dial Code, Calendar, and Time Picker
  // ==========================================================================

  _togglePopover(mode) {
    if (this._popoverMode === mode) {
      this.closePopover();
    } else {
      this._openPopover(mode);
    }
  }

  _openPopover(mode) {
    // Close any other open <sil-input> popovers on the page
    document.querySelectorAll('sil-input').forEach((el) => {
      if (el !== this && typeof el.closePopover === 'function') {
        el.closePopover();
      }
    });

    this._popoverMode = mode;
    this.classList.add('has-popover-open');
    this._shell.classList.add('is-focused');
    if (this._engine) {
      this._engine.setFocus(this._glassEntry, true, this._getSpeedMultiplier());
    }

    if (mode === 'dial') {
      this._dialTrigger.setAttribute('aria-expanded', 'true');
      this._renderDialPopover();
    } else if (mode === 'date') {
      this._renderCalendarPopover();
    } else if (mode === 'time') {
      this._renderTimePopover();
    }

    const speed = this._getSpeedMultiplier();
    this._popover.style.display = 'block';
    this._popover.style.transition = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'none'
      : 'opacity 150ms ease-out, transform 150ms cubic-bezier(0.16, 1, 0.3, 1)';
    this._popover.style.opacity = '1';
    this._popover.style.transform = 'translate3d(0, 0, 0) scale(1)';

    document.addEventListener('pointerdown', this._onDocPointerDown);
    document.addEventListener('keydown', this._onDocKeyDown);
  }

  closePopover() {
    if (!this._popoverMode) return;
    this._popoverMode = null;
    this._dialTrigger.setAttribute('aria-expanded', 'false');
    this._shell.classList.remove('is-focused');
    if (this._engine) {
      this._engine.setFocus(this._glassEntry, false, this._getSpeedMultiplier());
    }

    document.removeEventListener('pointerdown', this._onDocPointerDown);
    document.removeEventListener('keydown', this._onDocKeyDown);

    clearTimeout(this._popoverCloseTimer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this._popover.style.opacity = '0';
      this._popover.style.display = 'none';
      this.classList.remove('has-popover-open');
    } else {
      this._popover.style.transition = 'opacity 120ms ease-out, transform 120ms ease-out';
      this._popover.style.opacity = '0';
      this._popover.style.transform = 'translate3d(0, -4px, 0) scale(0.97)';
      this._popoverCloseTimer = setTimeout(() => {
        if (!this._popoverMode) {
          this._popover.style.display = 'none';
          this.classList.remove('has-popover-open');
        }
      }, 130);
    }
  }

  _onDocPointerDown(e) {
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(this)) {
      this.closePopover();
    }
  }

  _onDocKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      this.closePopover();
    }
  }

  _renderDialPopover(filterQuery = '') {
    this._popover.className = 'glass-popover raised-layer dial-popover';

    if (!this._popover.querySelector('.dial-search')) {
      this._popover.innerHTML = `
        <span class="contour-light" aria-hidden="true"></span>
        <input type="text" class="dial-search" placeholder="Search country or code..." aria-label="Search country dial code" />
        <div class="dial-list" role="listbox"></div>
      `;
      const searchInput = this._popover.querySelector('.dial-search');
      searchInput.addEventListener('input', (e) => {
        this._renderDialList(e.target.value);
      });
      setTimeout(() => searchInput.focus(), 30);
    }
    this._renderDialList(filterQuery);
  }

  _renderDialList(filterQuery = '') {
    const listEl = this._popover.querySelector('.dial-list');
    if (!listEl) return;
    const q = filterQuery.trim().toLowerCase();
    const filtered = DIAL_CODES.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.iso.toLowerCase().includes(q) ||
        item.code.includes(q)
    );

    listEl.innerHTML = '';
    filtered.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dial-option ${item.code === this._dialCode && item.iso === this._dialIso ? 'is-selected' : ''
        }`;
      btn.innerHTML = `
        <span class="dial-opt-left">
          <span class="dial-opt-iso"></span>
          <span class="dial-opt-name"></span>
        </span>
        <span class="dial-opt-code"></span>
      `;
      btn.querySelector('.dial-opt-iso').textContent = item.iso;
      btn.querySelector('.dial-opt-name').textContent = item.name;
      btn.querySelector('.dial-opt-code').textContent = item.code;

      btn.addEventListener('click', () => {
        this._dialCode = item.code;
        this._dialIso = item.iso;
        this._dialIsoEl.textContent = item.iso;
        this._dialCodeEl.textContent = item.code;
        this.closePopover();
        this._control.focus();
        this._emitEvent('change');
      });
      listEl.appendChild(btn);
    });
  }

  _renderCalendarPopover() {
    this._popover.className = 'glass-popover raised-layer calendar-popover';
    const year = this._calViewYear;
    const month = this._calViewMonth;

    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();

    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let daysHtml = '';
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      daysHtml += `<button type="button" class="cal-day is-outside" disabled>${daysInPrev - i}</button>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = iso === this._rawDate;
      const isToday = iso === todayIso;
      daysHtml += `<button type="button" class="cal-day ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}" data-iso="${iso}">${d}</button>`;
    }

    this._popover.innerHTML = `
      <span class="contour-light" aria-hidden="true"></span>
      <div class="cal-header">
        <button type="button" class="cal-nav-btn" data-cal-nav="-1" aria-label="Previous month">
          ${renderIconSvg('chevron-left', { size: '14' })}
        </button>
        <span class="cal-month-title">${MONTH_NAMES[month]} ${year}</span>
        <button type="button" class="cal-nav-btn" data-cal-nav="1" aria-label="Next month">
          ${renderIconSvg('chevron-right', { size: '14' })}
        </button>
      </div>
      <div class="cal-weekdays">
        ${DAY_HEADERS.map((d) => `<span class="cal-weekday">${d}</span>`).join('')}
      </div>
      <div class="cal-grid">${daysHtml}</div>
      <div class="popover-footer">
        <button type="button" class="pop-link-btn" data-cal-clear>Clear</button>
        <button type="button" class="pop-link-btn is-primary" data-cal-today>Today</button>
      </div>
    `;

    this._popover.querySelectorAll('[data-cal-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = parseInt(btn.getAttribute('data-cal-nav'), 10);
        this._calViewMonth += delta;
        if (this._calViewMonth < 0) {
          this._calViewMonth = 11;
          this._calViewYear -= 1;
        } else if (this._calViewMonth > 11) {
          this._calViewMonth = 0;
          this._calViewYear += 1;
        }
        this._renderCalendarPopover();
      });
    });

    this._popover.querySelectorAll('.cal-day[data-iso]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.value = btn.getAttribute('data-iso');
        this._emitEvent('input');
        this._emitEvent('change');
        this.closePopover();
      });
    });

    this._popover.querySelector('[data-cal-today]').addEventListener('click', () => {
      this._calViewYear = today.getFullYear();
      this._calViewMonth = today.getMonth();
      this.value = todayIso;
      this._emitEvent('input');
      this._emitEvent('change');
      this.closePopover();
    });

    this._popover.querySelector('[data-cal-clear]').addEventListener('click', () => {
      this.value = '';
      this._emitEvent('input');
      this._emitEvent('change');
      this.closePopover();
    });
  }

  _renderTimePopover() {
    this._popover.className = 'glass-popover raised-layer time-popover';
    let curH24 = 9;
    let curMin = 0;
    if (this._rawTime && /^\d{2}:\d{2}$/.test(this._rawTime)) {
      [curH24, curMin] = this._rawTime.split(':').map(Number);
    }
    let selPeriod = curH24 >= 12 ? 'PM' : 'AM';
    let selH12 = curH24 % 12 === 0 ? 12 : curH24 % 12;
    let selMin = curMin;

    const commitTime = () => {
      let h24 = selH12 % 12;
      if (selPeriod === 'PM') h24 += 12;
      const formatted = `${String(h24).padStart(2, '0')}:${String(selMin).padStart(2, '0')}`;
      this.value = formatted;
      this._emitEvent('input');
      this._emitEvent('change');
    };

    const hours = Array.from({ length: 12 }, (_, i) => i + 1);
    const mins = Array.from({ length: 12 }, (_, i) => i * 5);
    if (!mins.includes(selMin)) {
      mins.push(selMin);
      mins.sort((a, b) => a - b);
    }

    this._popover.innerHTML = `
      <span class="contour-light" aria-hidden="true"></span>
      <div class="time-columns">
        <div>
          <div class="time-col-head">Hour</div>
          <div class="time-scroll" data-col="hour">
            ${hours.map((h) => `<button type="button" class="time-pill ${h === selH12 ? 'is-selected' : ''}" data-hour="${h}">${String(h).padStart(2, '0')}</button>`).join('')}
          </div>
        </div>
        <div>
          <div class="time-col-head">Min</div>
          <div class="time-scroll" data-col="min">
            ${mins.map((m) => `<button type="button" class="time-pill ${m === selMin ? 'is-selected' : ''}" data-min="${m}">${String(m).padStart(2, '0')}</button>`).join('')}
          </div>
        </div>
        <div>
          <div class="time-col-head">Period</div>
          <div class="time-scroll" data-col="period">
            <button type="button" class="time-pill ${selPeriod === 'AM' ? 'is-selected' : ''}" data-period="AM">AM</button>
            <button type="button" class="time-pill ${selPeriod === 'PM' ? 'is-selected' : ''}" data-period="PM">PM</button>
          </div>
        </div>
      </div>
      <div class="popover-footer">
        <button type="button" class="pop-link-btn" data-time-now>Now</button>
        <button type="button" class="pop-link-btn is-primary" data-time-done>Done</button>
      </div>
    `;

    this._popover.querySelectorAll('[data-hour]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selH12 = parseInt(btn.getAttribute('data-hour'), 10);
        commitTime();
        this._renderTimePopover();
      });
    });

    this._popover.querySelectorAll('[data-min]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selMin = parseInt(btn.getAttribute('data-min'), 10);
        commitTime();
        this._renderTimePopover();
      });
    });

    this._popover.querySelectorAll('[data-period]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selPeriod = btn.getAttribute('data-period');
        commitTime();
        this._renderTimePopover();
      });
    });

    this._popover.querySelector('[data-time-now]').addEventListener('click', () => {
      const now = new Date();
      this.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      this._emitEvent('input');
      this._emitEvent('change');
      this.closePopover();
    });

    this._popover.querySelector('[data-time-done]').addEventListener('click', () => {
      commitTime();
      this.closePopover();
    });
  }

  // ==========================================================================
  // Attribute Sync, Live Restrictions & Dynamic Validation Engine
  // ==========================================================================

  _syncAllAttributes() {
    const type = this.getAttribute('type') || 'text';
    const label = this.getAttribute('label') || '';
    const helper = this.getAttribute('helper') || '';
    const hasDial = type === 'tel' && this.hasAttribute('dial-code');

    this._labelText.textContent = label;
    syncRequiredIndicator(this, this._reqIndicator);
    this._helperEl.textContent = helper;

    this._dialTrigger.classList.toggle('is-visible', hasDial);
    this._dialDivider.classList.toggle('is-visible', hasDial);
    if (hasDial) {
      this._dialIsoEl.textContent = this._dialIso;
      this._dialCodeEl.textContent = this._dialCode;
    }

    if (this._control) {
      this._control.placeholder =
        this.getAttribute('placeholder') ||
        (type === 'date' ? 'Select date' : type === 'time' ? 'Select time' : '');
      this._control.disabled = this._isDisabled();
      this._control.setAttribute('aria-required', String(this.hasAttribute('required')));
      if (type !== 'date' && type !== 'time') {
        this._control.readOnly = this.hasAttribute('readonly');
      }
      const maxLength = this.getAttribute('maxlength');
      if (maxLength === null) this._control.removeAttribute('maxlength');
      else this._control.setAttribute('maxlength', maxLength);
      if (type === 'number') {
        for (const name of ['min', 'max', 'step']) {
          const value = this.getAttribute(name);
          if (value === null) this._control.removeAttribute(name);
          else this._control.setAttribute(name, value);
        }
      }
      if (type === 'textarea' && this.hasAttribute('rows')) {
        this._control.rows = parseInt(this.getAttribute('rows'), 10);
      }
    }

    const disabled = this._isDisabled();
    for (const button of [this._dialTrigger, this._btnClear, this._btnEye, this._btnPicker]) {
      button.disabled = disabled;
    }
    if (disabled) this.closePopover();
    this._shell.classList.toggle('is-disabled', disabled);

    if (!hasDial && ICONS[type]) {
      this._leadingIcon.innerHTML = ICONS[type];
      this._leadingIcon.classList.add('is-visible');
    } else {
      this._leadingIcon.innerHTML = '';
      this._leadingIcon.classList.remove('is-visible');
    }

    const isDate = type === 'date';
    const isTime = type === 'time';
    this._btnPicker.classList.toggle('is-visible', isDate || isTime);
    this._pickerCalIcon.style.display = isDate ? 'block' : 'none';
    this._pickerClockIcon.style.display = isTime ? 'block' : 'none';

    const isPass = type === 'password';
    this._btnEye.classList.toggle('is-visible', isPass);
    const showStrength = isPass && this.hasAttribute('show-strength');
    this._strengthWrap.classList.toggle('is-visible', showStrength);

    this._updateAuxiliaryUI();
    this._syncFormState();
  }

  _handleFocus() {
    const speed = this._getSpeedMultiplier();
    this._shell.classList.add('is-focused');
    if (this._engine) this._engine.setFocus(this._glassEntry, true, speed);

    this._focusBeam.style.transition = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'none'
      : 'opacity 150ms ease-out, transform 180ms cubic-bezier(0.16, 1, 0.3, 1)';
    this._focusBeam.style.opacity = '0.85';
    this._focusBeam.style.transform = 'scaleX(1)';
  }

  _handleBlur() {
    const speed = this._getSpeedMultiplier();
    this._shell.classList.remove('is-focused');
    if (this._engine) this._engine.setFocus(this._glassEntry, false, speed);

    this._focusBeam.style.opacity = '0';
    this._focusBeam.style.transform = 'scaleX(0.2)';

    this._touched = true;
    this.validate({ silent: false });
    this._emitEvent('change');
  }

  _handleInput() {
    if (this._manualError) {
      this._manualError = '';
    }

    const type = this.getAttribute('type') || 'text';
    const restrictMode =
      this.getAttribute('restrict') ||
      (type === 'tel' && this.hasAttribute('dial-code') ? 'phone' : '');

    let restrictedBlocked = false;
    if (restrictMode && this._control) {
      try {
        const raw = this._control.value;
        const filterRegex = RESTRICT_FILTERS[restrictMode] || new RegExp(restrictMode, 'g');
        const sanitized = raw.replace(filterRegex, '');
        if (sanitized !== raw) {
          this._control.value = sanitized;
          restrictedBlocked = true;
        }
      } catch (err) {
        console.warn('[sil-input] Invalid restrict RegExp pattern:', restrictMode, err);
      }
    }

    this._updateAuxiliaryUI();

    if (restrictedBlocked) {
      const msg = this._resolveErrorMessage('restrict');
      this._renderError(msg, { animate: true });
      this._lastErrorKey = 'restrict';
    } else if (this._touched || this._lastErrorKey) {
      this.validate({ silent: true });
    }

    this._emitEvent('input');
  }

  _updateAuxiliaryUI() {
    const val = this.value;
    const maxLen = this.getAttribute('maxlength');
    if (this.hasAttribute('show-count')) {
      this._countEl.textContent = maxLen ? `${val.length} / ${maxLen}` : `${val.length}`;
    }

    const showClear =
      this.hasAttribute('clearable') &&
      val.length > 0 &&
      !this._isDisabled() &&
      !this.hasAttribute('readonly');
    this._btnClear.classList.toggle('is-visible', showClear);

    if ((this.getAttribute('type') || 'text') === 'password' && this.hasAttribute('show-strength')) {
      this._updatePasswordStrength(val);
    }
  }

  _evaluatePasswordRules(val) {
    const minLen = parseInt(this.getAttribute('minlength') || '8', 10);
    const rules = [
      { key: 'len', label: `${minLen}+ chars`, met: val.length >= minLen }
    ];
    if (this.hasAttribute('require-upper')) {
      rules.push({ key: 'upper', label: 'A-Z', met: /[A-Z]/.test(val) });
    }
    if (this.hasAttribute('require-lower')) {
      rules.push({ key: 'lower', label: 'a-z', met: /[a-z]/.test(val) });
    }
    if (this.hasAttribute('require-number')) {
      rules.push({ key: 'num', label: '0-9', met: /[0-9]/.test(val) });
    }
    if (this.hasAttribute('require-symbol')) {
      rules.push({ key: 'sym', label: 'Symbol', met: /[^A-Za-z0-9]/.test(val) });
    }
    return rules;
  }

  _updatePasswordStrength(val) {
    const rules = this._evaluatePasswordRules(val);
    const metCount = rules.filter((r) => r.met).length;
    const ratio = rules.length ? metCount / rules.length : 0;

    let level = 0;
    let label = 'Strength: Standby';
    let color = 'var(--g-border)';

    if (val.length > 0) {
      if (ratio < 0.4) {
        level = 1;
        label = 'Strength: Weak';
        color = 'var(--i-danger)';
      } else if (ratio < 0.75) {
        level = 2;
        label = 'Strength: Fair';
        color = 'var(--i-warning)';
      } else if (ratio < 1) {
        level = 3;
        label = 'Strength: Good';
        color = 'var(--i-primary)';
      } else {
        level = 4;
        label = 'Strength: Strong';
        color = 'var(--i-success)';
      }
    }

    this._strengthLabel.textContent = label;
    this._strengthSegs.forEach((seg, idx) => {
      seg.style.backgroundColor = idx < level ? color : 'var(--g-border)';
    });

    this._rulePills.innerHTML = '';
    rules.forEach((rule) => {
      const pill = document.createElement('span');
      pill.className = `rule-pill ${rule.met ? 'is-met' : ''}`;
      pill.textContent = rule.label;
      this._rulePills.appendChild(pill);
    });
  }

  _resolveErrorMessage(key, tokens = {}) {
    const attrKey = `error-${key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}`;
    let template =
      this._customMessages[key] ||
      this.getAttribute(attrKey) ||
      DEFAULT_ERROR_MESSAGES[key] ||
      'Invalid value.';

    Object.entries(tokens).forEach(([k, v]) => {
      template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
    return template;
  }

  _getValidationIssue() {
    if (this._isDisabled() || this.hasAttribute('readonly')) return null;
    if (this._manualError) {
      return { key: 'manual', flag: 'customError', message: this._manualError };
    }

    const val = this.value;
    const trimmed = val.trim();
    const type = this.getAttribute('type') || 'text';

    let errKey = null;
    const tokens = {};

    if (type === 'number' && this._control?.validity.badInput) {
      return { key: 'number', flag: 'badInput', message: this._resolveErrorMessage('number') };
    }
    if (this.hasAttribute('required') && trimmed.length === 0) {
      errKey = 'required';
    }

    if (!errKey && trimmed.length > 0) {
      if (type === 'email') {
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRe.test(trimmed)) {
          errKey = 'email';
        } else {
          const domain = trimmed.split('@')[1].toLowerCase();
          const blockedAttr = this.getAttribute('blocked-domains');
          const allowedAttr = this.getAttribute('allowed-domains');

          if (blockedAttr) {
            const blocked = blockedAttr.split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
            if (blocked.includes(domain)) {
              errKey = 'blockedDomain';
            }
          }
          if (!errKey && allowedAttr) {
            const allowed = allowedAttr.split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
            if (allowed.length && !allowed.includes(domain)) {
              errKey = 'domain';
            }
          }
        }
      } else if (type === 'password') {
        const rules = this._evaluatePasswordRules(val);
        if (!rules.every((r) => r.met)) {
          errKey = 'password';
        }
      } else if (type === 'url') {
        try {
          const parsed = new URL(trimmed);
          if (!['http:', 'https:'].includes(parsed.protocol)) {
            errKey = 'url';
          }
        } catch {
          errKey = 'url';
        }
      } else if (type === 'number') {
        const num = Number(trimmed);
        if (Number.isNaN(num)) {
          errKey = 'number';
        } else {
          if (this.hasAttribute('min') && num < Number(this.getAttribute('min'))) {
            errKey = 'min';
            tokens.min = this.getAttribute('min');
          } else if (this.hasAttribute('max') && num > Number(this.getAttribute('max'))) {
            errKey = 'max';
            tokens.max = this.getAttribute('max');
          }
        }
      }

      if (!errKey && this.hasAttribute('minlength')) {
        const minLen = parseInt(this.getAttribute('minlength'), 10);
        if (val.length < minLen) {
          errKey = 'minlength';
          tokens.minlength = minLen;
        }
      }
      if (!errKey && this.hasAttribute('maxlength')) {
        const maxLen = parseInt(this.getAttribute('maxlength'), 10);
        if (val.length > maxLen) {
          errKey = 'maxlength';
          tokens.maxlength = maxLen;
        }
      }
      if (!errKey && this.hasAttribute('pattern')) {
        try {
          const pat = new RegExp(this.getAttribute('pattern'));
          if (!pat.test(val)) {
            errKey = 'pattern';
          }
        } catch (err) {
          console.warn('[sil-input] Invalid pattern attribute:', err);
        }
      }
    }

    if (errKey) {
      const flags = {
        required: 'valueMissing', email: 'typeMismatch', url: 'typeMismatch',
        min: 'rangeUnderflow', max: 'rangeOverflow', pattern: 'patternMismatch',
        minlength: 'tooShort', maxlength: 'tooLong'
      };
      return { key: errKey, flag: flags[errKey] || 'customError', message: this._resolveErrorMessage(errKey, tokens) };
    }
    if (type === 'number' && this._control?.validity.stepMismatch) {
      return { key: 'step', flag: 'stepMismatch', message: this._control.validationMessage };
    }
    return null;
  }

  validate({ silent = false } = {}) {
    this._touched = true;
    const issue = this._getValidationIssue();
    this._syncFormState(issue);
    if (issue) {
      const shouldAnimate = !silent || this._lastErrorMessage !== issue.message;
      this._lastErrorKey = issue.key;
      this._lastErrorMessage = issue.message;
      this._renderError(issue.message, { animate: shouldAnimate });
      return false;
    }

    this._lastErrorKey = null;
    this._lastErrorMessage = '';
    this._shell.classList.remove('is-error');
    if (this._engine) this._engine.setError(this._glassEntry, false);
    this._errorEl.textContent = '';
    this._errorEl.classList.remove('is-visible');
    this._helperEl.classList.remove('is-hidden');
    if (this._control) {
      this._control.removeAttribute('aria-invalid');
      this._control.setAttribute('aria-describedby', 'helper');
    }

    const type = this.getAttribute('type') || 'text';
    const hasConstraints =
      this.hasAttribute('required') ||
      type === 'email' ||
      type === 'password' ||
      type === 'url';
    this._updateStatusIcon(this.value.trim().length > 0 && hasConstraints ? 'valid' : 'idle');
    return true;
  }

  _renderError(message, { animate = true } = {}) {
    const speed = this._getSpeedMultiplier();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._shell.classList.add('is-error');
    if (this._engine) this._engine.setError(this._glassEntry, true);
    this._updateStatusIcon('error');

    this._errorEl.textContent = message;
    this._errorEl.classList.add('is-visible');
    this._helperEl.classList.add('is-hidden');
    if (this._control) {
      this._control.setAttribute('aria-invalid', 'true');
      this._control.setAttribute('aria-describedby', 'error');
    }

    if (animate && !reduced) {
      this._errorEl.style.transition = 'opacity 150ms ease-out, transform 150ms ease-out';
      this._errorEl.style.opacity = '1';
      this._errorEl.style.transform = 'translate3d(0, 0, 0)';
    }
  }

  _updateStatusIcon(state) {
    this._statusIcon.classList.remove('is-valid', 'is-error');
    this._shell.classList.toggle('is-valid', state === 'valid');
    if (state === 'valid') {
      this._statusIcon.innerHTML = ICONS.valid;
      this._statusIcon.classList.add('is-valid');
    } else if (state === 'error') {
      this._statusIcon.innerHTML = ICONS.error;
      this._statusIcon.classList.add('is-error');
    } else {
      this._statusIcon.innerHTML = '';
    }
  }

  _emitEvent(eventName) {
    this._syncFormState();
    const type = this.getAttribute('type') || 'text';
    const detail = {
      name: this.getAttribute('name') || '',
      value: this.value
    };
    if (type === 'tel' && this.hasAttribute('dial-code')) {
      detail.dialCode = this._dialCode;
      detail.fullNumber = `${this._dialCode} ${this.value}`.trim();
    }
    this.dispatchEvent(
      new CustomEvent(eventName, {
        bubbles: true,
        composed: true,
        detail
      })
    );
    const uiEventName = eventName === 'input' ? 'sil-input' : eventName === 'change' ? 'sil-input-change' : '';
    if (uiEventName) {
      this.dispatchEvent(
        new CustomEvent(uiEventName, {
          bubbles: true,
          composed: true,
          detail
        })
      );
    }
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
export function defineInput() {
  if (typeof customElements !== 'undefined' && !customElements.get('sil-input')) {
    customElements.define('sil-input', SilInput);
  }
}

defineAttributeProperties(SilInput, {
  "type": {
    "attribute": "type",
    "type": "string"
  },
  "name": {
    "attribute": "name",
    "type": "string"
  },
  "label": {
    "attribute": "label",
    "type": "string"
  },
  "placeholder": {
    "attribute": "placeholder",
    "type": "string"
  },
  "helper": {
    "attribute": "helper",
    "type": "string"
  },
  "size": {
    "attribute": "size",
    "type": "string"
  },
  "speed": {
    "attribute": "speed",
    "type": "string"
  },
  "required": {
    "attribute": "required",
    "type": "boolean"
  },
  "requiredIndicator": {
    "attribute": "required-indicator",
    "type": "string"
  },
  "disabled": {
    "attribute": "disabled",
    "type": "boolean"
  },
  "readonly": {
    "attribute": "readonly",
    "type": "boolean"
  },
  "clearable": {
    "attribute": "clearable",
    "type": "boolean"
  },
  "rows": { "attribute": "rows", "type": "number"
  },
  "minlength": { "attribute": "minlength", "type": "number"
  },
  "maxlength": { "attribute": "maxlength", "type": "number"
  },
  "min": {
    "attribute": "min",
    "type": "string"
  },
  "max": {
    "attribute": "max",
    "type": "string"
  },
  "step": {
    "attribute": "step",
    "type": "string"
  },
  "pattern": {
    "attribute": "pattern",
    "type": "string"
  },
  "restrict": {
    "attribute": "restrict",
    "type": "string"
  },
  "allowedDomains": {
    "attribute": "allowed-domains",
    "type": "string"
  },
  "blockedDomains": {
    "attribute": "blocked-domains",
    "type": "string"
  },
  "requireUpper": {
    "attribute": "require-upper",
    "type": "boolean"
  },
  "requireLower": {
    "attribute": "require-lower",
    "type": "boolean"
  },
  "requireNumber": {
    "attribute": "require-number",
    "type": "boolean"
  },
  "requireSymbol": {
    "attribute": "require-symbol",
    "type": "boolean"
  },
  "showStrength": {
    "attribute": "show-strength",
    "type": "boolean"
  },
  "showCount": {
    "attribute": "show-count",
    "type": "boolean"
  },
  "error": {
    "attribute": "error",
    "type": "string"
  },
  "errorRequired": {
    "attribute": "error-required",
    "type": "string"
  },
  "errorEmail": {
    "attribute": "error-email",
    "type": "string"
  },
  "errorDomain": {
    "attribute": "error-domain",
    "type": "string"
  },
  "errorBlockedDomain": {
    "attribute": "error-blocked-domain",
    "type": "string"
  },
  "errorPassword": {
    "attribute": "error-password",
    "type": "string"
  },
  "errorUrl": {
    "attribute": "error-url",
    "type": "string"
  },
  "errorTel": {
    "attribute": "error-tel",
    "type": "string"
  },
  "errorNumber": {
    "attribute": "error-number",
    "type": "string"
  },
  "errorMin": {
    "attribute": "error-min",
    "type": "string"
  },
  "errorMax": {
    "attribute": "error-max",
    "type": "string"
  },
  "errorMinlength": {
    "attribute": "error-minlength",
    "type": "string"
  },
  "errorMaxlength": {
    "attribute": "error-maxlength",
    "type": "string"
  },
  "errorPattern": {
    "attribute": "error-pattern",
    "type": "string"
  },
  "errorRestrict": {
    "attribute": "error-restrict",
    "type": "string"
  }
});
