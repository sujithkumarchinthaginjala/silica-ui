# Silica UI

Framework-agnostic Web Components with four cohesive themes, calm matte surfaces, lightweight CSS motion, native form participation, and modular `@layer` styling bundles. Includes typed adapters for **React (18 & 19)**, **Vue 3**, and **Angular (17+)**.

**Documentation & demos:** [silica-ui.space](https://silica-ui.space)

[![npm version](https://img.shields.io/npm/v/silica-ui)](https://www.npmjs.com/package/silica-ui)
[![Zero runtime dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#bundle-sizes)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Custom elements: 72](https://img.shields.io/badge/elements-72-5854b4)](#component-catalog)

> Upgrading from `0.x` (`ui-*` tags)? See the [migration guide](docs/migration-sil-prefix.md).

---

## Highlights

- **Zero runtime dependencies** — pure standards-based Web Components with native CSS transitions (no GSAP or animation library required).
- **72 custom elements** — covering forms, navigation, overlays, tables, pagination, charts, live support chat, AI prompting, and developer utilities.
- **Four built-in themes** — `light` (Chalk), `atelier`, `dark` (Graphite), and `nocturne`, plus global helpers (`setTheme`, `getTheme`, `toggleTheme`) and `<sil-theme-switch>`.
- **Native form participation** — `FormData`, reset, disabled-fieldset propagation, and constraint validation via `ElementInternals` plus `<sil-button type="submit|reset">`.
- **Modular CSS bundles** — opt-in `tokens.css`, `styles.css`, `layout.css`, `utilities.css`, and `all.css` wrapped in `@layer silica.base, silica.layout, silica.utilities;` so user CSS or Tailwind always overrides cleanly.
- **First-class DX** — dual ESM/CJS builds, `.d.ts` and `.d.cts` declarations with strongly typed `CustomEvent` details, `custom-elements.json`, and `vscode.html-data.json`.
- **Hardened by default** — centralized URL scheme policy, DOM-allowlist SVG icon sanitizer, safe text rendering, and WCAG 2.1 AA verification across all four themes.

---

## Installation

```bash
npm install silica-ui
```

Requires **Node.js 20+** for development builds. Framework adapters are separate subpath imports with optional peer dependencies (`react >=18`, `vue >=3.3`, `@angular/core >=17`, `@angular/forms >=17`).

---

## Global Theming

Configure your app theme once in a shared `theme.ts` module and import it **before** mounting your app (works identically in HTML, React, Vue, and Angular):

```ts
// theme.ts
import 'silica-ui/all.css';
import { setupTheme } from 'silica-ui';

export const theme = setupTheme({
  default: 'system',          // 'system' | 'light' | 'dark' | 'atelier' | 'nocturne'
  storageKey: 'my-app:theme', // omit for storage-free mode
});
```

Import `./theme` once in your browser entry point (`main.ts` / `main.tsx` / `<script type="module">`). `setupTheme()` creates a single active controller per document (safe to call repeatedly during HMR), restores a valid saved preference first, follows `prefers-color-scheme` while `'system'` is active, syncs across tabs via `storage` events, and sets both `data-theme` and `style.colorScheme` on `document.documentElement`.

Controller API:
- `theme.set(preference)` — apply and persist a preference (`'system' | 'light' | 'dark' | 'atelier' | 'nocturne'`).
- `theme.getPreference()` — return the user's chosen preference (including `'system'`).
- `theme.getTheme()` — return the resolved active palette (`'light' | 'dark' | 'atelier' | 'nocturne'`).
- `theme.subscribe(listener)` — observe `{ preference, theme }` updates; returns an unsubscribe function.
- `theme.destroy()` — remove listeners and release the active controller.

Drop in `<sil-theme-switch>` to synchronize automatically with the controller:

```html
<!-- Recommended settings control: System · Light · Dark -->
<sil-theme-switch mode="system"></sil-theme-switch>

<!-- All 4 palettes + System -->
<sil-theme-switch mode="all" include-system></sil-theme-switch>

<!-- Existing modes remain supported -->
<sil-theme-switch></sil-theme-switch>
<sil-theme-switch mode="all"></sil-theme-switch>
<sil-theme-switch mode="pair" pair="warm"></sil-theme-switch>
<sil-theme-switch themes="system,light,dark,atelier,nocturne"></sil-theme-switch>
```

Events:
- `sil-theme-preference-change` — fires when the user's preference changes (`{ preference, previousPreference, theme, previousTheme, tone }`).
- `sil-theme-change` — fires when the resolved palette changes (`{ theme, previousTheme, tone, preference, previousPreference }`).

For **SSR & first paint**, use `getThemeInitScript({ default: 'system', storageKey: 'my-app:theme' })` in `<head>` (or serve it as a static file for strict CSP without `'unsafe-inline'`).

Theming is strictly **global** on `document.documentElement` — once configured in `theme.ts` / `theme-init`, every Silica component inherits the active palette automatically with zero theme attributes or properties on component tags.

Global helpers:

```js
import { setTheme, getTheme, toggleTheme } from 'silica-ui';

setTheme('dark');    // updates the global theme (and active controller, if initialized)
getTheme();          // returns the active global palette
toggleTheme();       // toggles light <-> dark or atelier <-> nocturne
```

Components install their shared theme tokens automatically. Import `silica-ui/tokens.css` (or `silica-ui/all.css`) if your application CSS references tokens before any component mounts.

---

## Quick Start

### Vanilla JS / HTML

Choose automatic family registration for convenience, or explicit registration for full control:

```js
// Option A: automatically register individual component families
import 'silica-ui/register/button';
import 'silica-ui/register/input';
import 'silica-ui/register/switch';

// Option B: explicitly register a component (side-effect-free import)
import { defineButton } from 'silica-ui/button';
defineButton();

// Option C: automatically register all 72 custom elements
import 'silica-ui/register';

// Or explicitly:
// import { registerAll } from 'silica-ui';
// registerAll();
```

Registration is idempotent (safe to repeat) and family registrars include compound children — for example, `silica-ui/register/tabs` defines both `sil-tabs` and `sil-tab-panel`. Bare imports like `import 'silica-ui/button'` are side-effect-free and expose classes and `define*()` functions only.

```html
<sil-button variant="primary" size="md">Deploy Build</sil-button>
<sil-switch name="approval" checked>Human-in-the-Loop Gate</sil-switch>
```

---

### React (18 & 19)

React wrappers register only their component family, forward refs, sync object/boolean properties, and map custom events to typed `on*` props:

```tsx
import { useRef } from 'react';
import {
  SilButton,
  SilCheckbox,
  SilInput,
  SilDialog,
  type SilDialogElement,
} from 'silica-ui/react';

export function App() {
  const modalRef = useRef<SilDialogElement>(null);

  return (
    <>
      <SilInput
        label="Workspace"
        required
        clearable
        onChange={(e) => console.log(e.detail.value)}
      />
      <SilCheckbox
        label="Enable telemetry"
        onSilCheckboxChange={(e) => console.log(e.detail.checked)}
      />
      <SilButton variant="primary" onClick={() => modalRef.current?.show()}>
        Open Modal
      </SilButton>
      <SilDialog ref={modalRef} placement="center" label="Release details">
        <p>Silica Top-Layer Dialog</p>
      </SilDialog>
    </>
  );
}
```

---

### Vue 3

Use `v-model`-ready wrappers or register all `<sil-*>` tags globally with the `SilicaUI` plugin:

**`vite.config.js`** (needed only when writing native `<sil-*>` tags directly in templates):

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('sil-'),
        },
      },
    }),
  ],
});
```

**`main.ts` & component template:**

```ts
import { createApp } from 'vue';
import { SilicaUI } from 'silica-ui/vue';
import App from './App.vue';

createApp(App).use(SilicaUI).mount('#app');
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { SilSwitch, SilInput } from 'silica-ui/vue';

const enabled = ref(true);
const name = ref('');
</script>

<template>
  <SilInput v-model="name" label="Project Name" clearable />
  <SilSwitch v-model="enabled">Auto-sync shaders</SilSwitch>
  <sil-button variant="accent">Native Custom Element</sil-button>
</template>
```

---

### Angular (17+)

`SILICA_UI_DIRECTIVES` provides native `ControlValueAccessor` support for `formControlName` and `[(ngModel)]` across `sil-input`, `sil-checkbox`, `sil-radio`, `sil-radio-group`, `sil-switch`, and `sil-select`:

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SILICA_UI_DIRECTIVES } from 'silica-ui/angular';
import 'silica-ui/register/button';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule, ...SILICA_UI_DIRECTIVES],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <form [formGroup]="form">
      <sil-input formControlName="workspace" label="Workspace" clearable></sil-input>
      <sil-checkbox formControlName="agreed" label="Accept SLA"></sil-checkbox>
      <sil-switch formControlName="notifications">Live Alerts</sil-switch>
      <sil-radio-group formControlName="tier" label="Tier">
        <sil-radio value="edge" label="Edge"></sil-radio>
        <sil-radio value="prism" label="Optical Prism"></sil-radio>
      </sil-radio-group>
      <sil-button type="submit" variant="accent">Save</sil-button>
    </form>
  `,
})
export class SettingsComponent {
  form = new FormGroup({
    workspace: new FormControl(''),
    agreed: new FormControl(false),
    notifications: new FormControl(true),
    tier: new FormControl('edge'),
  });
}
```

---

## Component Catalog

72 custom elements exported in `SILICA_ELEMENTS` — full props, events, and slots are documented in [component-api.md](docs/component-api.md):

| Category | Custom Elements |
| --- | --- |
| **Actions & Controls** | `sil-button`, `sil-copy-button`, `sil-theme-switch`, `sil-icon`, `sil-badge`, `sil-kbd` |
| **Forms & Inputs** | `sil-input` *(incl. `type="date"`, `type="time"`, `type="tel"` dial-code picker)*, `sil-input-group`, `sil-textarea`, `sil-number-field`, `sil-otp`, `sil-checkbox`, `sil-switch`, `sil-radio`, `sil-radio-group`, `sil-select`, `sil-combobox`, `sil-slider`, `sil-tag-input`, `sil-file-picker` |
| **Navigation & Menus** | `sil-header`, `sil-footer`, `sil-navigation-menu`, `sil-navigation-item`, `sil-navigation-link`, `sil-breadcrumb`, `sil-breadcrumb-item`, `sil-tabs`, `sil-tab-panel`, `sil-pagination`, `sil-menu` *(option menu with submenus & `mode="tree"`)*, `sil-command`, `sil-command-item`, `sil-stepper`, `sil-step`, `sil-step-panel` |
| **Overlays & Disclosure** | `sil-dialog`, `sil-dialog-view`, `sil-drawer`, `sil-popover`, `sil-tooltip`, `sil-accordion`, `sil-accordion-item`, `sil-collapsible` |
| **Feedback & Status** | `sil-alert`, `sil-toast`, `sil-toast-stack`, `sil-snackbar`, `sil-progress`, `sil-loader`, `sil-skeleton`, `sil-empty` |
| **Data Display & Layout** | `sil-table` *(normal table & data table with `<sil-select>` filter and embedded `<sil-pagination>`)*, `sil-card`, `sil-avatar`, `sil-avatar-group`, `sil-carousel`, `sil-carousel-slide`, `sil-resizable`, `sil-divider`, `sil-timeline`, `sil-code-block` |
| **Charts** | `sil-line-chart`, `sil-bar-chart`, `sil-ring-chart`, `sil-activity-grid` |
| **AI & Support Chat** | `sil-chat` *(inline or floating support widget)*, `sil-conversation`, `sil-message`, `sil-prompt-input`, `sil-reasoning`, `sil-tool-call` |

---

## Styling & Layout Bundles

Zero-build CSS bundles wrapped in CSS Cascade Layers (`@layer silica.base, silica.layout, silica.utilities;`), so your own styles or Tailwind always win without `!important`:

| Import | Raw | Gzip | Contents |
| --- | ---: | ---: | --- |
| `silica-ui/tokens.css` | `27.7 KiB` | **`4.9 KiB`** | CSS custom properties for all 4 themes (`light`, `atelier`, `dark`, `nocturne`) |
| `silica-ui/styles.css` | `28.1 KiB` | **`5.0 KiB`** | Tokens + minimal `@layer silica.base` defaults |
| `silica-ui/layout.css` | `12.8 KiB` | **`2.4 KiB`** | Layout primitives + short grid/flex/spacing utilities (no reset) |
| `silica-ui/utilities.css` | `12.3 KiB` | **`2.6 KiB`** | Theme-dynamic surfaces, archetypes, prose, typography & a11y helpers |
| `silica-ui/all.css` | `53.1 KiB` | **`9.5 KiB`** | Single drop-in bundle: tokens + base + layout + utilities |

Mix **semantic primitives**, **Silica archetypes**, and **short utility classes** freely:

- **Layout (`layout.css`):** `.sil-container(-sm|-md|-lg|-full)`, `.sil-app-shell`, `.sil-section`, `.sil-stack`, `.sil-row` / `.sil-cluster`, `.sil-split`, `.sil-center`, `.sil-sidebar` (`.sil-sidebar-end`), `.sil-grid`, `.sil-cols-1..12` & responsive `.sil-cols-sm|md|lg-*`, `.sil-span-*`, `.sil-flex`, `.sil-flex-md-row`, `.sil-gap-0..12` / `.sil-gap-xs..xl`, logical padding/margin (`.sil-p-*`, `.sil-px-*`, `.sil-py-*`, `.sil-ps-*`, `.sil-pe-*`, `.sil-m-*`, `.sil-mt-*`, `.sil-mb-*`, `.sil-mx-auto`), `.sil-space-y-*`, `.sil-space-x-*`, positioning (`.sil-relative`, `.sil-absolute`, `.sil-fixed`, `.sil-sticky`, `.sil-inset-0`, `.sil-z-10..50`), aspect ratios (`.sil-aspect-square|card|video|wide`, `.sil-cover`, `.sil-contain`), `.sil-hide-mobile`, `.sil-hide-desktop`.
- **Utilities & Archetypes (`utilities.css`):** `.sil-canvas`, `.sil-surface`, `.sil-raised`, `.sil-paper`, `.sil-accent-soft`, `.sil-success-soft`, `.sil-warning-soft`, `.sil-danger-soft`, `.sil-card-matte`, `.sil-card-raised`, `.sil-panel`, `.sil-toolbar`, `.sil-sticky-header`, `.sil-glass`, `.sil-backdrop`, `.sil-stat` (`.sil-stat-label`, `.sil-stat-value`), `.sil-prose`, `.sil-eyebrow`, `.sil-heading`, `.sil-subheading`, `.sil-caption`, `.sil-code`, `.sil-link`, `.sil-radius(-none|-sm|-lg|-full)`, `.sil-border(-t|-b|-s|-e|-0|-dashed|-accent|-success|-warning|-danger)`, `.sil-interactive`, `.sil-focus-ring`, `.sil-line-clamp-2|3`, `.sil-scrollbar-thin`, `.sil-transition`, `.sil-sr-only`.

```html
<link rel="stylesheet" href="node_modules/silica-ui/dist/all.css" />

<div class="sil-app-shell">
  <header class="sil-sticky-header sil-toolbar">
    <div class="sil-container sil-split sil-w-full">
      <span class="sil-eyebrow">silica studio</span>
      <sil-theme-switch mode="all" size="sm"></sil-theme-switch>
    </div>
  </header>

  <main class="sil-container sil-section sil-stack sil-gap-lg">
    <section class="sil-grid sil-cols-md-3 sil-gap-4">
      <div class="sil-stat">
        <span class="sil-stat-label">Revenue</span>
        <strong class="sil-stat-value">$24,800</strong>
      </div>
      <div class="sil-card-matte sil-flex sil-items-center sil-justify-between">
        <span>API Health</span>
        <sil-badge variant="success">Healthy</sil-badge>
      </div>
      <div class="sil-card-raised sil-stack sil-gap-2">
        <span class="sil-eyebrow">silica ui</span>
        <p class="sil-caption sil-m-0">Zero runtime dependencies.</p>
      </div>
    </section>
  </main>
</div>
```

---

## Forms, Icons & Security

### Native Form Controls

Form-associated components participate in `FormData`, reset, disabled-fieldset propagation, and constraint validation:

```html
<form id="verify">
  <sil-otp name="code" length="6" label="Verification code" required></sil-otp>
  <sil-select name="role" required>
    <option value="editor">Editor</option>
    <option value="admin">Admin</option>
  </sil-select>
  <sil-button type="submit" variant="primary">Verify</sil-button>
  <sil-button type="reset" variant="ghost">Reset</sil-button>
</form>
```

`<sil-otp>` clamps `length` to an integer from `1` to `12` (default `6`), supports paste and `one-time-code` autofill, and emits `sil-otp-input` and `sil-otp-complete`.

### Custom Icons & Trust Boundary

Register additional SVG glyphs via `registerIcons()` or `setIconResolver()`. All registered SVG markup passes through a DOM-based allowlist sanitizer that strips `<script>`, `<foreignObject>`, `<a>`, event handlers (`on*`), and unsafe URL schemes (`javascript:`, `vbscript:`, unsafe `data:`). Even so, treat `registerIcons()` input as trusted developer assets.

### URL Policy

Links and avatars across `<sil-avatar>`, `<sil-breadcrumb>`, `<sil-navigation-menu>`, `<sil-message>`, `<sil-chat>`, and `<sil-table>` are validated through the shared URL sanitizer (`https:`, `http:`, relative paths, and safe raster `data:image/*` for avatars only).

---

## Bundle Sizes

Production Vite builds, minified JavaScript, gzip (framework runtimes excluded; includes shared tokens). See [docs/bundle-sizes.md](docs/bundle-sizes.md) for the full report:

| Import | JavaScript | Gzip |
| --- | ---: | ---: |
| Badge registration | `30.3 KiB` | **`6.7 KiB`** |
| Icon registration | `39.1 KiB` | **`9.4 KiB`** |
| Button registration | `39.2 KiB` | **`8.6 KiB`** |
| Vue button (Vue external) | `39.8 KiB` | **`9.0 KiB`** |
| React button (React external) | `41.4 KiB` | **`9.6 KiB`** |
| Angular input (Angular external) | `92.0 KiB` | **`21.2 KiB`** |
| Whole library registration (72 elements) | `769.5 KiB` | **`161.9 KiB`** |

---

## Development & Verification

Requires **Node.js 20+**.

```bash
npm run dev              # build showcases & start the Component Studio
npm run showcases        # regenerate standalone offline HTML demos
npm run build            # emit ESM/CJS bundles, CSS, types (.d.ts/.d.cts) & metadata
npm run css              # emit tokens.css, styles.css, layout.css, utilities.css & all.css
npm run types            # emit TypeScript declarations
npm run typecheck        # type-check source & declarations
npm run check            # syntax-check all source modules and adapters
npm test                 # run Playwright browser suite (Chromium, Firefox, WebKit)
npm run test:registration
npm run test:api
npm run test:bundles
npm run test:consumers
npm run verify:release   # full pre-publish gate (also runs on prepublishOnly)
```

Metadata exports for editors and tooling:
- `silica-ui/custom-elements.json` — Custom Elements Manifest
- `silica-ui/vscode.html-data.json` — VS Code HTML autocomplete & hover data

---

## Documentation

- Live docs & interactive demos: [silica-ui.space](https://silica-ui.space)
- [Component API Reference](docs/component-api.md)
- [Bundle Size Measurements](docs/bundle-sizes.md)
- [0.x to 1.x Migration Guide](docs/migration-sil-prefix.md)

## License

[MIT](LICENSE)
