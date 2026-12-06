import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/modal.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('ui-modal'),
    customElements.whenDefined('ui-modal-view')
  ]));
});

test('modal opens from trigger morph, switches views, respects persistent mode, and restores focus', async ({ page }) => {
  const modal = page.locator('#playground');
  const openBtn = page.locator('#open-morph');

  await openBtn.click();
  await expect(modal).toHaveAttribute('open', '');
  await expect(page.locator('#events')).toContainText('ui-modal-open');
  await expect(modal.locator('ui-modal-view[name="menu"]')).toBeVisible();

  await modal.locator('[data-modal-view="invite"]').click();
  await expect(modal).toHaveAttribute('view', 'invite');
  await expect(modal.locator('ui-modal-view[name="invite"]')).toBeVisible();
  await expect(page.locator('#events')).toContainText('ui-modal-view');

  await page.locator('#persistent').check();
  await page.keyboard.press('Escape');
  await expect(modal).toHaveAttribute('open', '');
  await expect(page.locator('#events')).toContainText('ui-modal-blocked');

  await page.locator('#persistent').uncheck();
  await modal.locator('[data-modal-close="invited"]').click();
  await expect(modal).not.toHaveAttribute('open', '');
  await expect(page.locator('#events')).toContainText('ui-modal-close');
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
  await page.route('https://esm.sh/**', async route => {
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
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(new URL('../demos/ui-modal-demo.html', import.meta.url).href);
  await page.locator('#open-programmatic').click();
  await expect(page.locator('#playground')).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('studio loads the modal demo', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#modal');
  await expect(page.frameLocator('#demo').getByRole('heading', { name: 'Origin morph, fluid height.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open standalone' })).toHaveAttribute('href', './demos/ui-modal-demo.html?theme=light&speed=0.8');
});
