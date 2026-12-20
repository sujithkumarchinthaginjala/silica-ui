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
  const results = await page.evaluate(() => {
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
    return failures;
  });
  assert.deepEqual(results, []);
  assert.deepEqual(errors, []);
  console.log(browserName + ': PASS: 72 upgraded elements, property reflection, text safety, inherited/own disabled state, FormData, reset, validation and restoration.');
} finally { await browser.close(); }
