import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import { ensureElementDefined, registerAll, Snackbar, Toast } from '../index.js';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const KEBAB_TO_PROP = {
  'card-id': 'cardId',
  'step-id': 'stepId',
  'dial-code': 'dialCode',
  'fill-direction': 'fillDirection',
  'label-position': 'labelPosition',
  'show-strength': 'showStrength',
  'show-count': 'showCount',
  'allowed-domains': 'allowedDomains',
  'blocked-domains': 'blockedDomains',
  'require-upper': 'requireUpper',
  'require-lower': 'requireLower',
  'require-symbol': 'requireSymbol',
  'require-number': 'requireNumber',
};

const RESERVED_DOM_PROPS = new Set([
  'children',
  'className',
  'class',
  'style',
  'slot',
  'id',
  'title',
  'role',
  'tabIndex',
  'hidden',
  'part',
  'dir',
  'lang',
]);

/**
 * Creates a typed React 18 & 19 wrapper around a Silica UI Custom Element.
 * Syncs non-string/boolean/complex properties cleanly and maps CustomEvents to `on*` handlers.
 */
function createReactWrapper(tagName, { props = [], events = {}, displayName } = {}) {
  const propSet = new Set(props);

  const Wrapper = forwardRef((incomingProps, forwardedRef) => {
    ensureElementDefined(tagName);
    const innerRef = useRef(null);
    useImperativeHandle(forwardedRef, () => innerRef.current, []);

    const { children, className, style, ...rest } = incomingProps;

    const eventHandlers = {};
    const domAttrs = {};
    const jsProps = {};

    for (const [key, val] of Object.entries(rest)) {
      if (key in events && typeof val === 'function') {
        eventHandlers[events[key]] = val;
      } else if (key.startsWith('on') && key.length > 2 && typeof val === 'function') {
        // Allow native React listeners like onClick / onFocus / onBlur
        domAttrs[key] = val;
      } else if (RESERVED_DOM_PROPS.has(key) || key.startsWith('data-') || key.startsWith('aria-')) {
        domAttrs[key] = val;
      } else if (
        propSet.has(key) ||
        key in KEBAB_TO_PROP ||
        typeof val === 'boolean' ||
        typeof val === 'number' ||
        (typeof val === 'object' && val !== null)
      ) {
        const mapped = KEBAB_TO_PROP[key] || key;
        jsProps[mapped] = val;
      } else {
        domAttrs[key] = val;
      }
    }

    if (className !== undefined) {
      domAttrs.class = className;
    }
    if (style !== undefined) {
      domAttrs.style = style;
    }

    const latestEventsRef = useRef(eventHandlers);
    latestEventsRef.current = eventHandlers;

    const eventKeySignature = Object.keys(events).map((k) => events[k]).join('|');

    useIsomorphicLayoutEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      for (const [propKey, propVal] of Object.entries(jsProps)) {
        if (propVal === undefined) continue;
        if (propKey === 'errorMessages' && typeof el.setErrorMessages === 'function') {
          el.setErrorMessages(propVal);
          continue;
        }
        try {
          if (el[propKey] !== propVal) {
            el[propKey] = propVal;
          }
        } catch {
          // Ignore read-only properties
        }
      }
    });

    useEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      const domEventNames = [...new Set(Object.values(events))];
      const cleanups = domEventNames.map((eventName) => {
        const listener = (e) => {
          const fn = latestEventsRef.current[eventName];
          if (typeof fn === 'function') fn(e);
        };
        el.addEventListener(eventName, listener);
        return () => el.removeEventListener(eventName, listener);
      });
      return () => {
        for (const cleanup of cleanups) cleanup();
      };
    }, [eventKeySignature]);

    return React.createElement(
      tagName,
      {
        ref: innerRef,
        suppressHydrationWarning: true,
        ...domAttrs,
      },
      children
    );
  });

  Wrapper.displayName = displayName || tagName;
  return Wrapper;
}

export const UiAccordion = createReactWrapper('ui-accordion', {
  displayName: 'UiAccordion',
  props: ['variant', 'multiple', 'size', 'speed'],
  events: {
    onUiAccordionChange: 'ui-accordion-change',
    onChange: 'ui-accordion-change',
  },
});

export const UiAccordionItem = createReactWrapper('ui-accordion-item', {
  displayName: 'UiAccordionItem',
  props: ['open', 'heading', 'meta', 'disabled', 'value'],
  events: {
    onUiAccordionItemRequest: 'ui-accordion-item-request',
    onUiAccordionItemHover: 'ui-accordion-item-hover',
  },
});

export const UiButton = createReactWrapper('ui-button', {
  displayName: 'UiButton',
  props: ['size', 'variant', 'loading', 'disabled', 'type'],
  events: {
    onUiClick: 'ui-click',
  },
});

export const UiCard = createReactWrapper('ui-card', {
  displayName: 'UiCard',
  props: [
    'variant', 'size', 'tone', 'orientation', 'padding', 'interactive',
    'selectable', 'selected', 'disabled', 'loading', 'tilt', 'cardId', 'speed',
  ],
  events: {
    onUiCardClick: 'ui-card-click',
    onUiCardSelect: 'ui-card-select',
  },
});

export const UiCarousel = createReactWrapper('ui-carousel', {
  displayName: 'UiCarousel',
  props: ['index', 'size', 'loop', 'autoplay', 'interval', 'speed', 'label'],
  events: {
    onUiCarouselChange: 'ui-carousel-change',
    onChange: 'ui-carousel-change',
  },
});

export const UiCarouselSlide = createReactWrapper('ui-carousel-slide', {
  displayName: 'UiCarouselSlide',
  props: [],
});

export const UiCheckbox = createReactWrapper('ui-checkbox', {
  displayName: 'UiCheckbox',
  props: [
    'checked', 'indeterminate', 'disabled', 'required', 'name', 'value',
    'size', 'variant', 'label', 'badge', 'description', 'error', 'speed',
  ],
  events: {
    onUiCheckboxChange: 'ui-checkbox-change',
    onChange: 'change',
  },
});

export const UiDropdown = createReactWrapper('ui-dropdown', {
  displayName: 'UiDropdown',
  props: ['size', 'variant', 'placeholder', 'value', 'disabled', 'error', 'speed', 'fillDirection', 'stamp'],
  events: {
    onUiDropdownChange: 'ui-dropdown-change',
    onChange: 'change',
  },
});

export const UiInput = createReactWrapper('ui-input', {
  displayName: 'UiInput',
  props: [
    'type', 'name', 'label', 'placeholder', 'value', 'helper', 'size', 'speed',
    'dialCode', 'required', 'disabled', 'readonly', 'clearable', 'rows',
    'minlength', 'maxlength', 'min', 'max', 'step', 'pattern', 'restrict',
    'allowedDomains', 'blockedDomains', 'requireUpper', 'requireLower',
    'requireSymbol', 'requireNumber', 'showStrength', 'showCount', 'error',
    'errorMessages',
  ],
  events: {
    onUiInput: 'ui-input',
    onUiInputChange: 'ui-input-change',
    onInput: 'input',
    onChange: 'change',
  },
});

export const UiModal = createReactWrapper('ui-modal', {
  displayName: 'UiModal',
  props: ['open', 'view', 'size', 'placement', 'tone', 'persistent', 'speed'],
  events: {
    onUiModalOpen: 'ui-modal-open',
    onUiModalClose: 'ui-modal-close',
    onUiModalView: 'ui-modal-view',
    onUiModalBlocked: 'ui-modal-blocked',
  },
});

export const UiModalView = createReactWrapper('ui-modal-view', {
  displayName: 'UiModalView',
  props: ['name'],
});

export const UiRadio = createReactWrapper('ui-radio', {
  displayName: 'UiRadio',
  props: ['value', 'label', 'description', 'badge', 'checked', 'disabled', 'collapsible', 'size', 'variant', 'name'],
  events: {
    onUiRadioChange: 'ui-radio-change',
    onUiRadioFocus: 'ui-radio-focus',
    onChange: 'change',
  },
});

export const UiRadioGroup = createReactWrapper('ui-radio-group', {
  displayName: 'UiRadioGroup',
  props: ['name', 'value', 'label', 'hint', 'error', 'required', 'disabled', 'orientation', 'size', 'variant', 'speed'],
  events: {
    onUiRadioChange: 'ui-radio-change',
    onChange: 'change',
  },
});

export const UiSnackbar = createReactWrapper('ui-snackbar', {
  displayName: 'UiSnackbar',
  props: ['position', 'variant', 'size', 'message', 'duration', 'open', 'inline'],
  events: {
    onUiSnackbarOpen: 'ui-snackbar-open',
    onUiSnackbarReplace: 'ui-snackbar-replace',
    onUiSnackbarDismiss: 'ui-snackbar-dismiss',
  },
});

export const UiStepper = createReactWrapper('ui-stepper', {
  displayName: 'UiStepper',
  props: ['active', 'orientation', 'layout', 'size', 'linear', 'speed', 'label', 'disabled'],
  events: {
    onUiStepChange: 'ui-step-change',
    onUiStepBlocked: 'ui-step-blocked',
    onUiComplete: 'ui-complete',
    onUiStepUpdate: 'ui-step-update',
  },
});

export const UiStep = createReactWrapper('ui-step', {
  displayName: 'UiStep',
  props: ['label', 'description', 'stepId', 'status', 'disabled', 'error', 'completed'],
  events: {
    onUiStepUpdate: 'ui-step-update',
  },
});

export const UiStepPanel = createReactWrapper('ui-step-panel', {
  displayName: 'UiStepPanel',
  props: ['stepId'],
});

export const UiTabs = createReactWrapper('ui-tabs', {
  displayName: 'UiTabs',
  props: ['value', 'size', 'orientation', 'speed'],
  events: {
    onUiTabsChange: 'ui-tabs-change',
    onChange: 'change',
  },
});

export const UiTabPanel = createReactWrapper('ui-tab-panel', {
  displayName: 'UiTabPanel',
  props: ['value', 'label', 'disabled'],
});

export const UiToast = createReactWrapper('ui-toast', {
  displayName: 'UiToast',
  props: ['variant', 'size', 'title', 'description', 'duration', 'dismissible'],
  events: {
    onUiToastOpen: 'ui-toast-open',
    onUiToastMorph: 'ui-toast-morph',
    onUiToastDismiss: 'ui-toast-dismiss',
  },
});

export const UiToastStack = createReactWrapper('ui-toast-stack', {
  displayName: 'UiToastStack',
  props: ['position', 'mode'],
});

export const UiToggle = createReactWrapper('ui-toggle', {
  displayName: 'UiToggle',
  props: ['checked', 'disabled', 'required', 'error', 'size', 'shape', 'speed', 'name', 'value', 'ariaLabel', 'labelPosition'],
  events: {
    onUiToggleChange: 'ui-toggle-change',
    onChange: 'change',
  },
});

export { Snackbar, Toast, registerAll };
