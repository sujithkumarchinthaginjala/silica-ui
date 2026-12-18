import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { SILICA_ELEMENTS } from '../src/index.js';

const unique = values => [...new Set(values)];
const modules = [];
const contracts = [];
const tags = [];
const rows = [];
for (const folder of ['primitives', 'patterns']) {
  for (const file of readdirSync(`src/${folder}`).filter(name => name.endsWith('.js'))) {
    const path = `src/${folder}/${file}`;
    const source = readFileSync(path, 'utf8');
    const modulePath = 'dist/' + file.replace(/^ui-/, '');
    const declarations = [];
    const exports = [];
    for (const [tagName, ctor] of Object.entries(SILICA_ELEMENTS)) {
      if (!source.includes(`export class ${ctor.name} `)) continue;
      const start = source.indexOf(`export class ${ctor.name} `);
      const next = source.indexOf('export class ', start + 1);
      const body = source.slice(start, next < 0 ? source.length : next);
      const events = unique([...body.matchAll(/new CustomEvent\(['"]([^'"]+)['"]/g)].map(m => m[1])).map(name => ({ name, type: { text: 'CustomEvent' } }));
      const slots = unique([...body.matchAll(/<slot\b([^>]*)>/g)].map(m => m[1].match(/name=["']([^"']*)["']/)?.[1] || '')).map(name => ({name}));
      const cssParts = unique([...body.matchAll(/\bpart=["']([^"'$]+)["']/g)].flatMap(m => m[1].split(/\s+/))).map(name => ({name}));
      contracts.push(`### ${tagName}\n\nEvents: ${events.map(x => '\`' + x.name + '\`').join(', ') || 'None statically declared'}.\n\nSlots: ${slots.map(x => x.name ? '\`' + x.name + '\`' : 'default').join(', ') || 'None statically declared'}.\n\nCSS parts: ${cssParts.map(x => '\`' + x.name + '\`').join(', ') || 'None statically declared'}.\n`);
      const attributes = (ctor.observedAttributes || []).map(name => ({ name }));
      const members = Object.getOwnPropertyNames(ctor.prototype).filter(name => name !== 'constructor' && !name.startsWith('_') && !name.endsWith('Callback')).map(name => {
        const descriptor = Object.getOwnPropertyDescriptor(ctor.prototype, name);
        return { kind: descriptor.get || descriptor.set ? 'field' : 'method', name, ...(descriptor.get && !descriptor.set ? { readonly: true } : {}) };
      });
      declarations.push({ kind: 'class', name: ctor.name, tagName, customElement: true, attributes, members, events, slots, cssParts });
      exports.push({ kind: 'custom-element-definition', name: tagName, declaration: { name: ctor.name, module: modulePath } });
      tags.push({ name: tagName, attributes: attributes.map(item => ({ name: item.name })) });
      rows.push(`| \`${tagName}\` | \`${ctor.name}\` | ${attributes.map(item => '\`' + item.name + '\`').join(', ')} |`);
    }
    if (declarations.length) modules.push({ kind: 'javascript-module', path: modulePath, declarations, exports });
  }
}
writeFileSync('custom-elements.json', JSON.stringify({ schemaVersion: '1.0.0', readme: 'README.md', modules }, null, 2) + '\n');
writeFileSync('vscode.html-data.json', JSON.stringify({ version: 1.1, tags }, null, 2) + '\n');
writeFileSync('docs/component-api.md', '# Component API inventory\n\nGenerated from the runtime registration map and observed attributes. Includes statically declared events, slots and CSS parts. Computed names and event detail shapes require the component types/source.\n\n| Tag | Class | Attributes |\n|---|---|---|\n' + rows.join('\n') + '\n\n' + contracts.join('\n'));
console.log(`Generated metadata for ${tags.length} custom elements.`);
