import { test, expect } from '@playwright/test';

test('studio switches demos and applies theme and motion settings', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({contentType:'text/css', body:''}));
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Components' });
  const demo = page.frameLocator('#demo');
  await expect(demo.getByRole('heading', { name: 'Launch control' })).toBeVisible();
  const publish = demo.getByRole('button', { name: 'Publish release' });
  await expect(publish).toBeDisabled();
  await demo.getByRole('button', { name: 'Run preflight' }).click();
  await expect(publish).toBeEnabled();
  await publish.click();
  await expect(demo.getByRole('status')).toHaveText('Atlas 2.4 is published in this preview.');
  await page.getByLabel('Theme').selectOption('dark');
  await page.getByLabel('Motion').selectOption('1.2');

  await nav.getByRole('link', { name: 'Dropdown' }).click();
  await expect(nav.getByRole('link', { name: 'Dropdown' })).toHaveAttribute('aria-current', 'page');
  await expect(demo.getByRole('heading', { name: 'Deployment history' })).toBeVisible();
  await expect(demo.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(demo.locator('html')).toHaveCSS('--ui-motion-speed', '1.2');
  await demo.getByRole('button', { name: 'All environments' }).click();
  await demo.locator('#environment').getByRole('option', { name: /staging/i }).click();
  await expect(demo.getByRole('status')).toHaveText('2 deployments');
  await expect(demo.getByText('Atlas 2.3.1', { exact: true })).toBeHidden();

  await nav.getByRole('link', { name: 'Input' }).click();
  await expect(demo.getByRole('heading', { name: 'Schedule a release' })).toBeVisible();
  await nav.getByRole('link', { name: 'Tabs' }).click();
  await demo.locator('.product').getByRole('tab', { name: 'Activity' }).click();
  await expect(demo.getByRole('heading', { name: 'Release activity' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open standalone' })).toHaveAttribute('href', './demos/ui-tabs-docs.html?theme=dark&speed=1.2');
  await page.goBack();
  await expect(page).toHaveURL(/#input$/);
  await expect(demo.getByRole('heading', { name: 'Schedule a release' })).toBeVisible();
});

test('input demo shows two columns and supplies placeholders for empty fields', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 840 });
  await page.goto('/demos/input.html');
  const grids = page.locator('.input-demo .examples');
  const release = page.getByRole('textbox', { name: 'Release name' });
  await expect(release).toBeVisible();
  for (const grid of await grids.all()) {
    await expect(grid).toHaveCSS('grid-template-columns', /^\d+(\.\d+)?px \d+(\.\d+)?px$/);
  }
  const emptyFields = page.locator('ui-input:not([value])');
  for (const field of await emptyFields.all()) {
    await expect(field).toHaveAttribute('label', /\S/);
    await expect(field).toHaveAttribute('placeholder', /\S/);
    await expect(field.locator('input, textarea')).toHaveAttribute('placeholder', /\S/);
  }
  const nameShell = await page.locator('ui-input[name="release"] [part="shell"]').boundingBox();
  const urlShell = await page.locator('ui-input[name="url"] [part="shell"]').boundingBox();
  expect(urlShell.x - (nameShell.x + nameShell.width)).toBeGreaterThan(12);
  await release.fill('Atlas 2.5');
  await expect(page.locator('#summary-release')).toHaveText('Atlas 2.5');
  await page.getByText('Preview access', { exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search reviewers' }).fill('Jules');
  await expect(page.getByText('Maya Chen')).toBeHidden();
  await expect(page.getByText('Jules Rivera')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 840 });
  for (const grid of await grids.all()) {
    await expect(grid).toHaveCSS('grid-template-columns', /^\d+(\.\d+)?px$/);
  }
});
