import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const files = [
  'index.js',
  'src/index.js',
  'src/register.js',
  ...readdirSync('src/register').filter((f) => f.endsWith('.js')).map((f) => `src/register/${f}`),
  ...readdirSync('src/tokens').filter((f) => f.endsWith('.js')).map((f) => `src/tokens/${f}`),
  ...readdirSync('src/adapters').filter((f) => f.endsWith('.js')).map((f) => `src/adapters/${f}`),
  ...readdirSync('scripts').filter((f) => f.endsWith('.mjs')).map((f) => `scripts/${f}`),
  ...readdirSync('src/utils').filter((f) => f.endsWith('.js')).map((f) => `src/utils/${f}`),
  ...readdirSync('src/primitives').filter((f) => f.endsWith('.js')).map((f) => `src/primitives/${f}`),
  ...readdirSync('src/patterns').filter((f) => f.endsWith('.js')).map((f) => `src/patterns/${f}`),
];

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}
console.log(`Checked ${files.length} JS modules.`);
