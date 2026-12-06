// Importing this entry point registers the available custom elements
// and exports all classes, core utilities, facades, and registerAll().

export * from './components/spatial-glass.js';
export * from './components/control-sizes.js';
export * from './components/iris-palette.js';
export * from './components/notify-glass.js';

export * from './components/ui-accordion.js';
export * from './components/ui-button.js';
export * from './components/ui-card.js';
export * from './components/ui-carousel.js';
export * from './components/ui-checkbox.js';
export * from './components/ui-dropdown.js';
export * from './components/ui-input.js';
export * from './components/ui-modal.js';
export * from './components/ui-radio.js';
export * from './components/ui-snackbar.js';
export * from './components/ui-stepper.js';
export * from './components/ui-tabs.js';
export * from './components/ui-toast.js';
export * from './components/ui-toggle.js';

import { UiAccordion, UiAccordionItem } from './components/ui-accordion.js';
import { UiButton } from './components/ui-button.js';
import { UiCard } from './components/ui-card.js';
import { UiCarousel, UiCarouselSlide } from './components/ui-carousel.js';
import { UiCheckbox } from './components/ui-checkbox.js';
import { UiDropdown } from './components/ui-dropdown.js';
import { UiInput } from './components/ui-input.js';
import { UiModal, UiModalView } from './components/ui-modal.js';
import { UiRadio, UiRadioGroup } from './components/ui-radio.js';
import { UiSnackbar } from './components/ui-snackbar.js';
import { UiStep, UiStepPanel, UiStepper } from './components/ui-stepper.js';
import { UiTabPanel, UiTabs } from './components/ui-tabs.js';
import { UiToast, UiToastStack } from './components/ui-toast.js';
import { UiToggle } from './components/ui-toggle.js';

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
