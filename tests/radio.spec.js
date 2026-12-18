import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/radio.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('sil-radio-group'),
    customElements.whenDefined('sil-radio'),
    customElements.whenDefined('sil-checkbox')
  ]));
});

test('radio group enforces mutual exclusion, unlocks/locks nested child checkboxes, and cleans up', async ({ page }) => {
  const group = page.locator('#planGroup');
  const workspace = group.locator('sil-radio[value="workspace"]');
  const custom = group.locator('sil-radio[value="custom"]');
  const nestedCheck = page.locator('#nestedCheck');

  // Unselected collapsible radio keeps nested child checkbox locked
  await expect(group).toHaveAttribute('value', 'private');
  await expect(nestedCheck).toHaveAttribute('disabled', '');

  // Selecting workspace radio unlocks nested checkbox
  await workspace.locator('.control').click();
  await expect(group).toHaveAttribute('value', 'workspace');
  await expect(nestedCheck).not.toHaveAttribute('disabled', '');

  // Selecting custom re-locks workspace nested checkbox
  await custom.locator('.control').click();
  await expect(group).toHaveAttribute('value', 'custom');
  await expect(nestedCheck).toHaveAttribute('disabled', '');

  // Keyboard ArrowUp moves focus & selection back to workspace
  await group.evaluate((el) => {
    window.__radioChanges = 0;
    el.addEventListener('sil-radio-change', () => { window.__radioChanges += 1; });
  });
  await custom.evaluate((el) => el.focusOption());
  await page.keyboard.press('ArrowUp');
  await expect(group).toHaveAttribute('value', 'workspace');
  expect(await page.evaluate(() => window.__radioChanges)).toBeGreaterThan(0);

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('sil-radio-group, sil-radio, sil-checkbox')) el.remove();
    return !document.querySelector('[data-sil-glass-overlay="surface"]');
  });
  expect(cleanedUp).toBe(true);
});

test('standalone generated radio demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-radio-demo.html', import.meta.url).href);
  await page.locator('#planGroup sil-radio[value="custom"] .control').click();
  await expect(page.locator('#planGroup')).toHaveAttribute('value', 'custom');
  expect(errors).toEqual([]);
});
