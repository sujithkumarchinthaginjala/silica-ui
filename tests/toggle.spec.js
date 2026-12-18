import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/toggle.html');
  await page.evaluate(() => customElements.whenDefined('sil-switch'));
});

test('toggle switches state via click/programmatic, participates in FormData/reset, and cleans up', async ({ page }) => {
  const auto = page.locator('#autoToggle');
  await expect(auto).toHaveAttribute('checked', '');

  await auto.evaluate((el) => {
    window.__toggleChanges = 0;
    el.addEventListener('sil-switch-change', () => { window.__toggleChanges += 1; });
  });

  await auto.click();
  await expect(auto).not.toHaveAttribute('checked', '');
  expect(await page.evaluate(() => window.__toggleChanges)).toBe(1);

  await auto.evaluate((el) => { el.checked = true; el.shape = 'rail'; });
  await expect(auto).toHaveAttribute('checked', '');
  await expect(auto).toHaveAttribute('shape', 'rail');

  const form = page.locator('#toggleForm');
  const guardrail = page.locator('#mdToggle');
  await form.getByRole('button', { name: 'Validate & submit' }).click();
  await expect(page.locator('#formOut')).toContainText('Validation blocked');

  await guardrail.click();
  await expect(guardrail).toHaveAttribute('checked', '');
  await form.getByRole('button', { name: 'Validate & submit' }).click();
  await expect(page.locator('#formOut')).toContainText('guardrail=enabled');
  await expect(page.locator('#formOut')).toContainText('autosync=on');

  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(guardrail).not.toHaveAttribute('checked', '');

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('sil-switch')) el.remove();
    return !document.querySelector('[data-sil-glass-overlay="surface"]');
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
  await page.goto(new URL('../demos/ui-toggle-demo.html', import.meta.url).href);
  await page.locator('#autoToggle').click();
  await expect(page.locator('#autoToggle')).not.toHaveAttribute('checked', '');
  expect(errors).toEqual([]);
});
