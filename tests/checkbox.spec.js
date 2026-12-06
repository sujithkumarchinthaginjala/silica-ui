import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/checkbox.html');
  await page.evaluate(() => customElements.whenDefined('ui-checkbox'));
});

test('checkbox toggles checked/indeterminate, submits & resets FormData, and cleans up WebGL', async ({ page }) => {
  const md = page.locator('#mdCheck');
  await expect(md).toHaveAttribute('indeterminate', '');

  await page.locator('#toggleIndetBtn').click();
  await expect(md).not.toHaveAttribute('indeterminate', '');

  await page.locator('#toggleCheckBtn').click();
  await expect(md).toHaveAttribute('checked', '');
  await expect(page.locator('#eventLog')).toContainText('ui-checkbox-change');

  const form = page.locator('#demoForm');
  const terms = form.locator('ui-checkbox[name="terms"]');
  await form.getByRole('button', { name: 'Submit Form' }).click();
  await expect(page.locator('#formOut')).toContainText('Validation blocked');

  await terms.click();
  await expect(terms).toHaveAttribute('checked', '');
  await form.getByRole('button', { name: 'Submit Form' }).click();
  await expect(page.locator('#formOut')).toContainText('terms=accepted');
  await expect(page.locator('#formOut')).toContainText('telemetry=opt-in');

  await form.getByRole('button', { name: 'Reset Form' }).click();
  await expect(terms).not.toHaveAttribute('checked', '');

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('ui-checkbox')) el.remove();
    return !document.querySelector('[data-ui-glass-overlay="surface"]');
  });
  expect(cleanedUp).toBe(true);
});

test('standalone generated checkbox demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-checkbox-demo.html', import.meta.url).href);
  await page.locator('#toggleCheckBtn').click();
  await expect(page.locator('#mdCheck')).toHaveAttribute('checked', '');
  expect(errors).toEqual([]);
});

test('studio loads the checkbox demo', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#checkbox');
  await expect(page.locator('#demo')).toHaveAttribute('src', /demos\/ui-checkbox-demo\.html/);
});
