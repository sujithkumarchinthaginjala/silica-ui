import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/toggle.html');
  await page.evaluate(() => customElements.whenDefined('ui-toggle'));
});

test('toggle switches state via click/programmatic, participates in FormData/reset, and cleans up WebGL', async ({ page }) => {
  const md = page.locator('#mdToggle');
  await expect(md).toHaveAttribute('checked', '');

  await md.click();
  await expect(md).not.toHaveAttribute('checked', '');
  await expect(page.locator('#eventLog')).toContainText('ui-toggle-change');

  await page.locator('#programToggleBtn').click();
  await expect(md).toHaveAttribute('checked', '');

  await page.locator('#toggleShapeBtn').click();
  await expect(md).toHaveAttribute('shape', 'rail');

  const form = page.locator('#toggleForm');
  const guardrail = form.locator('ui-toggle[name="guardrail"]');
  await form.getByRole('button', { name: 'Submit Form' }).click();
  await expect(page.locator('#formOut')).toContainText('Validation blocked');

  await guardrail.click();
  await expect(guardrail).toHaveAttribute('checked', '');
  await form.getByRole('button', { name: 'Submit Form' }).click();
  await expect(page.locator('#formOut')).toContainText('guardrail=enabled');
  await expect(page.locator('#formOut')).toContainText('autosync=on');

  await form.getByRole('button', { name: 'Reset Form' }).click();
  await expect(guardrail).not.toHaveAttribute('checked', '');

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('ui-toggle')) el.remove();
    return !document.querySelector('[data-ui-glass-overlay="surface"]');
  });
  expect(cleanedUp).toBe(true);
});

test('standalone generated toggle demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-toggle-demo.html', import.meta.url).href);
  await page.locator('#programToggleBtn').click();
  await expect(page.locator('#mdToggle')).not.toHaveAttribute('checked', '');
  expect(errors).toEqual([]);
});

test('studio loads the toggle demo', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#toggle');
  await expect(page.locator('#demo')).toHaveAttribute('src', /demos\/ui-toggle-demo\.html/);
});
