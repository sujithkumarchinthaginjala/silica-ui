import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/carousel.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('sil-carousel'),
    customElements.whenDefined('sil-carousel-slide')
  ]));
});

test('carousel navigates via buttons, keyboard, loop wrapping, and cleans up', async ({ page }) => {
  const carousel = page.locator('#playground');
  await expect(carousel).toHaveAttribute('index', '0');

  await carousel.evaluate((el) => {
    window.__carouselChanges = 0;
    el.addEventListener('sil-carousel-change', () => { window.__carouselChanges += 1; });
  });

  await carousel.evaluate((el) => el.next());
  await expect(carousel).toHaveAttribute('index', '1');
  expect(await page.evaluate(() => window.__carouselChanges)).toBe(1);

  await carousel.locator('[part="root"]').press('End');
  await expect(carousel).toHaveAttribute('index', '2');

  // Loop enabled -> next wraps cleanly to 0
  await carousel.locator('[part="root"]').press('ArrowRight');
  await expect(carousel).toHaveAttribute('index', '0');

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('sil-carousel')) el.remove();
    return !document.querySelector('[data-sil-glass-overlay="surface"]');
  });
  expect(cleanedUp).toBe(true);
});

test('standalone generated carousel demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-carousel-demo.html', import.meta.url).href);
  await page.locator('#playground').evaluate((el) => el.goTo(2));
  await expect(page.locator('#playground')).toHaveAttribute('index', '2');
  expect(errors).toEqual([]);
});
