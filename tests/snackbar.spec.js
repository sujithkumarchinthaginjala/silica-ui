import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/snackbar.html');
  await page.evaluate(() => customElements.whenDefined('sil-snackbar'));
});

test('snackbar opens, replaces in-place, pauses on hover, and dismisses on Escape', async ({ page }) => {
  const snackbar = page.locator('#playground');
  await snackbar.evaluate((el) => {
    window.__snackEvents = [];
    for (const ev of ['sil-snackbar-open', 'sil-snackbar-replace', 'sil-snackbar-dismiss']) {
      el.addEventListener(ev, () => window.__snackEvents.push(ev));
    }
  });

  await page.locator('#show-snack').click();
  await expect(snackbar.locator('[part="chassis"]')).toBeVisible();
  await expect(snackbar.locator('[part="message"]')).toContainText('Workspace changes saved.');
  expect(await snackbar.evaluate((el) => el.matches(':state(open)'))).toBe(true);

  await snackbar.locator('[part="chassis"]').hover();
  expect(await snackbar.evaluate((el) => el.matches(':state(paused)'))).toBe(true);

  await snackbar.evaluate((el) => el.show({ message: 'Rollback guard armed', variant: 'warning' }));
  await expect(snackbar.locator('[part="message"]')).toContainText('Rollback guard armed');
  expect(await page.evaluate(() => window.__snackEvents)).toContain('sil-snackbar-replace');

  await page.keyboard.press('Escape');
  await expect(snackbar.locator('[part="chassis"]')).toBeHidden();
  expect(await page.evaluate(() => window.__snackEvents)).toContain('sil-snackbar-dismiss');
  expect(await snackbar.evaluate((el) => el.matches(':state(open)'))).toBe(false);
});

test('Silica accent overrides inherit and inline sizes match 36/44/52px scale', async ({ page }) => {
  const smInline = page.locator('#sizes sil-snackbar[size="sm"]');
  const smColor = () => smInline.evaluate((el) =>
    getComputedStyle(el.shadowRoot.querySelector('[part="filament"]')).backgroundColor
  );

  expect(await smColor()).toBe('rgb(88, 84, 180)');
  await page.evaluate(() => document.documentElement.style.setProperty('--sil-primary', '#0f7b4b'));
  await expect.poll(smColor).toBe('rgb(15, 123, 75)');

  for (const [size, height] of [['sm', 36], ['md', 44], ['lg', 52]]) {
    const h = await page.locator(`#sizes sil-snackbar[size="${size}"]`).evaluate((el) =>
      el.shadowRoot.querySelector('[part="chassis"]').getBoundingClientRect().height
    );
    expect(h).toBe(height);
  }

  await smInline.evaluate((el) => el.style.setProperty('--sil-control-height-sm', '42px'));
  expect(await smInline.evaluate((el) =>
    el.shadowRoot.querySelector('[part="chassis"]').getBoundingClientRect().height
  )).toBe(42);
});

test('lazy properties survive upgrade, XSS text is safe, shared styles & cleanup work', async ({ page }) => {
  const result = await page.evaluate(() => {
    const S = customElements.get('sil-snackbar');
    const host = document.createElement('test-snack');
    host.position = 'bottom-left';
    host.size = 'lg';
    host.message = '<img src=x onerror=alert(1)>';
    host.open = true;
    document.body.append(host);
    customElements.define('test-snack', class extends S {});
    const out = {
      position: host.position,
      size: host.size,
      open: host.open,
      images: host.shadowRoot.querySelectorAll('img').length,
      text: host.shadowRoot.querySelector('[part="message"]').textContent,
      focus: host.shadowRoot.delegatesFocus
    };
    host.remove();
    return out;
  });
  expect(result).toEqual({
    position: 'bottom-left',
    size: 'lg',
    open: true,
    images: 0,
    text: '<img src=x onerror=alert(1)>',
    focus: true
  });

  expect(await page.evaluate(() => {
    const [a, b] = document.querySelectorAll('#sizes sil-snackbar');
    return a.shadowRoot.adoptedStyleSheets[0] === b.shadowRoot.adoptedStyleSheets[0];
  })).toBe(true);

  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
  await page.locator('#show-snack').click();
  expect(await page.locator('#playground').evaluate((el) =>
    getComputedStyle(el.shadowRoot.querySelector('[part="filament"]')).transitionDuration
  )).toBe('0s');

  const gone = await page.evaluate(() => {
    document.querySelectorAll('sil-snackbar').forEach((el) => el.remove());
    return !document.querySelector('[data-sil-glass-overlay="overlay"]');
  });
  expect(gone).toBe(true);
});

test('standalone generated snackbar demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-snackbar-demo.html', import.meta.url).href);
  await page.locator('#show-snack').click();
  await expect(page.locator('#playground [part="chassis"]')).toBeVisible();
  expect(await page.locator('#playground').evaluate((el) => Boolean(el.shadowRoot.querySelector('style')))).toBe(true);
  expect(errors).toEqual([]);
});
