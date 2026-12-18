import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/card.html');
  await page.evaluate(() => customElements.whenDefined('sil-card'));
});

test('card supports interactive click, selectable toggle, nested-control isolation, and cleanup', async ({ page }) => {
  const card = page.locator('#playground');
  await expect(card).toHaveAttribute('selected', '');

  // Nested button click updates status cleanly
  await page.locator('#nested-action').click();
  await expect(page.locator('#light-card-status')).toContainText('Card action inspected.');

  // Selectable card toggles selected state via keyboard Enter and emits sil-card-select
  await card.evaluate((el) => {
    window.__cardSelectCount = 0;
    el.addEventListener('sil-card-select', () => { window.__cardSelectCount += 1; });
  });
  const shell = card.locator('[part="base"]');
  await shell.press('Enter');
  await expect(card).not.toHaveAttribute('selected', '');
  await shell.press('Enter');
  await expect(card).toHaveAttribute('selected', '');
  expect(await page.evaluate(() => window.__cardSelectCount)).toBe(2);

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('sil-card')) el.remove();
    return !document.querySelector('[data-sil-glass-overlay="surface"]');
  });
  expect(cleanedUp).toBe(true);
});

test('standalone generated card demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
  await page.addInitScript(() => {
    CSSStyleSheet.prototype.replaceSync = () => { throw Error('unavailable'); };
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args);
    };
  });
  await page.route('https://esm.sh/**', async (route) => {
    const files = {
      '/three@0.160.0': 'three/build/three.module.js',
      '/gsap@3.12.5': 'gsap/index.js',
      '/gsap-core.js': 'gsap/gsap-core.js',
      '/CSSPlugin.js': 'gsap/CSSPlugin.js'
    };
    await route.fulfill({
      contentType: 'application/javascript',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: await readFile(new URL('../node_modules/' + files[new URL(route.request().url()).pathname], import.meta.url), 'utf8')
    });
  });
  await page.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(new URL('../demos/ui-card-demo.html', import.meta.url).href);
  await page.locator('#nested-action').click();
  await expect(page.locator('#light-card-status')).toContainText('Card action inspected.');
  expect(errors).toEqual([]);
});
