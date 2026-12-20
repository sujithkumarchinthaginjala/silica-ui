// Side-effect-free barrel entry point.
// Exports all classes, utilities, token helpers, define*() registrars, and registerAll().

export * from './tokens/index.js';
export * from './tokens/control-sizes.js';
export * from './tokens/iris-palette.js';

export * from './utils/spatial-glass.js';
export * from './utils/notify-glass.js';
export * from './utils/icons.js';

export * from './primitives/ui-activity-grid.js';
export * from './primitives/ui-alert.js';
export * from './primitives/ui-avatar.js';
export * from './primitives/ui-badge.js';
export * from './primitives/ui-bar-chart.js';
export * from './primitives/ui-button.js';
export * from './primitives/ui-card.js';
export * from './primitives/ui-checkbox.js';
export * from './primitives/ui-copy-button.js';
export * from './primitives/ui-divider.js';
export * from './primitives/ui-empty.js';
export * from './primitives/ui-file-picker.js';
export * from './primitives/ui-icon.js';
export * from './primitives/ui-input.js';
export * from './primitives/ui-input-group.js';
export * from './primitives/ui-kbd.js';
export * from './primitives/ui-loader.js';
export * from './primitives/ui-number-field.js';
export * from './primitives/ui-otp.js';
export * from './primitives/ui-progress.js';
export * from './primitives/ui-radio.js';
export * from './primitives/ui-ring-chart.js';
export * from './primitives/ui-skeleton.js';
export * from './primitives/ui-slider.js';
export * from './primitives/ui-snackbar.js';
export * from './primitives/ui-tag-input.js';
export * from './primitives/ui-textarea.js';
export * from './primitives/ui-theme-switch.js';
export * from './primitives/ui-toast.js';
export * from './primitives/ui-toggle.js';
export * from './primitives/ui-tooltip.js';

export * from './patterns/ui-accordion.js';
export * from './patterns/ui-breadcrumb.js';
export * from './patterns/ui-carousel.js';
export * from './patterns/ui-chat.js';
export * from './patterns/ui-code-block.js';
export * from './patterns/ui-collapsible.js';
export * from './patterns/ui-combobox.js';
export * from './patterns/ui-command.js';
export * from './patterns/ui-conversation.js';
export * from './patterns/ui-drawer.js';
export * from './patterns/ui-dropdown.js';
export * from './patterns/ui-footer.js';
export * from './patterns/ui-header.js';
export * from './patterns/ui-line-chart.js';
export * from './patterns/ui-menu.js';
export * from './patterns/ui-message.js';
export * from './patterns/ui-modal.js';
export * from './patterns/ui-navigation-menu.js';
export * from './patterns/ui-pagination.js';
export * from './patterns/ui-popover.js';
export * from './patterns/ui-prompt-input.js';
export * from './patterns/ui-reasoning.js';
export * from './patterns/ui-resizable.js';
export * from './patterns/ui-stepper.js';
export * from './patterns/ui-table.js';
export * from './patterns/ui-tabs.js';
export * from './patterns/ui-timeline.js';
export * from './patterns/ui-tool-call.js';

import { SilActivityGrid } from './primitives/ui-activity-grid.js';
import { SilAlert } from './primitives/ui-alert.js';
import { SilAvatar, SilAvatarGroup } from './primitives/ui-avatar.js';
import { SilBadge } from './primitives/ui-badge.js';
import { SilBarChart } from './primitives/ui-bar-chart.js';
import { SilButton } from './primitives/ui-button.js';
import { SilCard } from './primitives/ui-card.js';
import { SilCheckbox } from './primitives/ui-checkbox.js';
import { SilCopyButton } from './primitives/ui-copy-button.js';
import { SilDivider } from './primitives/ui-divider.js';
import { SilEmpty } from './primitives/ui-empty.js';
import { SilFilePicker } from './primitives/ui-file-picker.js';
import { SilIcon } from './primitives/ui-icon.js';
import { SilInput } from './primitives/ui-input.js';
import { SilInputGroup } from './primitives/ui-input-group.js';
import { SilKbd } from './primitives/ui-kbd.js';
import { SilLoader } from './primitives/ui-loader.js';
import { SilNumberField } from './primitives/ui-number-field.js';
import { SilOtp } from './primitives/ui-otp.js';
import { SilProgress } from './primitives/ui-progress.js';
import { SilRadio, SilRadioGroup } from './primitives/ui-radio.js';
import { SilRingChart } from './primitives/ui-ring-chart.js';
import { SilSkeleton } from './primitives/ui-skeleton.js';
import { SilSlider } from './primitives/ui-slider.js';
import { SilSnackbar } from './primitives/ui-snackbar.js';
import { SilTagInput } from './primitives/ui-tag-input.js';
import { SilTextarea } from './primitives/ui-textarea.js';
import { SilThemeSwitch } from './primitives/ui-theme-switch.js';
import { SilToast, SilToastStack } from './primitives/ui-toast.js';
import { SilSwitch } from './primitives/ui-toggle.js';
import { SilTooltip } from './primitives/ui-tooltip.js';

import { SilAccordion, SilAccordionItem } from './patterns/ui-accordion.js';
import { SilBreadcrumb, SilBreadcrumbItem } from './patterns/ui-breadcrumb.js';
import { SilCarousel, SilCarouselSlide } from './patterns/ui-carousel.js';
import { SilChat } from './patterns/ui-chat.js';
import { SilCodeBlock } from './patterns/ui-code-block.js';
import { SilCollapsible } from './patterns/ui-collapsible.js';
import { SilCombobox } from './patterns/ui-combobox.js';
import { SilCommand, SilCommandItem } from './patterns/ui-command.js';
import { SilConversation } from './patterns/ui-conversation.js';
import { SilDrawer } from './patterns/ui-drawer.js';
import { SilSelect } from './patterns/ui-dropdown.js';
import { SilFooter } from './patterns/ui-footer.js';
import { SilHeader } from './patterns/ui-header.js';
import { SilLineChart } from './patterns/ui-line-chart.js';
import { SilMenu } from './patterns/ui-menu.js';
import { SilMessage } from './patterns/ui-message.js';
import { SilDialog, SilDialogView } from './patterns/ui-modal.js';
import { SilNavigationItem, SilNavigationLink, SilNavigationMenu } from './patterns/ui-navigation-menu.js';
import { SilPagination } from './patterns/ui-pagination.js';
import { SilPopover } from './patterns/ui-popover.js';
import { SilPromptInput } from './patterns/ui-prompt-input.js';
import { SilReasoning } from './patterns/ui-reasoning.js';
import { SilResizable } from './patterns/ui-resizable.js';
import { SilStep, SilStepPanel, SilStepper } from './patterns/ui-stepper.js';
import { SilTable } from './patterns/ui-table.js';
import { SilTabPanel, SilTabs } from './patterns/ui-tabs.js';
import { SilTimeline } from './patterns/ui-timeline.js';
import { SilToolCall } from './patterns/ui-tool-call.js';

export const SILICA_ELEMENTS = {
  'sil-accordion': SilAccordion,
  'sil-accordion-item': SilAccordionItem,
  'sil-activity-grid': SilActivityGrid,
  'sil-alert': SilAlert,
  'sil-avatar': SilAvatar,
  'sil-avatar-group': SilAvatarGroup,
  'sil-badge': SilBadge,
  'sil-bar-chart': SilBarChart,
  'sil-breadcrumb': SilBreadcrumb,
  'sil-breadcrumb-item': SilBreadcrumbItem,
  'sil-button': SilButton,
  'sil-card': SilCard,
  'sil-carousel': SilCarousel,
  'sil-carousel-slide': SilCarouselSlide,
  'sil-chat': SilChat,
  'sil-checkbox': SilCheckbox,
  'sil-code-block': SilCodeBlock,
  'sil-collapsible': SilCollapsible,
  'sil-combobox': SilCombobox,
  'sil-command': SilCommand,
  'sil-command-item': SilCommandItem,
  'sil-conversation': SilConversation,
  'sil-copy-button': SilCopyButton,
  'sil-divider': SilDivider,
  'sil-drawer': SilDrawer,
  'sil-select': SilSelect,
  'sil-empty': SilEmpty,
  'sil-file-picker': SilFilePicker,
  'sil-footer': SilFooter,
  'sil-header': SilHeader,
  'sil-icon': SilIcon,
  'sil-input': SilInput,
  'sil-input-group': SilInputGroup,
  'sil-kbd': SilKbd,
  'sil-line-chart': SilLineChart,
  'sil-loader': SilLoader,
  'sil-menu': SilMenu,
  'sil-message': SilMessage,
  'sil-dialog': SilDialog,
  'sil-dialog-view': SilDialogView,
  'sil-navigation-item': SilNavigationItem,
  'sil-navigation-link': SilNavigationLink,
  'sil-navigation-menu': SilNavigationMenu,
  'sil-number-field': SilNumberField,
  'sil-otp': SilOtp,
  'sil-pagination': SilPagination,
  'sil-popover': SilPopover,
  'sil-progress': SilProgress,
  'sil-prompt-input': SilPromptInput,
  'sil-radio': SilRadio,
  'sil-radio-group': SilRadioGroup,
  'sil-reasoning': SilReasoning,
  'sil-resizable': SilResizable,
  'sil-ring-chart': SilRingChart,
  'sil-skeleton': SilSkeleton,
  'sil-slider': SilSlider,
  'sil-snackbar': SilSnackbar,
  'sil-step': SilStep,
  'sil-step-panel': SilStepPanel,
  'sil-stepper': SilStepper,
  'sil-tab-panel': SilTabPanel,
  'sil-table': SilTable,
  'sil-tabs': SilTabs,
  'sil-tag-input': SilTagInput,
  'sil-textarea': SilTextarea,
  'sil-theme-switch': SilThemeSwitch,
  'sil-timeline': SilTimeline,
  'sil-toast': SilToast,
  'sil-toast-stack': SilToastStack,
  'sil-switch': SilSwitch,
  'sil-tool-call': SilToolCall,
  'sil-tooltip': SilTooltip,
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
