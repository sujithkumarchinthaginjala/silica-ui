# Current component API

All elements use Shadow DOM and register themselves on import. Boolean attributes are enabled by their presence. Set `data-theme` on `html` to `light` or `dark`. Component surfaces remain transparent in both themes during the palette review.

## Accordion

Import `spatial-glass-ui/accordion` (or `src/components/ui-accordion.js`), which registers `ui-accordion` and `ui-accordion-item` and exports `UiAccordion` and `UiAccordionItem`.

`ui-accordion` observes `variant` (`separated`, `flush`), `size` (`sm`, `md`, `lg` aligned to `38/46/54px` triggers), `multiple`, and `speed`. Child `ui-accordion-item` elements observe `value`, `heading`, `meta`, `open`, and `disabled`. Supports `ArrowUp`, `ArrowDown`, `Home`, and `End` keyboard navigation skipping disabled rows, and emits bubbling composed `ui-accordion-change` (`{ accordionId, value, open, openValues }`). Demo: `demos/accordion.html`.

## Button

`ui-button` accepts slotted label content and observes `size`, `variant`, `loading`, `disabled`, and `type`. Sizes are `sm`, `md`, `lg`; `accent` selects the accent variant. Loading disables the internal button and sets `aria-busy`. Normal click events bubble from the internal button. Native form submission through the custom-element host has not been established.

## Card

Import `spatial-glass-ui/card` (or `src/components/ui-card.js`), which registers `ui-card` and exports `UiCard`.

`ui-card` provides an Optical Specular Slab container with `variant` (`glass`, `elevated`, `recessed`, `accent`), `tone` (`primary`, `success`, `warning`, `danger`), `orientation` (`vertical`, `horizontal` with `@container (max-width: 520px)` collapse), `padding` (`none`, `sm`, `md`, `lg`), `interactive`, `selectable`, `selected`, `disabled`, `loading`, `tilt` (`on`, `off`), `card-id` / `cardId`, and `speed`. Optional `media`, `header`, and `footer` slots auto-hide when empty. Interactive and selectable cards support keyboard activation (`Enter` / `Space`), guard nested slotted interactive controls (`button`, `a`, `input`, `ui-*`, `[data-card-ignore]`), and emit cancelable `ui-card-click` and `ui-card-select` events. The demo in `demos/card.html` documents tokens, parts (`base`, `media`, `header`, `body`, `footer`), and live interactions.

## Carousel

Import `spatial-glass-ui/carousel` (or `src/components/ui-carousel.js`), which registers `ui-carousel` and `ui-carousel-slide` and exports `UiCarousel` and `UiCarouselSlide`.

`ui-carousel` observes `index`, `size` (`sm`, `md`, `lg`), `loop`, `autoplay`, `interval`, `speed`, and `label`. Supports pointer/touch swipe dragging, direct scrub-bar dragging, RTL-aware `ArrowLeft` / `ArrowRight` plus `Home` / `End` keyboard navigation, autoplay progress pausing on hover/focus, and emits `ui-carousel-change` (`{ index, previousIndex, total }`). Demo: `demos/carousel.html`.

## Modal

Import `spatial-glass-ui/modal` (or `src/components/ui-modal.js`), which registers `ui-modal` and `ui-modal-view` and exports `UiModal` and `UiModalView`.

`ui-modal` renders inside a native Top-Layer `<dialog>` and observes `open`, `size` (`sm`, `md`, `lg`), `placement` (`center`, `sheet`), `tone` (`success`, `warning`, `danger`), `view`, `persistent`, and `speed`. Call `show(sourceEl?)` to morph from a trigger element's geometry, `setView(name)` or `[data-modal-view]` to animate fluid height across `<ui-modal-view>` panels, and `close(reason?)` or `[data-modal-close]` to rewind and restore focus. Persistent mode blocks backdrop, `Escape`, and pull-to-rewind dismissal while emitting `ui-modal-blocked`. Other events: `ui-modal-open`, `ui-modal-view`, and `ui-modal-close`. Demo: `demos/modal.html`.

## Dropdown

`ui-dropdown` reads child `option` elements, including disabled options and disabled optgroups. It observes `size`, `variant`, `placeholder`, `value`, `disabled`, `speed`, `fill-direction`, and `stamp`. Its `value` property reflects the attribute. User selection emits a bubbling, composed `change` event with `{ value, label }`; `open()`, `close()`, and `toggle()` control the menu. Native form association and complete keyboard and screen-reader behavior require further verification.

## Tabs

`ui-tabs` reads direct `ui-tab-panel` children with `value`, `label`, and optional `disabled` attributes. It observes `value`, `size`, `orientation`, and `speed`. Arrow keys, Home, and End navigate enabled tabs. User selection emits a bubbling, composed `change` event with `{ value, label, index }`; changing the value programmatically does not emit it. Panels receive accessible names when none are supplied. Explicit tab/panel relationships across the shadow boundary need further investigation and assistive technology testing.

## Input

`ui-input` supports text, email, password, search, number, tel, url, date, time, and textarea. Its attributes include `name`, `label`, `value`, `required`, `disabled`, `readonly`, length and range constraints, `restrict`, and type-specific validation settings. See the source header for the complete list. Its `value` property and `validate()`, `reset()`, `setError()`, `clearError()`, and `setErrorMessages()` methods provide imperative control. Input and change events carry `{ name, value }` plus phone details where relevant.

In browsers with form-associated custom element support, the form submits the current `value` under `name`. For telephone fields this is the local value. The selected dial code and full number are available in event details. The component participates in constraint validation and exposes `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, and `reportValidity()`. Form reset restores the value and dial code from their attributes. A disabled fieldset disables the control and excludes it from submission.

## Shared customization and limitations

The default palette pairs Iris Blue (`#3949CC`) in light mode with Sapphire Blue (`#648DFF`) in dark mode. CSS accents can be changed with `--ui-primary`, `--ui-primary-soft`, and `--ui-primary-ring`. WebGL uses the default palette for brief highlights and interaction effects over the transparent surfaces. The controls also work when WebGL is unavailable. Framework integration, SSR, full accessibility, and cleanup remain release gates.

## Stepper Deck

Import `spatial-glass-ui/stepper` (or `src/components/ui-stepper.js`). Use `ui-step` children to define labels and states, and `ui-step-panel` children for content. Match panels by `step-id`; if a step has no ID, the panel at the same index is used. Only the matched active panel is displayed.

`active` is a zero-based reflected index. Other reflected properties are `orientation`, `layout`, `size`, `linear`, `disabled`, `speed`, and `label`. Use `goTo(index)`, `next()`, `prev()`, `reset()`, and `setStepState(index, state)`. `next()` completes the current valid step and advances; an erroneous or disabled step cannot complete. Linear mode requires every preceding step to be completed. Direct navigation does not infer completion from index. Child properties include `label`, `description`, `stepId`, `status`, `completed`, `error`, and `disabled`.

`ui-step-change` includes `index`, `previousIndex`, `stepId`, and `direction`. `ui-step-blocked` includes `index`, `stepId`, and `reason`. `ui-complete` includes `totalSteps`. `ui-step-update` describes a changed child attribute. Events bubble and are composed. Programmatic active changes notify consumers as well.

The demo in `demos/stepper.html` documents the styling parts and tokens. Run `npm run showcases` after changing the component or demo to regenerate its standalone HTML.

## Snackbar

Import `spatial-glass-ui/snackbar` (or `src/components/ui-snackbar.js`), which registers `ui-snackbar` and exports the `Snackbar` programmatic facade.

`ui-snackbar` observes `position` (`bottom-center`, `bottom-left`), `variant` (`info`, `success`, `warning`, `error`), `size` (`sm`, `md`, `lg`), `message`, `duration`, `open`, and `inline`. Call `show({ message, variant, duration, size })` to open or replace an active message in-place with a width morph and vertical text swap, or `dismiss()` to close. Pressing `Escape` or clicking the close button dismisses an open snackbar; hovering or focusing pauses the timer. Events `ui-snackbar-open`, `ui-snackbar-replace`, and `ui-snackbar-dismiss` bubble and cross shadow boundaries.

## Toast

Import `spatial-glass-ui/toast` (or `src/components/ui-toast.js`), which registers `ui-toast` and `ui-toast-stack` and exports the `Toast` programmatic facade.

`ui-toast` and `ui-toast-stack` manage stacked telemetry cards (`position`: `top-right`, `bottom-right`, `top-center`, `bottom-left`; `mode`: `deck`, `expanded`). `Toast.promise(asyncFn, { pending, resolved, error })` morphs a pending toast blade in-place via `toast.morph()`. Toast blades support swipe dismissal, `Escape` dismissal when focused, and emit `ui-toast-open`, `ui-toast-morph`, and `ui-toast-dismiss`.

## Checkbox

Import `spatial-glass-ui/checkbox` (or `src/components/ui-checkbox.js`), which registers `ui-checkbox` and exports `UiCheckbox`.

`ui-checkbox` is form-associated (`static formAssociated = true`) and observes `name`, `value`, `label`, `badge`, `description`, `checked`, `indeterminate`, `disabled`, `required`, `variant` (`default`, `card`, or `.card` class), `size` (`sm`, `md`, `lg`), and `speed`. Exposes `validity`, `validationMessage`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `formResetCallback()`, and `formDisabledCallback()`, updates `:state(checked)`, `:state(indeterminate)`, `:state(disabled)`, and `:state(invalid)`, and emits `ui-checkbox-change` plus native bubbling `change`. Demo: `demos/checkbox.html`.

## Radio & Radio Group

Import `spatial-glass-ui/radio` (or `src/components/ui-radio.js`), which registers `ui-radio-group` and `ui-radio` and exports `UiRadioGroup` and `UiRadio`.

`ui-radio-group` is form-associated (`static formAssociated = true`) and observes `name`, `value`, `label`, `hint`, `error`, `required`, `disabled`, `orientation` (`vertical`, `horizontal`), `size` (`sm`, `md`, `lg`), `variant` (`default`, `cards` / `.cards`), and `speed`. `<ui-radio>` supports `variant="default"|"card"` (or `.card`) and optional nested child `<ui-checkbox>` options (auto-unlocked while their parent radio is checked, locked and excluded from `FormData` when deselected; add `collapsible` to hide unselected children). Manages roving `tabindex`, RTL-aware arrow-key wraparound, `Home`/`End` selection, native `required` validation, and emits `ui-radio-change` plus `change`. Demo: `demos/radio.html`.

## Toggle

Import `spatial-glass-ui/toggle` (or `src/components/ui-toggle.js`), which registers `ui-toggle` and exports `UiToggle`.

`ui-toggle` is form-associated (`static formAssociated = true`) and observes `checked`, `disabled`, `required`, `size` (`sm`, `md`, `lg`), `shape` (`capsule`, `rail`), `label-position` (`right`, `left`), `name`, `value`, `aria-label`, and `speed`. Supports click, keyboard `Space`/`Enter`, direct drag-to-toggle physics, chromatic refraction transit sweep on `getSpatialGlassEngine('surface')`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `:state(checked)`, `:state(disabled)`, `:state(dragging)`, `:state(invalid)`, and emits `ui-toggle-change` plus `change`. Demo: `demos/toggle.html`.
