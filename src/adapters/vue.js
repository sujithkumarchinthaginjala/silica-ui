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
import { defineComponent, h } from 'vue';
import { registerAll, registerIcons, setIconResolver, Snackbar, Toast } from '../index.js';

/**
 * Vue 3 plugin that registers all `<sil-*>` Silica UI custom elements.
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

function createVueWrapper(tagName, { register, modelProp = null, modelEvent = null, name } = {}) {
  return defineComponent({
    name: name || tagName,
    // Attributes/listeners are already forwarded below. Automatic fallthrough
    // would attach the consumer's change listener a second time.
    inheritAttrs: false,
    props: modelProp ? { modelValue: { default: undefined } } : {},
    emits: modelProp ? ['update:modelValue'] : [],
    setup(props, { attrs, slots, emit }) {
      register();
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

export const SilAccordion = /* @__PURE__ */ createVueWrapper('sil-accordion', { register: () => { defineAccordion(); }, name: 'SilAccordion' });
export const SilAccordionItem = /* @__PURE__ */ createVueWrapper('sil-accordion-item', { register: () => { defineAccordion(); }, name: 'SilAccordionItem' });
export const SilButton = /* @__PURE__ */ createVueWrapper('sil-button', { register: () => { defineButton(); }, name: 'SilButton' });
export const SilCard = /* @__PURE__ */ createVueWrapper('sil-card', { register: () => { defineCard(); }, name: 'SilCard' });
export const SilCarousel = /* @__PURE__ */ createVueWrapper('sil-carousel', { register: () => { defineCarousel(); }, name: 'SilCarousel', modelProp: 'index', modelEvent: 'sil-carousel-change' });
export const SilCarouselSlide = /* @__PURE__ */ createVueWrapper('sil-carousel-slide', { register: () => { defineCarousel(); }, name: 'SilCarouselSlide' });
export const SilCheckbox = /* @__PURE__ */ createVueWrapper('sil-checkbox', { register: () => { defineCheckbox(); }, name: 'SilCheckbox', modelProp: 'checked', modelEvent: 'sil-checkbox-change' });
export const SilSelect = /* @__PURE__ */ createVueWrapper('sil-select', { register: () => { defineDropdown(); }, name: 'SilSelect', modelProp: 'value', modelEvent: 'sil-select-change' });
export const SilInput = /* @__PURE__ */ createVueWrapper('sil-input', { register: () => { defineInput(); }, name: 'SilInput', modelProp: 'value', modelEvent: 'sil-input' });
export const SilDialog = /* @__PURE__ */ createVueWrapper('sil-dialog', { register: () => { defineModal(); }, name: 'SilDialog' });
export const SilDialogView = /* @__PURE__ */ createVueWrapper('sil-dialog-view', { register: () => { defineModal(); }, name: 'SilDialogView' });
export const SilRadio = /* @__PURE__ */ createVueWrapper('sil-radio', { register: () => { defineRadio(); }, name: 'SilRadio', modelProp: 'checked', modelEvent: 'sil-radio-change' });
export const SilRadioGroup = /* @__PURE__ */ createVueWrapper('sil-radio-group', { register: () => { defineRadio(); }, name: 'SilRadioGroup', modelProp: 'value', modelEvent: 'sil-radio-change' });
export const SilSnackbar = /* @__PURE__ */ createVueWrapper('sil-snackbar', { register: () => { defineSnackbar(); }, name: 'SilSnackbar' });
export const SilStepper = /* @__PURE__ */ createVueWrapper('sil-stepper', { register: () => { defineStepper(); }, name: 'SilStepper' });
export const SilStep = /* @__PURE__ */ createVueWrapper('sil-step', { register: () => { defineStepper(); }, name: 'SilStep' });
export const SilStepPanel = /* @__PURE__ */ createVueWrapper('sil-step-panel', { register: () => { defineStepper(); }, name: 'SilStepPanel' });
export const SilTabs = /* @__PURE__ */ createVueWrapper('sil-tabs', { register: () => { defineTabs(); }, name: 'SilTabs', modelProp: 'value', modelEvent: 'sil-tabs-change' });
export const SilTabPanel = /* @__PURE__ */ createVueWrapper('sil-tab-panel', { register: () => { defineTabs(); }, name: 'SilTabPanel' });
export const SilToast = /* @__PURE__ */ createVueWrapper('sil-toast', { register: () => { defineToast(); }, name: 'SilToast' });
export const SilToastStack = /* @__PURE__ */ createVueWrapper('sil-toast-stack', { register: () => { defineToast(); }, name: 'SilToastStack' });
export const SilSwitch = /* @__PURE__ */ createVueWrapper('sil-switch', { register: () => { defineToggle(); }, name: 'SilSwitch', modelProp: 'checked', modelEvent: 'sil-switch-change' });
export const SilAlert = /* @__PURE__ */ createVueWrapper('sil-alert', { register: () => { defineAlert(); }, name: 'SilAlert' });
export const SilBadge = /* @__PURE__ */ createVueWrapper('sil-badge', { register: () => { defineBadge(); }, name: 'SilBadge' });
export const SilCommand = /* @__PURE__ */ createVueWrapper('sil-command', { register: () => { defineCommandItem(); defineCommand(); }, name: 'SilCommand' });
export const SilCommandItem = /* @__PURE__ */ createVueWrapper('sil-command-item', { register: () => { defineCommandItem(); defineCommand(); }, name: 'SilCommandItem' });
export const SilDrawer = /* @__PURE__ */ createVueWrapper('sil-drawer', { register: () => { defineDrawer(); }, name: 'SilDrawer', modelProp: 'open', modelEvent: 'sil-drawer-close' });
export const SilEmpty = /* @__PURE__ */ createVueWrapper('sil-empty', { register: () => { defineEmpty(); }, name: 'SilEmpty' });
export const SilFilePicker = /* @__PURE__ */ createVueWrapper('sil-file-picker', { register: () => { defineFilePicker(); }, name: 'SilFilePicker' });
export const SilLoader = /* @__PURE__ */ createVueWrapper('sil-loader', { register: () => { defineLoader(); }, name: 'SilLoader' });
export const SilNumberField = /* @__PURE__ */ createVueWrapper('sil-number-field', { register: () => { defineNumberField(); }, name: 'SilNumberField', modelProp: 'value', modelEvent: 'sil-number-change' });
export const SilProgress = /* @__PURE__ */ createVueWrapper('sil-progress', { register: () => { defineProgress(); }, name: 'SilProgress' });
export const SilSkeleton = /* @__PURE__ */ createVueWrapper('sil-skeleton', { register: () => { defineSkeleton(); }, name: 'SilSkeleton' });
export const SilSlider = /* @__PURE__ */ createVueWrapper('sil-slider', { register: () => { defineSlider(); }, name: 'SilSlider', modelProp: 'value', modelEvent: 'sil-slider-input' });
export const SilTable = /* @__PURE__ */ createVueWrapper('sil-table', { register: () => { defineTable(); }, name: 'SilTable' });
export const SilTagInput = /* @__PURE__ */ createVueWrapper('sil-tag-input', { register: () => { defineTagInput(); }, name: 'SilTagInput', modelProp: 'tags', modelEvent: 'sil-tag-change' });
export const SilTextarea = /* @__PURE__ */ createVueWrapper('sil-textarea', { register: () => { defineTextarea(); }, name: 'SilTextarea', modelProp: 'value', modelEvent: 'sil-textarea-input' });
export const SilTooltip = /* @__PURE__ */ createVueWrapper('sil-tooltip', { register: () => { defineTooltip(); }, name: 'SilTooltip' });
export const SilActivityGrid = /* @__PURE__ */ createVueWrapper('sil-activity-grid', { register: () => { defineActivityGrid(); }, name: 'SilActivityGrid' });
export const SilAvatar = /* @__PURE__ */ createVueWrapper('sil-avatar', { register: () => { defineAvatar(); defineAvatarGroup(); }, name: 'SilAvatar' });
export const SilAvatarGroup = /* @__PURE__ */ createVueWrapper('sil-avatar-group', { register: () => { defineAvatar(); defineAvatarGroup(); }, name: 'SilAvatarGroup' });
export const SilBarChart = /* @__PURE__ */ createVueWrapper('sil-bar-chart', { register: () => { defineBarChart(); }, name: 'SilBarChart' });
export const SilBreadcrumb = /* @__PURE__ */ createVueWrapper('sil-breadcrumb', { register: () => { defineBreadcrumbItem(); defineBreadcrumb(); }, name: 'SilBreadcrumb' });
export const SilBreadcrumbItem = /* @__PURE__ */ createVueWrapper('sil-breadcrumb-item', { register: () => { defineBreadcrumbItem(); defineBreadcrumb(); }, name: 'SilBreadcrumbItem' });
export const SilPagination = /* @__PURE__ */ createVueWrapper('sil-pagination', { register: () => { definePagination(); }, name: 'SilPagination', modelProp: 'page', modelEvent: 'sil-page-change' });
export const SilThemeSwitch = /* @__PURE__ */ createVueWrapper('sil-theme-switch', { register: () => { defineThemeSwitch(); }, name: 'SilThemeSwitch', modelProp: 'value', modelEvent: 'sil-theme-change' });
export const SilMenu = /* @__PURE__ */ createVueWrapper('sil-menu', { register: () => { defineMenu(); }, name: 'SilMenu', modelProp: 'value', modelEvent: 'sil-menu-select' });
export const SilDivider = /* @__PURE__ */ createVueWrapper('sil-divider', { register: () => { defineDivider(); }, name: 'SilDivider' });
export const SilCopyButton = /* @__PURE__ */ createVueWrapper('sil-copy-button', { register: () => { defineCopyButton(); }, name: 'SilCopyButton' });
export const SilCollapsible = /* @__PURE__ */ createVueWrapper('sil-collapsible', { register: () => { defineCollapsible(); }, name: 'SilCollapsible' });
export const SilPopover = /* @__PURE__ */ createVueWrapper('sil-popover', { register: () => { definePopover(); }, name: 'SilPopover' });
export const SilKbd = /* @__PURE__ */ createVueWrapper('sil-kbd', { register: () => { defineKbd(); }, name: 'SilKbd' });
export const SilTimeline = /* @__PURE__ */ createVueWrapper('sil-timeline', { register: () => { defineTimeline(); }, name: 'SilTimeline' });
export const SilCodeBlock = /* @__PURE__ */ createVueWrapper('sil-code-block', { register: () => { defineCodeBlock(); }, name: 'SilCodeBlock' });
export const SilCombobox = /* @__PURE__ */ createVueWrapper('sil-combobox', { register: () => { defineCombobox(); }, name: 'SilCombobox', modelProp: 'value', modelEvent: 'sil-combobox-change' });
export const SilFooter = /* @__PURE__ */ createVueWrapper('sil-footer', { register: () => { defineFooter(); }, name: 'SilFooter' });
export const SilHeader = /* @__PURE__ */ createVueWrapper('sil-header', { register: () => { defineHeader(); }, name: 'SilHeader' });
export const SilIcon = /* @__PURE__ */ createVueWrapper('sil-icon', { register: () => { defineIcon(); }, name: 'SilIcon' });
export const SilInputGroup = /* @__PURE__ */ createVueWrapper('sil-input-group', { register: () => { defineInputGroup(); }, name: 'SilInputGroup', modelProp: 'value', modelEvent: 'sil-input-group-input' });
export const SilLineChart = /* @__PURE__ */ createVueWrapper('sil-line-chart', { register: () => { defineLineChart(); }, name: 'SilLineChart' });
export const SilChat = /* @__PURE__ */ createVueWrapper('sil-chat', { register: () => { defineChat(); }, name: 'SilChat' });
export const SilConversation = /* @__PURE__ */ createVueWrapper('sil-conversation', { register: () => { defineConversation(); }, name: 'SilConversation' });
export const SilMessage = /* @__PURE__ */ createVueWrapper('sil-message', { register: () => { defineMessage(); }, name: 'SilMessage' });
export const SilPromptInput = /* @__PURE__ */ createVueWrapper('sil-prompt-input', { register: () => { definePromptInput(); }, name: 'SilPromptInput', modelProp: 'value', modelEvent: 'sil-prompt-input' });
export const SilReasoning = /* @__PURE__ */ createVueWrapper('sil-reasoning', { register: () => { defineReasoning(); }, name: 'SilReasoning' });
export const SilToolCall = /* @__PURE__ */ createVueWrapper('sil-tool-call', { register: () => { defineToolCall(); }, name: 'SilToolCall' });
export const SilNavigationMenu = /* @__PURE__ */ createVueWrapper('sil-navigation-menu', { register: () => { defineNavigationLink(); defineNavigationItem(); defineNavigationMenu(); }, name: 'SilNavigationMenu' });
export const SilNavigationItem = /* @__PURE__ */ createVueWrapper('sil-navigation-item', { register: () => { defineNavigationLink(); defineNavigationItem(); defineNavigationMenu(); }, name: 'SilNavigationItem' });
export const SilNavigationLink = /* @__PURE__ */ createVueWrapper('sil-navigation-link', { register: () => { defineNavigationLink(); defineNavigationItem(); defineNavigationMenu(); }, name: 'SilNavigationLink' });
export const SilOtp = /* @__PURE__ */ createVueWrapper('sil-otp', { register: () => { defineOtp(); }, name: 'SilOtp', modelProp: 'value', modelEvent: 'sil-otp-input' });
export const SilResizable = /* @__PURE__ */ createVueWrapper('sil-resizable', { register: () => { defineResizable(); }, name: 'SilResizable', modelProp: 'value', modelEvent: 'sil-resizable-change' });
export const SilRingChart = /* @__PURE__ */ createVueWrapper('sil-ring-chart', { register: () => { defineRingChart(); }, name: 'SilRingChart' });

export { registerAll, registerIcons, setIconResolver, Snackbar, Toast };
export default SilicaUI;
