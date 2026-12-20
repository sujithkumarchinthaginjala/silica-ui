/**
 * @file spatial-glass.js
 * @description Core Silica / Contour design system utilities, CSS tokens,
 * raised-layer translucent perimeter membrane & contour-light primitives,
 * SSR-safe DOM/CSSOM helpers, and non-breaking SpatialGlassEngine adapter.
 */

import {
  isBrowser,
  ensureThemeTokens,
  SILICA_THEMES,
  setTheme,
  getTheme,
  toggleTheme,
  vec2,
  vec4,
  HTMLElementBase,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  createSheet,
  applyStyles,
  parseCssColorToRGB,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS,
  SPATIAL_VERTEX_SHADER,
  SPATIAL_GLSL_SDF,
  SPATIAL_CONTOUR_FRAGMENT_SHADER,
} from './core-dom.js';

export {
  vec2,
  vec4,
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  upgradeProperty,
  ensureThemeTokens,
  SILICA_THEMES,
  setTheme,
  getTheme,
  toggleTheme,
  createSheet,
  applyStyles,
  parseCssColorToRGB,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS,
  SPATIAL_VERTEX_SHADER,
  SPATIAL_GLSL_SDF,
  SPATIAL_CONTOUR_FRAGMENT_SHADER,
};

// ============================================================================
// NON-BREAKING ENGINE ADAPTER (MATTE CSS ARCHITECTURE — NO SHINE OVERLAYS)
// ============================================================================

export class SpatialGlassEngine {
  constructor({ id = 'sil-spatial-glass-surface', layer = 'surface', zIndex = '60', canvas = null, ownsCanvas = !canvas } = {}) {
    this.canvasId = id;
    this.layer = layer;
    this.zIndex = zIndex;
    this._customCanvas = canvas;
    this.ownsCanvas = ownsCanvas;
    this.canvas = null;
    this.renderer = null;
    this.camera = null;
    this.geometry = null;
    this.entries = new Set();
    this.available = false;
    this.isDark = false;
    this.themeObserver = null;

    this.schedule = () => { };
    this.scheduleSync = () => { };
  }

  init() {
    if (!isBrowser) return false;
    ensureThemeTokens(document);
    this._syncTheme();
    if (!this.themeObserver) {
      this.themeObserver = new MutationObserver(() => this._syncTheme());
      this.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
      if (document.body) {
        this.themeObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ['data-theme']
        });
      }
    }
    this.available = false;
    return false;
  }

  _syncTheme() {
    if (!isBrowser) return;
    const theme =
      document.documentElement.getAttribute('data-theme') ||
      document.body?.getAttribute('data-theme');
    this.isDark = theme === 'dark' || theme === 'nocturne';
  }

  register() {
    this.init();
    return null;
  }

    unregister(entry) {
      if (entry) {
        this.entries.delete(entry);
      }
    }

      animate() {
        return null;
      }

        fromTo() {
          return null;
        }

        invalidateAccent() { }

        destroy() {
          if (this.themeObserver) {
            this.themeObserver.disconnect();
            this.themeObserver = null;
          }
          this.entries.clear();
          this.available = false;
        }

        _render() { }
      }

      const LAYERS = {
        surface: { id: 'sil-spatial-glass-surface', layer: 'surface', zIndex: '60' },
        overlay: { id: 'sil-spatial-glass-overlay', layer: 'overlay', zIndex: '1200' }
      };

      const engines = new Map();

      export function getSpatialGlassEngine(layer = 'surface') {
        if (!isBrowser) return null;
        const key = LAYERS[layer] ? layer : 'surface';
        if (!engines.has(key)) {
          engines.set(key, new SpatialGlassEngine(LAYERS[key]));
        }
        return engines.get(key);
      }
