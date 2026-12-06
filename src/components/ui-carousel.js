/**
 * @file ui-carousel.js
 * @description Standalone, repo-ready ES module for the Optical Depth Carousel
 * (<ui-carousel> and <ui-carousel-slide>) with background peeking cards,
 * sm/md/lg size tiers, and a Three.js-tracked Liquid-Crystal Glass Scrub Lens.
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state(autoplay), :state(dragging))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface
 * - SSR-safe lifecycle (zero top-level DOM/CSSStyleSheet/WebGL access)
 * - Lazy property upgrade guards (React 19, Angular 21, Vue 3 interop)
 * - Unified SpatialGlassEngine core (./spatial-glass.js) with component-level prism sweep & Fresnel effects
 */

import * as THREE from 'three';
import gsap from 'gsap';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLSL_SDF,
  getSpatialGlassEngine
} from './spatial-glass.js';

// ============================================================================
// 1. COMPONENT-LEVEL OPTICAL DEPTH & PRISM SWEEP SHADER + EFFECTS
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
//      - uKind = 0.0: Active Slide Frame (Fresnel bevels + directional prism sweep)
//      - uKind = 1.0: Gliding Glass Scrub Lens (high-clarity bevels + liquid sweep)
// ============================================================================

const CAROUSEL_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uKind;      // 0.0 = Active Card Frame, 1.0 = Scrub Lens
  uniform float uHover;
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

    // Multi-layered Fresnel bevels
    float edgeRim = smoothstep(-2.4, -0.22, d);
    float innerBevel = smoothstep(-9.0, -0.8, d);
    float topMask = smoothstep(0.24, 1.0, vUv.y);
    float bottomMask = smoothstep(0.40, 0.0, vUv.y);

    // Curved studio gloss across upper glass face (stronger on Scrub Lens)
    float curveY = 0.52 + 0.06 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.20, vUv.y);
    float glossFade = smoothstep(1.0, 0.70, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFade) * mix(0.35, 1.0, uKind);

    // Pointer-tracked Fresnel rim light
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float ptrDist = length((vUv - uPointer) * aspect);
    float ptrRim = edgeRim * exp(-ptrDist * 2.5) * uHover;
    float ptrCaustic = exp(-ptrDist * 3.2) * uHover * 0.11;

    // Directional Optical Prism Sweep with subtle chromatic dispersion
    float slant = (vUv.y - 0.5) * mix(0.14, 0.22, uKind);
    float distToWave = vUv.x + slant - uSweepPos;
    float coreBand = exp(-pow(distToWave * mix(5.5, 4.2, uKind), 2.0));
    float leadBand = exp(-pow((distToWave - 0.045) * 7.0, 2.0));
    float trailBand = exp(-pow((distToWave + 0.045) * 7.0, 2.0));

    float sweepLight = coreBand * uSweep;
    float rimBoost = edgeRim * uSweep * mix(0.26, 0.52, uKind);

    vec3 baseCol = uIsDark > 0.5 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 1.0, 1.0);
    vec3 prismCol = mix(baseCol, uAccent, clamp(leadBand * 0.55 + uKind * 0.28, 0.0, 0.78));
    vec3 col = mix(baseCol, prismCol, clamp(sweepLight * 0.85 + trailBand * uSweep * 0.4 + ptrRim * 0.3, 0.0, 0.85));

    float lensBoost = mix(1.0, 1.28, uKind);
    float alpha = 0.0;
    if (uIsDark > 0.5) {
      alpha = (
        edgeRim * (0.30 * topMask + 0.08 * bottomMask) +
        innerBevel * (0.07 * topMask + 0.03 * bottomMask) +
        glossCoat * 0.11
      ) * lensBoost +
        ptrRim * 0.40 +
        ptrCaustic * 0.42 +
        sweepLight * mix(0.24, 0.42, uKind) +
        rimBoost * 0.55;
    } else {
      alpha = (
        edgeRim * (0.56 * topMask + 0.15 * bottomMask) +
        innerBevel * (0.13 * topMask + 0.04 * bottomMask) +
        glossCoat * 0.26
      ) * lensBoost +
        ptrRim * 0.46 +
        ptrCaustic * 0.50 +
        sweepLight * mix(0.36, 0.56, uKind) +
        rimBoost * 0.65;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94) * mask * uOpacity);
  }
`;

const carouselGlass = {
  schedule: () => getSpatialGlassEngine('surface')?.schedule(),
  scheduleSync: () => getSpatialGlassEngine('surface')?.scheduleSync(),

  register(el, hostEl, kind = 0) {
    const core = getSpatialGlassEngine('surface');
    if (!core || !el) return null;
    return core.register(el, {
      host: hostEl || el,
      fragmentShader: CAROUSEL_FRAGMENT_SHADER,
      defaultRadius: kind === 1 ? 999 : 18,
      minSize: 6,
      accentProps: ['--cr-primary', '--ui-primary'],
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(640, 360) },
        uKind: { value: kind },
        uHover: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: new THREE.Vector2(0.5, 0.75) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uSweep, u.uSweepPos, u.uPointer.value]);
  },

  setHover(entry, hovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: hovered ? 1.0 : 0.0,
      duration: 0.28,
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

  pulseSweep(entry, dir = 1, duration = 0.56) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = dir >= 0 ? -0.22 : 1.22;

    entry.engine.animate(entry, u.uSweepPos, {
      value: dir >= 0 ? 1.22 : -0.22,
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
// 2. <ui-carousel-slide> CHILD ELEMENT
// ============================================================================

const SLIDE_CSS = /* css */ `
  :host {
    display: block;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
  }
`;

const slideSheet = createSheet(SLIDE_CSS);

/**
 * @tag ui-carousel-slide
 * @summary Declarative slide item slotted inside <ui-carousel>.
 * @slot - Content rendered inside the optical glass slide card.
 */
export class UiCarouselSlide extends HTMLElementBase {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._domBuilt = false;
  }

  connectedCallback() {
    if (!this._domBuilt) {
      applyStyles(this.shadowRoot, slideSheet, SLIDE_CSS);
      this.shadowRoot.appendChild(document.createElement('slot'));
      this._domBuilt = true;
    }
    this.setAttribute('role', 'group');
    this.setAttribute('aria-roledescription', 'slide');
  }
}

// ============================================================================
// 3. <ui-carousel> STYLESHEET (LAZY PER-DOCUMENT adoptedStyleSheets)
// ============================================================================

const CAROUSEL_CSS = /* css */ `
  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    container-type: inline-size;

    --cr-radius: var(--ui-carousel-radius, 18px);
    --cr-height: var(--ui-carousel-height, 360px);
    --cr-card-w: var(--ui-carousel-card-width, min(74%, 720px));
    --cr-scrub-h: 32px;
    --cr-stop-w: 36px;

    --cr-primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --cr-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--cr-primary) 12%, transparent));
    --cr-primary-ring: var(--ui-primary-ring, color-mix(in oklch, var(--cr-primary) 34%, transparent));

    /* Light Mode Optical Glass Tokens */
    --g-text: oklch(0.185 0.020 260);
    --g-muted: oklch(0.48 0.016 256);
    --g-border: oklch(0.185 0.020 260 / 0.12);
    --g-card-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.86) 0%,
      oklch(0.972 0.004 250 / 0.70) 100%
    );
    --g-card-inactive-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.64) 0%,
      oklch(0.96 0.004 250 / 0.48) 100%
    );
    --g-card-shadow:
      inset 0 1.5px 0 oklch(1 0 0 / 0.96),
      0 20px 44px -18px oklch(0.185 0.020 260 / 0.18),
      0 4px 12px -4px oklch(0.185 0.020 260 / 0.08);
    --g-card-inactive-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.75),
      0 10px 26px -14px oklch(0.185 0.020 260 / 0.12);

    /* Recessed Scrub Rail & Gliding Glass Lens */
    --g-rail-bg: linear-gradient(
      180deg,
      oklch(0.915 0.006 250 / 0.74) 0%,
      oklch(0.955 0.004 250 / 0.58) 100%
    );
    --g-rail-shadow:
      inset 0 1.5px 4px oklch(0.185 0.020 260 / 0.08),
      inset 0 -1px 0 oklch(1 0 0 / 0.88);
    --g-lens-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.94) 0%,
      oklch(0.97 0.004 250 / 0.78) 55%,
      oklch(0.945 0.006 250 / 0.86) 100%
    );
    --g-lens-shadow:
      inset 0 1.5px 1px oklch(1 0 0 / 1),
      0 3px 10px -2px oklch(0.185 0.020 260 / 0.16),
      0 8px 18px -6px oklch(0.185 0.020 260 / 0.14);
    --g-nav-bg: oklch(1 0 0 / 0.78);
  }

  /* Size Tiers: sm | md (default) | lg */
  :host([size="sm"]) {
    --cr-radius: 14px;
    --cr-height: 256px;
    --cr-card-w: min(68%, 560px);
    --cr-scrub-h: 26px;
    --cr-stop-w: 28px;
  }

  :host([size="md"]) {
    --cr-radius: 18px;
    --cr-height: 360px;
    --cr-card-w: min(74%, 720px);
    --cr-scrub-h: 32px;
    --cr-stop-w: 36px;
  }

  :host([size="lg"]) {
    --cr-radius: 22px;
    --cr-height: 452px;
    --cr-card-w: min(80%, 840px);
    --cr-scrub-h: 36px;
    --cr-stop-w: 42px;
  }

  /* Dark Mode Optical Glass Tokens */
  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --cr-primary: var(--ui-primary, oklch(0.668762 0.174564 266.802));
    --g-text: oklch(0.95 0.005 260);
    --g-muted: oklch(0.64 0.013 260);
    --g-border: oklch(1 0 0 / 0.12);
    --g-card-bg: linear-gradient(
      180deg,
      oklch(0.19 0.008 260 / 0.82) 0%,
      oklch(0.13 0.008 260 / 0.72) 100%
    );
    --g-card-inactive-bg: linear-gradient(
      180deg,
      oklch(0.16 0.008 260 / 0.56) 0%,
      oklch(0.11 0.008 260 / 0.46) 100%
    );
    --g-card-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.18),
      0 24px 50px -18px oklch(0 0 0 / 0.76),
      0 4px 14px -4px oklch(0 0 0 / 0.48);
    --g-card-inactive-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.10),
      0 12px 28px -14px oklch(0 0 0 / 0.60);

    --g-rail-bg: linear-gradient(
      180deg,
      oklch(0.11 0.006 260 / 0.78) 0%,
      oklch(0.15 0.006 260 / 0.64) 100%
    );
    --g-rail-shadow:
      inset 0 2px 5px oklch(0 0 0 / 0.55),
      inset 0 -1px 0 oklch(1 0 0 / 0.08);
    --g-lens-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.24) 0%,
      oklch(1 0 0 / 0.10) 55%,
      oklch(1 0 0 / 0.15) 100%
    );
    --g-lens-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.40),
      0 4px 14px oklch(0 0 0 / 0.55),
      0 10px 22px -6px oklch(0 0 0 / 0.70);
    --g-nav-bg: oklch(0.18 0.008 260 / 0.78);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .carousel-root {
    display: flex;
    flex-direction: column;
    gap: 1.45rem;
    width: 100%;
    outline: none;
  }

  /* Depth Carousel Stage showing active card + peeking background cards */
  .stage {
    position: relative;
    width: 100%;
    height: var(--cr-height);
    perspective: 1200px;
    overflow: hidden;
    cursor: grab;
    user-select: none;
    touch-action: pan-y;
    -webkit-mask-image: linear-gradient(
      90deg,
      transparent 0%,
      black 6%,
      black 94%,
      transparent 100%
    );
    mask-image: linear-gradient(
      90deg,
      transparent 0%,
      black 6%,
      black 94%,
      transparent 100%
    );
  }

  .stage.is-dragging {
    cursor: grabbing;
  }

  /* Exact-geometry target centered over active card for Three.js WebGL bevel/sweep */
  .active-glass-frame {
    position: absolute;
    top: 8px;
    bottom: 8px;
    left: 0;
    right: 0;
    margin-inline: auto;
    width: var(--cr-card-w);
    border-radius: var(--cr-radius);
    pointer-events: none;
    z-index: 6;
  }

  /* Individual Optical Glass Slide Cards */
  .slide-card {
    position: absolute;
    top: 8px;
    bottom: 8px;
    left: 0;
    right: 0;
    margin-inline: auto;
    width: var(--cr-card-w);
    border-radius: var(--cr-radius);
    background: var(--g-card-inactive-bg);
    border: 1px solid var(--g-border);
    backdrop-filter: blur(18px) saturate(155%);
    -webkit-backdrop-filter: blur(18px) saturate(155%);
    box-shadow: var(--g-card-inactive-shadow);
    overflow: hidden;
    cursor: pointer;
    will-change: transform, opacity, filter;
    transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  }

  .slide-card.is-active {
    background: var(--g-card-bg);
    border-color: var(--cr-primary-ring);
    box-shadow: var(--g-card-shadow);
    cursor: grab;
  }

  .stage.is-dragging .slide-card.is-active {
    cursor: grabbing;
  }

  /* Subtle Floating Glass Edge Arrows */
  .edge-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    z-index: 10;
    border: 1px solid var(--g-border);
    background: var(--g-nav-bg);
    backdrop-filter: blur(14px) saturate(165%);
    -webkit-backdrop-filter: blur(14px) saturate(165%);
    color: var(--g-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0.72;
    transition: opacity 0.2s ease, transform 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  }

  .edge-nav.prev { left: 14px; }
  .edge-nav.next { right: 14px; }

  .edge-nav:hover:not(:disabled) {
    opacity: 1;
    color: var(--cr-primary);
    border-color: var(--cr-primary-ring);
    transform: translateY(-50%) scale(1.06);
  }

  .edge-nav:focus-visible {
    outline: 2px solid var(--cr-primary);
    outline-offset: 2px;
  }

  .edge-nav:disabled {
    opacity: 0.18;
    cursor: not-allowed;
  }

  /* Minimalist Optical Glass Scrub Bar (Pure Geometry — Zero Text Names) */
  .scrub-wrap {
    display: flex;
    justify-content: center;
    width: 100%;
  }

  .scrub-rail {
    position: relative;
    display: inline-flex;
    align-items: center;
    height: var(--cr-scrub-h);
    padding: 4px;
    border-radius: 999px;
    background: var(--g-rail-bg);
    border: 1px solid var(--g-border);
    backdrop-filter: blur(16px) saturate(165%);
    -webkit-backdrop-filter: blur(16px) saturate(165%);
    box-shadow: var(--g-rail-shadow);
    user-select: none;
    touch-action: none;
    cursor: pointer;
    overflow: hidden;
  }

  /* Gliding Three.js-Tracked Liquid-Crystal Glass Scrub Lens */
  .scrub-lens {
    position: absolute;
    top: 4px;
    left: 0;
    height: calc(100% - 8px);
    border-radius: 999px;
    background: var(--g-lens-bg);
    border: 1px solid var(--cr-primary-ring);
    backdrop-filter: blur(16px) saturate(190%);
    -webkit-backdrop-filter: blur(16px) saturate(190%);
    box-shadow: var(--g-lens-shadow);
    pointer-events: none;
    z-index: 1;
    overflow: hidden;
    transform-origin: center center;
    will-change: transform, width;
  }

  .scrub-lens-tint {
    position: absolute;
    inset: 0;
    background: var(--cr-primary-soft);
    opacity: 0.85;
    pointer-events: none;
  }

  /* Autoplay Progress Filament inside the Glass Scrub Lens */
  .scrub-progress {
    position: absolute;
    left: 16%;
    right: 16%;
    bottom: 0;
    height: 2px;
    border-radius: 999px;
    background: var(--cr-primary);
    transform-origin: left center;
    transform: scaleX(0);
    opacity: 0;
    pointer-events: none;
  }

  :host([autoplay]) .scrub-progress {
    opacity: 0.9;
  }

  .scrub-stop {
    position: relative;
    z-index: 2;
    width: var(--cr-stop-w);
    height: 100%;
    border: none;
    background: transparent;
    color: var(--g-muted);
    padding: 0;
    border-radius: 999px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.22s ease;
  }

  .scrub-stop:hover {
    color: var(--g-text);
  }

  .scrub-stop[aria-selected="true"] {
    color: var(--cr-primary);
  }

  .scrub-stop:focus-visible {
    outline: 2px solid var(--cr-primary);
    outline-offset: -2px;
  }

  .scrub-dot {
    width: 5px;
    height: 5px;
    border-radius: 999px;
    background: currentColor;
    opacity: 0.36;
    transition: width 0.26s ease, opacity 0.24s ease;
  }

  .scrub-stop[aria-selected="true"] .scrub-dot {
    width: 14px;
    opacity: 1;
  }

  :host([size="sm"]) .scrub-stop[aria-selected="true"] .scrub-dot {
    width: 10px;
  }

  .source-slot {
    display: none;
  }

  @container (max-width: 760px) {
    .carousel-root {
      --cr-height: 440px;
      --cr-card-w: 84%;
    }
    :host([size="sm"]) .carousel-root {
      --cr-height: 360px;
      --cr-card-w: 84%;
    }
    .edge-nav {
      width: 32px;
      height: 32px;
    }
    .edge-nav.prev { left: 6px; }
    .edge-nav.next { right: 6px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .slide-card, .edge-nav, .scrub-stop, .scrub-dot {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .slide-card, .scrub-rail, .scrub-lens, .edge-nav {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
  }
`;

const carouselSheet = createSheet(CAROUSEL_CSS);

// ============================================================================
// 4. <ui-carousel> CUSTOM ELEMENT
// ============================================================================

/**
 * @tag ui-carousel
 * @summary Optical Depth Carousel with background peeking inactive cards,
 * sm/md/lg size tiers, pointer/touch drag kinematics, and a Three.js-tracked
 * Liquid-Crystal Glass Scrub Lens powered by SpatialGlassEngine.
 *
 * @slot - Accepts <ui-carousel-slide> child elements.
 *
 * @attr {number} index - Zero-based active slide index (default: 0).
 * @attr {'sm'|'md'|'lg'} size - Carousel scale tier (default: 'md').
 * @attr {boolean} loop - Enables infinite circular wrapping & symmetrical peeking.
 * @attr {boolean} autoplay - Automatically advances slides with an inline scrub progress filament.
 * @attr {number} interval - Autoplay interval in milliseconds (default: 4500).
 * @attr {number|string} speed - GSAP animation speed multiplier (default: inherits `--ui-motion-speed` or 0.8).
 * @attr {string} label - Accessible aria-label for the carousel region.
 *
 * @prop {number} index - Gets or sets the active zero-based slide index.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets the size tier.
 * @prop {boolean} loop - Gets or sets circular looping.
 * @prop {boolean} autoplay - Gets or sets autoplay mode.
 * @prop {number} interval - Gets or sets autoplay interval in ms.
 * @prop {string} speed - Gets or sets speed attribute override.
 * @prop {string} label - Gets or sets accessible region label.
 *
 * @fires {CustomEvent<{index: number, previousIndex: number, total: number}>} ui-carousel-change - Fired when the active slide changes.
 *
 * @csspart root - Outer carousel region container.
 * @csspart stage - 3D perspective stage holding active and peeking background slides.
 * @csspart slide - Individual optical glass slide wrapper.
 * @csspart prev - Previous slide edge button.
 * @csspart next - Next slide edge button.
 * @csspart scrubber - Recessed optical glass scrub rail.
 * @csspart scrub-lens - Gliding Three.js-tracked liquid-crystal glass lens.
 *
 * @cssprop [--ui-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--ui-carousel-height=360px] - Override stage height.
 * @cssprop [--ui-carousel-card-width=min(74%, 720px)] - Override active card width.
 * @cssprop [--ui-carousel-radius=18px] - Override card corner radius.
 * @cssprop [--ui-motion-speed=0.8] - GSAP animation speed multiplier.
 */
export class UiCarousel extends HTMLElementBase {
  static get observedAttributes() {
    return ['index', 'size', 'loop', 'autoplay', 'interval', 'speed', 'label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._slides = [];
    this._cards = [];
    this._stops = [];
    this._index = 0;

    this._stageEntry = null;
    this._lensEntry = null;
    this._lensTl = null;
    this._autoplayTween = null;
    this._paused = false;

    this._stageDragging = false;
    this._stageStartX = 0;
    this._stageDeltaX = 0;
    this._scrubDragging = false;
    this._resizeObserver = null;
    this._domBuilt = false;
    this._bound = false;
  }

  get index() {
    return this._index;
  }
  set index(val) {
    this.goTo(parseInt(val, 10) || 0);
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get loop() {
    return this.hasAttribute('loop');
  }
  set loop(val) {
    this.toggleAttribute('loop', Boolean(val));
  }

  get autoplay() {
    return this.hasAttribute('autoplay');
  }
  set autoplay(val) {
    this.toggleAttribute('autoplay', Boolean(val));
  }

  get interval() {
    const parsed = parseInt(this.getAttribute('interval') || '4500', 10);
    return !Number.isNaN(parsed) && parsed > 0 ? parsed : 4500;
  }
  set interval(val) {
    const num = parseInt(val, 10);
    if (!Number.isNaN(num) && num > 0) this.setAttribute('interval', String(num));
  }

  get speed() {
    return this.getAttribute('speed') || '';
  }
  set speed(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('speed', String(val));
    else this.removeAttribute('speed');
  }

  get label() {
    return this.getAttribute('label') || 'Optical Glass Carousel';
  }
  set label(val) {
    if (val) this.setAttribute('label', String(val));
    else this.removeAttribute('label');
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, carouselSheet, CAROUSEL_CSS);

    const root = document.createElement('div');
    root.className = 'carousel-root';
    root.setAttribute('part', 'root');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', this.label);
    root.tabIndex = 0;

    root.innerHTML = `
      <div class="stage" part="stage">
        <div class="slides-mount"></div>
        <div class="active-glass-frame" aria-hidden="true"></div>

        <button type="button" class="edge-nav prev" part="prev" aria-label="Previous slide">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <button type="button" class="edge-nav next" part="next" aria-label="Next slide">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>

      <div class="scrub-wrap">
        <div class="scrub-rail" part="scrubber" role="tablist" aria-label="Slide scrub bar">
          <div class="scrub-lens" part="scrub-lens" aria-hidden="true">
            <div class="scrub-lens-tint"></div>
            <div class="scrub-progress"></div>
          </div>
        </div>
      </div>

      <div class="source-slot"><slot></slot></div>
    `;

    this.shadowRoot.appendChild(root);

    this._root = root;
    this._stage = root.querySelector('.stage');
    this._activeFrame = root.querySelector('.active-glass-frame');
    this._slidesMount = root.querySelector('.slides-mount');
    this._scrubRail = root.querySelector('.scrub-rail');
    this._scrubLens = root.querySelector('.scrub-lens');
    this._scrubProgress = root.querySelector('.scrub-progress');
    this._btnPrev = root.querySelector('.edge-nav.prev');
    this._btnNext = root.querySelector('.edge-nav.next');
    this._slot = root.querySelector('.source-slot slot');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['index', 'size', 'loop', 'autoplay', 'interval', 'speed', 'label']) {
      upgradeProperty(this, prop);
    }
    if (!this.hasAttribute('size')) this.setAttribute('size', 'md');

    this._stageEntry = carouselGlass.register(this._activeFrame, this, 0);
    this._lensEntry = carouselGlass.register(this._scrubLens, this, 1);

    if (!this._bound) {
      this._bindEvents();
      this._slot.addEventListener('slotchange', () => this._rebuildSlides());
      this._bound = true;
    }

    this._rebuildSlides();

    if (isBrowser && typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => {
        this._layoutSlides({ animate: false });
        this._positionScrubLens(this._index, { animate: false });
        carouselGlass.schedule();
      });
      this._resizeObserver.observe(this._stage);
      this._resizeObserver.observe(this._scrubRail);
    }
  }

  disconnectedCallback() {
    this._stopAutoplay();
    if (this._lensTl) {
      this._lensTl.kill();
      this._lensTl = null;
    }
    if (this._cards.length) {
      gsap.killTweensOf(this._cards);
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    carouselGlass.unregister(this._stageEntry);
    carouselGlass.unregister(this._lensEntry);
    this._stageEntry = null;
    this._lensEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;

    if (name === 'label' && this._root) {
      this._root.setAttribute('aria-label', newVal || 'Optical Glass Carousel');
      return;
    }

    if (!this._cards.length) return;

    if (name === 'index') {
      const target = parseInt(newVal, 10);
      if (!Number.isNaN(target) && target !== this._index) {
        this.goTo(target, { emit: false });
      }
    } else if (name === 'size') {
      requestAnimationFrame(() => {
        this._layoutSlides({ animate: true });
        this._positionScrubLens(this._index, { animate: false });
        carouselGlass.scheduleSync();
      });
    } else if (name === 'autoplay' || name === 'interval') {
      this._syncAutoplay();
    } else if (name === 'loop') {
      this._layoutSlides({ animate: true });
      this._syncUI();
    }
  }

  _rebuildSlides() {
    this._slides = Array.from(this.querySelectorAll(':scope > ui-carousel-slide'));
    this._slidesMount.innerHTML = '';
    this._scrubRail.querySelectorAll('.scrub-stop').forEach((n) => n.remove());
    this._cards = [];
    this._stops = [];

    this._slides.forEach((slide, i) => {
      const slotName = `slide-${i}`;
      slide.setAttribute('slot', slotName);

      const card = document.createElement('div');
      card.className = 'slide-card';
      card.setAttribute('part', 'slide');
      const slot = document.createElement('slot');
      slot.name = slotName;
      card.appendChild(slot);

      // Clicking an inactive peeking background card brings it into focus
      card.addEventListener('click', () => {
        if (Math.abs(this._stageDeltaX) > 8) return;
        if (i !== this._index) this.goTo(i);
      });

      this._slidesMount.appendChild(card);
      this._cards.push(card);

      // Pure geometric dot stop — zero text labels in scrub bar
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.className = 'scrub-stop';
      stop.setAttribute('role', 'tab');
      stop.setAttribute('aria-label', `Slide ${i + 1} of ${this._slides.length}`);
      stop.setAttribute('aria-selected', 'false');

      const dot = document.createElement('span');
      dot.className = 'scrub-dot';
      dot.setAttribute('aria-hidden', 'true');
      stop.appendChild(dot);

      stop.addEventListener('click', () => this.goTo(i));
      this._scrubRail.appendChild(stop);
      this._stops.push(stop);
    });

    const initIdx = parseInt(this.getAttribute('index') || '0', 10) || 0;
    this._index = Math.max(0, Math.min(Math.max(0, this._slides.length - 1), initIdx));

    this._syncUI();
    requestAnimationFrame(() => {
      this._layoutSlides({ animate: false });
      this._positionScrubLens(this._index, { animate: false });
      carouselGlass.schedule();
    });
    this._syncAutoplay();
  }

  _getRelativeOffset(slideIdx, activeIdx) {
    const total = this._cards.length;
    let diff = slideIdx - activeIdx;
    if (this.loop && total > 2) {
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
    }
    return diff;
  }

  _layoutSlides({ animate = true, dragOffsetPx = 0 } = {}) {
    if (!this._cards.length) return;
    const stageW = this._stage.clientWidth || 860;
    const activeCard = this._cards[this._index];
    const cardW = activeCard ? activeCard.offsetWidth : stageW * 0.74;
    const speed = getMotionSpeed(this);
    const dur = animate && !prefersReducedMotion() ? 0.56 / speed : 0;

    const baseSpacing = cardW * 0.62;
    const dragUnits = dragOffsetPx / Math.max(cardW * 0.75, 1);

    this._cards.forEach((card, i) => {
      const rel = this._getRelativeOffset(i, this._index) + dragUnits;
      const absRel = Math.abs(rel);
      const isActive = i === this._index;

      card.classList.toggle('is-active', isActive);

      const visible = absRel <= 2.25;
      const x = rel * baseSpacing;
      const scale = Math.max(0.74, 1 - absRel * 0.13);
      const rotateY = Math.max(-20, Math.min(20, -rel * 10));
      const opacity = !visible
        ? 0
        : isActive && Math.abs(dragUnits) < 0.05
          ? 1
          : Math.max(0, 0.80 - (absRel - 1) * 0.45);
      const blurPx = absRel < 0.12 ? 0 : Math.min(2.8, absRel * 1.1);
      const zIndex = Math.round(20 - absRel * 5);

      card.style.zIndex = String(Math.max(1, zIndex));
      card.style.pointerEvents = visible ? 'auto' : 'none';

      const targetProps = {
        x,
        scale,
        rotateY,
        opacity,
        filter: `blur(${blurPx.toFixed(2)}px)`,
        force3D: true
      };

      if (dur > 0) {
        gsap.to(card, {
          ...targetProps,
          duration: dur,
          ease: 'expo.out',
          overwrite: 'auto',
          onUpdate: carouselGlass.scheduleSync
        });
      } else {
        gsap.set(card, targetProps);
      }
    });
  }

  _bindEvents() {
    this._btnPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      this.prev();
    });
    this._btnNext.addEventListener('click', (e) => {
      e.stopPropagation();
      this.next();
    });

    this._root.addEventListener('keydown', (e) => {
      const rtl = getComputedStyle(this).direction === 'rtl';
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        rtl ? this.prev() : this.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        rtl ? this.next() : this.prev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        this.goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        this.goTo(this._slides.length - 1);
      }
    });

    this._root.addEventListener('focusin', () => {
      this._paused = true;
      if (this._autoplayTween) this._autoplayTween.pause();
    });

    this._root.addEventListener('focusout', () => {
      if (!this.shadowRoot.activeElement && !this.matches(':focus-within')) {
        this._paused = false;
        if (this._autoplayTween) this._autoplayTween.resume();
      }
    });

    // Active Glass Frame Pointer Fresnel Tracking + Autoplay Pause
    this._stage.addEventListener('pointerenter', () => {
      this._paused = true;
      if (this._autoplayTween) this._autoplayTween.pause();
      carouselGlass.setHover(this._stageEntry, true);
    });

    this._stage.addEventListener('pointerleave', () => {
      this._paused = false;
      if (this._autoplayTween) this._autoplayTween.resume();
      carouselGlass.setHover(this._stageEntry, false);
      carouselGlass.setPointer(this._stageEntry, 0.5, 0.75);
    });

    this._stage.addEventListener('pointermove', (e) => {
      const rect = this._activeFrame.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, 1.0 - (e.clientY - rect.top) / rect.height));
        carouselGlass.setPointer(this._stageEntry, nx, ny);
      }

      if (!this._stageDragging) return;
      this._stageDeltaX = e.clientX - this._stageStartX;
      if (!prefersReducedMotion()) {
        this._layoutSlides({ animate: false, dragOffsetPx: this._stageDeltaX * 0.72 });
        carouselGlass.scheduleSync();
      }
    });

    // Stage Swipe / Drag
    this._stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || (e.button !== 0 && e.pointerType === 'mouse')) return;
      this._stageDragging = true;
      this._stageStartX = e.clientX;
      this._stageDeltaX = 0;
      this._stage.classList.add('is-dragging');
      if (this._internals?.states) this._internals.states.add('dragging');
      this._stage.setPointerCapture(e.pointerId);
    });

    const endStageDrag = () => {
      if (!this._stageDragging) return;
      this._stageDragging = false;
      this._stage.classList.remove('is-dragging');
      if (this._internals?.states) this._internals.states.delete('dragging');
      const threshold = 58;
      const dx = this._stageDeltaX;
      if (dx < -threshold) {
        this.next();
      } else if (dx > threshold) {
        this.prev();
      } else {
        this._layoutSlides({ animate: true, dragOffsetPx: 0 });
      }
      setTimeout(() => {
        this._stageDeltaX = 0;
      }, 40);
    };

    this._stage.addEventListener('pointerup', endStageDrag);
    this._stage.addEventListener('pointercancel', endStageDrag);

    // Scrub Bar Direct Drag-to-Scrub & Glass Hover Tracking
    this._scrubRail.addEventListener('pointerenter', () => {
      carouselGlass.setHover(this._lensEntry, true);
    });

    this._scrubRail.addEventListener('pointerleave', () => {
      carouselGlass.setHover(this._lensEntry, false);
      carouselGlass.setPointer(this._lensEntry, 0.5, 0.75);
    });

    const scrubToPointer = (clientX) => {
      const rect = this._scrubRail.getBoundingClientRect();
      if (rect.width <= 0 || !this._stops.length) return;
      const ratio = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
      const targetIdx = Math.floor(ratio * this._stops.length);
      if (targetIdx !== this._index) {
        this.goTo(targetIdx);
      }
    };

    this._scrubRail.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this._scrubDragging = true;
      this._scrubRail.setPointerCapture(e.pointerId);
      scrubToPointer(e.clientX);
    });

    this._scrubRail.addEventListener('pointermove', (e) => {
      const lensRect = this._scrubLens.getBoundingClientRect();
      if (lensRect.width > 0 && lensRect.height > 0) {
        const nx = Math.max(0, Math.min(1, (e.clientX - lensRect.left) / lensRect.width));
        const ny = Math.max(0, Math.min(1, 1.0 - (e.clientY - lensRect.top) / lensRect.height));
        carouselGlass.setPointer(this._lensEntry, nx, ny);
      }
      if (!this._scrubDragging) return;
      scrubToPointer(e.clientX);
    });

    const endScrub = () => {
      this._scrubDragging = false;
    };
    this._scrubRail.addEventListener('pointerup', endScrub);
    this._scrubRail.addEventListener('pointercancel', endScrub);
  }

  _positionScrubLens(targetIdx, { animate = true } = {}) {
    const targetStop = this._stops[targetIdx];
    if (!targetStop) return;

    const targetX = targetStop.offsetLeft;
    const targetW = targetStop.offsetWidth;
    if (targetW <= 0) return;

    if (this._lensTl) this._lensTl.kill();
    gsap.killTweensOf(this._scrubLens);

    if (!animate || prefersReducedMotion()) {
      gsap.set(this._scrubLens, {
        x: targetX,
        width: targetW,
        scaleY: 1,
        opacity: 1
      });
      carouselGlass.schedule();
      return;
    }

    const speed = getMotionSpeed(this);
    const curX = parseFloat(gsap.getProperty(this._scrubLens, 'x')) || targetX;
    const curW = parseFloat(gsap.getProperty(this._scrubLens, 'width')) || targetW;
    const travelDir = targetX >= curX ? 1 : -1;

    const spanLeft = Math.min(curX, targetX);
    const spanRight = Math.max(curX + curW, targetX + targetW);
    const fullSpan = spanRight - spanLeft;

    const bridgeW = Math.min(fullSpan, targetW + (fullSpan - targetW) * 0.72);
    const bridgeX = travelDir >= 0 ? (targetX + targetW) - bridgeW : targetX;

    const stretchDur = 0.16 / speed;
    const settleDur = 0.34 / speed;

    carouselGlass.pulseSweep(this._lensEntry, travelDir, stretchDur + settleDur);

    const tl = gsap.timeline({ onUpdate: carouselGlass.scheduleSync });
    this._lensTl = tl;

    tl.to(
      this._scrubLens,
      {
        x: bridgeX,
        width: bridgeW,
        scaleY: 0.84,
        opacity: 1,
        duration: stretchDur,
        ease: 'power3.out',
        force3D: true
      },
      0
    );

    tl.to(
      this._scrubLens,
      {
        x: targetX,
        width: targetW,
        scaleY: 1,
        duration: settleDur,
        ease: 'expo.out',
        force3D: true
      },
      stretchDur
    );
  }

  _syncUI() {
    const total = this._slides.length;
    const loop = this.loop;

    this._btnPrev.disabled = !loop && this._index <= 0;
    this._btnNext.disabled = !loop && this._index >= total - 1;

    this._stops.forEach((stop, i) => {
      stop.setAttribute('aria-selected', String(i === this._index));
    });

    this._slides.forEach((slide, i) => {
      slide.setAttribute('aria-hidden', String(i !== this._index));
    });

    if (this._internals?.states) {
      if (this.autoplay) {
        this._internals.states.add('autoplay');
      } else {
        this._internals.states.delete('autoplay');
      }
    }
  }

  _stopAutoplay() {
    if (this._autoplayTween) {
      this._autoplayTween.kill();
      this._autoplayTween = null;
    }
    if (this._scrubProgress) {
      gsap.set(this._scrubProgress, { scaleX: 0 });
    }
  }

  _syncAutoplay() {
    this._stopAutoplay();
    if (!this.autoplay || this._slides.length <= 1 || prefersReducedMotion()) {
      this._syncUI();
      return;
    }

    const intervalSec = this.interval / 1000;
    gsap.set(this._scrubProgress, { scaleX: 0 });
    this._autoplayTween = gsap.to(this._scrubProgress, {
      scaleX: 1,
      duration: intervalSec,
      ease: 'none',
      paused: this._paused,
      onComplete: () => this.next()
    });
    this._syncUI();
  }

  /** Navigate to a specific zero-based slide index. */
  goTo(targetIdx, { emit = true } = {}) {
    const total = this._slides.length;
    if (!total) return;

    let nextIdx = targetIdx;
    if (this.loop) {
      nextIdx = ((targetIdx % total) + total) % total;
    } else {
      nextIdx = Math.max(0, Math.min(total - 1, targetIdx));
    }

    const prevIdx = this._index;
    if (prevIdx === nextIdx) {
      this._layoutSlides({ animate: true });
      return;
    }

    const dir = this._getRelativeOffset(nextIdx, prevIdx) >= 0 ? 1 : -1;
    this._index = nextIdx;
    this.setAttribute('index', String(nextIdx));

    const speed = getMotionSpeed(this);
    this._layoutSlides({ animate: true });

    if (!prefersReducedMotion()) {
      carouselGlass.pulseSweep(this._stageEntry, dir, 0.56 / speed);
    }

    this._positionScrubLens(nextIdx, { animate: true });
    this._syncUI();
    this._syncAutoplay();

    if (emit) {
      this.dispatchEvent(
        new CustomEvent('ui-carousel-change', {
          bubbles: true,
          composed: true,
          detail: { index: nextIdx, previousIndex: prevIdx, total }
        })
      );
    }
  }

  /** Advance to the next slide. */
  next() {
    this.goTo(this._index + 1);
  }

  /** Return to the previous slide. */
  prev() {
    this.goTo(this._index - 1);
  }
}

// ============================================================================
// 5. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

if (isBrowser && 'customElements' in window) {
  if (!customElements.get('ui-carousel-slide')) {
    customElements.define('ui-carousel-slide', UiCarouselSlide);
  }
  if (!customElements.get('ui-carousel')) {
    customElements.define('ui-carousel', UiCarousel);
  }
}
