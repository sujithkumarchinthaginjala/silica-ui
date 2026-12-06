# Spatial Glass UI

Framework-agnostic custom elements with an optical glass visual style. The design reference and component workflow are in [the blueprint](ai_context_implementation_blueprint.md).

## Development

Requires Node.js 20 or newer and npm. Run `npm install`, then `npm run dev` and open the printed local URL for the component studio. Run `npm run check` for syntax checks and `npm run build` to build the studio and standalone demos. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

Run `npx playwright install chromium` once, then `npm test` for the browser regression suite. See [the component API](docs/component-api.md) for current behavior and known limitations.
The [standards audit](docs/standards-audit.md) tracks remaining accessibility and native behavior work.

Import `./src/index.js` to register all current elements, or import an individual file from `src/components/`. Package subpath exports provide individual components. The root `index.js` and original `components/` paths remain as compatibility entry points. The source imports `three` and `gsap` as bare module specifiers, so it needs a bundler or an import map.

## Repository layout

The studio sidebar opens the developer showcases. Each `demos/ui-*-docs.html` file also opens directly in a browser and loads Three.js and GSAP from esm.sh. Edit the shared layout in `scripts/build-showcases.mjs`, the playground and catalog in `demos/showcase/`, or the Atlas recipes in `demos/*.html` (button, dropdown, input, and tabs). Run `npm run showcases` to regenerate the standalone files. Development startup and production builds regenerate them automatically.

- `src/components/` contains the canonical component implementations; `src/index.js` is the aggregate library entry.
- `components/` contains compatibility re-exports for the original file paths. New code belongs in `src/`.
- `docs/` contains the API reference; the root blueprint remains the design reference.
- `tests/` contains browser regression tests and `playwright.config.js` configures their runner.
- `index.html` opens the component studio. Each page under `demos/` also opens directly through Vite. `dist/` is generated and ignored.

The current build produces the studio and demos. A publishable library build and release pipeline are still needed.

Available elements: `ui-accordion`, `ui-accordion-item`, `ui-button`, `ui-card`, `ui-carousel`, `ui-carousel-slide`, `ui-dropdown`, `ui-input`, `ui-modal`, `ui-modal-view`, `ui-tabs`, `ui-tab-panel`, `ui-stepper`, `ui-step`, `ui-step-panel`, `ui-snackbar`, `ui-toast`, and `ui-toast-stack`. The toggle described in the blueprint is not yet present. Set `data-theme="dark"` or `data-theme="light"` on the root HTML element. Consumers may supply the Liter font and override supported `--ui-*` variables.

## Release status

The **Optical Stepper Deck** uses the supplied implementation in `src/components/ui-stepper.js`. Import `spatial-glass-ui/stepper` for `ui-stepper`, `ui-step`, and `ui-step-panel`. The studio and generated [standalone demo](demos/ui-stepper-demo.html) use that same source; edit `demos/stepper.html` for demo changes. Horizontal, vertical split, and vertical inline layouts share the Iris/Sapphire theme and control sizing tokens.

This is a development foundation, not a published production release. Before release, complete browser and assistive technology testing, form and framework integration, API and TypeScript documentation, rendering performance and lifecycle audits, and a security and dependency review. The smoke page and syntax check do not establish component correctness. Modules currently access browser globals at import time and are not safe to import directly during server-side rendering.
