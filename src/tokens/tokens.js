// Canonical Two-Tier Design Token Definitions (Silica / Contour System)
// Default Theme: 01 / Chalk (Light) · Secondary Theme: 02 / Graphite (Dark)
// Works natively in Node SSR, browser ESM, Vite, and standalone showcase bundles.

export const PRIMITIVES_TOKEN_BODY = `
  /* 01 / Chalk (Light) Surface & Chromatic Scale */
  --sil-raw-chalk-canvas: #f2f3f5;
  --sil-raw-chalk-surface: #fcfcfd;
  --sil-raw-chalk-raised: #ffffff;
  --sil-raw-chalk-paper: #e9e6ef;
  --sil-raw-chalk-line: #cdd1d9;
  --sil-raw-chalk-edge-solid: #c8cdd9;
  --sil-raw-chalk-text: #252936;
  --sil-raw-chalk-muted: #646c7d;
  --sil-raw-chalk-accent: #5854b4;
  --sil-raw-chalk-accent-hover: #474395;
  --sil-raw-chalk-accent-soft: #eeecf8;
  --sil-raw-chalk-on-accent: #ffffff;
  --sil-raw-chalk-focus: #6469df;
  --sil-raw-chalk-focus-halo: rgba(100, 105, 223, 0.22);
  --sil-raw-chalk-index: #827bbd;

  --sil-raw-chalk-sleeve: rgba(193, 198, 213, 0.45);
  --sil-raw-chalk-membrane: rgba(152, 145, 182, 0.22);
  --sil-raw-chalk-scrim: rgba(31, 36, 55, 0.18);
  --sil-raw-chalk-backdrop: rgba(15, 19, 30, 0.48);

  --sil-raw-chalk-contour-a: rgba(133, 117, 196, 0.72);
  --sil-raw-chalk-contour-b: rgba(103, 143, 163, 0.52);
  --sil-raw-chalk-contour-soft: rgba(142, 128, 194, 0.36);
  --sil-raw-chalk-shadow: 0 9px 18px rgba(31, 25, 51, 0.07);
  --sil-raw-chalk-overlay-edge: rgba(80, 85, 104, 0.24);
  --sil-raw-chalk-overlay-lip: rgba(255, 255, 255, 0.90);
  --sil-raw-chalk-overlay-shadow: 0 7px 22px rgba(26, 30, 44, 0.13);
  --sil-raw-chalk-table-head: #e7e9ee;
  --sil-raw-chalk-table-rule: #b8beca;
  --sil-raw-chalk-table-group: #eff0f4;

  --sil-raw-chalk-success: #26745a;
  --sil-raw-chalk-success-soft: rgba(38, 116, 90, 0.12);
  --sil-raw-chalk-success-ring: rgba(38, 116, 90, 0.38);
  --sil-raw-chalk-warning: #886418;
  --sil-raw-chalk-warning-soft: rgba(136, 100, 24, 0.12);
  --sil-raw-chalk-warning-ring: rgba(136, 100, 24, 0.38);
  --sil-raw-chalk-danger: #9e3446;
  --sil-raw-chalk-danger-soft: rgba(158, 52, 70, 0.10);
  --sil-raw-chalk-danger-ring: rgba(158, 52, 70, 0.42);

  /* 02 / Graphite (Dark) Surface & Chromatic Scale */
  --sil-raw-graphite-canvas: #19191e;
  --sil-raw-graphite-surface: #24242b;
  --sil-raw-graphite-raised: #2d2c35;
  --sil-raw-graphite-paper: #34303e;
  --sil-raw-graphite-line: #4b4857;
  --sil-raw-graphite-edge-solid: #596176;
  --sil-raw-graphite-text: #eef0f6;
  --sil-raw-graphite-muted: #a4acbd;
  --sil-raw-graphite-accent: #c7bdf2;
  --sil-raw-graphite-accent-hover: #dacffb;
  --sil-raw-graphite-accent-soft: #373140;
  --sil-raw-graphite-on-accent: #242143;
  --sil-raw-graphite-focus: #b8b7ff;
  --sil-raw-graphite-focus-halo: rgba(184, 183, 255, 0.25);
  --sil-raw-graphite-index: #b6a7cf;

  --sil-raw-graphite-sleeve: rgba(162, 174, 206, 0.23);
  --sil-raw-graphite-membrane: rgba(180, 162, 207, 0.18);
  --sil-raw-graphite-scrim: rgba(7, 7, 11, 0.68);
  --sil-raw-graphite-backdrop: rgba(10, 12, 18, 0.56);

  --sil-raw-graphite-contour-a: rgba(207, 187, 255, 0.75);
  --sil-raw-graphite-contour-b: rgba(158, 205, 213, 0.52);
  --sil-raw-graphite-contour-soft: rgba(179, 153, 229, 0.38);
  --sil-raw-graphite-shadow: 0 9px 18px rgba(0, 0, 0, 0.16);
  --sil-raw-graphite-overlay-edge: #52505e;
  --sil-raw-graphite-overlay-lip: rgba(220, 215, 237, 0.30);
  --sil-raw-graphite-overlay-shadow: 0 9px 26px rgba(0, 0, 0, 0.28);
  --sil-raw-graphite-table-head: #36343f;
  --sil-raw-graphite-table-rule: #615d70;
  --sil-raw-graphite-table-group: #2b2933;

  --sil-raw-graphite-success: #8cd1b3;
  --sil-raw-graphite-success-soft: rgba(140, 209, 179, 0.14);
  --sil-raw-graphite-success-ring: rgba(140, 209, 179, 0.40);
  --sil-raw-graphite-warning: #e7c77f;
  --sil-raw-graphite-warning-soft: rgba(231, 199, 127, 0.14);
  --sil-raw-graphite-warning-ring: rgba(231, 199, 127, 0.40);
  --sil-raw-graphite-danger: #f3a4b1;
  --sil-raw-graphite-danger-soft: rgba(243, 164, 177, 0.14);
  --sil-raw-graphite-danger-ring: rgba(243, 164, 177, 0.42);

  /* 03 / Atelier (Warm Mineral Palette: Limestone, Walnut, Fired Clay & Aged Brass) */
  --sil-raw-atelier-canvas: #f0eae0;
  --sil-raw-atelier-surface: #faf6ef;
  --sil-raw-atelier-raised: #fffaf2;
  --sil-raw-atelier-paper: #e3d8c9;
  --sil-raw-atelier-line: #c9beb0;
  --sil-raw-atelier-edge-solid: #b7a28a;
  --sil-raw-atelier-text: #362e29;
  --sil-raw-atelier-muted: #706358;
  --sil-raw-atelier-accent: #974c38;
  --sil-raw-atelier-accent-hover: #7d3e2d;
  --sil-raw-atelier-accent-soft: #f0ded2;
  --sil-raw-atelier-on-accent: #fffaf5;
  --sil-raw-atelier-focus: #815b27;
  --sil-raw-atelier-focus-halo: rgba(129, 91, 39, 0.22);
  --sil-raw-atelier-index: #976b42;

  --sil-raw-atelier-sleeve: rgba(173, 143, 109, 0.32);
  --sil-raw-atelier-membrane: rgba(183, 153, 117, 0.24);
  --sil-raw-atelier-scrim: rgba(56, 42, 30, 0.20);
  --sil-raw-atelier-backdrop: rgba(38, 28, 20, 0.48);

  --sil-raw-atelier-contour-a: rgba(179, 115, 65, 0.72);
  --sil-raw-atelier-contour-b: rgba(131, 151, 119, 0.55);
  --sil-raw-atelier-contour-soft: rgba(180, 137, 87, 0.34);
  --sil-raw-atelier-shadow: 0 9px 18px rgba(61, 43, 27, 0.10);
  --sil-raw-atelier-overlay-edge: #c2b19d;
  --sil-raw-atelier-overlay-lip: rgba(255, 253, 245, 0.92);
  --sil-raw-atelier-overlay-shadow: 0 7px 22px rgba(62, 43, 26, 0.14);
  --sil-raw-atelier-table-head: #e6dacb;
  --sil-raw-atelier-table-rule: #b5a18a;
  --sil-raw-atelier-table-group: #f0e6d9;

  --sil-raw-atelier-success: #476344;
  --sil-raw-atelier-success-soft: rgba(71, 99, 68, 0.13);
  --sil-raw-atelier-success-ring: rgba(71, 99, 68, 0.38);
  --sil-raw-atelier-warning: #805c1e;
  --sil-raw-atelier-warning-soft: rgba(128, 92, 30, 0.12);
  --sil-raw-atelier-warning-ring: rgba(128, 92, 30, 0.38);
  --sil-raw-atelier-danger: #a13642;
  --sil-raw-atelier-danger-soft: rgba(161, 54, 66, 0.11);
  --sil-raw-atelier-danger-ring: rgba(161, 54, 66, 0.40);

  /* 04 / Nocturne (Warm Dark Mineral Palette: Smoked Walnut, Cool Slate & Patinated Teal) */
  --sil-raw-nocturne-canvas: #1c1a17;
  --sil-raw-nocturne-surface: #232928;
  --sil-raw-nocturne-raised: #2b3433;
  --sil-raw-nocturne-paper: #2d3b37;
  --sil-raw-nocturne-line: #4b605c;
  --sil-raw-nocturne-edge-solid: #6d9188;
  --sil-raw-nocturne-text: #e5f0ec;
  --sil-raw-nocturne-muted: #a6beb7;
  --sil-raw-nocturne-accent: #83d2c3;
  --sil-raw-nocturne-accent-hover: #a4e6d9;
  --sil-raw-nocturne-accent-soft: #253f3a;
  --sil-raw-nocturne-on-accent: #102e28;
  --sil-raw-nocturne-focus: #a6e3d6;
  --sil-raw-nocturne-focus-halo: rgba(166, 227, 214, 0.25);
  --sil-raw-nocturne-index: #8ebcb0;

  --sil-raw-nocturne-sleeve: rgba(139, 201, 187, 0.19);
  --sil-raw-nocturne-membrane: rgba(132, 189, 176, 0.17);
  --sil-raw-nocturne-scrim: rgba(10, 8, 6, 0.58);
  --sil-raw-nocturne-backdrop: rgba(10, 12, 11, 0.58);

  --sil-raw-nocturne-contour-a: rgba(217, 186, 126, 0.50);
  --sil-raw-nocturne-contour-b: rgba(176, 195, 155, 0.30);
  --sil-raw-nocturne-contour-soft: rgba(217, 186, 126, 0.16);
  --sil-raw-nocturne-shadow: 0 9px 18px rgba(0, 0, 0, 0.18);
  --sil-raw-nocturne-overlay-edge: #59796f;
  --sil-raw-nocturne-overlay-lip: rgba(195, 237, 224, 0.30);
  --sil-raw-nocturne-overlay-shadow: 0 9px 26px rgba(0, 0, 0, 0.30);
  --sil-raw-nocturne-table-head: #2e3d38;
  --sil-raw-nocturne-table-rule: #5e8075;
  --sil-raw-nocturne-table-group: #27332e;

  --sil-raw-nocturne-success: #b8cea0;
  --sil-raw-nocturne-success-soft: rgba(184, 206, 160, 0.14);
  --sil-raw-nocturne-success-ring: rgba(184, 206, 160, 0.40);
  --sil-raw-nocturne-warning: #dfc58f;
  --sil-raw-nocturne-warning-soft: rgba(223, 197, 143, 0.14);
  --sil-raw-nocturne-warning-ring: rgba(223, 197, 143, 0.40);
  --sil-raw-nocturne-danger: #efa9b6;
  --sil-raw-nocturne-danger-soft: rgba(239, 169, 182, 0.14);
  --sil-raw-nocturne-danger-ring: rgba(239, 169, 182, 0.42);

  /* Spacing Scale (4 · 8 · 12 · 16 · 24 · 32) */
  --sil-raw-space-0: 0px;
  --sil-raw-space-1: 4px;
  --sil-raw-space-2: 8px;
  --sil-raw-space-3: 12px;
  --sil-raw-space-4: 16px;
  --sil-raw-space-6: 24px;
  --sil-raw-space-8: 32px;
  --sil-raw-space-10: 40px;
  --sil-raw-space-12: 48px;
  --sil-raw-space-16: 64px;

  /* Asymmetric Corner Geometry & Control Heights (36 / 44 / 52) */
  --sil-raw-radius-sm: 10px 4px 10px 4px;
  --sil-raw-radius-md: 12px 5px 12px 5px;
  --sil-raw-radius-lg: 15px 6px 15px 6px;
  --sil-raw-radius-card: 18px 6px 18px 6px;
  --sil-raw-radius-raised: 17px 7px 17px 7px;
  --sil-raw-radius-raised-outer: 20px 10px 21px 10px;
  --sil-raw-radius-contour: 19px 9px 19px 9px;
  --sil-raw-radius-item: 9px 3px 9px 3px;
  --sil-raw-radius-icon: 10px 3px 10px 3px;
  --sil-raw-radius-xl: 17px 7px 17px 7px;
  --sil-raw-radius-pill: 9999px;

  --sil-raw-height-sm: 36px;
  --sil-raw-height-md: 44px;
  --sil-raw-height-lg: 52px;

  /* Icon Scale */
  --sil-raw-icon-sm: 14px;
  --sil-raw-icon-md: 16px;
  --sil-raw-icon-lg: 18px;

  /* Typography */
  --sil-raw-font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --sil-raw-font-mono: ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace;
  --sil-raw-font-size-xs: 0.6875rem;   /* 11px */
  --sil-raw-font-size-sm: 0.6875rem;   /* 11px small control */
  --sil-raw-font-size-md: 0.75rem;     /* 12px default control */
  --sil-raw-font-size-lg: 0.875rem;    /* 14px large control & body */
  --sil-raw-font-size-body: 0.875rem;  /* 14px body */
  --sil-raw-font-size-dialog: 1.1875rem; /* 19px dialog heading */
  --sil-raw-font-weight-regular: 400;
  --sil-raw-font-weight-medium: 550;
  --sil-raw-font-weight-semibold: 600;
`;

export const LIGHT_THEME_VARS_CSS = `
  color-scheme: light;

  --sil-_sc-color-scheme: light;
  --sil-_sc-canvas: var(--sil-raw-chalk-canvas);
  --sil-_sc-surface: var(--sil-raw-chalk-surface);
  --sil-_sc-raised: var(--sil-raw-chalk-raised);
  --sil-_sc-paper: var(--sil-raw-chalk-paper);
  --sil-_sc-line: var(--sil-raw-chalk-line);
  --sil-_sc-edge-solid: var(--sil-raw-chalk-edge-solid);

  --sil-_sc-text: var(--sil-raw-chalk-text);
  --sil-_sc-muted: var(--sil-raw-chalk-muted);
  --sil-_sc-accent: var(--sil-raw-chalk-accent);
  --sil-_sc-accent-hover: var(--sil-raw-chalk-accent-hover);
  --sil-_sc-accent-soft: var(--sil-raw-chalk-accent-soft);
  --sil-_sc-on-accent: var(--sil-raw-chalk-on-accent);
  --sil-_sc-focus: var(--sil-raw-chalk-focus);
  --sil-_sc-focus-halo: var(--sil-raw-chalk-focus-halo);
  --sil-_sc-index: var(--sil-raw-chalk-index);

  --sil-_sc-sleeve: var(--sil-raw-chalk-sleeve);
  --sil-_sc-membrane: var(--sil-raw-chalk-membrane);
  --sil-_sc-scrim: var(--sil-raw-chalk-scrim);
  --sil-_sc-backdrop: var(--sil-raw-chalk-backdrop);
  --sil-_sc-shadow: var(--sil-raw-chalk-shadow);
  --sil-_sc-overlay-edge: var(--sil-raw-chalk-overlay-edge);
  --sil-_sc-overlay-lip: var(--sil-raw-chalk-overlay-lip);
  --sil-_sc-overlay-shadow: var(--sil-raw-chalk-overlay-shadow);
  --sil-_sc-table-head: var(--sil-raw-chalk-table-head);
  --sil-_sc-table-rule: var(--sil-raw-chalk-table-rule);
  --sil-_sc-table-group: var(--sil-raw-chalk-table-group);

  --sil-_sc-contour-a: var(--sil-raw-chalk-contour-a);
  --sil-_sc-contour-b: var(--sil-raw-chalk-contour-b);
  --sil-_sc-contour-soft: var(--sil-raw-chalk-contour-soft);

  --sil-_sc-success: var(--sil-raw-chalk-success);
  --sil-_sc-success-soft: var(--sil-raw-chalk-success-soft);
  --sil-_sc-success-ring: var(--sil-raw-chalk-success-ring);
  --sil-_sc-warning: var(--sil-raw-chalk-warning);
  --sil-_sc-warning-soft: var(--sil-raw-chalk-warning-soft);
  --sil-_sc-warning-ring: var(--sil-raw-chalk-warning-ring);
  --sil-_sc-danger: var(--sil-raw-chalk-danger);
  --sil-_sc-danger-soft: var(--sil-raw-chalk-danger-soft);
  --sil-_sc-danger-ring: var(--sil-raw-chalk-danger-ring);
`;

export const DARK_THEME_VARS_CSS = `
  color-scheme: dark;

  --sil-_sc-color-scheme: dark;
  --sil-_sc-canvas: var(--sil-raw-graphite-canvas);
  --sil-_sc-surface: var(--sil-raw-graphite-surface);
  --sil-_sc-raised: var(--sil-raw-graphite-raised);
  --sil-_sc-paper: var(--sil-raw-graphite-paper);
  --sil-_sc-line: var(--sil-raw-graphite-line);
  --sil-_sc-edge-solid: var(--sil-raw-graphite-edge-solid);

  --sil-_sc-text: var(--sil-raw-graphite-text);
  --sil-_sc-muted: var(--sil-raw-graphite-muted);
  --sil-_sc-accent: var(--sil-raw-graphite-accent);
  --sil-_sc-accent-hover: var(--sil-raw-graphite-accent-hover);
  --sil-_sc-accent-soft: var(--sil-raw-graphite-accent-soft);
  --sil-_sc-on-accent: var(--sil-raw-graphite-on-accent);
  --sil-_sc-focus: var(--sil-raw-graphite-focus);
  --sil-_sc-focus-halo: var(--sil-raw-graphite-focus-halo);
  --sil-_sc-index: var(--sil-raw-graphite-index);

  --sil-_sc-sleeve: var(--sil-raw-graphite-sleeve);
  --sil-_sc-membrane: var(--sil-raw-graphite-membrane);
  --sil-_sc-scrim: var(--sil-raw-graphite-scrim);
  --sil-_sc-backdrop: var(--sil-raw-graphite-backdrop);
  --sil-_sc-shadow: var(--sil-raw-graphite-shadow);
  --sil-_sc-overlay-edge: var(--sil-raw-graphite-overlay-edge);
  --sil-_sc-overlay-lip: var(--sil-raw-graphite-overlay-lip);
  --sil-_sc-overlay-shadow: var(--sil-raw-graphite-overlay-shadow);
  --sil-_sc-table-head: var(--sil-raw-graphite-table-head);
  --sil-_sc-table-rule: var(--sil-raw-graphite-table-rule);
  --sil-_sc-table-group: var(--sil-raw-graphite-table-group);

  --sil-_sc-contour-a: var(--sil-raw-graphite-contour-a);
  --sil-_sc-contour-b: var(--sil-raw-graphite-contour-b);
  --sil-_sc-contour-soft: var(--sil-raw-graphite-contour-soft);

  --sil-_sc-success: var(--sil-raw-graphite-success);
  --sil-_sc-success-soft: var(--sil-raw-graphite-success-soft);
  --sil-_sc-success-ring: var(--sil-raw-graphite-success-ring);
  --sil-_sc-warning: var(--sil-raw-graphite-warning);
  --sil-_sc-warning-soft: var(--sil-raw-graphite-warning-soft);
  --sil-_sc-warning-ring: var(--sil-raw-graphite-warning-ring);
  --sil-_sc-danger: var(--sil-raw-graphite-danger);
  --sil-_sc-danger-soft: var(--sil-raw-graphite-danger-soft);
  --sil-_sc-danger-ring: var(--sil-raw-graphite-danger-ring);
`;

export const ATELIER_THEME_VARS_CSS = `
  color-scheme: light;

  --sil-_sc-color-scheme: light;
  --sil-_sc-canvas: var(--sil-raw-atelier-canvas);
  --sil-_sc-surface: var(--sil-raw-atelier-surface);
  --sil-_sc-raised: var(--sil-raw-atelier-raised);
  --sil-_sc-paper: var(--sil-raw-atelier-paper);
  --sil-_sc-line: var(--sil-raw-atelier-line);
  --sil-_sc-edge-solid: var(--sil-raw-atelier-edge-solid);

  --sil-_sc-text: var(--sil-raw-atelier-text);
  --sil-_sc-muted: var(--sil-raw-atelier-muted);
  --sil-_sc-accent: var(--sil-raw-atelier-accent);
  --sil-_sc-accent-hover: var(--sil-raw-atelier-accent-hover);
  --sil-_sc-accent-soft: var(--sil-raw-atelier-accent-soft);
  --sil-_sc-on-accent: var(--sil-raw-atelier-on-accent);
  --sil-_sc-focus: var(--sil-raw-atelier-focus);
  --sil-_sc-focus-halo: var(--sil-raw-atelier-focus-halo);
  --sil-_sc-index: var(--sil-raw-atelier-index);

  --sil-_sc-sleeve: var(--sil-raw-atelier-sleeve);
  --sil-_sc-membrane: var(--sil-raw-atelier-membrane);
  --sil-_sc-scrim: var(--sil-raw-atelier-scrim);
  --sil-_sc-backdrop: var(--sil-raw-atelier-backdrop);
  --sil-_sc-shadow: var(--sil-raw-atelier-shadow);
  --sil-_sc-overlay-edge: var(--sil-raw-atelier-overlay-edge);
  --sil-_sc-overlay-lip: var(--sil-raw-atelier-overlay-lip);
  --sil-_sc-overlay-shadow: var(--sil-raw-atelier-overlay-shadow);
  --sil-_sc-table-head: var(--sil-raw-atelier-table-head);
  --sil-_sc-table-rule: var(--sil-raw-atelier-table-rule);
  --sil-_sc-table-group: var(--sil-raw-atelier-table-group);

  --sil-_sc-contour-a: var(--sil-raw-atelier-contour-a);
  --sil-_sc-contour-b: var(--sil-raw-atelier-contour-b);
  --sil-_sc-contour-soft: var(--sil-raw-atelier-contour-soft);

  --sil-_sc-success: var(--sil-raw-atelier-success);
  --sil-_sc-success-soft: var(--sil-raw-atelier-success-soft);
  --sil-_sc-success-ring: var(--sil-raw-atelier-success-ring);
  --sil-_sc-warning: var(--sil-raw-atelier-warning);
  --sil-_sc-warning-soft: var(--sil-raw-atelier-warning-soft);
  --sil-_sc-warning-ring: var(--sil-raw-atelier-warning-ring);
  --sil-_sc-danger: var(--sil-raw-atelier-danger);
  --sil-_sc-danger-soft: var(--sil-raw-atelier-danger-soft);
  --sil-_sc-danger-ring: var(--sil-raw-atelier-danger-ring);
`;

export const NOCTURNE_THEME_VARS_CSS = `
  color-scheme: dark;

  --sil-_sc-color-scheme: dark;
  --sil-_sc-canvas: var(--sil-raw-nocturne-canvas);
  --sil-_sc-surface: var(--sil-raw-nocturne-surface);
  --sil-_sc-raised: var(--sil-raw-nocturne-raised);
  --sil-_sc-paper: var(--sil-raw-nocturne-paper);
  --sil-_sc-line: var(--sil-raw-nocturne-line);
  --sil-_sc-edge-solid: var(--sil-raw-nocturne-edge-solid);

  --sil-_sc-text: var(--sil-raw-nocturne-text);
  --sil-_sc-muted: var(--sil-raw-nocturne-muted);
  --sil-_sc-accent: var(--sil-raw-nocturne-accent);
  --sil-_sc-accent-hover: var(--sil-raw-nocturne-accent-hover);
  --sil-_sc-accent-soft: var(--sil-raw-nocturne-accent-soft);
  --sil-_sc-on-accent: var(--sil-raw-nocturne-on-accent);
  --sil-_sc-focus: var(--sil-raw-nocturne-focus);
  --sil-_sc-focus-halo: var(--sil-raw-nocturne-focus-halo);
  --sil-_sc-index: var(--sil-raw-nocturne-index);

  --sil-_sc-sleeve: var(--sil-raw-nocturne-sleeve);
  --sil-_sc-membrane: var(--sil-raw-nocturne-membrane);
  --sil-_sc-scrim: var(--sil-raw-nocturne-scrim);
  --sil-_sc-backdrop: var(--sil-raw-nocturne-backdrop);
  --sil-_sc-shadow: var(--sil-raw-nocturne-shadow);
  --sil-_sc-overlay-edge: var(--sil-raw-nocturne-overlay-edge);
  --sil-_sc-overlay-lip: var(--sil-raw-nocturne-overlay-lip);
  --sil-_sc-overlay-shadow: var(--sil-raw-nocturne-overlay-shadow);
  --sil-_sc-table-head: var(--sil-raw-nocturne-table-head);
  --sil-_sc-table-rule: var(--sil-raw-nocturne-table-rule);
  --sil-_sc-table-group: var(--sil-raw-nocturne-table-group);

  --sil-_sc-contour-a: var(--sil-raw-nocturne-contour-a);
  --sil-_sc-contour-b: var(--sil-raw-nocturne-contour-b);
  --sil-_sc-contour-soft: var(--sil-raw-nocturne-contour-soft);

  --sil-_sc-success: var(--sil-raw-nocturne-success);
  --sil-_sc-success-soft: var(--sil-raw-nocturne-success-soft);
  --sil-_sc-success-ring: var(--sil-raw-nocturne-success-ring);
  --sil-_sc-warning: var(--sil-raw-nocturne-warning);
  --sil-_sc-warning-soft: var(--sil-raw-nocturne-warning-soft);
  --sil-_sc-warning-ring: var(--sil-raw-nocturne-warning-ring);
  --sil-_sc-danger: var(--sil-raw-nocturne-danger);
  --sil-_sc-danger-soft: var(--sil-raw-nocturne-danger-soft);
  --sil-_sc-danger-ring: var(--sil-raw-nocturne-danger-ring);
`;

export const SEMANTIC_TOKEN_BODY = `
  color-scheme: var(--sil-_sc-color-scheme, light);

  /* Typography */
  --sil-font-family-sans: var(--sil-font-sans, var(--sil-raw-font-sans));
  --sil-font-family-mono: var(--sil-font-mono, var(--sil-raw-font-mono));
  --sil-font-size-xs: var(--sil-raw-font-size-xs);
  --sil-font-size-sm: var(--sil-control-font-size-sm, var(--sil-raw-font-size-sm));
  --sil-font-size-md: var(--sil-control-font-size-md, var(--sil-raw-font-size-md));
  --sil-font-size-lg: var(--sil-control-font-size-lg, var(--sil-raw-font-size-lg));
  --sil-font-size-body: var(--sil-raw-font-size-body);
  --sil-font-size-dialog: var(--sil-raw-font-size-dialog);

  /* Spacing Scale (4 · 8 · 12 · 16 · 24 · 32) */
  --sil-space-none: var(--sil-raw-space-0);
  --sil-space-micro: var(--sil-raw-space-1);  /* 4px */
  --sil-space-xs: var(--sil-raw-space-2);     /* 8px */
  --sil-space-3: var(--sil-raw-space-3);      /* 12px */
  --sil-space-sm: var(--sil-raw-space-4);     /* 16px */
  --sil-space-md: var(--sil-raw-space-6);     /* 24px */
  --sil-space-lg: var(--sil-raw-space-8);     /* 32px */
  --sil-space-xl: var(--sil-raw-space-12);    /* 48px */

  /* Radii & Control Dimensions */
  --sil-radius-sm: var(--sil-control-radius-sm, var(--sil-raw-radius-sm));
  --sil-radius-md: var(--sil-control-radius-md, var(--sil-raw-radius-md));
  --sil-radius-lg: var(--sil-control-radius-lg, var(--sil-raw-radius-lg));
  --sil-radius-card: var(--sil-card-radius, var(--sil-raw-radius-card));
  --sil-radius-raised: var(--sil-raw-radius-raised);
  --sil-radius-raised-outer: var(--sil-raw-radius-raised-outer);
  --sil-radius-contour: var(--sil-raw-radius-contour);
  --sil-radius-item: var(--sil-raw-radius-item);
  --sil-radius-icon: var(--sil-raw-radius-icon);
  --sil-radius-xl: var(--sil-raw-radius-xl);
  --sil-radius-pill: var(--sil-raw-radius-pill);

  --sil-icon-size-sm: var(--sil-raw-icon-sm);
  --sil-icon-size-md: var(--sil-raw-icon-md);
  --sil-icon-size-lg: var(--sil-raw-icon-lg);
  --sil-touch-target-min: 44px;

  /* Silica Core Roles (Canvas / Surface / Raised) */
  --sil-canvas: var(--sil-canvas-bg, var(--sil-_sc-canvas, var(--sil-raw-chalk-canvas)));
  --sil-surface: var(--sil-_sc-surface, var(--sil-raw-chalk-surface));
  --sil-raised: var(--sil-_sc-raised, var(--sil-raw-chalk-raised));
  --sil-paper: var(--sil-_sc-paper, var(--sil-raw-chalk-paper));
  --sil-line: var(--sil-border, var(--sil-_sc-line, var(--sil-raw-chalk-line)));
  --sil-edge-solid: var(--sil-_sc-edge-solid, var(--sil-raw-chalk-edge-solid));

  --sil-text: var(--sil-text-primary, var(--sil-_sc-text, var(--sil-raw-chalk-text)));
  --sil-muted: var(--sil-text-muted, var(--sil-_sc-muted, var(--sil-raw-chalk-muted)));
  --sil-accent: var(--sil-primary, var(--sil-_sc-accent, var(--sil-raw-chalk-accent)));
  --sil-accent-hover: var(--sil-_sc-accent-hover, var(--sil-raw-chalk-accent-hover));
  --sil-accent-soft: var(--sil-primary-soft, var(--sil-_sc-accent-soft, var(--sil-raw-chalk-accent-soft)));
  --sil-on-accent: var(--sil-_sc-on-accent, var(--sil-raw-chalk-on-accent));
  --sil-focus: var(--sil-focus-ring, var(--sil-_sc-focus, var(--sil-raw-chalk-focus)));
  --sil-focus-halo: var(--sil-_sc-focus-halo, var(--sil-raw-chalk-focus-halo));
  --sil-focus-shadow: 0 0 0 1px var(--sil-focus), 0 0 0 4px var(--sil-focus-halo);
  --sil-index: var(--sil-_sc-index, var(--sil-raw-chalk-index));

  --sil-sleeve: var(--sil-_sc-sleeve, var(--sil-raw-chalk-sleeve));
  --sil-membrane: var(--sil-_sc-membrane, var(--sil-raw-chalk-membrane));
  --sil-scrim: var(--sil-_sc-scrim, var(--sil-raw-chalk-scrim));

  --sil-contour-a: var(--sil-_sc-contour-a, var(--sil-raw-chalk-contour-a));
  --sil-contour-b: var(--sil-_sc-contour-b, var(--sil-raw-chalk-contour-b));
  --sil-contour-soft: var(--sil-_sc-contour-soft, var(--sil-raw-chalk-contour-soft));

  /* Semantic Mapped Surface Tokens */
  --sil-color-surface-canvas: var(--sil-canvas);
  --sil-color-surface-solid: var(--sil-surface);
  --sil-color-surface-glass: var(--sil-surface);
  --sil-color-surface-elevated: var(--sil-raised);
  --sil-color-surface-recessed: var(--sil-canvas);
  --sil-color-surface-overlay: var(--sil-raised);
  --sil-color-surface-rail: var(--sil-canvas);
  --sil-color-surface-lens: var(--sil-surface);
  --sil-color-surface-control: var(--sil-surface);
  --sil-color-surface-control-hover: var(--sil-accent-soft);
  --sil-color-surface-overlay-control: var(--sil-raised);
  --sil-color-backdrop: var(--sil-_sc-backdrop, var(--sil-raw-chalk-backdrop));

  /* Colors — Text & Foreground */
  --sil-color-text-primary: var(--sil-text);
  --sil-color-text-secondary: var(--sil-text-secondary, var(--sil-muted));
  --sil-color-text-muted: var(--sil-muted);
  --sil-color-text-on-primary: var(--sil-on-accent);

  /* Colors — Actions */
  --sil-color-action-primary: var(--sil-accent);
  --sil-color-action-primary-hover: var(--sil-accent-hover);
  --sil-color-action-primary-soft: var(--sil-accent-soft);
  --sil-color-action-primary-ring: var(--sil-primary-ring, var(--sil-accent));
  --sil-color-action-primary-text: var(--sil-on-accent);
  --sil-color-action-primary-fill: var(--sil-accent);
  --sil-color-action-primary-bg: var(--sil-accent);
  --sil-color-action-secondary-bg: var(--sil-surface);
  --sil-color-action-ghost-bg: transparent;
  --sil-color-action-hover: var(--sil-accent-soft);

  /* Colors — Borders, Dividers & Focus */
  --sil-color-border-subtle: var(--sil-line);
  --sil-color-border-strong: var(--sil-border-strong, var(--sil-muted));
  --sil-color-divider: var(--sil-line);
  --sil-color-focus-ring: var(--sil-focus);

  /* Colors — Semantic Feedback */
  --sil-color-status-success: var(--sil-success, var(--sil-_sc-success, var(--sil-raw-chalk-success)));
  --sil-color-status-success-soft: var(--sil-success-soft, var(--sil-_sc-success-soft, var(--sil-raw-chalk-success-soft)));
  --sil-color-status-success-ring: var(--sil-success-ring, var(--sil-_sc-success-ring, var(--sil-raw-chalk-success-ring)));

  --sil-color-status-warning: var(--sil-warning, var(--sil-_sc-warning, var(--sil-raw-chalk-warning)));
  --sil-color-status-warning-soft: var(--sil-warning-soft, var(--sil-_sc-warning-soft, var(--sil-raw-chalk-warning-soft)));
  --sil-color-status-warning-ring: var(--sil-warning-ring, var(--sil-_sc-warning-ring, var(--sil-raw-chalk-warning-ring)));

  --sil-color-status-danger: var(--sil-danger, var(--sil-_sc-danger, var(--sil-raw-chalk-danger)));
  --sil-color-status-danger-soft: var(--sil-danger-soft, var(--sil-_sc-danger-soft, var(--sil-raw-chalk-danger-soft)));
  --sil-color-status-danger-ring: var(--sil-danger-ring, var(--sil-_sc-danger-ring, var(--sil-raw-chalk-danger-ring)));

  /* Elevation: Flat matte rest surfaces; Study 08 precise edge + diffuse shadow on overlays */
  --sil-glass-backdrop-filter: blur(8px);
  --sil-shadow-raised: var(--sil-_sc-shadow, var(--sil-raw-chalk-shadow));
  --sil-overlay-edge: var(--sil-_sc-overlay-edge, var(--sil-raw-chalk-overlay-edge));
  --sil-overlay-lip: var(--sil-_sc-overlay-lip, var(--sil-raw-chalk-overlay-lip));
  --sil-overlay-shadow: var(--sil-_sc-overlay-shadow, var(--sil-raw-chalk-overlay-shadow));
  --sil-table-head: var(--sil-_sc-table-head, var(--sil-raw-chalk-table-head));
  --sil-table-rule: var(--sil-_sc-table-rule, var(--sil-raw-chalk-table-rule));
  --sil-table-group: var(--sil-_sc-table-group, var(--sil-raw-chalk-table-group));
  --sil-chart-1: var(--sil-accent);
  --sil-chart-2: var(--sil-color-status-success);
  --sil-chart-3: var(--sil-muted);
  --sil-chart-grid: var(--sil-line);
  --sil-shadow-glass: none;
  --sil-shadow-glass-hover: none;
  --sil-shadow-glass-recessed: none;
  --sil-shadow-glass-overlay: var(--sil-overlay-shadow);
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
  :host([data-theme="atelier"]) {
    ${ATELIER_THEME_VARS_CSS}
  }
  :host([data-theme="nocturne"]) {
    ${NOCTURNE_THEME_VARS_CSS}
  }
  :host-context([data-theme="dark"]) {
    ${DARK_THEME_VARS_CSS}
  }
  :host-context([data-theme="atelier"]) {
    ${ATELIER_THEME_VARS_CSS}
  }
  :host-context([data-theme="nocturne"]) {
    ${NOCTURNE_THEME_VARS_CSS}
  }
`;

export const ROOT_TOKENS_CSS = /* css */ `:root {\n${PRIMITIVES_TOKEN_BODY}\n${LIGHT_THEME_VARS_CSS}\n${SEMANTIC_TOKEN_BODY}\n  --sil-control-height-sm: var(--sil-raw-height-sm);\n  --sil-control-height-md: var(--sil-raw-height-md);\n  --sil-control-height-lg: var(--sil-raw-height-lg);\n  --sil-motion-speed: 0.8;\n}\n\nhtml[data-theme="light"], [data-theme="light"] {\n${LIGHT_THEME_VARS_CSS}\n}\n\nhtml[data-theme="dark"], [data-theme="dark"] {\n${DARK_THEME_VARS_CSS}\n}\n\nhtml[data-theme="atelier"], [data-theme="atelier"] {\n${ATELIER_THEME_VARS_CSS}\n}\n\nhtml[data-theme="nocturne"], [data-theme="nocturne"] {\n${NOCTURNE_THEME_VARS_CSS}\n}\n`;
