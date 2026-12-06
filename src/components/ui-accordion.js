/**
 * @file ui-accordion.js
 * @description Standalone, repo-ready ES module for the Optical Split-Deck &
 * Elevated Flush Stack Accordion (<ui-accordion> and <ui-accordion-item>).
 *
 * Signature Features:
 * - Split Deck (`variant="separated"`) & Elevated Flush Stack (`variant="flush"`)
 * - Synchronized Click-to-Elevate + Liquid-Crystal Height Unfolding (GSAP)
 * - Isolated Three.js Vertical Unfolding Light Wave & Pointer-Tracked Fresnel Bevels
 * - Optical Focus-In Unblur, Magnetic Hover Glide, & Calm Sibling Softening
 * - Full WAI-ARIA Keyboard Navigation (ArrowUp, ArrowDown, Home, End)
 *
 * Dependencies: three, gsap (`npm i three gsap`)
 * Font: 'Liter' (load via Google Fonts or self-host in your app)
 *
 * Standards:
 * - W3C Custom Elements v1 + Open Shadow DOM (`delegatesFocus: true`) + lazy per-document adoptedStyleSheets
 * - ElementInternals & CustomStateSet (:state(open), :state(disabled), :state(flush), :state(multiple))
 * - Public ::part() & --ui-* Iris/Sapphire OKLCH Design Token Surface + shared controlSizes
 * - SSR-safe lifecycle (zero top-level DOM/CSSStyleSheet/WebGL access)
 * - Lazy property upgrade guards (React 19, Angular 21, Vue 3 interop)
 * - Unified SpatialGlassEngine core (./spatial-glass.js) with component-level unfolding light wave
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { controlSizes } from './control-sizes.js';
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
// 1. COMPONENT-LEVEL WEBGL UNFOLDING LIGHT WAVE SHADER & EFFECTS
//    (Powered by unified SpatialGlassEngine in ./spatial-glass.js)
// ============================================================================

const ACCORDION_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uHover;
  uniform float uOpen;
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

    // Precision Fresnel edge bevel
    float edgeRim = smoothstep(-2.2, -0.22, d);
    float innerBevel = smoothstep(-8.0, -0.8, d);
    float topMask = smoothstep(0.28, 1.0, vUv.y);
    float bottomMask = smoothstep(0.36, 0.0, vUv.y);

    // Pointer-tracked Fresnel rim illumination
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float ptrDist = length((vUv - uPointer) * aspect);
    float ptrRim = edgeRim * exp(-ptrDist * 2.5) * uHover;
    float ptrCaustic = exp(-ptrDist * 3.4) * uHover * 0.10;

    // Vertical optical refraction wave that rides top-to-bottom as the plate unfolds
    float vertCoord = 1.0 - vUv.y;
    float slant = (vUv.x - 0.5) * 0.08;
    float distWave = vertCoord + slant - uSweepPos;
    float scanBand = exp(-pow(distWave * 5.2, 2.0));
    float leadDispersion = exp(-pow((distWave - 0.04) * 7.5, 2.0));
    float sweepLight = scanBand * uSweep;

    float stateBoost = mix(0.68, 1.18, uOpen);

    vec3 baseCol = uIsDark > 0.5 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 1.0, 1.0);
    float tintAmt = clamp(
      uOpen * 0.30 +
      sweepLight * 0.34 +
      leadDispersion * uSweep * 0.42 +
      ptrRim * 0.25,
      0.0,
      0.76
    );
    vec3 col = mix(baseCol, uAccent, tintAmt);

    float alpha = 0.0;
    if (uIsDark > 0.5) {
      alpha = (
        edgeRim * (0.28 * topMask + 0.06 * bottomMask) +
        innerBevel * (0.06 * topMask + 0.02 * bottomMask)
      ) * stateBoost +
        ptrRim * 0.42 +
        ptrCaustic * 0.42 +
        sweepLight * 0.32 +
        edgeRim * uSweep * 0.26 +
        edgeRim * uOpen * 0.18;
    } else {
      alpha = (
        edgeRim * (0.52 * topMask + 0.12 * bottomMask) +
        innerBevel * (0.11 * topMask + 0.03 * bottomMask)
      ) * stateBoost +
        ptrRim * 0.48 +
        ptrCaustic * 0.52 +
        sweepLight * 0.46 +
        edgeRim * uSweep * 0.30 +
        edgeRim * uOpen * 0.20;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.90) * mask * uOpacity);
  }
`;

const accordionGlass = {
  schedule: () => getSpatialGlassEngine('surface')?.schedule(),
  scheduleSync: () => getSpatialGlassEngine('surface')?.scheduleSync(),

  register(el, hostEl) {
    const core = getSpatialGlassEngine('surface');
    if (!core || !el) return null;
    return core.register(el, {
      host: hostEl || el,
      fragmentShader: ACCORDION_FRAGMENT_SHADER,
      defaultRadius: 11,
      minSize: 8,
      accentProps: ['--a-primary', '--ui-primary'],
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(600, 46) },
        uHover: { value: 0.0 },
        uOpen: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: new THREE.Vector2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uOpen, u.uSweep, u.uSweepPos, u.uPointer.value]);
  },

  setHover(entry, hovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: hovered ? 1.0 : 0.0,
      duration: 0.26,
      ease: 'power2.out'
    });
  },

  setOpen(entry, isOpen) {
    if (!entry) return;
    if (prefersReducedMotion()) {
      entry.material.uniforms.uOpen.value = isOpen ? 1.0 : 0.0;
      entry.engine.schedule();
      return;
    }
    entry.engine.animate(entry, entry.material.uniforms.uOpen, {
      value: isOpen ? 1.0 : 0.0,
      duration: 0.3,
      ease: 'power2.out'
    });
  },

  setPointer(entry, nx, ny) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: nx,
      y: ny,
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  },

  pulseSweep(entry, duration = 0.56) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = -0.22;

    entry.engine.animate(entry, u.uSweepPos, {
      value: 1.22,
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

let uidCounter = 0;

// ============================================================================
// 2. <ui-accordion-item> — INDIVIDUAL OPTICAL GLASS PLATE
// ============================================================================

const ITEM_CSS = /* css */ `
  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;

    --a-font: var(--ui-font-sans, 'Liter', system-ui, -apple-system, sans-serif);
    --a-mono: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
    --a-radius: var(--ui-accordion-radius, var(--_acc-radius, 11px));
    --a-header-h: var(--ui-accordion-header-height, var(--_acc-header-h, 46px));
    --a-pad-x: var(--ui-accordion-pad-x, var(--_acc-pad-x, 18px));
    --a-title-size: var(--ui-accordion-title-size, var(--_acc-title-size, 0.9rem));

    --a-primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --a-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--a-primary) 12%, transparent));
    --a-primary-ring: var(--ui-primary-ring, color-mix(in oklch, var(--a-primary) 34%, transparent));

    /* Light Mode Optical Glass Tokens */
    --g-text: oklch(0.185 0.020 260);
    --g-muted: oklch(0.48 0.016 256);
    --g-border: oklch(0.185 0.020 260 / 0.11);
    --g-divider: oklch(0.185 0.020 260 / 0.09);
    --g-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.72) 0%,
      oklch(0.974 0.004 250 / 0.56) 100%
    );
    --g-bg-open: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.92) 0%,
      oklch(0.978 0.004 250 / 0.78) 100%
    );
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.92),
      0 2px 10px -4px oklch(0.185 0.020 260 / 0.07);
    --g-shadow-open:
      inset 0 1.5px 0 oklch(1 0 0 / 1),
      0 14px 32px -14px oklch(0.185 0.020 260 / 0.16),
      0 3px 8px -3px oklch(0.185 0.020 260 / 0.06);
  }

  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --a-primary: var(--ui-primary, oklch(0.668762 0.174564 266.802));
    --g-text: oklch(0.95 0.005 260);
    --g-muted: oklch(0.64 0.013 260);
    --g-border: oklch(1 0 0 / 0.11);
    --g-divider: oklch(1 0 0 / 0.09);
    --g-bg: linear-gradient(
      180deg,
      oklch(0.17 0.008 260 / 0.64) 0%,
      oklch(0.13 0.008 260 / 0.54) 100%
    );
    --g-bg-open: linear-gradient(
      180deg,
      oklch(0.21 0.009 260 / 0.84) 0%,
      oklch(0.145 0.008 260 / 0.76) 100%
    );
    --g-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.12),
      0 4px 14px -6px oklch(0 0 0 / 0.45);
    --g-shadow-open:
      inset 0 1px 0 oklch(1 0 0 / 0.20),
      0 18px 38px -14px oklch(0 0 0 / 0.76);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .item-plate {
    position: relative;
    width: 100%;
    border-radius: var(--a-radius);
    background: var(--g-bg);
    border: 1px solid var(--g-border);
    backdrop-filter: blur(18px) saturate(165%);
    -webkit-backdrop-filter: blur(18px) saturate(165%);
    box-shadow: var(--g-shadow);
    overflow: hidden;
    font-family: var(--a-font);
    color: var(--g-text);
    will-change: transform, box-shadow;
    transition:
      background 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      border-color 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      border-radius 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.42s cubic-bezier(0.22, 1, 0.36, 1),
      margin 0.42s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.24s ease;
  }

  :host([open]) .item-plate,
  :host(:state(open)) .item-plate {
    background: var(--g-bg-open);
    border-color: var(--a-primary-ring);
    box-shadow: var(--g-shadow-open);
  }

  /* Split-Deck spatial breathing room when an item expands */
  :host([data-variant="separated"][open]) .item-plate {
    margin: 7px 0;
  }

  /* Calm sibling focus softening when another plate is open */
  :host([data-dimmed="true"]) .item-plate {
    opacity: 0.72;
  }

  :host([data-dimmed="true"]) .item-plate:hover,
  :host([data-dimmed="true"]:focus-within) .item-plate {
    opacity: 1;
  }

  /* Flush Stack mode: flat hairline-divided rows; opened item elevates smoothly */
  :host([data-variant="flush"]) .item-plate {
    border-radius: 0;
    border: 1px solid transparent;
    border-bottom: 1px solid var(--g-divider);
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    z-index: 1;
  }

  :host([data-variant="flush"]:last-child) .item-plate {
    border-bottom-color: transparent;
  }

  :host([data-variant="flush"][open]) .item-plate {
    position: relative;
    z-index: 4;
    border-radius: var(--a-radius);
    background: var(--g-bg-open);
    border: 1px solid var(--a-primary-ring);
    backdrop-filter: blur(20px) saturate(175%);
    -webkit-backdrop-filter: blur(20px) saturate(175%);
    box-shadow: var(--g-shadow-open);
  }

  :host([disabled]) .item-plate,
  :host(:state(disabled)) .item-plate {
    opacity: 0.44;
  }

  .trigger {
    width: 100%;
    min-height: var(--a-header-h);
    padding: 8px var(--a-pad-x);
    border: none;
    background: transparent;
    color: var(--g-text);
    font-family: var(--a-font);
    font-size: var(--a-title-size);
    letter-spacing: -0.01em;
    text-align: left;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: color 0.2s ease;
  }

  .trigger:hover:not(:disabled) .heading-text {
    color: var(--a-primary);
  }

  .trigger:focus-visible {
    outline: 2px solid var(--a-primary);
    outline-offset: -2px;
    border-radius: var(--a-radius);
  }

  .trigger:disabled {
    cursor: not-allowed;
  }

  .trigger-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1;
  }

  .meta-tag {
    font-family: var(--a-mono);
    font-size: 0.72rem;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
    color: var(--g-muted);
    flex-shrink: 0;
    transition: color 0.22s ease;
  }

  .meta-tag:empty {
    display: none;
  }

  :host([open]) .meta-tag {
    color: var(--a-primary);
  }

  .heading-text {
    line-height: 1.3;
    color: var(--g-text);
    transition: color 0.22s ease;
  }

  /* Kinetic Plus-to-Minus Optical Morph Reticle */
  .morph-icon {
    position: relative;
    width: 24px;
    height: 24px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--g-muted);
    transition: color 0.24s ease, background-color 0.24s ease;
  }

  :host([open]) .morph-icon {
    color: var(--a-primary);
    background: var(--a-primary-soft);
  }

  .bar {
    position: absolute;
    width: 11px;
    height: 1.5px;
    border-radius: 2px;
    background: currentColor;
    transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
  }

  .bar-v {
    transform: rotate(90deg);
  }

  :host([open]) .bar-v {
    transform: rotate(0deg) scaleX(0);
    opacity: 0;
  }

  :host([open]) .bar-h {
    transform: rotate(180deg);
  }

  .panel-clip {
    height: 0;
    overflow: hidden;
    will-change: height;
  }

  .panel-inner {
    padding: 2px var(--a-pad-x) 20px;
    will-change: transform, opacity, filter;
  }

  .panel-divider {
    height: 1px;
    background: var(--g-divider);
    margin-bottom: 14px;
  }

  @media (prefers-reduced-motion: reduce) {
    .item-plate, .bar, .morph-icon, .trigger, .meta-tag, .heading-text {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .item-plate,
    :host([data-variant="flush"][open]) .item-plate {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
  }
`;

const itemSheet = createSheet(ITEM_CSS);

/**
 * @tag ui-accordion-item
 * @summary Individual optical glass plate inside <ui-accordion>.
 *
 * @slot - Expandable body content.
 * @slot heading - Optional rich heading content (overrides the `heading` attribute).
 *
 * @attr {string} value - Unique identifier included in `ui-accordion-change` event details.
 * @attr {string} heading - Header label text.
 * @attr {string} meta - Optional leading monospace metadata (e.g. "01", "42 ms", "Awaiting").
 * @attr {boolean} open - Reflects whether the item is currently expanded.
 * @attr {boolean} disabled - Disables interaction and skips item during keyboard navigation.
 *
 * @prop {boolean} open - Gets or sets expanded state.
 * @prop {boolean} disabled - Gets or sets disabled state.
 * @prop {string} value - Gets or sets the item identifier.
 * @prop {string} heading - Gets or sets header label text.
 * @prop {string} meta - Gets or sets leading monospace metadata.
 *
 * @csspart item - Outer optical glass plate.
 * @csspart trigger - Header button element.
 * @csspart meta - Leading monospace metadata label.
 * @csspart heading - Heading text wrapper.
 * @csspart icon - Kinetic plus-to-minus morph icon.
 * @csspart panel - Collapsible ARIA region container.
 * @csspart content - Inner padded content container.
 */
export class UiAccordionItem extends HTMLElementBase {
  static get observedAttributes() {
    return ['open', 'heading', 'meta', 'disabled', 'value', 'data-variant'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

    this._uid = ++uidCounter;
    this._domBuilt = false;
    this._bound = false;
    this._glassEntry = null;
    this._heightTween = null;
    this._initialized = false;
  }

  get open() {
    return this.hasAttribute('open');
  }
  set open(val) {
    this.toggleAttribute('open', Boolean(val));
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }
  set disabled(val) {
    this.toggleAttribute('disabled', Boolean(val));
  }

  get value() {
    return this.getAttribute('value') || `item-${this._uid}`;
  }
  set value(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('value', String(val));
    else this.removeAttribute('value');
  }

  get heading() {
    return this.getAttribute('heading') || '';
  }
  set heading(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('heading', String(val));
    else this.removeAttribute('heading');
  }

  get meta() {
    return this.getAttribute('meta') || '';
  }
  set meta(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('meta', String(val));
    else this.removeAttribute('meta');
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, itemSheet, ITEM_CSS);

    const plate = document.createElement('div');
    plate.className = 'item-plate';
    plate.setAttribute('part', 'item');
    plate.innerHTML = `
      <button type="button" class="trigger" part="trigger" aria-expanded="false">
        <span class="trigger-left">
          <span class="meta-tag" part="meta"></span>
          <span class="heading-text" part="heading"><slot name="heading"></slot></span>
        </span>
        <span class="morph-icon" part="icon" aria-hidden="true">
          <span class="bar bar-h"></span>
          <span class="bar bar-v"></span>
        </span>
      </button>

      <div class="panel-clip" part="panel" role="region" hidden>
        <div class="panel-inner" part="content">
          <div class="panel-divider" aria-hidden="true"></div>
          <slot></slot>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(plate);

    this._plate = plate;
    this._trigger = plate.querySelector('.trigger');
    this._metaEl = plate.querySelector('.meta-tag');
    this._headingSlot = plate.querySelector('slot[name="heading"]');
    this._headingText = plate.querySelector('.heading-text');
    this._panelClip = plate.querySelector('.panel-clip');
    this._panelInner = plate.querySelector('.panel-inner');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['open', 'disabled', 'value', 'heading', 'meta']) {
      upgradeProperty(this, prop);
    }

    const triggerId = `ui-acc-trg-${this._uid}`;
    const panelId = `ui-acc-pnl-${this._uid}`;
    this._trigger.id = triggerId;
    this._trigger.setAttribute('aria-controls', panelId);
    this._panelClip.id = panelId;
    this._panelClip.setAttribute('aria-labelledby', triggerId);

    this._syncHeader();
    this._syncGlassRegistration();

    if (!this._bound) {
      this._bindEvents();
      this._headingSlot.addEventListener('slotchange', () => this._syncHeader());
      this._bound = true;
    }

    this._applyOpenState(false);
    this._initialized = true;
  }

  disconnectedCallback() {
    if (this._heightTween) {
      this._heightTween.kill();
      this._heightTween = null;
    }
    if (this._plate) {
      gsap.killTweensOf([this._plate, this._panelClip, this._panelInner]);
    }
    accordionGlass.unregister(this._glassEntry);
    this._glassEntry = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    if (name === 'heading' || name === 'meta' || name === 'disabled') {
      this._syncHeader();
    } else if (name === 'data-variant') {
      this._syncGlassRegistration();
      if (this._initialized) {
        gsap.set(this._plate, { scale: this._getRestingScale() });
        accordionGlass.schedule();
      }
    } else if (name === 'open' && this._initialized) {
      this._applyOpenState(true);
    }
  }

  _getRestingScale() {
    const isFlush = this.getAttribute('data-variant') === 'flush';
    return isFlush && this.open ? 1.016 : 1;
  }

  _syncGlassRegistration() {
    const isFlush = this.getAttribute('data-variant') === 'flush';
    const shouldTrack = !isFlush || this.open;

    if (!shouldTrack) {
      if (this._glassEntry) {
        accordionGlass.unregister(this._glassEntry);
        this._glassEntry = null;
      }
    } else if (!this._glassEntry && this.isConnected) {
      this._glassEntry = accordionGlass.register(this._plate, this);
      accordionGlass.setOpen(this._glassEntry, this.open);
    }
  }

  _syncHeader() {
    const hasSlottedHeading = this._headingSlot.assignedNodes({ flatten: true }).length > 0;
    if (!hasSlottedHeading) {
      this._headingText.textContent = this.heading;
    }
    this._metaEl.textContent = this.meta;
    this._trigger.disabled = this.disabled;

    if (this._internals?.states) {
      if (this.disabled) this._internals.states.add('disabled');
      else this._internals.states.delete('disabled');
    }
  }

  _bindEvents() {
    this._trigger.addEventListener('click', () => {
      if (this.disabled) return;
      this.dispatchEvent(
        new CustomEvent('ui-accordion-item-request', {
          bubbles: true,
          composed: true,
          detail: { item: this, value: this.value, nextOpen: !this.open }
        })
      );
    });

    this._plate.addEventListener('pointerenter', () => {
      if (this.disabled) return;
      if (this._glassEntry) accordionGlass.setHover(this._glassEntry, true);
      this.dispatchEvent(
        new CustomEvent('ui-accordion-item-hover', {
          bubbles: true,
          composed: true,
          detail: { item: this }
        })
      );
    });

    this._plate.addEventListener('pointermove', (e) => {
      if (this.disabled || !this._glassEntry) return;
      const rect = this._plate.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, 1.0 - (e.clientY - rect.top) / rect.height));
        accordionGlass.setPointer(this._glassEntry, nx, ny);
      }
    });

    this._plate.addEventListener('pointerleave', () => {
      if (this._glassEntry) {
        accordionGlass.setHover(this._glassEntry, false);
        accordionGlass.setPointer(this._glassEntry, 0.5, 0.72);
      }
    });

    // Subtle tactile press detent that respects open elevation scale
    this._trigger.addEventListener('pointerdown', () => {
      if (this.disabled || prefersReducedMotion()) return;
      const rest = this._getRestingScale();
      gsap.to(this._plate, {
        scale: rest - 0.008,
        duration: 0.1 / getMotionSpeed(this),
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: accordionGlass.scheduleSync
      });
    });

    const cancelDetent = () => {
      if (prefersReducedMotion()) return;
      gsap.to(this._plate, {
        scale: this._getRestingScale(),
        duration: 0.34 / getMotionSpeed(this),
        ease: 'expo.out',
        overwrite: 'auto',
        onUpdate: accordionGlass.scheduleSync
      });
    };

    this._trigger.addEventListener('pointercancel', cancelDetent);
    this._trigger.addEventListener('pointerleave', cancelDetent);
  }

  /** Programmatically focus this item's header button. */
  focusTrigger() {
    if (this._trigger) this._trigger.focus();
  }

  _applyOpenState(animate = true) {
    const isOpen = this.open;
    this._trigger.setAttribute('aria-expanded', String(isOpen));

    if (this._internals?.states) {
      if (isOpen) this._internals.states.add('open');
      else this._internals.states.delete('open');
    }

    this._syncGlassRegistration();

    if (this._glassEntry) {
      accordionGlass.setOpen(this._glassEntry, isOpen);
    }

    if (this._heightTween) this._heightTween.kill();
    gsap.killTweensOf([this._plate, this._panelClip, this._panelInner]);

    const speed = getMotionSpeed(this);
    const targetScale = this._getRestingScale();

    if (!animate || prefersReducedMotion()) {
      gsap.set(this._plate, { scale: targetScale });
      if (isOpen) {
        this._panelClip.hidden = false;
        gsap.set(this._panelClip, { height: 'auto' });
        gsap.set(this._panelInner, { opacity: 1, y: 0, filter: 'blur(0px)' });
      } else {
        gsap.set(this._panelClip, { height: 0 });
        this._panelClip.hidden = true;
      }
      accordionGlass.schedule();
      return;
    }

    if (isOpen) {
      this._panelClip.hidden = false;
      const startH = this._panelClip.getBoundingClientRect().height;
      gsap.set(this._panelClip, { height: 'auto' });
      const targetH = this._panelClip.getBoundingClientRect().height;
      gsap.set(this._panelClip, { height: startH });

      const tl = gsap.timeline({
        onUpdate: accordionGlass.scheduleSync,
        onComplete: () => {
          if (this.open) gsap.set(this._panelClip, { height: 'auto' });
          accordionGlass.scheduleSync();
        }
      });
      this._heightTween = tl;

      // Elevate smoothly from frame 0 in lockstep with height unfolding
      tl.to(
        this._plate,
        {
          scale: targetScale,
          duration: 0.48 / speed,
          ease: 'expo.out',
          force3D: true
        },
        0
      );

      tl.to(
        this._panelClip,
        {
          height: targetH,
          duration: 0.48 / speed,
          ease: 'expo.out'
        },
        0
      );

      // Optical Focus-In: subtle unblur + crisp settle
      tl.fromTo(
        this._panelInner,
        { opacity: 0, y: -10, filter: 'blur(4px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.38 / speed,
          delay: 0.05 / speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter'
        },
        0
      );

      accordionGlass.pulseSweep(this._glassEntry, 0.58 / speed);
    } else {
      const curH = this._panelClip.getBoundingClientRect().height;
      gsap.set(this._panelClip, { height: curH });

      const tl = gsap.timeline({
        onUpdate: accordionGlass.scheduleSync,
        onComplete: () => {
          if (!this.open) this._panelClip.hidden = true;
          accordionGlass.scheduleSync();
        }
      });
      this._heightTween = tl;

      // Settle smoothly back into the stack in lockstep with collapse
      tl.to(
        this._plate,
        {
          scale: targetScale,
          duration: 0.38 / speed,
          ease: 'expo.out',
          force3D: true
        },
        0
      );

      tl.to(
        this._panelInner,
        {
          opacity: 0,
          y: -6,
          filter: 'blur(2px)',
          duration: 0.16 / speed,
          ease: 'power2.in'
        },
        0
      );

      tl.to(
        this._panelClip,
        {
          height: 0,
          duration: 0.34 / speed,
          ease: 'expo.out'
        },
        0.03 / speed
      );
    }
  }
}

// ============================================================================
// 3. <ui-accordion> — MASTER OPTICAL SPLIT-DECK / FLUSH STACK ORCHESTRATOR
// ============================================================================

const ACCORDION_CSS = /* css */ `
  ${controlSizes}

  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;

    --_acc-radius: var(--ui-accordion-radius, var(--_ui-radius));
    --_acc-header-h: var(--ui-accordion-header-height, var(--_ui-height));
    --_acc-pad-x: var(--ui-accordion-pad-x, 18px);
    --_acc-title-size: var(--ui-accordion-title-size, var(--_ui-font-size));

    --_acc-primary: var(--ui-primary, oklch(0.479254 0.201039 271.0724));
    --_acc-primary-soft: var(--ui-primary-soft, color-mix(in oklch, var(--_acc-primary) 12%, transparent));

    --g-flush-bg: linear-gradient(
      180deg,
      oklch(1 0 0 / 0.78) 0%,
      oklch(0.972 0.004 250 / 0.64) 100%
    );
    --g-flush-border: oklch(0.185 0.020 260 / 0.11);
    --g-flush-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.94),
      0 10px 28px -12px oklch(0.185 0.020 260 / 0.12);
  }

  :host([size="sm"]) { --_acc-pad-x: var(--ui-accordion-pad-x, 14px); }
  :host([size="md"]) { --_acc-pad-x: var(--ui-accordion-pad-x, 18px); }
  :host([size="lg"]) { --_acc-pad-x: var(--ui-accordion-pad-x, 22px); }

  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --_acc-primary: var(--ui-primary, oklch(0.668762 0.174564 266.802));
    --g-flush-bg: linear-gradient(
      180deg,
      oklch(0.18 0.008 260 / 0.76) 0%,
      oklch(0.13 0.008 260 / 0.66) 100%
    );
    --g-flush-border: oklch(1 0 0 / 0.11);
    --g-flush-shadow:
      inset 0 1px 0 oklch(1 0 0 / 0.14),
      0 14px 34px -12px oklch(0 0 0 / 0.65);
  }

  .stack {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
  }

  /* Magnetic Optical Hover Highlight (glides smoothly behind closed rows) */
  .hover-glide {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 0;
    border-radius: var(--_acc-radius);
    background: var(--_acc-primary-soft);
    opacity: 0;
    pointer-events: none;
    z-index: 0;
    will-change: transform, height, opacity;
  }

  :host([variant="flush"]) .hover-glide {
    border-radius: 0;
  }

  :host([variant="flush"]) .stack {
    gap: 0;
    border-radius: var(--_acc-radius);
    background: var(--g-flush-bg);
    border: 1px solid var(--g-flush-border);
    backdrop-filter: blur(18px) saturate(165%);
    -webkit-backdrop-filter: blur(18px) saturate(165%);
    box-shadow: var(--g-flush-shadow);
    overflow: visible;
  }

  @media (prefers-reduced-motion: reduce) {
    .hover-glide {
      display: none;
    }
  }

  @media (forced-colors: active) {
    .hover-glide {
      display: none;
    }
    :host([variant="flush"]) .stack {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 1px solid CanvasText;
    }
  }
`;

const accordionSheet = createSheet(ACCORDION_CSS);

/**
 * @tag ui-accordion
 * @summary Optical Split-Deck & Elevated Flush Stack Accordion orchestrator.
 *
 * @slot - Accepts <ui-accordion-item> child elements.
 *
 * @attr {'separated'|'flush'} variant - Visual layout mode (default: 'separated').
 * @attr {'sm'|'md'|'lg'} size - Shared control density & typography tier: 38px / 46px / 54px (default: 'md').
 * @attr {boolean} multiple - Allows multiple items to remain expanded simultaneously.
 * @attr {number|string} speed - GSAP motion speed multiplier (default: inherits `--ui-motion-speed` or 0.8).
 *
 * @prop {'separated'|'flush'} variant - Gets or sets the layout variant.
 * @prop {'sm'|'md'|'lg'} size - Gets or sets the size tier.
 * @prop {boolean} multiple - Gets or sets multi-expand mode.
 * @prop {string} speed - Gets or sets the motion speed override attribute.
 * @prop {UiAccordionItem[]} items - Returns direct child <ui-accordion-item> elements.
 *
 * @fires {CustomEvent<{accordionId: string, value: string, open: boolean, openValues: string[]}>} ui-accordion-change - Fired whenever an item is expanded or collapsed.
 *
 * @csspart base - Outer accordion stack container.
 *
 * @cssprop [--ui-primary=oklch(0.479254 0.201039 271.0724)] - Primary Iris/Sapphire OKLCH accent token.
 * @cssprop [--ui-primary-soft] - Soft hover highlight tint.
 * @cssprop [--ui-primary-ring] - Active plate border ring tint.
 * @cssprop [--ui-accordion-radius] - Corner radius of plates and flush container (defaults to `--_ui-radius`).
 * @cssprop [--ui-accordion-header-height] - Minimum header button height (defaults to `--_ui-height`: 38 / 46 / 54px).
 * @cssprop [--ui-accordion-title-size] - Trigger title font size (defaults to `--_ui-font-size`).
 * @cssprop [--ui-motion-speed=0.8] - GSAP animation speed multiplier.
 */
export class UiAccordion extends HTMLElementBase {
  static get observedAttributes() {
    return ['variant', 'multiple', 'size', 'speed'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._domBuilt = false;
    this._bound = false;
  }

  get variant() {
    return this.getAttribute('variant') === 'flush' ? 'flush' : 'separated';
  }
  set variant(val) {
    this.setAttribute('variant', val === 'flush' ? 'flush' : 'separated');
  }

  get size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }
  set size(val) {
    this.setAttribute('size', val === 'sm' || val === 'lg' ? val : 'md');
  }

  get multiple() {
    return this.hasAttribute('multiple');
  }
  set multiple(val) {
    this.toggleAttribute('multiple', Boolean(val));
  }

  get speed() {
    return this.getAttribute('speed') || '';
  }
  set speed(val) {
    if (val !== null && val !== undefined && val !== '') this.setAttribute('speed', String(val));
    else this.removeAttribute('speed');
  }

  get items() {
    return Array.from(this.querySelectorAll(':scope > ui-accordion-item'));
  }

  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, accordionSheet, ACCORDION_CSS);

    const stack = document.createElement('div');
    stack.className = 'stack';
    stack.setAttribute('part', 'base');
    stack.innerHTML = `
      <div class="hover-glide" aria-hidden="true"></div>
      <slot></slot>
    `;

    this.shadowRoot.appendChild(stack);
    this._stack = stack;
    this._hoverGlide = stack.querySelector('.hover-glide');
    this._slot = stack.querySelector('slot');
    this._domBuilt = true;
  }

  connectedCallback() {
    this._buildDom();

    for (const prop of ['variant', 'size', 'multiple', 'speed']) {
      upgradeProperty(this, prop);
    }

    this._syncStates();
    this._syncChildrenVariant();
    this._syncFocusDimming();

    if (!this._bound) {
      this._bindEvents();
      this._bound = true;
    }
  }

  disconnectedCallback() {
    if (this._hoverGlide) {
      gsap.killTweensOf(this._hoverGlide);
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._domBuilt) return;
    this._syncStates();
    if (name === 'variant') {
      this._syncChildrenVariant();
      accordionGlass.schedule();
    } else if (name === 'size') {
      accordionGlass.schedule();
    }
  }

  _syncStates() {
    if (!this._internals?.states) return;
    const st = this._internals.states;
    const set = (k, on) => (on ? st.add(k) : st.delete(k));
    set('flush', this.variant === 'flush');
    set('multiple', this.multiple);
  }

  _bindEvents() {
    this._slot.addEventListener('slotchange', () => {
      this._syncChildrenVariant();
      this._syncFocusDimming();
    });

    // Magnetic Optical Hover Glide across closed accordion items
    this.addEventListener('ui-accordion-item-hover', (e) => {
      e.stopPropagation();
      const item = e.detail?.item;
      if (!item || item.disabled || item.open) {
        this._hideHoverGlide();
        return;
      }
      this._moveHoverGlide(item);
    });

    this._stack.addEventListener('pointerleave', () => this._hideHoverGlide());

    this.addEventListener('ui-accordion-item-request', (e) => {
      e.stopPropagation();
      const { item, value, nextOpen } = e.detail;
      if (!this.multiple && nextOpen) {
        this.items.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
      item.open = nextOpen;
      this._hideHoverGlide();
      this._syncFocusDimming();

      this.dispatchEvent(
        new CustomEvent('ui-accordion-change', {
          bubbles: true,
          composed: true,
          detail: {
            accordionId: this.id || '',
            value,
            open: nextOpen,
            openValues: this.items.filter((i) => i.open).map((i) => i.value)
          }
        })
      );
    });

    // Full WAI-ARIA Keyboard Navigation (ArrowUp, ArrowDown, Home, End)
    this.addEventListener('keydown', (e) => {
      const enabled = this.items.filter((i) => !i.disabled);
      if (!enabled.length) return;

      const path = e.composedPath ? e.composedPath() : [];
      const activeItem =
        path.find((el) => el instanceof Element && el.tagName === 'UI-ACCORDION-ITEM') ||
        (e.target instanceof Element ? e.target.closest('ui-accordion-item') : null);
      const curIdx = enabled.indexOf(activeItem);
      if (curIdx < 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        enabled[(curIdx + 1) % enabled.length].focusTrigger();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        enabled[(curIdx - 1 + enabled.length) % enabled.length].focusTrigger();
      } else if (e.key === 'Home') {
        e.preventDefault();
        enabled[0].focusTrigger();
      } else if (e.key === 'End') {
        e.preventDefault();
        enabled[enabled.length - 1].focusTrigger();
      }
    });
  }

  _syncChildrenVariant() {
    const v = this.variant;
    this.items.forEach((item) => item.setAttribute('data-variant', v));
  }

  _syncFocusDimming() {
    const anyOpen = this.items.some((i) => i.open);
    this.items.forEach((item) => {
      const shouldDim = anyOpen && !item.open && !item.disabled;
      if (shouldDim) item.setAttribute('data-dimmed', 'true');
      else item.removeAttribute('data-dimmed');
    });
  }

  _moveHoverGlide(item) {
    if (!this._hoverGlide || prefersReducedMotion()) return;
    const stackRect = this._stack.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.height <= 0) return;

    const y = itemRect.top - stackRect.top;
    const h = itemRect.height;
    const speed = getMotionSpeed(this);
    const isVisible = parseFloat(getComputedStyle(this._hoverGlide).opacity) > 0.05;

    if (!isVisible) {
      gsap.set(this._hoverGlide, { y, height: h });
      gsap.to(this._hoverGlide, {
        opacity: 0.72,
        duration: 0.22 / speed,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    } else {
      gsap.to(this._hoverGlide, {
        y,
        height: h,
        opacity: 0.72,
        duration: 0.32 / speed,
        ease: 'expo.out',
        overwrite: 'auto'
      });
    }
  }

  _hideHoverGlide() {
    if (!this._hoverGlide) return;
    gsap.to(this._hoverGlide, {
      opacity: 0,
      duration: 0.2 / getMotionSpeed(this),
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }
}

// ============================================================================
// 4. SAFE CUSTOM ELEMENT REGISTRATION
// ============================================================================

if (isBrowser && 'customElements' in window) {
  if (!customElements.get('ui-accordion-item')) {
    customElements.define('ui-accordion-item', UiAccordionItem);
  }
  if (!customElements.get('ui-accordion')) {
    customElements.define('ui-accordion', UiAccordion);
  }
}
