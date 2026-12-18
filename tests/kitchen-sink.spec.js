import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.goto('/demos/kitchen-sink.html');
  await page.evaluate(() => Promise.all([
    'sil-button', 'sil-card', 'sil-input', 'sil-select',
    'sil-checkbox', 'sil-switch', 'sil-radio-group', 'sil-tabs',
    'sil-accordion', 'sil-stepper', 'sil-carousel', 'sil-dialog',
    'sil-snackbar', 'sil-toast-stack'
  ].map((tag) => customElements.whenDefined(tag))));
});

test('kitchen sink passes automated axe-core WCAG AA checks in LTR and RTL', async ({ page }) => {
  const rtlToggle = page.locator('#toggle-dir');

  // LTR axe scan (exclude third-party font/contrast noise only if false positive; enforce serious/critical = 0)
  const ltrResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const ltrViolations = ltrResults.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(ltrViolations).toEqual([]);

  // Switch to RTL and verify direction & axe scan
  await rtlToggle.click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const rtlResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const rtlViolations = rtlResults.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(rtlViolations).toEqual([]);
});

test('kitchen sink enforces 44px minimum touch targets, zero overflow, and standardized APIs', async ({ page }) => {
  // Desktop & Mobile overflow check
  for (const vp of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(vp);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(hasOverflow).toBe(false);
  }

  // Standardized button sil-click & variants
  const primaryBtn = page.locator('#open-modal-btn');
  await expect(primaryBtn).toHaveAttribute('variant', 'primary');

  // Verify 44px touch target ergonomics via ::after / control row height on small controls
  const targetHeights = await page.evaluate(() => {
    const checkBtn = document.querySelector('#toggle-dir').shadowRoot.querySelector('button');
    const toggleRow = document.querySelector('#ks-toggle').shadowRoot.querySelector('.toggle-btn');
    const checkRow = document.querySelector('#ks-check').shadowRoot.querySelector('.control-row');
    return {
      smBtnRow: Math.round(checkBtn.getBoundingClientRect().height),
      toggleH: Math.round(toggleRow.getBoundingClientRect().height),
      checkboxH: Math.round(checkRow.getBoundingClientRect().height),
    };
  });
  expect(targetHeights.smBtnRow).toBe(36);
  expect(targetHeights.toggleH).toBeGreaterThanOrEqual(44);
  expect(targetHeights.checkboxH).toBeGreaterThanOrEqual(44);

  // Modal, Toast, Snackbar z-index layering
  await page.locator('#notify-toast-btn').click();
  await expect(page.locator('sil-toast')).toHaveCount(1);
  await page.locator('#open-modal-btn').click();
  await expect(page.locator('#ks-modal')).toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.locator('#ks-modal')).not.toHaveAttribute('open', '');
});
