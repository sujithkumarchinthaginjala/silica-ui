import { readFileSync, writeFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const moduleTag = (source) => `<script type="module">${source.replace(/<\/script/gi, '<\\/script')}</script>`;

const boardCss = read('demos/board.css');
const tokensModule = read('src/tokens/tokens.js');
const paletteModule = read('src/tokens/iris-palette.js');
const controlSizesModule = read('src/tokens/control-sizes.js');
const spatialGlass = tokensModule + '\n' + read('src/utils/spatial-glass.js')
  .replace("import gsap from 'gsap';", "import gsap from 'https://esm.sh/gsap@3.12.5';")
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/tokens\.js';\s*/g, '');

const stripInternalImports = (code) => code
  .replace(/import\s+gsap\s+from\s+'gsap';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/tokens\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/control-sizes\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/tokens\/iris-palette\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/spatial-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\.\/utils\/notify-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/spatial-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/control-sizes\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/iris-palette\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/notify-glass\.js';\s*/g, '');

const notifyGlass = stripInternalImports(read('src/utils/notify-glass.js'))
  .replace(/export\s*\{[^}]*\};\s*/, '');

const bundleSingleDemo = (htmlPath, sourcePaths, defineCalls, { notify = false, importMap = false } = {}) => {
  const parts = [spatialGlass, paletteModule, controlSizesModule];
  if (notify) parts.push(notifyGlass);
  for (const p of sourcePaths) parts.push(stripInternalImports(read(p)));
  parts.push(...defineCalls.map((call) => `${call};`));
  const bundled = parts.join('\n');

  let html = read(htmlPath)
    .replace('<link rel="stylesheet" href="./board.css">', `<style>${boardCss}</style>`)
    .replace(/<script type="module">[\s\S]*?<\/script>/, moduleTag(bundled));

  if (importMap) {
    html = html.replace('</head>', '<script type="importmap">{"imports":{"gsap":"https://esm.sh/gsap@3.12.5"}}</script>\n</head>');
  }
  return html;
};

const components = [
  ['button', ['src/primitives/ui-button.js'], ['defineButton()'], {}],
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
];

for (const [key, sources, defines, opts] of components) {
  const outHtml = bundleSingleDemo(`demos/${key}.html`, sources, defines, opts);
  writeFileSync(new URL(`../demos/ui-${key}-demo.html`, import.meta.url), outHtml);
}
