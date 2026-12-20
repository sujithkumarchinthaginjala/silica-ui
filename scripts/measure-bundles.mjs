import assert from 'node:assert/strict';
import { build } from 'vite';
import { gzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
const cases = {
  'Badge registration': "import 'silica-ui/register/badge';",
  'Icon registration': "import 'silica-ui/register/icon';",
  'Button registration': "import 'silica-ui/register/button';",
  'Whole library registration': "import 'silica-ui/register';",
  'Vue button (Vue external)': "export { SilButton } from 'silica-ui/vue';",
  'Angular input (Angular external)': "export { SilInputValueAccessor } from 'silica-ui/angular';",
  'React button (React external)': "export { SilButton } from 'silica-ui/react';",
};
const budgetsKiB = {
  'Badge registration': 10,
  'Icon registration': 14,
  'Button registration': 15,
  'Whole library registration': 185,
  'Vue button (Vue external)': 15,
  'Angular input (Angular external)': 27,
  'React button (React external)': 16,
};
const rows=[];
const sizes = new Map();
for(const [label,source] of Object.entries(cases)) {
 const output=await build({configFile:false,logLevel:'error',plugins:[{name:'bundle-audit-entry',resolveId:id=>id==='virtual:audit'?id:undefined,load:id=>id==='virtual:audit'?source:undefined}],build:{write:false,minify:true,rollupOptions:{preserveEntrySignatures:'strict',input:'virtual:audit',output:{format:'es'},external:['react','react-dom','vue','@angular/core','@angular/forms']}}});
 const code=(Array.isArray(output)?output[0]:output).output.filter(x=>x.type==='chunk').map(x=>x.code).join('\n');
 const gzipBytes = gzipSync(code).length;
 sizes.set(label, gzipBytes);
 const limit = budgetsKiB[label];
 if (limit) {
   assert(gzipBytes <= limit * 1024, `${label} exceeded gzip budget (${(gzipBytes/1024).toFixed(1)} KiB > ${limit} KiB)`);
 }
 rows.push(`| ${label} | ${(Buffer.byteLength(code)/1024).toFixed(1)} KiB | ${(gzipBytes/1024).toFixed(1)} KiB |`);
}
for(const [label,bytes] of sizes) if(label.includes('external')) assert(bytes < sizes.get('Whole library registration') * 0.5, `${label} must not retain the full registry`);
const report='# Consumer bundle measurements\n\nProduction Vite build, minified JavaScript, gzip. Zero runtime dependencies; includes shared tokens. Framework runtimes are excluded. These are measurements, not size guarantees.\n\n| Import | JavaScript | Gzip |\n| --- | ---: | ---: |\n'+rows.join('\n')+'\n\nFramework wrappers register only their component family. Unused wrapper factories can be removed by production tree shaking. Explicit whole-library APIs (registerAll, the Vue plugin, or the full Angular directives list) still intentionally include the full requested set.\n';
writeFileSync('docs/bundle-sizes.md',report);console.log(report);
