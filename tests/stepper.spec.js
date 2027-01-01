import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/stepper.html');
  await page.evaluate(() => customElements.whenDefined('sil-stepper'));
});

test('supplied deck uses its plates, stages, API and error guards', async ({ page }) => {
  const flow = page.locator('#playground');
  await flow.evaluate((el) => {
    window.__blockedCount = 0;
    el.addEventListener('sil-step-blocked', () => { window.__blockedCount += 1; });
  });

  await expect(flow.getByRole('button', { name: /2. Review/ })).toHaveAttribute('aria-current', 'step');
  await expect(flow.getByRole('region', { name: 'Review' })).toBeVisible();
  await flow.getByRole('button', { name: /4. Deploy/ }).click();
  await expect(flow).toHaveAttribute('active', '1');
  expect(await page.evaluate(() => window.__blockedCount)).toBe(1);

  await flow.evaluate((el) => el.setStepState(1, 'error'));
  expect(await flow.evaluate((el) => el.next())).toBe(false);
  await expect(flow).toHaveAttribute('active', '1');

  await flow.evaluate((el) => el.setStepState(1, 'pending'));
  await page.locator('#next').click();
  await expect(flow).toHaveAttribute('active', '2');
  await page.locator('#next').click();
  await page.locator('#next').click();
  expect(await flow.evaluate((el) => el.matches(':state(completed)'))).toBe(true);

  await flow.evaluate((el) => el.reset());
  await expect(flow).toHaveAttribute('active', '0');
});

test('vertical split and inline keep one named panel visible', async ({ page }) => {
  const flow = page.locator('#playground');
  await flow.evaluate((el) => { el.orientation = 'vertical'; el.layout = 'inline'; });
  await expect(flow.locator('.inline-panel-host')).toHaveCount(1);
  await expect(flow.getByRole('region', { name: 'Review' })).toBeVisible();
  await expect(flow.locator('.stage')).toBeHidden();
  await page.locator('#next').click();
  await expect(flow.getByRole('region', { name: 'Approve' })).toBeVisible();
  await expect(flow.locator('sil-step-panel:not([hidden])')).toHaveCount(1);
  await flow.locator('sil-step').nth(2).evaluate((el) => el.label = 'Updated approval');
  await expect(flow.getByRole('region', { name: 'Updated approval' })).toBeVisible();
});

test('keyboard moves focus without activation and skips disabled steps', async ({ page }) => {
  const example = page.locator('#split-example');
  await example.getByRole('button', { name: /1. Identity/ }).focus();
  await page.keyboard.press('End');
  await expect(example.getByRole('button', { name: /2. Access/ })).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(example).toHaveAttribute('active', '0');
  await expect(example.getByRole('button', { name: /1. Identity/ })).toBeFocused();

  const flow = page.locator('#playground');
  await flow.evaluate((el) => { el.linear = false; el.dir = 'rtl'; });
  await flow.getByRole('button', { name: /2. Review/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(flow.getByRole('button', { name: /1. Scope/ })).toBeFocused();
  await expect(flow).toHaveAttribute('active', '1');
});

test('Silica accent inherits overrides and sizes use the shared 36/44/52 scale', async ({ page }) => {
  const flow = page.locator('#playground');
  const color = () => flow.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('.plate[aria-current] .plate-index')).color);
  expect(await color()).toBe('rgb(88, 84, 180)');
  await page.evaluate(() => document.documentElement.style.setProperty('--sil-primary', '#0f7b4b'));
  await expect.poll(color).toBe('rgb(15, 123, 75)');

  for (const [size, height] of [['sm', 36], ['md', 44], ['lg', 52]]) {
    await flow.evaluate((el, s) => { el.size = s; }, size);
    expect(await flow.evaluate((el) => el.shadowRoot.querySelector('.plate').getBoundingClientRect().height)).toBe(height);
  }
  await flow.evaluate((el) => el.style.setProperty('--sil-control-height-lg', '62px'));
  expect(await flow.evaluate((el) => el.shadowRoot.querySelector('.plate').getBoundingClientRect().height)).toBe(62);
});

test('lazy properties survive upgrade, reflection notifies and text is safe', async ({ page }) => {
  const result = await page.evaluate(() => {
    const C = customElements.get('sil-stepper'), S = customElements.get('sil-step');
    const host = document.createElement('test-deck');
    host.active = 1;
    host.label = 'Upgrade flow';
    for (let i = 0; i < 2; i++) {
      const step = document.createElement('test-step');
      step.label = i ? 'Second' : '<img src=x>';
      host.append(step);
    }
    document.body.append(host);
    customElements.define('test-step', class extends S {});
    const preserved = host.firstElementChild.label;
    host.replaceChildren();
    for (let i = 0; i < 2; i++) {
      const step = document.createElement('sil-step');
      step.label = i ? 'Second' : preserved;
      host.append(step);
    }
    customElements.define('test-deck', class extends C {});
    let event;
    host.addEventListener('sil-step-change', (e) => event = e.detail.index);
    host.active = 0;
    return { preserved, event, active: host.getAttribute('active'), images: host.shadowRoot.querySelectorAll('img').length, label: host.label, focus: host.shadowRoot.delegatesFocus };
  });
  expect(result).toEqual({ preserved: '<img src=x>', event: 0, active: '0', images: 0, label: 'Upgrade flow', focus: true });
});

test('reduced motion, forced colors, shared styles and removal cleanup', async ({ page }) => {
  expect(await page.evaluate(() => {
    const a = document.querySelector('#playground'), b = document.querySelector('#split-example');
    return a.shadowRoot.adoptedStyleSheets[0] === b.shadowRoot.adoptedStyleSheets[0];
  })).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
  const flow = page.locator('#playground');
  await flow.evaluate((el) => el.active = 0);
  expect(await flow.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('.plate[aria-current]')).outlineStyle)).toBe('solid');
  expect(await flow.evaluate((el) => getComputedStyle(el.shadowRoot.querySelector('.plate')).transitionDuration)).toBe('0s');
  const cleanup = await page.evaluate(() => {
    const elements = [...document.querySelectorAll('sil-stepper')], first = elements[0];
    elements.forEach((el) => el.remove());
    const gone = !document.querySelector('[data-sil-glass-overlay="surface"]');
    document.body.append(first);
    return { gone, navs: first.shadowRoot.querySelectorAll('nav').length, styles: first.shadowRoot.adoptedStyleSheets.length };
  });
  expect(cleanup).toEqual({ gone: true, navs: 1, styles: 1 });
});

test('standalone generated stepper demo works with CSS and WebGL fallbacks', async ({ page }) => {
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
  await page.goto(new URL('../demos/ui-stepper-demo.html', import.meta.url).href);
  await page.locator('#next').click();
  await expect(page.locator('#playground')).toHaveAttribute('active', '2');
  expect(await page.locator('#playground').evaluate((el) => Boolean(el.shadowRoot.querySelector('style')))).toBe(true);
  expect(errors).toEqual([]);
});

test('mobile uses a stacked rail cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.locator('#playground').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('lens slides smoothly without stretch distortion, preserves plates, and aligns without border offset', async ({ page }) => {
  const flow = page.locator('#playground');
  await flow.evaluate((el) => { el.linear = false; el.goTo(0); });
  await page.waitForTimeout(400);

  const firstPlate = flow.locator('.plate').first();
  const initialBox = await firstPlate.boundingBox();
  const initialLens = await flow.locator('.lens').boundingBox();
  expect(Math.abs(initialLens.x - initialBox.x)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(initialLens.y - initialBox.y)).toBeLessThanOrEqual(0.5);

  const slideState = await flow.evaluate(async () => {
    const stepper = document.querySelector('#playground');
    const before = stepper.shadowRoot.querySelector('.plate');
    const startLeft = stepper.shadowRoot.querySelectorAll('.plate')[0].getBoundingClientRect().left;
    stepper.goTo(2);
    // Sample while the 180ms cubic-bezier(0.16, 1, 0.3, 1) slide is mid-flight.
    await new Promise((r) => setTimeout(r, 30));
    const after = stepper.shadowRoot.querySelector('.plate');
    const lens = stepper.shadowRoot.querySelector('.lens').getBoundingClientRect();
    const target = stepper.shadowRoot.querySelectorAll('.plate')[2].getBoundingClientRect();
    return {
      sameNode: before === after,
      noStretch: Math.abs(lens.width - target.width) <= 0.5,
      midFlight: lens.left > startLeft + 5 && lens.left < target.left - 5,
      lensAnimating: stepper.shadowRoot.querySelector('.lens').getAnimations().length > 0
    };
  });
  expect(slideState).toEqual({ sameNode: true, noStretch: true, midFlight: true, lensAnimating: true });

  await page.waitForTimeout(1200);
  const settledBox = await flow.locator('.plate').nth(2).boundingBox();
  const settledLens = await flow.locator('.lens').boundingBox();
  expect(Math.abs(settledLens.x - settledBox.x)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(settledLens.width - settledBox.width)).toBeLessThanOrEqual(0.5);
});
