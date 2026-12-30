/**
 * @file core-dom.js
 * @description Lightweight SSR-safe DOM, CSSOM, token, and motion helpers for Silica UI.
 * Kept dependency-free so simple primitives and patterns stay small.
 */

import {
  PRIMITIVES_TOKEN_BODY,
  SEMANTIC_TOKEN_BODY,
  SHADOW_TOKENS_CSS,
  LIGHT_THEME_VARS_CSS,
  DARK_THEME_VARS_CSS,
  ATELIER_THEME_VARS_CSS,
  NOCTURNE_THEME_VARS_CSS
} from '../tokens/tokens.js';

export const HTMLElementBase = globalThis.HTMLElement ?? class { };
export const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

export const prefersReducedMotion = () =>
  isBrowser &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;

export const upgradeProperty = (el, prop) => {
  if (Object.prototype.hasOwnProperty.call(el, prop)) {
    const value = el[prop];
    delete el[prop];
    el[prop] = value;
  }
};

const themedDocs = new WeakSet();
export const ensureThemeTokens = (doc) => {
  if (!isBrowser || !doc || themedDocs.has(doc)) return;
  if (doc.querySelector?.('style[data-spatial-glass-theme]')) {
    themedDocs.add(doc);
    return;
  }
  const style = doc.createElement('style');
  style.setAttribute('data-spatial-glass-theme', '');
  style.textContent = [
    `:where(:root) {\n${PRIMITIVES_TOKEN_BODY}\n${LIGHT_THEME_VARS_CSS}\n}`,
    `:where(:root, [data-theme]) {\n${SEMANTIC_TOKEN_BODY}\n}`,
    `:where([data-theme="light"]) {\n${LIGHT_THEME_VARS_CSS}\n}`,
    `:where([data-theme="dark"]) {\n${DARK_THEME_VARS_CSS}\n}`,
    `:where([data-theme="atelier"]) {\n${ATELIER_THEME_VARS_CSS}\n}`,
    `:where([data-theme="nocturne"]) {\n${NOCTURNE_THEME_VARS_CSS}\n}`
  ].join('\n');
  (doc.head || doc.documentElement)?.appendChild(style);
  themedDocs.add(doc);
};

export const SILICA_THEMES = Object.freeze(['light', 'dark', 'atelier', 'nocturne']);

/**
 * Sets the global Silica UI theme on `document.documentElement` (or a given root element).
 * Pass `'light' | 'dark' | 'atelier' | 'nocturne'`, or `'system'` to follow `prefers-color-scheme`.
 *
 * @param {'light' | 'dark' | 'atelier' | 'nocturne' | 'system'} theme
 * @param {HTMLElement | Document} [target]
 * @returns {'light' | 'dark' | 'atelier' | 'nocturne'}
 */
export const setTheme = (theme = 'light', target = isBrowser ? document : null) => {
  const doc = target?.ownerDocument || (target?.nodeType === 9 ? target : isBrowser ? document : null);
  const el = target?.nodeType === 9 ? target.documentElement : (target || doc?.documentElement);
  let resolved = String(theme || 'light').toLowerCase();
  if (resolved === 'system') {
    const prefersDark = isBrowser && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-color-scheme: dark)').matches;
    resolved = prefersDark ? 'dark' : 'light';
  }
  if (!SILICA_THEMES.includes(resolved)) resolved = 'light';
  if (doc) ensureThemeTokens(doc);
  if (el && typeof el.setAttribute === 'function') {
    el.setAttribute('data-theme', resolved);
  }
  return resolved;
};

/**
 * Returns the active Silica UI theme from `document.documentElement` (or a given root element).
 *
 * @param {HTMLElement | Document} [target]
 * @returns {'light' | 'dark' | 'atelier' | 'nocturne'}
 */
export const getTheme = (target = isBrowser ? document : null) => {
  const el = target?.nodeType === 9 ? target.documentElement : (target || (isBrowser ? document.documentElement : null));
  const raw = (el?.getAttribute?.('data-theme') || '').toLowerCase();
  return SILICA_THEMES.includes(raw) ? raw : 'light';
};

/**
 * Toggles between light and dark themes (preserving warm mineral pair: atelier <-> nocturne).
 *
 * @param {HTMLElement | Document} [target]
 * @returns {'light' | 'dark' | 'atelier' | 'nocturne'}
 */
export const toggleTheme = (target = isBrowser ? document : null) => {
  const current = getTheme(target);
  const next = current === 'dark' ? 'light'
    : current === 'light' ? 'dark'
    : current === 'nocturne' ? 'atelier'
    : 'nocturne';
  return setTheme(next, target);
};

export const createSheet = (cssText) => ({ cssText, documents: new WeakMap() });

export const applyStyles = (root, descriptor, cssText) => {
  const doc = root.host.ownerDocument;
  ensureThemeTokens(doc);
  if (root.querySelector('style[data-spatial-glass]') || root.adoptedStyleSheets?.length) return;
  try {
    if (!descriptor.documents.has(doc)) {
      const sheet = new doc.defaultView.CSSStyleSheet();
      sheet.replaceSync(cssText);
      descriptor.documents.set(doc, sheet);
    }
    root.adoptedStyleSheets = [descriptor.documents.get(doc)];
  } catch {
    const style = doc.createElement('style');
    style.setAttribute('data-spatial-glass', '');
    style.textContent = cssText;
    root.prepend(style);
  }
};

export const SPATIAL_GLASS_TOKENS = /* css */ `
  ${SHADOW_TOKENS_CSS}
  :host {
    --_sil-font: var(--sil-font-family-sans);
    --_glass-blur: var(--sil-glass-backdrop-filter);

    --c-primary: var(--sil-color-action-primary);
    --c-primary-soft: var(--sil-color-action-primary-soft);
    --c-primary-ring: var(--sil-color-action-primary-ring);

    --g-text: var(--sil-color-text-primary);
    --g-muted: var(--sil-color-text-muted);
    --g-bg: var(--sil-color-surface-glass);
    --g-border: var(--sil-color-border-subtle);
    --g-divider: var(--sil-color-divider);
    --g-recess: var(--sil-color-surface-recessed);
    --g-shadow: var(--sil-shadow-glass);
    --g-shadow-hover: var(--sil-shadow-glass-hover);
    --g-hover: var(--sil-color-action-hover);
  }
`;

export const RAISED_CONTOUR_CSS = /* css */ `
  .raised-layer {
    position: relative;
    isolation: isolate;
    background: var(--sil-raised);
    border: 1px solid var(--sil-overlay-edge);
    border-radius: 13px 5px 13px 5px;
    box-shadow: var(--sil-overlay-shadow);
    overflow: visible;
  }

  .raised-layer::before,
  .raised-layer::after {
    display: none;
  }

  .contour-light {
    display: none;
  }

  :host([solid-edges]) .raised-layer,
  :host-context(.solid-edges) .raised-layer {
    border-color: var(--sil-edge-solid);
  }

  @media (forced-colors: active) {
    .raised-layer {
      border: 1px solid CanvasText;
    }
  }
`;
