import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/toast.html');
  await page.evaluate(() => Promise.all([
    customElements.whenDefined('sil-toast'),
    customElements.whenDefined('sil-toast-stack')
  ]));
});

test('toast stack shows blades, morphs async promise in-place, and dismisses', async ({ page }) => {
  const stack = page.locator('#toast-stack');
  await stack.evaluate((el) => {
    window.__toastEvents = [];
    for (const ev of ['sil-toast-open', 'sil-toast-morph']) {
      el.addEventListener(ev, () => window.__toastEvents.push(ev));
    }
  });

  await page.locator('#push-info').click();
  await expect(stack.locator('sil-toast')).toHaveCount(1);
  expect(await page.evaluate(() => window.__toastEvents)).toContain('sil-toast-open');

  await page.locator('#run-promise').click();
  await expect(stack.locator('sil-toast')).toHaveCount(2);
  await expect(stack.locator('sil-toast[variant="pending"]')).toHaveCount(1);
  await expect(stack.locator('sil-toast[variant="success"]')).toHaveCount(1);
  expect(await page.evaluate(() => window.__toastEvents)).toContain('sil-toast-morph');

  await page.locator('#dismiss-all').click();
  await expect(stack.locator('sil-toast')).toHaveCount(0);
});

test('standalone generated toast demo works with CSSStyleSheet and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-toast-demo.html', import.meta.url).href);
  await page.locator('#push-info').click();
  await expect(page.locator('#toast-stack sil-toast')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('toast shares identical raised contour surface with snackbar across Chalk Light and Graphite Dark', async ({ page }) => {
  await page.goto('/tests/fixtures/smoke.html');
  const styles = await page.evaluate(async () => {
    await import('/src/register.js');
    const snack = document.createElement('sil-snackbar');
    snack.setAttribute('inline', '');
    snack.setAttribute('open', '');
    snack.setAttribute('message', 'Saved');
    const toast = document.createElement('sil-toast');
    toast.setAttribute('inline', '');
    toast.setAttribute('title', 'Saved');
    document.body.append(snack, toast);

    const pick = (el) => {
      const s = getComputedStyle(el);
      return {
        bg: s.backgroundImage,
        bgColor: s.backgroundColor,
        blur: s.backdropFilter,
        border: `${s.borderTopColor} ${s.borderRightColor} ${s.borderBottomColor} ${s.borderLeftColor}`,
        shadow: s.boxShadow,
        radius: `${s.borderTopLeftRadius} ${s.borderTopRightRadius} ${s.borderBottomRightRadius} ${s.borderBottomLeftRadius}`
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
