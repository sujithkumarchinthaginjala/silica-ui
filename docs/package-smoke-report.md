# Package smoke test — 2026-12-06

Built and packed `silica-ui@0.1.0`, installed the actual tarball into three independent consumer applications outside the repository, and tested their production output. Nothing was published.

## Artifact

- File: `silica-ui-0.1.0.tgz` (334,224 bytes).
- SHA-256: `4d5caa72b1323e90943d37785059a7ef0b226d8a8398d0723120d7e991bdb161`.
- 66 archive files, including `README.md`, `package.json`, built `dist/` modules, and 20 `.d.ts` files.
- No standalone `src/`, tests, or configuration files. All explicit package export targets exist.
- **Source disclosure:** the 22 distributed source maps embed original source text. Excluding the `src/` directory does not make this a source-free distribution.
- Each consumer's lockfile integrity matches this tarball; sampled installed runtime files also match the current build byte for byte.

## Results

| Consumer | Rendering and motion | Event/model updates | TypeScript | Production build |
| --- | --- | --- | --- | --- |
| React 19.3.1 + Vite 6.4.6 | Pass | `onChange`, one event per selection | Pass | Pass |
| Vue 3.5.47 + Vite 6.4.6 | Pass | `@change` and model value, one event per selection | Pass | Pass |
| Angular 20.3.36 / CLI 20.3.43 | Pass | `[(ngModel)]`, `formControlName`, touched and disabled | Pass | Pass, with lazy route |

Tests use the package's framework adapters. Both controls render; Three.js draws nontransparent WebGL pixels; button presses change the GSAP transform; dropdowns create their animation timeline and open successfully. Selection, programmatic value changes, and disabled-property updates work. Browser page-error logs are empty. Screenshots were inspected; they show the final disabled state after interaction tests.

TypeScript 5.9.3 language-service probes return expected property completions and typed hover information with zero diagnostics. React/Vue probes cover adapter properties and dropdown event values; Angular probes cover the custom-element API and value accessor. Consumer production builds also compile their templates/types. This verifies the compiler/language-service output, not an interactive editor's hover UI or Angular-specific template autocomplete.

## Issues fixed during testing

- Added reflected properties and pre-upgrade property handling to button and dropdown so framework property writes affect actual attributes and native controls.
- Disabled Vue automatic attribute inheritance because the adapter already forwards attributes/listeners; this avoids duplicate forwarding.
- Added the dropdown change and model-update callback types to the generated Vue declarations.
- Rebuilt, repacked, and reinstalled the corrected artifact in all consumers before the final checks.

Six targeted repository regression tests also pass: button clicks/disabled state, dropdown selection/events, dropdown keyboard navigation, and shared sm/md/lg rendered sizing.

## Build conditions and scope

React and Vue fixtures split framework, Three.js, and GSAP vendor chunks. Angular uses a lazy-loaded workflow route, with an initial bundle of approximately 237 kB and its default budget unchanged. An eager Angular integration exceeded the default 1 MB initial-bundle error limit; the lazy workflow chunk is approximately 952 kB. The passing build should not be interpreted as a small eager bundle.

Runtime checks ran in Chromium with SwiftShader. This is a two-component framework integration smoke test, not cross-browser certification, physical-GPU visual validation, or a complete standards audit. Framework form-model integration is covered; native `FormData` participation is not established by these tests.

## Evidence and reproduction

The temporary workspace is `C:\Users\lenovo\AppData\Local\Temp\silica-ui-0.1.0-smoke-20261206\sandbox`. Its `react`, `vue`, and `angular` directories contain installed consumer applications. Its `results` directory contains `browser-results.json`, `types-results.json`, `versions.json`, and screenshots for each consumer.

From the repository, build and inspect:

```powershell
npm run build
npm pack
node scripts/audit-package.mjs
```

In each existing consumer directory, install the artifact and build:

```powershell
npm install C:\Web_Components\silica-ui-0.1.0.tgz --force --no-audit --no-fund
npm run build
```

Then run the production-browser and language-service checks from the repository:

```powershell
node scripts/smoke-package-browser.mjs
node scripts/smoke-package-types.mjs
npm test -- tests/components.spec.js --workers=1 --grep 'button responds|dropdown selection|dropdown keyboard|controls share'
```

`scripts/create-package-smoke.mjs` generates the fixture files at the temporary path above; Angular must first be scaffolded there with CLI 20.3.43. Running the generator resets the fixture manifests, so reinstall the tarball afterward. No consumer app uses repository source aliases.
