# Consumer API implementation status

Implemented locally in `C:\Web_Components`. Existing design work is preserved. Nothing has been published. This is a breaking migration and needs an appropriate release version.

## Completed implementation

1. **Registration and installation**: automatic `/register/<component>` entries, compound children, repeat-safe registration, side-effect-free explicit imports, ESM/CJS/declaration exports, and package side-effect metadata.
2. **Properties and attributes**: reflected accessors for attribute-only APIs, OTP/combobox/input-group labels and helpers, corrected value-versus-boolean attribute handling, React prop removal, and plain-text rendering for combobox empty messages and slider ticks.
3. **Forms**: inherited fieldset-disabled state separated from own disabled state; initial OTP/combobox reset values; state restoration for supported value controls; input-group native validity; textarea/input-group values preserved on reconnect.
4. **Frameworks and declarations**: Angular uses one canonical event per accessor and removes listeners on destruction; exported accessors have declarations; strict consumer TypeScript compilation with `skipLibCheck: false`; real React/Vue/Angular runtime checks.
5. **Silica namespace**: 53 `sil-*` tags, `Sil*` wrappers/classes, corresponding custom events, and `--sil-*` shared theme variables. `dialog`, `switch`, and `select` have semantic import aliases and explicit registrars. No legacy tag aliases. See [migration guide](migration-sil-prefix.md).
6. **Package hardening**: sample chart/options/navigation data moved to demos, generated custom-element/editor metadata, package consumer fixtures, measured bundle costs, updated README, and regenerated standalone showcases.

## Verification

- Production library build and metadata generation.
- JavaScript syntax check across source, registrars, adapters, and scripts.
- Production consumer registration bundle: compound children, isolation, repeat calls, SSR-safe import.
- Chromium API tests: all 53 element constructors, reflected values, text safety, fieldset recovery, own disabled state, FormData, reset, input-group validation, state restoration.
- Packed-package consumer compile: React 18 types, Vue 3 types, Angular 19 types, DOM tag map and registration imports.
- Chromium adapter runtime: React controlled and removed properties; Vue exactly-once model updates; Angular value writes, exactly-once changes, and listener cleanup.
- Offline package creation and local extraction for final consumer verification.

`npm run test:api`, `npm run test:registration`, and `npm run test:consumers` reproduce focused checks after `npm run build`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when the Playwright default browser is unavailable. Consumer tests normally install optional framework peers into a temporary workspace. For an already installed workspace, set `SILICA_CONSUMER_DIR` and `SILICA_CONSUMER_OFFLINE=1`; ensure that workspace contains the package being tested.

## Release gates and limits

- Firefox and WebKit remain unverified: automatic approval review blocked an unexpected Visual Studio telemetry request during browser downloads. No further download retries are running. These focused tests are not a full visual/accessibility or interaction regression suite.
- React 19 and Angular 17/18/20+ are not separately certified by this run. Angular runtime validation exercises the CVA class directly, not an AOT-compiled application template.
- Framework bundle optimization is complete: React/Vue wrappers and Angular accessors use family-specific registration and removable factory calls. `npm run test:bundles` verifies that individual wrappers do not retain the full registry. See [bundle sizes](bundle-sizes.md).
- Metadata now includes statically declared events, slots and CSS parts, with paths to shipped dist modules. Computed names and detailed event payloads still require the source/types.
- Select a breaking release version and run the broader browser/framework matrix before publishing. The package version remains unchanged; no publish or git commit was performed.

## Final local verification (2026-12-16)

The packed package passes strict React 18 / Vue 3 / Angular 19 consumer compilation and Chromium runtime tests after adapter optimization. Tests also verify that unrelated tables remain unregistered and a React tabs wrapper registers its panel child. Core Chromium API checks, registration/SSR checks, syntax checks, and bundle-size regression checks are included.

For browser verification after local installation, run `npx playwright install firefox webkit`, then run `scripts/test-api.mjs` with `SILICA_TEST_BROWSER=firefox` and again with `SILICA_TEST_BROWSER=webkit`. Set `SILICA_TEST_EXECUTABLE` for a browser executable outside Playwright’s default cache.
