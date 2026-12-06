// The showcase builder embeds this module and its configuration in each page.
import gsap from 'gsap';
const config = JSON.parse(document.querySelector('#showcase-config').textContent);
const { key, fields, defaults, base = {}, children = '' } = config;
const root = document.documentElement;
const byId = id => document.getElementById(id);
const form = byId('controls');
const palettes = {
  Iris: ['#3949CC','#648DFF'], Teal: ['#0d7a73','#38e0ce'],
  Vermilion: ['#d94414','#ff7a45'], Cobalt: ['#1b4dff','#6e9bff'], Jade: ['#0f7b4b','#34d399']
};
let language = 'HTML';
let markup = '';
let snippet = '';
const applicableTypes = {
  'show-strength':['password'], 'require-upper':['password'], 'require-lower':['password'],
  'require-number':['password'], 'require-symbol':['password'], 'dial-code':['tel'],
  'allowed-domains':['email'], 'blocked-domains':['email'], rows:['textarea']
};

function applyPalette() {
  const dark = root.dataset.theme === 'dark';
  const accent = palettes[byId('palette').value][Number(dark)];
  root.style.setProperty('--studio-accent', accent);
  root.style.setProperty('--ui-primary', accent);
  root.style.setProperty('--ui-primary-soft', `color-mix(in srgb, ${accent} 13%, transparent)`);
  root.style.setProperty('--ui-primary-ring', `color-mix(in srgb, ${accent} 32%, transparent)`);
}
const params = new URLSearchParams(location.search);
root.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light';
byId('doc-theme').value = root.dataset.theme;
byId('doc-speed').value = ['0.4','1.2'].includes(params.get('speed')) ? params.get('speed') : '0.8';
root.style.setProperty('--ui-motion-speed', byId('doc-speed').value);
byId('doc-theme').onchange = event => { root.dataset.theme = event.target.value; };
byId('doc-speed').onchange = event => root.style.setProperty('--ui-motion-speed', event.target.value);
if (key === 'button') {
  // This page contains only button animations. Its isolated timeline lets
  // developers inspect the component's fixed-duration press and ripple.
  const syncSpeed = () => gsap.globalTimeline.timeScale((parseFloat(root.style.getPropertyValue('--ui-motion-speed')) || 0.8) / 0.8);
  new MutationObserver(syncSpeed).observe(root, { attributes:true, attributeFilter:['style'] });
  syncSpeed();
}
byId('grid').onchange = event => root.classList.toggle('refraction-grid', event.target.checked);
byId('palette').onchange = applyPalette;
const swatches = document.createElement('div');
swatches.className = 'swatches';
for (const option of byId('palette').options) {
  const swatch = document.createElement('button');
  swatch.title = option.textContent;
  swatch.setAttribute('aria-label', option.textContent + ' swatch');
  swatch.style.setProperty('--sample', palettes[option.value][0]);
  swatch.setAttribute('aria-pressed', String(option.selected));
  swatch.onclick = () => {
    byId('palette').value = option.value;
    byId('palette').dispatchEvent(new Event('change'));
  };
  byId('palette').addEventListener('change', () => swatch.setAttribute('aria-pressed', String(option.selected)));
  swatches.append(swatch);
}
byId('palette').closest('label').after(swatches);
new MutationObserver(applyPalette).observe(root, { attributes:true, attributeFilter:['data-theme'] });
if (window.parent !== window) root.classList.add('embedded');
applyPalette();

for (const [name, values] of Object.entries(fields)) {
  const label = document.createElement('label');
  label.textContent = name;
  const control = document.createElement(Array.isArray(values) ? 'select' : 'input');
  control.name = name;
  control.setAttribute('aria-label', name);
  if (Array.isArray(values)) {
    for (const value of values) control.add(new Option(value || 'Unset', value));
    control.value = defaults[name] ?? values[0];
  } else {
    control.type = 'checkbox';
  }
  label.append(control);
  form.append(label);
}

function updatePreview() {
  recent.length = 0;
  const attributes = { ...base };
  for (const control of form.elements) {
    const types = applicableTypes[control.name];
    control.closest('label').hidden = Boolean(types && !types.includes(form.elements.type?.value));
    if (control.closest('label').hidden) continue;
    if (control.type === 'checkbox') {
      if (control.checked) attributes[control.name] = '';
    } else if (control.value) attributes[control.name] = control.value;
  }
  if (key === 'input') {
    if (['date','time'].includes(attributes.type)) attributes.placeholder = 'Select ' + attributes.type;
  }
  // Serialize before upgrade so snippets contain only authored attributes.
  const template = document.createElement('template');
  template.innerHTML = `<ui-${key}>${children}</ui-${key}>`;
  const element = template.content.firstElementChild;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  markup = element.outerHTML;
  byId('preview').replaceChildren(element);
  byId('events').textContent = 'Interact with the preview to see events.';
  updateSnippet();
}

function updateSnippet() {
  const source = `spatial-glass-ui/${key}`;
  if (language === 'React') {
    const jsx = markup.replace(/ ([\w-]+)=""/g, ' $1={true}');
    snippet = `import '${source}';\n\nexport default function Example() {\n  return (\n${jsx.split('\n').map(line => '    ' + line).join('\n')}\n  );\n}`;
  } else if (language === 'Vue') {
    snippet = `<script setup>\nimport '${source}';\n</script>\n\n<template>\n${markup}\n</template>`;
  } else {
    snippet = `<script type="module">\n  import '${source}';\n</script>\n\n${markup}`;
  }
  byId('snippet').textContent = snippet;
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
}

form.onchange = updatePreview;
for (const button of document.querySelectorAll('[data-language]')) {
  button.onclick = () => { language = button.dataset.language; updateSnippet(); };
}
for (const button of document.querySelectorAll('[data-copy]')) {
  button.onclick = async () => {
    const source = byId(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected for copying';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1500);
  };
}
const recent = [];
for (const name of key === 'button' ? ['click'] : ['input','change']) {
  byId('preview').addEventListener(name, event => {
    if (key !== 'button' && !(event instanceof CustomEvent)) return;
    const detail = key === 'input' && form.elements.type.value === 'password'
      ? { ...event.detail, value: '••••••' } : event.detail;
    recent.unshift(name + '  ' + JSON.stringify(detail));
    recent.length = Math.min(5, recent.length);
    byId('events').textContent = recent.join('\n');
  });
}
updatePreview();
