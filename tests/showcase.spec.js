import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('standalone input showcase configures fields, inspects events and exports code', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  // Supply the pinned CDN dependencies from the installed versions so this
  // file:// test exercises the standalone artifact even on an offline runner.
  await page.route('https://esm.sh/**', async route => {
    const modules = {
      '/three@0.160.0':'three/build/three.module.js',
      '/gsap@3.12.5':'gsap/index.js',
      '/gsap-core.js':'gsap/gsap-core.js',
      '/CSSPlugin.js':'gsap/CSSPlugin.js'
    };
    const file = modules[new URL(route.request().url()).pathname];
    const source = await readFile(new URL('../node_modules/' + file, import.meta.url), 'utf8');
    await route.fulfill({ contentType:'application/javascript', headers:{'Access-Control-Allow-Origin':'*'}, body: source });
  });
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({contentType:'text/css', body:''}));
  await page.goto(new URL('../demos/ui-input-docs.html', import.meta.url).href);
  expect(errors).toEqual([]);
  const config = page.locator('#controls');
  await config.getByLabel('type', {exact:true}).selectOption('password');
  await config.getByLabel('show-strength').check();
  await page.locator('#preview input.native-control').fill('PrivateValue9');
  await expect(page.locator('#events')).toContainText('••••••');
  await expect(page.locator('#events')).not.toContainText('PrivateValue9');
  await page.getByRole('button', {name:'React',exact:true}).click();
  await expect(page.locator('#snippet')).toContainText('show-strength={true}');
  await page.getByRole('button', {name:'Vue',exact:true}).click();
  await expect(page.locator('#snippet')).toContainText('<script setup>');
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.locator('[data-copy="snippet"]').click();
  // Windows clipboard text uses CRLF; compare the copied content with normalized newlines.
  expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')).toBe(await page.locator('#snippet').textContent());
  await page.getByLabel('Refraction grid').check();
  await expect(page.locator('html')).toHaveClass(/refraction-grid/);
  await page.getByRole('button', {name:'Botanical Jade swatch'}).click();
  await expect(page.locator('#palette')).toHaveValue('Jade');
});
