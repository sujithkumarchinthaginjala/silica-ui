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
export interface SilTextareaChangeDetail { value: string; length: number }
export interface SilLoginSubmitDetail { mode: 'login' | 'register'; email: string; password: string; remember?: boolean; name?: string; terms?: boolean }
export interface SilLoginRecoverDetail { email: string }
export interface SilLoginModeChangeDetail { mode: 'login' | 'register' }
export interface SilReasoningToggleDetail { open: boolean }
export interface SilToolToggleDetail { open: boolean }
export interface SilToolActionDetail { name: string; input: unknown }
export interface SilMessageActionDetail { action: 'copy' | 'regenerate' | 'like' | 'dislike'; from: string; content: string; liked: string }
export interface SilPromptSubmitDetail { value: string; model: string; attachments: Array<{ name: string; size?: number; file?: File }> }
export interface SilPromptModelChangeDetail { model: string }
export interface SilSuggestionSelectDetail { label: string; prompt: string }

// ============================================================================
// Custom Element Classes
// ============================================================================

export declare class SilAccordionItem extends HTMLElement {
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
  speed: string;
  readonly items: SilAccordionItem[];
}

export declare class SilButton extends HTMLElement {
  size?: SilicaSize;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  icon?: boolean;
  type?: 'button' | 'submit' | 'reset';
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
  tilt: 'on' | 'off';
  cardId: string;
  speed: string;
  pulseSweep(): void;
}

export declare class SilCarouselSlide extends HTMLElement {}

export declare class SilCarousel extends HTMLElement {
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

export declare class SilCheckbox extends HTMLElement {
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

export declare class SilSelect extends HTMLElement {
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

export declare class SilInput extends HTMLElement {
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

export declare class SilDialogView extends HTMLElement {
  name?: string;
}

export declare class SilDialog extends HTMLElement {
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

export declare class SilRadio extends HTMLElement {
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
  show(options: { message: string; variant?: 'info' | 'success' | 'warning' | 'error'; duration?: number; size?: SilicaSize; position?: 'bottom-center' | 'bottom-left' } | string): SilSnackbar;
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
  speed: string;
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
  speed?: string;
}

export declare class SilToast extends HTMLElement {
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

export declare class SilToastStack extends HTMLElement {
  position: 'top-right' | 'bottom-right' | 'top-center' | 'bottom-left';
  mode: 'deck' | 'expanded';
  show(options: Record<string, unknown>): SilToast;
  dismissAll(): void;
  relayout(): void;
}

export declare const Toast: {
  show(options: { title: string; description?: string; variant?: 'info' | 'success' | 'warning' | 'error'; duration?: number; size?: SilicaSize } | string): SilToast;
  info(title: string, description?: string): SilToast;
  success(title: string, description?: string): SilToast;
  warning(title: string, description?: string): SilToast;
  error(title: string, description?: string): SilToast;
  promise<T>(promiseOrFn: Promise<T> | (() => Promise<T>), messages: { pending: string | Record<string, unknown>; resolved: string | ((val: T) => Record<string, unknown>); error: string | ((err: unknown) => Record<string, unknown>) }): Promise<T>;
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
  readonly form: HTMLFormElement | null;
  readonly validity: ValidityState | undefined;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message?: string): void;
  toggle(trigger?: string): void;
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
}

export declare class SilCommandItem extends HTMLElement {
  value: string;
  shortcut: string;
  disabled: boolean;
}

export declare class SilCommand extends HTMLElement {
  label: string;
  placeholder: string;
  emptyText: string;
  items: Array<{ value: string; label: string; shortcut?: string; disabled?: boolean }>;
}

export declare class SilDrawer extends HTMLElement {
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

export declare class SilAvatar extends HTMLElement {}

export declare class SilAvatarGroup extends HTMLElement {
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

export declare class SilBreadcrumbItem extends HTMLElement {}

export declare class SilBreadcrumb extends HTMLElement {
  items: Array<string | { value?: string; label: string; current?: boolean }> | null;
}

export declare class SilCombobox extends HTMLElement {
  static formAssociated: true;
  name: string;
  value: string;
  options: Array<string | { value: string; label: string }>;
  disabled: boolean;
}

export declare class SilFooter extends HTMLElement {}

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
  models: Array<string | { value?: string; label?: string }>;
  attachments: Array<string | { kind?: 'file' | 'paste'; name?: string; content?: string; lines?: number; chars?: number; size?: number; file?: File }>;
  allowAttachments: boolean;
  pasteThreshold: number;
  disabled: boolean;
  maxlength: string;
  submitLabel: string;
  stopLabel: string;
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

export declare class SilLogin extends HTMLElement {
  mode: 'login' | 'register';
  allowRegister: boolean;
  loginTitle: string;
  loginAccent: string;
  registerTitle: string;
  registerAccent: string;
  loginIntro: string;
  registerIntro: string;
  loginButtonLabel: string;
  registerButtonLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  rememberLabel: string;
  showRemember: boolean;
  forgotLabel: string;
  showForgot: boolean;
  termsLabel: string;
  termsSummary: string;
  termsDetail: string;
  showStrength: boolean;
  minPasswordLength: number;
  requiredIndicator: string;
  footnote: string;
  loading: boolean;
  disabled: boolean;
  status: string;
  statusVariant: 'neutral' | 'success' | 'error' | string;
  demoPreview: boolean;
  setStatus(message?: string, variant?: string): void;
  setFieldError(name: string, message?: string, targetMode?: 'login' | 'register'): void;
  clearErrors(): void;
  clearPasswords(): void;
  submit(): void;
  reset(): void;
}

export declare class SilHeader extends HTMLElement {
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
  static formAssociated: true;
  length: number;
  value: string;
  name: string;
  disabled: boolean;
  clear(): void;
}

export declare class SilResizable extends HTMLElement {
  min: number;
  max: number;
  value: number;
}

export declare class SilRingChart extends HTMLElement {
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
  readonly 'sil-login': typeof SilLogin;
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
export declare function defineResizable(): void;
export declare function defineRingChart(): void;
export declare function ensureElementDefined(tagName: keyof typeof SILICA_ELEMENTS | string): boolean;
export declare function registerAll(): string[];

declare global {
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
    'sil-login': SilLogin;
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
  SilLogin as SilLoginElement,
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
  SilResizable as SilResizableElement,
  SilRingChart as SilRingChartElement,
  SilAccordionChangeDetail,
  SilCardClickDetail,
  SilCardSelectDetail,
  SilCarouselChangeDetail,
  SilCheckboxChangeDetail,
  SilSelectChangeDetail,
  SilInputEventDetail,
  SilDialogBlockedDetail,
  SilDialogCloseDetail,
  SilDialogOpenDetail,
  SilDialogViewDetail,
  SilRadioChangeDetail,
  SilSnackbarEventDetail,
  SilStepBlockedDetail,
  SilStepChangeDetail,
  SilCompleteDetail,
  SilStepUpdateDetail,
  SilTabsChangeDetail,
  SilTableColumn,
  SilTableSortDetail,
  SilTableSelectDetail,
  SilTablePageDetail,
  SilTableFilterDetail,
  SilTableRowClickDetail,
  SilToastEventDetail,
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
  speed?: string | number;
  onSilAccordionChange?: (e: CustomEvent<SilAccordionChangeDetail>) => void;
  onChange?: (e: CustomEvent<SilAccordionChangeDetail>) => void;
}>;

export declare const SilAccordionItem: SilicaComponent<SilAccordionItemElement, {
  open?: boolean;
  heading?: string;
  meta?: string;
  disabled?: boolean;
  value?: string;
}>;

export declare const SilButton: SilicaComponent<SilButtonElement, {
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}>;

export declare const SilCard: SilicaComponent<SilCardElement, {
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
  onSilCardClick?: (e: CustomEvent<SilCardClickDetail>) => void;
  onSilCardSelect?: (e: CustomEvent<SilCardSelectDetail>) => void;
}>;

export declare const SilCarousel: SilicaComponent<SilCarouselElement, {
  index?: number;
  size?: SilicaSize;
  loop?: boolean;
  autoplay?: boolean;
  interval?: number;
  speed?: string | number;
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
  speed?: string | number;
  onSilCheckboxChange?: (e: CustomEvent<SilCheckboxChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const SilSelect: SilicaComponent<SilSelectElement, {
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  speed?: string | number;
  fillDirection?: 'vertical' | 'horizontal';
  stamp?: 'on' | 'off';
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
  onInput?: (e: CustomEvent<SilInputEventDetail>) => void;
  onChange?: (e: CustomEvent<SilInputEventDetail>) => void;
}>;

export declare const SilDialog: SilicaComponent<SilDialogElement, {
  open?: boolean;
  view?: string;
  size?: SilicaSize;
  placement?: 'center' | 'sheet';
  tone?: '' | 'success' | 'warning' | 'danger';
  persistent?: boolean;
  speed?: string | number;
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
  speed?: string | number;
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
  speed?: string | number;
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
}>;

export declare const SilStepPanel: SilicaComponent<SilStepPanelElement, { stepId?: string }>;

export declare const SilTabs: SilicaComponent<SilTabsElement, {
  value?: string;
  size?: SilicaSize;
  orientation?: 'horizontal' | 'vertical';
  speed?: string | number;
  onChange?: (e: CustomEvent<SilTabsChangeDetail>) => void;
}>;

export declare const SilTabPanel: SilicaComponent<SilTabPanelElement, {
  value?: string;
  label?: string;
  disabled?: boolean;
}>;

export declare const SilToast: SilicaComponent<SilToastElement, {
  variant?: 'info' | 'success' | 'warning' | 'error';
  size?: SilicaSize;
  title?: string;
  description?: string;
  duration?: number;
  dismissible?: boolean;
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
  size?: SilicaSize;
  shape?: 'capsule' | 'rail';
  labelPosition?: 'right' | 'left';
  name?: string;
  value?: string;
  speed?: string | number;
  onSilSwitchChange?: (e: CustomEvent<SilSwitchChangeDetail>) => void;
  onChange?: (e: Event) => void;
}>;

export declare const SilAlert: SilicaComponent<SilAlertElement, { variant?: 'info' | 'success' | 'warning' | 'danger'; title?: string; description?: string; dismissible?: boolean }>;
export declare const SilBadge: SilicaComponent<SilBadgeElement, { variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'; size?: SilicaSize }>;
export declare const SilCommand: SilicaComponent<SilCommandElement, { label?: string; placeholder?: string; emptyText?: string; items?: unknown[] }>;
export declare const SilCommandItem: SilicaComponent<SilCommandItemElement, { value?: string; shortcut?: string; disabled?: boolean }>;
export declare const SilDrawer: SilicaComponent<SilDrawerElement, { open?: boolean; placement?: 'right' | 'left' | 'bottom'; heading?: string; description?: string; persistent?: boolean }>;
export declare const SilEmpty: SilicaComponent<SilEmptyElement, { heading?: string; description?: string }>;
export declare const SilFilePicker: SilicaComponent<SilFilePickerElement, { name?: string; accept?: string; multiple?: boolean; maxFiles?: number; maxSize?: number; heading?: string; helper?: string; buttonLabel?: string; disabled?: boolean }>;
export declare const SilLoader: SilicaComponent<SilLoaderElement, { size?: SilicaSize; variant?: 'inline' | 'panel' | 'card'; label?: string; description?: string }>;
export declare const SilNumberField: SilicaComponent<SilNumberFieldElement, { name?: string; value?: number; min?: number; max?: number; step?: number; size?: SilicaSize; label?: string; helper?: string; disabled?: boolean; readonly?: boolean }>;
export declare const SilProgress: SilicaComponent<SilProgressElement, { value?: number; max?: number; label?: string; showValue?: boolean; indeterminate?: boolean; variant?: 'bar' | 'contour' }>;
export declare const SilSkeleton: SilicaComponent<SilSkeletonElement, { variant?: 'profile' | 'table' | 'line' | 'block'; rows?: number; revealed?: boolean }>;
export declare const SilSlider: SilicaComponent<SilSliderElement, { name?: string; value?: number; min?: number; max?: number; step?: number; unit?: string; label?: string; helper?: string; showOutput?: boolean; disabled?: boolean }>;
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
}>;
export declare const SilTagInput: SilicaComponent<SilTagInputElement, { name?: string; value?: string; tags?: string[]; label?: string; placeholder?: string; helper?: string; max?: number; disabled?: boolean }>;
export declare const SilTextarea: SilicaComponent<SilTextareaElement, { name?: string; value?: string; label?: string; placeholder?: string; helper?: string; error?: string; rows?: number; maxlength?: number; showCount?: boolean; disabled?: boolean; readonly?: boolean; required?: boolean }>;
export declare const SilTooltip: SilicaComponent<SilTooltipElement, { text?: string; placement?: 'top' | 'bottom' | 'left' | 'right'; open?: boolean; disabled?: boolean }>;
export declare const SilActivityGrid: SilicaComponent<SilActivityGridElement, { title?: string; subtitle?: string; month?: string; values?: number[] }>;
export declare const SilAvatar: SilicaComponent<SilAvatarElement, { name?: string; initials?: string; src?: string; tone?: string }>;
export declare const SilAvatarGroup: SilicaComponent<SilAvatarGroupElement, { heading?: string; caption?: string; overflow?: number; expanded?: boolean }>;
export declare const SilBarChart: SilicaComponent<SilBarChartElement, { title?: string; subtitle?: string; target?: number; targetLabel?: string; note?: string; items?: unknown[] }>;
export declare const SilBreadcrumb: SilicaComponent<SilBreadcrumbElement, { items?: unknown[] }>;
export declare const SilBreadcrumbItem: SilicaComponent<SilBreadcrumbItemElement, { value?: string; href?: string; current?: boolean }>;
export declare const SilCombobox: SilicaComponent<SilComboboxElement, { name?: string; label?: string; placeholder?: string; value?: string; helper?: string; emptyText?: string; options?: unknown[]; disabled?: boolean }>;
export declare const SilFooter: SilicaComponent<SilFooterElement, { headline?: string; wordmark?: string; tagline?: string; copyright?: string; note?: string; topLabel?: string }>;
export declare const SilHeader: SilicaComponent<SilHeaderElement, { brand?: string; active?: string; context?: string; meta?: string; items?: unknown[] }>;
export declare const SilLogin: SilicaComponent<SilLoginElement, { mode?: 'login' | 'register'; allowRegister?: boolean; loginTitle?: string; loginAccent?: string; registerTitle?: string; registerAccent?: string; loginIntro?: string; registerIntro?: string; loginButtonLabel?: string; registerButtonLabel?: string; nameLabel?: string; namePlaceholder?: string; emailLabel?: string; emailPlaceholder?: string; passwordLabel?: string; rememberLabel?: string; showRemember?: boolean; forgotLabel?: string; showForgot?: boolean; termsLabel?: string; termsSummary?: string; termsDetail?: string; showStrength?: boolean; minPasswordLength?: number; requiredIndicator?: string; footnote?: string; loading?: boolean; disabled?: boolean; status?: string; statusVariant?: string; demoPreview?: boolean }>;
export declare const SilConversation: SilicaComponent<SilConversationElement, { sessionTitle?: string; sessionSubtitle?: string; showHeader?: boolean; showReset?: boolean; resetLabel?: string; busy?: boolean; messages?: unknown[]; emptyTitle?: string; emptyDescription?: string; suggestions?: unknown[]; autoScroll?: boolean; scrollButtonLabel?: string }>;
export declare const SilMessage: SilicaComponent<SilMessageElement, { from?: 'user' | 'assistant' | 'system'; author?: string; timestamp?: string; model?: string; content?: string; markdown?: string; attachments?: unknown[]; sources?: unknown[]; streaming?: boolean; showActions?: boolean; showAvatar?: boolean; editable?: boolean; liked?: 'up' | 'down' | '' }>;
export declare const SilPromptInput: SilicaComponent<SilPromptInputElement, { value?: string; placeholder?: string; status?: 'idle' | 'submitted' | 'streaming' | 'error'; model?: string; models?: unknown[]; attachments?: unknown[]; allowAttachments?: boolean; pasteThreshold?: number; disabled?: boolean; maxlength?: string; submitLabel?: string; stopLabel?: string }>;
export declare const SilReasoning: SilicaComponent<SilReasoningElement, { open?: boolean; streaming?: boolean; duration?: string; label?: string; text?: string; autoCollapse?: boolean; steps?: unknown[] }>;
export declare const SilToolCall: SilicaComponent<SilToolCallElement, { name?: string; title?: string; status?: string; variant?: string; duration?: string; input?: unknown; output?: unknown; error?: string; reason?: string; open?: boolean; approveLabel?: string; denyLabel?: string }>;
export declare const SilNavigationMenu: SilicaComponent<SilNavigationMenuElement, { label?: string; brand?: string; brandHref?: string; active?: string; trigger?: 'click' | 'hover'; items?: unknown[] }>;
export declare const SilNavigationItem: SilicaComponent<SilNavigationItemElement, { label?: string; value?: string; href?: string; icon?: string; layout?: 'featured' | 'grid' | 'list'; active?: boolean; links?: unknown[] }>;
export declare const SilNavigationLink: SilicaComponent<SilNavigationLinkElement, { title?: string; description?: string; href?: string; value?: string; icon?: string; badge?: string; featured?: boolean; active?: boolean }>;
export declare const SilIcon: SilicaComponent<SilIconElement, { name?: string; size?: SilicaSize | string; strokeWidth?: number; label?: string; tile?: boolean }>;
export declare const SilInputGroup: SilicaComponent<SilInputGroupElement, { name?: string; label?: string; prefix?: string; value?: string; placeholder?: string; actionLabel?: string; pattern?: string; helper?: string; disabled?: boolean; required?: boolean }>;
export declare const SilLineChart: SilicaComponent<SilLineChartElement, { title?: string; subtitle?: string; unit?: string; period?: string; series?: Record<string, unknown> }>;
export declare const SilOtp: SilicaComponent<SilOtpElement, { name?: string; value?: string; length?: number; label?: string; helper?: string; disabled?: boolean; required?: boolean }>;
export declare const SilResizable: SilicaComponent<SilResizableElement, { value?: number; min?: number; max?: number; label?: string }>;
export declare const SilRingChart: SilicaComponent<SilRingChartElement, { title?: string; subtitle?: string; totalLabel?: string; centerValue?: string; centerUnit?: string; centerCaption?: string; segments?: unknown[] }>;

export { Snackbar, Toast, registerAll, registerIcons, setIconResolver };
`;

const VUE_DTS = `import type { DefineComponent, Plugin } from 'vue';
import type {
  SilicaSize,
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
  SilLogin as SilLoginElement,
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
  SilResizable as SilResizableElement,
  SilRingChart as SilRingChartElement,
} from '../core.js';

export declare const SilicaUI: Plugin;

type VueElement<P = Record<string, unknown>> = DefineComponent<P>;

export declare const SilAccordion: VueElement<Partial<Pick<SilAccordionElement, 'variant' | 'size' | 'multiple' | 'speed'>>>;
export declare const SilAccordionItem: VueElement<Partial<Pick<SilAccordionItemElement, 'open' | 'disabled' | 'value' | 'heading' | 'meta'>>>;
export declare const SilButton: VueElement<{ size?: SilicaSize; variant?: 'default' | 'accent'; loading?: boolean; disabled?: boolean; type?: 'button' | 'submit' | 'reset' }>;
export declare const SilCard: VueElement<Partial<Pick<SilCardElement, 'variant' | 'tone' | 'orientation' | 'padding' | 'interactive' | 'selectable' | 'selected' | 'disabled' | 'loading' | 'tilt' | 'cardId' | 'speed'>>>;
export declare const SilCarousel: VueElement<{ modelValue?: number; index?: number; size?: SilicaSize; loop?: boolean; autoplay?: boolean; interval?: number; speed?: string; label?: string }>;
export declare const SilCarouselSlide: VueElement<{}>;
export declare const SilCheckbox: VueElement<{ modelValue?: boolean; checked?: boolean; indeterminate?: boolean; disabled?: boolean; required?: boolean; name?: string; value?: string; size?: SilicaSize; variant?: 'default' | 'card'; label?: string; badge?: string; description?: string; error?: string; speed?: string }>;
export declare const SilSelect: VueElement<{ onChange?: (event: CustomEvent<SilSelectChangeDetail>) => void; 'onUpdate:modelValue'?: (value: string) => void; modelValue?: string; value?: string; size?: SilicaSize; variant?: 'default' | 'accent'; placeholder?: string; disabled?: boolean; speed?: string; fillDirection?: 'vertical' | 'horizontal'; stamp?: 'on' | 'off' }>;
export declare const SilInput: VueElement<{ modelValue?: string; value?: string; type?: SilInputElement['type']; name?: string; label?: string; placeholder?: string; helper?: string; size?: SilicaSize; speed?: string; dialCode?: string; required?: boolean; disabled?: boolean; readonly?: boolean; clearable?: boolean; error?: string }>;
export declare const SilDialog: VueElement<Partial<Pick<SilDialogElement, 'open' | 'size' | 'placement' | 'tone' | 'view' | 'persistent' | 'speed'>>>;
export declare const SilDialogView: VueElement<{ name?: string }>;
export declare const SilRadio: VueElement<{ modelValue?: boolean; value?: string; label?: string; description?: string; badge?: string; checked?: boolean; disabled?: boolean; collapsible?: boolean; size?: SilicaSize; variant?: 'default' | 'card'; name?: string }>;
export declare const SilRadioGroup: VueElement<{ modelValue?: string; name?: string; value?: string; label?: string; hint?: string; error?: string; required?: boolean; disabled?: boolean; orientation?: 'vertical' | 'horizontal'; size?: SilicaSize; variant?: 'default' | 'cards' }>;
export declare const SilSnackbar: VueElement<Partial<Pick<SilSnackbarElement, 'position' | 'variant' | 'size' | 'message' | 'duration' | 'open'>>>;
export declare const SilStepper: VueElement<Partial<Pick<SilStepperElement, 'active' | 'orientation' | 'layout' | 'size' | 'linear' | 'speed' | 'label' | 'disabled'>>>;
export declare const SilStep: VueElement<Partial<Pick<SilStepElement, 'status' | 'label' | 'description' | 'stepId' | 'disabled' | 'error' | 'completed'>>>;
export declare const SilStepPanel: VueElement<{ stepId?: string }>;
export declare const SilTabs: VueElement<{ modelValue?: string; value?: string; size?: SilicaSize; orientation?: 'horizontal' | 'vertical'; speed?: string }>;
export declare const SilTabPanel: VueElement<{ value?: string; label?: string; disabled?: boolean }>;
export declare const SilToast: VueElement<Partial<Pick<SilToastElement, 'variant' | 'size' | 'title' | 'description' | 'duration' | 'dismissible'>>>;
export declare const SilToastStack: VueElement<Partial<Pick<SilToastStackElement, 'position' | 'mode'>>>;
export declare const SilSwitch: VueElement<{ modelValue?: boolean; checked?: boolean; disabled?: boolean; required?: boolean; size?: SilicaSize; shape?: 'capsule' | 'rail'; labelPosition?: 'right' | 'left'; name?: string; value?: string; speed?: string }>;
export declare const SilAlert: VueElement<Partial<Pick<SilAlertElement, 'variant' | 'title' | 'description' | 'dismissible'>>>;
export declare const SilBadge: VueElement<Partial<Pick<SilBadgeElement, 'variant' | 'size'>>>;
export declare const SilCommand: VueElement<Partial<Pick<SilCommandElement, 'label' | 'placeholder' | 'emptyText' | 'items'>>>;
export declare const SilCommandItem: VueElement<Partial<Pick<SilCommandItemElement, 'value' | 'shortcut' | 'disabled'>>>;
export declare const SilDrawer: VueElement<Partial<Pick<SilDrawerElement, 'open' | 'placement' | 'heading' | 'description' | 'persistent'>>>;
export declare const SilEmpty: VueElement<Partial<Pick<SilEmptyElement, 'heading' | 'description'>>>;
export declare const SilFilePicker: VueElement<Partial<Pick<SilFilePickerElement, 'name' | 'accept' | 'multiple' | 'maxFiles' | 'maxSize' | 'heading' | 'helper' | 'buttonLabel' | 'disabled'>>>;
export declare const SilLoader: VueElement<Partial<Pick<SilLoaderElement, 'size' | 'variant' | 'label' | 'description'>>>;
export declare const SilNumberField: VueElement<{ modelValue?: number; value?: number; min?: number; max?: number; step?: number; size?: SilicaSize; label?: string; helper?: string; disabled?: boolean; readonly?: boolean }>;
export declare const SilProgress: VueElement<Partial<Pick<SilProgressElement, 'value' | 'max' | 'label' | 'showValue' | 'indeterminate' | 'variant'>>>;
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
export declare const SilBreadcrumb: VueElement<Partial<Pick<SilBreadcrumbElement, 'items'>>>;
export declare const SilBreadcrumbItem: VueElement<{ value?: string; href?: string; current?: boolean }>;
export declare const SilCombobox: VueElement<{ modelValue?: string; value?: string; options?: unknown[]; label?: string; placeholder?: string; disabled?: boolean }>;
export declare const SilFooter: VueElement<{ headline?: string; wordmark?: string; tagline?: string; copyright?: string; note?: string; topLabel?: string }>;
export declare const SilHeader: VueElement<Partial<Pick<SilHeaderElement, 'brand' | 'active' | 'items'>>>;
export declare const SilLogin: VueElement<Partial<Pick<SilLoginElement, 'mode' | 'allowRegister' | 'requiredIndicator' | 'loading' | 'disabled' | 'status' | 'statusVariant'>>>;
export declare const SilConversation: VueElement<Partial<Pick<SilConversationElement, 'sessionTitle' | 'sessionSubtitle' | 'showHeader' | 'showReset' | 'busy' | 'messages' | 'emptyTitle' | 'emptyDescription' | 'suggestions' | 'autoScroll' | 'scrollButtonLabel'>>>;
export declare const SilMessage: VueElement<Partial<Pick<SilMessageElement, 'from' | 'author' | 'timestamp' | 'model' | 'content' | 'markdown' | 'attachments' | 'sources' | 'streaming' | 'showActions' | 'showAvatar' | 'editable' | 'liked'>>>;
export declare const SilPromptInput: VueElement<{ modelValue?: string } & Partial<Pick<SilPromptInputElement, 'value' | 'placeholder' | 'status' | 'model' | 'models' | 'allowAttachments' | 'pasteThreshold' | 'disabled'>>>;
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
    'sil-login': typeof SilLogin;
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
    SilLogin: typeof SilLogin;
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

CORE_DTS += '\nexport declare const defineDialog: typeof defineModal;\nexport declare const defineSwitch: typeof defineToggle;\nexport declare const defineSelect: typeof defineDropdown;\n';
writeFileSync(resolve(outTypesDir, 'core.d.ts'), CORE_DTS, 'utf8');
writeFileSync(resolve(outTypesDir, 'index.d.ts'), "export * from './core.js';\n", 'utf8');
writeFileSync(resolve(outTypesDir, 'register.d.ts'), "export * from './core.js';\n", 'utf8');
mkdirSync(resolve(outTypesDir, 'register'), { recursive: true });

const componentReexports = {
  'spatial-glass': ['SpatialGlassEngine', 'getSpatialGlassEngine', 'HTMLElementBase', 'isBrowser', 'prefersReducedMotion', 'getMotionSpeed', 'upgradeProperty', 'createSheet', 'applyStyles', 'parseCssColorToRGB', 'SPATIAL_GLASS_TOKENS', 'SPATIAL_VERTEX_SHADER', 'SPATIAL_GLSL_SDF'],
  icons: ['registerIcons', 'setIconResolver', 'getIconDefinition', 'listRegisteredIcons', 'renderIconSvg'],
  icon: ['SilIcon', 'defineIcon', 'registerIcons', 'setIconResolver'],
  accordion: ['SilAccordion', 'SilAccordionItem', 'defineAccordion', 'SilAccordionChangeDetail'],
  button: ['SilButton', 'defineButton'],
  card: ['SilCard', 'defineCard', 'SilCardClickDetail', 'SilCardSelectDetail'],
  carousel: ['SilCarousel', 'SilCarouselSlide', 'defineCarousel', 'SilCarouselChangeDetail'],
  checkbox: ['SilCheckbox', 'defineCheckbox', 'SilCheckboxChangeDetail'],
  dropdown: ['SilSelect', 'defineDropdown', 'defineSelect', 'SilSelectChangeDetail'],
  input: ['SilInput', 'defineInput', 'SilInputEventDetail', 'DEFAULT_ERROR_MESSAGES', 'DIAL_CODES'],
  modal: ['SilDialog', 'SilDialogView', 'defineModal', 'defineDialog', 'SilDialogOpenDetail', 'SilDialogCloseDetail', 'SilDialogViewDetail', 'SilDialogBlockedDetail'],
  radio: ['SilRadio', 'SilRadioGroup', 'defineRadio', 'SilRadioChangeDetail'],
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
  'tag-input': ['SilTagInput', 'defineTagInput', 'SilTagChangeDetail'],
  textarea: ['SilTextarea', 'defineTextarea', 'SilTextareaChangeDetail'],
  tooltip: ['SilTooltip', 'defineTooltip'],
  'activity-grid': ['SilActivityGrid', 'defineActivityGrid'],
  avatar: ['SilAvatar', 'SilAvatarGroup', 'defineAvatar', 'defineAvatarGroup'],
  'bar-chart': ['SilBarChart', 'defineBarChart'],
  breadcrumb: ['SilBreadcrumb', 'SilBreadcrumbItem', 'defineBreadcrumb', 'defineBreadcrumbItem'],
  combobox: ['SilCombobox', 'defineCombobox'],
  footer: ['SilFooter', 'defineFooter'],
  header: ['SilHeader', 'defineHeader'],
  login: ['SilLogin', 'defineLogin'],
  conversation: ['SilConversation', 'defineConversation'],
  message: ['SilMessage', 'defineMessage'],
  'prompt-input': ['SilPromptInput', 'definePromptInput'],
  reasoning: ['SilReasoning', 'defineReasoning'],
  'tool-call': ['SilToolCall', 'defineToolCall'],
  'navigation-menu': ['SilNavigationMenu', 'SilNavigationItem', 'SilNavigationLink', 'defineNavigationMenu', 'defineNavigationItem', 'defineNavigationLink'],
  'input-group': ['SilInputGroup', 'defineInputGroup'],
  'line-chart': ['SilLineChart', 'defineLineChart'],
  otp: ['SilOtp', 'defineOtp'],
  resizable: ['SilResizable', 'defineResizable'],
  'ring-chart': ['SilRingChart', 'defineRingChart'],
};

for (const [entry, symbols] of Object.entries(componentReexports)) {
  if (entry !== 'spatial-glass' && entry !== 'icons') {
    writeFileSync(resolve(outTypesDir, 'register', `${entry}.d.ts`), 'export {};\n', 'utf8');
  }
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

for (const [alias, original] of Object.entries({dialog:'modal', switch:'toggle', select:'dropdown'})) {
  writeFileSync(resolve(outTypesDir, alias + '.d.ts'), "export * from './" + original + ".js';\n");
  writeFileSync(resolve(outTypesDir, 'register', alias + '.d.ts'), 'export {};\n');
}
