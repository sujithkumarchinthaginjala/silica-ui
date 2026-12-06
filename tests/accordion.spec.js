import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/accordion.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('ui-accordion'),
    customElements.whenDefined('ui-accordion-item')
  ]));
});

test('accordion toggles items, respects multiple/single mode, navigates via keyboard, and cleans up WebGL', async ({ page }) => {
  const acc = page.locator('#playground');
  const first = acc.locator('ui-accordion-item').nth(0);
  const second = acc.locator('ui-accordion-item').nth(1);
  const third = acc.locator('ui-accordion-item').nth(2);

  await expect(first).toHaveAttribute('open', '');
  await expect(second).not.toHaveAttribute('open', '');

  // Single-expand closes first when opening second
  await second.getByRole('button').click();
  await expect(second).toHaveAttribute('open', '');
  await expect(first).not.toHaveAttribute('open', '');
  await expect(page.locator('#events')).toContainText('ui-accordion-change');

  // Keyboard navigation skips disabled 4th item and wraps smoothly
  await third.getByRole('button').focus();
  await page.keyboard.press('ArrowDown');
  await expect(first.getByRole('button')).toBeFocused();
  await page.keyboard.press('End');
  await expect(third.getByRole('button')).toBeFocused();

  // Shared 38 / 46 / 54px trigger sizing
  for (const [size, height] of [['sm', 38], ['md', 46], ['lg', 54]]) {
    await page.locator('#size').selectOption(size);
    const triggerH = await second.evaluate(el => el.shadowRoot.querySelector('.trigger').getBoundingClientRect().height);
    expect(triggerH).toBeCloseTo(height, 1);
  }

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('ui-accordion')) el.remove();
    return !document.querySelector('[data-ui-glass-overlay="surface"]');
  });
  expect(cleanedUp).toBe(true);
});

test('standalone generated accordion demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-accordion-demo.html', import.meta.url).href);
  await page.locator('#collapse-all').click();
  await expect(page.locator('#acc-status')).toHaveText('All items collapsed');
  expect(errors).toEqual([]);
});

test('studio loads the accordion demo', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#accordion');
  await expect(page.frameLocator('#demo').getByRole('heading', { name: 'Plates that elevate and unfold.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open standalone' })).toHaveAttribute('href', './demos/ui-accordion-demo.html?theme=light&speed=0.8');
});
