# Silica UI

Framework-agnostic custom elements with shared theme tokens, matte surfaces, lightweight native motion, and form-associated controls. Includes adapters for React (18 & 19), Vue 3, and Angular (17+).

Documentation & demos: [silica-ui.space](https://silica-ui.space)

Upgrading from `0.x` (`ui-*` tags)? See the [migration guide](docs/migration-sil-prefix.md).

## Installation

```bash
npm install silica-ui
```

> Zero runtime dependencies. Framework adapters are separate subpath imports with optional peer dependencies.

Set `data-theme="light"`, `"dark"`, `"atelier"`, or `"nocturne"` once on `<html>` — or use `setTheme()`, `getTheme()`, and `toggleTheme()` from `silica-ui` to switch themes globally. Components install their shared theme tokens automatically. Import `silica-ui/tokens.css` if application styles need the tokens before any component mounts.

```js
import { setTheme, toggleTheme } from 'silica-ui';
setTheme('dark'); // 'light' | 'dark' | 'atelier' | 'nocturne' | 'system'
toggleTheme();    // toggles light <-> dark or atelier <-> nocturne
```

---

## Quick Start

### Vanilla JS / HTML

Choose automatic registration for convenience, or explicit registration for control:

```js
// Option A: automatically register the components you use
import 'silica-ui/register/button';
import 'silica-ui/register/input';
import 'silica-ui/register/switch';

// Option B: explicitly register a component
import { defineButton } from 'silica-ui/button';
defineButton();

// Option C: automatically register the entire library
import 'silica-ui/register';

// Or explicitly register everything:
// import { registerAll } from 'silica-ui';
// registerAll();
```

Use one option as appropriate for your application. Registration is safe to repeat.
Component-family registration includes its compound children: for example,
`silica-ui/register/tabs` defines both `sil-tabs` and `sil-tab-panel`.
Bare component imports such as `import 'silica-ui/button'` intentionally do not
register elements; they expose classes and `define*()` functions without registration side effects.

```html
<sil-button variant="accent" size="md">Deploy Build</sil-button>
<sil-switch name="approval" checked>Human-in-the-Loop Gate</sil-switch>
```

---

### React (18 & 19)

The React adapter forwards refs, syncs boolean/object properties, and maps custom events to `on*` props:

```tsx
import { useRef } from 'react';
import { SilButton, SilCheckbox, SilInput, SilDialog, type SilDialogElement } from 'silica-ui/react';

export function App() {
  const modalRef = useRef<SilDialogElement>(null);

  return (
    <>
      <SilInput label="Workspace" required clearable onChange={(e) => console.log(e.detail.value)} />
      <SilCheckbox label="Enable telemetry" onSilCheckboxChange={(e) => console.log(e.detail.checked)} />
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

Register elements globally with the `SilicaUI` plugin (or import `v-model`-ready wrappers):

**`vite.config.js`** (required only when writing native `<sil-*>` tags in templates):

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

**`main.ts` & component template**:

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

> Measure your application's production bundle when choosing between full-library registration and individual component imports.

Import `CUSTOM_ELEMENTS_SCHEMA`, `SILICA_UI_DIRECTIVES` (providing native `ControlValueAccessor` support for `formControlName` and `[(ngModel)]` across `sil-input`, `sil-checkbox`, `sil-radio`, `sil-radio-group`, `sil-switch`, and `sil-select`):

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

## Styling & Layout Bundles

Silica ships modular, zero-build CSS bundles wrapped in CSS Cascade Layers (`@layer silica.base, silica.layout, silica.utilities;`), so your own CSS or Tailwind always overrides cleanly without `!important`:

| Import | Contents |
| --- | --- |
| `silica-ui/tokens.css` | CSS custom properties for all 4 themes (`light`, `atelier`, `dark`, `nocturne`) |
| `silica-ui/styles.css` | Tokens + minimal `@layer silica.base` defaults |
| `silica-ui/layout.css` | Layout primitives + short spacing/grid/flex utilities (no reset) |
| `silica-ui/utilities.css` | Theme-dynamic surfaces, borders, Silica diagonal radii, typography & a11y helpers |
| `silica-ui/all.css` | Single drop-in bundle: tokens + base + layout + utilities |

Mix **semantic layout primitives**, **Silica archetypes**, and **short utility classes** freely:

- **Layout (`layout.css`):** `.sil-container(-sm|-md|-lg|-full)`, `.sil-app-shell`, `.sil-section`, `.sil-stack`, `.sil-row`/`.sil-cluster`, `.sil-split`, `.sil-center`, `.sil-sidebar` (`.sil-sidebar-end`), `.sil-grid`, `.sil-cols-1..12` & responsive `.sil-cols-sm|md|lg-*`, `.sil-span-*`, `.sil-flex`, `.sil-flex-md-row`, `.sil-gap-0..12` / `.sil-gap-xs..xl`, logical padding/margin (`.sil-p-*`, `.sil-px-*`, `.sil-py-*`, `.sil-ps-*`, `.sil-pe-*`, `.sil-m-*`, `.sil-mt-*`, `.sil-mb-*`, `.sil-mx-auto`), `.sil-space-y-*`, `.sil-space-x-*`, positioning (`.sil-relative`, `.sil-absolute`, `.sil-fixed`, `.sil-sticky`, `.sil-inset-0`, `.sil-z-10..50`), aspect ratios (`.sil-aspect-square|card|video|wide`, `.sil-cover`, `.sil-contain`), `.sil-hide-mobile`, `.sil-hide-desktop`.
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
        <span class="sil-eyebrow">release 1.2.0</span>
        <p class="sil-caption sil-m-0">Zero runtime dependencies.</p>
      </div>
    </section>
  </main>
</div>
```

---

## Development

Requires Node.js 20+.

- `npm run dev` — generate showcases & start the interactive Component Studio
- `npm run showcases` - regenerate standalone HTML demos for offline use
- `npm run build` — build ES library bundles (`dist/`) and TypeScript definitions (`dist/types/`)
- `npm run check` — syntax-verify all source modules and adapters
- `npm test` — run Playwright browser specs (`playwright.config.js`)

The library currently defines 72 custom elements, including compound children. The complete registration inventory is exported as `SILICA_ELEMENTS` from `silica-ui`. Run the Component Studio with `npm run dev` to explore the components.

Consumer verification notes and measurements are documented in [bundle measurements](docs/bundle-sizes.md) and [component API reference](docs/component-api.md).

## Consumer verification

After building, run `npm run test:registration`, `npm run test:api`, `npm run test:consumers`, and `npm run test:bundles`. Framework wrappers automatically register only their component family; unused wrappers are removable by production bundlers. Whole-library registration remains explicit.

### Verification code input

```html
<sil-otp name="code" length="6" label="Verification code" required></sil-otp>
```

Import `silica-ui/register/otp` to register the component. Set `length` (or the JavaScript `length` property) to an integer from 1 to 12; the default is 6. The input accepts digits, supports paste and one-time-code autofill, and emits `sil-otp-input` and `sil-otp-complete`. A required code must contain the configured number of digits to pass form validation.
