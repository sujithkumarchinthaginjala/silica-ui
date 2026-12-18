/**
 * @file notify-glass.js
 * @description Shared Silica / Contour tokens, raised contour perimeter styles,
 * and non-breaking notification overlay adapter for <sil-toast> and <sil-snackbar>.
 */

import { controlSizes } from '../tokens/control-sizes.js';
import {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS,
  getSpatialGlassEngine
} from './spatial-glass.js';

export {
  HTMLElementBase,
  isBrowser,
  prefersReducedMotion,
  getMotionSpeed,
  createSheet,
  applyStyles,
  RAISED_CONTOUR_CSS
};

// Shared Notification Tokens & Semantic Accents (identical across Toast & Snackbar)
export const NOTIFY_GLASS_TOKENS = /* css */ `
  ${controlSizes}
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}

  :host {
    --_notify-font: var(--_sil-font);

    --accent-color: var(--sil-info, var(--sil-accent));
    --accent-soft: var(--sil-info-soft, var(--sil-accent-soft));
    --accent-ring: var(--sil-info-ring, var(--sil-accent));
  }

  @supports (color: color-mix(in oklch, white, black)) {
    :host {
      --accent-soft: var(--sil-info-soft, var(--sil-primary-soft, color-mix(in oklch, var(--accent-color) 14%, transparent)));
      --accent-ring: var(--sil-info-ring, var(--sil-primary-ring, color-mix(in oklch, var(--accent-color) 38%, transparent)));
    }
  }

  :host([variant="success"]) {
    --accent-color: var(--sil-color-status-success);
    --accent-soft: var(--sil-color-status-success-soft);
    --accent-ring: var(--sil-color-status-success-ring);
  }

  :host([variant="warning"]) {
    --accent-color: var(--sil-color-status-warning);
    --accent-soft: var(--sil-color-status-warning-soft);
    --accent-ring: var(--sil-color-status-warning-ring);
  }

  :host([variant="error"]) {
    --accent-color: var(--sil-color-status-danger);
    --accent-soft: var(--sil-color-status-danger-soft);
    --accent-ring: var(--sil-color-status-danger-ring);
  }
`;

export const glassEngine = {
  _core() {
    return getSpatialGlassEngine('overlay');
  },
  schedule() {},
  scheduleSync() {},
  register() {
    this._core()?.init();
    return null;
  },
  unregister() {},
  setHover() {},
  setPointer() {},
  pulseSweep() {}
};
