# Non-Negotiable Web Component Engineering Standards (2026–2027)

Every component generated or refactored for this library MUST strictly comply with the following W3C, Open-WC, and multi-framework interoperability standards. Do NOT cut corners on any rule below.

## 1. Custom Element & Shadow DOM Core
- **Tag Naming:** Always use kebab-case with the `ui-` prefix (e.g., `ui-button`, `ui-approval-card`). Guard registration with `if (!customElements.get('ui-name')) customElements.define('ui-name', UiName);`.
- **No Customized Built-Ins:** Never extend native elements like `HTMLButtonElement` or use `is="..."` (unsupported in Safari). Always extend `HTMLElement`.
- **Open Shadow DOM:** Call `super()` first in `constructor()`. Attach Shadow DOM with `this.attachShadow({ mode: 'open', delegatesFocus: true })` (or `false` only when host focus is explicitly managed). Never use `mode: 'closed'`.
- **Style Performance:** Share a single parsed stylesheet via `CSSStyleSheet` + `shadowRoot.adoptedStyleSheets` (with `<style>` fallback if needed) so 100+ instances do not duplicate CSS parsing.
- **SSR & Hydration Safety:** Never touch `window`, `document`, `ResizeObserver`, or WebGL at module top-level or inside `constructor()`. Initialize DOM/WebGL bindings inside `connectedCallback()` and tear down all listeners, observers, GSAP timelines, and WebGL registrations in `disconnectedCallback()`.

## 2. Properties, Attributes & Framework Interop (React 19, Angular 21, Vue 3)
- **Primitives vs. Complex Data:** Primitive values (`string`, `number`, `boolean`) reflect between HTML attributes and JS properties. Complex data (`Array`, `Object`, callbacks) MUST be JS properties only—never JSON-stringified into attributes.
- **Lazy Property Upgrade Guard:** Always implement an `_upgradeProperty(prop)` helper in `connectedCallback()` so values assigned by React 19, Angular, or Vue before the element upgrades are preserved and routed through the setter.
- **Events:** Dispatch `new CustomEvent('ui-<action>', { detail, bubbles: true, composed: true, cancelable })`. Always use `composed: true` so events cross Shadow DOM boundaries cleanly for React/Vue/Angular listeners. Never mutate host state silently without firing the corresponding change event.

## 3. Native Form Participation (`ElementInternals`)
For ANY interactive form control (`ui-input`, `ui-dropdown`, `ui-toggle`, etc.):
- Declare `static formAssociated = true;`.
- Initialize `this._internals = this.attachInternals();` in `constructor()`.
- Call `this._internals.setFormValue(value)` on every value change so native `<form>` submission and `new FormData(form)` work out of the box.
- Wire native Constraint Validation using `this._internals.setValidity(flags, message, anchorElement)` and expose `checkValidity()`, `reportValidity()`, and `validity`.
- Implement `formDisabledCallback(disabled)` and `formResetCallback()`.

## 4. Custom States (`:state()`) & Theming Surface
- **CustomStateSet:** Track internal states (`open`, `checked`, `disabled`, `invalid`, `loading`, `focus-visible`) via `this._internals.states.add('...')` / `.delete('...')` rather than mutating external `data-*` attributes on the host. Style internally with `:host(:state(open))`.
- **Public Styling Contract:**
  1. Expose design tokens via `--ui-*` CSS Custom Properties (OKLCH color space).
  2. Expose key internal elements via `part="..."` attributes (e.g., `part="base"`, `part="trigger"`, `part="label"`, `part="menu"`).
  3. Expose `<slot>` and named `<slot name="...">` areas for consumer content projection.
- **Container & Motion Respect:** Prefer `@container` queries over viewport media queries for component responsiveness, and always respect `@media (prefers-reduced-motion: reduce)` and `@media (forced-colors: active)`.

## 5. Accessibility (WCAG 2.2 AA & Shadow-Safe ARIA)
- Always use semantic native HTML elements (`<button>`, `<input>`, `<ul role="listbox">`) inside the Shadow DOM.
- Never point `aria-labelledby`, `aria-describedby`, or `aria-controls` IDs across a Shadow DOM boundary. Keep ID references inside the same shadow tree, or set ARIA semantics via `this._internals.role`, `this._internals.ariaLabel`, `this._internals.ariaInvalid`, `this._internals.ariaPressed`, etc.
- Support full WAI-ARIA Authoring Practices keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`, `ArrowUp/Down/Left/Right`, `Home`, `End`) and visible focus rings (`:focus-visible`).

## 6. Overlays, Popovers & Positioning
- For dropdowns, tooltips, calendars, and menus, prefer the native HTML **Popover API** (`popover="manual"` or `"auto"`) paired with **CSS Anchor Positioning** (`anchor-name`, `position-anchor`, `anchor()`) with a graceful viewport-clamped fallback so overlays render in the browser Top Layer without clipping inside `overflow: hidden` ancestors.

## 7. Custom Elements Manifest (CEM) Documentation Standard
Every exported component class MUST include standardized JSDoc annotations at the top of the class so `@custom-elements-manifest/analyzer` can generate `custom-elements.json`, TypeScript definitions, and framework wrappers automatically:
- `@tag ui-<name>`
- `@summary <one-line description>`
- `@slot - <default slot description>` / `@slot <name> - <named slot>`
- `@attr {<type>} <name> - <description>`
- `@prop {<type>} <name> - <description>`
- `@fires {CustomEvent<{...}>} ui-<event> - <description>`
- `@csspart <part-name> - <description>`
- `@cssprop [--ui-token=default] - <description>`