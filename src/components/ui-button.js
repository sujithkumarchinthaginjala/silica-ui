/**
 * ============================================================================
 * <ui-button> — Clean Refractive Optical Glass Web Component
 * ============================================================================
 * Dependencies: three, gsap (install via `npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Usage (HTML / React / Vue / Angular):
 *   import './ui-button.js';
 *
 *   <ui-button size="sm">Compact Action</ui-button>
 *   <ui-button size="md">Deploy Snapshot</ui-button>
 *   <ui-button size="lg" variant="accent">Confirm Release</ui-button>
 *   <ui-button loading>Processing</ui-button>
 *   <ui-button disabled>Unavailable</ui-button>
 *
 * Theme Sync:
 *   Automatically tracks `<html data-theme="dark">` or `<html data-theme="light">`.
 *   Defaults to Light Mode if `data-theme` is not set.
 * ============================================================================
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { controlSizes } from './control-sizes.js';
import { irisLight, irisDark } from './iris-palette.js';
import {
  HTMLElementBase,
  SPATIAL_GLSL_SDF,
  prefersReducedMotion,
  getSpatialGlassEngine
} from './spatial-glass.js';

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

    vec3 col = vec3(0.0);
    float outAlpha = 0.0;

    if (uIsDark > 0.5) {
      // Dark Mode: studio gloss + luminous liquid crests + subtle chromatic edge
      float glassAlpha =
        edgeRim * (0.28 * topMask + 0.07 * bottomMask) +
        innerBevel * (0.07 * topMask + 0.04 * bottomMask) +
        glossCoat * 0.085 +
        internalSheen * 0.07;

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
      col = (glassCol * glassAlpha + rippleCrestCol * cAmt + rippleTroughCol * tAmt) / totalW;
      outAlpha = clamp(glassAlpha + cAmt + tAmt, 0.0, 0.92);
    } else {
      // Light Mode: high-clarity specular gloss + sculpted cool-slate troughs & crisp white crests
      float glassAlpha =
        edgeRim * (0.58 * topMask + 0.16 * bottomMask) +
        innerBevel * (0.14 * topMask + 0.05 * bottomMask) +
        glossCoat * 0.24 +
        internalSheen * 0.14;

      vec3 glassCol = vec3(1.0, 1.0, 1.0);
      vec3 rippleCrestCol = vec3(1.0, 1.0, 1.0);
      vec3 rippleTroughCol = mix(vec3(0.16, 0.24, 0.38), ${irisLight.glsl}, uIsAccent);

      float cAmt = clamp(crestLight * 0.72, 0.0, 0.9);
      float tAmt = clamp(troughShade * 0.34, 0.0, 0.48);

      float totalW = glassAlpha + cAmt + tAmt + 0.0001;
      col = (glassCol * glassAlpha + rippleCrestCol * cAmt + rippleTroughCol * tAmt) / totalW;
      outAlpha = clamp(glassAlpha + cAmt + tAmt, 0.0, 0.92);
    }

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
      { center: new THREE.Vector2(0.5, 0.5), progress: 1.0, active: 0.0 },
      { center: new THREE.Vector2(0.5, 0.5), progress: 1.0, active: 0.0 },
      { center: new THREE.Vector2(0.5, 0.5), progress: 1.0, active: 0.0 }
    ];

    const entry = core.register(element, {
      fragmentShader: FRAGMENT_SHADER,
      defaultRadius: 11,
      minSize: 2,
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(160, 44) },
        uIsAccent: { value: isAccent ? 1.0 : 0.0 },
        uHover: { value: 0.0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.72) },
        uR0: { value: new THREE.Vector4(0.5, 0.5, 1.0, 0.0) },
        uR1: { value: new THREE.Vector4(0.5, 0.5, 1.0, 0.0) },
        uR2: { value: new THREE.Vector4(0.5, 0.5, 1.0, 0.0) }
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
    gsap.killTweensOf(r);

    r.center.set(normX, normY);
    r.progress = 0.0;
    r.active = 1.0;

    // Calm, unhurried 1.45s liquid deceleration
    entry.engine.animate(entry, r, {
      progress: 1.0,
      duration: 1.45,
      ease: 'power2.out',
      onComplete: () => {
        r.active = 0.0;
        entry.engine.scheduleSync();
      }
    });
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
 * Returns the shared SpatialGlassEngine instance used by <ui-button>.
 */
export function getGlassEngine() {
  return getSpatialGlassEngine('surface');
}

// ============================================================================
// 2. <ui-button> Custom Element
// ============================================================================

const BUTTON_TEMPLATE_HTML = `
  <style>
    ${controlSizes}
    :host {
      display: inline-block;
      --btn-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);

      /* Light Mode Optical Glass Tokens (Default) */
      --g-text: #0f172a;
      --g-bg: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.68) 0%,
        rgba(241, 245, 249, 0.42) 48%,
        rgba(226, 232, 240, 0.54) 100%
      );
      --g-border: rgba(15, 23, 42, 0.13);
      --g-shadow:
        inset 0 1.5px 1px rgba(255, 255, 255, 0.96),
        inset 0 -2px 5px rgba(15, 23, 42, 0.06),
        0 1px 2px rgba(15, 23, 42, 0.06),
        0 8px 18px -6px rgba(15, 23, 42, 0.12);
      --g-shadow-hover:
        inset 0 1.5px 1.5px rgba(255, 255, 255, 1),
        inset 0 -2px 6px rgba(15, 23, 42, 0.08),
        0 2px 5px rgba(15, 23, 42, 0.08),
        0 12px 24px -8px rgba(15, 23, 42, 0.16);

      /* Accent Variant (Light) */
      --g-accent-text: var(--ui-primary, ${irisLight.hex});
      --g-accent-bg: linear-gradient(
        180deg,
        rgba(239, 246, 255, 0.78) 0%,
        rgba(219, 234, 254, 0.48) 50%,
        rgba(191, 219, 254, 0.58) 100%
      );
      --g-accent-border: var(--ui-primary-ring, rgba(${irisLight.rgb}, 0.28));
    }

    /* Dark Mode Optical Glass Tokens */
    :host-context(html[data-theme="dark"]) {
      --g-text: #f4f4f6;
      --g-bg: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.10) 0%,
        rgba(255, 255, 255, 0.04) 52%,
        rgba(255, 255, 255, 0.06) 100%
      );
      --g-border: rgba(255, 255, 255, 0.13);
      --g-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        inset 0 -1px 0 rgba(0, 0, 0, 0.35),
        0 2px 6px rgba(0, 0, 0, 0.35),
        0 8px 20px -8px rgba(0, 0, 0, 0.55);
      --g-shadow-hover:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        inset 0 -1px 0 rgba(0, 0, 0, 0.4),
        0 4px 10px rgba(0, 0, 0, 0.4),
        0 12px 26px -8px rgba(0, 0, 0, 0.65);

      /* Accent Variant (Dark) */
      --g-accent-text: var(--ui-primary, ${irisDark.hex});
      --g-accent-bg: linear-gradient(
        180deg,
        rgba(56, 189, 248, 0.18) 0%,
        rgba(56, 189, 248, 0.08) 100%
      );
      --g-accent-border: var(--ui-primary-ring, rgba(${irisDark.rgb}, 0.32));
    }

    button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-family: var(--btn-font);
      font-weight: 400;
      letter-spacing: 0.012em;
      line-height: 1;
      color: var(--g-text);
      background: transparent;
      border: 1px solid var(--g-border);
      border-radius: var(--_ui-radius);
      padding: 0.72rem 1.35rem;
      font-size: var(--_ui-font-size);
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      backdrop-filter: blur(14px) saturate(165%);
      -webkit-backdrop-filter: blur(14px) saturate(165%);
      box-shadow: var(--g-shadow);
      transition:
        background 0.25s ease,
        border-color 0.25s ease,
        box-shadow 0.25s ease,
        opacity 0.2s ease;
      will-change: transform;
    
      box-sizing: border-box;
      min-height: var(--_ui-height);
}

    button:hover:not(:disabled) {
      box-shadow: var(--g-shadow-hover);
    }

    button:focus-visible {
      outline: 2px solid var(--ui-accent, var(--g-accent-text));
      outline-offset: 3px;
    }

    /* Sizes */
    :host([size="sm"]) button {
      padding: 0.52rem 0.95rem;
      font-size: var(--_ui-font-size);
      border-radius: var(--_ui-radius);
    }

    :host([size="lg"]) button {
      padding: 0.92rem 1.75rem;
      font-size: var(--_ui-font-size);
      border-radius: var(--_ui-radius);
    }

    /* Accent Variant */
    :host([variant="accent"]) button {
      color: var(--g-accent-text);
      border-color: var(--g-accent-border);
    }

    /* Disabled & Loading */
    button:disabled {
      cursor: not-allowed;
      opacity: 0.52;
    }

    :host([loading]) button {
      cursor: wait;
      opacity: 0.85;
    }

    .spinner {
      display: none;
      box-sizing: border-box;
      flex-shrink: 0;
      width: 1em;
      height: 1em;
      border: 1.5px solid currentColor;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.85s linear infinite;
    }

    :host([loading]) .spinner {
      display: inline-block;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner {
        animation-duration: 1.8s;
      }
    }
  </style>

  <button type="button" part="button">
    <span class="spinner" aria-hidden="true"></span>
    <span class="label"><slot></slot></span>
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

export class UiButton extends HTMLElementBase {
  static get observedAttributes() {
    return ['size', 'variant', 'loading', 'disabled', 'type'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(getButtonTemplate().content.cloneNode(true));
    this._btn = this.shadowRoot.querySelector('button');
    this._entry = null;
    this._engine = null;
    this._bound = false;
  }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(value) { this.setAttribute('size', String(value ?? 'md')); }
  get variant() { return this.getAttribute('variant') || 'default'; }
  set variant(value) { this.setAttribute('variant', String(value ?? 'default')); }
  get type() { return this.getAttribute('type') || 'button'; }
  set type(value) { this.setAttribute('type', String(value ?? 'button')); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', Boolean(value)); }
  get loading() { return this.hasAttribute('loading'); }
  set loading(value) { this.toggleAttribute('loading', Boolean(value)); }

  connectedCallback() {
    for (const prop of ['size', 'variant', 'type', 'disabled', 'loading']) {
      if (Object.hasOwn(this, prop)) { const value = this[prop]; delete this[prop]; this[prop] = value; }
    }
    this._engine = buttonGlass;
    const isAccent = this.getAttribute('variant') === 'accent';
    this._entry = buttonGlass.register(this._btn, isAccent);

    if (!this._bound) {
      this._bindEvents();
      this._bound = true;
    }
    this._syncState();
  }

  disconnectedCallback() {
    gsap.killTweensOf(this._btn);
    if (this._entry) {
      buttonGlass.unregister(this._entry);
      this._entry = null;
    }
  }

  attributeChangedCallback() {
    if (!this._btn) return;
    this._syncState();
    if (this._entry) {
      this._entry.material.uniforms.uIsAccent.value =
        this.getAttribute('variant') === 'accent' ? 1.0 : 0.0;
      this._entry.engine.schedule();
    }
  }

  _syncState() {
    const isDisabled = this.hasAttribute('disabled') || this.hasAttribute('loading');
    this._btn.disabled = isDisabled;
    this._btn.setAttribute('aria-busy', this.hasAttribute('loading') ? 'true' : 'false');
    const typeAttr = this.getAttribute('type');
    this._btn.type = typeAttr || 'button';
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
      if (!reducedMotion()) {
        gsap.to(btn, {
          scale: 1,
          duration: 0.45,
          ease: 'elastic.out(1, 0.55)',
          onUpdate: () => buttonGlass.scheduleSync()
        });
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

      if (!reducedMotion()) {
        gsap.to(btn, {
          scale: 0.98,
          duration: 0.12,
          ease: 'power2.out',
          onUpdate: () => buttonGlass.scheduleSync()
        });
      }
    });

    btn.addEventListener('pointerup', () => {
      if (btn.disabled || reducedMotion()) return;
      gsap.to(btn, {
        scale: 1,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)',
        onUpdate: () => buttonGlass.scheduleSync()
      });
    });

    btn.addEventListener('keydown', (e) => {
      if (btn.disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (this._engine) {
          this._engine.triggerRipple(this._entry, 0.5, 0.5);
        }
        if (!reducedMotion()) {
          gsap.fromTo(
            btn,
            { scale: 0.98 },
            { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.55)', onUpdate: () => buttonGlass.scheduleSync() }
          );
        }
      }
    });
  }
}

// Safe registration (prevents duplicate-define errors during HMR or micro-frontends)
if (typeof customElements !== 'undefined' && !customElements.get('ui-button')) {
  customElements.define('ui-button', UiButton);
}
