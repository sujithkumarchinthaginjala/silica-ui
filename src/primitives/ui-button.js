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
import { irisLight, irisDark } from '../tokens/iris-palette.js';
import {
  HTMLElementBase,
  SPATIAL_GLASS_TOKENS,
  SPATIAL_GLSL_SDF,
  prefersReducedMotion,
  getSpatialGlassEngine,
  ensureThemeTokens,
  upgradeProperty,
  vec2,
  vec4
} from '../utils/spatial-glass.js';

// ============================================================================
// 1. Component-Level Optical Glass & Water-Pond Ripple Effects
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uIsAccent;
  uniform float uHover;
  uniform vec2 uPointer;
  uniform vec4 uR0;
  uniform vec4 uR1;
  uniform vec4 uR2;

  ${SPATIAL_GLSL_SDF}

  // Analytical 3D water-pond ripple heightfield gradient
  // Returns vec3(dh_dx, dh_dy, impactFlash)
  vec3 evalPondWave(vec2 fragPx, vec4 rData, float maxDist) {
    float isActive = rData.w;
    if (isActive < 0.001) return vec3(0.0);

    float p = rData.z; // 0.0 -> 1.0 over 1.45s
    vec2 originPx = rData.xy * uResolution;
    vec2 toFrag = fragPx - originPx;
    float dist = length(toFrag);
    vec2 dir = dist > 0.001 ? toFrag / dist : vec2(0.0);

    // Smoothly expanding leading wave front
    float waveFront = p * maxDist * 1.15;
    float delta = waveFront - dist;

    // Crisp leading edge + damped concentric water rings behind it
    float behindMask = smoothstep(-9.0, 4.5, delta);
    float trailEnv = exp(-max(delta, 0.0) * 0.026);

    float freq = 0.23;
    float phase = delta * freq;
    float dWave = cos(phase);

    float fadeIn = smoothstep(0.0, 0.045, p);
    float fadeOut = pow(1.0 - p, 1.35);
    float radialAtten = 1.0 / (1.0 + dist * 0.0038);

    float amp = behindMask * trailEnv * fadeIn * fadeOut * radialAtten * isActive;
    float slope = dWave * amp * 1.35;

    // Subtle liquid droplet impact flash at click origin
    float impact = exp(-dist * 0.16) * exp(-p * 8.5) * isActive;

    return vec3(dir * slope, impact);
  }

  void main() {
    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;

    float d = sdRoundedBox(centered, halfSize, uRadius);
    float alphaMask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (alphaMask <= 0.001) discard;

    // -------------------------------------------------------------------------
    // Always-On Multi-Layered Optical Glass Coat & Beveled Rim
    // -------------------------------------------------------------------------
    float edgeRim = smoothstep(-2.4, -0.3, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.28, 1.0, vUv.y);
    float bottomMask = smoothstep(0.42, 0.0, vUv.y);

    // Curved studio gloss reflection across the upper half of the glass
    float curveY = 0.54 + 0.07 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.72, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFadeTop) * uHover;

    // Subtle internal specular sheen shifting gently with pointer on hover
    float sheenDist = length((vUv - vec2(uPointer.x, 0.85)) * vec2(1.0, 2.2));
    float internalSheen = exp(-sheenDist * 2.4) * (uHover);

    // -------------------------------------------------------------------------
    // 3D Analytical Water-Pond Ripple Lighting (up to 3 overlapping waves)
    // -------------------------------------------------------------------------
    float maxDist = length(uResolution);
    vec3 w0 = evalPondWave(px, uR0, maxDist);
    vec3 w1 = evalPondWave(px, uR1, maxDist);
    vec3 w2 = evalPondWave(px, uR2, maxDist);

    vec2 totalGrad = w0.xy + w1.xy + w2.xy;
    float totalImpact = clamp(w0.z + w1.z + w2.z, 0.0, 1.0);
    float waveEnergy = clamp(length(totalGrad), 0.0, 1.5);

    // Perturbed liquid surface normal
    vec3 normal = normalize(vec3(-totalGrad.x * 0.95, -totalGrad.y * 0.95, 1.0));
    vec3 lightDir = normalize(vec3(-0.32, 0.68, 0.66));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    // Specular highlight on wave crests facing studio light
    float baseSpec = pow(max(dot(vec3(0.0, 0.0, 1.0), halfVec), 0.0), 28.0);
    float waveSpec = max(pow(max(dot(normal, halfVec), 0.0), 28.0) - baseSpec, 0.0);

    // Directional slope shading (bright lit crest vs shaded trough)
    float litSlope = dot(normal.xy, lightDir.xy);
    float crestLight = max(litSlope, 0.0) * 0.85 + waveSpec * 1.45 + totalImpact * 0.65;
    float troughShade = max(-litSlope, 0.0) * 0.95;

    float glassAlpha =
      edgeRim * (0.28 * topMask + 0.07 * bottomMask) +
      innerBevel * (0.07 * topMask + 0.04 * bottomMask) +
      glossCoat * 0.085 +
      internalSheen * 0.07;

    if (uIsDark <= 0.5) {
      float lumaMask = edgeRim * (0.42 * topMask + 0.14 * bottomMask) +
        innerBevel * (0.14 * topMask + 0.05 * bottomMask) +
        glossCoat * 0.16 +
        internalSheen * 0.12;
      vec3 specCol = mix(vec3(1.0), vec3(0.94, 0.97, 1.0), 0.35);
      vec3 coolCol = mix(vec3(0.54, 0.62, 0.78), ${irisLight.glsl}, uIsAccent * 0.55);
      vec3 crystalCol = mix(specCol, coolCol, bottomMask * 0.45);
      vec3 lightCrest = mix(vec3(1.0), ${irisLight.glsl}, 0.28 + uIsAccent * 0.35);
      vec3 lightTrough = vec3(0.38, 0.46, 0.62);

      float lcAmt = clamp(crestLight * 0.52, 0.0, 0.78);
      float ltAmt = clamp(troughShade * 0.24, 0.0, 0.36);
      float tw = lumaMask + lcAmt + ltAmt + 0.0001;
      vec3 finalLightCol = (crystalCol * lumaMask + lightCrest * lcAmt + lightTrough * ltAmt) / tw;
      float finalLightAlpha = clamp(lumaMask + lcAmt + ltAmt, 0.0, 0.86);
      gl_FragColor = vec4(finalLightCol, finalLightAlpha * alphaMask);
      return;
    }

    // Dark Theme: studio gloss + luminous liquid crests + water-pond ripples
    vec3 glassCol = mix(vec3(0.96, 0.98, 1.0), ${irisDark.glsl}, uIsAccent * 0.35);
    vec3 rippleCrestCol = mix(
      vec3(0.92, 0.97, 1.0),
      ${irisDark.glsl},
      clamp(uIsAccent * 0.55 + waveEnergy * 0.25, 0.0, 1.0)
    );
    vec3 rippleTroughCol = vec3(0.01, 0.03, 0.08);

    float cAmt = clamp(crestLight * 0.62, 0.0, 0.88);
    float tAmt = clamp(troughShade * 0.42, 0.0, 0.55);

    float totalW = glassAlpha + cAmt + tAmt + 0.0001;
    vec3 col = (glassCol * glassAlpha + rippleCrestCol * cAmt + rippleTroughCol * tAmt) / totalW;
    float outAlpha = clamp(glassAlpha + cAmt + tAmt, 0.0, 0.92);

    gl_FragColor = vec4(col, outAlpha * alphaMask);
  }
`;

const buttonGlass = {
  _core() {
    return getSpatialGlassEngine('surface');
  },

  scheduleSync() {
    this._core()?.scheduleSync();
  },

  register(element, isAccent = false) {
    const core = this._core();
    if (!core || !element) return null;

    const ripples = [
      { center: vec2(0.5, 0.5), progress: 1.0, active: 0.0 },
      { center: vec2(0.5, 0.5), progress: 1.0, active: 0.0 },
      { center: vec2(0.5, 0.5), progress: 1.0, active: 0.0 }
    ];

    const entry = core.register(element, {
      fragmentShader: FRAGMENT_SHADER,
      defaultRadius: 11,
      minSize: 2,
      uniforms: () => ({
        uResolution: { value: vec2(160, 44) },
        uIsAccent: { value: isAccent ? 1.0 : 0.0 },
        uHover: { value: 0.0 },
        uPointer: { value: vec2(0.5, 0.72) },
        uR0: { value: vec4(0.5, 0.5, 1.0, 0.0) },
        uR1: { value: vec4(0.5, 0.5, 1.0, 0.0) },
        uR2: { value: vec4(0.5, 0.5, 1.0, 0.0) }
      }),
      onBeforeRender(targetEntry) {
        const u = targetEntry.material.uniforms;
        for (let i = 0; i < 3; i++) {
          const r = targetEntry.ripples[i];
          u[`uR${i}`].value.set(r.center.x, r.center.y, r.progress, r.active);
        }
      }
    });

    if (entry) {
      entry.ripples = ripples;
      entry.nextSlot = 0;
    }
    return entry;
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [...(entry.ripples || []), u.uHover, u.uPointer.value]);
  },

  triggerRipple(entry, normX, normY) {
    if (!entry || prefersReducedMotion()) return;

    const slot = entry.nextSlot;
    entry.nextSlot = (entry.nextSlot + 1) % 3;

    const r = entry.ripples[slot];
    r.center.set(normX, normY);
    r.progress = 0.0;
    r.active = 0.0;
  },

  setHover(entry, isHovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: isHovered ? 1.0 : 0.0,
      duration: 0.35,
      ease: 'power2.out'
    });
  },

  setPointer(entry, normX, normY) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: normX,
      y: normY,
      duration: 0.32,
      ease: 'power2.out'
    });
  }
};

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
    this._entry = null;
    this._engine = null;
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
    this._engine = buttonGlass;
    const v = this.getAttribute('variant');
    const isAccent = v === 'primary' || v === 'accent';
    this._entry = buttonGlass.register(this._btn, isAccent);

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
    if (this._entry) {
      buttonGlass.unregister(this._entry);
      this._entry = null;
    }
  }

  attributeChangedCallback() {
    if (!this._btn) return;
    this._syncState();
    if (this._entry) {
      const v = this.getAttribute('variant');
      this._entry.material.uniforms.uIsAccent.value =
        v === 'primary' || v === 'accent' ? 1.0 : 0.0;
      this._entry.engine.schedule();
    }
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
    const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    btn.addEventListener('pointerenter', () => {
      if (btn.disabled || !this._engine) return;
      this._engine.setHover(this._entry, true);
    });

    btn.addEventListener('pointermove', (e) => {
      if (btn.disabled || !this._engine) return;
      const rect = btn.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;
      this._engine.setPointer(this._entry, normX, normY);
    });

    btn.addEventListener('pointerleave', () => {
      if (this._engine) {
        this._engine.setHover(this._entry, false);
        this._engine.setPointer(this._entry, 0.5, 0.72);
      }
    });

    btn.addEventListener('pointerdown', (e) => {
      if (btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width;
      const normY = 1.0 - (e.clientY - rect.top) / rect.height;

      if (this._engine) {
        this._engine.triggerRipple(this._entry, normX, normY);
      }
    });

    btn.addEventListener('pointerup', () => {});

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
        if (this._engine) {
          this._engine.triggerRipple(this._entry, 0.5, 0.5);
        }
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
