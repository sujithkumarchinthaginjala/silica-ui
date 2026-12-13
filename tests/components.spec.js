import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixtures/smoke.html');
  await page.evaluate(() => Promise.all(['ui-button', 'ui-dropdown', 'ui-input', 'ui-tabs'].map(name => customElements.whenDefined(name))));
});

test('button responds to clicks and disabled state', async ({ page }) => {
  const host = page.locator('ui-button');
  const button = host.getByRole('button');
  await expect(button).toBeEnabled();
  await host.evaluate(el => { el.clickCount = 0; el.addEventListener('click', () => el.clickCount++); });
  await button.click();
  expect(await host.evaluate(el => el.clickCount)).toBe(1);
  await host.evaluate(el => el.setAttribute('disabled', ''));
  await expect(button).toBeDisabled();
  await button.evaluate(el => el.click());
  expect(await host.evaluate(el => el.clickCount)).toBe(1);
  await expect(button).toHaveAttribute('aria-busy', 'false');
});

test('dropdown selection updates value and emits change', async ({ page }) => {
  const dropdown = page.locator('ui-dropdown');
  await dropdown.evaluate(el => { el.lastChange = null; el.addEventListener('change', e => { el.lastChange = e.detail; }); });
  await dropdown.getByRole('button').first().click();
  await dropdown.getByRole('option', { name: 'Second option' }).click();
  await expect.poll(() => dropdown.evaluate(el => el.value)).toBe('two');
  await expect.poll(() => dropdown.evaluate(el => el.lastChange?.value)).toBe('two');
});

test('tabs navigate with arrow keys', async ({ page }) => {
  const tabs = page.locator('ui-tabs');
  const first = tabs.getByRole('tab', { name: 'Overview' });
  const second = tabs.getByRole('tab', { name: 'Details' });
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(second).toBeFocused();
  await expect.poll(() => tabs.evaluate(el => el.value)).toBe('two');
});

test('dropdown keyboard navigation skips disabled options and Escape closes empty menus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dropdown = page.locator('ui-dropdown');
  await dropdown.evaluate(el => {
    const option = document.createElement('option');
    option.value = 'disabled'; option.textContent = 'Unavailable'; option.disabled = true;
    el.insertBefore(option, el.lastElementChild);
  });
  const trigger = dropdown.getByRole('button').first();
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await expect(dropdown.getByRole('option', { name: 'Unavailable' })).toBeDisabled();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect.poll(() => dropdown.evaluate(el => el.value)).toBe('two');
  await dropdown.evaluate(el => { el.replaceChildren(); });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('input accepts text and validates a required value', async ({ page }) => {
  const host = page.locator('ui-input');
  await host.evaluate(el => el.setAttribute('required', ''));
  expect(await host.evaluate(el => el.validate())).toBe(false);
  await host.locator('input').fill('person@example.com');
  expect(await host.evaluate(el => el.value)).toBe('person@example.com');
  expect(await host.evaluate(el => el.validate())).toBe(true);
});

test('input exposes its label, requirement and validation feedback', async ({ page }) => {
  const host = page.locator('ui-input');
  await host.evaluate(el => { el.setAttribute('required', ''); el.setAttribute('helper', 'Use your work address'); });
  const input = host.getByRole('textbox', { name: 'Email' });
  await expect(input).toHaveAttribute('aria-required', 'true');
  await expect(input).toHaveAccessibleDescription('Use your work address');
  await host.evaluate(el => el.validate());
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription(/required/i);
  await input.fill('person@example.com');
  await host.evaluate(el => el.validate());
  await expect(input).not.toHaveAttribute('aria-invalid');
  await expect(input).toHaveAccessibleDescription('Use your work address');
});

test('tabs name panels and do not activate disabled panels', async ({ page }) => {
  const tabs = page.locator('ui-tabs');
  const panels = tabs.locator('ui-tab-panel');
  await expect(panels.first()).toHaveAttribute('aria-label', 'Overview');
  await tabs.evaluate(el => {
    const panel = document.createElement('ui-tab-panel');
    panel.setAttribute('value', 'disabled');
    panel.setAttribute('label', 'Disabled');
    panel.setAttribute('disabled', '');
    el.append(panel);
  });
  await expect(tabs.getByRole('tab', { name: 'Disabled' })).toBeDisabled();
  await tabs.evaluate(el => { el.value = 'disabled'; });
  await expect(tabs.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.locator('ui-tab-panel[value="disabled"]')).toBeHidden();
});

test('input participates in native form submission, validation and reset', async ({ page }) => {
  await page.evaluate(() => {
    const form = document.createElement('form');
    form.innerHTML = '<fieldset><ui-input name="email" label="Work email" type="email" value="initial@example.com" required></ui-input></fieldset><button>Send</button>';
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.dataset.submitted = new FormData(form).get('email') ?? 'omitted';
    });
    document.body.append(form);
  });
  const form = page.locator('form');
  const field = form.locator('ui-input');
  const input = field.getByRole('textbox', { name: 'Work email' });
  const submit = form.getByRole('button', { name: 'Send' });
  await input.fill('');
  expect(await field.evaluate(el => el.validity.valueMissing)).toBe(true);
  await submit.click();
  expect(await form.getAttribute('data-submitted')).toBeNull();
  await input.fill('updated@example.com');
  await submit.click();
  await expect(form).toHaveAttribute('data-submitted', 'updated@example.com');
  await field.evaluate(el => el.setError('Address already in use'));
  expect(await form.evaluate(el => el.checkValidity())).toBe(false);
  await form.evaluate(el => { el.querySelector('fieldset').disabled = true; });
  await expect(input).toBeDisabled();
  await submit.click();
  await expect(form).toHaveAttribute('data-submitted', 'omitted');
  await form.evaluate(el => {
    el.querySelector('fieldset').disabled = false;
    el.reset();
  });
  await expect(input).toBeEnabled();
  await expect(input).toHaveValue('initial@example.com');
  expect(await form.evaluate(el => el.checkValidity())).toBe(true);
});

test('components use Graphite Dark tokens over matte rest surfaces and raised layers in dark mode', async ({ page }) => {
  const surfaces = [
    page.locator('ui-button [part="button"]'),
    page.locator('ui-dropdown [part="trigger"]'),
    page.locator('ui-dropdown [part="menu"]'),
    page.locator('ui-input [part="shell"]'),
    page.locator('ui-input [part="popover"]'),
    page.locator('ui-tabs [part="tablist"]'),
    page.locator('ui-tabs [part="lens"]')
  ];
  await page.locator('ui-dropdown').evaluate(el => el.setAttribute('variant', 'accent'));
  const activeTab = page.getByRole('tab', { selected: true });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await expect(surfaces[0]).toHaveCSS('color', 'rgb(36, 33, 67)');
  await expect(surfaces[0]).toHaveCSS('background-color', 'rgb(199, 189, 242)');
  await expect(surfaces[1]).toHaveCSS('color', 'rgb(199, 189, 242)');
  await expect(surfaces[1]).toHaveCSS('background-color', 'rgb(36, 36, 43)');
  await expect(activeTab).toHaveCSS('color', 'rgb(199, 189, 242)');
  await expect.poll(() => surfaces[3].evaluate(el => getComputedStyle(el).getPropertyValue('--i-primary').trim())).toBe('#c7bdf2');
  await expect(surfaces[3]).toHaveCSS('background-color', 'rgb(36, 36, 43)');
  await expect(surfaces[2]).toHaveCSS('background-color', 'rgb(45, 44, 53)');
  await expect(surfaces[4]).toHaveCSS('background-color', 'rgb(45, 44, 53)');
  await expect(surfaces[5]).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(surfaces[6]).toHaveCSS('background-color', 'rgb(55, 49, 64)');
  for (const surface of surfaces) {
    await expect(surface).toHaveCSS('background-image', 'none');
  }
});

test('Silica CSS engine stubs preserve non-breaking API without allocating WebGL canvases', async ({ page }) => {
  const consoleErrors = [];
  page.on('console', message => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  await page.reload();
  await expect.poll(() => page.evaluate(async () => {
    const { getGlassEngine, getDropdownGlassEngine, getInputGlassEngine, getTabsGlassEngine } = await import('/src/index.js');
    return {
      apis: [getGlassEngine(), getDropdownGlassEngine(), getInputGlassEngine(), getTabsGlassEngine()]
        .map(engine => Boolean(engine) && typeof engine.animate === 'function' && engine.available === false),
      webglOverlays: document.querySelectorAll('[data-ui-glass-overlay]').length
    };
  })).toEqual({ apis: [true, true, true, true], webglOverlays: 0 });
  expect(consoleErrors).toEqual([]);
});

for (const [size, height, font, radius] of [['sm', 36, 11, 10], ['md', 44, 12, 12], ['lg', 52, 14, 15]]) {
  test(`controls share rendered ${size} sizing`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const measure = () => page.evaluate(size => {
      return [['ui-button', 'button', 'button'], ['ui-dropdown', '.trigger', '.trigger'], ['ui-input', '.input-shell', '.native-control'], ['ui-tabs', '.tab-btn', '.tab-btn']].map(([tag, surface, text]) => {
        const host = document.querySelector(tag);
        host.setAttribute('size', size);
        const el = host.shadowRoot.querySelector(surface);
        return { height: el.getBoundingClientRect().height, font: parseFloat(getComputedStyle(host.shadowRoot.querySelector(text)).fontSize), radius: parseFloat(getComputedStyle(el).borderTopLeftRadius), box: getComputedStyle(el).boxSizing };
      });
    }, size);
    for (const item of await measure()) {
      expect(item.height).toBeCloseTo(height, 1);
      expect(item.font).toBeCloseTo(font, 1);
      expect(item.radius).toBe(radius);
      expect(item.box).toBe('border-box');
    }
    await page.locator('ui-button').evaluate(el => el.setAttribute('loading', ''));
    await page.evaluate(({ size, height }) => document.documentElement.style.setProperty(`--ui-control-height-${size}`, `${height + 10}px`), { size, height });
    for (const item of await measure()) expect(item.height).toBeCloseTo(height + 10, 1);
  });
}
