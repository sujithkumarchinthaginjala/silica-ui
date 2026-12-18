import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/accordion.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('sil-accordion'),
    customElements.whenDefined('sil-accordion-item')
  ]));
});

test('accordion toggles items, respects single mode, navigates via keyboard, and shares 36/44/52px sizing', async ({ page }) => {
  const acc = page.locator('#playground');
  const first = acc.locator('sil-accordion-item').nth(0);
  const second = acc.locator('sil-accordion-item').nth(1);
  const third = acc.locator('sil-accordion-item').nth(2);

  await expect(first).toHaveAttribute('open', '');
  await expect(second).not.toHaveAttribute('open', '');

  await acc.evaluate((el) => {
    window.__accChanges = 0;
    el.addEventListener('sil-accordion-change', () => { window.__accChanges += 1; });
  });

  // Single-expand closes first when opening second
  await second.getByRole('button').click();
  await expect(second).toHaveAttribute('open', '');
  await expect(first).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => window.__accChanges)).toBeGreaterThan(0);

  // Keyboard navigation skips disabled 4th item and wraps smoothly
  await third.getByRole('button').focus();
  await page.keyboard.press('ArrowDown');
  await expect(first.getByRole('button')).toBeFocused();
  await page.keyboard.press('End');
  await expect(third.getByRole('button')).toBeFocused();

  // Shared 36 / 44 / 52px Silica trigger sizing
  for (const [size, height] of [['sm', 36], ['md', 44], ['lg', 52]]) {
    await acc.evaluate((el, s) => el.setAttribute('size', s), size);
    const triggerH = await second.evaluate((el) => el.shadowRoot.querySelector('.trigger').getBoundingClientRect().height);
    expect(triggerH).toBeCloseTo(height, 1);
  }

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('sil-accordion')) el.remove();
    return !document.querySelector('[data-sil-glass-overlay="surface"]');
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
  await page.goto(new URL('../demos/ui-accordion-demo.html', import.meta.url).href);
  await page.locator('#playground sil-accordion-item').nth(1).getByRole('button').click();
  await expect(page.locator('#playground sil-accordion-item').nth(1)).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});
