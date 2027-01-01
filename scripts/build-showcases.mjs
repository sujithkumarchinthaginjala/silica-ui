import { readFileSync, writeFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const moduleTag = (source) => `<script type="module">${source.replace(/<\/script/gi, '<\\/script')}</script>`;

const boardCss = read('demos/board.css');
const tokensModule = read('src/tokens/tokens.js');
const paletteModule = read('src/tokens/iris-palette.js');
const controlSizesModule = read('src/tokens/control-sizes.js');
const iconsModule = read('src/utils/icons.js');
const requiredIndicatorModule = read('src/utils/required-indicator.js');
const urlPolicyModule = read('src/utils/url-policy.js');
const coreDomModule = read('src/utils/core-dom.js')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/tokens\.js';\s*/g, '');
const spatialGlassBody = read('src/utils/spatial-glass.js')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/tokens\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/core-dom\.js';\s*/g, '')
  .replace(/export\s*\{[^}]*\};\s*/g, '');
const spatialGlass = tokensModule + '\n' + coreDomModule + '\n' + spatialGlassBody;

const stripInternalImports = (code) => code
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/attribute-properties\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/required-indicator\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/url-policy\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/core-dom\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/tokens\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/control-sizes\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/iris-palette\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/spatial-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/notify-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/icons\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/spatial-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/core-dom\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/url-policy\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/control-sizes\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/iris-palette\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/notify-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/required-indicator\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/icons\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/ui-dropdown\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/ui-pagination\.js';\s*/g, '');

const notifyGlass = stripInternalImports(read('src/utils/notify-glass.js'))
  .replace(/export\s*\{[^}]*\};\s*/, '');

const bundleSingleDemo = (htmlPath, sourcePaths, defineCalls, { notify = false, importMap = false } = {}) => {
  const parts = [spatialGlass, paletteModule, controlSizesModule, iconsModule, requiredIndicatorModule, urlPolicyModule, read('src/utils/attribute-properties.js')];
  if (notify) parts.push(notifyGlass);
  for (const p of sourcePaths) parts.push(stripInternalImports(read(p)));
  parts.push(...defineCalls.map((call) => `${call};`));
  const bundled = parts.join('\n');

  let html = read(htmlPath)
    .replace('<link rel="stylesheet" href="./board.css">', `<style>${boardCss}</style>`)
    .replace(/<script\s+type="module">[\s\S]*?<\/script>/, moduleTag(bundled));

  void importMap;
  return html;
};

const components = [
  ['button', ['src/primitives/ui-button.js', 'src/primitives/ui-icon.js'], ['defineButton()', 'defineIcon()'], {}],
  ['input', ['src/primitives/ui-input.js'], ['defineInput()'], {}],
  ['card', ['src/primitives/ui-card.js'], ['defineCard()'], {}],
  ['dropdown', ['src/patterns/ui-dropdown.js'], ['defineDropdown()'], {}],
  ['modal', ['src/patterns/ui-modal.js'], ['defineModal()'], {}],
  ['accordion', ['src/patterns/ui-accordion.js'], ['defineAccordion()'], {}],
  ['carousel', ['src/patterns/ui-carousel.js'], ['defineCarousel()'], {}],
  ['checkbox', ['src/primitives/ui-checkbox.js'], ['defineCheckbox()'], {}],
  ['radio', ['src/primitives/ui-checkbox.js', 'src/primitives/ui-radio.js'], ['defineCheckbox()', 'defineRadio()'], {}],
  ['tabs', ['src/patterns/ui-tabs.js'], ['defineTabs()'], {}],
  ['stepper', ['src/patterns/ui-stepper.js'], ['defineStepper()'], {}],
  ['snackbar', ['src/primitives/ui-snackbar.js'], ['defineSnackbar()'], { notify: true }],
  ['toast', ['src/primitives/ui-toast.js'], ['defineToast()'], { notify: true }],
  ['toggle', ['src/primitives/ui-toggle.js'], ['defineToggle()'], {}],
  ['alert', ['src/primitives/ui-alert.js'], ['defineAlert()'], {}],
  ['badge', ['src/primitives/ui-badge.js'], ['defineBadge()'], {}],
  ['command', ['src/patterns/ui-command.js'], ['defineCommand()'], {}],
  ['drawer', ['src/primitives/ui-button.js', 'src/patterns/ui-drawer.js'], ['defineButton()', 'defineDrawer()'], {}],
  ['empty', ['src/primitives/ui-empty.js'], ['defineEmpty()'], {}],
  ['file-picker', ['src/primitives/ui-file-picker.js'], ['defineFilePicker()'], {}],
  ['loader', ['src/primitives/ui-loader.js'], ['defineLoader()'], {}],
  ['number-field', ['src/primitives/ui-number-field.js'], ['defineNumberField()'], {}],
  ['progress', ['src/primitives/ui-progress.js'], ['defineProgress()'], {}],
  ['skeleton', ['src/primitives/ui-skeleton.js'], ['defineSkeleton()'], {}],
  ['slider', ['src/primitives/ui-slider.js'], ['defineSlider()'], {}],
  ['table', ['src/patterns/ui-dropdown.js', 'src/patterns/ui-pagination.js', 'src/patterns/ui-table.js'], ['defineDropdown()', 'definePagination()', 'defineTable()'], {}],
  ['tag-input', ['src/primitives/ui-tag-input.js'], ['defineTagInput()'], {}],
  ['textarea', ['src/primitives/ui-textarea.js'], ['defineTextarea()'], {}],
  ['theme-switch', ['src/primitives/ui-theme-switch.js'], ['defineThemeSwitch()'], {}],
  ['tooltip', ['src/primitives/ui-button.js', 'src/primitives/ui-tooltip.js'], ['defineButton()', 'defineTooltip()'], {}],
  ['activity-grid', ['src/primitives/ui-activity-grid.js'], ['defineActivityGrid()'], {}],
  ['avatar', ['src/primitives/ui-avatar.js'], ['defineAvatarGroup()'], {}],
  ['bar-chart', ['src/primitives/ui-bar-chart.js'], ['defineBarChart()'], {}],
  ['breadcrumb', ['src/patterns/ui-breadcrumb.js'], ['defineBreadcrumb()'], {}],
  ['combobox', ['src/patterns/ui-combobox.js'], ['defineCombobox()'], {}],
  ['footer', ['src/patterns/ui-footer.js'], ['defineFooter()'], {}],
  ['header', ['src/patterns/ui-header.js'], ['defineHeader()'], {}],
  ['icon', ['src/primitives/ui-button.js', 'src/primitives/ui-icon.js'], ['defineButton()', 'defineIcon()'], {}],
  ['input-group', ['src/primitives/ui-input-group.js'], ['defineInputGroup()'], {}],
  ['line-chart', ['src/patterns/ui-line-chart.js'], ['defineLineChart()'], {}],
  ['menu', ['src/patterns/ui-menu.js'], ['defineMenu()'], {}],
  ['otp', ['src/primitives/ui-otp.js'], ['defineOtp()'], {}],
  ['pagination', ['src/patterns/ui-pagination.js'], ['definePagination()'], {}],
  ['resizable', ['src/patterns/ui-resizable.js'], ['defineResizable()'], {}],
  ['ring-chart', ['src/primitives/ui-ring-chart.js'], ['defineRingChart()'], {}],
];

for (const [key, sources, defines, opts] of components) {
  const outHtml = bundleSingleDemo(`demos/${key}.html`, sources, defines, opts);
  writeFileSync(new URL(`../demos/ui-${key}-demo.html`, import.meta.url), outHtml);
}
