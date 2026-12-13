// Canonical Two-Tier Design Token Definitions (Silica / Contour System)
// Default Theme: 01 / Chalk (Light) · Secondary Theme: 02 / Graphite (Dark)
// Works natively in Node SSR, browser ESM, Vite, and standalone showcase bundles.

export const PRIMITIVES_TOKEN_BODY = `
  /* 01 / Chalk (Light) Surface & Chromatic Scale */
  --raw-chalk-canvas: #f2f3f5;
  --raw-chalk-surface: #fcfcfd;
  --raw-chalk-raised: #ffffff;
  --raw-chalk-paper: #e9e6ef;
  --raw-chalk-line: #cdd1d9;
  --raw-chalk-edge-solid: #c8cdd9;
  --raw-chalk-text: #252936;
  --raw-chalk-muted: #646c7d;
  --raw-chalk-accent: #5854b4;
  --raw-chalk-accent-hover: #474395;
  --raw-chalk-accent-soft: #eeecf8;
  --raw-chalk-on-accent: #ffffff;
  --raw-chalk-focus: #6469df;
  --raw-chalk-index: #827bbd;

  --raw-chalk-sleeve: rgba(193, 198, 213, 0.45);
  --raw-chalk-membrane: rgba(152, 145, 182, 0.22);
  --raw-chalk-scrim: rgba(31, 36, 55, 0.18);
  --raw-chalk-backdrop: rgba(15, 19, 30, 0.48);

  --raw-chalk-contour-a: rgba(133, 117, 196, 0.72);
  --raw-chalk-contour-b: rgba(103, 143, 163, 0.52);
  --raw-chalk-contour-soft: rgba(142, 128, 194, 0.36);
  --raw-chalk-shadow: 0 9px 18px rgba(31, 25, 51, 0.07);

  --raw-chalk-success: #26745a;
  --raw-chalk-success-soft: rgba(38, 116, 90, 0.12);
  --raw-chalk-success-ring: rgba(38, 116, 90, 0.38);
  --raw-chalk-warning: #886418;
  --raw-chalk-warning-soft: rgba(136, 100, 24, 0.12);
  --raw-chalk-warning-ring: rgba(136, 100, 24, 0.38);
  --raw-chalk-danger: #9e3446;
  --raw-chalk-danger-soft: rgba(158, 52, 70, 0.10);
  --raw-chalk-danger-ring: rgba(158, 52, 70, 0.42);

  /* 02 / Graphite (Dark) Surface & Chromatic Scale */
  --raw-graphite-canvas: #19191e;
  --raw-graphite-surface: #24242b;
  --raw-graphite-raised: #2d2c35;
  --raw-graphite-paper: #34303e;
  --raw-graphite-line: #4b4857;
  --raw-graphite-edge-solid: #596176;
  --raw-graphite-text: #eef0f6;
  --raw-graphite-muted: #a4acbd;
  --raw-graphite-accent: #c7bdf2;
  --raw-graphite-accent-hover: #dacffb;
  --raw-graphite-accent-soft: #373140;
  --raw-graphite-on-accent: #242143;
  --raw-graphite-focus: #b8b7ff;
  --raw-graphite-index: #b6a7cf;

  --raw-graphite-sleeve: rgba(162, 174, 206, 0.23);
  --raw-graphite-membrane: rgba(180, 162, 207, 0.18);
  --raw-graphite-scrim: rgba(0, 0, 0, 0.23);
  --raw-graphite-backdrop: rgba(10, 12, 18, 0.56);

  --raw-graphite-contour-a: rgba(207, 187, 255, 0.75);
  --raw-graphite-contour-b: rgba(158, 205, 213, 0.52);
  --raw-graphite-contour-soft: rgba(179, 153, 229, 0.38);
  --raw-graphite-shadow: 0 9px 18px rgba(0, 0, 0, 0.16);

  --raw-graphite-success: #8cd1b3;
  --raw-graphite-success-soft: rgba(140, 209, 179, 0.14);
  --raw-graphite-success-ring: rgba(140, 209, 179, 0.40);
  --raw-graphite-warning: #e7c77f;
  --raw-graphite-warning-soft: rgba(231, 199, 127, 0.14);
  --raw-graphite-warning-ring: rgba(231, 199, 127, 0.40);
  --raw-graphite-danger: #f3a4b1;
  --raw-graphite-danger-soft: rgba(243, 164, 177, 0.14);
  --raw-graphite-danger-ring: rgba(243, 164, 177, 0.42);

  /* Spacing Scale (4 · 8 · 12 · 16 · 24 · 32) */
  --raw-space-0: 0px;
  --raw-space-1: 4px;
  --raw-space-2: 8px;
  --raw-space-3: 12px;
  --raw-space-4: 16px;
  --raw-space-6: 24px;
  --raw-space-8: 32px;
  --raw-space-10: 40px;
  --raw-space-12: 48px;
  --raw-space-16: 64px;

  /* Asymmetric Corner Geometry & Control Heights (36 / 44 / 52) */
  --raw-radius-sm: 10px 4px 10px 4px;
  --raw-radius-md: 12px 5px 12px 5px;
  --raw-radius-lg: 15px 6px 15px 6px;
  --raw-radius-card: 18px 6px 18px 6px;
  --raw-radius-raised: 17px 7px 17px 7px;
  --raw-radius-raised-outer: 20px 10px 21px 10px;
  --raw-radius-contour: 19px 9px 19px 9px;
  --raw-radius-item: 9px 3px 9px 3px;
  --raw-radius-icon: 10px 3px 10px 3px;
  --raw-radius-xl: 17px 7px 17px 7px;
  --raw-radius-pill: 9999px;

  --raw-height-sm: 36px;
  --raw-height-md: 44px;
  --raw-height-lg: 52px;

  /* Icon Scale */
  --raw-icon-sm: 14px;
  --raw-icon-md: 16px;
  --raw-icon-lg: 18px;

  /* Typography */
  --raw-font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --raw-font-mono: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
  --raw-font-size-xs: 0.6875rem;   /* 11px */
  --raw-font-size-sm: 0.6875rem;   /* 11px small control */
  --raw-font-size-md: 0.75rem;     /* 12px default control */
  --raw-font-size-lg: 0.875rem;    /* 14px large control & body */
  --raw-font-size-body: 0.875rem;  /* 14px body */
  --raw-font-size-dialog: 1.1875rem; /* 19px dialog heading */
  --raw-font-weight-regular: 400;
  --raw-font-weight-medium: 550;
  --raw-font-weight-semibold: 600;
`;

export const LIGHT_THEME_VARS_CSS = `
  color-scheme: light;

  --_sc-color-scheme: light;
  --_sc-canvas: var(--raw-chalk-canvas);
  --_sc-surface: var(--raw-chalk-surface);
  --_sc-raised: var(--raw-chalk-raised);
  --_sc-paper: var(--raw-chalk-paper);
  --_sc-line: var(--raw-chalk-line);
  --_sc-edge-solid: var(--raw-chalk-edge-solid);

  --_sc-text: var(--raw-chalk-text);
  --_sc-muted: var(--raw-chalk-muted);
  --_sc-accent: var(--raw-chalk-accent);
  --_sc-accent-hover: var(--raw-chalk-accent-hover);
  --_sc-accent-soft: var(--raw-chalk-accent-soft);
  --_sc-on-accent: var(--raw-chalk-on-accent);
  --_sc-focus: var(--raw-chalk-focus);
  --_sc-index: var(--raw-chalk-index);

  --_sc-sleeve: var(--raw-chalk-sleeve);
  --_sc-membrane: var(--raw-chalk-membrane);
  --_sc-scrim: var(--raw-chalk-scrim);
  --_sc-backdrop: var(--raw-chalk-backdrop);
  --_sc-shadow: var(--raw-chalk-shadow);

  --_sc-contour-a: var(--raw-chalk-contour-a);
  --_sc-contour-b: var(--raw-chalk-contour-b);
  --_sc-contour-soft: var(--raw-chalk-contour-soft);

  --_sc-success: var(--raw-chalk-success);
  --_sc-success-soft: var(--raw-chalk-success-soft);
  --_sc-success-ring: var(--raw-chalk-success-ring);
  --_sc-warning: var(--raw-chalk-warning);
  --_sc-warning-soft: var(--raw-chalk-warning-soft);
  --_sc-warning-ring: var(--raw-chalk-warning-ring);
  --_sc-danger: var(--raw-chalk-danger);
  --_sc-danger-soft: var(--raw-chalk-danger-soft);
  --_sc-danger-ring: var(--raw-chalk-danger-ring);
`;

export const DARK_THEME_VARS_CSS = `
  color-scheme: dark;

  --_sc-color-scheme: dark;
  --_sc-canvas: var(--raw-graphite-canvas);
  --_sc-surface: var(--raw-graphite-surface);
  --_sc-raised: var(--raw-graphite-raised);
  --_sc-paper: var(--raw-graphite-paper);
  --_sc-line: var(--raw-graphite-line);
  --_sc-edge-solid: var(--raw-graphite-edge-solid);

  --_sc-text: var(--raw-graphite-text);
  --_sc-muted: var(--raw-graphite-muted);
  --_sc-accent: var(--raw-graphite-accent);
  --_sc-accent-hover: var(--raw-graphite-accent-hover);
  --_sc-accent-soft: var(--raw-graphite-accent-soft);
  --_sc-on-accent: var(--raw-graphite-on-accent);
  --_sc-focus: var(--raw-graphite-focus);
  --_sc-index: var(--raw-graphite-index);

  --_sc-sleeve: var(--raw-graphite-sleeve);
  --_sc-membrane: var(--raw-graphite-membrane);
  --_sc-scrim: var(--raw-graphite-scrim);
  --_sc-backdrop: var(--raw-graphite-backdrop);
  --_sc-shadow: var(--raw-graphite-shadow);

  --_sc-contour-a: var(--raw-graphite-contour-a);
  --_sc-contour-b: var(--raw-graphite-contour-b);
  --_sc-contour-soft: var(--raw-graphite-contour-soft);

  --_sc-success: var(--raw-graphite-success);
  --_sc-success-soft: var(--raw-graphite-success-soft);
  --_sc-success-ring: var(--raw-graphite-success-ring);
  --_sc-warning: var(--raw-graphite-warning);
  --_sc-warning-soft: var(--raw-graphite-warning-soft);
  --_sc-warning-ring: var(--raw-graphite-warning-ring);
  --_sc-danger: var(--raw-graphite-danger);
  --_sc-danger-soft: var(--raw-graphite-danger-soft);
  --_sc-danger-ring: var(--raw-graphite-danger-ring);
`;

export const SEMANTIC_TOKEN_BODY = `
  color-scheme: var(--_sc-color-scheme, light);

  /* Typography */
  --font-family-sans: var(--ui-font-sans, var(--raw-font-sans));
  --font-family-mono: var(--ui-font-mono, var(--raw-font-mono));
  --font-size-xs: var(--raw-font-size-xs);
  --font-size-sm: var(--ui-control-font-size-sm, var(--raw-font-size-sm));
  --font-size-md: var(--ui-control-font-size-md, var(--raw-font-size-md));
  --font-size-lg: var(--ui-control-font-size-lg, var(--raw-font-size-lg));
  --font-size-body: var(--raw-font-size-body);
  --font-size-dialog: var(--raw-font-size-dialog);

  /* Spacing Scale (4 · 8 · 12 · 16 · 24 · 32) */
  --space-none: var(--raw-space-0);
  --space-micro: var(--raw-space-1);  /* 4px */
  --space-xs: var(--raw-space-2);     /* 8px */
  --space-3: var(--raw-space-3);      /* 12px */
  --space-sm: var(--raw-space-4);     /* 16px */
  --space-md: var(--raw-space-6);     /* 24px */
  --space-lg: var(--raw-space-8);     /* 32px */
  --space-xl: var(--raw-space-12);    /* 48px */

  /* Radii & Control Dimensions */
  --radius-sm: var(--ui-control-radius-sm, var(--raw-radius-sm));
  --radius-md: var(--ui-control-radius-md, var(--raw-radius-md));
  --radius-lg: var(--ui-control-radius-lg, var(--raw-radius-lg));
  --radius-card: var(--ui-card-radius, var(--raw-radius-card));
  --radius-raised: var(--raw-radius-raised);
  --radius-raised-outer: var(--raw-radius-raised-outer);
  --radius-contour: var(--raw-radius-contour);
  --radius-item: var(--raw-radius-item);
  --radius-icon: var(--raw-radius-icon);
  --radius-xl: var(--raw-radius-xl);
  --radius-pill: var(--raw-radius-pill);

  --control-height-sm: var(--ui-control-height-sm, var(--raw-height-sm));
  --control-height-md: var(--ui-control-height-md, var(--raw-height-md));
  --control-height-lg: var(--ui-control-height-lg, var(--raw-height-lg));
  --icon-size-sm: var(--raw-icon-sm);
  --icon-size-md: var(--raw-icon-md);
  --icon-size-lg: var(--raw-icon-lg);
  --touch-target-min: 44px;

  /* Silica Core Roles (Canvas / Surface / Raised) */
  --canvas: var(--ui-canvas-bg, var(--_sc-canvas, var(--raw-chalk-canvas)));
  --surface: var(--_sc-surface, var(--raw-chalk-surface));
  --raised: var(--_sc-raised, var(--raw-chalk-raised));
  --paper: var(--_sc-paper, var(--raw-chalk-paper));
  --line: var(--ui-border, var(--_sc-line, var(--raw-chalk-line)));
  --edge-solid: var(--_sc-edge-solid, var(--raw-chalk-edge-solid));

  --text: var(--ui-text, var(--_sc-text, var(--raw-chalk-text)));
  --muted: var(--ui-text-muted, var(--_sc-muted, var(--raw-chalk-muted)));
  --accent: var(--ui-primary, var(--_sc-accent, var(--raw-chalk-accent)));
  --accent-hover: var(--_sc-accent-hover, var(--raw-chalk-accent-hover));
  --accent-soft: var(--ui-primary-soft, var(--_sc-accent-soft, var(--raw-chalk-accent-soft)));
  --on-accent: var(--_sc-on-accent, var(--raw-chalk-on-accent));
  --focus: var(--ui-focus-ring, var(--_sc-focus, var(--raw-chalk-focus)));
  --index: var(--_sc-index, var(--raw-chalk-index));

  --sleeve: var(--_sc-sleeve, var(--raw-chalk-sleeve));
  --membrane: var(--_sc-membrane, var(--raw-chalk-membrane));
  --scrim: var(--_sc-scrim, var(--raw-chalk-scrim));

  --contour-a: var(--_sc-contour-a, var(--raw-chalk-contour-a));
  --contour-b: var(--_sc-contour-b, var(--raw-chalk-contour-b));
  --contour-soft: var(--_sc-contour-soft, var(--raw-chalk-contour-soft));

  /* Semantic Mapped Surface Tokens */
  --color-surface-canvas: var(--canvas);
  --color-surface-solid: var(--surface);
  --color-surface-glass: var(--surface);
  --color-surface-elevated: var(--raised);
  --color-surface-recessed: var(--canvas);
  --color-surface-overlay: var(--raised);
  --color-surface-rail: var(--canvas);
  --color-surface-lens: var(--surface);
  --color-surface-control: var(--surface);
  --color-surface-control-hover: var(--accent-soft);
  --color-surface-overlay-control: var(--raised);
  --color-backdrop: var(--_sc-backdrop, var(--raw-chalk-backdrop));

  /* Colors — Text & Foreground */
  --color-text-primary: var(--text);
  --color-text-secondary: var(--ui-text-secondary, var(--muted));
  --color-text-muted: var(--muted);
  --color-text-on-primary: var(--on-accent);

  /* Colors — Actions */
  --color-action-primary: var(--accent);
  --color-action-primary-hover: var(--accent-hover);
  --color-action-primary-soft: var(--accent-soft);
  --color-action-primary-ring: var(--ui-primary-ring, var(--accent));
  --color-action-primary-text: var(--on-accent);
  --color-action-primary-fill: var(--accent);
  --color-action-primary-bg: var(--accent);
  --color-action-secondary-bg: var(--surface);
  --color-action-ghost-bg: transparent;
  --color-action-hover: var(--accent-soft);

  /* Colors — Borders, Dividers & Focus */
  --color-border-subtle: var(--line);
  --color-border-strong: var(--ui-border-strong, var(--muted));
  --color-divider: var(--line);
  --color-focus-ring: var(--focus);

  /* Colors — Semantic Feedback */
  --color-status-success: var(--ui-success, var(--_sc-success, var(--raw-chalk-success)));
  --color-status-success-soft: var(--ui-success-soft, var(--_sc-success-soft, var(--raw-chalk-success-soft)));
  --color-status-success-ring: var(--ui-success-ring, var(--_sc-success-ring, var(--raw-chalk-success-ring)));

  --color-status-warning: var(--ui-warning, var(--_sc-warning, var(--raw-chalk-warning)));
  --color-status-warning-soft: var(--ui-warning-soft, var(--_sc-warning-soft, var(--raw-chalk-warning-soft)));
  --color-status-warning-ring: var(--ui-warning-ring, var(--_sc-warning-ring, var(--raw-chalk-warning-ring)));

  --color-status-danger: var(--ui-danger, var(--_sc-danger, var(--raw-chalk-danger)));
  --color-status-danger-soft: var(--ui-danger-soft, var(--_sc-danger-soft, var(--raw-chalk-danger-soft)));
  --color-status-danger-ring: var(--ui-danger-ring, var(--_sc-danger-ring, var(--raw-chalk-danger-ring)));

  /* Elevation: Flat matte rest surfaces; single restrained shadow on raised overlays */
  --glass-backdrop-filter: blur(8px);
  --shadow-raised: var(--_sc-shadow, var(--raw-chalk-shadow));
  --shadow-glass: none;
  --shadow-glass-hover: none;
  --shadow-glass-recessed: none;
  --shadow-glass-overlay: var(--shadow-raised);

  /* Motion */
  --motion-speed: var(--ui-motion-speed, 0.8);
`;

export const SHADOW_TOKENS_CSS = /* css */ `
  :host {
    ${PRIMITIVES_TOKEN_BODY}
    ${SEMANTIC_TOKEN_BODY}
  }
  :host([data-theme="light"]) {
    ${LIGHT_THEME_VARS_CSS}
  }
  :host([data-theme="dark"]) {
    ${DARK_THEME_VARS_CSS}
  }
  :host-context([data-theme="dark"]) {
    ${DARK_THEME_VARS_CSS}
  }
`;

export const ROOT_TOKENS_CSS = /* css */ `:root {\n${PRIMITIVES_TOKEN_BODY}\n${LIGHT_THEME_VARS_CSS}\n${SEMANTIC_TOKEN_BODY}\n}\n\nhtml[data-theme="light"], [data-theme="light"] {\n${LIGHT_THEME_VARS_CSS}\n}\n\nhtml[data-theme="dark"], [data-theme="dark"] {\n${DARK_THEME_VARS_CSS}\n}\n`;
