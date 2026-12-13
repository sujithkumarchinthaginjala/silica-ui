import { defineComponent, h } from 'vue';
import { ensureElementDefined, registerAll, Snackbar, Toast } from '../index.js';

/**
 * Vue 3 plugin that registers all `<ui-*>` Silica UI custom elements.
 *
 * Usage:
 *   import { SilicaUI } from 'silica-ui/vue';
 *   app.use(SilicaUI);
 */
export const SilicaUI = {
  install(app) {
    registerAll();
    if (app?.config?.globalProperties) {
      app.config.globalProperties.$snackbar = Snackbar;
      app.config.globalProperties.$toast = Toast;
    }
  },
};

function createVueWrapper(tagName, { modelProp = null, modelEvent = null, name } = {}) {
  return defineComponent({
    name: name || tagName,
    // Attributes/listeners are already forwarded below. Automatic fallthrough
    // would attach the consumer's change listener a second time.
    inheritAttrs: false,
    props: modelProp ? { modelValue: { default: undefined } } : {},
    emits: modelProp ? ['update:modelValue'] : [],
    setup(props, { attrs, slots, emit }) {
      ensureElementDefined(tagName);
      return () => {
        const elementProps = { ...attrs };
        if (modelProp && props.modelValue !== undefined) {
          elementProps[modelProp] = props.modelValue;
        }
        if (modelProp && modelEvent) {
          const eventKey = 'on' + modelEvent[0].toUpperCase() + modelEvent.slice(1);
          const existing = elementProps[eventKey];
          elementProps[eventKey] = (e) => {
            const targetVal = e?.detail && modelProp in e.detail
              ? e.detail[modelProp]
              : e?.target?.[modelProp];
            emit('update:modelValue', targetVal);
            if (typeof existing === 'function') existing(e);
          };
        }
        return h(tagName, elementProps, slots);
      };
    },
  });
}

export const UiAccordion = createVueWrapper('ui-accordion', { name: 'UiAccordion' });
export const UiAccordionItem = createVueWrapper('ui-accordion-item', { name: 'UiAccordionItem' });
export const UiButton = createVueWrapper('ui-button', { name: 'UiButton' });
export const UiCard = createVueWrapper('ui-card', { name: 'UiCard' });
export const UiCarousel = createVueWrapper('ui-carousel', { name: 'UiCarousel', modelProp: 'index', modelEvent: 'ui-carousel-change' });
export const UiCarouselSlide = createVueWrapper('ui-carousel-slide', { name: 'UiCarouselSlide' });
export const UiCheckbox = createVueWrapper('ui-checkbox', { name: 'UiCheckbox', modelProp: 'checked', modelEvent: 'ui-checkbox-change' });
export const UiDropdown = createVueWrapper('ui-dropdown', { name: 'UiDropdown', modelProp: 'value', modelEvent: 'ui-dropdown-change' });
export const UiInput = createVueWrapper('ui-input', { name: 'UiInput', modelProp: 'value', modelEvent: 'ui-input' });
export const UiModal = createVueWrapper('ui-modal', { name: 'UiModal' });
export const UiModalView = createVueWrapper('ui-modal-view', { name: 'UiModalView' });
export const UiRadio = createVueWrapper('ui-radio', { name: 'UiRadio', modelProp: 'checked', modelEvent: 'ui-radio-change' });
export const UiRadioGroup = createVueWrapper('ui-radio-group', { name: 'UiRadioGroup', modelProp: 'value', modelEvent: 'ui-radio-change' });
export const UiSnackbar = createVueWrapper('ui-snackbar', { name: 'UiSnackbar' });
export const UiStepper = createVueWrapper('ui-stepper', { name: 'UiStepper' });
export const UiStep = createVueWrapper('ui-step', { name: 'UiStep' });
export const UiStepPanel = createVueWrapper('ui-step-panel', { name: 'UiStepPanel' });
export const UiTabs = createVueWrapper('ui-tabs', { name: 'UiTabs', modelProp: 'value', modelEvent: 'ui-tabs-change' });
export const UiTabPanel = createVueWrapper('ui-tab-panel', { name: 'UiTabPanel' });
export const UiToast = createVueWrapper('ui-toast', { name: 'UiToast' });
export const UiToastStack = createVueWrapper('ui-toast-stack', { name: 'UiToastStack' });
export const UiToggle = createVueWrapper('ui-toggle', { name: 'UiToggle', modelProp: 'checked', modelEvent: 'ui-toggle-change' });

export { registerAll, Snackbar, Toast };
export default SilicaUI;
