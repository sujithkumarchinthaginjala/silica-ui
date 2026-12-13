import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('silica specimen board switches views, toggles fallbacks, exercises live components, and passes axe-core', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => Promise.all([
    'ui-button', 'ui-input', 'ui-card', 'ui-dropdown', 'ui-modal',
    'ui-accordion', 'ui-carousel', 'ui-checkbox', 'ui-radio', 'ui-tabs',
    'ui-stepper', 'ui-snackbar', 'ui-toast', 'ui-toggle'
  ].map((t) => customElements.whenDefined(t))));

  // Compare themes shows both Chalk Light and Graphite Dark side-by-side
  const lightBoard = page.locator('.light-board');
  const darkBoard = page.locator('.dark-board');
  await expect(lightBoard).toBeVisible();
  await expect(darkBoard).toBeVisible();

  await page.getByRole('button', { name: 'Light only' }).click();
  await expect(lightBoard).toBeVisible();
  await expect(darkBoard).toBeHidden();

  await page.getByRole('button', { name: 'Dark only' }).click();
  await expect(darkBoard).toBeVisible();
  await expect(lightBoard).toBeHidden();

  await page.getByRole('button', { name: 'Compare themes' }).click();
  await expect(lightBoard).toBeVisible();
  await expect(darkBoard).toBeVisible();

  // Solid edge fallback and contour light controls
  await page.getByRole('button', { name: /Solid edge fallback/ }).click();
  await expect(page.locator('#root')).toHaveClass(/solid-edges/);
  await page.getByRole('button', { name: /Contour light/ }).click();
  await expect(page.locator('#root')).toHaveClass(/contour-off/);
  await page.getByRole('button', { name: /Solid edge fallback/ }).click();
  await page.getByRole('button', { name: /Contour light/ }).click();

  // Interactive specimens on the Chalk Light board
  await lightBoard.locator('.signature-action').click();
  await expect(lightBoard.locator('.signature-action')).toHaveAttribute('data-state', 'saving');

  await lightBoard.locator('ui-tabs').getByRole('tab', { name: 'Activity' }).click();
  await expect(lightBoard.locator('ui-tabs').getByRole('heading', { name: 'Everything is up to date.' })).toBeVisible();

  await lightBoard.locator('[data-step-next="light"]').click();
  await expect(lightBoard.locator('#light-stepper')).toHaveAttribute('active', '1');

  const openModalBtn = lightBoard.locator('[data-open-modal="light"]');
  await openModalBtn.click();
  await expect(page.locator('#light-modal')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('#light-modal')).not.toHaveAttribute('open', '');

  // Accessibility & runtime error verification across both Light and Dark boards
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations).toEqual([]);
  expect(errors).toEqual([]);
});
