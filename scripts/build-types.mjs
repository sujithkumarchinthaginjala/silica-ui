import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outTypesDir = resolve(rootDir, 'dist', 'types');
const adaptersTypesDir = resolve(outTypesDir, 'adapters');

mkdirSync(outTypesDir, { recursive: true });
mkdirSync(adaptersTypesDir, { recursive: true });

const CORE_DTS = `export type SilicaSize = 'sm' | 'md' | 'lg';
export type SilicaTheme = 'light' | 'dark';

export declare const HTMLElementBase: typeof HTMLElement;
export declare const isBrowser: boolean;
export declare const SPATIAL_GLASS_TOKENS: string;
export declare const SPATIAL_VERTEX_SHADER: string;
export declare const SPATIAL_GLSL_SDF: string;
export declare const SPATIAL_CONTOUR_FRAGMENT_SHADER: string;
export declare const controlSizes: string;
export declare const NOTIFY_GLASS_TOKENS: string;
export declare const irisLight: { primary: string; soft: string; ring: string };
export declare const irisDark: { primary: string; soft: string; ring: string };
export declare const DEFAULT_ERROR_MESSAGES: Record<string, string>;
export declare const DIAL_CODES: ReadonlyArray<{ code: string; dial: string; label: string; example?: string }>;

export declare function prefersReducedMotion(hostEl?: HTMLElement | null): boolean;
export declare function getMotionSpeed(hostEl?: HTMLElement | null, defaultSpeed?: number): number;
export declare function upgradeProperty(el: object, prop: string): void;
export declare function createSheet(cssText: string): { cssText: string; documents: WeakMap<Document, CSSStyleSheet> };
export declare function applyStyles(root: ShadowRoot, descriptor: { cssText: string; documents: WeakMap<Document, CSSStyleSheet> }, cssText?: string): void;
export declare function parseCssColorToRGB(cssColor: string, fallback?: [number, number, number]): [number, number, number];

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

export interface UiAccordionChangeDetail { accordionId: string; value: string; open: boolean; openValues: string[] }
export interface UiCardSelectDetail { cardId: string; selected: boolean }
export interface UiCardClickDetail { cardId: string; variant: string }
export interface UiCarouselChangeDetail { index: number; previousIndex: number; total: number }
export interface UiCheckboxChangeDetail { checked: boolean; indeterminate: boolean; value: string; name: string }
export interface UiDropdownChangeDetail { value: string; label: string }
export interface UiInputEventDetail { name: string; value: string; dialCode?: string; fullNumber?: string }
export interface UiModalOpenDetail { id: string; placement: string }
export interface UiModalCloseDetail { id: string; reason: string }
export interface UiModalViewDetail { id: string; view: string }
export interface UiModalBlockedDetail { id: string; trigger: string }
export interface UiRadioChangeDetail { value: string; previousValue?: string; checked?: boolean; selectedOption?: UiRadio }
export interface UiSnackbarEventDetail { message: string; variant: string; role?: string; reason?: string }
export interface UiStepChangeDetail { index: number; previousIndex: number; stepId: string; direction: number; step?: UiStep }
export interface UiStepBlockedDetail { index: number; stepId: string; reason: string }
export interface UiCompleteDetail { totalSteps: number }
export interface UiStepUpdateDetail { stepId: string; attribute: string; value: unknown }
export interface UiTabsChangeDetail { value: string; label: string; index: number }
export interface UiToastEventDetail { id: string; variant: string; title: string; role?: string; ariaLive?: string; reason?: string }
export interface UiToggleChangeDetail { checked: boolean; name: string; value: string; trigger: string }

// ============================================================================
// Custom Element Classes
// ============================================================================

export declare class UiAccordionItem extends HTMLElement {
  open: boolean;
  disabled: boolean;
  value: string;
  heading: string;
  meta: string;
  focusTrigger(): void;
}

export declare class UiAccordion extends HTMLElement {
  variant: 'separated' | 'flush';
  size: SilicaSize;
  multiple: boolean;
  speed: string;
  readonly items: UiAccordionItem[];
}

export declare class UiButton extends HTMLElement {
  size?: SilicaSize;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export declare class UiCard extends HTMLElement {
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
  tilt: 'on' | 'off';
  cardId: string;
  speed: string;
  pulseSweep(): void;
}

export declare class UiCarouselSlide extends HTMLElement {}

export declare class UiCarousel extends HTMLElement {
  index: number;
  size: SilicaSize;
  loop: boolean;
  autoplay: boolean;
  interval: number;
  speed: string;
  label: string;
  goTo(index: number): void;
  next(): void;
  prev(): void;
}

export declare class UiCheckbox extends HTMLElement {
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
  speed: string;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
}

export declare class UiDropdown extends HTMLElement {
  value: string;
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  placeholder?: string;
  disabled?: boolean;
  speed?: string;
  fillDirection?: 'vertical' | 'horizontal';
  stamp?: 'on' | 'off';
  open(): void;
  close(): void;
  toggle(): void;
}

export declare class UiInput extends HTMLElement {
  static formAssociated: true;
  dialCode: string;
  value: string;
  type?: 'text' | 'email' | 'password' | 'search' | 'number' | 'tel' | 'url' | 'date' | 'time' | 'textarea';
  name?: string;
  label?: string;
  placeholder?: string;
  helper?: string;
  size?: SilicaSize;
  speed?: string;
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
}

export declare class UiModalView extends HTMLElement {
  name?: string;
}

export declare class UiModal extends HTMLElement {
  open: boolean;
  size: SilicaSize;
  placement: 'center' | 'sheet';
  tone: '' | 'success' | 'warning' | 'danger';
  view: string;
  persistent: boolean;
  speed: string;
  setView(name: string): void;
  show(sourceEl?: HTMLElement | null): void;
  close(reason?: string): void;
}

export declare class UiRadio extends HTMLElement {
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
  readonly childCheckboxes: UiCheckbox[];
  readonly childValues: string[];
  isEffectivelyDisabled(): boolean;
  setRovingTabIndex(active: boolean): void;
  focusOption(): void;
}

export declare class UiRadioGroup extends HTMLElement {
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

export declare class UiSnackbar extends HTMLElement {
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
  show(options: { message: string; variant?: 'info' | 'success' | 'warning' | 'error'; duration?: number; size?: SilicaSize; position?: 'bottom-center' | 'bottom-left' } | string): UiSnackbar;
  dismiss(): void;
  configure(options: Record<string, unknown>): void;
};

export declare class UiStep extends HTMLElement {
  status: string;
  label: string;
  description: string;
  stepId: string;
  disabled: boolean;
  error: boolean;
  completed: boolean;
}

export declare class UiStepPanel extends HTMLElement {
  stepId: string;
}

export declare class UiStepper extends HTMLElement {
  label: string;
  disabled: boolean;
  active: number;
  orientation: 'horizontal' | 'vertical';
  layout: 'split' | 'inline';
  size: SilicaSize;
  linear: boolean;
  speed: string;
  goTo(index: number): boolean;
  next(): boolean;
  prev(): boolean;
  setStepState(index: number, state: { completed?: boolean; error?: boolean; disabled?: boolean; status?: string }): void;
  reset(): void;
}

export declare class UiTabPanel extends HTMLElement {
  value?: string;
  label?: string;
  disabled?: boolean;
}

export declare class UiTabs extends HTMLElement {
  value: string;
  size?: SilicaSize;
  orientation?: 'horizontal' | 'vertical';
  speed?: string;
}

export declare class UiToast extends HTMLElement {
  variant: 'info' | 'success' | 'warning' | 'error';
  size: SilicaSize;
  title: string;
  description: string;
  duration: number;
  dismissible: boolean;
  configure(options: Record<string, unknown>): void;
  morph(options: Record<string, unknown>): void;
  dismiss(reason?: string): void;
}

export declare class UiToastStack extends HTMLElement {
  position: 'top-right' | 'bottom-right' | 'top-center' | 'bottom-left';
  mode: 'deck' | 'expanded';
  show(options: Record<string, unknown>): UiToast;
  dismissAll(): void;
  relayout(): void;
}

export declare const Toast: {
  show(options: { title: string; description?: string; variant?: 'info' | 'success' | 'warning' | 'error'; duration?: number; size?: SilicaSize } | string): UiToast;
  info(title: string, description?: string): UiToast;
  success(title: string, description?: string): UiToast;
  warning(title: string, description?: string): UiToast;
  error(title: string, description?: string): UiToast;
  promise<T>(promiseOrFn: Promise<T> | (() => Promise<T>), messages: { pending: string | Record<string, unknown>; resolved: string | ((val: T) => Record<string, unknown>); error: string | ((err: unknown) => Record<string, unknown>) }): Promise<T>;
  dismissAll(): void;
};

export declare class UiToggle extends HTMLElement {
  static formAssociated: true;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  size: SilicaSize;
  shape: 'capsule' | 'rail';
  labelPosition: 'right' | 'left';
  name: string;
  value: string;
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
  toggle(trigger?: string): void;
}

export declare const SILICA_ELEMENTS: {
  readonly 'ui-accordion': typeof UiAccordion;
  readonly 'ui-accordion-item': typeof UiAccordionItem;
  readonly 'ui-button': typeof UiButton;
  readonly 'ui-card': typeof UiCard;
  readonly 'ui-carousel': typeof UiCarousel;
  readonly 'ui-carousel-slide': typeof UiCarouselSlide;
  readonly 'ui-checkbox': typeof UiCheckbox;
  readonly 'ui-dropdown': typeof UiDropdown;
  readonly 'ui-input': typeof UiInput;
  readonly 'ui-modal': typeof UiModal;
  readonly 'ui-modal-view': typeof UiModalView;
  readonly 'ui-radio': typeof UiRadio;
  readonly 'ui-radio-group': typeof UiRadioGroup;
  readonly 'ui-snackbar': typeof UiSnackbar;
  readonly 'ui-step': typeof UiStep;
  readonly 'ui-step-panel': typeof UiStepPanel;
  readonly 'ui-stepper': typeof UiStepper;
  readonly 'ui-tab-panel': typeof UiTabPanel;
  readonly 'ui-tabs': typeof UiTabs;
  readonly 'ui-toast': typeof UiToast;
  readonly 'ui-toast-stack': typeof UiToastStack;
  readonly 'ui-toggle': typeof UiToggle;
};

export declare function defineAccordion(): void;
export declare function defineButton(): void;
export declare function defineCard(): void;
export declare function defineCarousel(): void;
export declare function defineCheckbox(): void;
export declare function defineDropdown(): void;
export declare function defineInput(): void;
export declare function defineModal(): void;
export declare function defineRadio(): void;
export declare function defineSnackbar(): void;
export declare function defineStepper(): void;
export declare function defineTabs(): void;
export declare function defineToast(): void;
export declare function defineToggle(): void;
export declare function ensureElementDefined(tagName: keyof typeof SILICA_ELEMENTS | string): boolean;
export declare function registerAll(): string[];

declare global {
  interface HTMLElementTagNameMap {
    'ui-accordion': UiAccordion;
    'ui-accordion-item': UiAccordionItem;
    'ui-button': UiButton;
    'ui-card': UiCard;
    'ui-carousel': UiCarousel;
    'ui-carousel-slide': UiCarouselSlide;
    'ui-checkbox': UiCheckbox;
    'ui-dropdown': UiDropdown;
    'ui-input': UiInput;
    'ui-modal': UiModal;
    'ui-modal-view': UiModalView;
    'ui-radio': UiRadio;
    'ui-radio-group': UiRadioGroup;
    'ui-snackbar': UiSnackbar;
    'ui-step': UiStep;
    'ui-step-panel': UiStepPanel;
    'ui-stepper': UiStepper;
    'ui-tab-panel': UiTabPanel;
    'ui-tabs': UiTabs;
    'ui-toast': UiToast;
    'ui-toast-stack': UiToastStack;
    'ui-toggle': UiToggle;
  }
}
`;

const REACT_DTS = `import type * as React from 'react';
import type {
  SilicaSize,
  Snackbar,
  Toast,
  registerAll,
  UiAccordion as UiAccordionElement,
  UiAccordionItem as UiAccordionItemElement,
  UiButton as UiButtonElement,
  UiCard as UiCardElement,
  UiCarousel as UiCarouselElement,
  UiCarouselSlide as UiCarouselSlideElement,
  UiCheckbox as UiCheckboxElement,
  UiDropdown as UiDropdownElement,
  UiInput as UiInputElement,
  UiModal as UiModalElement,
  UiModalView as UiModalViewElement,
  UiRadio as UiRadioElement,
  UiRadioGroup as UiRadioGroupElement,
  UiSnackbar as UiSnackbarElement,
  UiStep as UiStepElement,
  UiStepPanel as UiStepPanelElement,
  UiStepper as UiStepperElement,
  UiTabPanel as UiTabPanelElement,
  UiTabs as UiTabsElement,
  UiToast as UiToastElement,
  UiToastStack as UiToastStackElement,
  UiToggle as UiToggleElement,
  UiAccordionChangeDetail,
  UiCardClickDetail,
  UiCardSelectDetail,
  UiCarouselChangeDetail,
  UiCheckboxChangeDetail,
  UiDropdownChangeDetail,
  UiInputEventDetail,
  UiModalBlockedDetail,
  UiModalCloseDetail,
  UiModalOpenDetail,
  UiModalViewDetail,
  UiRadioChangeDetail,
  UiSnackbarEventDetail,
  UiStepBlockedDetail,
  UiStepChangeDetail,
  UiCompleteDetail,
  UiStepUpdateDetail,
  UiTabsChangeDetail,
  UiToastEventDetail,
  UiToggleChangeDetail,
} from '../core.js';

type BaseProps<E extends HTMLElement> = Omit<React.HTMLAttributes<E>, 'onChange' | 'onInput'> & {
  children?: React.ReactNode;
  slot?: string;
};

type SilicaComponent<E extends HTMLElement, P = Record<string, unknown>> =
  React.ForwardRefExoticComponent<BaseProps<E> & P & React.RefAttributes<E>>;

export declare const UiAccordion: SilicaComponent<UiAccordionElement, {
  variant?: 'separated' | 'flush';
  size?: SilicaSize;
  multiple?: boolean;
  speed?: string | number;
  onUiAccordionChange?: (e: CustomEvent<UiAccordionChangeDetail>) => void;
  onChange?: (e: CustomEvent<UiAccordionChangeDetail>) => void;
}>;

export declare const UiAccordionItem: SilicaComponent<UiAccordionItemElement, {
  open?: boolean;
  heading?: string;
  meta?: string;
  disabled?: boolean;
  value?: string;
}>;

export declare const UiButton: SilicaComponent<UiButtonElement, {
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}>;

export declare const UiCard: SilicaComponent<UiCardElement, {
  variant?: 'glass' | 'elevated' | 'recessed' | 'accent';
  tone?: '' | 'primary' | 'success' | 'warning' | 'danger';
  orientation?: 'vertical' | 'horizontal';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  selectable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  loading?: boolean;
  tilt?: 'on' | 'off';
  cardId?: string;
  speed?: string | number;
  onUiCardClick?: (e: CustomEvent<UiCardClickDetail>) => void;
  onUiCardSelect?: (e: CustomEvent<UiCardSelectDetail>) => void;
}>;

export declare const UiCarousel: SilicaComponent<UiCarouselElement, {
  index?: number;
  size?: SilicaSize;
  loop?: boolean;
  autoplay?: boolean;
  interval?: number;
  speed?: string | number;
  label?: string;
  onUiCarouselChange?: (e: CustomEvent<UiCarouselChangeDetail>) => void;
  onChange?: (e: CustomEvent<UiCarouselChangeDetail>) => void;
}>;

export declare const UiCarouselSlide: SilicaComponent<UiCarouselSlideElement, {}>;

export declare const UiCheckbox: SilicaComponent<UiCheckboxElement, {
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
  speed?: string | number;
  onUiCheckboxChange?: (e: CustomEvent<UiCheckboxChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const UiDropdown: SilicaComponent<UiDropdownElement, {
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  speed?: string | number;
  fillDirection?: 'vertical' | 'horizontal';
  stamp?: 'on' | 'off';
  onChange?: (e: CustomEvent<UiDropdownChangeDetail>) => void;
}>;

export declare const UiInput: SilicaComponent<UiInputElement, {
  type?: 'text' | 'email' | 'password' | 'search' | 'number' | 'tel' | 'url' | 'date' | 'time' | 'textarea';
  name?: string;
  label?: string;
  placeholder?: string;
  value?: string;
  helper?: string;
  size?: SilicaSize;
  speed?: string | number;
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
  onInput?: (e: CustomEvent<UiInputEventDetail>) => void;
  onChange?: (e: CustomEvent<UiInputEventDetail>) => void;
}>;

export declare const UiModal: SilicaComponent<UiModalElement, {
  open?: boolean;
  view?: string;
  size?: SilicaSize;
  placement?: 'center' | 'sheet';
  tone?: '' | 'success' | 'warning' | 'danger';
  persistent?: boolean;
  speed?: string | number;
  onUiModalOpen?: (e: CustomEvent<UiModalOpenDetail>) => void;
  onUiModalClose?: (e: CustomEvent<UiModalCloseDetail>) => void;
  onUiModalView?: (e: CustomEvent<UiModalViewDetail>) => void;
  onUiModalBlocked?: (e: CustomEvent<UiModalBlockedDetail>) => void;
}>;

export declare const UiModalView: SilicaComponent<UiModalViewElement, { name?: string }>;

export declare const UiRadio: SilicaComponent<UiRadioElement, {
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
  onUiRadioChange?: (e: CustomEvent<UiRadioChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const UiRadioGroup: SilicaComponent<UiRadioGroupElement, {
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
  speed?: string | number;
  onUiRadioChange?: (e: CustomEvent<UiRadioChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const UiSnackbar: SilicaComponent<UiSnackbarElement, {
  position?: 'bottom-center' | 'bottom-left';
  variant?: 'info' | 'success' | 'warning' | 'error';
  size?: SilicaSize;
  message?: string;
  duration?: number;
  open?: boolean;
  inline?: boolean;
  onUiSnackbarOpen?: (e: CustomEvent<UiSnackbarEventDetail>) => void;
  onUiSnackbarReplace?: (e: CustomEvent<UiSnackbarEventDetail>) => void;
  onUiSnackbarDismiss?: (e: CustomEvent<UiSnackbarEventDetail>) => void;
}>;

export declare const UiStepper: SilicaComponent<UiStepperElement, {
  active?: number;
  orientation?: 'horizontal' | 'vertical';
  layout?: 'split' | 'inline';
  size?: SilicaSize;
  linear?: boolean;
  speed?: string | number;
  label?: string;
  disabled?: boolean;
  onUiStepChange?: (e: CustomEvent<UiStepChangeDetail>) => void;
  onUiStepBlocked?: (e: CustomEvent<UiStepBlockedDetail>) => void;
  onUiComplete?: (e: CustomEvent<UiCompleteDetail>) => void;
  onUiStepUpdate?: (e: CustomEvent<UiStepUpdateDetail>) => void;
}>;

export declare const UiStep: SilicaComponent<UiStepElement, {
  label?: string;
  description?: string;
  stepId?: string;
  status?: string;
  disabled?: boolean;
  error?: boolean;
  completed?: boolean;
}>;

export declare const UiStepPanel: SilicaComponent<UiStepPanelElement, { stepId?: string }>;

export declare const UiTabs: SilicaComponent<UiTabsElement, {
  value?: string;
  size?: SilicaSize;
  orientation?: 'horizontal' | 'vertical';
  speed?: string | number;
  onChange?: (e: CustomEvent<UiTabsChangeDetail>) => void;
}>;

export declare const UiTabPanel: SilicaComponent<UiTabPanelElement, {
  value?: string;
  label?: string;
  disabled?: boolean;
}>;

export declare const UiToast: SilicaComponent<UiToastElement, {
  variant?: 'info' | 'success' | 'warning' | 'error';
  size?: SilicaSize;
  title?: string;
  description?: string;
  duration?: number;
  dismissible?: boolean;
  onUiToastOpen?: (e: CustomEvent<UiToastEventDetail>) => void;
  onUiToastMorph?: (e: CustomEvent<UiToastEventDetail>) => void;
  onUiToastDismiss?: (e: CustomEvent<UiToastEventDetail>) => void;
}>;

export declare const UiToastStack: SilicaComponent<UiToastStackElement, {
  position?: 'top-right' | 'bottom-right' | 'top-center' | 'bottom-left';
  mode?: 'deck' | 'expanded';
}>;

export declare const UiToggle: SilicaComponent<UiToggleElement, {
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  size?: SilicaSize;
  shape?: 'capsule' | 'rail';
  labelPosition?: 'right' | 'left';
  name?: string;
  value?: string;
  speed?: string | number;
  onUiToggleChange?: (e: CustomEvent<UiToggleChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export { Snackbar, Toast, registerAll };
`;

const VUE_DTS = `import type { DefineComponent, Plugin } from 'vue';
import type {
  SilicaSize,
  UiDropdownChangeDetail,
  Snackbar,
  Toast,
  registerAll,
  UiAccordion as UiAccordionElement,
  UiAccordionItem as UiAccordionItemElement,
  UiButton as UiButtonElement,
  UiCard as UiCardElement,
  UiCarousel as UiCarouselElement,
  UiCarouselSlide as UiCarouselSlideElement,
  UiCheckbox as UiCheckboxElement,
  UiDropdown as UiDropdownElement,
  UiInput as UiInputElement,
  UiModal as UiModalElement,
  UiModalView as UiModalViewElement,
  UiRadio as UiRadioElement,
  UiRadioGroup as UiRadioGroupElement,
  UiSnackbar as UiSnackbarElement,
  UiStep as UiStepElement,
  UiStepPanel as UiStepPanelElement,
  UiStepper as UiStepperElement,
  UiTabPanel as UiTabPanelElement,
  UiTabs as UiTabsElement,
  UiToast as UiToastElement,
  UiToastStack as UiToastStackElement,
  UiToggle as UiToggleElement,
} from '../core.js';

export declare const SilicaUI: Plugin;

type VueElement<P = Record<string, unknown>> = DefineComponent<P>;

export declare const UiAccordion: VueElement<Partial<Pick<UiAccordionElement, 'variant' | 'size' | 'multiple' | 'speed'>>>;
export declare const UiAccordionItem: VueElement<Partial<Pick<UiAccordionItemElement, 'open' | 'disabled' | 'value' | 'heading' | 'meta'>>>;
export declare const UiButton: VueElement<{ size?: SilicaSize; variant?: 'default' | 'accent'; loading?: boolean; disabled?: boolean; type?: 'button' | 'submit' | 'reset' }>;
export declare const UiCard: VueElement<Partial<Pick<UiCardElement, 'variant' | 'tone' | 'orientation' | 'padding' | 'interactive' | 'selectable' | 'selected' | 'disabled' | 'loading' | 'tilt' | 'cardId' | 'speed'>>>;
export declare const UiCarousel: VueElement<{ modelValue?: number; index?: number; size?: SilicaSize; loop?: boolean; autoplay?: boolean; interval?: number; speed?: string; label?: string }>;
export declare const UiCarouselSlide: VueElement<{}>;
export declare const UiCheckbox: VueElement<{ modelValue?: boolean; checked?: boolean; indeterminate?: boolean; disabled?: boolean; required?: boolean; name?: string; value?: string; size?: SilicaSize; variant?: 'default' | 'card'; label?: string; badge?: string; description?: string; error?: string; speed?: string }>;
export declare const UiDropdown: VueElement<{ onChange?: (event: CustomEvent<UiDropdownChangeDetail>) => void; 'onUpdate:modelValue'?: (value: string) => void; modelValue?: string; value?: string; size?: SilicaSize; variant?: 'default' | 'accent'; placeholder?: string; disabled?: boolean; speed?: string; fillDirection?: 'vertical' | 'horizontal'; stamp?: 'on' | 'off' }>;
export declare const UiInput: VueElement<{ modelValue?: string; value?: string; type?: UiInputElement['type']; name?: string; label?: string; placeholder?: string; helper?: string; size?: SilicaSize; speed?: string; dialCode?: string; required?: boolean; disabled?: boolean; readonly?: boolean; clearable?: boolean; error?: string }>;
export declare const UiModal: VueElement<Partial<Pick<UiModalElement, 'open' | 'size' | 'placement' | 'tone' | 'view' | 'persistent' | 'speed'>>>;
export declare const UiModalView: VueElement<{ name?: string }>;
export declare const UiRadio: VueElement<{ modelValue?: boolean; value?: string; label?: string; description?: string; badge?: string; checked?: boolean; disabled?: boolean; collapsible?: boolean; size?: SilicaSize; variant?: 'default' | 'card'; name?: string }>;
export declare const UiRadioGroup: VueElement<{ modelValue?: string; name?: string; value?: string; label?: string; hint?: string; error?: string; required?: boolean; disabled?: boolean; orientation?: 'vertical' | 'horizontal'; size?: SilicaSize; variant?: 'default' | 'cards' }>;
export declare const UiSnackbar: VueElement<Partial<Pick<UiSnackbarElement, 'position' | 'variant' | 'size' | 'message' | 'duration' | 'open'>>>;
export declare const UiStepper: VueElement<Partial<Pick<UiStepperElement, 'active' | 'orientation' | 'layout' | 'size' | 'linear' | 'speed' | 'label' | 'disabled'>>>;
export declare const UiStep: VueElement<Partial<Pick<UiStepElement, 'status' | 'label' | 'description' | 'stepId' | 'disabled' | 'error' | 'completed'>>>;
export declare const UiStepPanel: VueElement<{ stepId?: string }>;
export declare const UiTabs: VueElement<{ modelValue?: string; value?: string; size?: SilicaSize; orientation?: 'horizontal' | 'vertical'; speed?: string }>;
export declare const UiTabPanel: VueElement<{ value?: string; label?: string; disabled?: boolean }>;
export declare const UiToast: VueElement<Partial<Pick<UiToastElement, 'variant' | 'size' | 'title' | 'description' | 'duration' | 'dismissible'>>>;
export declare const UiToastStack: VueElement<Partial<Pick<UiToastStackElement, 'position' | 'mode'>>>;
export declare const UiToggle: VueElement<{ modelValue?: boolean; checked?: boolean; disabled?: boolean; required?: boolean; size?: SilicaSize; shape?: 'capsule' | 'rail'; labelPosition?: 'right' | 'left'; name?: string; value?: string; speed?: string }>;

declare module 'vue' {
  export interface GlobalComponents {
    'ui-accordion': typeof UiAccordion;
    'ui-accordion-item': typeof UiAccordionItem;
    'ui-button': typeof UiButton;
    'ui-card': typeof UiCard;
    'ui-carousel': typeof UiCarousel;
    'ui-carousel-slide': typeof UiCarouselSlide;
    'ui-checkbox': typeof UiCheckbox;
    'ui-dropdown': typeof UiDropdown;
    'ui-input': typeof UiInput;
    'ui-modal': typeof UiModal;
    'ui-modal-view': typeof UiModalView;
    'ui-radio': typeof UiRadio;
    'ui-radio-group': typeof UiRadioGroup;
    'ui-snackbar': typeof UiSnackbar;
    'ui-step': typeof UiStep;
    'ui-step-panel': typeof UiStepPanel;
    'ui-stepper': typeof UiStepper;
    'ui-tab-panel': typeof UiTabPanel;
    'ui-tabs': typeof UiTabs;
    'ui-toast': typeof UiToast;
    'ui-toast-stack': typeof UiToastStack;
    'ui-toggle': typeof UiToggle;
    UiAccordion: typeof UiAccordion;
    UiAccordionItem: typeof UiAccordionItem;
    UiButton: typeof UiButton;
    UiCard: typeof UiCard;
    UiCarousel: typeof UiCarousel;
    UiCarouselSlide: typeof UiCarouselSlide;
    UiCheckbox: typeof UiCheckbox;
    UiDropdown: typeof UiDropdown;
    UiInput: typeof UiInput;
    UiModal: typeof UiModal;
    UiModalView: typeof UiModalView;
    UiRadio: typeof UiRadio;
    UiRadioGroup: typeof UiRadioGroup;
    UiSnackbar: typeof UiSnackbar;
    UiStep: typeof UiStep;
    UiStepPanel: typeof UiStepPanel;
    UiStepper: typeof UiStepper;
    UiTabPanel: typeof UiTabPanel;
    UiTabs: typeof UiTabs;
    UiToast: typeof UiToast;
    UiToastStack: typeof UiToastStack;
    UiToggle: typeof UiToggle;
  }
}

export { registerAll, Snackbar, Toast };
export type {
  UiAccordionElement,
  UiAccordionItemElement,
  UiButtonElement,
  UiCardElement,
  UiCarouselElement,
  UiCheckboxElement,
  UiDropdownElement,
  UiInputElement,
  UiModalElement,
  UiRadioElement,
  UiRadioGroupElement,
  UiSnackbarElement,
  UiStepperElement,
  UiTabsElement,
  UiToastElement,
  UiToggleElement,
};
export default SilicaUI;
`;

const ANGULAR_DTS = `import type * as i0 from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';
import type { Snackbar, Toast, registerAll } from '../core.js';

export declare class UiInputValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: string | number | null | undefined): void;
  registerOnChange(fn: (value: string) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<UiInputValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    UiInputValueAccessor,
    'ui-input[formControlName],ui-input[formControl],ui-input[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class UiCheckboxValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: boolean | null | undefined): void;
  registerOnChange(fn: (value: boolean) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<UiCheckboxValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    UiCheckboxValueAccessor,
    'ui-checkbox[formControlName],ui-checkbox[formControl],ui-checkbox[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class UiRadioValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: string | null | undefined): void;
  registerOnChange(fn: (value: string) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<UiRadioValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    UiRadioValueAccessor,
    'ui-radio-group[formControlName],ui-radio-group[formControl],ui-radio-group[ngModel],ui-radio[formControlName],ui-radio[formControl],ui-radio[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class UiToggleValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: boolean | null | undefined): void;
  registerOnChange(fn: (value: boolean) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<UiToggleValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    UiToggleValueAccessor,
    'ui-toggle[formControlName],ui-toggle[formControl],ui-toggle[ngModel]',
    never,
    {},
    {},
    never,
    never,
    true,
    never
  >;
}

export declare class UiDropdownValueAccessor implements ControlValueAccessor {
  constructor(elementRef: i0.ElementRef<HTMLElement>, renderer: i0.Renderer2);
  writeValue(value: string | null | undefined): void;
  registerOnChange(fn: (value: string) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<UiDropdownValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    UiDropdownValueAccessor,
    'ui-dropdown[formControlName],ui-dropdown[formControl],ui-dropdown[ngModel]',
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
  typeof UiInputValueAccessor,
  typeof UiCheckboxValueAccessor,
  typeof UiRadioValueAccessor,
  typeof UiToggleValueAccessor,
  typeof UiDropdownValueAccessor,
];

export { registerAll, Snackbar, Toast };
`;

writeFileSync(resolve(outTypesDir, 'core.d.ts'), CORE_DTS, 'utf8');
writeFileSync(resolve(outTypesDir, 'index.d.ts'), "export * from './core.js';\n", 'utf8');
writeFileSync(resolve(outTypesDir, 'register.d.ts'), "export * from './core.js';\n", 'utf8');

const componentReexports = {
  'spatial-glass': ['SpatialGlassEngine', 'getSpatialGlassEngine', 'HTMLElementBase', 'isBrowser', 'prefersReducedMotion', 'getMotionSpeed', 'upgradeProperty', 'createSheet', 'applyStyles', 'parseCssColorToRGB', 'SPATIAL_GLASS_TOKENS', 'SPATIAL_VERTEX_SHADER', 'SPATIAL_GLSL_SDF'],
  accordion: ['UiAccordion', 'UiAccordionItem', 'defineAccordion', 'UiAccordionChangeDetail'],
  button: ['UiButton', 'defineButton'],
  card: ['UiCard', 'defineCard', 'UiCardClickDetail', 'UiCardSelectDetail'],
  carousel: ['UiCarousel', 'UiCarouselSlide', 'defineCarousel', 'UiCarouselChangeDetail'],
  checkbox: ['UiCheckbox', 'defineCheckbox', 'UiCheckboxChangeDetail'],
  dropdown: ['UiDropdown', 'defineDropdown', 'UiDropdownChangeDetail'],
  input: ['UiInput', 'defineInput', 'UiInputEventDetail', 'DEFAULT_ERROR_MESSAGES', 'DIAL_CODES'],
  modal: ['UiModal', 'UiModalView', 'defineModal', 'UiModalOpenDetail', 'UiModalCloseDetail', 'UiModalViewDetail', 'UiModalBlockedDetail'],
  radio: ['UiRadio', 'UiRadioGroup', 'defineRadio', 'UiRadioChangeDetail'],
  snackbar: ['UiSnackbar', 'Snackbar', 'defineSnackbar', 'UiSnackbarEventDetail'],
  stepper: ['UiStepper', 'UiStep', 'UiStepPanel', 'defineStepper', 'UiStepChangeDetail', 'UiStepBlockedDetail', 'UiCompleteDetail', 'UiStepUpdateDetail'],
  tabs: ['UiTabs', 'UiTabPanel', 'defineTabs', 'UiTabsChangeDetail'],
  toast: ['UiToast', 'UiToastStack', 'Toast', 'defineToast', 'UiToastEventDetail'],
  toggle: ['UiToggle', 'defineToggle', 'UiToggleChangeDetail'],
};

for (const [entry, symbols] of Object.entries(componentReexports)) {
  const typeNames = symbols.filter((s) => s.endsWith('Detail'));
  const valueNames = symbols.filter((s) => !s.endsWith('Detail'));
  const lines = [`export { ${valueNames.join(', ')} } from './core.js';`];
  if (typeNames.length) {
    lines.push(`export type { ${typeNames.join(', ')} } from './core.js';`);
  }
  lines.push('');
  writeFileSync(resolve(outTypesDir, `${entry}.d.ts`), lines.join('\n'), 'utf8');
}

writeFileSync(resolve(adaptersTypesDir, 'react.d.ts'), REACT_DTS, 'utf8');
writeFileSync(resolve(adaptersTypesDir, 'vue.d.ts'), VUE_DTS, 'utf8');
writeFileSync(resolve(adaptersTypesDir, 'angular.d.ts'), ANGULAR_DTS, 'utf8');

console.log('Emitted TypeScript declarations to dist/types/');
