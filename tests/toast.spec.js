import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/toast.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('ui-toast'),
    customElements.whenDefined('ui-toast-stack')
  ]));
});

test('toast stack shows blades, morphs async promise in-place, and dismisses', async ({ page }) => {
  const stack = page.locator('#toast-stack');
  await page.locator('#push-info').click();
  await expect(stack.locator('ui-toast')).toHaveCount(1);
  await expect(page.locator('#events')).toContainText('ui-toast-open');

  await page.locator('#run-promise').click();
  await expect(stack.locator('ui-toast')).toHaveCount(2);
  await expect(stack.locator('ui-toast[variant="pending"]')).toHaveCount(1);
  await expect(page.locator('#events')).toContainText('ui-toast-morph');
  await expect(stack.locator('ui-toast[variant="success"]')).toHaveCount(1);

  await page.locator('#dismiss-all').click();
  await expect(stack.locator('ui-toast')).toHaveCount(0);
});

test('standalone generated toast demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-toast-demo.html', import.meta.url).href);
  await page.locator('#push-info').click();
  await expect(page.locator('#toast-stack ui-toast')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('studio loads the toast demo and toast shares identical spatial glass surface with snackbar', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.goto('/#toast');
  await expect(page.frameLocator('#demo').getByRole('heading', { name: 'Layered alerts, in focus.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open standalone' })).toHaveAttribute('href', './demos/ui-toast-demo.html?theme=light&speed=0.8');

  await page.goto('/tests/fixtures/smoke.html');
  const styles = await page.evaluate(async () => {
    await import('/src/index.js');
    const snack = document.createElement('ui-snackbar');
    snack.setAttribute('inline', '');
    snack.setAttribute('open', '');
    snack.setAttribute('message', 'Saved');
    const toast = document.createElement('ui-toast');
    toast.setAttribute('inline', '');
    toast.setAttribute('title', 'Saved');
    document.body.append(snack, toast);

    const pick = el => {
      const s = getComputedStyle(el);
      return {
        bg: s.backgroundImage,
        blur: s.backdropFilter,
        border: s.borderColor,
        shadow: s.boxShadow,
        radius: s.borderRadius
      };
    };
    const out = {};
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme;
      out[theme] = {
        snack: pick(snack.shadowRoot.querySelector('[part="chassis"]')),
        toast: pick(toast.shadowRoot.querySelector('[part="blade"]'))
      };
    }
    snack.remove();
    toast.remove();
    return out;
  });
  expect(styles.light.snack).toEqual(styles.light.toast);
  expect(styles.dark.snack).toEqual(styles.dark.toast);
});
