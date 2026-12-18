import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const [name, tag, action] of [
  ['button', 'sil-button', async (page) => {
    await expect(page.locator('#playground')).toBeVisible();
  }],
  ['input', 'sil-input', async (page) => {
    const field = page.locator('#playground input.native-control');
    await field.fill('Atlas Studio');
    await expect(field).toHaveValue('Atlas Studio');
  }],
  ['dropdown', 'sil-select', async (page) => {
    await page.locator('#playground [part="trigger"]').click();
    await page.locator('#playground [role="option"]', { hasText: 'Business' }).click();
    await expect(page.locator('#playground')).toHaveAttribute('value', 'business');
  }],
  ['tabs', 'sil-tabs', async (page) => {
    await page.locator('#playground').getByRole('tab', { name: 'Members' }).click();
    await expect(page.locator('#playground').getByRole('heading', { name: '8 members' })).toBeVisible();
  }]
]) {
  test(`standalone ${name} specimen works offline with CSSStyleSheet and WebGL fallbacks`, async ({ page }) => {
    await page.addInitScript(() => {
      CSSStyleSheet.prototype.replaceSync = () => { throw Error('unavailable'); };
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : original.call(this, type, ...args);
      };
    });
    await page.route('https://esm.sh/**', async (route) => {
      const modules = {
        '/three@0.160.0': 'three/build/three.module.js',
        '/gsap@3.12.5': 'gsap/index.js',
        '/gsap-core.js': 'gsap/gsap-core.js',
        '/CSSPlugin.js': 'gsap/CSSPlugin.js'
      };
      const file = modules[new URL(route.request().url()).pathname];
      const source = await readFile(new URL('../node_modules/' + file, import.meta.url), 'utf8');
      await route.fulfill({ contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: source });
    });
    await page.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));

    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(new URL(`../demos/ui-${name}-demo.html`, import.meta.url).href);
    await page.evaluate((t) => customElements.whenDefined(t), tag);
    await action(page);
    expect(errors).toEqual([]);
  });
}
