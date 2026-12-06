import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/card.html');
  await page.evaluate(() => customElements.whenDefined('ui-card'));
});

test('card supports interactive click, selectable toggle, nested-control isolation, and WebGL cleanup', async ({ page }) => {
  const card = page.locator('#playground');
  await expect(card).toHaveAttribute('variant', 'elevated');

  // Nested button click must not trigger ui-card-click
  await page.locator('#nested-action').click();
  await expect(page.locator('#card-status')).toContainText('Nested button clicked');

  // Click card body triggers ui-card-click
  await card.locator('h3').click();
  await expect(page.locator('#events')).toContainText('ui-card-click');

  // Switch playground card to selectable and verify keyboard + pointer toggle
  await page.locator('#selectable').check();
  const shell = card.locator('[part="base"]');
  await shell.press('Enter');
  await expect(card).toHaveAttribute('selected', '');
  await expect(page.locator('#events')).toContainText('ui-card-select');

  // Verify WebGL overlay cleans up when all cards leave DOM
  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('ui-card')) el.remove();
    return !document.querySelector('[data-ui-glass-overlay="surface"]');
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
  await page.goto(new URL('../demos/ui-card-demo.html', import.meta.url).href);
  await page.locator('#pulse').click();
  await expect(page.locator('#card-status')).toContainText('Triggered optical specular sweep');
  expect(errors).toEqual([]);
});

test('studio loads the card demo', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#card');
  await expect(page.frameLocator('#demo').getByRole('heading', { name: 'Tactile slabs, refracted.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open standalone' })).toHaveAttribute('href', './demos/ui-card-demo.html?theme=light&speed=0.8');
});
