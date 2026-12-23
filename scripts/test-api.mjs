import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { build } from 'vite';
import { chromium, firefox, webkit } from '@playwright/test';

const result = await build({ configFile: false, logLevel: 'error', build: { write: false, minify: true, lib: { entry: resolve('tests/fixtures/api-consumer.js'), formats: ['iife'], name: 'ApiConsumer' } } });
const code = (Array.isArray(result) ? result[0] : result).output.find(item => item.type === 'chunk').code;
const browserName = process.env.SILICA_TEST_BROWSER || 'chromium';
const browser = await ({ chromium, firefox, webkit }[browserName]).launch({ headless: true, ...(process.env.SILICA_TEST_EXECUTABLE ? { executablePath: process.env.SILICA_TEST_EXECUTABLE } : {}), ...(browserName === 'chromium' && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}) });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addScriptTag({ content: code });
  const results = await page.evaluate(async () => {
    const failures = [];
    const check = (ok, message) => { if (!ok) failures.push(message); };
    check(Object.keys(SilicaAPI.SILICA_ELEMENTS).length === 72, 'registration count');
    check(!customElements.get('ui-button'), 'old tags must not silently register');
    for (const tag of Object.keys(SilicaAPI.SILICA_ELEMENTS)) {
      const el = document.createElement(tag);
      document.body.append(el);
      check(el.constructor === SilicaAPI.SILICA_ELEMENTS[tag], tag + ' upgraded');
      el.remove();
    }
    const radioGroup = document.createElement('sil-radio-group');
    radioGroup.innerHTML = '<sil-radio value="a"><sil-checkbox value="one" checked></sil-checkbox></sil-radio><sil-radio value="b"><sil-checkbox value="two" checked></sil-checkbox></sil-radio>';
    radioGroup.value = 'a'; document.body.append(radioGroup);
    check(radioGroup.childValues.join(',') === 'one', 'radio group exposes selected child values');
    radioGroup.value = 'b';
    check(radioGroup.childValues.join(',') === 'two', 'radio group child values follow selection');
    const field = document.createElement('sil-input'); document.body.append(field);
    field.min = '10'; field.max = '20'; field.pattern = '[0-9]+'; field.rows = '3';
    check(field.getAttribute('min') === '10' && field.getAttribute('max') === '20' && field.getAttribute('pattern') === '[0-9]+' && field.getAttribute('rows') === '3', 'value attributes are not booleans');
    const otp = document.createElement('sil-otp'); document.body.append(otp);
    otp.label = 'Verification'; otp.helper = 'Six digits';
    check(otp.shadowRoot.querySelector('label').textContent === 'Verification', 'OTP property label');
    otp.label = null;
    check(otp.shadowRoot.querySelector('label').hidden, 'OTP label removal');
    const combo = document.createElement('sil-combobox'); document.body.append(combo);
    combo.options = []; combo.emptyText = '<b data-marker>Text only</b>';
    combo.shadowRoot.querySelector('input').dispatchEvent(new Event('input'));
    check(!combo.shadowRoot.querySelector('[data-marker]'), 'plain-text empty content');
    check(combo.shadowRoot.querySelector('.combo-empty').textContent.includes('<b'), 'text preserved');
    const form = document.createElement('form');
    const controls = ['number-field','slider','textarea','tag-input','otp','combobox','input-group','file-picker'];
    form.innerHTML = '<fieldset>' + controls.map(name => '<sil-' + name + ' name="' + name + '"></sil-' + name + '>').join('') + '</fieldset>';
    document.body.append(form);
    const fieldset = form.querySelector('fieldset');
    for (let i = 0; i < 2; i++) {
      fieldset.disabled = true;
      check([...new FormData(form)].length === 0, 'fieldset excludes values');
      fieldset.disabled = false;
      for (const el of fieldset.children) {
        check(!el.hasAttribute('disabled'), el.localName + ' own attribute unchanged');
        check(!el.shadowRoot.querySelector('input,textarea')?.disabled, el.localName + ' re-enabled');
      }
    }
    const n = form.querySelector('sil-number-field');n.disabled = true;fieldset.disabled = true;fieldset.disabled = false;
    check(n.disabled && n.shadowRoot.querySelector('input').disabled, 'explicit disabled preserved');n.disabled = false;
    const defaults = document.createElement('form'); defaults.innerHTML = '<sil-otp name="code" value="123456"></sil-otp><sil-combobox name="owner" value="alex"></sil-combobox>';
    document.body.append(defaults);
    defaults.querySelector('sil-otp').value = '654321'; defaults.querySelector('sil-combobox').value = 'casey';defaults.reset();
    check(defaults.querySelector('sil-otp').value === '123456', 'OTP reset default');
    check(defaults.querySelector('sil-combobox').value === 'alex', 'combobox reset default');
    const group = form.querySelector('sil-input-group');group.required = true;group.value = '';
    check(!form.checkValidity(), 'input group native form validation');group.value = 'valid';check(form.checkValidity(), 'input group validity recovery');
    const text = form.querySelector('sil-textarea');text.value = 'restored';text.formStateRestoreCallback('saved');check(text.value === 'saved', 'state restoration');
    text.remove(); fieldset.append(text); check(text.value === 'saved', 'textarea reconnect retains value');
    group.value = 'retained'; group.remove(); fieldset.append(group); check(group.value === 'retained', 'input-group reconnect retains value');
    check(typeof SilicaAPI.defineDialog === 'function' && typeof SilicaAPI.defineSwitch === 'function' && typeof SilicaAPI.defineSelect === 'function', 'semantic registrar aliases');
    SilicaAPI.setTheme('dark');
    const scope = document.createElement('div');
    scope.innerHTML = '<sil-button>Scoped</sil-button><div data-theme="nocturne"><sil-button>Nested</sil-button></div>';
    document.body.append(scope);
    SilicaAPI.setTheme('light', scope);
    const local = scope.firstElementChild;
    const inner = scope.lastElementChild.firstElementChild;
    const color = (el, token) => getComputedStyle(el).getPropertyValue(token).trim();
    check(color(local, '--sil-accent') === color(local, '--sil-raw-chalk-accent'), 'nearest light scope');
    check(color(inner, '--sil-accent') === color(inner, '--sil-raw-nocturne-accent'), 'nearest nested warm scope');
    check(color(scope, '--sil-accent') === color(scope, '--sil-raw-chalk-accent'), 'semantic tokens on scoped native elements');
    SilicaAPI.setTheme('atelier', scope);
    check(color(local, '--sil-accent') === color(local, '--sil-raw-atelier-accent'), 'dynamic scope update');
    const dialog = document.createElement('sil-dialog');
    const view = document.createElement('sil-dialog-view');
    view.name = 'details';
    dialog.append(view); document.body.append(dialog);
    check(view.getAttribute('name') === 'details' && view.hasAttribute('active'), 'dialog view name property reflection');
    view.name = 'summary';
    check(view.getAttribute('name') === 'summary' && view.hasAttribute('active'), 'dialog view rename');
    const inline = document.createElement('sil-toast'); inline.inline = true; document.body.append(inline);
    check(inline.hasAttribute('inline'), 'toast inline property reflection');
    inline.inline = false; check(!inline.hasAttribute('inline'), 'toast inline removal');
    const toast = SilicaAPI.Toast.success('Saved');
    check(toast.title === 'Saved' && toast.variant === 'success', 'toast success helper');
    check(SilicaAPI.Toast.show('Text title').title === 'Text title', 'toast string shorthand');
    const blade = SilicaAPI.Toast.promise(Promise.resolve(42), { pending: 'Working', resolved: 'Done' });
    check(blade.title === 'Working' && blade.variant === 'pending', 'toast promise exposes pending blade');
    await new Promise(resolve => setTimeout(resolve, 0));
    check(blade.title === 'Done' && blade.variant === 'success', 'toast promise string result');
    const dock = SilicaAPI.Snackbar.show('Message');
    check(dock.message === 'Message', 'snackbar string shorthand');
    SilicaAPI.Snackbar.show({ message: 'Moved', position: 'bottom-left' });
    check(dock.position === 'bottom-left', 'snackbar facade honors position');
    return failures;
  });
  assert.deepEqual(results, []);
  assert.deepEqual(errors, []);
  await page.addStyleTag({ path: resolve('dist/all.css') });
  assert.equal(await page.evaluate(() => {
    SilicaAPI.setTheme('dark');
    const scope = document.createElement('div'); scope.dataset.theme = 'light';
    scope.innerHTML = '<sil-button>Light</sil-button>'; document.body.append(scope);
    const style = getComputedStyle(scope.firstElementChild);
    return style.getPropertyValue('--sil-accent').trim() === style.getPropertyValue('--sil-raw-chalk-accent').trim();
  }), true, 'scoped themes with CSS bundle loaded');
  console.log(browserName + ': PASS: 72 upgraded elements, property reflection, text safety, inherited/own disabled state, FormData, reset, validation and restoration.');
} finally { await browser.close(); }
