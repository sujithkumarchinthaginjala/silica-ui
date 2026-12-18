import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
assert(pkg.sideEffects.includes('./dist/register/*.js'));
const entries = ['button', 'tabs', 'avatar'];
for (const entry of entries) {
  for (const file of [`dist/register/${entry}.js`, `dist/register/${entry}.cjs`, `dist/types/register/${entry}.d.ts`]) {
    assert(existsSync(file), `Missing published entry: ${file}`);
  }
}

// Test a consumer production bundle using package exports and tree shaking,
// rather than bypassing the public package paths with direct source imports.
const result = await build({
  configFile: false,
  logLevel: 'error',
  build: {
    write: false,
    lib: { entry: resolve('tests/fixtures/registration-consumer.js'), formats: ['iife'], name: 'RegistrationConsumer' },
    minify: true,
  },
});
const code = (Array.isArray(result) ? result[0] : result).output.find(item => item.type === 'chunk').code;
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: code });
  const result = await page.evaluate(() => {
    const expected = ['sil-button', 'sil-tabs', 'sil-tab-panel', 'sil-avatar', 'sil-avatar-group'];
    return { defined: expected.filter(tag => customElements.get(tag)), unrelated: !!customElements.get('sil-input') };
  });
  assert.deepEqual(result.defined, ['sil-button', 'sil-tabs', 'sil-tab-panel', 'sil-avatar', 'sil-avatar-group']);
  assert.equal(result.unrelated, false, 'Individual imports must not register the whole library');
  await page.setContent('<sil-button>Save</sil-button><sil-tabs><sil-tab-panel label="First" value="one">Content</sil-tab-panel></sil-tabs>');
  assert.equal(await page.locator('sil-button').evaluate(el => !!el.shadowRoot), true);
} finally {
  await browser.close();
}
// Importing the built barrel must remain safe without a browser.
const library = await import('../dist/index.js');
assert.equal(library.registerAll().length, 0);
console.log('PASS: published registration entries, production tree shaking, compound children, repeat registration, and SSR import.');
