# Silica UI

Framework-agnostic Spatial Optical Glass custom elements powered by scissor-tested Three.js shaders, GSAP kinematics, and `ElementInternals` native forms — ready for Vanilla JS, React (18 & 19), Vue 3, and Angular (17+).

## Installation

```bash
npm install silica-ui
```

> Runtime dependencies (`three` and `gsap`) install automatically. React, Vue, and Angular adapters are tree-shakable subpath imports with optional peer dependencies.

Set `data-theme="light"` or `data-theme="dark"` on `<html>` to sync all optical surfaces automatically.

---

## Quick Start

### Vanilla JS / HTML

Import the entire library or individual components:

```js
// Option A: register all 22 elements
import { registerAll, Snackbar, Toast } from 'silica-ui';
registerAll();

// Option B: import individual components
import 'silica-ui/button';
import 'silica-ui/input';
import 'silica-ui/toggle';
```

```html
<ui-button variant="accent" size="md">Deploy Build</ui-button>
<ui-toggle name="approval" checked>Human-in-the-Loop Gate</ui-toggle>
```

---

### React (18 & 19)

The React adapter forwards refs, syncs boolean/object properties, and maps custom events to `on*` props:

```tsx
import { useRef } from 'react';
import { UiButton, UiCheckbox, UiInput, UiModal, Toast, type UiModalElement } from 'silica-ui/react';

export function App() {
  const modalRef = useRef<UiModalElement>(null);

  return (
    <>
      <UiInput label="Workspace" required clearable onChange={(e) => console.log(e.detail.value)} />
      <UiCheckbox label="Enable telemetry" onUiCheckboxChange={(e) => console.log(e.detail.checked)} />
      <UiButton variant="accent" onClick={() => modalRef.current?.show()}>
        Open Modal
      </UiButton>
      <UiModal ref={modalRef} placement="center">
        <p>Spatial Glass Top-Layer Dialog</p>
      </UiModal>
    </>
  );
}
```

---

### Vue 3

Register elements globally with the `SilicaUI` plugin (or import `v-model`-ready wrappers):

**`vite.config.js`** (required only when writing native `<ui-*>` tags in templates):

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('ui-'),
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
import { UiToggle, UiInput } from 'silica-ui/vue';

const enabled = ref(true);
const name = ref('');
</script>

<template>
  <UiInput v-model="name" label="Project Name" clearable />
  <UiToggle v-model="enabled">Auto-sync shaders</UiToggle>
  <ui-button variant="accent">Native Custom Element</ui-button>
</template>
```

---

### Angular (17+)

> Three.js + GSAP pushed an eager import over Angular CLI's default 1 MB initial-bundle budget in our smoke test.
> Prefer a lazy-loaded route for Silica UI workflows, or adjust the budgets in `angular.json` to suit your application.

Import `CUSTOM_ELEMENTS_SCHEMA`, `SILICA_UI_DIRECTIVES` (providing native `ControlValueAccessor` support for `formControlName` and `[(ngModel)]` across `ui-input`, `ui-checkbox`, `ui-radio`, `ui-radio-group`, `ui-toggle`, and `ui-dropdown`):

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SILICA_UI_DIRECTIVES } from 'silica-ui/angular';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule, ...SILICA_UI_DIRECTIVES],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <form [formGroup]="form">
      <ui-input formControlName="workspace" label="Workspace" clearable></ui-input>
      <ui-checkbox formControlName="agreed" label="Accept SLA"></ui-checkbox>
      <ui-toggle formControlName="notifications">Live Alerts</ui-toggle>
      <ui-radio-group formControlName="tier" label="Tier">
        <ui-radio value="edge" label="Edge"></ui-radio>
        <ui-radio value="prism" label="Optical Prism"></ui-radio>
      </ui-radio-group>
      <ui-button type="submit" variant="accent">Save</ui-button>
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

## Development

Requires Node.js 20+.

- `npm run dev` — generate showcases & start the interactive Component Studio
- `npm run build` — build ES library bundles (`dist/`) and TypeScript definitions (`dist/types/`)
- `npm run check` — syntax-verify all source modules and adapters
- `npm test` — run Playwright browser specs (`playwright.config.js`)

Available elements: `ui-accordion`, `ui-accordion-item`, `ui-button`, `ui-card`, `ui-carousel`, `ui-carousel-slide`, `ui-checkbox`, `ui-dropdown`, `ui-input`, `ui-modal`, `ui-modal-view`, `ui-radio`, `ui-radio-group`, `ui-snackbar`, `ui-step`, `ui-step-panel`, `ui-stepper`, `ui-tab-panel`, `ui-tabs`, `ui-toast`, `ui-toast-stack`, and `ui-toggle`.

See [docs/component-api.md](docs/component-api.md) and [docs/standards-audit.md](docs/standards-audit.md) for API contracts and ongoing accessibility audits.
