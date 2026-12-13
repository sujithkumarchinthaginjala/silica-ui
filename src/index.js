// Side-effect-free barrel entry point.
// Exports all classes, utilities, token helpers, define*() registrars, and registerAll().

export * from './tokens/index.js';
export * from './tokens/control-sizes.js';
export * from './tokens/iris-palette.js';

export * from './utils/spatial-glass.js';
export * from './utils/notify-glass.js';

export * from './primitives/ui-button.js';
export * from './primitives/ui-card.js';
export * from './primitives/ui-checkbox.js';
export * from './primitives/ui-input.js';
export * from './primitives/ui-radio.js';
export * from './primitives/ui-snackbar.js';
export * from './primitives/ui-toast.js';
export * from './primitives/ui-toggle.js';

export * from './patterns/ui-accordion.js';
export * from './patterns/ui-carousel.js';
export * from './patterns/ui-dropdown.js';
export * from './patterns/ui-modal.js';
export * from './patterns/ui-stepper.js';
export * from './patterns/ui-tabs.js';

import { UiButton } from './primitives/ui-button.js';
import { UiCard } from './primitives/ui-card.js';
import { UiCheckbox } from './primitives/ui-checkbox.js';
import { UiInput } from './primitives/ui-input.js';
import { UiRadio, UiRadioGroup } from './primitives/ui-radio.js';
import { UiSnackbar } from './primitives/ui-snackbar.js';
import { UiToast, UiToastStack } from './primitives/ui-toast.js';
import { UiToggle } from './primitives/ui-toggle.js';

import { UiAccordion, UiAccordionItem } from './patterns/ui-accordion.js';
import { UiCarousel, UiCarouselSlide } from './patterns/ui-carousel.js';
import { UiDropdown } from './patterns/ui-dropdown.js';
import { UiModal, UiModalView } from './patterns/ui-modal.js';
import { UiStep, UiStepPanel, UiStepper } from './patterns/ui-stepper.js';
import { UiTabPanel, UiTabs } from './patterns/ui-tabs.js';

export const SILICA_ELEMENTS = {
  'ui-accordion': UiAccordion,
  'ui-accordion-item': UiAccordionItem,
  'ui-button': UiButton,
  'ui-card': UiCard,
  'ui-carousel': UiCarousel,
  'ui-carousel-slide': UiCarouselSlide,
  'ui-checkbox': UiCheckbox,
  'ui-dropdown': UiDropdown,
  'ui-input': UiInput,
  'ui-modal': UiModal,
  'ui-modal-view': UiModalView,
  'ui-radio': UiRadio,
  'ui-radio-group': UiRadioGroup,
  'ui-snackbar': UiSnackbar,
  'ui-step': UiStep,
  'ui-step-panel': UiStepPanel,
  'ui-stepper': UiStepper,
  'ui-tab-panel': UiTabPanel,
  'ui-tabs': UiTabs,
  'ui-toast': UiToast,
  'ui-toast-stack': UiToastStack,
  'ui-toggle': UiToggle,
};

/**
 * Lazily defines a single registered custom element tag on demand.
 * @param {keyof typeof SILICA_ELEMENTS | string} tagName
 */
export function ensureElementDefined(tagName) {
  if (typeof customElements === 'undefined') return false;
  const ctor = SILICA_ELEMENTS[tagName];
  if (!ctor) return false;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ctor);
    return true;
  }
  return false;
}

/**
 * Safely registers all Silica UI custom elements in the current browser registry.
 * Idempotent: skips any tag that has already been defined.
 *
 * @returns {string[]} Newly registered element tag names.
 */
export function registerAll() {
  if (typeof customElements === 'undefined') return [];
  const registered = [];
  for (const [tag, ctor] of Object.entries(SILICA_ELEMENTS)) {
    if (!customElements.get(tag)) {
      customElements.define(tag, ctor);
      registered.push(tag);
    }
  }
  return registered;
}
