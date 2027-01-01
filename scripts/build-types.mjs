import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outTypesDir = resolve(rootDir, 'dist', 'types');
const adaptersTypesDir = resolve(outTypesDir, 'adapters');

mkdirSync(outTypesDir, { recursive: true });
mkdirSync(adaptersTypesDir, { recursive: true });

let CORE_DTS = `export type SilicaSize = 'sm' | 'md' | 'lg';
export type SilicaTheme = 'light' | 'dark' | 'atelier' | 'nocturne';
export type ThemePreference = 'system' | SilicaTheme;
export interface SetupThemeOptions {
  /** Initial preference used when no valid saved preference exists (default: 'system'). */
  default?: ThemePreference;
  /** Optional localStorage key for persistence and cross-tab synchronization. Omit for storage-free operation. */
  storageKey?: string;
}
export interface ThemeState {
  preference: ThemePreference;
  theme: SilicaTheme;
}
export type ThemeListener = (state: ThemeState) => void;
export interface ThemeController {
  /** Applies and persists a theme preference, returning the resolved active palette. */
  set(preference: ThemePreference): SilicaTheme;
  /** Returns the current preference ('system', 'light', 'dark', 'atelier', or 'nocturne'). */
  getPreference(): ThemePreference;
  /** Returns the currently active resolved palette. */
  getTheme(): SilicaTheme;
  /** Subscribes to preference and resolved palette changes. Returns an unsubscribe function. */
  subscribe(listener: ThemeListener): () => void;
  /** Removes listeners and releases the active controller for the document. */
  destroy(): void;
}

export declare const HTMLElementBase: typeof HTMLElement;
export declare const isBrowser: boolean;
export declare const SPATIAL_GLASS_TOKENS: string;
export declare const controlSizes: string;
export declare const NOTIFY_GLASS_TOKENS: string;
export declare const irisLight: { primary: string; soft: string; ring: string };
export declare const irisDark: { primary: string; soft: string; ring: string };
export declare const DEFAULT_ERROR_MESSAGES: Record<string, string>;
export declare const DIAL_CODES: ReadonlyArray<{ code: string; dial: string; label: string; example?: string }>;

export declare function prefersReducedMotion(hostEl?: HTMLElement | null): boolean;
export declare function upgradeProperty(el: object, prop: string): void;
export declare const SILICA_THEMES: readonly ['light', 'dark', 'atelier', 'nocturne'];
export declare const SILICA_THEME_PREFERENCES: readonly ['system', 'light', 'dark', 'atelier', 'nocturne'];
export declare function setupTheme(options?: SetupThemeOptions): ThemeController;
export declare function getThemeController(doc?: Document | null): ThemeController | null;
export declare function getThemeInitScript(options?: SetupThemeOptions): string;
export declare function setTheme(theme: ThemePreference): SilicaTheme;
export declare function getTheme(): SilicaTheme;
export declare function toggleTheme(): SilicaTheme;
export declare function createSheet(cssText: string): { cssText: string; documents: WeakMap<Document, CSSStyleSheet> };
export declare function applyStyles(root: ShadowRoot, descriptor: { cssText: string; documents: WeakMap<Document, CSSStyleSheet> }, cssText?: string): void;

export declare function registerIcons(iconsMap: Record<string, string | { viewBox?: string; body: string }>): void;
export declare function setIconResolver(resolverFn: ((name: string) => string | { viewBox?: string; body: string } | null | undefined) | null): void;
export declare function getIconDefinition(name: string): { viewBox: string; body: string } | null;
export declare function listRegisteredIcons(): string[];
export declare function renderIconSvg(name: string, options?: { className?: string; part?: string; size?: string; strokeWidth?: number; ariaHidden?: boolean; style?: string }): string;

export declare class SpatialGlassEngine {
  constructor(options?: { id?: string; layer?: 'surface' | 'overlay'; zIndex?: string; canvas?: HTMLCanvasElement | null; ownsCanvas?: boolean });
  register(element: Element, config?: Record<string, unknown>): Record<string, unknown> | null;
  unregister(entry: Record<string, unknown> | null, extraKillTargets?: unknown[]): void;
  animate(entry: Record<string, unknown> | null, target: unknown, vars: Record<string, unknown>): unknown;
  fromTo(entry: Record<string, unknown> | null, target: unknown, fromVars: Record<string, unknown>, toVars: Record<string, unknown>): unknown;
  invalidateAccent(entry: Record<string, unknown> | null): void;
  schedule(): void;
  scheduleSync(): void;
  destroy(): void;
}
export declare function getSpatialGlassEngine(layer?: 'surface' | 'overlay'): SpatialGlassEngine | null;

// ============================================================================
// Event Detail Interfaces
// ============================================================================

export interface SilAccordionChangeDetail { accordionId: string; value: string; open: boolean; openValues: string[] }
export interface SilCardSelectDetail { cardId: string; selected: boolean }
export interface SilCardClickDetail { cardId: string; variant: string }
export interface SilCarouselChangeDetail { index: number; previousIndex: number; total: number }
export interface SilCheckboxChangeDetail { checked: boolean; indeterminate: boolean; value: string; name: string }
export interface SilSelectChangeDetail { value: string; label: string }
export interface SilInputEventDetail { name: string; value: string; dialCode?: string; fullNumber?: string }
export interface SilDialogOpenDetail { id: string; placement: string }
export interface SilDialogCloseDetail { id: string; reason: string }
export interface SilDialogViewDetail { id: string; view: string }
export interface SilDialogBlockedDetail { id: string; trigger: string }
export interface SilRadioChangeDetail { value: string; previousValue?: string; checked?: boolean; selectedOption?: SilRadio }
export interface SilSnackbarEventDetail { message: string; variant: string; role?: string; reason?: string }
export interface SilStepChangeDetail { index: number; previousIndex: number; stepId: string; direction: number; step?: SilStep }
export interface SilStepBlockedDetail { index: number; stepId: string; reason: string }
export interface SilCompleteDetail { totalSteps: number }
export interface SilStepUpdateDetail { stepId: string; attribute: string; value: unknown }
export interface SilTabsChangeDetail { value: string; label: string; index: number }
export interface SilToastEventDetail { id: string; variant: string; title: string; role?: string; ariaLive?: string; reason?: string }
export interface SilSwitchChangeDetail { checked: boolean; name: string; value: string; trigger: string }
export interface SilAlertDismissDetail { variant: string }
export interface SilCommandSelectDetail { value: string; label: string; shortcut: string }
export interface SilCommandQueryDetail { query: string }
export interface SilDrawerOpenDetail { id: string; placement: string }
export interface SilDrawerCloseDetail { id: string; reason: string; placement: string }
export interface SilFileChangeDetail { files: File[]; rejected: number }
export interface SilNumberChangeDetail { value: number }
export interface SilSliderChangeDetail { value: number; formatted: string }
export interface SilTableSortDetail { key: string; direction: 'ascending' | 'descending' }
export interface SilTableSelectDetail { selectedIds: string[]; selectedRows: Record<string, unknown>[] }
export interface SilTablePageDetail { page: number }
export interface SilTableFilterDetail { query: string; filter: string }
export interface SilTableRowClickDetail { row: Record<string, unknown>; id: string; index: number }
export interface SilTableColumn {
  key: string;
  label?: string;
  field?: string;
  header?: string;
  width?: string | number;
  minWidth?: string | number;
  maxWidth?: string | number;
  align?: 'left' | 'center' | 'right';
  type?: string;
  numeric?: boolean;
  sortable?: boolean;
  nowrap?: boolean;
  rowHeader?: boolean;
  formatter?: (value: unknown, row: Record<string, unknown>, column: SilTableColumn) => unknown;
  sortValue?: (value: unknown, row: Record<string, unknown>) => unknown;
}
export interface SilTagChangeDetail { tags: string[]; value: string; tag?: string }
export interface SilTagAddRemoveDetail { tag: string; tags: string[] }
export interface SilTextareaChangeDetail { value: string; length: number }
export interface SilChatMessage {
  id?: string;
  sender?: 'agent' | 'user' | 'system';
  author?: string;
  avatar?: string;
  text?: string;
  timestamp?: string;
  date?: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | '';
  attachments?: Array<string | { name?: string; url?: string; size?: number; file?: File }>;
}
export interface SilChatSendDetail { message: SilChatMessage; messages: SilChatMessage[]; value: string; attachments: unknown[] }
export interface SilChatQuickReplyDetail { label: string; value: string }
export interface SilChatIntakeDetail { name: string; email: string; message: string }
export interface SilChatRateDetail { rating: number }
export interface SilChatEndDetail { messages: SilChatMessage[] }
export interface SilReasoningToggleDetail { open: boolean }
export interface SilToolToggleDetail { open: boolean }
export interface SilToolActionDetail { name: string; input: unknown }
export interface SilMessageActionDetail { action: 'copy' | 'regenerate' | 'like' | 'dislike' | 'edit'; from: string; content: string; liked?: string; attachments?: unknown[] }
export interface SilPromptOptions {
  reasoningEffort: 'off' | 'low' | 'medium' | 'high';
  webSearch: boolean;
  deepResearch: boolean;
  mode: string;
  temperature: number;
  maxTokens?: number;
  topP: number;
  outputFormat: 'text' | 'markdown' | 'json';
  systemPrompt: string;
}
export interface SilPromptCommand { name: string; label?: string; description?: string; template?: string }
export interface SilPromptModelOption { value?: string; label?: string; badge?: string; description?: string }
export interface SilPromptSubmitDetail { value: string; rawValue?: string; fullText?: string; model: string; attachments: Array<{ name: string; size?: number; file?: File }>; options?: SilPromptOptions }
export interface SilPromptModelChangeDetail { model: string }
export interface SilPromptInputDetail { value: string }
export interface SilPromptAttachmentsChangeDetail { attachments: unknown[] }
export interface SilPromptOptionsChangeDetail { key: string; value: unknown; options: SilPromptOptions }
export interface SilPromptCommandDetail { command: SilPromptCommand; name: string; template: string }
export interface SilPromptEnhanceDetail { value: string; model: string; options: SilPromptOptions }
export interface SilPromptVoiceDetail { active: boolean }
export interface SilSuggestionSelectDetail { label: string; prompt: string }
export interface SilButtonClickDetail { variant: string; size: string }
export interface SilActivitySelectDetail { day: number; count: number; month: string }
export interface SilBreadcrumbChangeDetail { value: string; label: string; index: number }
export interface SilPageChangeDetail { page: number; previousPage: number; totalPages: number }
export interface SilThemeChangeDetail { theme: SilicaTheme; previousTheme: SilicaTheme; tone: 'light' | 'dark'; preference?: ThemePreference; previousPreference?: ThemePreference }
export interface SilThemePreferenceChangeDetail { preference: ThemePreference; previousPreference: ThemePreference; theme: SilicaTheme; previousTheme: SilicaTheme; tone: 'light' | 'dark' }
export interface SilMenuItem { id?: string; value?: string; label?: string; icon?: string; shortcut?: string; badge?: string; disabled?: boolean; danger?: boolean; checked?: boolean; expanded?: boolean; type?: 'item' | 'separator' | 'label' | 'checkbox'; children?: SilMenuItem[] }
export interface SilMenuSelectDetail { value: string; label: string; path: string[]; checked?: boolean; item: SilMenuItem }
export interface SilMenuToggleDetail { value: string; expanded: boolean; path: string[] }
export interface SilMenuOpenChangeDetail { open: boolean }
export interface SilCopyDetail { value: string; ok: boolean }
export interface SilCollapsibleChangeDetail { open: boolean }
export interface SilPopoverOpenChangeDetail { open: boolean }
export interface SilTimelineItem { title: string; description?: string; time?: string; status?: 'default' | 'accent' | 'success' | 'warning' | 'danger'; icon?: string; meta?: string }
export interface SilComboboxChangeDetail { value: string; label: string }
export interface SilChartPeriodDetail { period: string }
export interface SilHeaderNavigateDetail { item: string }
export interface SilInputGroupInputDetail { value: string }
export interface SilInputGroupActionDetail { value: string; valid: boolean }
export interface SilNavigationOpenChangeDetail { openValue: string }
export interface SilNavigationSelectDetail { value: string; label: string; title: string; href: string }
export interface SilOtpInputDetail { value: string; complete: boolean }
export interface SilOtpCompleteDetail { value: string }
export interface SilResizableChangeDetail { value: number }
export interface SilAccordionItemRequestDetail { item: SilAccordionItem; value: string; nextOpen: boolean }
export interface SilAccordionItemHoverDetail { item: SilAccordionItem }
export interface SilRadioFocusDetail { radio: SilRadio }

export interface SilicaElementEventMap {
  'sil-accordion-change': CustomEvent<SilAccordionChangeDetail>;
  'sil-accordion-item-request': CustomEvent<SilAccordionItemRequestDetail>;
  'sil-accordion-item-hover': CustomEvent<SilAccordionItemHoverDetail>;
  'sil-activity-select': CustomEvent<SilActivitySelectDetail>;
  'sil-alert-dismiss': CustomEvent<SilAlertDismissDetail>;
  'sil-breadcrumb-change': CustomEvent<SilBreadcrumbChangeDetail>;
  'sil-card-click': CustomEvent<SilCardClickDetail>;
  'sil-card-select': CustomEvent<SilCardSelectDetail>;
  'sil-carousel-change': CustomEvent<SilCarouselChangeDetail>;
  'sil-chart-period': CustomEvent<SilChartPeriodDetail>;
  'sil-checkbox-change': CustomEvent<SilCheckboxChangeDetail>;
  'sil-click': CustomEvent<SilButtonClickDetail>;
  'sil-combobox-change': CustomEvent<SilComboboxChangeDetail>;
  'sil-command-query': CustomEvent<SilCommandQueryDetail>;
  'sil-command-select': CustomEvent<SilCommandSelectDetail>;
  'sil-complete': CustomEvent<SilCompleteDetail>;
  'sil-conversation-reset': CustomEvent<Record<string, never>>;
  'sil-dialog-blocked': CustomEvent<SilDialogBlockedDetail>;
  'sil-dialog-close': CustomEvent<SilDialogCloseDetail>;
  'sil-dialog-open': CustomEvent<SilDialogOpenDetail>;
  'sil-dialog-view': CustomEvent<SilDialogViewDetail>;
  'sil-drawer-close': CustomEvent<SilDrawerCloseDetail>;
  'sil-drawer-open': CustomEvent<SilDrawerOpenDetail>;
  'sil-file-change': CustomEvent<SilFileChangeDetail>;
  'sil-footer-top': CustomEvent<undefined>;
  'sil-header-navigate': CustomEvent<SilHeaderNavigateDetail>;
  'sil-input': CustomEvent<SilInputEventDetail>;
  'sil-input-change': CustomEvent<SilInputEventDetail>;
  'sil-input-group-action': CustomEvent<SilInputGroupActionDetail>;
  'sil-input-group-input': CustomEvent<SilInputGroupInputDetail>;
  'sil-chat-close': CustomEvent<Record<string, never>>;
  'sil-chat-end': CustomEvent<SilChatEndDetail>;
  'sil-chat-intake': CustomEvent<SilChatIntakeDetail>;
  'sil-chat-open': CustomEvent<Record<string, never>>;
  'sil-chat-quick-reply': CustomEvent<SilChatQuickReplyDetail>;
  'sil-chat-rate': CustomEvent<SilChatRateDetail>;
  'sil-chat-send': CustomEvent<SilChatSendDetail>;
  'sil-message-action': CustomEvent<SilMessageActionDetail>;
  'sil-navigation-open-change': CustomEvent<SilNavigationOpenChangeDetail>;
  'sil-navigation-select': CustomEvent<SilNavigationSelectDetail>;
  'sil-number-change': CustomEvent<SilNumberChangeDetail>;
  'sil-otp-complete': CustomEvent<SilOtpCompleteDetail>;
  'sil-otp-input': CustomEvent<SilOtpInputDetail>;
  'sil-page-change': CustomEvent<SilPageChangeDetail>;
  'sil-theme-change': CustomEvent<SilThemeChangeDetail>;
  'sil-theme-preference-change': CustomEvent<SilThemePreferenceChangeDetail>;
  'sil-menu-select': CustomEvent<SilMenuSelectDetail>;
  'sil-menu-toggle': CustomEvent<SilMenuToggleDetail>;
  'sil-menu-open-change': CustomEvent<SilMenuOpenChangeDetail>;
  'sil-copy': CustomEvent<SilCopyDetail>;
  'sil-collapsible-change': CustomEvent<SilCollapsibleChangeDetail>;
  'sil-popover-open-change': CustomEvent<SilPopoverOpenChangeDetail>;
  'sil-prompt-attachments-change': CustomEvent<SilPromptAttachmentsChangeDetail>;
  'sil-prompt-command': CustomEvent<SilPromptCommandDetail>;
  'sil-prompt-enhance': CustomEvent<SilPromptEnhanceDetail>;
  'sil-prompt-input': CustomEvent<SilPromptInputDetail>;
  'sil-prompt-model-change': CustomEvent<SilPromptModelChangeDetail>;
  'sil-prompt-options-change': CustomEvent<SilPromptOptionsChangeDetail>;
  'sil-prompt-stop': CustomEvent<Record<string, never>>;
  'sil-prompt-submit': CustomEvent<SilPromptSubmitDetail>;
  'sil-prompt-voice': CustomEvent<SilPromptVoiceDetail>;
  'sil-radio-change': CustomEvent<SilRadioChangeDetail>;
  'sil-radio-focus': CustomEvent<SilRadioFocusDetail>;
  'sil-reasoning-toggle': CustomEvent<SilReasoningToggleDetail>;
  'sil-resizable-change': CustomEvent<SilResizableChangeDetail>;
  'sil-select-change': CustomEvent<SilSelectChangeDetail>;
  'sil-slider-change': CustomEvent<SilSliderChangeDetail>;
  'sil-slider-input': CustomEvent<SilSliderChangeDetail>;
  'sil-snackbar-dismiss': CustomEvent<SilSnackbarEventDetail>;
  'sil-snackbar-open': CustomEvent<SilSnackbarEventDetail>;
  'sil-snackbar-replace': CustomEvent<SilSnackbarEventDetail>;
  'sil-step-blocked': CustomEvent<SilStepBlockedDetail>;
  'sil-step-change': CustomEvent<SilStepChangeDetail>;
  'sil-step-update': CustomEvent<SilStepUpdateDetail>;
  'sil-suggestion-select': CustomEvent<SilSuggestionSelectDetail>;
  'sil-switch-change': CustomEvent<SilSwitchChangeDetail>;
  'sil-table-empty-action': CustomEvent<undefined>;
  'sil-table-filter': CustomEvent<SilTableFilterDetail>;
  'sil-table-page': CustomEvent<SilTablePageDetail>;
  'sil-table-row-click': CustomEvent<SilTableRowClickDetail>;
  'sil-table-select': CustomEvent<SilTableSelectDetail>;
  'sil-table-sort': CustomEvent<SilTableSortDetail>;
  'sil-tabs-change': CustomEvent<SilTabsChangeDetail>;
  'sil-tag-add': CustomEvent<SilTagAddRemoveDetail>;
  'sil-tag-change': CustomEvent<SilTagChangeDetail>;
  'sil-tag-remove': CustomEvent<SilTagAddRemoveDetail>;
  'sil-textarea-change': CustomEvent<SilTextareaChangeDetail>;
  'sil-textarea-input': CustomEvent<SilTextareaChangeDetail>;
  'sil-toast-dismiss': CustomEvent<SilToastEventDetail>;
  'sil-toast-morph': CustomEvent<SilToastEventDetail>;
  'sil-toast-open': CustomEvent<SilToastEventDetail>;
  'sil-tool-approve': CustomEvent<SilToolActionDetail>;
  'sil-tool-deny': CustomEvent<SilToolActionDetail>;
  'sil-tool-toggle': CustomEvent<SilToolToggleDetail>;
  'sil-tooltip-close': CustomEvent<undefined>;
  'sil-tooltip-open': CustomEvent<undefined>;
}

// ============================================================================
// Custom Element Classes
// ============================================================================

export declare class SilAccordionItem extends HTMLElement {
  dataVariant: string;
  open: boolean;
  disabled: boolean;
  value: string;
  heading: string;
  meta: string;
  focusTrigger(): void;
}

export declare class SilAccordion extends HTMLElement {
  variant: 'separated' | 'flush';
  size: SilicaSize;
  multiple: boolean;
  readonly items: SilAccordionItem[];
}

export declare class SilButton extends HTMLElement {
  static formAssociated: true;
  size?: SilicaSize;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  icon?: boolean;
  type?: 'button' | 'submit' | 'reset';
  name: string;
  value: string;
  formNoValidate: boolean;
  readonly form: HTMLFormElement | null;
  click(): void;
}

export declare class SilCard extends HTMLElement {
  variant: 'glass' | 'elevated' | 'recessed' | 'accent';
  size: SilicaSize;
  tone: '' | 'primary' | 'success' | 'warning' | 'danger';
  orientation: 'vertical' | 'horizontal';
  padding: 'none' | 'sm' | 'md' | 'lg';
  interactive: boolean;
  selectable: boolean;
  selected: boolean;
  disabled: boolean;
  loading: boolean;
  cardId: string;
  pulseSweep(): void;
}

export declare class SilCarouselSlide extends HTMLElement {}

export declare class SilCarousel extends HTMLElement {
  index: number;
  size: SilicaSize;
  loop: boolean;
  autoplay: boolean;
  interval: number;
  label: string;
  goTo(index: number): void;
  next(): void;
  prev(): void;
}

export declare class SilCheckbox extends HTMLElement {
  class: string;
  static formAssociated: true;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  required: boolean;
  name: string;
  value: string;
  size: SilicaSize;
  variant: 'default' | 'card';
  label: string;
  badge: string;
  description: string;
  error: string;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
}

export declare class SilSelect extends HTMLElement {
  static formAssociated: true;
  value: string;
  name: string;
  required: boolean;
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
  open(): void;
  close(): void;
  toggle(): void;
  addEventListener(type: 'change', listener: (this: SilSelect, ev: CustomEvent<SilSelectChangeDetail>) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilSelect, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: 'change', listener: (this: SilSelect, ev: CustomEvent<SilSelectChangeDetail>) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilSelect, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

export declare class SilInput extends HTMLElement {
  requiredIndicator: string;
  errorRequired: string;
  errorEmail: string;
  errorDomain: string;
  errorBlockedDomain: string;
  errorPassword: string;
  errorUrl: string;
  errorTel: string;
  errorNumber: string;
  errorMin: string;
  errorMax: string;
  errorMinlength: string;
  errorMaxlength: string;
  errorPattern: string;
  errorRestrict: string;
  static formAssociated: true;
  dialCode: string;
  value: string;
  type?: 'text' | 'email' | 'password' | 'search' | 'number' | 'tel' | 'url' | 'date' | 'time' | 'textarea';
  name?: string;
  label?: string;
  placeholder?: string;
  helper?: string;
  size?: SilicaSize;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  clearable?: boolean;
  rows?: number;
  minlength?: number;
  maxlength?: number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  pattern?: string;
  restrict?: string;
  allowedDomains?: string;
  blockedDomains?: string;
  requireUpper?: boolean;
  requireLower?: boolean;
  requireSymbol?: boolean;
  requireNumber?: boolean;
  showStrength?: boolean;
  showCount?: boolean;
  error?: string;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setErrorMessages(messages: Record<string, string>): void;
  setError(message: string): void;
  clearError(): void;
  reset(): void;
  closePopover(): void;
  validate(force?: boolean): boolean;
  addEventListener(type: 'input' | 'change', listener: (this: SilInput, ev: CustomEvent<SilInputEventDetail>) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilInput, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: 'input' | 'change', listener: (this: SilInput, ev: CustomEvent<SilInputEventDetail>) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilInput, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

export declare class SilDialogView extends HTMLElement {
  name?: string;
}

export declare class SilDialog extends HTMLElement {
  open: boolean;
  size: SilicaSize;
  placement: 'center' | 'sheet';
  tone: '' | 'success' | 'warning' | 'danger';
  view: string;
  label: string;
  persistent: boolean;
  setView(name: string): void;
  show(sourceEl?: HTMLElement | null): void;
  close(reason?: string): void;
}

export declare class SilRadio extends HTMLElement {
  class: string;
  value: string;
  name: string;
  label: string;
  description: string;
  badge: string;
  checked: boolean;
  disabled: boolean;
  collapsible: boolean;
  size: SilicaSize;
  variant: 'default' | 'card';
  readonly childCheckboxes: SilCheckbox[];
  readonly childValues: string[];
  isEffectivelyDisabled(): boolean;
  setRovingTabIndex(active: boolean): void;
  focusOption(): void;
}

export declare class SilRadioGroup extends HTMLElement {
  requiredIndicator: string;
  readonly childCheckboxes: SilCheckbox[];
  readonly childValues: string[];
  collapsible: boolean;
  class: string;
  static formAssociated: true;
  name: string;
  value: string;
  label: string;
  hint: string;
  error: string;
  required: boolean;
  disabled: boolean;
  orientation: 'vertical' | 'horizontal';
  size: SilicaSize;
  variant: 'default' | 'cards';
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
}

export declare class SilSnackbar extends HTMLElement {
  inline: boolean;
  position: 'bottom-center' | 'bottom-left';
  variant: 'info' | 'success' | 'warning' | 'error';
  size: SilicaSize;
  message: string;
  duration: number;
  open: boolean;
  show(options?: { message?: string; variant?: string; duration?: number; size?: SilicaSize } | string): void;
  dismiss(reason?: string): void;
}

export declare const Snackbar: {
  show(options: { message: string; variant?: 'info' | 'success' | 'warning' | 'error'; duration?: number; size?: SilicaSize; position?: 'bottom-center' | 'bottom-left' } | string): SilSnackbar | null;
  dismiss(): void;
  configure(options: Record<string, unknown>): void;
};

export declare class SilStep extends HTMLElement {
  status: string;
  label: string;
  description: string;
  stepId: string;
  disabled: boolean;
  error: boolean;
  completed: boolean;
}

export declare class SilStepPanel extends HTMLElement {
  stepId: string;
}

export declare class SilStepper extends HTMLElement {
  label: string;
  disabled: boolean;
  active: number;
  orientation: 'horizontal' | 'vertical';
  layout: 'split' | 'inline';
  size: SilicaSize;
  linear: boolean;
  goTo(index: number): boolean;
  next(): boolean;
  prev(): boolean;
  setStepState(index: number, state: { completed?: boolean; error?: boolean; disabled?: boolean; status?: string }): void;
  reset(): void;
}

export declare class SilTabPanel extends HTMLElement {
  value?: string;
  label?: string;
  disabled?: boolean;
}

export declare class SilTabs extends HTMLElement {
  value: string;
  size?: SilicaSize;
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  addEventListener(type: 'change', listener: (this: SilTabs, ev: CustomEvent<SilTabsChangeDetail>) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilTabs, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: 'change', listener: (this: SilTabs, ev: CustomEvent<SilTabsChangeDetail>) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilTabs, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

export declare class SilToast extends HTMLElement {
  variant: 'info' | 'success' | 'warning' | 'error' | 'pending';
  size: SilicaSize;
  title: string;
  description: string;
  duration: number;
  dismissible: boolean;
  inline: boolean;
  configure(options: Record<string, unknown>): void;
  morph(options: Record<string, unknown>): void;
  dismiss(reason?: string): void;
}

export declare class SilToastStack extends HTMLElement {
  position: 'top-right' | 'bottom-right' | 'top-center' | 'bottom-left';
  mode: 'deck' | 'expanded';
  show(options: Record<string, unknown>): SilToast;
  dismissAll(): void;
  relayout(): void;
}

export declare const Toast: {
  configure(options?: { position?: SilToastStack['position']; mode?: SilToastStack['mode'] }): void;
  show(options: { title: string; description?: string; variant?: SilToast['variant']; duration?: number; size?: SilicaSize; dismissible?: boolean } | string): SilToast | null;
  info(title: string, description?: string): SilToast | null;
  success(title: string, description?: string): SilToast | null;
  warning(title: string, description?: string): SilToast | null;
  error(title: string, description?: string): SilToast | null;
  promise<T>(promiseOrFn: Promise<T> | (() => Promise<T>), messages?: { pending?: string | Record<string, unknown>; resolved?: string | Record<string, unknown> | ((val: T) => string | Record<string, unknown>); error?: string | Record<string, unknown> | ((err: unknown) => string | Record<string, unknown>) }): SilToast | null;
  dismissAll(): void;
};

export declare class SilSwitch extends HTMLElement {
  static formAssociated: true;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  size: SilicaSize;
  shape: 'capsule' | 'rail';
  labelPosition: 'right' | 'left';
  name: string;
  value: string;
  error: string;
  description: string;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
  toggle(trigger?: string): void;
  addEventListener(type: 'change', listener: (this: SilSwitch, ev: CustomEvent<SilSwitchChangeDetail>) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilSwitch, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: 'change', listener: (this: SilSwitch, ev: CustomEvent<SilSwitchChangeDetail>) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SilSwitch, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

export declare class SilAlert extends HTMLElement {
  variant: 'info' | 'success' | 'warning' | 'danger';
  title: string;
  description: string;
  dismissible: boolean;
  dismiss(): void;
}

export declare class SilBadge extends HTMLElement {
  variant: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  size: SilicaSize;
  dot: boolean;
}

export declare class SilCommandItem extends HTMLElement {
  value: string;
  shortcut: string;
  disabled: boolean;
}

export declare class SilCommand extends HTMLElement {
  solidEdges: string;
  contour: string;
  label: string;
  placeholder: string;
  emptyText: string;
  items: Array<{ value: string; label: string; shortcut?: string; disabled?: boolean }>;
}

export declare class SilDrawer extends HTMLElement {
  solidEdges: string;
  contour: string;
  open: boolean;
  placement: 'right' | 'left' | 'bottom';
  heading: string;
  description: string;
  persistent: boolean;
  show(sourceEl?: HTMLElement | null): void;
  close(reason?: string): void;
  hide(reason?: string): void;
}

export declare class SilEmpty extends HTMLElement {
  heading: string;
  description: string;
}

export declare class SilFilePicker extends HTMLElement {
  static formAssociated: true;
  readonly files: File[];
  name: string;
  accept: string;
  multiple: boolean;
  maxFiles: number;
  maxSize: number;
  heading: string;
  helper: string;
  buttonLabel: string;
  disabled: boolean;
  removeAt(index: number): void;
  clear(): void;
}

export declare class SilLoader extends HTMLElement {
  size: SilicaSize;
  variant: 'inline' | 'panel' | 'card';
  label: string;
  description: string;
}

export declare class SilNumberField extends HTMLElement {
  static formAssociated: true;
  name: string;
  value: number;
  min?: number;
  max?: number;
  step: number;
  size: SilicaSize;
  label: string;
  helper: string;
  disabled: boolean;
  readonly: boolean;
}

export declare class SilProgress extends HTMLElement {
  value: number;
  max: number;
  label: string;
  size: SilicaSize;
  showValue: boolean;
  indeterminate: boolean;
  variant: 'bar' | 'contour';
}

export declare class SilSkeleton extends HTMLElement {
  variant: 'profile' | 'table' | 'line' | 'block';
  rows: number;
  revealed: boolean;
}

export declare class SilSlider extends HTMLElement {
  static formAssociated: true;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  label: string;
  helper: string;
  ticks: boolean | string;
  showOutput: boolean;
  disabled: boolean;
}

export declare class SilTable extends HTMLElement {
  columns: Array<string | SilTableColumn>;
  rows: Array<Record<string, unknown>>;
  data: Array<Record<string, unknown>>;
  groups: Array<{ label?: string; rows: Array<Record<string, unknown>> }> | null;
  footer: Array<Record<string, unknown>> | null;
  caption: string;
  searchable: boolean;
  sortable: boolean;
  selectable: boolean;
  paginated: boolean;
  compact: boolean;
  striped: boolean;
  fullWidth: boolean;
  stickyHeader: boolean;
  maxHeight: string;
  loading: boolean;
  pageSize: number;
  page: number;
  search: string;
  filter: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  rowKey: string;
  filterColumn: string;
  filterLabel: string;
  emptyText: string;
  selectedIds: string[];
  readonly selectedRows: Array<Record<string, unknown>>;
  sort(key: string, direction?: 'asc' | 'desc' | 'ascending' | 'descending'): void;
  clearFilters(): void;
  clearSelection(): void;
  selectAll(): void;
  refresh(): void;
}

export declare class SilTagInput extends HTMLElement {
  get maxlength(): string;
  set maxlength(value: string | number);
  allowDuplicates: boolean;
  static formAssociated: true;
  tags: string[];
  value: string;
  name: string;
  label: string;
  placeholder: string;
  helper: string;
  max?: number;
  disabled: boolean;
  addTag(rawValue: string): boolean;
  removeTagAt(index: number): boolean;
}

export declare class SilTextarea extends HTMLElement {
  get rows(): string;
  set rows(value: string | number);
  get maxlength(): string;
  set maxlength(value: string | number);
  requiredIndicator: string;
  static formAssociated: true;
  value: string;
  name: string;
  label: string;
  placeholder: string;
  helper: string;
  error: string;
  disabled: boolean;
  readonly: boolean;
  required: boolean;
  showCount: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
}

export declare class SilTooltip extends HTMLElement {
  solidEdges: string;
  contour: string;
  text: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
  open: boolean;
  disabled: boolean;
  show(): void;
  hide(): void;
}

export declare class SilActivityGrid extends HTMLElement {
  title: string;
  subtitle: string;
  month: string;
  values: number[];
}

export declare class SilAvatar extends HTMLElement {
  name: string;
  initials: string;
  src: string;
  tone: string;
}

export declare class SilAvatarGroup extends HTMLElement {
  heading: string;
  caption: string;
  overflow: string;
  expanded: boolean;
}

export declare class SilBarChart extends HTMLElement {
  title: string;
  subtitle: string;
  target: number;
  targetLabel: string;
  note: string;
  items: Array<{ label: string; value: number }>;
}

export declare class SilBreadcrumbItem extends HTMLElement {
  value: string;
  href: string;
  icon: string;
  current: boolean;
}

export declare class SilBreadcrumb extends HTMLElement {
  items: Array<string | { value?: string; label: string; href?: string; icon?: string; current?: boolean }> | null;
  icon: string;
}

export declare class SilPagination extends HTMLElement {
  page: number;
  totalPages: number;
  siblingCount: number;
  size: 'sm' | 'md';
  prevLabel: string;
  nextLabel: string;
  disabled: boolean;
  hideLabels: boolean;
}

export declare class SilThemeSwitch extends HTMLElement {
  readonly preference: ThemePreference;
  value: ThemePreference;
  mode: 'polarity' | 'all' | 'pair' | 'system';
  pair: 'cool' | 'warm';
  themes: string[] | string;
  includeSystem: boolean;
  size: 'sm' | 'md';
  iconOnly: boolean;
  noSync: boolean;
  noApply: boolean;
  disabled: boolean;
}

export declare class SilMenu extends HTMLElement {
  mode: 'menu' | 'tree';
  label: string;
  heading: string;
  value: string;
  open: boolean;
  align: 'start' | 'end';
  items: SilMenuItem[];
  disabled: boolean;
  show(): void;
  close(): void;
  toggle(): void;
}

export declare class SilDivider extends HTMLElement {
  orientation: 'horizontal' | 'vertical';
  label: string;
  dashed: boolean;
}

export declare class SilCopyButton extends HTMLElement {
  value: string;
  label: string;
  copiedLabel: string;
  size: 'sm' | 'md';
  iconOnly: boolean;
  timeout: number;
  disabled: boolean;
  copy(): Promise<boolean>;
}

export declare class SilCollapsible extends HTMLElement {
  heading: string;
  open: boolean;
  disabled: boolean;
  toggle(force?: boolean): void;
}

export declare class SilPopover extends HTMLElement {
  open: boolean;
  placement: 'bottom' | 'top';
  align: 'start' | 'center' | 'end';
  label: string;
  show(): void;
  close(): void;
  toggle(): void;
}

export declare class SilKbd extends HTMLElement {
  keys: string;
  size: 'sm' | 'md';
}

export declare class SilTimeline extends HTMLElement {
  items: SilTimelineItem[];
  compact: boolean;
}

export declare class SilCodeBlock extends HTMLElement {
  filename: string;
  language: string;
  code: string;
  lineNumbers: boolean;
  wrap: boolean;
  hideCopy: boolean;
  maxHeight: string;
}

export declare class SilCombobox extends HTMLElement {
  label: string;
  placeholder: string;
  helper: string;
  emptyText: string;
  static formAssociated: true;
  name: string;
  value: string;
  options: Array<string | { value: string; label: string }>;
  disabled: boolean;
}

export declare class SilFooter extends HTMLElement {
  headline: string;
  wordmark: string;
  tagline: string;
  copyright: string;
  note: string;
  topLabel: string;
}

export declare class SilConversation extends HTMLElement {
  sessionTitle: string;
  sessionSubtitle: string;
  showHeader: boolean;
  showReset: boolean;
  resetLabel: string;
  busy: boolean;
  messages: Array<{ id?: string; role?: 'user' | 'assistant' | 'system'; from?: 'user' | 'assistant' | 'system'; streaming?: boolean; parts?: unknown[]; content?: string; text?: string }> | null;
  emptyTitle: string;
  emptyDescription: string;
  suggestions: Array<string | { label?: string; prompt?: string }>;
  autoScroll: boolean;
  scrollButtonLabel: string;
  scrollToBottom(behavior?: ScrollBehavior): void;
}

export declare class SilMessage extends HTMLElement {
  from: 'user' | 'assistant' | 'system';
  author: string;
  timestamp: string;
  model: string;
  content: string;
  markdown: string;
  attachments: Array<string | { kind?: 'file' | 'paste'; name?: string; content?: string; lines?: number }>;
  sources: Array<{ title?: string; label?: string; url?: string }>;
  streaming: boolean;
  showActions: boolean;
  showAvatar: boolean;
  editable: boolean;
  liked: 'up' | 'down' | '';
  getTextContent(): string;
}

export declare class SilPromptInput extends HTMLElement {
  value: string;
  placeholder: string;
  status: 'idle' | 'submitted' | 'streaming' | 'error';
  model: string;
  models: Array<string | SilPromptModelOption>;
  attachments: Array<string | { kind?: 'file' | 'paste'; name?: string; content?: string; lines?: number; chars?: number; size?: number; file?: File }>;
  allowAttachments: boolean;
  pasteThreshold: number;
  disabled: boolean;
  maxlength: string;
  submitLabel: string;
  stopLabel: string;
  showReasoning: boolean;
  reasoningEffort: 'off' | 'low' | 'medium' | 'high';
  showWebSearch: boolean;
  webSearch: boolean;
  showDeepResearch: boolean;
  deepResearch: boolean;
  modes: Array<string | { value?: string; label?: string }>;
  mode: string;
  showVoice: boolean;
  recording: boolean;
  showEnhance: boolean;
  showSettings: boolean;
  showTokens: boolean;
  contextLimit: number;
  systemPrompt: string;
  temperature: number;
  maxTokens?: number;
  topP: number;
  outputFormat: 'text' | 'markdown' | 'json';
  commands: Array<string | SilPromptCommand>;
  readonly options: SilPromptOptions;
  addAttachment(entry: string | { kind?: 'file' | 'paste'; name?: string; content?: string; size?: number; file?: File }): void;
  clear(): void;
}

export declare class SilReasoning extends HTMLElement {
  open: boolean;
  streaming: boolean;
  duration: string;
  label: string;
  text: string;
  autoCollapse: boolean;
  steps: Array<string | { title: string; detail?: string }>;
}

export declare class SilToolCall extends HTMLElement {
  variant: string;
  name: string;
  title: string;
  status: 'pending' | 'running' | 'approval-required' | 'completed' | 'error' | 'denied';
  duration: string;
  input: unknown;
  output: unknown;
  error: string;
  reason: string;
  open: boolean;
  approveLabel: string;
  denyLabel: string;
}

export declare class SilNavigationLink extends HTMLElement {
  title: string;
  description: string;
  href: string;
  value: string;
  icon: string;
  badge: string;
  featured: boolean;
  active: boolean;
}

export declare class SilNavigationItem extends HTMLElement {
  label: string;
  value: string;
  href: string;
  icon: string;
  layout: 'featured' | 'grid' | 'list';
  active: boolean;
  links: Array<{ title?: string; description?: string; href?: string; value?: string; icon?: string; badge?: string; featured?: boolean; active?: boolean }>;
}

export declare class SilNavigationMenu extends HTMLElement {
  label: string;
  brand: string;
  brandHref: string;
  active: string;
  trigger: 'click' | 'hover';
  items: Array<{ label: string; value?: string; href?: string; icon?: string; layout?: 'featured' | 'grid' | 'list'; active?: boolean; links?: unknown[] }> | null;
  close(): void;
}

export declare class SilChat extends HTMLElement {
  mode: 'inline' | 'widget';
  open: boolean;
  placement: 'bottom-right' | 'bottom-left';
  title: string;
  subtitle: string;
  agentName: string;
  agentAvatar: string;
  presence: 'online' | 'away' | 'offline';
  unread: number;
  typing: boolean;
  typingLabel: string;
  placeholder: string;
  allowAttachments: boolean;
  allowEmoji: boolean;
  showRating: boolean;
  rating: number;
  ratingLabel: string;
  view: 'chat' | 'intake';
  intakeIntro: string;
  footer: string;
  disabled: boolean;
  quickReplies: Array<string | { label: string; value?: string }>;
  messages: SilChatMessage[];
  show(): void;
  hide(): void;
  toggle(): void;
  appendMessage(message: SilChatMessage): SilChatMessage;
  updateMessage(id: string, patch?: Partial<SilChatMessage>): SilChatMessage | null;
  clearMessages(): void;
  send(text: string, meta?: { author?: string; timestamp?: string; status?: SilChatMessage['status']; attachments?: unknown[] }): SilChatMessage | null;
  setTyping(active: boolean, label?: string): void;
  rate(score: number): void;
  scrollToBottom(): void;
}

export declare class SilHeader extends HTMLElement {
  context: string;
  meta: string;
  brand: string;
  active: string;
  items: Array<string | { label: string }>;
}

export declare class SilIcon extends HTMLElement {
  name: string;
  size: SilicaSize | string;
  strokeWidth: number;
  label: string;
  tile: boolean;
}

export declare class SilInputGroup extends HTMLElement {
  label: string;
  prefix: string;
  placeholder: string;
  actionLabel: string;
  pattern: string;
  helper: string;
  required: boolean;
  requiredIndicator: string;
  static formAssociated: true;
  value: string;
  name: string;
  disabled: boolean;
  checkValidity(): boolean;
}

export declare class SilLineChart extends HTMLElement {
  title: string;
  subtitle: string;
  unit: string;
  period: string;
  series: Record<string, { label: string; caption?: string; max?: number; labels: string[]; values: number[] }>;
}

export declare class SilOtp extends HTMLElement {
  required: boolean;
  label: string;
  helper: string;
  static formAssociated: true;
  length: number;
  value: string;
  name: string;
  disabled: boolean;
  clear(): void;
}

export declare class SilResizable extends HTMLElement {
  label: string;
  min: number;
  max: number;
  value: number;
}

export declare class SilRingChart extends HTMLElement {
  centerValue: string;
  centerUnit: string;
  centerCaption: string;
  title: string;
  subtitle: string;
  totalLabel: string;
  segments: Array<{ label: string; valueText: string; percent: number; color?: string; isRemainder?: boolean }>;
}

export declare const SILICA_ELEMENTS: {
  readonly 'sil-accordion': typeof SilAccordion;
  readonly 'sil-accordion-item': typeof SilAccordionItem;
  readonly 'sil-alert': typeof SilAlert;
  readonly 'sil-badge': typeof SilBadge;
  readonly 'sil-button': typeof SilButton;
  readonly 'sil-card': typeof SilCard;
  readonly 'sil-carousel': typeof SilCarousel;
  readonly 'sil-carousel-slide': typeof SilCarouselSlide;
  readonly 'sil-checkbox': typeof SilCheckbox;
  readonly 'sil-command': typeof SilCommand;
  readonly 'sil-command-item': typeof SilCommandItem;
  readonly 'sil-drawer': typeof SilDrawer;
  readonly 'sil-select': typeof SilSelect;
  readonly 'sil-empty': typeof SilEmpty;
  readonly 'sil-file-picker': typeof SilFilePicker;
  readonly 'sil-input': typeof SilInput;
  readonly 'sil-loader': typeof SilLoader;
  readonly 'sil-dialog': typeof SilDialog;
  readonly 'sil-dialog-view': typeof SilDialogView;
  readonly 'sil-number-field': typeof SilNumberField;
  readonly 'sil-progress': typeof SilProgress;
  readonly 'sil-radio': typeof SilRadio;
  readonly 'sil-radio-group': typeof SilRadioGroup;
  readonly 'sil-skeleton': typeof SilSkeleton;
  readonly 'sil-slider': typeof SilSlider;
  readonly 'sil-snackbar': typeof SilSnackbar;
  readonly 'sil-step': typeof SilStep;
  readonly 'sil-step-panel': typeof SilStepPanel;
  readonly 'sil-stepper': typeof SilStepper;
  readonly 'sil-tab-panel': typeof SilTabPanel;
  readonly 'sil-table': typeof SilTable;
  readonly 'sil-tabs': typeof SilTabs;
  readonly 'sil-tag-input': typeof SilTagInput;
  readonly 'sil-textarea': typeof SilTextarea;
  readonly 'sil-toast': typeof SilToast;
  readonly 'sil-toast-stack': typeof SilToastStack;
  readonly 'sil-switch': typeof SilSwitch;
  readonly 'sil-tooltip': typeof SilTooltip;
  readonly 'sil-activity-grid': typeof SilActivityGrid;
  readonly 'sil-avatar': typeof SilAvatar;
  readonly 'sil-avatar-group': typeof SilAvatarGroup;
  readonly 'sil-bar-chart': typeof SilBarChart;
  readonly 'sil-breadcrumb': typeof SilBreadcrumb;
  readonly 'sil-breadcrumb-item': typeof SilBreadcrumbItem;
  readonly 'sil-combobox': typeof SilCombobox;
  readonly 'sil-footer': typeof SilFooter;
  readonly 'sil-header': typeof SilHeader;
  readonly 'sil-chat': typeof SilChat;
  readonly 'sil-conversation': typeof SilConversation;
  readonly 'sil-message': typeof SilMessage;
  readonly 'sil-prompt-input': typeof SilPromptInput;
  readonly 'sil-reasoning': typeof SilReasoning;
  readonly 'sil-tool-call': typeof SilToolCall;
  readonly 'sil-navigation-menu': typeof SilNavigationMenu;
  readonly 'sil-navigation-item': typeof SilNavigationItem;
  readonly 'sil-navigation-link': typeof SilNavigationLink;
  readonly 'sil-icon': typeof SilIcon;
  readonly 'sil-input-group': typeof SilInputGroup;
  readonly 'sil-line-chart': typeof SilLineChart;
  readonly 'sil-otp': typeof SilOtp;
  readonly 'sil-pagination': typeof SilPagination;
  readonly 'sil-theme-switch': typeof SilThemeSwitch;
  readonly 'sil-menu': typeof SilMenu;
  readonly 'sil-divider': typeof SilDivider;
  readonly 'sil-copy-button': typeof SilCopyButton;
  readonly 'sil-collapsible': typeof SilCollapsible;
  readonly 'sil-popover': typeof SilPopover;
  readonly 'sil-kbd': typeof SilKbd;
  readonly 'sil-timeline': typeof SilTimeline;
  readonly 'sil-code-block': typeof SilCodeBlock;
  readonly 'sil-resizable': typeof SilResizable;
  readonly 'sil-ring-chart': typeof SilRingChart;
};

export declare function defineAccordion(): void;
export declare function defineAlert(): void;
export declare function defineBadge(): void;
export declare function defineButton(): void;
export declare function defineCard(): void;
export declare function defineCarousel(): void;
export declare function defineCheckbox(): void;
export declare function defineCommand(): void;
export declare function defineCommandItem(): void;
export declare function defineDrawer(): void;
export declare function defineDropdown(): void;
export declare function defineEmpty(): void;
export declare function defineFilePicker(): void;
export declare function defineIcon(): void;
export declare function defineInput(): void;
export declare function defineLoader(): void;
export declare function defineModal(): void;
export declare function defineNumberField(): void;
export declare function defineProgress(): void;
export declare function defineRadio(): void;
export declare function defineSkeleton(): void;
export declare function defineSlider(): void;
export declare function defineSnackbar(): void;
export declare function defineStepper(): void;
export declare function defineTable(): void;
export declare function defineTabs(): void;
export declare function defineTagInput(): void;
export declare function defineTextarea(): void;
export declare function defineToast(): void;
export declare function defineToggle(): void;
export declare function defineTooltip(): void;
export declare function defineActivityGrid(): void;
export declare function defineAvatar(): void;
export declare function defineAvatarGroup(): void;
export declare function defineBarChart(): void;
export declare function defineBreadcrumb(): void;
export declare function defineBreadcrumbItem(): void;
export declare function defineCombobox(): void;
export declare function defineFooter(): void;
export declare function defineHeader(): void;
export declare function defineInputGroup(): void;
export declare function defineLineChart(): void;
export declare function defineOtp(): void;
export declare function definePagination(): void;
export declare function defineThemeSwitch(): void;
export declare function defineMenu(): void;
export declare function defineDivider(): void;
export declare function defineCopyButton(): void;
export declare function defineCollapsible(): void;
export declare function definePopover(): void;
export declare function defineKbd(): void;
export declare function defineTimeline(): void;
export declare function defineCodeBlock(): void;
export declare function defineResizable(): void;
export declare function defineRingChart(): void;
export declare function ensureElementDefined(tagName: keyof typeof SILICA_ELEMENTS | string): boolean;
export declare function registerAll(): string[];

declare global {
  interface HTMLElementEventMap extends SilicaElementEventMap {}

  interface HTMLElementTagNameMap {
    'sil-accordion': SilAccordion;
    'sil-accordion-item': SilAccordionItem;
    'sil-alert': SilAlert;
    'sil-badge': SilBadge;
    'sil-button': SilButton;
    'sil-card': SilCard;
    'sil-carousel': SilCarousel;
    'sil-carousel-slide': SilCarouselSlide;
    'sil-checkbox': SilCheckbox;
    'sil-command': SilCommand;
    'sil-command-item': SilCommandItem;
    'sil-drawer': SilDrawer;
    'sil-select': SilSelect;
    'sil-empty': SilEmpty;
    'sil-file-picker': SilFilePicker;
    'sil-input': SilInput;
    'sil-loader': SilLoader;
    'sil-dialog': SilDialog;
    'sil-dialog-view': SilDialogView;
    'sil-number-field': SilNumberField;
    'sil-progress': SilProgress;
    'sil-radio': SilRadio;
    'sil-radio-group': SilRadioGroup;
    'sil-skeleton': SilSkeleton;
    'sil-slider': SilSlider;
    'sil-snackbar': SilSnackbar;
    'sil-step': SilStep;
    'sil-step-panel': SilStepPanel;
    'sil-stepper': SilStepper;
    'sil-tab-panel': SilTabPanel;
    'sil-table': SilTable;
    'sil-tabs': SilTabs;
    'sil-tag-input': SilTagInput;
    'sil-textarea': SilTextarea;
    'sil-toast': SilToast;
    'sil-toast-stack': SilToastStack;
    'sil-switch': SilSwitch;
    'sil-tooltip': SilTooltip;
    'sil-activity-grid': SilActivityGrid;
    'sil-avatar': SilAvatar;
    'sil-avatar-group': SilAvatarGroup;
    'sil-bar-chart': SilBarChart;
    'sil-breadcrumb': SilBreadcrumb;
    'sil-breadcrumb-item': SilBreadcrumbItem;
    'sil-combobox': SilCombobox;
    'sil-footer': SilFooter;
    'sil-header': SilHeader;
    'sil-chat': SilChat;
    'sil-conversation': SilConversation;
    'sil-message': SilMessage;
    'sil-prompt-input': SilPromptInput;
    'sil-reasoning': SilReasoning;
    'sil-navigation-menu': SilNavigationMenu;
    'sil-navigation-item': SilNavigationItem;
    'sil-navigation-link': SilNavigationLink;
    'sil-tool-call': SilToolCall;
    'sil-icon': SilIcon;
    'sil-input-group': SilInputGroup;
    'sil-line-chart': SilLineChart;
    'sil-otp': SilOtp;
    'sil-pagination': SilPagination;
    'sil-theme-switch': SilThemeSwitch;
    'sil-menu': SilMenu;
    'sil-divider': SilDivider;
    'sil-copy-button': SilCopyButton;
    'sil-collapsible': SilCollapsible;
    'sil-popover': SilPopover;
    'sil-kbd': SilKbd;
    'sil-timeline': SilTimeline;
    'sil-code-block': SilCodeBlock;
    'sil-resizable': SilResizable;
    'sil-ring-chart': SilRingChart;
  }
}
`;

const REACT_DTS = `import type * as React from 'react';
import type {
  SilicaSize,
  Snackbar,
  Toast,
  registerAll,
  registerIcons,
  setIconResolver,
  SilAccordion as SilAccordionElement,
  SilAccordionItem as SilAccordionItemElement,
  SilButton as SilButtonElement,
  SilCard as SilCardElement,
  SilCarousel as SilCarouselElement,
  SilCarouselSlide as SilCarouselSlideElement,
  SilCheckbox as SilCheckboxElement,
  SilSelect as SilSelectElement,
  SilInput as SilInputElement,
  SilDialog as SilDialogElement,
  SilDialogView as SilDialogViewElement,
  SilRadio as SilRadioElement,
  SilRadioGroup as SilRadioGroupElement,
  SilSnackbar as SilSnackbarElement,
  SilStep as SilStepElement,
  SilStepPanel as SilStepPanelElement,
  SilStepper as SilStepperElement,
  SilTabPanel as SilTabPanelElement,
  SilTabs as SilTabsElement,
  SilToast as SilToastElement,
  SilToastStack as SilToastStackElement,
  SilSwitch as SilSwitchElement,
  SilAlert as SilAlertElement,
  SilBadge as SilBadgeElement,
  SilCommand as SilCommandElement,
  SilCommandItem as SilCommandItemElement,
  SilDrawer as SilDrawerElement,
  SilEmpty as SilEmptyElement,
  SilFilePicker as SilFilePickerElement,
  SilLoader as SilLoaderElement,
  SilNumberField as SilNumberFieldElement,
  SilProgress as SilProgressElement,
  SilSkeleton as SilSkeletonElement,
  SilSlider as SilSliderElement,
  SilTable as SilTableElement,
  SilTagInput as SilTagInputElement,
  SilTextarea as SilTextareaElement,
  SilTooltip as SilTooltipElement,
  SilActivityGrid as SilActivityGridElement,
  SilAvatar as SilAvatarElement,
  SilAvatarGroup as SilAvatarGroupElement,
  SilBarChart as SilBarChartElement,
  SilBreadcrumb as SilBreadcrumbElement,
  SilBreadcrumbItem as SilBreadcrumbItemElement,
  SilCombobox as SilComboboxElement,
  SilFooter as SilFooterElement,
  SilHeader as SilHeaderElement,
  SilChat as SilChatElement,
  SilConversation as SilConversationElement,
  SilMessage as SilMessageElement,
  SilPromptInput as SilPromptInputElement,
  SilReasoning as SilReasoningElement,
  SilToolCall as SilToolCallElement,
  SilNavigationMenu as SilNavigationMenuElement,
  SilNavigationItem as SilNavigationItemElement,
  SilNavigationLink as SilNavigationLinkElement,
  SilIcon as SilIconElement,
  SilInputGroup as SilInputGroupElement,
  SilLineChart as SilLineChartElement,
  SilOtp as SilOtpElement,
  SilPagination as SilPaginationElement,
  SilThemeSwitch as SilThemeSwitchElement,
  SilMenu as SilMenuElement,
  SilDivider as SilDividerElement,
  SilCopyButton as SilCopyButtonElement,
  SilCollapsible as SilCollapsibleElement,
  SilPopover as SilPopoverElement,
  SilKbd as SilKbdElement,
  SilTimeline as SilTimelineElement,
  SilCodeBlock as SilCodeBlockElement,
  SilResizable as SilResizableElement,
  SilRingChart as SilRingChartElement,
  SilAccordionChangeDetail,
  SilAccordionItemRequestDetail,
  SilAccordionItemHoverDetail,
  SilActivitySelectDetail,
  SilAlertDismissDetail,
  SilBreadcrumbChangeDetail,
  SilPageChangeDetail,
  SilThemeChangeDetail,
  SilThemePreferenceChangeDetail,
  ThemePreference,
  SilMenuItem,
  SilMenuSelectDetail,
  SilMenuToggleDetail,
  SilMenuOpenChangeDetail,
  SilCopyDetail,
  SilCollapsibleChangeDetail,
  SilPopoverOpenChangeDetail,
  SilTimelineItem,
  SilButtonClickDetail,
  SilCardClickDetail,
  SilCardSelectDetail,
  SilCarouselChangeDetail,
  SilChartPeriodDetail,
  SilCheckboxChangeDetail,
  SilComboboxChangeDetail,
  SilCommandQueryDetail,
  SilCommandSelectDetail,
  SilSelectChangeDetail,
  SilInputEventDetail,
  SilInputGroupActionDetail,
  SilInputGroupInputDetail,
  SilDialogBlockedDetail,
  SilDialogCloseDetail,
  SilDialogOpenDetail,
  SilDialogViewDetail,
  SilDrawerCloseDetail,
  SilDrawerOpenDetail,
  SilFileChangeDetail,
  SilHeaderNavigateDetail,
  SilChatEndDetail,
  SilChatIntakeDetail,
  SilChatMessage,
  SilChatQuickReplyDetail,
  SilChatRateDetail,
  SilChatSendDetail,
  SilMessageActionDetail,
  SilNavigationOpenChangeDetail,
  SilNavigationSelectDetail,
  SilNumberChangeDetail,
  SilOtpCompleteDetail,
  SilOtpInputDetail,
  SilPromptAttachmentsChangeDetail,
  SilPromptCommand,
  SilPromptCommandDetail,
  SilPromptEnhanceDetail,
  SilPromptInputDetail,
  SilPromptModelChangeDetail,
  SilPromptModelOption,
  SilPromptOptions,
  SilPromptOptionsChangeDetail,
  SilPromptSubmitDetail,
  SilPromptVoiceDetail,
  SilRadioChangeDetail,
  SilRadioFocusDetail,
  SilReasoningToggleDetail,
  SilResizableChangeDetail,
  SilSliderChangeDetail,
  SilSnackbarEventDetail,
  SilStepBlockedDetail,
  SilStepChangeDetail,
  SilCompleteDetail,
  SilStepUpdateDetail,
  SilSuggestionSelectDetail,
  SilTabsChangeDetail,
  SilTableColumn,
  SilTableSortDetail,
  SilTableSelectDetail,
  SilTablePageDetail,
  SilTableFilterDetail,
  SilTableRowClickDetail,
  SilTagAddRemoveDetail,
  SilTagChangeDetail,
  SilTextareaChangeDetail,
  SilToastEventDetail,
  SilToolActionDetail,
  SilToolToggleDetail,
  SilSwitchChangeDetail,
} from '../core.js';

type BaseProps<E extends HTMLElement> = Omit<React.HTMLAttributes<E>, 'onChange' | 'onInput'> & {
  children?: React.ReactNode;
  slot?: string;
};

type SilicaComponent<E extends HTMLElement, P = Record<string, unknown>> =
  React.ForwardRefExoticComponent<BaseProps<E> & P & React.RefAttributes<E>>;

export declare const SilAccordion: SilicaComponent<SilAccordionElement, {
  variant?: 'separated' | 'flush';
  size?: SilicaSize;
  multiple?: boolean;
  onSilAccordionChange?: (e: CustomEvent<SilAccordionChangeDetail>) => void;
  onChange?: (e: CustomEvent<SilAccordionChangeDetail>) => void;
}>;

export declare const SilAccordionItem: SilicaComponent<SilAccordionItemElement, {
  open?: boolean;
  heading?: string;
  meta?: string;
  disabled?: boolean;
  value?: string;
  onSilAccordionItemRequest?: (e: CustomEvent<SilAccordionItemRequestDetail>) => void;
  onSilAccordionItemHover?: (e: CustomEvent<SilAccordionItemHoverDetail>) => void;
}>;

export declare const SilButton: SilicaComponent<SilButtonElement, {
  size?: SilicaSize;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  icon?: boolean;
  type?: 'button' | 'submit' | 'reset';
  name?: string;
  value?: string;
  formNoValidate?: boolean;
  onSilClick?: (e: CustomEvent<SilButtonClickDetail>) => void;
}>;

export declare const SilCard: SilicaComponent<SilCardElement, {
  variant?: 'glass' | 'elevated' | 'recessed' | 'accent';
  size?: SilicaSize;
  tone?: '' | 'primary' | 'success' | 'warning' | 'danger';
  orientation?: 'vertical' | 'horizontal';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  selectable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  loading?: boolean;
  cardId?: string;
  onSilCardClick?: (e: CustomEvent<SilCardClickDetail>) => void;
  onSilCardSelect?: (e: CustomEvent<SilCardSelectDetail>) => void;
}>;

export declare const SilCarousel: SilicaComponent<SilCarouselElement, {
  index?: number;
  size?: SilicaSize;
  loop?: boolean;
  autoplay?: boolean;
  interval?: number;
  label?: string;
  onSilCarouselChange?: (e: CustomEvent<SilCarouselChangeDetail>) => void;
  onChange?: (e: CustomEvent<SilCarouselChangeDetail>) => void;
}>;

export declare const SilCarouselSlide: SilicaComponent<SilCarouselSlideElement, {}>;

export declare const SilCheckbox: SilicaComponent<SilCheckboxElement, {
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  size?: SilicaSize;
  variant?: 'default' | 'card';
  label?: string;
  badge?: string;
  description?: string;
  error?: string;
  onSilCheckboxChange?: (e: CustomEvent<SilCheckboxChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const SilSelect: SilicaComponent<SilSelectElement, {
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  placeholder?: string;
  value?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  onSilSelectChange?: (e: CustomEvent<SilSelectChangeDetail>) => void;
  onChange?: (e: CustomEvent<SilSelectChangeDetail>) => void;
}>;

export declare const SilInput: SilicaComponent<SilInputElement, {
  type?: 'text' | 'email' | 'password' | 'search' | 'number' | 'tel' | 'url' | 'date' | 'time' | 'textarea';
  name?: string;
  label?: string;
  placeholder?: string;
  value?: string;
  helper?: string;
  size?: SilicaSize;
  dialCode?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  clearable?: boolean;
  rows?: number;
  minlength?: number;
  maxlength?: number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  pattern?: string;
  restrict?: string;
  allowedDomains?: string;
  blockedDomains?: string;
  requireUpper?: boolean;
  requireLower?: boolean;
  requireSymbol?: boolean;
  requireNumber?: boolean;
  showStrength?: boolean;
  showCount?: boolean;
  error?: string;
  errorMessages?: Record<string, string>;
  onSilInput?: (e: CustomEvent<SilInputEventDetail>) => void;
  onSilInputChange?: (e: CustomEvent<SilInputEventDetail>) => void;
  onInput?: (e: CustomEvent<SilInputEventDetail>) => void;
  onChange?: (e: CustomEvent<SilInputEventDetail>) => void;
}>;

export declare const SilDialog: SilicaComponent<SilDialogElement, {
  open?: boolean;
  view?: string;
  size?: SilicaSize;
  placement?: 'center' | 'sheet';
  tone?: '' | 'success' | 'warning' | 'danger';
  label?: string;
  persistent?: boolean;
  onSilDialogOpen?: (e: CustomEvent<SilDialogOpenDetail>) => void;
  onSilDialogClose?: (e: CustomEvent<SilDialogCloseDetail>) => void;
  onSilDialogView?: (e: CustomEvent<SilDialogViewDetail>) => void;
  onSilDialogBlocked?: (e: CustomEvent<SilDialogBlockedDetail>) => void;
}>;

export declare const SilDialogView: SilicaComponent<SilDialogViewElement, { name?: string }>;

export declare const SilRadio: SilicaComponent<SilRadioElement, {
  value?: string;
  label?: string;
  description?: string;
  badge?: string;
  checked?: boolean;
  disabled?: boolean;
  collapsible?: boolean;
  size?: SilicaSize;
  variant?: 'default' | 'card';
  name?: string;
  onSilRadioChange?: (e: CustomEvent<SilRadioChangeDetail>) => void;
  onSilRadioFocus?: (e: CustomEvent<SilRadioFocusDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const SilRadioGroup: SilicaComponent<SilRadioGroupElement, {
  name?: string;
  value?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  orientation?: 'vertical' | 'horizontal';
  size?: SilicaSize;
  variant?: 'default' | 'cards';
  onSilRadioChange?: (e: CustomEvent<SilRadioChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const SilSnackbar: SilicaComponent<SilSnackbarElement, {
  position?: 'bottom-center' | 'bottom-left';
  variant?: 'info' | 'success' | 'warning' | 'error';
  size?: SilicaSize;
  message?: string;
  duration?: number;
  open?: boolean;
  inline?: boolean;
  onSilSnackbarOpen?: (e: CustomEvent<SilSnackbarEventDetail>) => void;
  onSilSnackbarReplace?: (e: CustomEvent<SilSnackbarEventDetail>) => void;
  onSilSnackbarDismiss?: (e: CustomEvent<SilSnackbarEventDetail>) => void;
}>;

export declare const SilStepper: SilicaComponent<SilStepperElement, {
  active?: number;
  orientation?: 'horizontal' | 'vertical';
  layout?: 'split' | 'inline';
  size?: SilicaSize;
  linear?: boolean;
  label?: string;
  disabled?: boolean;
  onSilStepChange?: (e: CustomEvent<SilStepChangeDetail>) => void;
  onSilStepBlocked?: (e: CustomEvent<SilStepBlockedDetail>) => void;
  onSilComplete?: (e: CustomEvent<SilCompleteDetail>) => void;
  onSilStepUpdate?: (e: CustomEvent<SilStepUpdateDetail>) => void;
}>;

export declare const SilStep: SilicaComponent<SilStepElement, {
  label?: string;
  description?: string;
  stepId?: string;
  status?: string;
  disabled?: boolean;
  error?: boolean;
  completed?: boolean;
  onSilStepUpdate?: (e: CustomEvent<SilStepUpdateDetail>) => void;
}>;

export declare const SilStepPanel: SilicaComponent<SilStepPanelElement, { stepId?: string }>;

export declare const SilTabs: SilicaComponent<SilTabsElement, {
  value?: string;
  size?: SilicaSize;
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  onSilTabsChange?: (e: CustomEvent<SilTabsChangeDetail>) => void;
  onChange?: (e: CustomEvent<SilTabsChangeDetail>) => void;
}>;

export declare const SilTabPanel: SilicaComponent<SilTabPanelElement, {
  value?: string;
  label?: string;
  disabled?: boolean;
}>;

export declare const SilToast: SilicaComponent<SilToastElement, {
  variant?: 'info' | 'success' | 'warning' | 'error' | 'pending';
  size?: SilicaSize;
  title?: string;
  description?: string;
  duration?: number;
  dismissible?: boolean;
  inline?: boolean;
  onSilToastOpen?: (e: CustomEvent<SilToastEventDetail>) => void;
  onSilToastMorph?: (e: CustomEvent<SilToastEventDetail>) => void;
  onSilToastDismiss?: (e: CustomEvent<SilToastEventDetail>) => void;
}>;

export declare const SilToastStack: SilicaComponent<SilToastStackElement, {
  position?: 'top-right' | 'bottom-right' | 'top-center' | 'bottom-left';
  mode?: 'deck' | 'expanded';
}>;

export declare const SilSwitch: SilicaComponent<SilSwitchElement, {
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  size?: SilicaSize;
  shape?: 'capsule' | 'rail';
  labelPosition?: 'right' | 'left';
  ariaLabel?: string;
  name?: string;
  value?: string;
  onSilSwitchChange?: (e: CustomEvent<SilSwitchChangeDetail>) => void;
  onChange?: (e: CustomEvent<SilSwitchChangeDetail>) => void;
}>;

export declare const SilAlert: SilicaComponent<SilAlertElement, { variant?: 'info' | 'success' | 'warning' | 'danger'; title?: string; description?: string; dismissible?: boolean; onSilAlertDismiss?: (e: CustomEvent<SilAlertDismissDetail>) => void }>;
export declare const SilBadge: SilicaComponent<SilBadgeElement, { variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'; size?: SilicaSize; dot?: boolean }>;
export declare const SilCommand: SilicaComponent<SilCommandElement, { label?: string; placeholder?: string; emptyText?: string; items?: unknown[]; onSilCommandSelect?: (e: CustomEvent<SilCommandSelectDetail>) => void; onSilCommandQuery?: (e: CustomEvent<SilCommandQueryDetail>) => void }>;
export declare const SilCommandItem: SilicaComponent<SilCommandItemElement, { value?: string; shortcut?: string; disabled?: boolean }>;
export declare const SilDrawer: SilicaComponent<SilDrawerElement, { open?: boolean; placement?: 'right' | 'left' | 'bottom'; heading?: string; description?: string; persistent?: boolean; onSilDrawerOpen?: (e: CustomEvent<SilDrawerOpenDetail>) => void; onSilDrawerClose?: (e: CustomEvent<SilDrawerCloseDetail>) => void }>;
export declare const SilEmpty: SilicaComponent<SilEmptyElement, { heading?: string; description?: string }>;
export declare const SilFilePicker: SilicaComponent<SilFilePickerElement, { name?: string; accept?: string; multiple?: boolean; maxFiles?: number; maxSize?: number; heading?: string; helper?: string; buttonLabel?: string; disabled?: boolean; onSilFileChange?: (e: CustomEvent<SilFileChangeDetail>) => void; onChange?: (e: Event) => void }>;
export declare const SilLoader: SilicaComponent<SilLoaderElement, { size?: SilicaSize; variant?: 'inline' | 'panel' | 'card'; label?: string; description?: string }>;
export declare const SilNumberField: SilicaComponent<SilNumberFieldElement, { name?: string; value?: number; min?: number; max?: number; step?: number; size?: SilicaSize; label?: string; helper?: string; disabled?: boolean; readonly?: boolean; onSilNumberChange?: (e: CustomEvent<SilNumberChangeDetail>) => void; onChange?: (e: Event) => void }>;
export declare const SilProgress: SilicaComponent<SilProgressElement, { value?: number; max?: number; label?: string; showValue?: boolean; indeterminate?: boolean; variant?: 'bar' | 'contour'; size?: SilicaSize }>;
export declare const SilSkeleton: SilicaComponent<SilSkeletonElement, { variant?: 'profile' | 'table' | 'line' | 'block'; rows?: number; revealed?: boolean }>;
export declare const SilSlider: SilicaComponent<SilSliderElement, { name?: string; value?: number; min?: number; max?: number; step?: number; unit?: string; label?: string; helper?: string; ticks?: boolean | string; showOutput?: boolean; disabled?: boolean; onSilSliderInput?: (e: CustomEvent<SilSliderChangeDetail>) => void; onSilSliderChange?: (e: CustomEvent<SilSliderChangeDetail>) => void; onInput?: (e: Event) => void; onChange?: (e: Event) => void }>;
export declare const SilTable: SilicaComponent<SilTableElement, {
  caption?: string;
  searchable?: boolean;
  sortable?: boolean;
  selectable?: boolean;
  paginated?: boolean;
  compact?: boolean;
  striped?: boolean;
  fullWidth?: boolean;
  stickyHeader?: boolean;
  maxHeight?: string;
  loading?: boolean;
  pageSize?: number;
  page?: number;
  search?: string;
  filter?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  rowKey?: string;
  selectedIds?: string[];
  filterColumn?: string;
  filterLabel?: string;
  emptyText?: string;
  columns?: Array<string | SilTableColumn>;
  rows?: unknown[];
  data?: unknown[];
  groups?: unknown[];
  footer?: unknown[];
  onSilTableSort?: (e: CustomEvent<SilTableSortDetail>) => void;
  onSilTableSelect?: (e: CustomEvent<SilTableSelectDetail>) => void;
  onSilTablePage?: (e: CustomEvent<SilTablePageDetail>) => void;
  onSilTableFilter?: (e: CustomEvent<SilTableFilterDetail>) => void;
  onSilTableRowClick?: (e: CustomEvent<SilTableRowClickDetail>) => void;
  onSilTableEmptyAction?: (e: CustomEvent<undefined>) => void;
}>;
export declare const SilTagInput: SilicaComponent<SilTagInputElement, { name?: string; value?: string; tags?: string[]; label?: string; placeholder?: string; helper?: string; max?: number; maxlength?: number; allowDuplicates?: boolean; disabled?: boolean; onSilTagAdd?: (e: CustomEvent<SilTagAddRemoveDetail>) => void; onSilTagRemove?: (e: CustomEvent<SilTagAddRemoveDetail>) => void; onSilTagChange?: (e: CustomEvent<SilTagChangeDetail>) => void; onChange?: (e: Event) => void }>;
export declare const SilTextarea: SilicaComponent<SilTextareaElement, { name?: string; value?: string; label?: string; placeholder?: string; helper?: string; error?: string; rows?: number; maxlength?: number; showCount?: boolean; disabled?: boolean; readonly?: boolean; required?: boolean; onSilTextareaInput?: (e: CustomEvent<SilTextareaChangeDetail>) => void; onSilTextareaChange?: (e: CustomEvent<SilTextareaChangeDetail>) => void; onInput?: (e: Event) => void; onChange?: (e: Event) => void }>;
export declare const SilTooltip: SilicaComponent<SilTooltipElement, { text?: string; placement?: 'top' | 'bottom' | 'left' | 'right'; open?: boolean; disabled?: boolean; onSilTooltipOpen?: (e: CustomEvent<undefined>) => void; onSilTooltipClose?: (e: CustomEvent<undefined>) => void }>;
export declare const SilActivityGrid: SilicaComponent<SilActivityGridElement, { title?: string; subtitle?: string; month?: string; values?: number[]; onSilActivitySelect?: (e: CustomEvent<SilActivitySelectDetail>) => void }>;
export declare const SilAvatar: SilicaComponent<SilAvatarElement, { name?: string; initials?: string; src?: string; tone?: string }>;
export declare const SilAvatarGroup: SilicaComponent<SilAvatarGroupElement, { heading?: string; caption?: string; overflow?: number; expanded?: boolean }>;
export declare const SilBarChart: SilicaComponent<SilBarChartElement, { title?: string; subtitle?: string; target?: number; targetLabel?: string; note?: string; items?: unknown[] }>;
export declare const SilBreadcrumb: SilicaComponent<SilBreadcrumbElement, { items?: unknown[]; icon?: string; onSilBreadcrumbChange?: (e: CustomEvent<SilBreadcrumbChangeDetail>) => void }>;
export declare const SilBreadcrumbItem: SilicaComponent<SilBreadcrumbItemElement, { value?: string; href?: string; icon?: string; current?: boolean }>;
export declare const SilPagination: SilicaComponent<SilPaginationElement, { page?: number; totalPages?: number; siblingCount?: number; size?: 'sm' | 'md'; prevLabel?: string; nextLabel?: string; disabled?: boolean; hideLabels?: boolean; onSilPageChange?: (e: CustomEvent<SilPageChangeDetail>) => void }>;
export declare const SilThemeSwitch: SilicaComponent<SilThemeSwitchElement, { value?: ThemePreference; mode?: 'polarity' | 'all' | 'pair' | 'system'; pair?: 'cool' | 'warm'; themes?: string[] | string; includeSystem?: boolean; size?: 'sm' | 'md'; iconOnly?: boolean; noSync?: boolean; noApply?: boolean; disabled?: boolean; onSilThemeChange?: (e: CustomEvent<SilThemeChangeDetail>) => void; onSilThemePreferenceChange?: (e: CustomEvent<SilThemePreferenceChangeDetail>) => void }>;
export declare const SilMenu: SilicaComponent<SilMenuElement, { mode?: 'menu' | 'tree'; label?: string; heading?: string; value?: string; open?: boolean; align?: 'start' | 'end'; items?: SilMenuItem[]; disabled?: boolean; onSilMenuSelect?: (e: CustomEvent<SilMenuSelectDetail>) => void; onSilMenuToggle?: (e: CustomEvent<SilMenuToggleDetail>) => void; onSilMenuOpenChange?: (e: CustomEvent<SilMenuOpenChangeDetail>) => void }>;
export declare const SilDivider: SilicaComponent<SilDividerElement, { orientation?: 'horizontal' | 'vertical'; label?: string; dashed?: boolean }>;
export declare const SilCopyButton: SilicaComponent<SilCopyButtonElement, { value?: string; label?: string; copiedLabel?: string; size?: 'sm' | 'md'; iconOnly?: boolean; timeout?: number; disabled?: boolean; onSilCopy?: (e: CustomEvent<SilCopyDetail>) => void }>;
export declare const SilCollapsible: SilicaComponent<SilCollapsibleElement, { heading?: string; open?: boolean; disabled?: boolean; onSilCollapsibleChange?: (e: CustomEvent<SilCollapsibleChangeDetail>) => void }>;
export declare const SilPopover: SilicaComponent<SilPopoverElement, { open?: boolean; placement?: 'bottom' | 'top'; align?: 'start' | 'center' | 'end'; label?: string; onSilPopoverOpenChange?: (e: CustomEvent<SilPopoverOpenChangeDetail>) => void }>;
export declare const SilKbd: SilicaComponent<SilKbdElement, { keys?: string; size?: 'sm' | 'md' }>;
export declare const SilTimeline: SilicaComponent<SilTimelineElement, { items?: SilTimelineItem[]; compact?: boolean }>;
export declare const SilCodeBlock: SilicaComponent<SilCodeBlockElement, { filename?: string; language?: string; code?: string; lineNumbers?: boolean; wrap?: boolean; hideCopy?: boolean; maxHeight?: string }>;
export declare const SilCombobox: SilicaComponent<SilComboboxElement, { name?: string; label?: string; placeholder?: string; value?: string; helper?: string; emptyText?: string; options?: unknown[]; disabled?: boolean; onSilComboboxChange?: (e: CustomEvent<SilComboboxChangeDetail>) => void; onChange?: (e: Event) => void }>;
export declare const SilFooter: SilicaComponent<SilFooterElement, { headline?: string; wordmark?: string; tagline?: string; copyright?: string; note?: string; topLabel?: string; onSilFooterTop?: (e: CustomEvent<undefined>) => void }>;
export declare const SilHeader: SilicaComponent<SilHeaderElement, { brand?: string; active?: string; context?: string; meta?: string; items?: unknown[]; onSilHeaderNavigate?: (e: CustomEvent<SilHeaderNavigateDetail>) => void }>;
export declare const SilChat: SilicaComponent<SilChatElement, {
  mode?: 'inline' | 'widget';
  open?: boolean;
  placement?: 'bottom-right' | 'bottom-left';
  title?: string;
  subtitle?: string;
  agentName?: string;
  agentAvatar?: string;
  presence?: 'online' | 'away' | 'offline';
  unread?: number;
  typing?: boolean;
  typingLabel?: string;
  placeholder?: string;
  allowAttachments?: boolean;
  allowEmoji?: boolean;
  showRating?: boolean;
  rating?: number;
  ratingLabel?: string;
  view?: 'chat' | 'intake';
  intakeIntro?: string;
  footer?: string;
  disabled?: boolean;
  quickReplies?: Array<string | { label: string; value?: string }>;
  messages?: SilChatMessage[];
  onSilChatSend?: (e: CustomEvent<SilChatSendDetail>) => void;
  onSilChatQuickReply?: (e: CustomEvent<SilChatQuickReplyDetail>) => void;
  onSilChatIntake?: (e: CustomEvent<SilChatIntakeDetail>) => void;
  onSilChatRate?: (e: CustomEvent<SilChatRateDetail>) => void;
  onSilChatOpen?: (e: CustomEvent<Record<string, never>>) => void;
  onSilChatClose?: (e: CustomEvent<Record<string, never>>) => void;
  onSilChatEnd?: (e: CustomEvent<SilChatEndDetail>) => void;
}>;
export declare const SilConversation: SilicaComponent<SilConversationElement, { sessionTitle?: string; sessionSubtitle?: string; showHeader?: boolean; showReset?: boolean; resetLabel?: string; busy?: boolean; messages?: unknown[]; emptyTitle?: string; emptyDescription?: string; suggestions?: unknown[]; autoScroll?: boolean; scrollButtonLabel?: string; onSilSuggestionSelect?: (e: CustomEvent<SilSuggestionSelectDetail>) => void; onSilConversationReset?: (e: CustomEvent<Record<string, never>>) => void }>;
export declare const SilMessage: SilicaComponent<SilMessageElement, { from?: 'user' | 'assistant' | 'system'; author?: string; timestamp?: string; model?: string; content?: string; markdown?: string; attachments?: unknown[]; sources?: unknown[]; streaming?: boolean; showActions?: boolean; showAvatar?: boolean; editable?: boolean; liked?: 'up' | 'down' | ''; onSilMessageAction?: (e: CustomEvent<SilMessageActionDetail>) => void }>;
export declare const SilPromptInput: SilicaComponent<SilPromptInputElement, {
  value?: string;
  placeholder?: string;
  status?: 'idle' | 'submitted' | 'streaming' | 'error';
  model?: string;
  models?: Array<string | SilPromptModelOption>;
  attachments?: unknown[];
  allowAttachments?: boolean;
  pasteThreshold?: number;
  disabled?: boolean;
  maxlength?: string;
  submitLabel?: string;
  stopLabel?: string;
  showReasoning?: boolean;
  reasoningEffort?: 'off' | 'low' | 'medium' | 'high';
  showWebSearch?: boolean;
  webSearch?: boolean;
  showDeepResearch?: boolean;
  deepResearch?: boolean;
  modes?: Array<string | { value?: string; label?: string }>;
  mode?: string;
  showVoice?: boolean;
  recording?: boolean;
  showEnhance?: boolean;
  showSettings?: boolean;
  showTokens?: boolean;
  contextLimit?: number;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  outputFormat?: 'text' | 'markdown' | 'json';
  commands?: Array<string | SilPromptCommand>;
  onSilPromptSubmit?: (e: CustomEvent<SilPromptSubmitDetail>) => void;
  onSilPromptStop?: (e: CustomEvent<Record<string, never>>) => void;
  onSilPromptInput?: (e: CustomEvent<SilPromptInputDetail>) => void;
  onSilPromptModelChange?: (e: CustomEvent<SilPromptModelChangeDetail>) => void;
  onSilPromptAttachmentsChange?: (e: CustomEvent<SilPromptAttachmentsChangeDetail>) => void;
  onSilPromptOptionsChange?: (e: CustomEvent<SilPromptOptionsChangeDetail>) => void;
  onSilPromptCommand?: (e: CustomEvent<SilPromptCommandDetail>) => void;
  onSilPromptEnhance?: (e: CustomEvent<SilPromptEnhanceDetail>) => void;
  onSilPromptVoice?: (e: CustomEvent<SilPromptVoiceDetail>) => void;
}>;
export declare const SilReasoning: SilicaComponent<SilReasoningElement, { open?: boolean; streaming?: boolean; duration?: string; label?: string; text?: string; autoCollapse?: boolean; steps?: unknown[]; onSilReasoningToggle?: (e: CustomEvent<SilReasoningToggleDetail>) => void }>;
export declare const SilToolCall: SilicaComponent<SilToolCallElement, { name?: string; title?: string; status?: string; variant?: string; duration?: string; input?: unknown; output?: unknown; error?: string; reason?: string; open?: boolean; approveLabel?: string; denyLabel?: string; onSilToolToggle?: (e: CustomEvent<SilToolToggleDetail>) => void; onSilToolApprove?: (e: CustomEvent<SilToolActionDetail>) => void; onSilToolDeny?: (e: CustomEvent<SilToolActionDetail>) => void }>;
export declare const SilNavigationMenu: SilicaComponent<SilNavigationMenuElement, { label?: string; brand?: string; brandHref?: string; active?: string; trigger?: 'click' | 'hover'; items?: unknown[]; onSilNavigationSelect?: (e: CustomEvent<SilNavigationSelectDetail>) => void; onSilNavigationOpenChange?: (e: CustomEvent<SilNavigationOpenChangeDetail>) => void }>;
export declare const SilNavigationItem: SilicaComponent<SilNavigationItemElement, { label?: string; value?: string; href?: string; icon?: string; layout?: 'featured' | 'grid' | 'list'; active?: boolean; links?: unknown[] }>;
export declare const SilNavigationLink: SilicaComponent<SilNavigationLinkElement, { title?: string; description?: string; href?: string; value?: string; icon?: string; badge?: string; featured?: boolean; active?: boolean }>;
export declare const SilIcon: SilicaComponent<SilIconElement, { name?: string; size?: SilicaSize | string; strokeWidth?: number; label?: string; tile?: boolean }>;
export declare const SilInputGroup: SilicaComponent<SilInputGroupElement, { name?: string; label?: string; prefix?: string; value?: string; placeholder?: string; actionLabel?: string; pattern?: string; helper?: string; disabled?: boolean; required?: boolean; onSilInputGroupInput?: (e: CustomEvent<SilInputGroupInputDetail>) => void; onSilInputGroupAction?: (e: CustomEvent<SilInputGroupActionDetail>) => void }>;
export declare const SilLineChart: SilicaComponent<SilLineChartElement, { title?: string; subtitle?: string; unit?: string; period?: string; series?: Record<string, unknown>; onSilChartPeriod?: (e: CustomEvent<SilChartPeriodDetail>) => void }>;
export declare const SilOtp: SilicaComponent<SilOtpElement, { name?: string; value?: string; length?: number; label?: string; helper?: string; disabled?: boolean; required?: boolean; onSilOtpInput?: (e: CustomEvent<SilOtpInputDetail>) => void; onSilOtpComplete?: (e: CustomEvent<SilOtpCompleteDetail>) => void }>;
export declare const SilResizable: SilicaComponent<SilResizableElement, { value?: number; min?: number; max?: number; label?: string; onSilResizableChange?: (e: CustomEvent<SilResizableChangeDetail>) => void }>;
export declare const SilRingChart: SilicaComponent<SilRingChartElement, { title?: string; subtitle?: string; totalLabel?: string; centerValue?: string; centerUnit?: string; centerCaption?: string; segments?: unknown[] }>;

export { Snackbar, Toast, registerAll, registerIcons, setIconResolver };
`;

const VUE_DTS = `import type { DefineComponent, Plugin } from 'vue';
import type {
  SilicaSize,
  ThemePreference,
  SilSelectChangeDetail,
  Snackbar,
  Toast,
  registerAll,
  registerIcons,
  setIconResolver,
  SilAccordion as SilAccordionElement,
  SilAccordionItem as SilAccordionItemElement,
  SilButton as SilButtonElement,
  SilCard as SilCardElement,
  SilCarousel as SilCarouselElement,
  SilCarouselSlide as SilCarouselSlideElement,
  SilCheckbox as SilCheckboxElement,
  SilSelect as SilSelectElement,
  SilInput as SilInputElement,
  SilDialog as SilDialogElement,
  SilDialogView as SilDialogViewElement,
  SilRadio as SilRadioElement,
  SilRadioGroup as SilRadioGroupElement,
  SilSnackbar as SilSnackbarElement,
  SilStep as SilStepElement,
  SilStepPanel as SilStepPanelElement,
  SilStepper as SilStepperElement,
  SilTabPanel as SilTabPanelElement,
  SilTabs as SilTabsElement,
  SilToast as SilToastElement,
  SilToastStack as SilToastStackElement,
  SilSwitch as SilSwitchElement,
  SilAlert as SilAlertElement,
  SilBadge as SilBadgeElement,
  SilCommand as SilCommandElement,
  SilCommandItem as SilCommandItemElement,
  SilDrawer as SilDrawerElement,
  SilEmpty as SilEmptyElement,
  SilFilePicker as SilFilePickerElement,
  SilLoader as SilLoaderElement,
  SilNumberField as SilNumberFieldElement,
  SilProgress as SilProgressElement,
  SilSkeleton as SilSkeletonElement,
  SilSlider as SilSliderElement,
  SilTable as SilTableElement,
  SilTagInput as SilTagInputElement,
  SilTextarea as SilTextareaElement,
  SilTooltip as SilTooltipElement,
  SilActivityGrid as SilActivityGridElement,
  SilAvatar as SilAvatarElement,
  SilAvatarGroup as SilAvatarGroupElement,
  SilBarChart as SilBarChartElement,
  SilBreadcrumb as SilBreadcrumbElement,
  SilBreadcrumbItem as SilBreadcrumbItemElement,
  SilCombobox as SilComboboxElement,
  SilFooter as SilFooterElement,
  SilHeader as SilHeaderElement,
  SilChat as SilChatElement,
  SilConversation as SilConversationElement,
  SilMessage as SilMessageElement,
  SilPromptInput as SilPromptInputElement,
  SilReasoning as SilReasoningElement,
  SilToolCall as SilToolCallElement,
  SilNavigationMenu as SilNavigationMenuElement,
  SilNavigationItem as SilNavigationItemElement,
  SilNavigationLink as SilNavigationLinkElement,
  SilIcon as SilIconElement,
  SilInputGroup as SilInputGroupElement,
  SilLineChart as SilLineChartElement,
  SilOtp as SilOtpElement,
  SilPagination as SilPaginationElement,
  SilThemeSwitch as SilThemeSwitchElement,
  SilMenu as SilMenuElement,
  SilDivider as SilDividerElement,
  SilCopyButton as SilCopyButtonElement,
  SilCollapsible as SilCollapsibleElement,
  SilPopover as SilPopoverElement,
  SilKbd as SilKbdElement,
  SilTimeline as SilTimelineElement,
  SilCodeBlock as SilCodeBlockElement,
  SilResizable as SilResizableElement,
  SilRingChart as SilRingChartElement,
} from '../core.js';

export declare const SilicaUI: Plugin;

type VueElement<P = Record<string, unknown>> = DefineComponent<P>;

export declare const SilAccordion: VueElement<Partial<Pick<SilAccordionElement, 'variant' | 'size' | 'multiple'>>>;
export declare const SilAccordionItem: VueElement<Partial<Pick<SilAccordionItemElement, 'open' | 'disabled' | 'value' | 'heading' | 'meta'>>>;
export declare const SilButton: VueElement<{ size?: SilicaSize; variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'default' | 'accent'; loading?: boolean; disabled?: boolean; icon?: boolean; type?: 'button' | 'submit' | 'reset'; name?: string; value?: string; formNoValidate?: boolean }>;
export declare const SilCard: VueElement<Partial<Pick<SilCardElement, 'variant' | 'tone' | 'orientation' | 'padding' | 'interactive' | 'selectable' | 'selected' | 'disabled' | 'loading' | 'cardId'>>>;
export declare const SilCarousel: VueElement<{ modelValue?: number; index?: number; size?: SilicaSize; loop?: boolean; autoplay?: boolean; interval?: number; label?: string }>;
export declare const SilCarouselSlide: VueElement<{}>;
export declare const SilCheckbox: VueElement<{ modelValue?: boolean; checked?: boolean; indeterminate?: boolean; disabled?: boolean; required?: boolean; name?: string; value?: string; size?: SilicaSize; variant?: 'default' | 'card'; label?: string; badge?: string; description?: string; error?: string }>;
export declare const SilSelect: VueElement<{ onChange?: (event: CustomEvent<SilSelectChangeDetail>) => void; 'onUpdate:modelValue'?: (value: string) => void; modelValue?: string; value?: string; name?: string; required?: boolean; size?: SilicaSize; variant?: 'default' | 'accent'; placeholder?: string; disabled?: boolean; error?: boolean }>;
export declare const SilInput: VueElement<{ modelValue?: string; value?: string; type?: SilInputElement['type']; name?: string; label?: string; placeholder?: string; helper?: string; size?: SilicaSize; dialCode?: string; required?: boolean; disabled?: boolean; readonly?: boolean; clearable?: boolean; error?: string }>;
export declare const SilDialog: VueElement<Partial<Pick<SilDialogElement, 'open' | 'size' | 'placement' | 'tone' | 'view' | 'label' | 'persistent'>>>;
export declare const SilDialogView: VueElement<{ name?: string }>;
export declare const SilRadio: VueElement<{ modelValue?: boolean; value?: string; label?: string; description?: string; badge?: string; checked?: boolean; disabled?: boolean; collapsible?: boolean; size?: SilicaSize; variant?: 'default' | 'card'; name?: string }>;
export declare const SilRadioGroup: VueElement<{ modelValue?: string; name?: string; value?: string; label?: string; hint?: string; error?: string; required?: boolean; disabled?: boolean; orientation?: 'vertical' | 'horizontal'; size?: SilicaSize; variant?: 'default' | 'cards' }>;
export declare const SilSnackbar: VueElement<Partial<Pick<SilSnackbarElement, 'position' | 'variant' | 'size' | 'message' | 'duration' | 'open'>>>;
export declare const SilStepper: VueElement<Partial<Pick<SilStepperElement, 'active' | 'orientation' | 'layout' | 'size' | 'linear' | 'label' | 'disabled'>>>;
export declare const SilStep: VueElement<Partial<Pick<SilStepElement, 'status' | 'label' | 'description' | 'stepId' | 'disabled' | 'error' | 'completed'>>>;
export declare const SilStepPanel: VueElement<{ stepId?: string }>;
export declare const SilTabs: VueElement<{ modelValue?: string; value?: string; size?: SilicaSize; orientation?: 'horizontal' | 'vertical'; label?: string }>;
export declare const SilTabPanel: VueElement<{ value?: string; label?: string; disabled?: boolean }>;
export declare const SilToast: VueElement<Partial<Pick<SilToastElement, 'variant' | 'size' | 'title' | 'description' | 'duration' | 'dismissible' | 'inline'>>>;
export declare const SilToastStack: VueElement<Partial<Pick<SilToastStackElement, 'position' | 'mode'>>>;
export declare const SilSwitch: VueElement<{ modelValue?: boolean; checked?: boolean; disabled?: boolean; required?: boolean; size?: SilicaSize; shape?: 'capsule' | 'rail'; labelPosition?: 'right' | 'left'; name?: string; value?: string }>;
export declare const SilAlert: VueElement<Partial<Pick<SilAlertElement, 'variant' | 'title' | 'description' | 'dismissible'>>>;
export declare const SilBadge: VueElement<Partial<Pick<SilBadgeElement, 'variant' | 'size' | 'dot'>>>;
export declare const SilCommand: VueElement<Partial<Pick<SilCommandElement, 'label' | 'placeholder' | 'emptyText' | 'items'>>>;
export declare const SilCommandItem: VueElement<Partial<Pick<SilCommandItemElement, 'value' | 'shortcut' | 'disabled'>>>;
export declare const SilDrawer: VueElement<Partial<Pick<SilDrawerElement, 'open' | 'placement' | 'heading' | 'description' | 'persistent'>>>;
export declare const SilEmpty: VueElement<Partial<Pick<SilEmptyElement, 'heading' | 'description'>>>;
export declare const SilFilePicker: VueElement<Partial<Pick<SilFilePickerElement, 'name' | 'accept' | 'multiple' | 'maxFiles' | 'maxSize' | 'heading' | 'helper' | 'buttonLabel' | 'disabled'>>>;
export declare const SilLoader: VueElement<Partial<Pick<SilLoaderElement, 'size' | 'variant' | 'label' | 'description'>>>;
export declare const SilNumberField: VueElement<{ modelValue?: number; value?: number; min?: number; max?: number; step?: number; size?: SilicaSize; label?: string; helper?: string; disabled?: boolean; readonly?: boolean }>;
export declare const SilProgress: VueElement<Partial<Pick<SilProgressElement, 'value' | 'max' | 'label' | 'size' | 'showValue' | 'indeterminate' | 'variant'>>>;
export declare const SilSkeleton: VueElement<Partial<Pick<SilSkeletonElement, 'variant' | 'rows' | 'revealed'>>>;
export declare const SilSlider: VueElement<{ modelValue?: number; value?: number; min?: number; max?: number; step?: number; unit?: string; label?: string; helper?: string; showOutput?: boolean; disabled?: boolean }>;
export declare const SilTable: VueElement<Partial<Pick<SilTableElement, 'caption' | 'searchable' | 'sortable' | 'selectable' | 'paginated' | 'compact' | 'striped' | 'fullWidth' | 'stickyHeader' | 'maxHeight' | 'loading' | 'pageSize' | 'page' | 'search' | 'filter' | 'sortBy' | 'sortDir' | 'rowKey' | 'selectedIds' | 'filterColumn' | 'filterLabel' | 'emptyText' | 'columns' | 'rows' | 'data' | 'groups' | 'footer'>>>;
export declare const SilTagInput: VueElement<{ modelValue?: string[]; tags?: string[]; value?: string; name?: string; label?: string; placeholder?: string; helper?: string; max?: number; disabled?: boolean }>;
export declare const SilTextarea: VueElement<{ modelValue?: string; value?: string; name?: string; label?: string; placeholder?: string; helper?: string; error?: string; disabled?: boolean; readonly?: boolean; required?: boolean; showCount?: boolean }>;
export declare const SilTooltip: VueElement<Partial<Pick<SilTooltipElement, 'text' | 'placement' | 'open' | 'disabled'>>>;
export declare const SilActivityGrid: VueElement<Partial<Pick<SilActivityGridElement, 'title' | 'subtitle' | 'month' | 'values'>>>;
export declare const SilAvatar: VueElement<{ name?: string; initials?: string; src?: string; tone?: string }>;
export declare const SilAvatarGroup: VueElement<Partial<Pick<SilAvatarGroupElement, 'expanded'>>>;
export declare const SilBarChart: VueElement<Partial<Pick<SilBarChartElement, 'title' | 'subtitle' | 'target' | 'targetLabel' | 'note' | 'items'>>>;
export declare const SilBreadcrumb: VueElement<Partial<Pick<SilBreadcrumbElement, 'items' | 'icon'>>>;
export declare const SilBreadcrumbItem: VueElement<{ value?: string; href?: string; icon?: string; current?: boolean }>;
export declare const SilPagination: VueElement<{ modelValue?: number } & Partial<Pick<SilPaginationElement, 'page' | 'totalPages' | 'siblingCount' | 'size' | 'prevLabel' | 'nextLabel' | 'disabled' | 'hideLabels'>>>;
export declare const SilThemeSwitch: VueElement<{ modelValue?: ThemePreference } & Partial<Pick<SilThemeSwitchElement, 'value' | 'mode' | 'pair' | 'themes' | 'includeSystem' | 'size' | 'iconOnly' | 'noSync' | 'noApply' | 'disabled'>>>;
export declare const SilMenu: VueElement<{ modelValue?: string } & Partial<Pick<SilMenuElement, 'mode' | 'label' | 'heading' | 'value' | 'open' | 'align' | 'items' | 'disabled'>>>;
export declare const SilDivider: VueElement<Partial<Pick<SilDividerElement, 'orientation' | 'label' | 'dashed'>>>;
export declare const SilCopyButton: VueElement<Partial<Pick<SilCopyButtonElement, 'value' | 'label' | 'copiedLabel' | 'size' | 'iconOnly' | 'timeout' | 'disabled'>>>;
export declare const SilCollapsible: VueElement<Partial<Pick<SilCollapsibleElement, 'heading' | 'open' | 'disabled'>>>;
export declare const SilPopover: VueElement<Partial<Pick<SilPopoverElement, 'open' | 'placement' | 'align' | 'label'>>>;
export declare const SilKbd: VueElement<Partial<Pick<SilKbdElement, 'keys' | 'size'>>>;
export declare const SilTimeline: VueElement<Partial<Pick<SilTimelineElement, 'items' | 'compact'>>>;
export declare const SilCodeBlock: VueElement<Partial<Pick<SilCodeBlockElement, 'filename' | 'language' | 'code' | 'lineNumbers' | 'wrap' | 'hideCopy' | 'maxHeight'>>>;
export declare const SilCombobox: VueElement<{ modelValue?: string; value?: string; options?: unknown[]; label?: string; placeholder?: string; disabled?: boolean }>;
export declare const SilFooter: VueElement<{ headline?: string; wordmark?: string; tagline?: string; copyright?: string; note?: string; topLabel?: string }>;
export declare const SilHeader: VueElement<Partial<Pick<SilHeaderElement, 'brand' | 'active' | 'items'>>>;
export declare const SilChat: VueElement<Partial<Pick<SilChatElement, 'mode' | 'open' | 'placement' | 'title' | 'subtitle' | 'agentName' | 'agentAvatar' | 'presence' | 'unread' | 'typing' | 'typingLabel' | 'placeholder' | 'allowAttachments' | 'allowEmoji' | 'showRating' | 'rating' | 'ratingLabel' | 'view' | 'intakeIntro' | 'footer' | 'disabled' | 'quickReplies' | 'messages'>>>;
export declare const SilConversation: VueElement<Partial<Pick<SilConversationElement, 'sessionTitle' | 'sessionSubtitle' | 'showHeader' | 'showReset' | 'busy' | 'messages' | 'emptyTitle' | 'emptyDescription' | 'suggestions' | 'autoScroll' | 'scrollButtonLabel'>>>;
export declare const SilMessage: VueElement<Partial<Pick<SilMessageElement, 'from' | 'author' | 'timestamp' | 'model' | 'content' | 'markdown' | 'attachments' | 'sources' | 'streaming' | 'showActions' | 'showAvatar' | 'editable' | 'liked'>>>;
export declare const SilPromptInput: VueElement<{ modelValue?: string } & Partial<Pick<SilPromptInputElement, 'value' | 'placeholder' | 'status' | 'model' | 'models' | 'allowAttachments' | 'pasteThreshold' | 'disabled' | 'showReasoning' | 'reasoningEffort' | 'showWebSearch' | 'webSearch' | 'showDeepResearch' | 'deepResearch' | 'modes' | 'mode' | 'showVoice' | 'recording' | 'showEnhance' | 'showSettings' | 'showTokens' | 'contextLimit' | 'systemPrompt' | 'temperature' | 'maxTokens' | 'topP' | 'outputFormat' | 'commands'>>>;
export declare const SilReasoning: VueElement<Partial<Pick<SilReasoningElement, 'open' | 'streaming' | 'duration' | 'label' | 'text' | 'autoCollapse' | 'steps'>>>;
export declare const SilToolCall: VueElement<Partial<Pick<SilToolCallElement, 'name' | 'title' | 'status' | 'duration' | 'input' | 'output' | 'error' | 'reason' | 'open'>>>;
export declare const SilNavigationMenu: VueElement<Partial<Pick<SilNavigationMenuElement, 'label' | 'brand' | 'brandHref' | 'active' | 'trigger' | 'items'>>>;
export declare const SilNavigationItem: VueElement<Partial<Pick<SilNavigationItemElement, 'label' | 'value' | 'href' | 'icon' | 'layout' | 'active' | 'links'>>>;
export declare const SilNavigationLink: VueElement<Partial<Pick<SilNavigationLinkElement, 'title' | 'description' | 'href' | 'value' | 'icon' | 'badge' | 'featured' | 'active'>>>;
export declare const SilIcon: VueElement<Partial<Pick<SilIconElement, 'name' | 'size' | 'strokeWidth' | 'label' | 'tile'>>>;
export declare const SilInputGroup: VueElement<{ modelValue?: string; value?: string; prefix?: string; actionLabel?: string; placeholder?: string; disabled?: boolean }>;
export declare const SilLineChart: VueElement<Partial<Pick<SilLineChartElement, 'title' | 'subtitle' | 'unit' | 'period' | 'series'>>>;
export declare const SilOtp: VueElement<{ modelValue?: string; value?: string; length?: number; label?: string; helper?: string; disabled?: boolean; required?: boolean }>;
export declare const SilResizable: VueElement<{ modelValue?: number; value?: number; min?: number; max?: number }>;
export declare const SilRingChart: VueElement<Partial<Pick<SilRingChartElement, 'title' | 'subtitle' | 'totalLabel' | 'segments'>>>;

declare module 'vue' {
  export interface GlobalComponents {
    'sil-accordion': typeof SilAccordion;
    'sil-accordion-item': typeof SilAccordionItem;
    'sil-activity-grid': typeof SilActivityGrid;
    'sil-alert': typeof SilAlert;
    'sil-avatar': typeof SilAvatar;
    'sil-avatar-group': typeof SilAvatarGroup;
    'sil-badge': typeof SilBadge;
    'sil-bar-chart': typeof SilBarChart;
    'sil-breadcrumb': typeof SilBreadcrumb;
    'sil-breadcrumb-item': typeof SilBreadcrumbItem;
    'sil-button': typeof SilButton;
    'sil-card': typeof SilCard;
    'sil-carousel': typeof SilCarousel;
    'sil-carousel-slide': typeof SilCarouselSlide;
    'sil-checkbox': typeof SilCheckbox;
    'sil-combobox': typeof SilCombobox;
    'sil-command': typeof SilCommand;
    'sil-command-item': typeof SilCommandItem;
    'sil-drawer': typeof SilDrawer;
    'sil-select': typeof SilSelect;
    'sil-empty': typeof SilEmpty;
    'sil-file-picker': typeof SilFilePicker;
    'sil-footer': typeof SilFooter;
    'sil-header': typeof SilHeader;
    'sil-chat': typeof SilChat;
    'sil-conversation': typeof SilConversation;
    'sil-message': typeof SilMessage;
    'sil-prompt-input': typeof SilPromptInput;
    'sil-reasoning': typeof SilReasoning;
    'sil-tool-call': typeof SilToolCall;
    'sil-navigation-menu': typeof SilNavigationMenu;
    'sil-navigation-item': typeof SilNavigationItem;
    'sil-navigation-link': typeof SilNavigationLink;
    'sil-icon': typeof SilIcon;
    'sil-input': typeof SilInput;
    'sil-input-group': typeof SilInputGroup;
    'sil-line-chart': typeof SilLineChart;
    'sil-loader': typeof SilLoader;
    'sil-dialog': typeof SilDialog;
    'sil-dialog-view': typeof SilDialogView;
    'sil-number-field': typeof SilNumberField;
    'sil-otp': typeof SilOtp;
    'sil-pagination': typeof SilPagination;
    'sil-theme-switch': typeof SilThemeSwitch;
    'sil-menu': typeof SilMenu;
    'sil-divider': typeof SilDivider;
    'sil-copy-button': typeof SilCopyButton;
    'sil-collapsible': typeof SilCollapsible;
    'sil-popover': typeof SilPopover;
    'sil-kbd': typeof SilKbd;
    'sil-timeline': typeof SilTimeline;
    'sil-code-block': typeof SilCodeBlock;
    'sil-progress': typeof SilProgress;
    'sil-radio': typeof SilRadio;
    'sil-radio-group': typeof SilRadioGroup;
    'sil-resizable': typeof SilResizable;
    'sil-ring-chart': typeof SilRingChart;
    'sil-skeleton': typeof SilSkeleton;
    'sil-slider': typeof SilSlider;
    'sil-snackbar': typeof SilSnackbar;
    'sil-step': typeof SilStep;
    'sil-step-panel': typeof SilStepPanel;
    'sil-stepper': typeof SilStepper;
    'sil-tab-panel': typeof SilTabPanel;
    'sil-table': typeof SilTable;
    'sil-tabs': typeof SilTabs;
    'sil-tag-input': typeof SilTagInput;
    'sil-textarea': typeof SilTextarea;
    'sil-toast': typeof SilToast;
    'sil-toast-stack': typeof SilToastStack;
    'sil-switch': typeof SilSwitch;
    'sil-tooltip': typeof SilTooltip;
    SilAccordion: typeof SilAccordion;
    SilAccordionItem: typeof SilAccordionItem;
    SilActivityGrid: typeof SilActivityGrid;
    SilAlert: typeof SilAlert;
    SilAvatar: typeof SilAvatar;
    SilAvatarGroup: typeof SilAvatarGroup;
    SilBadge: typeof SilBadge;
    SilBarChart: typeof SilBarChart;
    SilBreadcrumb: typeof SilBreadcrumb;
    SilBreadcrumbItem: typeof SilBreadcrumbItem;
    SilPagination: typeof SilPagination;
    SilThemeSwitch: typeof SilThemeSwitch;
    SilMenu: typeof SilMenu;
    SilDivider: typeof SilDivider;
    SilCopyButton: typeof SilCopyButton;
    SilCollapsible: typeof SilCollapsible;
    SilPopover: typeof SilPopover;
    SilKbd: typeof SilKbd;
    SilTimeline: typeof SilTimeline;
    SilCodeBlock: typeof SilCodeBlock;
    SilButton: typeof SilButton;
    SilCard: typeof SilCard;
    SilCarousel: typeof SilCarousel;
    SilCarouselSlide: typeof SilCarouselSlide;
    SilCheckbox: typeof SilCheckbox;
    SilCombobox: typeof SilCombobox;
    SilCommand: typeof SilCommand;
    SilCommandItem: typeof SilCommandItem;
    SilDrawer: typeof SilDrawer;
    SilSelect: typeof SilSelect;
    SilEmpty: typeof SilEmpty;
    SilFilePicker: typeof SilFilePicker;
    SilFooter: typeof SilFooter;
    SilHeader: typeof SilHeader;
    SilChat: typeof SilChat;
    SilConversation: typeof SilConversation;
    SilMessage: typeof SilMessage;
    SilPromptInput: typeof SilPromptInput;
    SilReasoning: typeof SilReasoning;
    SilToolCall: typeof SilToolCall;
    SilNavigationMenu: typeof SilNavigationMenu;
    SilNavigationItem: typeof SilNavigationItem;
    SilNavigationLink: typeof SilNavigationLink;
    SilIcon: typeof SilIcon;
    SilInput: typeof SilInput;
    SilInputGroup: typeof SilInputGroup;
    SilLineChart: typeof SilLineChart;
    SilLoader: typeof SilLoader;
    SilDialog: typeof SilDialog;
    SilDialogView: typeof SilDialogView;
    SilNumberField: typeof SilNumberField;
    SilOtp: typeof SilOtp;
    SilProgress: typeof SilProgress;
    SilRadio: typeof SilRadio;
    SilRadioGroup: typeof SilRadioGroup;
    SilResizable: typeof SilResizable;
    SilRingChart: typeof SilRingChart;
    SilSkeleton: typeof SilSkeleton;
    SilSlider: typeof SilSlider;
    SilSnackbar: typeof SilSnackbar;
    SilStep: typeof SilStep;
    SilStepPanel: typeof SilStepPanel;
    SilStepper: typeof SilStepper;
    SilTabPanel: typeof SilTabPanel;
    SilTable: typeof SilTable;
    SilTabs: typeof SilTabs;
    SilTagInput: typeof SilTagInput;
    SilTextarea: typeof SilTextarea;
    SilToast: typeof SilToast;
    SilToastStack: typeof SilToastStack;
    SilSwitch: typeof SilSwitch;
    SilTooltip: typeof SilTooltip;
  }
}

export { registerAll, registerIcons, setIconResolver, Snackbar, Toast };
export type {
  SilAccordionElement,
  SilAccordionItemElement,
  SilButtonElement,
  SilCardElement,
  SilCarouselElement,
  SilCheckboxElement,
  SilSelectElement,
  SilIconElement,
  SilInputElement,
  SilDialogElement,
  SilRadioElement,
  SilRadioGroupElement,
  SilSnackbarElement,
  SilStepperElement,
  SilTabsElement,
  SilToastElement,
  SilSwitchElement,
};
export default SilicaUI;
`;

let ANGULAR_DTS = `import type * as i0 from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';
import type { Snackbar, Toast, registerAll, registerIcons, setIconResolver } from '../core.js';

export declare class SilInputValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: string | number | null | undefined): void;
  registerOnChange(fn: (value: string) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<SilInputValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    SilInputValueAccessor,
    'sil-input[formControlName],sil-input[formControl],sil-input[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class SilCheckboxValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: boolean | null | undefined): void;
  registerOnChange(fn: (value: boolean) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<SilCheckboxValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    SilCheckboxValueAccessor,
    'sil-checkbox[formControlName],sil-checkbox[formControl],sil-checkbox[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class SilRadioValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: string | null | undefined): void;
  registerOnChange(fn: (value: string) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<SilRadioValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    SilRadioValueAccessor,
    'sil-radio-group[formControlName],sil-radio-group[formControl],sil-radio-group[ngModel],sil-radio[formControlName],sil-radio[formControl],sil-radio[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class SilSwitchValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: boolean | null | undefined): void;
  registerOnChange(fn: (value: boolean) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<SilSwitchValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    SilSwitchValueAccessor,
    'sil-switch[formControlName],sil-switch[formControl],sil-switch[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class SilSelectValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: string | null | undefined): void;
  registerOnChange(fn: (value: string) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<SilSelectValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    SilSelectValueAccessor,
    'sil-select[formControlName],sil-select[formControl],sil-select[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare const SILICA_UI_DIRECTIVES: readonly [
  typeof SilInputValueAccessor,
  typeof SilCheckboxValueAccessor,
  typeof SilRadioValueAccessor,
  typeof SilSwitchValueAccessor,
  typeof SilSelectValueAccessor,
];

export { registerAll, registerIcons, setIconResolver, Snackbar, Toast };
`;


for (const folder of ['primitives', 'patterns']) {
  for (const file of readdirSync(resolve(rootDir, 'src', folder)).filter(f => f.endsWith('.js'))) {
    const source = readFileSync(resolve(rootDir, 'src', folder, file), 'utf8');
    for (const match of source.matchAll(/defineAttributeProperties\((\w+), (\{[\s\S]*?\})\);/g)) {
      const properties = JSON.parse(match[2]);
      const existing = CORE_DTS.match(new RegExp('export declare class ' + match[1] + ' extends [^{]+\\{([\\s\\S]*?)\\n\\}'))?.[1] || '';
      const members = Object.entries(properties).filter(([name]) => !new RegExp('\\b' + name + '\\s*\\??\\s*[:(]').test(existing));
      if (members.length) CORE_DTS += '\nexport interface ' + match[1] + ' {\n' + members.map(([name, meta]) => '  ' + name + ': ' + (meta.type.startsWith('boolean') ? 'boolean' : meta.type === 'number' ? 'number | undefined' : 'string') + ';').join('\n') + '\n}\n';
    }
  }
}
const angularSource = readFileSync(resolve(rootDir, 'src/adapters/angular.js'), 'utf8');
const accessors = [...angularSource.matchAll(/export const (Sil\w+ValueAccessor) = [^\n]*?createValueAccessor\(\{[\s\S]*?selector:\s*'([^']+)'/g)];
for (const [,name,selector] of accessors) {
  if (ANGULAR_DTS.includes('class ' + name + ' ')) continue;
  ANGULAR_DTS += '\nexport declare class ' + name + ' implements ControlValueAccessor {\n' +
    '  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);\n' +
    '  writeValue(value: any): void; registerOnChange(fn: (value: any) => void): void; registerOnTouched(fn: () => void): void; setDisabledState(disabled: boolean): void; ngOnDestroy(): void;\n' +
    '  static ɵfac: i0.ɵɵFactoryDeclaration<' + name + ', never>;\n' +
    '  static ɵdir: i0.ɵɵDirectiveDeclaration<' + name + ', ' + JSON.stringify(selector) + ', never, {}, {}, never, never, true, never>;\n}\n';
}
ANGULAR_DTS = ANGULAR_DTS.replace(/export declare const SILICA_UI_DIRECTIVES: readonly \[[\s\S]*?\];/, 'export declare const SILICA_UI_DIRECTIVES: readonly [' + accessors.map(m => 'typeof ' + m[1]).join(', ') + '];');

const toCjsDeclarations = (content) =>
  content.replace(/(from\s+['"]\.\.?\/[^'"]+)\.js(['"])/g, '$1.cjs$2');

const writeDeclarationPair = (relPathNoExt, content) => {
  writeFileSync(resolve(outTypesDir, `${relPathNoExt}.d.ts`), content, 'utf8');
  writeFileSync(resolve(outTypesDir, `${relPathNoExt}.d.cts`), toCjsDeclarations(content), 'utf8');
};

CORE_DTS += '\nexport declare const defineDialog: typeof defineModal;\nexport declare const defineSwitch: typeof defineToggle;\nexport declare const defineSelect: typeof defineDropdown;\n';
writeDeclarationPair('core', CORE_DTS);
writeDeclarationPair('index', "export * from './core.js';\n");
writeDeclarationPair('register', "export * from './core.js';\n");
mkdirSync(resolve(outTypesDir, 'register'), { recursive: true });

const componentReexports = {
  'spatial-glass': ['SpatialGlassEngine', 'getSpatialGlassEngine', 'HTMLElementBase', 'isBrowser', 'prefersReducedMotion', 'upgradeProperty', 'SILICA_THEMES', 'SILICA_THEME_PREFERENCES', 'setupTheme', 'getThemeController', 'getThemeInitScript', 'setTheme', 'getTheme', 'toggleTheme', 'createSheet', 'applyStyles', 'SPATIAL_GLASS_TOKENS'],
  icons: ['registerIcons', 'setIconResolver', 'getIconDefinition', 'listRegisteredIcons', 'renderIconSvg'],
  icon: ['SilIcon', 'defineIcon', 'registerIcons', 'setIconResolver'],
  accordion: ['SilAccordion', 'SilAccordionItem', 'defineAccordion', 'SilAccordionChangeDetail'],
  button: ['SilButton', 'defineButton', 'SilButtonClickDetail'],
  card: ['SilCard', 'defineCard', 'SilCardClickDetail', 'SilCardSelectDetail'],
  carousel: ['SilCarousel', 'SilCarouselSlide', 'defineCarousel', 'SilCarouselChangeDetail'],
  checkbox: ['SilCheckbox', 'defineCheckbox', 'SilCheckboxChangeDetail'],
  dropdown: ['SilSelect', 'defineDropdown', 'defineSelect', 'SilSelectChangeDetail'],
  input: ['SilInput', 'defineInput', 'SilInputEventDetail', 'DEFAULT_ERROR_MESSAGES', 'DIAL_CODES'],
  modal: ['SilDialog', 'SilDialogView', 'defineModal', 'defineDialog', 'SilDialogOpenDetail', 'SilDialogCloseDetail', 'SilDialogViewDetail', 'SilDialogBlockedDetail'],
  radio: ['SilRadio', 'SilRadioGroup', 'defineRadio', 'SilRadioChangeDetail', 'SilRadioFocusDetail'],
  snackbar: ['SilSnackbar', 'Snackbar', 'defineSnackbar', 'SilSnackbarEventDetail'],
  stepper: ['SilStepper', 'SilStep', 'SilStepPanel', 'defineStepper', 'SilStepChangeDetail', 'SilStepBlockedDetail', 'SilCompleteDetail', 'SilStepUpdateDetail'],
  tabs: ['SilTabs', 'SilTabPanel', 'defineTabs', 'SilTabsChangeDetail'],
  toast: ['SilToast', 'SilToastStack', 'Toast', 'defineToast', 'SilToastEventDetail'],
  toggle: ['SilSwitch', 'defineToggle', 'defineSwitch', 'SilSwitchChangeDetail'],
  alert: ['SilAlert', 'defineAlert', 'SilAlertDismissDetail'],
  badge: ['SilBadge', 'defineBadge'],
  command: ['SilCommand', 'SilCommandItem', 'defineCommand', 'defineCommandItem', 'SilCommandSelectDetail', 'SilCommandQueryDetail'],
  drawer: ['SilDrawer', 'defineDrawer', 'SilDrawerOpenDetail', 'SilDrawerCloseDetail'],
  empty: ['SilEmpty', 'defineEmpty'],
  'file-picker': ['SilFilePicker', 'defineFilePicker', 'SilFileChangeDetail'],
  loader: ['SilLoader', 'defineLoader'],
  'number-field': ['SilNumberField', 'defineNumberField', 'SilNumberChangeDetail'],
  progress: ['SilProgress', 'defineProgress'],
  skeleton: ['SilSkeleton', 'defineSkeleton'],
  slider: ['SilSlider', 'defineSlider', 'SilSliderChangeDetail'],
  table: ['SilTable', 'defineTable', 'SilTableColumn', 'SilTableSortDetail', 'SilTableSelectDetail', 'SilTablePageDetail', 'SilTableFilterDetail', 'SilTableRowClickDetail'],
  'tag-input': ['SilTagInput', 'defineTagInput', 'SilTagChangeDetail', 'SilTagAddRemoveDetail'],
  textarea: ['SilTextarea', 'defineTextarea', 'SilTextareaChangeDetail'],
  tooltip: ['SilTooltip', 'defineTooltip'],
  'activity-grid': ['SilActivityGrid', 'defineActivityGrid', 'SilActivitySelectDetail'],
  avatar: ['SilAvatar', 'SilAvatarGroup', 'defineAvatar', 'defineAvatarGroup'],
  'bar-chart': ['SilBarChart', 'defineBarChart'],
  breadcrumb: ['SilBreadcrumb', 'SilBreadcrumbItem', 'defineBreadcrumb', 'defineBreadcrumbItem', 'SilBreadcrumbChangeDetail'],
  combobox: ['SilCombobox', 'defineCombobox', 'SilComboboxChangeDetail'],
  footer: ['SilFooter', 'defineFooter'],
  header: ['SilHeader', 'defineHeader', 'SilHeaderNavigateDetail'],
  chat: ['SilChat', 'defineChat', 'SilChatMessage', 'SilChatSendDetail', 'SilChatQuickReplyDetail', 'SilChatIntakeDetail', 'SilChatRateDetail', 'SilChatEndDetail'],
  conversation: ['SilConversation', 'defineConversation', 'SilSuggestionSelectDetail'],
  message: ['SilMessage', 'defineMessage', 'SilMessageActionDetail'],
  'prompt-input': ['SilPromptInput', 'definePromptInput', 'SilPromptOptions', 'SilPromptCommand', 'SilPromptModelOption', 'SilPromptSubmitDetail', 'SilPromptModelChangeDetail', 'SilPromptInputDetail', 'SilPromptAttachmentsChangeDetail', 'SilPromptOptionsChangeDetail', 'SilPromptCommandDetail', 'SilPromptEnhanceDetail', 'SilPromptVoiceDetail'],
  reasoning: ['SilReasoning', 'defineReasoning', 'SilReasoningToggleDetail'],
  'tool-call': ['SilToolCall', 'defineToolCall', 'SilToolToggleDetail', 'SilToolActionDetail'],
  'navigation-menu': ['SilNavigationMenu', 'SilNavigationItem', 'SilNavigationLink', 'defineNavigationMenu', 'defineNavigationItem', 'defineNavigationLink', 'SilNavigationSelectDetail', 'SilNavigationOpenChangeDetail'],
  'input-group': ['SilInputGroup', 'defineInputGroup', 'SilInputGroupInputDetail', 'SilInputGroupActionDetail'],
  'line-chart': ['SilLineChart', 'defineLineChart', 'SilChartPeriodDetail'],
  otp: ['SilOtp', 'defineOtp', 'SilOtpInputDetail', 'SilOtpCompleteDetail'],
  pagination: ['SilPagination', 'definePagination', 'SilPageChangeDetail'],
  'theme-switch': ['SilThemeSwitch', 'defineThemeSwitch', 'SilThemeChangeDetail', 'SilThemePreferenceChangeDetail'],
  menu: ['SilMenu', 'defineMenu', 'SilMenuItem', 'SilMenuSelectDetail', 'SilMenuToggleDetail', 'SilMenuOpenChangeDetail'],
  divider: ['SilDivider', 'defineDivider'],
  'copy-button': ['SilCopyButton', 'defineCopyButton', 'SilCopyDetail'],
  collapsible: ['SilCollapsible', 'defineCollapsible', 'SilCollapsibleChangeDetail'],
  popover: ['SilPopover', 'definePopover', 'SilPopoverOpenChangeDetail'],
  kbd: ['SilKbd', 'defineKbd'],
  timeline: ['SilTimeline', 'defineTimeline', 'SilTimelineItem'],
  'code-block': ['SilCodeBlock', 'defineCodeBlock'],
  resizable: ['SilResizable', 'defineResizable', 'SilResizableChangeDetail'],
  'ring-chart': ['SilRingChart', 'defineRingChart'],
};

for (const [entry, symbols] of Object.entries(componentReexports)) {
  if (entry !== 'spatial-glass' && entry !== 'icons') {
    writeDeclarationPair(`register/${entry}`, 'export {};\n');
  }
  const isTypeOnly = (s) =>
    s.endsWith('Detail') ||
    s === 'SilChatMessage' ||
    s === 'SilMenuItem' ||
    s === 'SilTimelineItem' ||
    s === 'SilTableColumn' ||
    s === 'SilPromptOptions' ||
    s === 'SilPromptCommand' ||
    s === 'SilPromptModelOption';
  const typeNames = symbols.filter(isTypeOnly);
  const valueNames = symbols.filter((s) => !isTypeOnly(s));
  const lines = [`export { ${valueNames.join(', ')} } from './core.js';`];
  if (typeNames.length) {
    lines.push(`export type { ${typeNames.join(', ')} } from './core.js';`);
  }
  lines.push('');
  writeDeclarationPair(entry, lines.join('\n'));
}

writeDeclarationPair('adapters/react', REACT_DTS);
writeDeclarationPair('adapters/vue', VUE_DTS);
writeDeclarationPair('adapters/angular', ANGULAR_DTS);

for (const [alias, original] of Object.entries({ dialog: 'modal', switch: 'toggle', select: 'dropdown' })) {
  writeDeclarationPair(alias, `export * from './${original}.js';\n`);
  writeDeclarationPair(`register/${alias}`, 'export {};\n');
}

// Verify React wrapper declaration parity with runtime props/events
const reactRuntime = readFileSync(resolve(rootDir, 'src/adapters/react.js'), 'utf8');
for (const match of reactRuntime.matchAll(/export const (Sil\w+)\s*=\s*\/\*\s*@__PURE__\s*\*\/\s*createReactWrapper\('[^']+',\s*\{([\s\S]*?)\}\);/g)) {
  const [, compName, body] = match;
  const startMatch = REACT_DTS.match(new RegExp(`export declare const ${compName}: SilicaComponent<[^>]+,\\s*\\{`));
  let decl = '';
  if (startMatch) {
    let depth = 1;
    let i = startMatch.index + startMatch[0].length;
    const start = i;
    while (i < REACT_DTS.length && depth > 0) {
      if (REACT_DTS[i] === '{') depth++;
      else if (REACT_DTS[i] === '}') depth--;
      i++;
    }
    decl = REACT_DTS.slice(start, i - 1);
  }
  const propBlock = body.match(/props:\s*\[([\s\S]*?)\]/)?.[1] || '';
  for (const [, prop] of propBlock.matchAll(/'(\w+)'/g)) {
    if (!new RegExp(`\\b${prop}\\??\\s*:`).test(decl)) {
      throw new Error(`React declaration for ${compName} is missing prop "${prop}"`);
    }
  }
  const evBlock = body.match(/events:\s*\{([\s\S]*?)\}/)?.[1] || '';
  for (const [, evProp] of evBlock.matchAll(/(\w+)\s*:/g)) {
    if (!new RegExp(`\\b${evProp}\\??\\s*:`).test(decl)) {
      throw new Error(`React declaration for ${compName} is missing event "${evProp}"`);
    }
  }
}

console.log('Emitted ESM (.d.ts) and CJS (.d.cts) TypeScript declarations to dist/types/');
