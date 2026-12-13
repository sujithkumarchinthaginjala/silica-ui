/**
 * @file notify-glass.js
 * @description Shared Silica / Contour tokens, raised contour perimeter styles,
 * and non-breaking notification overlay adapter for <ui-toast> and <ui-snackbar>.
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
    --_notify-font: var(--_ui-font);

    --accent-color: var(--ui-info, var(--accent));
    --accent-soft: var(--ui-info-soft, var(--accent-soft));
    --accent-ring: var(--ui-info-ring, var(--accent));
  }

  @supports (color: color-mix(in oklch, white, black)) {
    :host {
      --accent-soft: var(--ui-info-soft, var(--ui-primary-soft, color-mix(in oklch, var(--accent-color) 14%, transparent)));
      --accent-ring: var(--ui-info-ring, var(--ui-primary-ring, color-mix(in oklch, var(--accent-color) 38%, transparent)));
    }
  }

  :host([variant="success"]) {
    --accent-color: var(--color-status-success);
    --accent-soft: var(--color-status-success-soft);
    --accent-ring: var(--color-status-success-ring);
  }

  :host([variant="warning"]) {
    --accent-color: var(--color-status-warning);
    --accent-soft: var(--color-status-warning-soft);
    --accent-ring: var(--color-status-warning-ring);
  }

  :host([variant="error"]) {
    --accent-color: var(--color-status-danger);
    --accent-soft: var(--color-status-danger-soft);
    --accent-ring: var(--color-status-danger-ring);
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
