import { test, expect } from '@playwright/test';

async function loadThemeHarness(page, { colorScheme = 'light', blockStorage = false, initScript = '', forcedColors = 'none', reducedMotion = 'no-preference' } = {}) {
  await page.emulateMedia({ colorScheme, forcedColors, reducedMotion });
  if (blockStorage) {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Storage blocked', 'SecurityError');
        },
        configurable: true,
      });
    });
  }
  await page.route('http://127.0.0.1:4173/__theme-test', (route) =>
    route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        ${initScript ? `<script>${initScript}</script>` : ''}
      </head>
      <body><main id="app"></main></body>
    </html>`,
    }),
  );
  await page.goto('/__theme-test');
}

test.describe('setupTheme() app-wide theme system', () => {
  test('resolves default system, follows OS changes only on system, and persists explicit overrides', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'dark' });

    const initial = await page.evaluate(async () => {
      const { setupTheme } = await import('/src/index.js');
      const events = [];
      const theme = setupTheme({ storageKey: 'test:theme' });
      theme.subscribe((state) => events.push(state));
      window.__theme = theme;
      window.__events = events;
      return {
        pref: theme.getPreference(),
        active: theme.getTheme(),
        attr: document.documentElement.getAttribute('data-theme'),
        scheme: document.documentElement.style.colorScheme,
        stored: localStorage.getItem('test:theme'),
      };
    });

    expect(initial).toEqual({
      pref: 'system',
      active: 'dark',
      attr: 'dark',
      scheme: 'dark',
      stored: null, // Startup does not pollute storage before user choice
    });

    // OS changes while on system -> updates active palette & notifies once, no storage write
    await page.emulateMedia({ colorScheme: 'light' });
    await expect.poll(() => page.evaluate(() => window.__theme.getTheme())).toBe('light');
    const afterOsLight = await page.evaluate(() => ({
      pref: window.__theme.getPreference(),
      active: window.__theme.getTheme(),
      attr: document.documentElement.getAttribute('data-theme'),
      scheme: document.documentElement.style.colorScheme,
      stored: localStorage.getItem('test:theme'),
      events: window.__events.length,
    }));
    expect(afterOsLight).toEqual({
      pref: 'system',
      active: 'light',
      attr: 'light',
      scheme: 'light',
      stored: null,
      events: 1,
    });

    // Explicit palette override persists and ignores OS changes
    const explicit = await page.evaluate(() => {
      window.__theme.set('nocturne');
      return {
        pref: window.__theme.getPreference(),
        active: window.__theme.getTheme(),
        attr: document.documentElement.getAttribute('data-theme'),
        scheme: document.documentElement.style.colorScheme,
        stored: localStorage.getItem('test:theme'),
      };
    });
    expect(explicit).toEqual({
      pref: 'nocturne',
      active: 'nocturne',
      attr: 'nocturne',
      scheme: 'dark',
      stored: 'nocturne',
    });

    await page.emulateMedia({ colorScheme: 'light' });
    expect(await page.evaluate(() => window.__theme.getTheme())).toBe('nocturne');

    // Switching back to system immediately resolves current OS preference and resumes updates
    const backToSystem = await page.evaluate(() => {
      window.__theme.set('system');
      return {
        pref: window.__theme.getPreference(),
        active: window.__theme.getTheme(),
        attr: document.documentElement.getAttribute('data-theme'),
        stored: localStorage.getItem('test:theme'),
      };
    });
    expect(backToSystem).toEqual({
      pref: 'system',
      active: 'light',
      attr: 'light',
      stored: 'system',
    });

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(() => page.evaluate(() => window.__theme.getTheme())).toBe('dark');

    // Test all four palettes
    for (const [palette, scheme] of [['light', 'light'], ['dark', 'dark'], ['atelier', 'light'], ['nocturne', 'dark']]) {
      const res = await page.evaluate((p) => {
        window.__theme.set(p);
        return {
          pref: window.__theme.getPreference(),
          active: window.__theme.getTheme(),
          attr: document.documentElement.getAttribute('data-theme'),
          scheme: document.documentElement.style.colorScheme,
        };
      }, palette);
      expect(res).toEqual({ pref: palette, active: palette, attr: palette, scheme });
    }
  });

  test('handles invalid storage, blocked storage, and storage-free mode gracefully', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'dark' });

    // Invalid stored value falls back to configured default
    const invalidRes = await page.evaluate(async () => {
      localStorage.setItem('invalid:theme', 'neon-banana');
      const { setupTheme } = await import('/src/index.js');
      const theme = setupTheme({ default: 'atelier', storageKey: 'invalid:theme' });
      const result = { pref: theme.getPreference(), active: theme.getTheme() };
      theme.destroy();
      return result;
    });
    expect(invalidRes).toEqual({ pref: 'atelier', active: 'atelier' });

    // Storage-free setup never touches localStorage
    const noStorageRes = await page.evaluate(async () => {
      localStorage.clear();
      const { setupTheme } = await import('/src/index.js');
      const theme = setupTheme({ default: 'light' });
      theme.set('dark');
      const result = { pref: theme.getPreference(), active: theme.getTheme(), length: localStorage.length };
      theme.destroy();
      return result;
    });
    expect(noStorageRes).toEqual({ pref: 'dark', active: 'dark', length: 0 });

    // Blocked storage still renders and switches
    await loadThemeHarness(page, { colorScheme: 'light', blockStorage: true });
    const blockedRes = await page.evaluate(async () => {
      const { setupTheme } = await import('/src/index.js');
      const theme = setupTheme({ default: 'system', storageKey: 'blocked:theme' });
      const first = theme.getTheme();
      theme.set('dark');
      return { first, pref: theme.getPreference(), active: theme.getTheme() };
    });
    expect(blockedRes).toEqual({ first: 'light', pref: 'dark', active: 'dark' });
  });

  test('repeated setup reuses single controller, prevents duplicate listeners, and cleans up on destroy', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'light' });

    const res = await page.evaluate(async () => {
      const { setupTheme, getThemeController } = await import('/src/index.js');
      const c1 = setupTheme({ default: 'light', storageKey: 'hmr:theme' });
      let calls = 0;
      const unsub = c1.subscribe(() => { calls += 1; });
      const c2 = setupTheme({ default: 'light', storageKey: 'hmr:theme' });
      const same = c1 === c2 && getThemeController() === c1;
      c2.set('dark');
      const callsAfterFirstSet = calls;
      c2.set('dark'); // redundant set must not notify again
      const callsAfterRedundant = calls;
      unsub();
      c2.set('atelier');
      const callsAfterUnsub = calls;
      c2.destroy();
      const afterDestroy = getThemeController();
      const c3 = setupTheme({ default: 'nocturne', storageKey: 'hmr:theme-2' });
      return {
        same,
        callsAfterFirstSet,
        callsAfterRedundant,
        callsAfterUnsub,
        afterDestroyNull: afterDestroy === null,
        freshAfterDestroy: c3 !== c1 && c3.getTheme() === 'nocturne',
      };
    });

    expect(res).toEqual({
      same: true,
      callsAfterFirstSet: 1,
      callsAfterRedundant: 1,
      callsAfterUnsub: 1,
      afterDestroyNull: true,
      freshAfterDestroy: true,
    });
  });

  test('synchronizes cross-tab storage events including removal and clear without write loops', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'light' });

    const res = await page.evaluate(async () => {
      const { setupTheme } = await import('/src/index.js');
      const theme = setupTheme({ default: 'atelier', storageKey: 'tab:theme' });
      const states = [];
      theme.subscribe((s) => states.push(s));

      let writeCount = 0;
      const origSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (...args) {
        writeCount += 1;
        return origSet.apply(this, args);
      };

      // Simulate another tab selecting dark
      window.dispatchEvent(new StorageEvent('storage', { key: 'tab:theme', newValue: 'dark', oldValue: null }));
      const afterDark = { pref: theme.getPreference(), active: theme.getTheme() };

      // Simulate another tab removing saved key -> revert to default ('atelier')
      window.dispatchEvent(new StorageEvent('storage', { key: 'tab:theme', newValue: null, oldValue: 'dark' }));
      const afterRemove = { pref: theme.getPreference(), active: theme.getTheme() };

      // Simulate another tab writing invalid value -> revert to default
      window.dispatchEvent(new StorageEvent('storage', { key: 'tab:theme', newValue: 'bogus', oldValue: null }));
      const afterInvalid = { pref: theme.getPreference(), active: theme.getTheme() };

      // Unrelated key ignored
      window.dispatchEvent(new StorageEvent('storage', { key: 'other:key', newValue: 'nocturne' }));
      const afterOther = { pref: theme.getPreference(), active: theme.getTheme() };

      // localStorage.clear() (key === null)
      window.dispatchEvent(new StorageEvent('storage', { key: null, newValue: null }));
      const afterClear = { pref: theme.getPreference(), active: theme.getTheme() };

      Storage.prototype.setItem = origSet;
      return { afterDark, afterRemove, afterInvalid, afterOther, afterClear, writeCount, stateCount: states.length };
    });

    expect(res).toEqual({
      afterDark: { pref: 'dark', active: 'dark' },
      afterRemove: { pref: 'atelier', active: 'atelier' },
      afterInvalid: { pref: 'atelier', active: 'atelier' },
      afterOther: { pref: 'atelier', active: 'atelier' },
      afterClear: { pref: 'atelier', active: 'atelier' },
      writeCount: 0,
      stateCount: 2, // dark -> atelier; bogus/other/clear are already atelier
    });
  });

  test('theming is always global: component/wrapper data-theme does not override root and toggleTheme preserves pairs', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'light' });

    const res = await page.evaluate(async () => {
      const { setupTheme, setTheme, getTheme, toggleTheme, defineButton } = await import('/src/index.js');
      defineButton();
      const controller = setupTheme({ default: 'atelier', storageKey: 'global:theme' });
      const box = document.createElement('div');
      box.setAttribute('data-theme', 'dark');
      const btn = document.createElement('sil-button');
      btn.setAttribute('data-theme', 'light');
      btn.textContent = 'Save';
      box.appendChild(btn);
      document.body.appendChild(box);

      const atelierAccent = getComputedStyle(document.documentElement).getPropertyValue('--sil-raw-atelier-accent').trim();
      const darkAccent = getComputedStyle(document.documentElement).getPropertyValue('--sil-raw-graphite-accent').trim();
      const initialBtnAccent = getComputedStyle(btn).getPropertyValue('--sil-accent').trim();

      // Passing an extra element argument is ignored — setTheme is always global
      setTheme('dark', box);
      const afterSetDark = {
        appPref: controller.getPreference(),
        appTheme: controller.getTheme(),
        rootTheme: getTheme(),
        stored: localStorage.getItem('global:theme'),
        btnAccent: getComputedStyle(btn).getPropertyValue('--sil-accent').trim(),
      };

      const toggled1 = toggleTheme();
      controller.set('atelier');
      const toggled2 = toggleTheme();
      const toggled3 = toggleTheme();
      return {
        atelierAccent,
        darkAccent,
        initialBtnAccent,
        afterSetDark,
        toggled1,
        toggled2,
        toggled3,
      };
    });

    expect(res.initialBtnAccent).toBe(res.atelierAccent);
    expect(res.afterSetDark).toEqual({
      appPref: 'dark',
      appTheme: 'dark',
      rootTheme: 'dark',
      stored: 'dark',
      btnAccent: res.darkAccent,
    });
    expect(res.toggled1).toBe('light');
    expect(res.toggled2).toBe('nocturne');
    expect(res.toggled3).toBe('atelier');
  });

  test('sil-theme-switch stays synced with controller, custom controls, system option, keyboard, and isolated previews', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'dark' });

    await page.evaluate(async () => {
      const { setupTheme, defineThemeSwitch } = await import('/src/index.js');
      defineThemeSwitch();
      window.__theme = setupTheme({ default: 'system', storageKey: 'switch:theme' });
      document.getElementById('app').innerHTML = `
        <sil-theme-switch id="s1" mode="system" aria-label="App theme"></sil-theme-switch>
        <sil-theme-switch id="s2" mode="all" include-system aria-label="All palettes"></sil-theme-switch>
        <sil-theme-switch id="preview" mode="all" value="atelier" no-apply no-sync aria-label="Preview theme"></sil-theme-switch>
        <select id="custom">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="atelier">Atelier</option>
          <option value="nocturne">Nocturne</option>
        </select>
      `;
      const custom = document.getElementById('custom');
      custom.value = window.__theme.getPreference();
      custom.addEventListener('change', () => window.__theme.set(custom.value));
      window.__theme.subscribe(({ preference }) => { custom.value = preference; });

      window.__prefEvents = [];
      window.__themeEvents = [];
      document.getElementById('s1').addEventListener('sil-theme-preference-change', (e) => window.__prefEvents.push(e.detail));
      document.getElementById('s1').addEventListener('sil-theme-change', (e) => window.__themeEvents.push(e.detail));
    });

    const s1 = page.locator('#s1');
    const s2 = page.locator('#s2');
    const preview = page.locator('#preview');
    const custom = page.locator('#custom');

    // On dark OS with default 'system', System is checked and Dark is NOT checked
    await expect(s1.locator('[data-theme-option="system"]')).toHaveAttribute('aria-checked', 'true');
    await expect(s1.locator('[data-theme-option="dark"]')).toHaveAttribute('aria-checked', 'false');
    await expect(s2.locator('[data-theme-option="system"]')).toHaveAttribute('aria-checked', 'true');

    // Clicking Dark when already resolved dark switches preference to 'dark' without redundant sil-theme-change
    await s1.locator('[data-theme-option="dark"]').click();
    await expect(s1.locator('[data-theme-option="dark"]')).toHaveAttribute('aria-checked', 'true');
    await expect(s2.locator('[data-theme-option="dark"]')).toHaveAttribute('aria-checked', 'true');
    await expect(custom).toHaveValue('dark');
    expect(await page.evaluate(() => ({
      pref: window.__theme.getPreference(),
      active: window.__theme.getTheme(),
      stored: localStorage.getItem('switch:theme'),
      prefEvents: window.__prefEvents.length,
      themeEvents: window.__themeEvents.length,
    }))).toEqual({
      pref: 'dark',
      active: 'dark',
      stored: 'dark',
      prefEvents: 1,
      themeEvents: 0,
    });

    // Clicking System returns preference to 'system'
    await s1.locator('[data-theme-option="system"]').click();
    await expect(s1.locator('[data-theme-option="system"]')).toHaveAttribute('aria-checked', 'true');
    await expect(s2.locator('[data-theme-option="system"]')).toHaveAttribute('aria-checked', 'true');
    await expect(custom).toHaveValue('system');

    // Keyboard navigation: ArrowRight moves from System -> Light
    await s1.locator('[data-theme-option="system"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(s1.locator('[data-theme-option="light"]')).toHaveAttribute('aria-checked', 'true');
    await expect(s1.locator('[data-theme-option="light"]')).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Isolated preview switch never changes app theme or storage
    await preview.locator('[data-theme-option="nocturne"]').click();
    await expect(preview.locator('[data-theme-option="nocturne"]')).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(() => ({
      pref: window.__theme.getPreference(),
      active: window.__theme.getTheme(),
      stored: localStorage.getItem('switch:theme'),
    }))).toEqual({
      pref: 'light',
      active: 'light',
      stored: 'light',
    });

    // Custom control updates all built-in switches
    await custom.selectOption('nocturne');
    await expect(s2.locator('[data-theme-option="nocturne"]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'nocturne');
  });

  test('early init script applies saved dark theme before first paint during slow JS load', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.route('https://example.local/app.js', async (route) => {
      await new Promise((r) => setTimeout(r, 150));
      await route.fulfill({ contentType: 'text/javascript', body: 'window.__booted = true;' });
    });
    const initScript = `(()=>{var d="system",k="fp:theme",v=['system','light','dark','atelier','nocturne'],p=d;try{if(k){var s=localStorage.getItem(k);if(s&&v.indexOf(s.toLowerCase())>-1)p=s.toLowerCase()}}catch(e){}var t=p==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;var r=document.documentElement;r.setAttribute('data-theme',t);r.style.colorScheme=(t==='dark'||t==='nocturne')?'dark':'light'})();`;

    await page.addInitScript(() => {
      localStorage.setItem('fp:theme', 'dark');
    });
    await page.route('https://example.local/', async (route) => {
      await route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html><head><script>${initScript}</script><script type="module" src="https://example.local/app.js"></script></head><body><div id="root">Hello</div></body></html>`,
      });
    });

    await page.goto('https://example.local/', { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => document.documentElement.style.colorScheme)).toBe('dark');
    await expect.poll(() => page.evaluate(() => Boolean(window.__booted))).toBe(true);
  });

  test('forced colors and reduced motion preserve accessible selection and disable motion', async ({ page }) => {
    await loadThemeHarness(page, { colorScheme: 'dark', forcedColors: 'active', reducedMotion: 'reduce' });

    await page.evaluate(async () => {
      const { setupTheme, defineThemeSwitch } = await import('/src/index.js');
      defineThemeSwitch();
      window.__theme = setupTheme({ default: 'system', storageKey: 'a11y:theme' });
      document.getElementById('app').innerHTML = `<sil-theme-switch id="s" mode="system" aria-label="Theme preference"></sil-theme-switch>`;
    });

    const sw = page.locator('#s');
    const systemBtn = sw.locator('[data-theme-option="system"]');
    await expect(sw.locator('[role="radiogroup"]')).toHaveAttribute('aria-label', 'Theme preference');
    await expect(systemBtn).toHaveAttribute('aria-checked', 'true');
    const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const forced = await page.evaluate(() => window.matchMedia('(forced-colors: active)').matches);
    expect(reduced).toBe(true);
    expect(forced).toBe(true);

    const transitionDuration = await systemBtn.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(transitionDuration === '0s' || transitionDuration === '0ms' || parseFloat(transitionDuration) <= 0.001).toBe(true);
  });
});
