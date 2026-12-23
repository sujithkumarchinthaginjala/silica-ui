import { defineAccordion } from '../patterns/ui-accordion.js';
import { defineButton } from '../primitives/ui-button.js';
import { defineCard } from '../primitives/ui-card.js';
import { defineCarousel } from '../patterns/ui-carousel.js';
import { defineCheckbox } from '../primitives/ui-checkbox.js';
import { defineDropdown } from '../patterns/ui-dropdown.js';
import { defineInput } from '../primitives/ui-input.js';
import { defineModal } from '../patterns/ui-modal.js';
import { defineRadio } from '../primitives/ui-radio.js';
import { defineSnackbar } from '../primitives/ui-snackbar.js';
import { defineStepper } from '../patterns/ui-stepper.js';
import { defineTabs } from '../patterns/ui-tabs.js';
import { defineToast } from '../primitives/ui-toast.js';
import { defineToggle } from '../primitives/ui-toggle.js';
import { defineAlert } from '../primitives/ui-alert.js';
import { defineBadge } from '../primitives/ui-badge.js';
import { defineCommandItem, defineCommand } from '../patterns/ui-command.js';
import { defineDrawer } from '../patterns/ui-drawer.js';
import { defineEmpty } from '../primitives/ui-empty.js';
import { defineFilePicker } from '../primitives/ui-file-picker.js';
import { defineLoader } from '../primitives/ui-loader.js';
import { defineNumberField } from '../primitives/ui-number-field.js';
import { defineProgress } from '../primitives/ui-progress.js';
import { defineSkeleton } from '../primitives/ui-skeleton.js';
import { defineSlider } from '../primitives/ui-slider.js';
import { defineTable } from '../patterns/ui-table.js';
import { defineTagInput } from '../primitives/ui-tag-input.js';
import { defineTextarea } from '../primitives/ui-textarea.js';
import { defineThemeSwitch } from '../primitives/ui-theme-switch.js';
import { defineTooltip } from '../primitives/ui-tooltip.js';
import { defineActivityGrid } from '../primitives/ui-activity-grid.js';
import { defineAvatar, defineAvatarGroup } from '../primitives/ui-avatar.js';
import { defineBarChart } from '../primitives/ui-bar-chart.js';
import { defineBreadcrumbItem, defineBreadcrumb } from '../patterns/ui-breadcrumb.js';
import { definePagination } from '../patterns/ui-pagination.js';
import { defineCombobox } from '../patterns/ui-combobox.js';
import { defineFooter } from '../patterns/ui-footer.js';
import { defineHeader } from '../patterns/ui-header.js';
import { defineIcon } from '../primitives/ui-icon.js';
import { defineInputGroup } from '../primitives/ui-input-group.js';
import { defineLineChart } from '../patterns/ui-line-chart.js';
import { defineChat } from '../patterns/ui-chat.js';
import { defineNavigationItem, defineNavigationLink, defineNavigationMenu } from '../patterns/ui-navigation-menu.js';
import { defineConversation } from '../patterns/ui-conversation.js';
import { defineMessage } from '../patterns/ui-message.js';
import { defineMenu } from '../patterns/ui-menu.js';
import { defineDivider } from '../primitives/ui-divider.js';
import { defineCopyButton } from '../primitives/ui-copy-button.js';
import { defineCollapsible } from '../patterns/ui-collapsible.js';
import { definePopover } from '../patterns/ui-popover.js';
import { defineKbd } from '../primitives/ui-kbd.js';
import { defineTimeline } from '../patterns/ui-timeline.js';
import { defineCodeBlock } from '../patterns/ui-code-block.js';
import { definePromptInput } from '../patterns/ui-prompt-input.js';
import { defineReasoning } from '../patterns/ui-reasoning.js';
import { defineToolCall } from '../patterns/ui-tool-call.js';
import { defineOtp } from '../primitives/ui-otp.js';
import { defineResizable } from '../patterns/ui-resizable.js';
import { defineRingChart } from '../primitives/ui-ring-chart.js';
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import { registerAll, registerIcons, setIconResolver, Snackbar, Toast } from '../index.js';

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
function createReactWrapper(tagName, { register, props = [], events = {}, displayName } = {}) {
  const propSet = new Set(props);

  const Wrapper = forwardRef((incomingProps, forwardedRef) => {
    register();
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

    const previousPropsRef = useRef({});
    const defaultsRef = useRef({});
    const latestEventsRef = useRef(eventHandlers);
    latestEventsRef.current = eventHandlers;

    const eventKeySignature = Object.keys(events).map((k) => events[k]).join('|');

    useIsomorphicLayoutEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      for (const key of Object.keys(previousPropsRef.current)) {
        if (!(key in jsProps) || jsProps[key] === undefined) {
          el[key] = defaultsRef.current[key];
        }
      }
      for (const [propKey, propVal] of Object.entries(jsProps)) {
        if (!(propKey in defaultsRef.current)) defaultsRef.current[propKey] = el[propKey];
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
      previousPropsRef.current = { ...jsProps };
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

export const SilAccordion = /* @__PURE__ */ createReactWrapper('sil-accordion', { register: () => { defineAccordion(); },
  displayName: 'SilAccordion',
  props: ['variant', 'multiple', 'size', 'speed'],
  events: {
    onSilAccordionChange: 'sil-accordion-change',
    onChange: 'sil-accordion-change',
  },
});

export const SilAccordionItem = /* @__PURE__ */ createReactWrapper('sil-accordion-item', { register: () => { defineAccordion(); },
  displayName: 'SilAccordionItem',
  props: ['open', 'heading', 'meta', 'disabled', 'value'],
  events: {
    onSilAccordionItemRequest: 'sil-accordion-item-request',
    onSilAccordionItemHover: 'sil-accordion-item-hover',
  },
});

export const SilButton = /* @__PURE__ */ createReactWrapper('sil-button', { register: () => { defineButton(); },
  displayName: 'SilButton',
  props: ['size', 'variant', 'loading', 'disabled', 'icon', 'type', 'name', 'value', 'formNoValidate'],
  events: {
    onSilClick: 'sil-click',
  },
});

export const SilCard = /* @__PURE__ */ createReactWrapper('sil-card', { register: () => { defineCard(); },
  displayName: 'SilCard',
  props: [
    'variant', 'size', 'tone', 'orientation', 'padding', 'interactive',
    'selectable', 'selected', 'disabled', 'loading', 'tilt', 'cardId', 'speed',
  ],
  events: {
    onSilCardClick: 'sil-card-click',
    onSilCardSelect: 'sil-card-select',
  },
});

export const SilCarousel = /* @__PURE__ */ createReactWrapper('sil-carousel', { register: () => { defineCarousel(); },
  displayName: 'SilCarousel',
  props: ['index', 'size', 'loop', 'autoplay', 'interval', 'speed', 'label'],
  events: {
    onSilCarouselChange: 'sil-carousel-change',
    onChange: 'sil-carousel-change',
  },
});

export const SilCarouselSlide = /* @__PURE__ */ createReactWrapper('sil-carousel-slide', { register: () => { defineCarousel(); },
  displayName: 'SilCarouselSlide',
  props: [],
});

export const SilCheckbox = /* @__PURE__ */ createReactWrapper('sil-checkbox', { register: () => { defineCheckbox(); },
  displayName: 'SilCheckbox',
  props: [
    'checked', 'indeterminate', 'disabled', 'required', 'name', 'value',
    'size', 'variant', 'label', 'badge', 'description', 'error', 'speed',
  ],
  events: {
    onSilCheckboxChange: 'sil-checkbox-change',
    onChange: 'change',
  },
});

export const SilSelect = /* @__PURE__ */ createReactWrapper('sil-select', { register: () => { defineDropdown(); },
  displayName: 'SilSelect',
  props: ['size', 'variant', 'placeholder', 'value', 'name', 'required', 'disabled', 'error', 'speed', 'fillDirection', 'stamp'],
  events: {
    onSilSelectChange: 'sil-select-change',
    onChange: 'change',
  },
});

export const SilInput = /* @__PURE__ */ createReactWrapper('sil-input', { register: () => { defineInput(); },
  displayName: 'SilInput',
  props: [
    'type', 'name', 'label', 'placeholder', 'value', 'helper', 'size', 'speed',
    'dialCode', 'required', 'disabled', 'readonly', 'clearable', 'rows',
    'minlength', 'maxlength', 'min', 'max', 'step', 'pattern', 'restrict',
    'allowedDomains', 'blockedDomains', 'requireUpper', 'requireLower',
    'requireSymbol', 'requireNumber', 'showStrength', 'showCount', 'error',
    'errorMessages',
  ],
  events: {
    onSilInput: 'sil-input',
    onSilInputChange: 'sil-input-change',
    onInput: 'input',
    onChange: 'change',
  },
});

export const SilDialog = /* @__PURE__ */ createReactWrapper('sil-dialog', { register: () => { defineModal(); },
  displayName: 'SilDialog',
  props: ['open', 'view', 'size', 'placement', 'tone', 'label', 'persistent', 'speed'],
  events: {
    onSilDialogOpen: 'sil-dialog-open',
    onSilDialogClose: 'sil-dialog-close',
    onSilDialogView: 'sil-dialog-view',
    onSilDialogBlocked: 'sil-dialog-blocked',
  },
});

export const SilDialogView = /* @__PURE__ */ createReactWrapper('sil-dialog-view', { register: () => { defineModal(); },
  displayName: 'SilDialogView',
  props: ['name'],
});

export const SilRadio = /* @__PURE__ */ createReactWrapper('sil-radio', { register: () => { defineRadio(); },
  displayName: 'SilRadio',
  props: ['value', 'label', 'description', 'badge', 'checked', 'disabled', 'collapsible', 'size', 'variant', 'name'],
  events: {
    onSilRadioChange: 'sil-radio-change',
    onSilRadioFocus: 'sil-radio-focus',
    onChange: 'change',
  },
});

export const SilRadioGroup = /* @__PURE__ */ createReactWrapper('sil-radio-group', { register: () => { defineRadio(); },
  displayName: 'SilRadioGroup',
  props: ['name', 'value', 'label', 'hint', 'error', 'required', 'disabled', 'orientation', 'size', 'variant', 'speed'],
  events: {
    onSilRadioChange: 'sil-radio-change',
    onChange: 'change',
  },
});

export const SilSnackbar = /* @__PURE__ */ createReactWrapper('sil-snackbar', { register: () => { defineSnackbar(); },
  displayName: 'SilSnackbar',
  props: ['position', 'variant', 'size', 'message', 'duration', 'open', 'inline'],
  events: {
    onSilSnackbarOpen: 'sil-snackbar-open',
    onSilSnackbarReplace: 'sil-snackbar-replace',
    onSilSnackbarDismiss: 'sil-snackbar-dismiss',
  },
});

export const SilStepper = /* @__PURE__ */ createReactWrapper('sil-stepper', { register: () => { defineStepper(); },
  displayName: 'SilStepper',
  props: ['active', 'orientation', 'layout', 'size', 'linear', 'speed', 'label', 'disabled'],
  events: {
    onSilStepChange: 'sil-step-change',
    onSilStepBlocked: 'sil-step-blocked',
    onSilComplete: 'sil-complete',
    onSilStepUpdate: 'sil-step-update',
  },
});

export const SilStep = /* @__PURE__ */ createReactWrapper('sil-step', { register: () => { defineStepper(); },
  displayName: 'SilStep',
  props: ['label', 'description', 'stepId', 'status', 'disabled', 'error', 'completed'],
  events: {
    onSilStepUpdate: 'sil-step-update',
  },
});

export const SilStepPanel = /* @__PURE__ */ createReactWrapper('sil-step-panel', { register: () => { defineStepper(); },
  displayName: 'SilStepPanel',
  props: ['stepId'],
});

export const SilTabs = /* @__PURE__ */ createReactWrapper('sil-tabs', { register: () => { defineTabs(); },
  displayName: 'SilTabs',
  props: ['value', 'size', 'orientation', 'speed', 'label'],
  events: {
    onSilTabsChange: 'sil-tabs-change',
    onChange: 'change',
  },
});

export const SilTabPanel = /* @__PURE__ */ createReactWrapper('sil-tab-panel', { register: () => { defineTabs(); },
  displayName: 'SilTabPanel',
  props: ['value', 'label', 'disabled'],
});

export const SilToast = /* @__PURE__ */ createReactWrapper('sil-toast', { register: () => { defineToast(); },
  displayName: 'SilToast',
  props: ['variant', 'size', 'title', 'description', 'duration', 'dismissible', 'inline'],
  events: {
    onSilToastOpen: 'sil-toast-open',
    onSilToastMorph: 'sil-toast-morph',
    onSilToastDismiss: 'sil-toast-dismiss',
  },
});

export const SilToastStack = /* @__PURE__ */ createReactWrapper('sil-toast-stack', { register: () => { defineToast(); },
  displayName: 'SilToastStack',
  props: ['position', 'mode'],
});

export const SilSwitch = /* @__PURE__ */ createReactWrapper('sil-switch', { register: () => { defineToggle(); },
  displayName: 'SilSwitch',
  props: ['checked', 'disabled', 'required', 'error', 'size', 'shape', 'speed', 'name', 'value', 'ariaLabel', 'labelPosition'],
  events: {
    onSilSwitchChange: 'sil-switch-change',
    onChange: 'change',
  },
});

export const SilAlert = /* @__PURE__ */ createReactWrapper('sil-alert', { register: () => { defineAlert(); },
  displayName: 'SilAlert',
  props: ['variant', 'title', 'description', 'dismissible'],
  events: {
    onSilAlertDismiss: 'sil-alert-dismiss',
  },
});

export const SilBadge = /* @__PURE__ */ createReactWrapper('sil-badge', { register: () => { defineBadge(); },
  displayName: 'SilBadge',
  props: ['variant', 'size', 'dot'],
});

export const SilCommand = /* @__PURE__ */ createReactWrapper('sil-command', { register: () => { defineCommandItem(); defineCommand(); },
  displayName: 'SilCommand',
  props: ['label', 'placeholder', 'emptyText', 'items'],
  events: {
    onSilCommandSelect: 'sil-command-select',
    onSilCommandQuery: 'sil-command-query',
  },
});

export const SilCommandItem = /* @__PURE__ */ createReactWrapper('sil-command-item', { register: () => { defineCommandItem(); defineCommand(); },
  displayName: 'SilCommandItem',
  props: ['value', 'shortcut', 'disabled'],
});

export const SilDrawer = /* @__PURE__ */ createReactWrapper('sil-drawer', { register: () => { defineDrawer(); },
  displayName: 'SilDrawer',
  props: ['open', 'placement', 'heading', 'description', 'persistent'],
  events: {
    onSilDrawerOpen: 'sil-drawer-open',
    onSilDrawerClose: 'sil-drawer-close',
  },
});

export const SilEmpty = /* @__PURE__ */ createReactWrapper('sil-empty', { register: () => { defineEmpty(); },
  displayName: 'SilEmpty',
  props: ['heading', 'description'],
});

export const SilFilePicker = /* @__PURE__ */ createReactWrapper('sil-file-picker', { register: () => { defineFilePicker(); },
  displayName: 'SilFilePicker',
  props: ['name', 'accept', 'multiple', 'maxFiles', 'maxSize', 'heading', 'helper', 'buttonLabel', 'disabled'],
  events: {
    onSilFileChange: 'sil-file-change',
    onChange: 'change',
  },
});

export const SilLoader = /* @__PURE__ */ createReactWrapper('sil-loader', { register: () => { defineLoader(); },
  displayName: 'SilLoader',
  props: ['size', 'variant', 'label', 'description'],
});

export const SilNumberField = /* @__PURE__ */ createReactWrapper('sil-number-field', { register: () => { defineNumberField(); },
  displayName: 'SilNumberField',
  props: ['name', 'value', 'min', 'max', 'step', 'size', 'label', 'helper', 'disabled', 'readonly'],
  events: {
    onSilNumberChange: 'sil-number-change',
    onChange: 'change',
  },
});

export const SilProgress = /* @__PURE__ */ createReactWrapper('sil-progress', { register: () => { defineProgress(); },
  displayName: 'SilProgress',
  props: ['value', 'max', 'label', 'showValue', 'indeterminate', 'variant', 'size'],
});

export const SilSkeleton = /* @__PURE__ */ createReactWrapper('sil-skeleton', { register: () => { defineSkeleton(); },
  displayName: 'SilSkeleton',
  props: ['variant', 'rows', 'revealed'],
});

export const SilSlider = /* @__PURE__ */ createReactWrapper('sil-slider', { register: () => { defineSlider(); },
  displayName: 'SilSlider',
  props: ['name', 'value', 'min', 'max', 'step', 'unit', 'label', 'helper', 'ticks', 'showOutput', 'disabled'],
  events: {
    onSilSliderInput: 'sil-slider-input',
    onSilSliderChange: 'sil-slider-change',
    onInput: 'input',
    onChange: 'change',
  },
});

export const SilTable = /* @__PURE__ */ createReactWrapper('sil-table', { register: () => { defineTable(); },
  displayName: 'SilTable',
  props: [
    'caption', 'searchable', 'sortable', 'selectable', 'paginated', 'pageSize', 'page',
    'compact', 'striped', 'fullWidth', 'stickyHeader', 'maxHeight', 'loading',
    'filterColumn', 'filterLabel', 'filter', 'search', 'sortBy', 'sortDir',
    'rowKey', 'selectedIds', 'emptyText', 'columns', 'rows', 'data', 'groups', 'footer'
  ],
  events: {
    onSilTableSort: 'sil-table-sort',
    onSilTableSelect: 'sil-table-select',
    onSilTablePage: 'sil-table-page',
    onSilTableFilter: 'sil-table-filter',
    onSilTableRowClick: 'sil-table-row-click',
    onSilTableEmptyAction: 'sil-table-empty-action',
  },
});

export const SilTagInput = /* @__PURE__ */ createReactWrapper('sil-tag-input', { register: () => { defineTagInput(); },
  displayName: 'SilTagInput',
  props: ['name', 'value', 'tags', 'label', 'placeholder', 'helper', 'max', 'maxlength', 'allowDuplicates', 'disabled'],
  events: {
    onSilTagAdd: 'sil-tag-add',
    onSilTagRemove: 'sil-tag-remove',
    onSilTagChange: 'sil-tag-change',
    onChange: 'change',
  },
});

export const SilTextarea = /* @__PURE__ */ createReactWrapper('sil-textarea', { register: () => { defineTextarea(); },
  displayName: 'SilTextarea',
  props: ['name', 'value', 'label', 'placeholder', 'helper', 'error', 'rows', 'maxlength', 'showCount', 'disabled', 'readonly', 'required'],
  events: {
    onSilTextareaInput: 'sil-textarea-input',
    onSilTextareaChange: 'sil-textarea-change',
    onInput: 'input',
    onChange: 'change',
  },
});

export const SilTooltip = /* @__PURE__ */ createReactWrapper('sil-tooltip', { register: () => { defineTooltip(); },
  displayName: 'SilTooltip',
  props: ['text', 'placement', 'open', 'disabled'],
  events: {
    onSilTooltipOpen: 'sil-tooltip-open',
    onSilTooltipClose: 'sil-tooltip-close',
  },
});

export const SilActivityGrid = /* @__PURE__ */ createReactWrapper('sil-activity-grid', { register: () => { defineActivityGrid(); },
  displayName: 'SilActivityGrid',
  props: ['title', 'subtitle', 'month', 'values'],
  events: { onSilActivitySelect: 'sil-activity-select' },
});

export const SilAvatar = /* @__PURE__ */ createReactWrapper('sil-avatar', { register: () => { defineAvatar(); defineAvatarGroup(); },
  displayName: 'SilAvatar',
  props: ['name', 'initials', 'src', 'tone'],
});

export const SilAvatarGroup = /* @__PURE__ */ createReactWrapper('sil-avatar-group', { register: () => { defineAvatar(); defineAvatarGroup(); },
  displayName: 'SilAvatarGroup',
  props: ['heading', 'caption', 'overflow', 'expanded'],
});

export const SilBarChart = /* @__PURE__ */ createReactWrapper('sil-bar-chart', { register: () => { defineBarChart(); },
  displayName: 'SilBarChart',
  props: ['title', 'subtitle', 'target', 'targetLabel', 'note', 'items'],
});

export const SilBreadcrumb = /* @__PURE__ */ createReactWrapper('sil-breadcrumb', { register: () => { defineBreadcrumbItem(); defineBreadcrumb(); },
  displayName: 'SilBreadcrumb',
  props: ['items', 'icon'],
  events: { onSilBreadcrumbChange: 'sil-breadcrumb-change' },
});

export const SilBreadcrumbItem = /* @__PURE__ */ createReactWrapper('sil-breadcrumb-item', { register: () => { defineBreadcrumbItem(); defineBreadcrumb(); },
  displayName: 'SilBreadcrumbItem',
  props: ['value', 'href', 'icon', 'current'],
});

export const SilPagination = /* @__PURE__ */ createReactWrapper('sil-pagination', { register: () => { definePagination(); },
  displayName: 'SilPagination',
  props: ['page', 'totalPages', 'siblingCount', 'size', 'prevLabel', 'nextLabel', 'disabled', 'hideLabels'],
  events: { onSilPageChange: 'sil-page-change' },
});

export const SilThemeSwitch = /* @__PURE__ */ createReactWrapper('sil-theme-switch', { register: () => { defineThemeSwitch(); },
  displayName: 'SilThemeSwitch',
  props: ['value', 'mode', 'pair', 'themes', 'size', 'iconOnly', 'noSync', 'noApply', 'disabled'],
  events: { onSilThemeChange: 'sil-theme-change' },
});

export const SilMenu = /* @__PURE__ */ createReactWrapper('sil-menu', { register: () => { defineMenu(); },
  displayName: 'SilMenu',
  props: ['mode', 'label', 'heading', 'value', 'open', 'align', 'items', 'disabled'],
  events: { onSilMenuSelect: 'sil-menu-select', onSilMenuToggle: 'sil-menu-toggle', onSilMenuOpenChange: 'sil-menu-open-change' },
});

export const SilDivider = /* @__PURE__ */ createReactWrapper('sil-divider', { register: () => { defineDivider(); },
  displayName: 'SilDivider',
  props: ['orientation', 'label', 'dashed'],
});

export const SilCopyButton = /* @__PURE__ */ createReactWrapper('sil-copy-button', { register: () => { defineCopyButton(); },
  displayName: 'SilCopyButton',
  props: ['value', 'label', 'copiedLabel', 'size', 'iconOnly', 'timeout', 'disabled'],
  events: { onSilCopy: 'sil-copy' },
});

export const SilCollapsible = /* @__PURE__ */ createReactWrapper('sil-collapsible', { register: () => { defineCollapsible(); },
  displayName: 'SilCollapsible',
  props: ['heading', 'open', 'disabled'],
  events: { onSilCollapsibleChange: 'sil-collapsible-change' },
});

export const SilPopover = /* @__PURE__ */ createReactWrapper('sil-popover', { register: () => { definePopover(); },
  displayName: 'SilPopover',
  props: ['open', 'placement', 'align', 'label'],
  events: { onSilPopoverOpenChange: 'sil-popover-open-change' },
});

export const SilKbd = /* @__PURE__ */ createReactWrapper('sil-kbd', { register: () => { defineKbd(); },
  displayName: 'SilKbd',
  props: ['keys', 'size'],
});

export const SilTimeline = /* @__PURE__ */ createReactWrapper('sil-timeline', { register: () => { defineTimeline(); },
  displayName: 'SilTimeline',
  props: ['items', 'compact'],
});

export const SilCodeBlock = /* @__PURE__ */ createReactWrapper('sil-code-block', { register: () => { defineCodeBlock(); },
  displayName: 'SilCodeBlock',
  props: ['filename', 'language', 'code', 'lineNumbers', 'wrap', 'hideCopy', 'maxHeight'],
});

export const SilCombobox = /* @__PURE__ */ createReactWrapper('sil-combobox', { register: () => { defineCombobox(); },
  displayName: 'SilCombobox',
  props: ['name', 'label', 'placeholder', 'value', 'helper', 'emptyText', 'options', 'disabled'],
  events: { onSilComboboxChange: 'sil-combobox-change', onChange: 'change' },
});

export const SilFooter = /* @__PURE__ */ createReactWrapper('sil-footer', { register: () => { defineFooter(); },
  displayName: 'SilFooter',
  props: ['headline', 'wordmark', 'tagline', 'copyright', 'note', 'topLabel'],
  events: { onSilFooterTop: 'sil-footer-top' },
});

export const SilHeader = /* @__PURE__ */ createReactWrapper('sil-header', { register: () => { defineHeader(); },
  displayName: 'SilHeader',
  props: ['brand', 'active', 'context', 'meta', 'items'],
  events: { onSilHeaderNavigate: 'sil-header-navigate' },
});

export const SilIcon = /* @__PURE__ */ createReactWrapper('sil-icon', { register: () => { defineIcon(); },
  displayName: 'SilIcon',
  props: ['name', 'size', 'strokeWidth', 'label', 'tile'],
});

export const SilInputGroup = /* @__PURE__ */ createReactWrapper('sil-input-group', { register: () => { defineInputGroup(); },
  displayName: 'SilInputGroup',
  props: ['name', 'label', 'prefix', 'value', 'placeholder', 'actionLabel', 'pattern', 'helper', 'disabled', 'required'],
  events: { onSilInputGroupInput: 'sil-input-group-input', onSilInputGroupAction: 'sil-input-group-action' },
});

export const SilLineChart = /* @__PURE__ */ createReactWrapper('sil-line-chart', { register: () => { defineLineChart(); },
  displayName: 'SilLineChart',
  props: ['title', 'subtitle', 'unit', 'period', 'series'],
  events: { onSilChartPeriod: 'sil-chart-period' },
});

export const SilChat = /* @__PURE__ */ createReactWrapper('sil-chat', { register: () => { defineChat(); },
  displayName: 'SilChat',
  props: [
    'mode', 'open', 'placement', 'title', 'subtitle', 'agentName', 'agentAvatar',
    'presence', 'unread', 'typing', 'typingLabel', 'placeholder',
    'allowAttachments', 'allowEmoji', 'showRating', 'rating', 'ratingLabel',
    'view', 'intakeIntro', 'footer', 'disabled', 'quickReplies', 'messages',
  ],
  events: {
    onSilChatSend: 'sil-chat-send',
    onSilChatQuickReply: 'sil-chat-quick-reply',
    onSilChatIntake: 'sil-chat-intake',
    onSilChatRate: 'sil-chat-rate',
    onSilChatOpen: 'sil-chat-open',
    onSilChatClose: 'sil-chat-close',
    onSilChatEnd: 'sil-chat-end',
  },
});

export const SilConversation = /* @__PURE__ */ createReactWrapper('sil-conversation', { register: () => { defineConversation(); },
  displayName: 'SilConversation',
  props: ['sessionTitle', 'sessionSubtitle', 'showHeader', 'showReset', 'resetLabel', 'busy', 'messages', 'emptyTitle', 'emptyDescription', 'suggestions', 'autoScroll', 'scrollButtonLabel'],
  events: {
    onSilSuggestionSelect: 'sil-suggestion-select',
    onSilConversationReset: 'sil-conversation-reset',
  },
});

export const SilMessage = /* @__PURE__ */ createReactWrapper('sil-message', { register: () => { defineMessage(); },
  displayName: 'SilMessage',
  props: ['from', 'author', 'timestamp', 'model', 'content', 'markdown', 'attachments', 'sources', 'streaming', 'showActions', 'showAvatar', 'editable', 'liked'],
  events: { onSilMessageAction: 'sil-message-action' },
});

export const SilPromptInput = /* @__PURE__ */ createReactWrapper('sil-prompt-input', { register: () => { definePromptInput(); },
  displayName: 'SilPromptInput',
  props: [
    'value', 'placeholder', 'status', 'model', 'models', 'attachments', 'allowAttachments',
    'pasteThreshold', 'disabled', 'maxlength', 'submitLabel', 'stopLabel',
    'showReasoning', 'reasoningEffort', 'showWebSearch', 'webSearch',
    'showDeepResearch', 'deepResearch', 'modes', 'mode',
    'showVoice', 'recording', 'showEnhance', 'showSettings',
    'showTokens', 'contextLimit', 'systemPrompt',
    'temperature', 'maxTokens', 'topP', 'outputFormat', 'commands',
  ],
  events: {
    onSilPromptSubmit: 'sil-prompt-submit',
    onSilPromptStop: 'sil-prompt-stop',
    onSilPromptInput: 'sil-prompt-input',
    onSilPromptModelChange: 'sil-prompt-model-change',
    onSilPromptAttachmentsChange: 'sil-prompt-attachments-change',
    onSilPromptOptionsChange: 'sil-prompt-options-change',
    onSilPromptCommand: 'sil-prompt-command',
    onSilPromptEnhance: 'sil-prompt-enhance',
    onSilPromptVoice: 'sil-prompt-voice',
  },
});

export const SilReasoning = /* @__PURE__ */ createReactWrapper('sil-reasoning', { register: () => { defineReasoning(); },
  displayName: 'SilReasoning',
  props: ['open', 'streaming', 'duration', 'label', 'text', 'autoCollapse', 'steps'],
  events: { onSilReasoningToggle: 'sil-reasoning-toggle' },
});

export const SilToolCall = /* @__PURE__ */ createReactWrapper('sil-tool-call', { register: () => { defineToolCall(); },
  displayName: 'SilToolCall',
  props: ['name', 'title', 'status', 'duration', 'input', 'output', 'error', 'reason', 'open', 'approveLabel', 'denyLabel'],
  events: {
    onSilToolToggle: 'sil-tool-toggle',
    onSilToolApprove: 'sil-tool-approve',
    onSilToolDeny: 'sil-tool-deny'
  },
});

export const SilNavigationMenu = /* @__PURE__ */ createReactWrapper('sil-navigation-menu', { register: () => { defineNavigationLink(); defineNavigationItem(); defineNavigationMenu(); },
  displayName: 'SilNavigationMenu',
  props: ['label', 'brand', 'brandHref', 'active', 'trigger', 'items'],
  events: {
    onSilNavigationSelect: 'sil-navigation-select',
    onSilNavigationOpenChange: 'sil-navigation-open-change'
  },
});

export const SilNavigationItem = /* @__PURE__ */ createReactWrapper('sil-navigation-item', { register: () => { defineNavigationLink(); defineNavigationItem(); defineNavigationMenu(); },
  displayName: 'SilNavigationItem',
  props: ['label', 'value', 'href', 'icon', 'layout', 'active', 'links'],
});

export const SilNavigationLink = /* @__PURE__ */ createReactWrapper('sil-navigation-link', { register: () => { defineNavigationLink(); defineNavigationItem(); defineNavigationMenu(); },
  displayName: 'SilNavigationLink',
  props: ['title', 'description', 'href', 'value', 'icon', 'badge', 'featured', 'active'],
});

export const SilOtp = /* @__PURE__ */ createReactWrapper('sil-otp', { register: () => { defineOtp(); },
  displayName: 'SilOtp',
  props: ['name', 'value', 'length', 'label', 'helper', 'disabled', 'required'],
  events: { onSilOtpInput: 'sil-otp-input', onSilOtpComplete: 'sil-otp-complete' },
});

export const SilResizable = /* @__PURE__ */ createReactWrapper('sil-resizable', { register: () => { defineResizable(); },
  displayName: 'SilResizable',
  props: ['value', 'min', 'max', 'label'],
  events: { onSilResizableChange: 'sil-resizable-change' },
});

export const SilRingChart = /* @__PURE__ */ createReactWrapper('sil-ring-chart', { register: () => { defineRingChart(); },
  displayName: 'SilRingChart',
  props: ['title', 'subtitle', 'totalLabel', 'centerValue', 'centerUnit', 'centerCaption', 'segments'],
});

export { Snackbar, Toast, registerAll, registerIcons, setIconResolver };
