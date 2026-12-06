import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/radio.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('ui-radio-group'),
    customElements.whenDefined('ui-radio'),
    customElements.whenDefined('ui-checkbox')
  ]));
});

test('radio group enforces mutual exclusion, unlocks/locks nested child checkboxes, and cleans up WebGL', async ({ page }) => {
  const form = page.locator('#planForm');
  const group = page.locator('#planGroup');
  const edge = group.locator('ui-radio[value="edge"]');
  const custom = group.locator('ui-radio[value="custom"]');
  const telemetry = custom.locator('ui-checkbox[value="telemetry"]');
  const shaders = custom.locator('ui-checkbox[value="shaders"]');

  // Initially unselected custom radio locks its child checkboxes
  await expect(telemetry).toHaveAttribute('disabled', '');

  // Required group blocks submit when unset
  await form.getByRole('button', { name: 'Submit Tier' }).click();
  await expect(page.locator('#planOut')).toContainText('Validation blocked');

  // Selecting custom radio unlocks child checkboxes & preserves FormData entries
  await custom.locator('.control').click();
  await expect(group).toHaveAttribute('value', 'custom');
  await expect(telemetry).not.toHaveAttribute('disabled', '');

  await shaders.click();
  await expect(shaders).toHaveAttribute('checked', '');

  await form.getByRole('button', { name: 'Submit Tier' }).click();
  await expect(page.locator('#planOut')).toContainText('plan=custom');
  await expect(page.locator('#planOut')).toContainText('addons=shaders');

  // Switching to edge re-locks custom child checkboxes and submits only plan=edge
  await edge.locator('.control').click();
  await expect(group).toHaveAttribute('value', 'edge');
  await expect(telemetry).toHaveAttribute('disabled', '');
  await form.getByRole('button', { name: 'Submit Tier' }).click();
  await expect(page.locator('#planOut')).toContainText('plan=edge');
  await expect(page.locator('#planOut')).not.toContainText('addons=shaders');

  // Keyboard ArrowDown moves to custom again
  await edge.evaluate(el => el.focusOption());
  await page.keyboard.press('ArrowDown');
  await expect(group).toHaveAttribute('value', 'custom');
  await expect(page.locator('#eventLog')).toContainText('ui-radio-change');

  // Reset restores empty initial selection
  await form.getByRole('button', { name: 'Reset Form' }).click();
  await expect(custom).not.toHaveAttribute('checked', '');

  const cleanedUp = await page.evaluate(() => {
    for (const el of document.querySelectorAll('ui-radio-group, ui-radio, ui-checkbox')) el.remove();
    return !document.querySelector('[data-ui-glass-overlay="surface"]');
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
  await page.goto(new URL('../demos/ui-radio-demo.html', import.meta.url).href);
  await page.locator('#planGroup ui-radio[value="custom"] .control').click();
  await expect(page.locator('#planGroup')).toHaveAttribute('value', 'custom');
  expect(errors).toEqual([]);
});

test('studio loads the radio demo', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#radio');
  await expect(page.locator('#demo')).toHaveAttribute('src', /demos\/ui-radio-demo\.html/);
});
