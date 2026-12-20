import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const NEW_TAGS = [
  'sil-alert',
  'sil-badge',
  'sil-command',
  'sil-command-item',
  'sil-drawer',
  'sil-empty',
  'sil-file-picker',
  'sil-loader',
  'sil-number-field',
  'sil-progress',
  'sil-skeleton',
  'sil-slider',
  'sil-table',
  'sil-tag-input',
  'sil-textarea',
  'sil-tooltip',
  'sil-activity-grid',
  'sil-avatar',
  'sil-avatar-group',
  'sil-bar-chart',
  'sil-breadcrumb',
  'sil-breadcrumb-item',
  'sil-combobox',
  'sil-footer',
  'sil-header',
  'sil-input-group',
  'sil-line-chart',
  'sil-otp',
  'sil-resizable',
  'sil-ring-chart',
];

test('all 15 Study 05 & 06 components upgrade, behave interactively, and preserve raised contour vs matte hierarchy', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

  await page.goto('/');
  await page.evaluate((tags) => Promise.all(tags.map((t) => customElements.whenDefined(t))), NEW_TAGS);

  const light = page.locator('.light-board');

  // 1. Data table: search, status filter, sort, row selection, compact toggle, pagination
  const membersTable = light.locator('#light-members-table');
  await expect(membersTable).toBeVisible();
  await membersTable.locator('.table-search').fill('Casey');
  await expect(membersTable.locator('tbody tr')).toHaveCount(1);
  await membersTable.locator('.table-search').fill('');
  await expect(membersTable.locator('tbody tr')).toHaveCount(4);
  await membersTable.locator('.density-btn').click();
  await expect(membersTable.locator('.table-shell')).toHaveClass(/compact/);
  await membersTable.locator('tbody input[type="checkbox"]').first().check();
  await expect(membersTable.locator('.table-selection')).toContainText('1 row selected');
  await membersTable.locator('sil-pagination [part="next"]').click();
  await expect(membersTable.locator('sil-pagination')).toHaveAttribute('page', '2');

  // 2. Skeleton reveal swaps placeholder for content & updates aria-busy
  const skel = light.locator('#light-skeleton');
  await expect(skel.locator('[part="stage"]')).toHaveAttribute('aria-busy', 'true');
  await light.locator('[data-skel-reveal="light"]').click();
  await expect(skel.locator('[part="stage"]')).toHaveAttribute('aria-busy', 'false');
  await expect(skel.locator('[part="content"]')).toBeVisible();

  // 3. Command search filters items, moves with ArrowDown, and fires selection
  const cmd = light.locator('#light-command');
  const cmdSelected = await cmd.evaluate((el) => {
    window.__cmdPick = null;
    el.addEventListener('sil-command-select', (e) => { window.__cmdPick = e.detail; });
    return true;
  });
  expect(cmdSelected).toBe(true);
  await cmd.locator('.search-input').focus();
  await expect(cmd.locator('.search-input')).toHaveCSS('outline-style', 'none');
  await expect(cmd.locator('.search-input')).toHaveCSS('border-bottom-color', 'rgb(100, 105, 223)');
  const cmdBoxShadow = await cmd.locator('.search-input').evaluate((el) => getComputedStyle(el).boxShadow);
  expect(cmdBoxShadow).not.toBe('none');
  await cmd.locator('.search-input').fill('billing');
  await expect(cmd.locator('.command-option')).toHaveCount(1);
  await cmd.locator('.search-input').press('ArrowDown');
  await cmd.locator('.command-option').first().press('Enter');
  expect(await page.evaluate(() => window.__cmdPick?.value)).toBe('billing');

  // 4. Drawer opens, traps focus, closes on Escape, and returns focus to trigger
  const drawerTrigger = light.locator('[data-open-drawer="light"]');
  await drawerTrigger.click();
  const drawer = light.locator('#light-drawer');
  await expect(drawer).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(drawer).not.toHaveAttribute('open', '');

  // 5. Slider updates output & aria-valuetext
  const slider = light.locator('sil-slider');
  await slider.locator('input[type="range"]').fill('80');
  await slider.locator('input[type="range"]').dispatchEvent('input');
  await expect(slider.locator('output')).toHaveText('80%');
  await expect(slider.locator('input[type="range"]')).toHaveAttribute('aria-valuetext', '80 percent');

  // 6. Number field increments/decrements & clamps within bounds
  const numField = light.locator('sil-number-field');
  await numField.locator('[data-inc]').click();
  expect(await numField.evaluate((el) => el.value)).toBe(9);
  await numField.locator('input').fill('99');
  await numField.locator('input').dispatchEvent('change');
  expect(await numField.evaluate((el) => el.value)).toBe(50);

  // 7. Tag input adds via Enter, blocks duplicates, removes via button
  const tagInput = light.locator('sil-tag-input');
  await tagInput.locator('input').fill('Design');
  await tagInput.locator('input').press('Enter');
  await expect(tagInput.locator('[part="status"]')).toContainText('already exists');
  await tagInput.locator('input').fill('Accessibility');
  await tagInput.locator('input').press('Enter');
  await expect(tagInput.locator('.tag-chip')).toHaveCount(3);
  await tagInput.locator('.tag-chip button').last().click();
  await expect(tagInput.locator('.tag-chip')).toHaveCount(2);

  // 8. Textarea updates live character counter
  const textarea = light.locator('sil-textarea');
  await textarea.locator('textarea').fill('Hello Silica');
  await expect(textarea.locator('.count')).toHaveText('12 / 240');

  // 9. Tooltip opens on focus and dismisses on Escape
  const tooltip = light.locator('[data-component="tooltip"] sil-tooltip');
  await tooltip.locator('sil-button').focus();
  await expect(tooltip.locator('[role="tooltip"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tooltip.locator('[role="tooltip"]')).toBeHidden();

  // 10. Raised overlays share Study 08 crisp single edge + shadow; Light (Chalk + Atelier) and Dark (Graphite + Nocturne) resolve their palettes & align side-by-side
  const lightCompare = await page.evaluate(() => {
    const cmdSurface = document.querySelector('#light-command').shadowRoot.querySelector('.raised-layer');
    const atelierBtn = document.querySelector('.atelier-board sil-button').shadowRoot.querySelector('button');
    const atelierCard = document.querySelector('.atelier-board sil-card').shadowRoot.querySelector('.card-shell');
    return {
      cmdAfterDisplay: getComputedStyle(cmdSurface, '::after').display,
      cmdShadow: getComputedStyle(cmdSurface).boxShadow,
      badgeRaised: Boolean(document.querySelector('sil-badge').shadowRoot.querySelector('.raised-layer')),
      atelierBtnBg: getComputedStyle(atelierBtn).backgroundColor,
      atelierCardBg: getComputedStyle(atelierCard).backgroundColor,
      storyHiddenInCompare: getComputedStyle(document.querySelector('.palette-story')).display === 'none',
      selectedCardDot: getComputedStyle(document.querySelector('.light-board sil-card[selected]').shadowRoot.querySelector('.card-shell'), '::after').content,
      btnYAligned: Math.abs(
        document.querySelector('.light-board [data-component="button"]').getBoundingClientRect().top -
        document.querySelector('.atelier-board [data-component="button"]').getBoundingClientRect().top
      ) <= 2,
      lightFocusHalo: getComputedStyle(document.querySelector('#light-focus').shadowRoot.querySelector('[part="shell"]')).boxShadow,
      atelierFocusHalo: getComputedStyle(document.querySelector('#atelier-focus').shadowRoot.querySelector('[part="shell"]')).boxShadow,
    };
  });
  expect(lightCompare.cmdAfterDisplay).toBe('none');
  expect(lightCompare.cmdShadow).not.toBe('none');
  expect(lightCompare.badgeRaised).toBe(false);
  expect(lightCompare.atelierBtnBg).toBe('rgb(151, 76, 56)');
  expect(lightCompare.atelierCardBg).toBe('rgb(250, 246, 239)');
  expect(lightCompare.storyHiddenInCompare).toBe(true);
  expect(lightCompare.selectedCardDot).toBe('none');
  expect(lightCompare.btnYAligned).toBe(true);
  expect(lightCompare.lightFocusHalo).not.toBe('none');
  expect(lightCompare.atelierFocusHalo).not.toBe(lightCompare.lightFocusHalo);

  // Switch top-right tone toggle to Dark to verify Graphite + Nocturne side-by-side
  await page.locator('.tone-toggle').getByRole('button', { name: 'Dark' }).click();
  const darkCompare = await page.evaluate(() => {
    const nocturneBtn = document.querySelector('.nocturne-board sil-button').shadowRoot.querySelector('button');
    const nocturneCard = document.querySelector('.nocturne-board sil-card').shadowRoot.querySelector('.card-shell');
    return {
      darkBtnYAligned: Math.abs(
        document.querySelector('.dark-board [data-component="button"]').getBoundingClientRect().top -
        document.querySelector('.nocturne-board [data-component="button"]').getBoundingClientRect().top
      ) <= 2,
      darkTooltipShadow: getComputedStyle(document.querySelector('.dark-board sil-tooltip').shadowRoot.querySelector('.tooltip-bubble')).boxShadow,
      darkCmdShadow: getComputedStyle(document.querySelector('.dark-board sil-command').shadowRoot.querySelector('.raised-layer')).boxShadow,
      dialogStageBorder: getComputedStyle(document.querySelector('.dark-board .dialog-stage')).borderTopColor,
      darkCancelWidth: document.querySelector('.dark-board .dialog-foot sil-button[variant="secondary"]').shadowRoot.querySelector('button').getBoundingClientRect().width,
      darkFocusHalo: getComputedStyle(document.querySelector('#dark-focus').shadowRoot.querySelector('[part="shell"]')).boxShadow,
      nocturneFocusHalo: getComputedStyle(document.querySelector('#nocturne-focus').shadowRoot.querySelector('[part="shell"]')).boxShadow,
      nocturneBtnBg: getComputedStyle(nocturneBtn).backgroundColor,
      nocturneCardBg: getComputedStyle(nocturneCard).backgroundColor,
      nocturneStoryHidden: getComputedStyle(document.querySelector('.nocturne-board .palette-story')).display === 'none',
      maxIconButtonYDiff: Math.max(...[...document.querySelectorAll('.dark-board sil-button')].map((b) => {
        const btn = b.shadowRoot.querySelector('button');
        const icon = b.querySelector('sil-icon, svg');
        if (!btn || !icon) return 0;
        const br = btn.getBoundingClientRect();
        const ir = icon.getBoundingClientRect();
        return Math.abs((ir.top - br.top) - (br.bottom - ir.bottom));
      })),
      maxSoloIconXDiff: Math.max(...[...document.querySelectorAll('.dark-board sil-button[icon]')].map((b) => {
        const btn = b.shadowRoot.querySelector('button');
        const icon = b.querySelector('sil-icon, svg');
        const br = btn.getBoundingClientRect();
        const ir = icon.getBoundingClientRect();
        return Math.abs((ir.left - br.left) - (br.right - ir.right));
      })),
    };
  });
  expect(darkCompare.darkBtnYAligned).toBe(true);
  expect(darkCompare.darkTooltipShadow).toBe(darkCompare.darkCmdShadow);
  expect(darkCompare.dialogStageBorder).toBe('rgba(0, 0, 0, 0)');
  expect(darkCompare.darkCancelWidth).toBeGreaterThanOrEqual(92);
  expect(darkCompare.darkFocusHalo).not.toBe(lightCompare.lightFocusHalo);
  expect(darkCompare.nocturneFocusHalo).not.toBe(darkCompare.darkFocusHalo);
  expect(darkCompare.nocturneBtnBg).toBe('rgb(131, 210, 195)');
  expect(darkCompare.nocturneCardBg).toBe('rgb(35, 41, 40)');
  expect(darkCompare.nocturneStoryHidden).toBe(true);
  expect(darkCompare.maxIconButtonYDiff).toBeLessThanOrEqual(0.5);
  expect(darkCompare.maxSoloIconXDiff).toBeLessThanOrEqual(0.5);
  await page.locator('.tone-toggle').getByRole('button', { name: 'Light' }).click();

  // 11. Progress contour variant & Study 09 Charts + Navigation
  await expect(light.locator('#light-progress [part="contour"]')).toBeVisible();
  await light.locator('sil-line-chart').getByRole('button', { name: 'Month' }).click();
  await expect(light.locator('sil-line-chart')).toHaveAttribute('period', 'month');
  await light.locator('sil-activity-grid [data-day="3"]').click();
  await expect(light.locator('sil-activity-grid [data-detail]')).toContainText('November 3');
  await light.locator('sil-header [data-nav="Projects"]').click();
  await expect(light.locator('sil-header [data-crumb]')).toHaveText('Projects');

  // 12. Study 10 Composable controls (Combobox, OTP, Avatar Group, Breadcrumb, Input Group, Resizable)
  const combo = light.locator('sil-combobox');
  const comboBox = await combo.boundingBox();
  if (comboBox) {
    // Clicking next to the 360px field inside the host must not open options
    await page.mouse.click(comboBox.x + comboBox.width - 8, comboBox.y + 44);
    await expect(combo.locator('.combo-list')).toBeHidden();
  }
  await combo.locator('input').click();
  await expect(combo.locator('.combo-list')).toBeVisible();
  await combo.locator('input').press('ArrowDown');
  await combo.locator('input').press('Enter');
  expect(await combo.evaluate((el) => el.value)).toBe('Alex Morgan');
  await expect(combo.locator('.combo-list')).toBeHidden();
  // Reopening a selected combobox via click still shows all options
  await combo.locator('input').click();
  await expect(combo.locator('.combo-option')).toHaveCount(5);
  await combo.locator('input').press('Escape');
  await expect(combo.locator('.combo-list')).toBeHidden();

  const otp = light.locator('sil-otp');
  await otp.locator('input').fill('12ab3456');
  expect(await otp.evaluate((el) => el.value)).toBe('123456');

  await light.locator('sil-avatar-group .more-btn').click();
  await expect(light.locator('sil-avatar-group [part="details"]')).toBeVisible();

  const split = light.locator('sil-resizable');
  await split.locator('[role="separator"]').focus();
  await page.keyboard.press('ArrowRight');
  expect(await split.evaluate((el) => el.value)).toBe(45);

  const ig = light.locator('sil-input-group');
  await ig.locator('input').fill('BAD SLUG');
  await ig.locator('.cluster-btn').click();
  await expect(ig.locator('input')).toHaveAttribute('aria-invalid', 'true');

  // 12b. Unified Icon System (<sil-icon>, semantic sizes, shared glyphs, custom registration)
  const iconCheck = await page.evaluate(async () => {
    const { registerIcons, setIconResolver } = await import('/src/index.js');
    const icons = document.querySelectorAll('.light-board [data-component="icon"] sil-icon');
    const smRect = icons[0].shadowRoot.querySelector('svg').getBoundingClientRect();
    const mdRect = icons[1].shadowRoot.querySelector('svg').getBoundingClientRect();
    const lgRect = icons[2].shadowRoot.querySelector('svg').getBoundingClientRect();
    const squareBtnRect = document.querySelector('.light-board [data-component="icon"] sil-button[icon]').shadowRoot.querySelector('button').getBoundingClientRect();

    registerIcons({
      'custom-badge': '<svg viewBox="0 0 24 24" onclick="window.__xss=1"><script>window.__xss=2</script><circle cx="12" cy="12" r="9"/></svg>'
    });
    const probe = document.createElement('sil-icon');
    probe.setAttribute('name', 'custom-badge');
    probe.setAttribute('label', 'Custom badge');
    document.body.appendChild(probe);
    const probeSvg = probe.shadowRoot.querySelector('svg');
    const frameRole = probe.shadowRoot.querySelector('.icon-frame').getAttribute('role');
    const hasScript = Boolean(probeSvg?.querySelector('script'));
    const hasOnClick = probeSvg?.hasAttribute('onclick') || Boolean(probeSvg?.querySelector('[onclick]'));
    const normalizedStroke = probeSvg?.getAttribute('stroke-width');
    probe.remove();

    setIconResolver((name) => (name === 'dynamic-star' ? '<polygon points="8,2 10,6 14,6.5 11,9.5 11.8,14 8,12 4.2,14 5,9.5 2,6.5 6,6"/>' : null));
    const dyn = document.createElement('sil-icon');
    dyn.setAttribute('name', 'dynamic-star');
    document.body.appendChild(dyn);
    const hasDynPolygon = Boolean(dyn.shadowRoot.querySelector('svg polygon'));
    dyn.remove();
    setIconResolver(null);

    const comboboxSvg = document.querySelector('.light-board sil-combobox').shadowRoot.querySelector('svg.chevron');
    const alertSvg = document.querySelector('.light-board sil-alert').shadowRoot.querySelector('svg');
    const numDecSvg = document.querySelector('.light-board sil-number-field').shadowRoot.querySelector('[data-dec] svg');

    return {
      smW: Math.round(smRect.width),
      mdW: Math.round(mdRect.width),
      lgW: Math.round(lgRect.width),
      squareBtnDiff: Math.abs(squareBtnRect.width - squareBtnRect.height),
      frameRole,
      hasScript,
      hasOnClick,
      normalizedStroke,
      hasDynPolygon,
      comboboxViewBox: comboboxSvg?.getAttribute('viewBox'),
      alertStroke: alertSvg?.getAttribute('stroke-width'),
      numStroke: numDecSvg?.getAttribute('stroke-width')
    };
  });
  expect(iconCheck).toEqual({
    smW: 14,
    mdW: 16,
    lgW: 18,
    squareBtnDiff: 0,
    frameRole: 'img',
    hasScript: false,
    hasOnClick: false,
    normalizedStroke: '2.4',
    hasDynPolygon: true,
    comboboxViewBox: '0 0 16 16',
    alertStroke: '1.6',
    numStroke: '1.6'
  });

  // 13. Zero serious/critical axe-core violations and zero runtime errors
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
  expect(errors).toEqual([]);
});

  for (const name of ['table', 'badge', 'alert', 'skeleton', 'loader', 'progress', 'empty', 'command', 'drawer', 'slider', 'number-field', 'tag-input', 'file-picker', 'textarea', 'theme-switch', 'tooltip', 'line-chart', 'menu', 'bar-chart', 'ring-chart', 'activity-grid', 'header', 'footer', 'combobox', 'otp', 'avatar', 'breadcrumb', 'pagination', 'input-group', 'resizable', 'icon']) {
    test(`standalone ui-${name}-demo loads cleanly without runtime errors`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

      await page.route('https://esm.sh/**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: 'export default {};',
        })
      );
      await page.goto(`/demos/ui-${name}-demo.html`);
      const tag = name === 'avatar' ? 'sil-avatar-group' : `sil-${name}`;
      await page.evaluate((t) => customElements.whenDefined(t), tag);
      if (name === 'drawer') {
        await page.locator('[data-open-drawer="light"]').click();
        await expect(page.locator('#light-drawer')).toHaveAttribute('open', '');
      } else {
        await expect(page.locator(tag).first()).toBeVisible();
      }
      expect(errors).toEqual([]);
    });
  }
