const size = ['sm', 'md', 'lg'];
const variant = ['default', 'accent'];
const types = ['text', 'email', 'password', 'search', 'number', 'tel', 'url', 'date', 'time', 'textarea'];
const options = '<option value="staging">Staging</option><option value="production">Production</option><option value="archive" disabled>Archive</option>';
const panels = '<ui-tab-panel value="summary" label="Summary">Release readiness and rollout scope.</ui-tab-panel><ui-tab-panel value="activity" label="Activity">Preflight passed at 10:42 UTC.</ui-tab-panel>';

export const catalog = {
  button: {
    lead: 'Give a deliberate action a tactile press and a refractive ripple.',
    use: 'Approve a request, save a draft, or start an operation.',
    avoid: 'Use a link for navigation to another URL.',
    fields: { size, variant, loading: false, disabled: false },
    defaults: { size: 'md', variant: 'accent' }, children: 'Approve release',
    anatomy: 'The native button wraps a slotted label and an optional loading spinner.',
    keyboard: 'Tab focuses an enabled button. Enter and Space activate it. Loading disables activation.',
    events: 'click — native activation. Read the action from the element or application state.',
    methods: 'Uses inherited HTMLElement methods. Form submission through the host is not implemented.',
    attributes: [['type','button, submit, reset','button','Sets the internal button type.']],
    recipes: [
      ['Approve a review','An accent action gives the reviewer a clear decision.', '<ui-button variant="accent">Approve review</ui-button>'],
      ['Retry a sync','A compact action fits inline with a failed sync.', '<ui-button size="sm">Retry sync</ui-button>']
    ]
  },
  dropdown: {
    lead: 'Choose one value from a compact list with a staged opening animation.',
    use: 'Filter deployments or select an environment from a known set.',
    avoid: 'Use a search field for free text or a checkbox group for multiple selections.',
    fields: { size, variant, value: ['','staging','production'], stamp: ['on','off'], 'fill-direction': ['vertical','horizontal'], disabled: false },
    defaults: { size:'md', variant:'default' }, base: { placeholder:'Select environment' }, children: options,
    anatomy: 'The trigger shows the current choice. The listbox mirrors the supplied option elements.',
    keyboard: 'Enter, Space, or an arrow opens the list. Arrows, Home, and End move among enabled options. Enter selects and Escape closes.',
    events: 'change — detail contains value and label.',
    methods: 'open(), close(), toggle() control the menu. The value property reflects the selected value.',
    attributes: [['placeholder','text','Select option','Label before selection.'],['speed','positive multiplier or slow, normal, fast','CSS or 0.8','Controls selection and menu timing.']],
    note: 'Fill direction configures the water layer, which is hidden in the transparent palette.',
    recipes: [
      ['Review priority','A preselected value keeps the triage queue moving.', '<ui-dropdown value="normal"><option value="normal">Normal priority</option><option value="urgent">Urgent review</option></ui-dropdown>'],
      ['Workspace switcher','Option metadata distinguishes team and personal spaces.', '<ui-dropdown placeholder="Choose workspace"><option value="atlas" data-meta="Team">Atlas</option><option value="draft" data-meta="Personal">Drafts</option></ui-dropdown>']
    ]
  },
  tabs: {
    lead: 'Move between related views with a sliding optical lens.',
    use: 'Organize related panels within one page or switch a compact time range.',
    avoid: 'Use navigation links when each destination needs its own URL.',
    fields: { size, orientation: ['horizontal','vertical'], value:['summary','activity'] },
    defaults: {size:'md'}, children: panels,
    anatomy: 'A tablist holds the buttons and lens. Direct ui-tab-panel children supply labels, values, and panel content.',
    keyboard: 'Use horizontal or vertical arrows according to orientation. Home and End move to the first and last enabled tabs.',
    events: 'change — detail contains value, label, and index. Setting value in code is silent.',
    methods: 'Read or set the value property to inspect or select a panel.',
    attributes: [['speed','positive multiplier or slow, normal, fast','CSS or 0.8','Lens and panel timing.'],['ui-tab-panel: label, value, disabled','text, text, boolean','Tab N, tab-N, false','Labels and identifies a panel or disables its tab.']],
    recipes: [
      ['Reporting interval','Empty panels create a compact segmented selector.', '<ui-tabs size="sm" value="week"><ui-tab-panel label="Day" value="day"></ui-tab-panel><ui-tab-panel label="Week" value="week"></ui-tab-panel></ui-tabs>'],
      ['Policy settings','Vertical tabs keep related policy sections together.', '<ui-tabs orientation="vertical"><ui-tab-panel value="access" label="Access">Administrators approve membership.</ui-tab-panel><ui-tab-panel value="retention" label="Retention">Audit records are retained for 90 days.</ui-tab-panel></ui-tabs>']
    ]
  },
  input: {
    lead: 'Collect validated form values with native submission and optical focus feedback.',
    use: 'Collect a release name, scheduled date, password, or contact detail.',
    avoid: 'Use a dropdown for a short fixed list of choices.',
    fields: { size, type: types, required:false, readonly:false, disabled:false, clearable:false, 'show-count':false, error:['','This value needs review.'],
      'show-strength':false, 'require-upper':false, 'require-lower':false, 'require-symbol':false, 'require-number':false,
      'dial-code':['','+91','+1','+44'], restrict:['','alpha','alpha-space','numeric','decimal','alphanumeric','alphanumeric-underscore','no-spaces','phone'],
      'allowed-domains':['','example.com'], 'blocked-domains':['','example.org'], rows:['3','5','8'] },
    defaults:{size:'md'}, base:{label:'Release field',name:'release',placeholder:'Enter a value'},
    anatomy: 'A label names the native control. The shell groups its actions, with helper text or validation feedback beneath.',
    keyboard: 'Tab moves between the field and available actions. Native text editing applies. Escape dismisses an open picker.',
    events: 'input and change — custom detail includes name and value. Telephone fields with a dial code also include dialCode and fullNumber. Password values are masked in this inspector.',
    methods: 'validate(), reset(), setError(message), clearError(), setErrorMessages(map), checkValidity(), reportValidity(), closePopover(). Read or set value and read dialCode.',
    attributes: [
      ['label, name, placeholder, helper, value','text','empty','Label, form key, entry hint, instructions, and reset value.'],
      ['minlength, maxlength, rows','integer','unset; textarea rows 3','Length constraints and textarea height.'],
      ['min, max, step','number','unset','Numeric constraints.'],
      ['pattern, restrict','regex or restriction preset','unset','Validate a pattern or filter typed characters.'],
      ['allowed-domains, blocked-domains','comma-separated domains','unset','Email domain policies.'],
      ['dial-code','calling prefix','picker off','Enable the telephone country picker.'],
      ['require-upper, require-lower, require-number, require-symbol, show-strength','boolean','false','Password requirements and strength display.'],
      ['error-*','message text','built-in messages','Override a validation message such as error-required or error-domain.'],
      ['speed','positive multiplier or slow, normal, fast','CSS or 0.8','Controls focus and picker motion.']
    ],
    recipes: [
      ['Company sign-in','Domain validation keeps work accounts in the expected organization.', '<ui-input label="Work email" name="email" type="email" placeholder="name@example.com" required allowed-domains="example.com"></ui-input>'],
      ['Account security','Live rule feedback explains what the password still needs.', '<ui-input label="New password" type="password" placeholder="Create a password" minlength="8" require-upper require-number show-strength></ui-input>']
    ]
  }
};
