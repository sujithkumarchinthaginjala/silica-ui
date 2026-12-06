# Standards audit: existing components

This is an ongoing engineering audit, not a claim of WCAG conformance. Automated tests do not replace keyboard, screen-reader, and cross-browser testing.

References: [W3C tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [W3C combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), [HTML custom elements and form association](https://html.spec.whatwg.org/dev/custom-elements.html), and [W3C form labels](https://www.w3.org/WAI/tutorials/forms/labels/).

- Button: native internal button supplies keyboard activation and disabled behavior. Form submission/reset across the shadow boundary, accessible naming for icon-only use, and loading announcements require review.
- Dropdown: keyboard navigation skips disabled options and Escape closes the popup. Its current button/listbox implementation needs a complete select-only accessibility and focus review, accessible labeling, dynamic option updates, type-ahead, form association, and assistive technology testing.
- Tabs: supports automatic activation and arrow, Home, and End navigation. Panels have accessible names. Cross-shadow tab/panel relationships, tablist labeling, dynamic updates, panel focus behavior, and screen-reader compatibility remain open.
- Input has programmatic labels and validation feedback. Native form submission, validation, reset, and disabled fieldsets have Chromium regression coverage. Full constraint validation parity, autofill, external labeling, custom picker keyboard support, and assistive technology verification remain open.

All components need a consistent reduced-motion, forced-colors, focus visibility, lifecycle cleanup, framework integration, and browser compatibility audit. Changes should be accompanied by behavior tests and manual assistive technology checks before any conformance claim.

## Shared control sizing

The first sizing compliance pass uses a shared scale from `src/components/control-sizes.js`:

| Size | Minimum surface height | Font size | Outer radius |
| --- | --- | --- | --- |
| sm | 38px | 0.8rem | 9px |
| md (default) | 46px | 0.9rem | 11px |
| lg | 54px | 1rem | 12px |

Button, dropdown trigger, input shell, and horizontal tabs rail use border-box sizing. Tabs reserve room for the rail padding and border inside this height; vertical rails grow with their tab count. Input labels, helper text, tab panels, and multiline textareas are outside the single-line surface height contract. Heights are minimums so larger text or content can expand without being clipped.

Applications can override the inherited `--ui-control-height-sm/md/lg`, `--ui-control-font-size-sm/md/lg`, and `--ui-control-radius-sm/md/lg` tokens (replace the size suffix with one size, for example `--ui-control-height-md: 48px`). Button spinners, dropdown chevrons, input action buttons, input labels, and dial trigger text scale with control typography. Menu option typography and popup widths remain separate follow-up work.

This pass does not complete the remaining lifecycle, form association, accessibility, popover, CEM, or missing toggle work listed above and in the blueprint.

## Optical Stepper Deck

The supplied `src/components/ui-stepper.js` is the canonical implementation for `ui-stepper`, `ui-step`, and `ui-step-panel`. The earlier inline circle-stepper implementation has been replaced. The demo generator embeds the canonical module into `demos/ui-stepper-demo.html`; the editable showcase is `demos/stepper.html`.

The deck preserves the supplied recessed rail, gliding lens, optical conduit, and split/inline panel layouts. Its default accent matches Iris Blue (#3949CC) and Sapphire Blue (#648DFF) using OKLCH equivalents; inherited `--ui-primary` overrides both CSS and WebGL. Plate minimum heights are 38/46/54px, with shared typography and radius tokens. Rail padding and borders add to the total height.

The stepper initializes shared stylesheets lazily with a style fallback, imports without browser globals, upgrades pre-definition properties, exposes reflected primitive properties and CEM JSDoc, uses ElementInternals custom states, and cleans up animation frames, GSAP tweens, observers, and renderer entries. The WebGL renderer schedules frames on changes rather than running continuously while idle. Reduced motion and forced colors suppress animated refraction.

Arrow keys move focus without activating, skip disabled steps, and respect direction. Enter/Space activate. Panels have same-element accessible names and keyboard focusability; no ARIA ID references cross shadow boundaries. Linear navigation requires completed preceding steps, and error/disabled stages block `next()`. Changes emit `ui-step-change`, child metadata changes emit `ui-step-update`, blocked actions emit `ui-step-blocked`, and successful completion emits `ui-complete`.

Form association and Popover API requirements do not apply: this component is navigation, not a form value, and has no floating overlays. Consumers own validation of any forms within panels. Automated browser checks and visual inspection do not replace screen-reader or cross-browser conformance review.

## Optical Telemetry Snackbar & Toast

`src/components/ui-snackbar.js` and `src/components/ui-toast.js` are the canonical modules for `ui-snackbar`, `ui-toast`, and `ui-toast-stack`, sharing `src/components/notify-glass.js` for identical spatial optical glass tokens and the on-demand Three.js WebGL engine (`components/ui_toast_snackbar_component.js` re-exports both for backward compatibility). `demos/snackbar.html` and `demos/toast.html` are the editable showcases; `npm run showcases` embeds each module into `demos/ui-snackbar-demo.html` and `demos/ui-toast-demo.html`.

Both controls inherit Iris Blue (`#3949CC`) and Sapphire Blue (`#648DFF`) via OKLCH defaults and `--ui-primary`, share the `control-sizes.js` height/typography/radius scale (`38px` / `46px` / `54px` for `ui-snackbar`, proportional `sm`/`md`/`lg` scaling on `ui-toast`), initialize lazy per-document `adoptedStyleSheets` with `<style>` fallback, avoid top-level DOM/WebGL access, upgrade pre-definition properties, expose `delegatesFocus`, `ElementInternals` custom states (`open`, `paused`, `expanded`), CEM JSDoc, `@container` wrapping, reduced-motion, forced-colors, and on-demand WebGL rendering that cleans up when no entries remain.

Form association and Popover API requirements do not apply: these are viewport telemetry overlays rather than form controls or trigger-anchored popups. Live-region screen-reader behavior and cross-browser verification remain open before any WCAG conformance claim.

## Core Spatial Glass Engine

`src/components/spatial-glass.js` provides the unified `SpatialGlassEngine` (`getSpatialGlassEngine('surface')` and `getSpatialGlassEngine('overlay')`), shared SSR/CSSOM/color helpers, `SPATIAL_GLASS_TOKENS`, `SPATIAL_VERTEX_SHADER`, and `SPATIAL_GLSL_SDF`. Each component keeps only its own fragment shader, uniforms, and GSAP effects at component level while sharing the core scissor-tested WebGL renderer, theme observer, resize/scroll tracking, and automatic cleanup.

## Optical Specular Slab Card

`src/components/ui-card.js` is the canonical implementation for `ui-card` (renamed from `ui_card_component.js`). `demos/card.html` is the editable showcase and `npm run showcases` generates `demos/ui-card-demo.html`.

The card defaults to Iris Blue (`#3949CC`) and Sapphire Blue (`#648DFF`) OKLCH tokens via `--ui-primary`, initializes lazy per-document `adoptedStyleSheets` with `<style>` fallback, avoids top-level DOM/CSSStyleSheet/WebGL access, exposes `delegatesFocus: true`, reflected primitive properties with pre-definition upgrade guards, `ElementInternals` custom states (`interactive`, `selected`, `loading`, `disabled`), CEM JSDoc, `@container` collapse below `520px`, nested-control click isolation, `prefers-reduced-motion`, `forced-colors`, and on-demand Three.js scissor rendering with full `ResizeObserver` / WebGL cleanup when disconnected.

Form association and Popover API requirements do not apply: `ui-card` is a layout/action slab rather than a form field or floating overlay. Screen-reader and cross-browser verification remain open before any WCAG conformance claim.

## Optical Accordion

`src/components/ui-accordion.js` is the canonical implementation for `ui-accordion` and `ui-accordion-item` (renamed from `ui-accordion-component.js`), running on `getSpatialGlassEngine('surface')` (`src/components/spatial-glass.js`) and `control-sizes.js` (`38px` / `46px` / `54px` trigger minimum heights).

It defaults to Iris Blue (`#3949CC`) and Sapphire Blue (`#648DFF`) OKLCH tokens, avoids top-level DOM/CSSStyleSheet/WebGL access, exposes `delegatesFocus: true`, reflected properties with `upgradeProperty` guards, `ElementInternals` states (`open`, `disabled`, `flush`, `multiple`), same-shadow `aria-controls`/`aria-labelledby` IDs, `ArrowUp`/`ArrowDown`/`Home`/`End` navigation skipping disabled items, `prefers-reduced-motion`, `forced-colors`, and full teardown on disconnect. Screen-reader and cross-browser verification remain open before any WCAG conformance claim.

## Morphing Modal & Optical Depth Carousel

`src/components/ui-modal.js` (renamed from `ui_modal_component.js`) and `src/components/ui-carousel.js` (renamed from `ui_carousel_component.js`) run on the shared `SpatialGlassEngine` (`src/components/spatial-glass.js`). `<ui-modal>` instantiates `SpatialGlassEngine` against its Top-Layer `<dialog>` canvas (`ownsCanvas: false`) on open and disposes it when closed; `<ui-carousel>` registers its active card frame and scrub lens onto `getSpatialGlassEngine('surface')`.

Both default to Iris Blue (`#3949CC`) and Sapphire Blue (`#648DFF`) OKLCH tokens, import cleanly without browser globals (SSR-safe `HTMLElementBase` and lazy per-document `adoptedStyleSheets` with `<style>` fallback), expose `delegatesFocus: true`, reflected primitive properties with `_upgradeProperty` guards, `ElementInternals` custom states, CEM JSDoc, `@container` responsiveness (`ui-carousel`), RTL arrow navigation (`ui-carousel`), `prefers-reduced-motion`, `forced-colors`, and full teardown on disconnect. Screen-reader and cross-browser verification remain open before any WCAG conformance claim.

## Selection Controls: Checkbox & Radio Group

`src/components/ui-checkbox.js` (`ui-checkbox`) and `src/components/ui-radio.js` (`ui-radio-group`, `ui-radio`) run on `getSpatialGlassEngine('surface')` (`src/components/spatial-glass.js`) and shared sizing tokens (`src/components/control-sizes.js`), with standalone demos in `demos/checkbox.html` and `demos/radio.html` (generating `demos/ui-checkbox-demo.html` and `demos/ui-radio-demo.html` via `npm run showcases`).

Both modules share Iris Blue (`#3949CC`) and Sapphire Blue (`#648DFF`) OKLCH tokens, import cleanly without browser globals (SSR-safe `HTMLElementBase`, lazy per-document `adoptedStyleSheets` with `<style>` fallback), expose `delegatesFocus: true`, reflected primitive properties with `upgradeProperty` guards, native `static formAssociated = true` with `ElementInternals` constraint validation (`checkValidity`, `reportValidity`, `setCustomValidity`, `formResetCallback`, `formDisabledCallback`) and `CustomStateSet` (`:state(checked)`, `:state(indeterminate)`, `:state(disabled)`, `:state(invalid)`, `:state(has-children)`), `prefers-reduced-motion`, `forced-colors`, and full WebGL/GSAP teardown on disconnect. `<ui-radio-group>` implements roving `tabindex` and RTL-aware arrow wraparound selection, while `<ui-radio>` locks and unlocks any nested child `<ui-checkbox>` sub-options in sync with its checked state. Screen-reader and cross-browser conformance verification remain open.

## Optical Toggle Switch

`src/components/ui-toggle.js` (`ui-toggle`) has been migrated from its standalone `ToggleGlassEngine` onto the unified `getSpatialGlassEngine('surface')` (`src/components/spatial-glass.js`) and `control-sizes.js`, with on-demand GSAP `scheduleSync()` updates instead of a continuous `requestAnimationFrame` loop. Exposes `delegatesFocus: true`, `static formAssociated = true` with constraint validation, Iris/Sapphire OKLCH tokens, SSR-safe `HTMLElementBase`, `upgradeProperty`, `CustomStateSet` (`checked`, `disabled`, `dragging`, `invalid`), `prefers-reduced-motion`, `forced-colors`, and full cleanup on disconnect.
