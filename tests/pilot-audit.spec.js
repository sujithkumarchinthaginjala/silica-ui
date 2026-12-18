import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOT_DIR = process.env.PILOT_SHOT_DIR || 'test-results/pilot-after';

test('pilot components align sizing, preserve dark theme, render crisp light crystal glass, pass axe-core, and manage dialog focus', async ({ page }) => {
  const shaderErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' && msg.text().includes('THREE.WebGLProgram')) {
      shaderErrors.push(msg.text());
    }
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/demos/pilot-compare.html?theme=dark');
  await page.evaluate(() => Promise.all(['sil-button', 'sil-input', 'sil-card', 'sil-dialog'].map((t) => customElements.whenDefined(t))));
  await page.waitForTimeout(250);

  // Measure side-by-side Button vs Text Input geometry & Dark regression tokens
  const darkMetrics = await page.evaluate(() => {
    const read = (sel, partSel) => {
      const host = document.querySelector(sel);
      const el = host.shadowRoot.querySelector(partSel);
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        height: Math.round(r.height * 10) / 10,
        radius: parseFloat(cs.borderTopLeftRadius),
        padL: parseFloat(cs.paddingLeft),
        padR: parseFloat(cs.paddingRight),
        fontSize: parseFloat(cs.fontSize),
        bg: cs.backgroundColor,
        bgImg: cs.backgroundImage,
        borderColor: cs.borderColor,
        color: cs.color
      };
    };
    return {
      sm: { input: read('#pair-sm', '[part="shell"]'), button: read('#btn-sm', '[part="button"]') },
      md: { input: read('#pair-md', '[part="shell"]'), button: read('#btn-md', '[part="button"]') },
      lg: { input: read('#pair-lg', '[part="shell"]'), button: read('#btn-lg', '[part="button"]') },
      cardDefault: read('sil-card', '.card-shell')
    };
  });

  expect(darkMetrics.sm.input).toMatchObject({ height: 36, radius: 10, padL: 12, padR: 12, fontSize: 11, bg: 'rgb(36, 36, 43)', bgImg: 'none' });
  expect(darkMetrics.sm.button).toMatchObject({ height: 36, radius: 10, padL: 12, padR: 12, fontSize: 11, bg: 'rgb(199, 189, 242)', bgImg: 'none', color: 'rgb(36, 33, 67)' });
  expect(darkMetrics.md.input).toMatchObject({ height: 44, radius: 12, padL: 14, padR: 12, fontSize: 12, bg: 'rgb(36, 36, 43)', bgImg: 'none' });
  expect(darkMetrics.md.button).toMatchObject({ height: 44, radius: 12, padL: 16, padR: 16, fontSize: 12, bg: 'rgb(199, 189, 242)', bgImg: 'none', color: 'rgb(36, 33, 67)' });
  expect(darkMetrics.lg.input).toMatchObject({ height: 52, radius: 15, padL: 16, padR: 16, fontSize: 14, bg: 'rgb(36, 36, 43)', bgImg: 'none' });
  expect(darkMetrics.lg.button).toMatchObject({ height: 52, radius: 15, padL: 20, padR: 20, fontSize: 14, bg: 'rgb(199, 189, 242)', bgImg: 'none', color: 'rgb(36, 33, 67)' });
  expect(darkMetrics.cardDefault.radius).toBe(18);

  // Dark axe-core WCAG AA check
  const darkAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(darkAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);

  // Dark screenshot + Dialog keyboard focus & dismissal check
  await page.locator('#pair-md input').focus();
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${SHOT_DIR}/dark-desktop.png`, fullPage: true });

  const openModalBtn = page.locator('#open-pilot-modal');
  await openModalBtn.click();
  await expect(page.locator('#pilot-modal')).toHaveAttribute('open', '');
  await page.waitForTimeout(350);
  await page.keyboard.press('Tab');
  const insideDialogDark = await page.evaluate(() => Boolean(document.activeElement?.closest('sil-dialog') || document.querySelector('#pilot-modal')?.shadowRoot?.activeElement));
  expect(insideDialogDark).toBe(true);
  await page.screenshot({ path: `${SHOT_DIR}/dark-modal.png` });
  await page.keyboard.press('Escape');
  await expect(page.locator('#pilot-modal')).not.toHaveAttribute('open', '');
  await expect(openModalBtn).toBeFocused();

  // Switch to Light Theme & verify Light Crystal Glass tokens + contrast
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.waitForTimeout(250);

  const lightMetrics = await page.evaluate(() => {
    const btnPrimary = document.querySelector('#btn-md').shadowRoot.querySelector('[part="button"]');
    const btnSec = document.querySelector('sil-button[variant="secondary"]').shadowRoot.querySelector('[part="button"]');
    const inShell = document.querySelector('#pair-md').shadowRoot.querySelector('[part="shell"]');
    const inNative = document.querySelector('#pair-md').shadowRoot.querySelector('.native-control');
    const cardShell = document.querySelector('sil-card').shadowRoot.querySelector('.card-shell');
    return {
      btnPrimaryColor: getComputedStyle(btnPrimary).color,
      btnPrimaryBg: getComputedStyle(btnPrimary).backgroundColor,
      btnPrimaryBgImg: getComputedStyle(btnPrimary).backgroundImage,
      btnSecColor: getComputedStyle(btnSec).color,
      btnSecBg: getComputedStyle(btnSec).backgroundColor,
      inShellBg: getComputedStyle(inShell).backgroundColor,
      inNativeColor: getComputedStyle(inNative).color,
      cardColor: getComputedStyle(cardShell).color,
      cardBg: getComputedStyle(cardShell).backgroundColor
    };
  });
  expect(lightMetrics.btnPrimaryColor).toBe('rgb(255, 255, 255)');
  expect(lightMetrics.btnPrimaryBg).toBe('rgb(88, 84, 180)');
  expect(lightMetrics.btnPrimaryBgImg).toBe('none');
  expect(lightMetrics.btnSecColor).toBe('rgb(37, 41, 54)');
  expect(lightMetrics.btnSecBg).toBe('rgb(252, 252, 253)');
  expect(lightMetrics.inShellBg).toBe('rgb(252, 252, 253)');
  expect(lightMetrics.inNativeColor).toBe('rgb(37, 41, 54)');
  expect(lightMetrics.cardColor).toBe('rgb(37, 41, 54)');
  expect(lightMetrics.cardBg).toBe('rgb(252, 252, 253)');

  // Light axe-core WCAG AA check
  const lightAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(lightAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);

  await page.locator('#pair-md input').focus();
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${SHOT_DIR}/light-desktop.png`, fullPage: true });

  await openModalBtn.click();
  await expect(page.locator('#pilot-modal')).toHaveAttribute('open', '');
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${SHOT_DIR}/light-modal.png` });
  await page.locator('#pilot-modal [data-modal-view="details"]').click();
  await expect(page.locator('#pilot-modal')).toHaveAttribute('view', 'details');
  await page.keyboard.press('Escape');
  await expect(page.locator('#pilot-modal')).not.toHaveAttribute('open', '');
  await expect(openModalBtn).toBeFocused();

  // Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${SHOT_DIR}/light-mobile.png`, fullPage: true });

  await page.locator('#theme-toggle').click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${SHOT_DIR}/dark-mobile.png`, fullPage: true });

  expect(shaderErrors).toEqual([]);
});
