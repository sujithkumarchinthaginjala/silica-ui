/**
 * @file notify-glass.js
 * @description Shared optical glass telemetry styles, fragment shader, and
 * notification-level WebGL effects (<ui-toast> and <ui-snackbar>), powered by
 * the unified SpatialGlassEngine core in ./spatial-glass.js.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { controlSizes } from './control-sizes.js';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  SPATIAL_GLSL_SDF,
  getSpatialGlassEngine
} from './spatial-glass.js';

export {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  createSheet,
  applyStyles
};

// Shared Optical Glass Tokens & Semantic Accents (identical across Toast & Snackbar)
export const NOTIFY_GLASS_TOKENS = /* css */ `
  ${controlSizes}
  ${SPATIAL_GLASS_TOKENS}

  :host {
    --_notify-font: var(--_ui-font);

    --accent-color: var(--ui-info, var(--c-primary));
    --accent-soft: var(--ui-info-soft, var(--ui-primary-soft, color-mix(in oklch, var(--accent-color) 12%, transparent)));
    --accent-ring: var(--ui-info-ring, var(--ui-primary-ring, color-mix(in oklch, var(--accent-color) 34%, transparent)));
  }

  :host([variant="success"]) {
    --accent-color: var(--ui-success, oklch(0.56 0.15 152));
  }

  :host([variant="warning"]) {
    --accent-color: var(--ui-warning, oklch(0.68 0.16 68));
  }

  :host([variant="error"]) {
    --accent-color: var(--ui-danger, oklch(0.58 0.21 25));
  }

  :host-context([data-theme="dark"]),
  :host-context(.dark) {
    --accent-color: var(--ui-info, var(--c-primary));
  }

  :host-context([data-theme="dark"]):host([variant="success"]),
  :host-context(.dark):host([variant="success"]) {
    --accent-color: var(--ui-success, oklch(0.75 0.15 158));
  }

  :host-context([data-theme="dark"]):host([variant="warning"]),
  :host-context(.dark):host([variant="warning"]) {
    --accent-color: var(--ui-warning, oklch(0.80 0.16 78));
  }

  :host-context([data-theme="dark"]):host([variant="error"]),
  :host-context(.dark):host([variant="error"]) {
    --accent-color: var(--ui-danger, oklch(0.70 0.19 25));
  }
`;

// Notification-level WebGL Fragment Shader (shared identically by Toast & Snackbar)
const NOTIFY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIsDark;
  uniform float uOpacity;
  uniform float uHover;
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

    // Hardware-grade Fresnel edge bevel
    float edgeRim = smoothstep(-2.2, -0.25, d);
    float innerBevel = smoothstep(-8.0, -0.8, d);
    float topMask = smoothstep(0.26, 1.0, vUv.y);
    float bottomMask = smoothstep(0.42, 0.0, vUv.y);

    // Curved upper-half studio gloss reflection on hover
    float curveY = 0.54 + 0.06 * sin(vUv.x * 3.14159);
    float glossBand = smoothstep(curveY - 0.04, curveY + 0.18, vUv.y);
    float glossFadeTop = smoothstep(1.0, 0.72, vUv.y);
    float glossCoat = glossBand * (0.55 + 0.45 * glossFadeTop) * uHover;

    // Pointer-reactive internal specular sheen
    float sheenDist = length((vUv - vec2(uPointer.x, 0.85)) * vec2(1.0, 2.2));
    float internalSheen = exp(-sheenDist * 2.4) * uHover;

    // Directional specular refraction sweep
    float slant = (vUv.y - 0.5) * 0.14;
    float scanBand = exp(-pow((vUv.x + slant - uSweepPos) * 5.2, 2.0));
    float sweepLight = scanBand * uSweep;
    float rimBoost = edgeRim * uSweep * 0.35;

    vec3 baseCol = uIsDark > 0.5 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 1.0, 1.0);
    vec3 col = mix(baseCol, uAccent, 0.14 + sweepLight * 0.28 + internalSheen * 0.12);

    float alpha = 0.0;
    if (uIsDark > 0.5) {
      alpha =
        edgeRim * (0.28 * topMask + 0.07 * bottomMask) +
        innerBevel * (0.065 * topMask + 0.03 * bottomMask) +
        glossCoat * 0.085 +
        internalSheen * 0.07 +
        sweepLight * 0.28 +
        rimBoost * 0.45;
    } else {
      alpha =
        edgeRim * (0.56 * topMask + 0.15 * bottomMask) +
        innerBevel * (0.12 * topMask + 0.04 * bottomMask) +
        glossCoat * 0.22 +
        internalSheen * 0.13 +
        sweepLight * 0.40 +
        rimBoost * 0.55;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.90) * mask * uOpacity);
  }
`;

// Notification-level WebGL animation/effect adapter bound to core SpatialGlassEngine('overlay')
export const glassEngine = {
  _core() {
    return getSpatialGlassEngine('overlay');
  },

  schedule: () => getSpatialGlassEngine('overlay')?.schedule(),

  scheduleSync: () => getSpatialGlassEngine('overlay')?.scheduleSync(),

  register(element, hostEl) {
    const core = this._core();
    if (!core || !element) return null;
    return core.register(element, {
      host: hostEl || element,
      fragmentShader: NOTIFY_FRAGMENT_SHADER,
      defaultRadius: 11,
      minSize: 4,
      accentProps: ['--accent-color', '--ui-primary'],
      uniforms: () => ({
        uResolution: { value: new THREE.Vector2(340, 46) },
        uHover: { value: 0.0 },
        uSweep: { value: 0.0 },
        uSweepPos: { value: -0.2 },
        uPointer: { value: new THREE.Vector2(0.5, 0.72) }
      })
    });
  },

  unregister(entry) {
    if (!entry) return;
    const u = entry.material.uniforms;
    entry.engine.unregister(entry, [u.uHover, u.uSweep, u.uSweepPos, u.uPointer.value]);
  },

  setHover(entry, isHovered) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uHover, {
      value: isHovered ? 1.0 : 0.0,
      duration: 0.3,
      ease: 'power2.out'
    });
  },

  setPointer(entry, normX, normY) {
    if (!entry || prefersReducedMotion()) return;
    entry.engine.animate(entry, entry.material.uniforms.uPointer.value, {
      x: normX,
      y: normY,
      duration: 0.28,
      ease: 'power2.out'
    });
  },

  pulseSweep(entry, duration = 0.52) {
    if (!entry || prefersReducedMotion()) return;
    const u = entry.material.uniforms;
    gsap.killTweensOf([u.uSweep, u.uSweepPos]);
    u.uSweepPos.value = -0.18;

    entry.engine.animate(entry, u.uSweepPos, {
      value: 1.18,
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
