import { readFileSync, writeFileSync } from 'node:fs';
import { catalog } from '../demos/showcase/catalog.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const moduleTag = source => '<script type="module">' + source.replace(/<\/script/gi, '<\\/script') + '</script>';
const styles = read('demos/studio.css') + read('demos/showcase/showcase.css');
const palette = read('src/components/iris-palette.js');
const controlSizes = read('src/components/control-sizes.js');
const spatialGlass = read('src/components/spatial-glass.js')
  .replace("import * as THREE from 'three';", "import * as THREE from 'https://esm.sh/three@0.160.0';")
  .replace("import gsap from 'gsap';", "import gsap from 'https://esm.sh/gsap@3.12.5';");
const stripCdnAndCoreImports = code => code
  .replace(/import\s+\*\s+as\s+THREE\s+from\s+'three';\s*/g, '')
  .replace(/import\s+gsap\s+from\s+'gsap';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/spatial-glass\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/control-sizes\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/iris-palette\.js';\s*/g, '')
  .replace(/import\s*\{[^}]*\}\s*from\s*'\.\/notify-glass\.js';\s*/g, '');
const playground = read('demos/showcase/playground.js');
const workflow = read('demos/release-demo.js');
const descriptions = {
  size:'Changes the scale of the control.', value:'Initial choice or selected panel.',
  variant:'Accent emphasizes the action.', disabled:'Disables interaction.', readonly:'Keeps the value readable.',
  loading:'Shows progress and blocks activation.', orientation:'Sets rail direction and arrow-key behavior.',
  stamp:'Enables the selection stamp.', 'fill-direction':'Sets the direction of the water layer.',
  type:'Chooses the underlying field or custom picker.', clearable:'Offers a clear action when filled.',
  required:'Requires a value for validation.', 'show-count':'Shows character count.', error:'Displays a custom validation message.'
};
const apiDefaults = {size:'md', variant:'default', value:'unset', error:'unset'};

function example(key, attrs, children) {
  return `<ui-${key} ${attrs}>${children || ''}</ui-${key}>`;
}

function recipeCode(source, id) {
  return `<details class="recipe-code"><summary>Implementation</summary><button class="doc-button" data-copy="${id}">Copy</button><pre id="${id}">${escape(source)}</pre></details>`;
}

for (const [key, config] of Object.entries(catalog)) {
  const tag = 'ui-' + key;
  const source = read(`src/components/${tag}.js`);
  const component = spatialGlass + '\n' + palette + '\n' + controlSizes + '\n' + stripCdnAndCoreImports(source);
  const parts = [...new Set([...source.matchAll(/part="([\w-]+)"/g)].map(match => match[1]))];
  const original = read(`demos/${key}.html`);
  const atlas = original.match(/<main\b[\s\S]*?<\/main>/)[0].replace('<main ', '<div ').replace('</main>','</div>').replace('<h1>','<h3>').replace('</h1>','</h3>');
  const frameworkImport = `import 'spatial-glass-ui/${key}';`;
  const implementation = atlas + (key === 'tabs' ? '' : '\n' + moduleTag(workflow));
  const cards = config.recipes.map(([title, why, code], i) =>
    `<article class="doc-box recipe"><h3>${title}</h3><p>${why}</p><div class="preview">${code}</div>${recipeCode(moduleTag(frameworkImport) + '\n' + code,'recipe-' + i)}</article>`
  ).join('\n');
  const gallery = ['sm','md','lg'].map(size => example(key, `size="${size}" ${key === 'input' ? 'label="Project name" placeholder="Atlas"' : ''}`,config.children));
  const extra = key === 'tabs' ? ['orientation="vertical"'] : key === 'button' ? ['variant="accent"','loading','disabled'] : key === 'input' ? ['readonly value="Atlas"','disabled','error="Name already taken"'] : ['disabled','variant="accent" value="staging"'];
  const cases = [...gallery, ...extra.map(attrs => example(key, attrs + (key === 'input' ? ' label="Workspace" placeholder="Workspace name"' : ''), config.children))];
  const rows = Object.entries(config.fields).map(([name,values]) => [name, Array.isArray(values) ? values.filter(Boolean).join(', ') : 'boolean', apiDefaults[name] ?? (Array.isArray(values) ? values[0] : 'false'), descriptions[name]]);
  const extraFields = new Set(['show-strength','require-upper','require-lower','require-symbol','require-number','dial-code','restrict','allowed-domains','blocked-domains','rows']);
  for (let i = rows.length - 1; i >= 0; i--) {
    if (extraFields.has(rows[i][0])) rows.splice(i, 1);
  }
  rows.push(...config.attributes);
  const title = key[0].toUpperCase() + key.slice(1);
  const html = `<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Spatial Glass UI</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Liter&display=swap" media="print" onload="this.media='all'"><style>${styles}</style>
<script type="importmap">{"imports":{"three":"https://esm.sh/three@0.160.0","gsap":"https://esm.sh/gsap@3.12.5"}}</script>
</head><body class="ambient-bg"><main class="showcase">
<header class="doc-toolbar" aria-label="Studio controls"><label class="outer-control">Theme <select id="doc-theme"><option>light</option><option>dark</option></select></label>
<label class="outer-control">Motion <select id="doc-speed"><option>0.4</option><option selected>0.8</option><option>1.2</option></select></label>
<label><input type="checkbox" id="grid"> Refraction grid</label><label>Primary palette <select id="palette"><option value="Iris">Iris / Sapphire</option><option value="Teal">Mineral Teal</option><option value="Vermilion">Signal Vermilion</option><option value="Cobalt">Optical Cobalt</option><option value="Jade">Botanical Jade</option></select></label></header>
<section class="doc-hero"><p>Spatial Glass UI / Components</p><h1>&lt;${tag}&gt;</h1><p>${config.lead}</p><div class="badges"><span>Web Component</span><span>Three.js + GSAP</span></div></section>
<div class="doc-grid"><article class="doc-box"><h2>When to use</h2><p>${config.use}</p></article><article class="doc-box"><h2>When to use an alternative</h2><p>${config.avoid}</p></article></div>
<section class="doc-section"><h2>Live playground</h2><div class="doc-grid"><div class="doc-box"><form class="config" id="controls" aria-label="Component configuration"></form><div class="preview" id="preview"></div>${config.note ? '<p>'+config.note+'</p>' : ''}<h3>Event inspector</h3><pre id="events"></pre></div>
<div class="doc-box"><div class="languages" aria-label="Code language">${['HTML','React','Vue'].map(lang=>`<button class="doc-button" data-language="${lang}">${lang}</button>`).join('')}<button class="doc-button" data-copy="snippet">Copy</button></div><pre id="snippet"></pre>
<p>Use the local package with a bundler. For Vue, configure the compiler to recognize <code>ui-*</code> custom elements.</p></div></div></section>
<section class="doc-section"><h2>Product recipes</h2><article class="doc-box recipe">${atlas}${recipeCode(moduleTag(frameworkImport)+'\n'+implementation,'atlas-code')}</article><div class="doc-grid">${cards}</div></section>
<section class="doc-section"><h2>Anatomy and states</h2><p>${config.anatomy} Hover or keyboard-focus an enabled example to inspect feedback.</p><div class="doc-grid">${cases.map((code,i)=>`<div class="doc-box"><h3>${escape(['Small','Medium','Large',...extra][i])}</h3>${code}</div>`).join('')}</div></section>
<section class="doc-section"><h2>Developer API</h2><div class="doc-box"><div class="table-wrap"><table><caption>Attributes and defaults</caption><thead><tr><th>Attribute</th><th>Values</th><th>Default</th><th>Behavior</th></tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(cell=>'<td>'+escape(cell)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
<dl><dt>Properties and methods</dt><dd>${config.methods}</dd><dt>Events</dt><dd>${config.events}</dd><dt>Keyboard</dt><dd>${config.keyboard}</dd><dt>Styling</dt><dd>Use --ui-primary, --ui-primary-ring and --ui-font-sans. WebGL highlights use the built-in palette. ${key==='button'?'Button press and ripple durations are fixed in the component.':'--ui-motion-speed scales component timing.'}</dd><dt>Shadow parts</dt><dd>${parts.map(part=>'<code>::part('+part+')</code>').join(', ')}</dd></dl></div></section></main>
<script type="application/json" id="showcase-config">${JSON.stringify({key,...config}).replaceAll('<','\\u003c')}</script>
${moduleTag(component)}\n${moduleTag(playground)}\n${key==='tabs'?'':moduleTag(workflow)}</body></html>\n`;
  writeFileSync(new URL(`../demos/${tag}-docs.html`,import.meta.url), html);
}

// The supplied Stepper Deck is canonical; its standalone demo embeds that source.
const stepperSource = spatialGlass + '\n' + stripCdnAndCoreImports(read('src/components/ui-stepper.js'));
const stepperDemo = read('demos/stepper.html').replace('<script type="module" src="../src/components/ui-stepper.js"></script>', moduleTag(stepperSource));
writeFileSync(new URL('../demos/ui-stepper-demo.html',import.meta.url), stepperDemo);

// Standalone Snackbar & Toast demos embed their modules with CDN dependencies.
const notifyGlass = stripCdnAndCoreImports(read('src/components/notify-glass.js'))
  .replace(/export\s*\{[^}]*\};\s*/, '');

const inlineNotifyModule = path =>
  spatialGlass + '\n' + controlSizes + '\n' + notifyGlass + '\n' + stripCdnAndCoreImports(read(path));

const snackbarDemo = read('demos/snackbar.html').replace('<script type="module" src="../src/components/ui-snackbar.js"></script>', moduleTag(inlineNotifyModule('src/components/ui-snackbar.js')));
writeFileSync(new URL('../demos/ui-snackbar-demo.html',import.meta.url), snackbarDemo);

const toastDemo = read('demos/toast.html').replace('<script type="module" src="../src/components/ui-toast.js"></script>', moduleTag(inlineNotifyModule('src/components/ui-toast.js')));
writeFileSync(new URL('../demos/ui-toast-demo.html',import.meta.url), toastDemo);

// Standalone Card, Carousel & Modal demos embed their modules with CDN dependencies.
const cardSource = spatialGlass + '\n' + stripCdnAndCoreImports(read('src/components/ui-card.js'));
const cardDemo = read('demos/card.html').replace('<script type="module" src="../src/components/ui-card.js"></script>', moduleTag(cardSource));
writeFileSync(new URL('../demos/ui-card-demo.html',import.meta.url), cardDemo);

const carouselSource = spatialGlass + '\n' + stripCdnAndCoreImports(read('src/components/ui-carousel.js'));
const carouselDemo = read('demos/carousel.html').replace('<script type="module" src="../src/components/ui-carousel.js"></script>', moduleTag(carouselSource));
writeFileSync(new URL('../demos/ui-carousel-demo.html',import.meta.url), carouselDemo);

const modalSource = spatialGlass + '\n' + stripCdnAndCoreImports(read('src/components/ui-modal.js'));
const modalDemo = read('demos/modal.html').replace('<script type="module" src="../src/components/ui-modal.js"></script>', moduleTag(modalSource));
writeFileSync(new URL('../demos/ui-modal-demo.html',import.meta.url), modalDemo);

const accordionSource = spatialGlass + '\n' + controlSizes + '\n' + stripCdnAndCoreImports(read('src/components/ui-accordion.js'));
const accordionDemo = read('demos/accordion.html').replace('<script type="module" src="../src/components/ui-accordion.js"></script>', moduleTag(accordionSource));
writeFileSync(new URL('../demos/ui-accordion-demo.html',import.meta.url), accordionDemo);

const checkboxBody = stripCdnAndCoreImports(read('src/components/ui-checkbox.js'));
const checkboxSource = spatialGlass + '\n' + controlSizes + '\n' + checkboxBody;
const checkboxDemo = read('demos/checkbox.html').replace('<script type="module" src="../src/components/ui-checkbox.js"></script>', moduleTag(checkboxSource));
writeFileSync(new URL('../demos/ui-checkbox-demo.html',import.meta.url), checkboxDemo);

const radioSource = spatialGlass + '\n' + controlSizes + '\n' + checkboxBody + '\n' + stripCdnAndCoreImports(read('src/components/ui-radio.js'));
const radioDemo = read('demos/radio.html')
  .replace('<script type="module" src="../src/components/ui-checkbox.js"></script>\n  ', '')
  .replace('<script type="module" src="../src/components/ui-checkbox.js"></script>', '')
  .replace('<script type="module" src="../src/components/ui-radio.js"></script>', moduleTag(radioSource));
writeFileSync(new URL('../demos/ui-radio-demo.html',import.meta.url), radioDemo);

const toggleSource = spatialGlass + '\n' + controlSizes + '\n' + stripCdnAndCoreImports(read('src/components/ui-toggle.js'));
const toggleDemo = read('demos/toggle.html').replace('<script type="module" src="../src/components/ui-toggle.js"></script>', moduleTag(toggleSource));
writeFileSync(new URL('../demos/ui-toggle-demo.html',import.meta.url), toggleDemo);
