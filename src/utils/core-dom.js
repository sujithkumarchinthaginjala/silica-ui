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
    `:where(:root) {\n${SEMANTIC_TOKEN_BODY}\n}`,
    `:where(:root[data-theme="light"]) {\n${LIGHT_THEME_VARS_CSS}\n}`,
    `:where(:root[data-theme="dark"]) {\n${DARK_THEME_VARS_CSS}\n}`,
    `:where(:root[data-theme="atelier"]) {\n${ATELIER_THEME_VARS_CSS}\n}`,
    `:where(:root[data-theme="nocturne"]) {\n${NOCTURNE_THEME_VARS_CSS}\n}`
  ].join('\n');
  (doc.head || doc.documentElement)?.appendChild(style);
  themedDocs.add(doc);
};

export const SILICA_THEMES = Object.freeze(['light', 'dark', 'atelier', 'nocturne']);
export const SILICA_THEME_PREFERENCES = Object.freeze(['system', 'light', 'dark', 'atelier', 'nocturne']);

const activeControllers = new WeakMap();
let applyingInternally = false;

const normalizePreference = (value, fallback = null) => {
  if (typeof value !== 'string') return fallback;
  const normalized = value.trim().toLowerCase();
  return SILICA_THEME_PREFERENCES.includes(normalized) ? normalized : fallback;
};

const getWindowForDocument = (doc) => doc?.defaultView || (isBrowser ? window : null);

export const getSystemPrefersDark = (doc = isBrowser ? document : null) => {
  const win = getWindowForDocument(doc);
  if (!win || typeof win.matchMedia !== 'function') return false;
  try {
    return Boolean(win.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch {
    return false;
  }
};

export const resolveThemePreference = (preference = 'system', prefersDark = false) => {
  const normalized = normalizePreference(preference, 'light');
  if (normalized === 'system') return prefersDark ? 'dark' : 'light';
  return normalized;
};

const themeColorScheme = (theme) => (theme === 'dark' || theme === 'nocturne' ? 'dark' : 'light');

const getSafeStorage = (win) => {
  try {
    return win?.localStorage || null;
  } catch {
    return null;
  }
};

const readStoredPreference = (storageKey, win) => {
  if (typeof storageKey !== 'string' || !storageKey) return null;
  const storage = getSafeStorage(win);
  if (!storage) return null;
  try {
    return normalizePreference(storage.getItem(storageKey), null);
  } catch {
    return null;
  }
};

const writeStoredPreference = (storageKey, preference, win) => {
  if (typeof storageKey !== 'string' || !storageKey) return;
  const storage = getSafeStorage(win);
  if (!storage) return;
  try {
    if (storage.getItem(storageKey) !== preference) {
      storage.setItem(storageKey, preference);
    }
  } catch {
    // Ignore storage quota or blocked-storage errors.
  }
};

const applyRootTheme = (resolved, doc) => {
  if (!doc) return;
  const el = doc.documentElement;
  ensureThemeTokens(doc);
  if (!el || typeof el.setAttribute !== 'function') return;
  if (el.getAttribute('data-theme') !== resolved) {
    el.setAttribute('data-theme', resolved);
  }
  const scheme = themeColorScheme(resolved);
  if (el.style && el.style.colorScheme !== scheme) {
    el.style.colorScheme = scheme;
  }
};

const createSsrThemeController = (defaultPreference) => {
  const pref = normalizePreference(defaultPreference, 'system');
  return {
    set(next) {
      const normalized = normalizePreference(next, pref);
      return resolveThemePreference(normalized, false);
    },
    getPreference() { return pref; },
    getTheme() { return resolveThemePreference(pref, false); },
    subscribe() { return () => {}; },
    destroy() {}
  };
};

/**
 * Returns the active app-wide theme controller for the given document, if initialized via `setupTheme()`.
 *
 * @param {Document | null} [doc]
 * @returns {import('../types/core.js').ThemeController | null}
 */
export const getThemeController = (doc = isBrowser ? document : null) => {
  if (!isBrowser || !doc) return null;
  return activeControllers.get(doc) || null;
};

/**
 * Initializes (or reconfigures) the single active app-wide theme controller for a document.
 * Safe to call repeatedly during HMR or framework development without duplicating listeners.
 *
 * @param {{ default?: 'system' | 'light' | 'dark' | 'atelier' | 'nocturne', storageKey?: string }} [options]
 * @returns {import('../types/core.js').ThemeController}
 */
export const setupTheme = (options = {}) => {
  const safeOptions = options && typeof options === 'object' ? options : {};
  const defaultPref = normalizePreference(safeOptions.default, 'system');
  const storageKey = typeof safeOptions.storageKey === 'string' && safeOptions.storageKey.trim()
    ? safeOptions.storageKey.trim()
    : '';

  if (!isBrowser || typeof document === 'undefined') {
    return createSsrThemeController(defaultPref);
  }

  const doc = document;
  const win = getWindowForDocument(doc);
  let state = activeControllers.get(doc);

  const applyAndNotify = (nextPref, { persist = false, emit = true } = {}) => {
    const prevPref = state._preference;
    const prevTheme = state._theme;
    const nextTheme = resolveThemePreference(nextPref, getSystemPrefersDark(doc));

    state._preference = nextPref;
    state._theme = nextTheme;

    if (persist) {
      writeStoredPreference(state._storageKey, nextPref, win);
    }

    applyingInternally = true;
    try {
      applyRootTheme(nextTheme, doc);
    } finally {
      applyingInternally = false;
    }

    if (emit && (nextPref !== prevPref || nextTheme !== prevTheme)) {
      const snapshot = { preference: nextPref, theme: nextTheme };
      for (const listener of [...state._listeners]) {
        try {
          listener(snapshot);
        } catch {
          // Isolate subscriber errors so remaining listeners still synchronize.
        }
      }
    }

    return nextTheme;
  };

  if (state) {
    const configChanged = state._defaultPref !== defaultPref || state._storageKey !== storageKey;
    state._defaultPref = defaultPref;
    state._storageKey = storageKey;
    if (configChanged) {
      const saved = readStoredPreference(storageKey, win);
      const nextPref = saved || defaultPref;
      applyAndNotify(nextPref, { persist: false, emit: true });
    }
    return state;
  }

  const listeners = new Set();
  const initialPref = readStoredPreference(storageKey, win) || defaultPref;
  const initialTheme = resolveThemePreference(initialPref, getSystemPrefersDark(doc));

  let mediaQuery = null;
  let onMediaChange = null;
  let onStorage = null;

  const controller = {
    _preference: initialPref,
    _theme: initialTheme,
    _defaultPref: defaultPref,
    _storageKey: storageKey,
    _listeners: listeners,

    set(preference) {
      const normalized = normalizePreference(preference, null);
      if (!normalized) return controller._theme;
      return applyAndNotify(normalized, { persist: true, emit: true });
    },

    getPreference() {
      return controller._preference;
    },

    getTheme() {
      return controller._theme;
    },

    subscribe(listener) {
      if (typeof listener !== 'function') return () => {};
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    destroy() {
      if (mediaQuery && onMediaChange) {
        if (typeof mediaQuery.removeEventListener === 'function') {
          mediaQuery.removeEventListener('change', onMediaChange);
        } else if (typeof mediaQuery.removeListener === 'function') {
          mediaQuery.removeListener(onMediaChange);
        }
      }
      if (win && onStorage && typeof win.removeEventListener === 'function') {
        win.removeEventListener('storage', onStorage);
      }
      mediaQuery = null;
      onMediaChange = null;
      onStorage = null;
      listeners.clear();
      if (activeControllers.get(doc) === controller) {
        activeControllers.delete(doc);
      }
    }
  };

  state = controller;
  activeControllers.set(doc, controller);

  if (win && typeof win.matchMedia === 'function') {
    try {
      mediaQuery = win.matchMedia('(prefers-color-scheme: dark)');
      onMediaChange = (event) => {
        if (controller._preference !== 'system') return;
        const prevTheme = controller._theme;
        const nextTheme = event.matches ? 'dark' : 'light';
        controller._theme = nextTheme;
        applyingInternally = true;
        try {
          applyRootTheme(nextTheme, doc);
        } finally {
          applyingInternally = false;
        }
        if (nextTheme !== prevTheme) {
          const snapshot = { preference: controller._preference, theme: nextTheme };
          for (const listener of [...listeners]) {
            try { listener(snapshot); } catch { /* ignore subscriber errors */ }
          }
        }
      };
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onMediaChange);
      } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(onMediaChange);
      }
    } catch {
      mediaQuery = null;
      onMediaChange = null;
    }
  }

  if (win && typeof win.addEventListener === 'function') {
    onStorage = (event) => {
      const key = controller._storageKey;
      if (!key) return;
      if (event.key !== key && event.key !== null) return;
      const safeStorage = getSafeStorage(win);
      if (event.storageArea && safeStorage && event.storageArea !== safeStorage) return;
      const nextPref = event.newValue === null
        ? controller._defaultPref
        : (normalizePreference(event.newValue, null) || controller._defaultPref);
      applyAndNotify(nextPref, { persist: false, emit: true });
    };
    win.addEventListener('storage', onStorage);
  }

  applyingInternally = true;
  try {
    applyRootTheme(initialTheme, doc);
  } finally {
    applyingInternally = false;
  }

  return controller;
};

/**
 * Generates a self-contained pre-paint initialization script matching `setupTheme()` resolution rules.
 * Safe to serve as a static file for strict CSP or inline in `<head>` with a nonce/hash.
 *
 * @param {{ default?: 'system' | 'light' | 'dark' | 'atelier' | 'nocturne', storageKey?: string }} [options]
 * @returns {string}
 */
export const getThemeInitScript = (options = {}) => {
  const safeOptions = options && typeof options === 'object' ? options : {};
  const defaultPref = normalizePreference(safeOptions.default, 'system');
  const storageKey = typeof safeOptions.storageKey === 'string' && safeOptions.storageKey.trim()
    ? safeOptions.storageKey.trim()
    : '';
  const keyLiteral = JSON.stringify(storageKey);
  const defLiteral = JSON.stringify(defaultPref);
  return `(()=>{var d=${defLiteral},k=${keyLiteral},v=['system','light','dark','atelier','nocturne'],p=d;try{if(k){var s=localStorage.getItem(k);if(s&&v.indexOf(s.toLowerCase())>-1)p=s.toLowerCase()}}catch(e){}var t=p==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;var r=document.documentElement;r.setAttribute('data-theme',t);r.style.colorScheme=(t==='dark'||t==='nocturne')?'dark':'light'})();`;
};

/**
 * Sets the global Silica UI theme on `document.documentElement`.
 * Pass `'light' | 'dark' | 'atelier' | 'nocturne'`, or `'system'` to follow `prefers-color-scheme`.
 * Always applies globally so every component inherits the same theme without per-component attributes.
 *
 * @param {'light' | 'dark' | 'atelier' | 'nocturne' | 'system'} theme
 * @returns {'light' | 'dark' | 'atelier' | 'nocturne'}
 */
export const setTheme = (theme = 'light') => {
  const doc = isBrowser ? document : null;
  if (!doc) {
    return resolveThemePreference(normalizePreference(theme, 'light'), false);
  }

  const normalized = normalizePreference(theme, 'light');
  if (!applyingInternally) {
    const controller = activeControllers.get(doc);
    if (controller) {
      return controller.set(normalized);
    }
  }

  const resolved = resolveThemePreference(normalized, getSystemPrefersDark(doc));
  applyRootTheme(resolved, doc);
  return resolved;
};

/**
 * Returns the active global Silica UI theme from `document.documentElement`.
 *
 * @returns {'light' | 'dark' | 'atelier' | 'nocturne'}
 */
export const getTheme = () => {
  const el = isBrowser ? document.documentElement : null;
  const raw = (el?.getAttribute?.('data-theme') || '').toLowerCase();
  return SILICA_THEMES.includes(raw) ? raw : 'light';
};

/**
 * Toggles the global theme between light and dark (preserving warm mineral pair: atelier <-> nocturne).
 *
 * @returns {'light' | 'dark' | 'atelier' | 'nocturne'}
 */
export const toggleTheme = () => {
  const current = getTheme();
  const next = current === 'dark' ? 'light'
    : current === 'light' ? 'dark'
    : current === 'nocturne' ? 'atelier'
    : 'nocturne';
  return setTheme(next);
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
