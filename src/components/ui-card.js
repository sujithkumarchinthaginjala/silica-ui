/**
 * @file ui-card.js
 * @description Standalone, repo-ready ES module for the Optical Specular Slab
 * <ui-card> Web Component—designed for both standard web applications (products,
 * SaaS KPIs, pricing, editorial) and Agentic AI interfaces (approvals,
 * streaming reasoning, citations, model routing).
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state(interactive), :state(selected), :state(loading), :state(disabled))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface
 * - SSR-safe lifecycle (zero top-level DOM/CSSStyleSheet/WebGL access)
 * - Lazy property upgrade guards (React 19, Angular 21, Vue 3 interop)
 * - On-demand Three.js Scissor-Tested Optical Specular Slab Engine (with CSS glass fallback)
 * - GSAP damped 3D micro-tilt & directional refraction sweeps (with prefers-reduced-motion support)
 */

import * as THREE from 'three';
import gsap from 'gsap';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  createSheet,
  applyStyles,
  SPATIAL_GLSL_SDF,
  getSpatialGlassEngine
} from './spatial-glass.js';

// ============================================================================
// 1. COMPONENT-LEVEL WEBGL SPECULAR SLAB SHADER & ANIMATIONS
//    (Renders through the unified core SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const CARD_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uHover;
  uniform float uSelected;
  uniform float uVariant; // 0 = glass, 1 = elevated, 2 = recessed, 3 = accent
  uniform float uOpacity;
  uniform float uSweep;
  uniform float uSweepPos;
  uniform vec2 uPointer;
  uniform vec3 uAccent;

  ${SPATIAL_GLSL_SDF}

  void main() {
    if (uOpacity <= 0.005) discard;

    vec2 px = vUv * uResolution;
    vec2 halfSize = uResolution * 0.5;
    vec2 centered = px - halfSize;

    float d = sdRoundedBox(centered, halfSize, uRadius);
    float mask = 1.0 - smoothstep(-0.75, 0.75, d);
    if (mask <= 0.001) discard;

    // Fresnel edge rim & smooth inner bevel
    float edgeRim = smoothstep(-2.2, -0.25, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.32, 1.0, vUv.y);
    float bottomMask = smoothstep(0.36, 0.0, vUv.y);

    // Pointer-tracked Fresnel rim illumination
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float ptrDist = length((vUv - uPointer) * aspect);
    float ptrRim = edgeRim * exp(-ptrDist * 2.4) * uHover;
    float ptrCaustic = exp(-ptrDist * 3.1) * uHover * 0.14;

    // Directional specular refraction sweep on click / selection
    float slant = (vUv.y - 0.5) * 0.18;
    float scanBand = exp(-pow((vUv.x + slant - uSweepPos) * 4.4, 2.0));
    float sweepLight = scanBand * uSweep;

    // Variant intensity calibration (recessed is quieter, elevated is crisper)
    float isElevated = step(0.5, uVariant) * step(uVariant, 1.5);
    float isRecessed = step(1.5, uVariant) * step(uVariant, 2.5);
    float isAccent = step(2.5, uVariant);
    float intensity = mix(1.0, 1.24, isElevated) * mix(1.0, 0.52, isRecessed);

    vec3 baseCol = uIsDark > 0.5 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 1.0, 1.0);
    float tintMix = clamp(uSelected * 0.42 + isAccent * 0.36 + sweepLight * 0.28 + ptrRim * 0.25, 0.0, 0.75);
    vec3 col = mix(baseCol, uAccent, tintMix);

    float alpha = 0.0;
    if (uIsDark > 0.5) {
      alpha = (
        edgeRim * (0.28 * topMask + 0.06 * bottomMask) +
        innerBevel * (0.06 * topMask + 0.02 * bottomMask)
      ) * intensity +
        ptrRim * 0.44 +
        ptrCaustic * 0.52 +
        sweepLight * 0.24 +
        edgeRim * uSelected * 0.26;
    } else {
      alpha = (
        edgeRim * (0.52 * topMask + 0.12 * bottomMask) +
        innerBevel * (0.11 * topMask + 0.03 * bottomMask)
      ) * intensity +
        ptrRim * 0.52 +
        ptrCaustic * 0.65 +
        sweepLight * 0.38 +
        edgeRim * uSelected * 0.28;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88) * mask * uOpacity);
  }
`;

const cardGlass = {
  _core() {
    return getSpatialGlassEngine('surface');
  },

  schedule() {
    this._core()?.schedule();
  },

  scheduleSync() {
    this._core()?.scheduleSync();
  },

  register(element, hostEl) {
    const core = this._core();
    if (!core || !element) return null;
    return core.register(element, {
      host: hostEl || element,
      fragmentShader: CARD_FRAGMENT_SHADER,
      defaultRadius: 14,
      minSize: 8,
      accentProps: ['--c-tone', '--c-primary', '--ui-primary'],
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(360, 200) },
        uHover: { value: 0.0 },
        uSelected: { value: 0.0 },
        uVariant: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: new THREE.Vector2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uSelected, u.uSweep, u.uSweepPos, u.uPointer.value]);
  },

  setHover(entry, hovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: hovered ? 1.0 : 0.0,
      duration: 0.3,
      ease: 'power2.out'
    });
  },

  setPointer(entry, nx, ny) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: nx,
      y: ny,
      duration: 0.22,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  },

  setSelected(entry, selected) {
    if (!entry) return;
    if (prefersReducedMotion()) {
      entry.material.uniforms.uSelected.value = selected ? 1.0 : 0.0;
      entry.engine.schedule();
      return;
    }
    entry.engine.animate(entry, entry.material.uniforms.uSelected, {
      value: selected ? 1.0 : 0.0,
      duration: 0.28,
      ease: 'power2.out'
    });
  },

  setVariant(entry, variantName) {
    if (!entry) return;
    const map = { glass: 0, elevated: 1, recessed: 2, accent: 3 };
    entry.material.uniforms.uVariant.value = map[variantName] ?? 0;
    entry.engine.schedule();
  },

  pulseSweep(entry, duration = 0.54) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = -0.2;

    entry.engine.animate(entry, u.uSweepPos, {
      value: 1.2,
      duration,
      ease: 'power2.out'
    });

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
  }
};

// ============================================================================
// 3. <ui-card> STYLESHEET (LAZY PER-DOCUMENT adoptedStyleSheets)
// ============================================================================

const CARD_CSS = /* css */ `
  :host {
    display: block;
    box-sizing: border-box;
    container-type: inline-size;

    --c-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);
    --c-radius: var(--ui-card-radius, 14px);
    --c-pad: 20px;

    --c-primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --c-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--c-primary) 11%, transparent));
    --c-primary-ring: var(--ui-primary-ring, color-mix(in oklch, var(--c-primary) 34%, transparent));

    /* Light Mode Optical Glass Tokens */
    --g-text: oklch(0.185 0.020 260);
    --g-border: oklch(0.185 0.020 260 / 0.12);
    --g-divider: oklch(0.185 0.020 260 / 0.09);
    --g-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.78) 0%,
      oklch(0.972 0.004 250 / 0.64) 100%
    );
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.94),
      0 4px 16px -6px oklch(0.185 0.020 260 / 0.09);
    --g-shadow-hover:
      inset 0 1px 0 oklch(1 0 0 / 0.98),
      0 12px 28px -10px oklch(0.185 0.020 260 / 0.16);
  }

  :host([padding="none"]) { --c-pad: 0px; }
  :host([padding="sm"])   { --c-pad: 16px; }
  :host([padding="md"])   { --c-pad: 20px; }
  :host([padding="lg"])   { --c-pad: 24px; }

  /* Elevated Variant (Light) */
  :host([variant="elevated"]) {
    --g-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.90) 0%,
      oklch(0.98 0.003 250 / 0.78) 100%
    );
    --g-shadow:
      inset 0 1.5px 0 oklch(1 0 0 / 1),
      0 10px 26px -10px oklch(0.185 0.020 260 / 0.14),
      0 2px 6px oklch(0.185 0.020 260 / 0.05);
  }

  /* Recessed Variant (Light) */
  :host([variant="recessed"]) {
    --g-bg: linear-gradient(
      180deg,
      oklch(0.935 0.006 250 / 0.56) 0%,
      oklch(0.96 0.004 250 / 0.44) 100%
    );
    --g-shadow:
      inset 0 1.5px 5px oklch(0.185 0.020 260 / 0.07),
      inset 0 -1px 0 oklch(1 0 0 / 0.85);
  }

  /* Accent Variant (Light) */
  :host([variant="accent"]) {
    --g-border: var(--c-primary-ring);
    --g-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.82) 0%,
      var(--c-primary-soft) 100%
    );
  }

  /* Semantic Tones */
  :host([tone="primary"]) {
    --c-tone: var(--c-primary);
    --c-tone-ring: var(--c-primary-ring);
  }

  :host([tone="success"]) {
    --c-tone: var(--ui-success, oklch(0.56 0.15 152));
    --c-tone-ring: var(--ui-success-ring, color-mix(in oklch, var(--c-tone) 34%, transparent));
  }

  :host([tone="warning"]) {
    --c-tone: var(--ui-warning, oklch(0.68 0.16 68));
    --c-tone-ring: var(--ui-warning-ring, color-mix(in oklch, var(--c-tone) 38%, transparent));
  }

  :host([tone="danger"]) {
    --c-tone: var(--ui-danger, oklch(0.58 0.21 25));
    --c-tone-ring: var(--ui-danger-ring, color-mix(in oklch, var(--c-tone) 36%, transparent));
  }

  :host([tone]) .card-shell {
    border-color: var(--c-tone-ring, var(--g-border));
  }

  /* Dark Mode Optical Glass Tokens */
  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --c-primary: var(--ui-primary, oklch(0.668762 0.174564 266.802));
    --g-text: oklch(0.95 0.005 260);
    --g-border: oklch(1 0 0 / 0.12);
    --g-divider: oklch(1 0 0 / 0.09);
    --g-bg: linear-gradient(
      180deg,
      oklch(0.19 0.008 260 / 0.74) 0%,
      oklch(0.14 0.008 260 / 0.66) 100%
    );
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.15),
      0 8px 24px -10px oklch(0 0 0 / 0.56);
    --g-shadow-hover:
      inset 0 1px 0 oklch(1 0 0 / 0.22),
      0 16px 34px -12px oklch(0 0 0 / 0.76);
  }

  :host-context([data-theme="dark"]):host([tone="success"]),
  :host-context(.dark):host([tone="success"]) {
    --c-tone: var(--ui-success, oklch(0.75 0.15 158));
  }

  :host-context([data-theme="dark"]):host([tone="warning"]),
  :host-context(.dark):host([tone="warning"]) {
    --c-tone: var(--ui-warning, oklch(0.80 0.16 78));
  }

  :host-context([data-theme="dark"]):host([tone="danger"]),
  :host-context(.dark):host([tone="danger"]) {
    --c-tone: var(--ui-danger, oklch(0.70 0.19 25));
  }

  :host-context([data-theme="dark"]):host([variant="elevated"]),
  :host-context(.dark):host([variant="elevated"]) {
    --g-bg: linear-gradient(
      180deg,
      oklch(0.22 0.01 260 / 0.80) 0%,
      oklch(0.15 0.008 260 / 0.74) 100%
    );
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.20),
      0 14px 32px -10px oklch(0 0 0 / 0.72);
  }

  :host-context([data-theme="dark"]):host([variant="recessed"]),
  :host-context(.dark):host([variant="recessed"]) {
    --g-bg: linear-gradient(
      180deg,
      oklch(0.10 0.006 260 / 0.62) 0%,
      oklch(0.13 0.006 260 / 0.50) 100%
    );
    --g-shadow:
      inset 0 2px 6px oklch(0 0 0 / 0.55),
      inset 0 -1px 0 oklch(1 0 0 / 0.06);
  }

  :host-context([data-theme="dark"]):host([variant="accent"]),
  :host-context(.dark):host([variant="accent"]) {
    --g-border: var(--c-primary-ring);
    --g-bg: linear-gradient(
      180deg,
      oklch(0.19 0.01 260 / 0.78) 0%,
      var(--c-primary-soft) 100%
    );
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .card-shell {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    border-radius: var(--c-radius);
    background: var(--g-bg);
    border: 1px solid var(--g-border);
    backdrop-filter: blur(20px) saturate(175%);
    -webkit-backdrop-filter: blur(20px) saturate(175%);
    box-shadow: var(--g-shadow);
    color: var(--g-text);
    font-family: var(--c-font);
    overflow: hidden;
    transform-style: preserve-3d;
    will-change: transform, box-shadow;
    transition: border-color 0.24s ease, box-shadow 0.24s ease, opacity 0.22s ease;
  }

  :host([interactive]) .card-shell,
  :host([selectable]) .card-shell,
  :host(:state(interactive)) .card-shell {
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  :host([interactive]) .card-shell:hover,
  :host([selectable]) .card-shell:hover,
  :host(:state(interactive)) .card-shell:hover {
    box-shadow: var(--g-shadow-hover);
  }

  .card-shell:focus-visible {
    outline: 2px solid var(--c-primary);
    outline-offset: 3px;
  }

  :host([selected]) .card-shell,
  :host(:state(selected)) .card-shell {
    border-color: var(--c-primary-ring);
    box-shadow:
      var(--g-shadow-hover),
      0 0 0 1px var(--c-primary-ring);
  }

  :host([disabled]) .card-shell,
  :host(:state(disabled)) .card-shell {
    opacity: 0.50;
    cursor: not-allowed;
    pointer-events: none;
  }

  /* Subtle Optical Light Scan for Loading / Streaming State */
  .loading-scan {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 3;
    display: none;
    background: linear-gradient(
      105deg,
      transparent 28%,
      var(--c-primary-soft) 50%,
      transparent 72%
    );
    transform: translateX(-100%);
  }

  :host([loading]) .loading-scan,
  :host(:state(loading)) .loading-scan {
    display: block;
    animation: opticalScan 1.9s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  }

  @keyframes opticalScan {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }

  /* Horizontal Split Orientation + @container Query Collapse */
  :host([orientation="horizontal"]) .card-shell {
    display: grid;
    grid-template-columns: minmax(180px, 38%) minmax(0, 1fr);
  }

  @container (max-width: 520px) {
    :host([orientation="horizontal"]) .card-shell {
      display: flex;
      flex-direction: column;
    }
  }

  .media-wrap {
    display: none;
    position: relative;
    overflow: hidden;
    color: var(--c-primary);
    border-bottom: 1px solid var(--g-divider);
  }

  .media-wrap.has-content {
    display: block;
  }

  :host([orientation="horizontal"]) .media-wrap {
    border-bottom: none;
    border-right: 1px solid var(--g-divider);
  }

  @container (max-width: 520px) {
    :host([orientation="horizontal"]) .media-wrap {
      border-right: none;
      border-bottom: 1px solid var(--g-divider);
    }
  }

  .content-col {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .header-wrap {
    display: none;
    padding: var(--c-pad) var(--c-pad) 0;
  }

  .header-wrap.has-content {
    display: block;
  }

  .body-wrap {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
    padding: var(--c-pad);
    max-width: 65ch;
  }

  .header-wrap.has-content + .body-wrap {
    padding-top: 12px;
  }

  .footer-wrap {
    display: none;
    padding: 12px var(--c-pad);
    border-top: 1px solid var(--g-divider);
  }

  .footer-wrap.has-content {
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    .card-shell {
      transition: none;
    }
    :host([loading]) .loading-scan,
    :host(:state(loading)) .loading-scan {
      animation: none;
      opacity: 0.4;
      transform: none;
    }
  }

  @media (forced-colors: active) {
    .card-shell {
      border: 1px solid CanvasText;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    :host([loading]) .loading-scan,
    :host(:state(loading)) .loading-scan {
      display: none;
    }
  }
`;

const cardSheet = createSheet(CARD_CSS);

// ============================================================================
// 4. <ui-card> CUSTOM ELEMENT
// ============================================================================

/**
 * @tag ui-card
 * @summary Optical Specular Slab card with pointer-tracked Three.js Fresnel bevels,
 * damped GSAP 3D micro-tilt, semantic tone borders, and @container-responsive layouts.
 *
 * @slot - Main body content (clamped to 65ch prose limit).
 * @slot media - Optional full-bleed top or horizontal-left artwork / media slot.
 * @slot header - Optional top header row (eyebrows, status pills, timestamps).
 * @slot footer - Optional bottom metadata/link bar separated by a hairline divider.
 *
 * @attr {'glass'|'elevated'|'recessed'|'accent'} variant - Architectural surface finish (default: 'glass').
 * @attr {'primary'|'success'|'warning'|'danger'} tone - Optional semantic border ring & optical edge tint.
 * @attr {'vertical'|'horizontal'} orientation - Card layout orientation (default: 'vertical').
 * @attr {'none'|'sm'|'md'|'lg'} padding - Internal padding scale: 0 / 16 / 20 / 24px (default: 'md').
 * @attr {boolean} interactive - Enables hover elevation, 3D micro-tilt, keyboard activation, and `ui-card-click`.
 * @attr {boolean} selectable - Enables toggleable selection state and `ui-card-select` events.
 * @attr {boolean} selected - Reflects active selection state on selectable cards.
 * @attr {boolean} disabled - Disables hover tilt, refraction, and interaction.
 * @attr {boolean} loading - Displays a quiet optical light scan across the glass surface.
 * @attr {'on'|'off'} tilt - Per-card 3D micro-tilt override (default: 'on').
 * @attr {string} card-id - Identifier included in emitted event payloads.
 * @attr {number|string} speed - GSAP animation speed multiplier (default: inherits `--ui-motion-speed` or 0.8).
 *
 * @prop {string} variant - Gets or sets the surface variant.
 * @prop {string} tone - Gets or sets the semantic tone.
 * @prop {string} orientation - Gets or sets the card orientation ('vertical' | 'horizontal').
 * @prop {string} padding - Gets or sets the internal padding scale ('none' | 'sm' | 'md' | 'lg').
 * @prop {boolean} interactive - Gets or sets whether hover/click activation is enabled.
 * @prop {boolean} selectable - Gets or sets whether toggle selection is enabled.
 * @prop {boolean} selected - Gets or sets the selected state.
 * @prop {boolean} disabled - Gets or sets the disabled state.
 * @prop {boolean} loading - Gets or sets the loading state.
 * @prop {string} tilt - Gets or sets the micro-tilt setting ('on' | 'off').
 * @prop {string} cardId - Gets or sets the `card-id` identifier.
 * @prop {string} speed - Gets or sets the `speed` attribute override.
 *
 * @fires {CustomEvent<{cardId: string, variant: string}>} ui-card-click - Fired when an interactive card is activated.
 * @fires {CustomEvent<{cardId: string, selected: boolean}>} ui-card-select - Fired when a selectable card toggles selection.
 *
 * @csspart base - Main optical glass card shell.
 * @csspart media - Media slot container.
 * @csspart header - Header slot container.
 * @csspart body - Default body slot container.
 * @csspart footer - Footer slot container.
 *
 * @cssprop [--ui-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--ui-primary-soft] - Soft primary highlight tint.
 * @cssprop [--ui-primary-ring] - Primary border ring tint.
 * @cssprop [--ui-success=oklch(0.56 0.15 152)] - Success semantic tone token.
 * @cssprop [--ui-warning=oklch(0.68 0.16 68)] - Warning semantic tone token.
 * @cssprop [--ui-danger=oklch(0.58 0.21 25)] - Danger semantic tone token.
 * @cssprop [--ui-card-radius=14px] - Outer card corner radius.
 * @cssprop [--ui-motion-speed=0.8] - GSAP animation speed multiplier.
 * @cssprop [--ui-font-sans='Liter', system-ui, -apple-system, sans-serif] - Typography font family.
 */
export class UiCard extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'variant',
      'tone',
      'orientation',
      'padding',
      'interactive',
      'selectable',
      'selected',
      'disabled',
      'loading',
      'tilt',
      'card-id',
      'speed'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._glassEntry = null;
    this._domBuilt = false;
    this._bound = false;
  }

  get variant() {
    return this.getAttribute('variant') || 'glass';
  }
  set variant(val) {
    if (val) this.setAttribute('variant', String(val));
    else this.removeAttribute('variant');
  }

  get tone() {
    return this.getAttribute('tone') || '';
  }
  set tone(val) {
    if (val) this.setAttribute('tone', String(val));
    else this.removeAttribute('tone');
  }

  get orientation() {
    return this.getAttribute('orientation') || 'vertical';
  }
  set orientation(val) {
    if (val) this.setAttribute('orientation', String(val));
    else this.removeAttribute('orientation');
  }

  get padding() {
    return this.getAttribute('padding') || 'md';
  }
  set padding(val) {
    if (val) this.setAttribute('padding', String(val));
    else this.removeAttribute('padding');
  }

  get interactive() {
    return this.hasAttribute('interactive');
  }
  set interactive(val) {
    this.toggleAttribute('interactive', Boolean(val));
  }

  get selectable() {
    return this.hasAttribute('selectable');
  }
  set selectable(val) {
    this.toggleAttribute('selectable', Boolean(val));
  }

  get selected() {
    return this.hasAttribute('selected');
  }
  set selected(val) {
    this.toggleAttribute('selected', Boolean(val));
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get loading() {
    return this.hasAttribute('loading');
  }
  set loading(val) {
    this.toggleAttribute('loading', Boolean(val));
  }

  get tilt() {
    return this.getAttribute('tilt') || 'on';
  }
  set tilt(val) {
    if (val) this.setAttribute('tilt', String(val));
    else this.removeAttribute('tilt');
  }

  get cardId() {
    return this.getAttribute('card-id') || '';
  }
  set cardId(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('card-id', String(val));
    else this.removeAttribute('card-id');
  }

  get speed() {
    return this.getAttribute('speed') || '';
  }
  set speed(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('speed', String(val));
    else this.removeAttribute('speed');
  }

  _upgradeProperty(prop) {
    if (Object.prototype.hasOwnProperty.call(this, prop)) {
      const value = this[prop];
      delete this[prop];
      this[prop] = value;
    }
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, cardSheet, CARD_CSS);

    const shell = document.createElement('div');
    shell.className = 'card-shell';
    shell.setAttribute('part', 'base');
    shell.innerHTML = `
      <div class="loading-scan" aria-hidden="true"></div>

      <div class="media-wrap" part="media">
        <slot name="media"></slot>
      </div>

      <div class="content-col">
        <div class="header-wrap" part="header">
          <slot name="header"></slot>
        </div>
        <div class="body-wrap" part="body">
          <slot></slot>
        </div>
        <div class="footer-wrap" part="footer">
          <slot name="footer"></slot>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(shell);

    this._shell = shell;
    this._mediaWrap = shell.querySelector('.media-wrap');
    this._headerWrap = shell.querySelector('.header-wrap');
    this._footerWrap = shell.querySelector('.footer-wrap');

    this._mediaSlot = shell.querySelector('slot[name="media"]');
    this._headerSlot = shell.querySelector('slot[name="header"]');
    this._footerSlot = shell.querySelector('slot[name="footer"]');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of [
      'variant',
      'tone',
      'orientation',
      'padding',
      'interactive',
      'selectable',
      'selected',
      'disabled',
      'loading',
      'tilt',
      'cardId',
      'speed'
    ]) {
      this._upgradeProperty(prop);
    }

    this._glassEntry = cardGlass.register(this._shell, this);
    this._syncSlots();
    this._syncAttributes();

    if (!this._bound) {
      this._mediaSlot.addEventListener('slotchange', () => this._syncSlots());
      this._headerSlot.addEventListener('slotchange', () => this._syncSlots());
      this._footerSlot.addEventListener('slotchange', () => this._syncSlots());
      this._bindPointerPhysics();
      this._bound = true;
    }
  }

  disconnectedCallback() {
    if (this._shell) {
      gsap.killTweensOf(this._shell);
    }
    cardGlass.unregister(this._glassEntry);
    this._glassEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    this._syncAttributes();

    if (name === 'selected' && this.isConnected && !prefersReducedMotion() && this.selected) {
      cardGlass.pulseSweep(this._glassEntry, 0.54 / getMotionSpeed(this));
    }
  }

  /** Programmatically trigger a directional optical specular sweep across the card. */
  pulseSweep() {
    cardGlass.pulseSweep(this._glassEntry, 0.54 / getMotionSpeed(this));
  }

  _syncSlots() {
    const hasNodes = (slot) =>
      slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim().length > 0);
    this._mediaWrap.classList.toggle('has-content', hasNodes(this._mediaSlot));
    this._headerWrap.classList.toggle('has-content', hasNodes(this._headerSlot));
    this._footerWrap.classList.toggle('has-content', hasNodes(this._footerSlot));
    cardGlass.schedule();
  }

  _syncAttributes() {
    const isInteractive = this.interactive || this.selectable;
    const isDisabled = this.disabled;

    if (isInteractive && !isDisabled) {
      this._shell.tabIndex = 0;
      this._shell.setAttribute('role', this.selectable ? 'option' : 'button');
      this._shell.removeAttribute('aria-disabled');
      if (this.selectable) {
        this._shell.setAttribute('aria-selected', String(this.selected));
      } else {
        this._shell.removeAttribute('aria-selected');
      }
    } else if (isInteractive && isDisabled) {
      this._shell.removeAttribute('tabindex');
      this._shell.setAttribute('role', this.selectable ? 'option' : 'button');
      this._shell.setAttribute('aria-disabled', 'true');
      if (this.selectable) {
        this._shell.setAttribute('aria-selected', String(this.selected));
      } else {
        this._shell.removeAttribute('aria-selected');
      }
    } else {
      this._shell.removeAttribute('tabindex');
      this._shell.removeAttribute('role');
      this._shell.removeAttribute('aria-disabled');
      this._shell.removeAttribute('aria-selected');
    }

    this._shell.setAttribute('aria-busy', this.loading ? 'true' : 'false');

    if (this._internals?.states) {
      const st = this._internals.states;
      const set = (k, on) => (on ? st.add(k) : st.delete(k));
      set('interactive', isInteractive);
      set('selected', this.selected);
      set('loading', this.loading);
      set('disabled', isDisabled);
    }

    if (this._glassEntry) {
      this._glassEntry.color = '';
      cardGlass.setVariant(this._glassEntry, this.variant);
      cardGlass.setSelected(this._glassEntry, this.selected);
    }
  }

  _isTiltEnabled() {
    if (this.tilt === 'off') return false;
    if (isBrowser && document.documentElement.getAttribute('data-tilt') === 'off') return false;
    return true;
  }

  _bindPointerPhysics() {
    const isActionable = () => !this.disabled && (this.interactive || this.selectable);

    this._shell.addEventListener('pointerenter', () => {
      if (this.disabled) return;
      cardGlass.setHover(this._glassEntry, true);
    });

    this._shell.addEventListener('pointermove', (e) => {
      if (this.disabled) return;
      const rect = this._shell.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1.0 - (e.clientY - rect.top) / rect.height;
      cardGlass.setPointer(this._glassEntry, nx, ny);

      if (isActionable() && this._isTiltEnabled() && !prefersReducedMotion()) {
        const rotY = (nx - 0.5) * 3.8;
        const rotX = (ny - 0.5) * 3.8;
        gsap.to(this._shell, {
          rotateX: rotX,
          rotateY: rotY,
          y: -2,
          transformPerspective: 900,
          duration: 0.32 / getMotionSpeed(this),
          ease: 'power2.out',
          overwrite: 'auto',
          onUpdate: () => cardGlass.scheduleSync()
        });
      }
    });

    this._shell.addEventListener('pointerleave', () => {
      cardGlass.setHover(this._glassEntry, false);
      cardGlass.setPointer(this._glassEntry, 0.5, 0.72);
      if (!prefersReducedMotion()) {
        gsap.to(this._shell, {
          rotateX: 0,
          rotateY: 0,
          y: 0,
          scale: 1,
          duration: 0.42 / getMotionSpeed(this),
          ease: 'expo.out',
          overwrite: 'auto',
          onUpdate: () => cardGlass.scheduleSync()
        });
      }
    });

    this._shell.addEventListener('pointerdown', () => {
      if (!isActionable() || prefersReducedMotion()) return;
      gsap.to(this._shell, {
        scale: 0.992,
        duration: 0.12 / getMotionSpeed(this),
        ease: 'power2.out',
        onUpdate: () => cardGlass.scheduleSync()
      });
    });

    this._shell.addEventListener('pointerup', () => {
      if (!isActionable() || prefersReducedMotion()) return;
      gsap.to(this._shell, {
        scale: 1,
        duration: 0.3 / getMotionSpeed(this),
        ease: 'expo.out',
        onUpdate: () => cardGlass.scheduleSync()
      });
    });

    const triggerActivate = () => {
      if (!isActionable()) return;
      const cardId = this.cardId;

      if (this.selectable) {
        const prev = this.selected;
        this.selected = !prev;
        const allowed = this.dispatchEvent(
          new CustomEvent('ui-card-select', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: { cardId, selected: this.selected }
          })
        );
        if (!allowed) {
          this.selected = prev;
        }
      } else {
        cardGlass.pulseSweep(this._glassEntry, 0.52 / getMotionSpeed(this));
        this.dispatchEvent(
          new CustomEvent('ui-card-click', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: { cardId, variant: this.variant }
          })
        );
      }
    };

    // Guard nested controls (native + Spatial Glass custom elements) so card click won't hijack them
    const nestedSelector =
      'button, a, input, select, textarea, ui-button, ui-dropdown, ui-input, ui-tabs, ui-stepper, ui-snackbar, ui-toast, [role="button"], [role="tab"], [data-card-ignore]';

    this._shell.addEventListener('click', (e) => {
      const path = e.composedPath ? e.composedPath() : [];
      const hitInnerControl = path.some(
        (node) =>
          typeof HTMLElement !== 'undefined' &&
          node instanceof HTMLElement &&
          node !== this._shell &&
          node !== this &&
          typeof node.matches === 'function' &&
          node.matches(nestedSelector)
      );
      if (hitInnerControl) return;
      triggerActivate();
    });

    this._shell.addEventListener('keydown', (e) => {
      if (e.target !== this._shell) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerActivate();
      }
    });
  }
}

// ============================================================================
// 5. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

if (isBrowser && 'customElements' in window && !customElements.get('ui-card')) {
  customElements.define('ui-card', UiCard);
}
