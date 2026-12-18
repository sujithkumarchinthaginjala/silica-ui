import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/modal.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('sil-dialog'),
    customElements.whenDefined('sil-dialog-view')
  ]));
});

test('modal opens from trigger, switches views, respects persistent mode, and restores focus', async ({ page }) => {
  const modal = page.locator('#playground');
  const openBtn = page.locator('#open-programmatic');

  await openBtn.click();
  await expect(modal).toHaveAttribute('open', '');
  await expect(modal.locator('sil-dialog-view[name="menu"]')).toBeVisible();

  await modal.locator('[data-modal-view="confirm"]').click();
  await expect(modal).toHaveAttribute('view', 'confirm');
  await expect(modal.locator('sil-dialog-view[name="confirm"]')).toBeVisible();

  await modal.evaluate((el) => {
    window.__modalBlocked = 0;
    el.addEventListener('sil-dialog-blocked', () => { window.__modalBlocked += 1; });
    el.persistent = true;
  });
  await page.keyboard.press('Escape');
  await expect(modal).toHaveAttribute('open', '');
  expect(await page.evaluate(() => window.__modalBlocked)).toBe(1);

  await modal.evaluate((el) => { el.persistent = false; });
  await modal.locator('sil-dialog-view[name="confirm"] [data-close-modal]').click();
  await expect(modal).not.toHaveAttribute('open', '');
  await expect(openBtn).toBeFocused();
});

test('standalone generated modal demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-modal-demo.html', import.meta.url).href);
  await page.locator('#open-programmatic').click();
  await expect(page.locator('#playground')).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});
