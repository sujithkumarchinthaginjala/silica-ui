import { test, expect } from '@playwright/test';

async function loadHarness(page) {
  await page.route('**/__audit_harness__', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><title>Audit 1.1.1</title></head><body></body></html>',
    });
  });
  await page.goto('/__audit_harness__');
}

test.describe('Phase 1: Security & Injection Hardening', () => {
  test('H1: ui-avatar blocks hostile name/src payloads and allows safe raster data images', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      window.__xss = 0;
      const { defineAvatar } = await import('/src/primitives/ui-avatar.js');
      defineAvatar();

      const hostile = document.createElement('sil-avatar');
      hostile.setAttribute('name', '"><img src=x onerror="window.__xss++">');
      hostile.setAttribute('src', 'javascript:window.__xss++');
      document.body.appendChild(hostile);

      const htmlPayload = document.createElement('sil-avatar');
      htmlPayload.setAttribute('src', 'data:text/html,<script>window.__xss++</script>');
      document.body.appendChild(htmlPayload);

      const safeData = document.createElement('sil-avatar');
      const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      safeData.setAttribute('name', 'Maya');
      safeData.setAttribute('src', png1x1);
      document.body.appendChild(safeData);

      const rel = document.createElement('sil-avatar');
      rel.setAttribute('name', 'Alex');
      rel.setAttribute('src', '/avatars/alex.png');
      document.body.appendChild(rel);

      await new Promise((r) => setTimeout(r, 30));
      return {
        xss: window.__xss,
        hostileImg: hostile.shadowRoot.querySelector('img'),
        hostileAllImgs: hostile.shadowRoot.querySelectorAll('img').length,
        htmlPayloadImgs: htmlPayload.shadowRoot.querySelectorAll('img').length,
        safeSrc: safeData.shadowRoot.querySelector('img')?.getAttribute('src') || '',
        relSrc: rel.shadowRoot.querySelector('img')?.getAttribute('src') || '',
      };
    });

    expect(result.xss).toBe(0);
    expect(result.hostileAllImgs).toBe(0);
    expect(result.htmlPayloadImgs).toBe(0);
    expect(result.safeSrc.startsWith('data:image/png;base64,')).toBe(true);
    expect(result.relSrc).toBe('/avatars/alex.png');
  });

  test('H2: ui-line-chart validates series and never executes injected markup', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      window.__xss = 0;
      const { defineLineChart } = await import('/src/patterns/ui-line-chart.js');
      defineLineChart();

      const chart = document.createElement('sil-line-chart');
      chart.setAttribute('title', 'Revenue');
      chart.setAttribute('series', JSON.stringify({
        '30d': {
          label: '<img src=x onerror="window.__xss++">',
          labels: ['Mon', '<svg onload="window.__xss++">'],
          values: [10, '99<script>window.__xss++</script>', Infinity, NaN],
        },
      }));
      document.body.appendChild(chart);

      await new Promise((r) => setTimeout(r, 30));
      return {
        xss: window.__xss,
        injectedImgs: chart.shadowRoot.querySelectorAll('img, script').length,
        text: chart.shadowRoot.textContent || '',
      };
    });

    expect(result.xss).toBe(0);
    expect(result.injectedImgs).toBe(0);
    expect(result.text).toContain('Mon');
  });

  test('H3: url-policy, navigation-menu, and message reject dangerous schemes', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      window.__xss = 0;
      const { sanitizeUrl } = await import('/src/utils/url-policy.js');
      const { defineNavigationMenu } = await import('/src/patterns/ui-navigation-menu.js');
      const { defineMessage } = await import('/src/patterns/ui-message.js');
      defineNavigationMenu();
      defineMessage();

      const checks = {
        jsPlain: sanitizeUrl('javascript:alert(1)'),
        jsTab: sanitizeUrl('java\tscript:alert(1)'),
        vb: sanitizeUrl('vbscript:msgbox(1)'),
        dataHtml: sanitizeUrl('data:text/html,<script>alert(1)</script>'),
        httpsOk: sanitizeUrl('https://example.com/docs'),
        relOk: sanitizeUrl('/docs/start'),
        mailtoOk: sanitizeUrl('mailto:hi@example.com', { allowedSchemes: ['https:', 'http:', 'mailto:'] }),
      };

      const nav = document.createElement('sil-navigation-menu');
      nav.setAttribute('brand', 'Acme');
      nav.setAttribute('brand-href', 'java\tscript:window.__xss++');
      nav.items = [
        { label: 'Evil', href: 'javascript:window.__xss++' },
        { label: 'Docs', href: 'https://example.com/docs' },
      ];
      document.body.appendChild(nav);

      const msg = document.createElement('sil-message');
      msg.setAttribute('from', 'assistant');
      msg.content = 'See citations.';
      msg.sources = [
        { title: 'Bad', url: 'javascript:window.__xss++' },
        { title: 'Good', url: 'https://example.com' },
      ];
      document.body.appendChild(msg);

      await new Promise((r) => setTimeout(r, 30));
      const allHrefs = [
        ...Array.from(nav.shadowRoot.querySelectorAll('a')).map((a) => a.getAttribute('href') || ''),
        ...Array.from(msg.shadowRoot.querySelectorAll('a')).map((a) => a.getAttribute('href') || ''),
      ];
      return { xss: window.__xss, checks, allHrefs };
    });

    expect(result.xss).toBe(0);
    expect(result.checks.jsPlain).toBe('');
    expect(result.checks.jsTab).toBe('');
    expect(result.checks.vb).toBe('');
    expect(result.checks.dataHtml).toBe('');
    expect(result.checks.httpsOk).toBe('https://example.com/docs');
    expect(result.checks.relOk).toBe('/docs/start');
    expect(result.checks.mailtoOk).toBe('mailto:hi@example.com');
    for (const href of result.allHrefs) {
      expect(href.toLowerCase()).not.toContain('javascript:');
      expect(href.toLowerCase()).not.toContain('vbscript:');
    }
  });

  test('M1: icons.js DOM allowlist strips scripts, foreignObject, anchors, event handlers, and encoded javascript URLs', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { registerIcons, getIconDefinition } = await import('/src/utils/icons.js');
      registerIcons({
        'hostile-test': '<g><script>alert(1)</script><foreignObject><div>hi</div></foreignObject><a href="&#106;avascript:alert(1)"><path d="M0 0"/></a><path d="M1 1h10" onclick="alert(1)" fill="url(https://evil.example/p#x)"/><use xlink:href="javascript:alert(1)"/></g>',
      });
      return getIconDefinition('hostile-test');
    });

    const body = (result?.body || '').toLowerCase();
    expect(body).not.toContain('<script');
    expect(body).not.toContain('foreignobject');
    expect(body).not.toContain('<a ');
    expect(body).not.toContain('onclick');
    expect(body).not.toContain('javascript:');
    expect(body).not.toContain('https://evil.example');
    expect(body).toContain('m1 1h10');
  });

  test('M2: ui-table blocks width CSS/attribute quote injection via DOM col API', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      window.__xss = 0;
      const { defineTable } = await import('/src/patterns/ui-table.js');
      defineTable();
      const table = document.createElement('sil-table');
      table.columns = [
        { key: 'name', label: 'Name', width: '120px" onmouseover="window.__xss++' },
        { key: 'size', label: 'Size', width: '140px' },
      ];
      table.rows = [{ name: 'Alpha', size: '4 KB' }];
      document.body.appendChild(table);
      await new Promise((r) => setTimeout(r, 30));
      const cols = Array.from(table.shadowRoot.querySelectorAll('col'));
      return {
        xss: window.__xss,
        widths: cols.map((c) => c.style.width),
        hasOnmouseover: cols.some((c) => c.hasAttribute('onmouseover')),
      };
    });

    expect(result.xss).toBe(0);
    expect(result.hasOnmouseover).toBe(false);
    expect(result.widths[0]).toBe('');
    expect(result.widths[1]).toBe('140px');
  });
});

test.describe('Phase 2: Native Forms & Lifecycle Reliability', () => {
  test('H4: sil-button submit/reset and sil-select FormData + required validation', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { defineButton } = await import('/src/primitives/ui-button.js');
      const { defineDropdown } = await import('/src/patterns/ui-dropdown.js');
      defineButton();
      defineDropdown();

      const form = document.createElement('form');
      form.innerHTML = `
        <sil-select name="plan" required>
          <option value="">Choose plan</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </sil-select>
        <sil-button type="submit" name="intent" value="upgrade">Save</sil-button>
        <sil-button type="reset">Reset</sil-button>
      `;
      document.body.appendChild(form);
      await new Promise((r) => setTimeout(r, 30));

      const select = form.querySelector('sil-select');
      const submitBtn = form.querySelector('sil-button[type="submit"]');
      const resetBtn = form.querySelector('sil-button[type="reset"]');

      let submits = 0;
      let captured = {};
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        submits++;
        const fd = new FormData(form);
        captured = Object.fromEntries(fd.entries());
        captured._submitter = e.submitter?.value || '';
      });

      const invalidBefore = select.checkValidity();
      submitBtn.click();
      const submitsWhenInvalid = submits;

      select.value = 'pro';
      const validAfter = select.checkValidity();
      submitBtn.click();
      await new Promise((r) => setTimeout(r, 20));

      resetBtn.click();
      await new Promise((r) => setTimeout(r, 20));
      const valueAfterReset = select.value;

      // Also verify sil-click defaultPrevented cancels submit
      submitBtn.addEventListener('sil-click', (e) => e.preventDefault(), { once: true });
      select.value = 'team';
      const submitsBeforeCancel = submits;
      submitBtn.click();
      await new Promise((r) => setTimeout(r, 20));

      return {
        invalidBefore,
        submitsWhenInvalid,
        validAfter,
        submits,
        captured,
        valueAfterReset,
        submitsAfterCancel: submits - submitsBeforeCancel,
      };
    });

    expect(result.invalidBefore).toBe(false);
    expect(result.submitsWhenInvalid).toBe(0);
    expect(result.validAfter).toBe(true);
    expect(result.submits).toBe(1);
    expect(result.captured.plan).toBe('pro');
    expect(result.captured._submitter).toBe('upgrade');
    expect(result.valueAfterReset).toBe('');
    expect(result.submitsAfterCancel).toBe(0);
  });

  test('M6/M7/M8/L1: pre-upgrade sil-tabs, idempotent sil-drawer, sil-tooltip open=false, sil-select reconnect, sil-otp clamp', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      // M6: assign properties BEFORE defining sil-tabs
      const tabs = document.createElement('sil-tabs');
      tabs.value = 'b';
      tabs.size = 'lg';
      tabs.orientation = 'vertical';
      tabs.speed = '0.5';
      tabs.innerHTML = `
        <sil-tab-panel value="a" label="Tab A">Panel A</sil-tab-panel>
        <sil-tab-panel value="b" label="Tab B">Panel B</sil-tab-panel>
      `;
      document.body.appendChild(tabs);

      const { defineTabs } = await import('/src/patterns/ui-tabs.js');
      const { defineDrawer } = await import('/src/patterns/ui-drawer.js');
      const { defineTooltip } = await import('/src/primitives/ui-tooltip.js');
      const { defineDropdown } = await import('/src/patterns/ui-dropdown.js');
      const { defineOtp } = await import('/src/primitives/ui-otp.js');
      defineTabs();
      defineDrawer();
      defineTooltip();
      defineDropdown();
      defineOtp();
      await new Promise((r) => setTimeout(r, 30));

      // M7: drawer idempotent show/close events
      const drawer = document.createElement('sil-drawer');
      drawer.setAttribute('heading', 'Filters');
      document.body.appendChild(drawer);
      let drawerOpens = 0;
      let drawerCloses = 0;
      drawer.addEventListener('sil-drawer-open', () => drawerOpens++);
      drawer.addEventListener('sil-drawer-close', () => drawerCloses++);
      drawer.show();
      drawer.show();
      drawer.close('done');
      drawer.close('done');

      // M7: tooltip open reflection & open = false
      const tip = document.createElement('sil-tooltip');
      tip.setAttribute('text', 'Helpful note');
      const trigger = document.createElement('button');
      trigger.textContent = 'Info';
      tip.appendChild(trigger);
      document.body.appendChild(tip);
      tip.open = true;
      const tipOpenAttr = tip.hasAttribute('open');
      tip.open = false;
      const tipClosedAttr = !tip.hasAttribute('open');

      // M8: detach/reattach open sil-select + Escape
      const select = document.createElement('sil-select');
      select.innerHTML = '<option value="1">One</option><option value="2">Two</option>';
      document.body.appendChild(select);
      select.open();
      select.remove();
      document.body.appendChild(select);
      await new Promise((r) => setTimeout(r, 20));
      const wasResetOnReconnect = !select.classList.contains('is-open') && select.shadowRoot.querySelector('[aria-expanded]')?.getAttribute('aria-expanded') === 'false';
      select.open();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const closedByEscapeAfterReconnect = select.shadowRoot.querySelector('[aria-expanded]')?.getAttribute('aria-expanded') === 'false';

      // L1: sil-otp length clamping
      const otpHalf = document.createElement('sil-otp');
      otpHalf.setAttribute('length', '0.5');
      document.body.appendChild(otpHalf);
      const otpNaN = document.createElement('sil-otp');
      otpNaN.setAttribute('length', 'abc');
      document.body.appendChild(otpNaN);
      const otpNeg = document.createElement('sil-otp');
      otpNeg.setAttribute('length', '-3');
      document.body.appendChild(otpNeg);

      return {
        tabsValue: tabs.value,
        tabsSize: tabs.getAttribute('size'),
        tabsOrientation: tabs.getAttribute('orientation'),
        tabsSpeed: tabs.getAttribute('speed'),
        drawerOpens,
        drawerCloses,
        tipOpenAttr,
        tipClosedAttr,
        wasResetOnReconnect,
        closedByEscapeAfterReconnect,
        otpHalfLen: otpHalf.length,
        otpNaNLen: otpNaN.length,
        otpNegLen: otpNeg.length,
      };
    });

    expect(result.tabsValue).toBe('b');
    expect(result.tabsSize).toBe('lg');
    expect(result.tabsOrientation).toBe('vertical');
    expect(result.tabsSpeed).toBe('0.5');
    expect(result.drawerOpens).toBe(1);
    expect(result.drawerCloses).toBe(1);
    expect(result.tipOpenAttr).toBe(true);
    expect(result.tipClosedAttr).toBe(true);
    expect(result.wasResetOnReconnect).toBe(true);
    expect(result.closedByEscapeAfterReconnect).toBe(true);
    expect(result.otpHalfLen).toBe(1);
    expect(result.otpNaNLen).toBe(6);
    expect(result.otpNegLen).toBe(6);
  });

  test('M9: fallback <style data-spatial-glass> survives when CSSStyleSheet.replaceSync throws', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const orig = CSSStyleSheet.prototype.replaceSync;
      CSSStyleSheet.prototype.replaceSync = function () {
        throw new Error('Forced CSSOM fallback');
      };
      try {
        const { defineAvatar } = await import('/src/primitives/ui-avatar.js');
        const { defineTooltip } = await import('/src/primitives/ui-tooltip.js');
        const { defineOtp } = await import('/src/primitives/ui-otp.js');
        const { defineDrawer } = await import('/src/patterns/ui-drawer.js');
        defineAvatar();
        defineTooltip();
        defineOtp();
        defineDrawer();

        const els = [
          document.createElement('sil-avatar'),
          document.createElement('sil-tooltip'),
          document.createElement('sil-otp'),
          document.createElement('sil-drawer'),
        ];
        els.forEach((el) => document.body.appendChild(el));
        return els.map((el) => ({
          tag: el.tagName.toLowerCase(),
          hasStyle: Boolean(el.shadowRoot.querySelector('style[data-spatial-glass]')),
        }));
      } finally {
        CSSStyleSheet.prototype.replaceSync = orig;
      }
    });

    for (const item of result) {
      expect(item.hasStyle, `${item.tag} lost fallback <style>`).toBe(true);
    }
  });
});

test.describe('Phase 3: Accessibility Across Shadow Boundaries', () => {
  test('M3: sil-dialog name, sil-tooltip light-DOM aria-describedby preservation/cleanup, sil-tabs controls', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { defineModal } = await import('/src/patterns/ui-modal.js');
      const { defineTooltip } = await import('/src/primitives/ui-tooltip.js');
      const { defineTabs } = await import('/src/patterns/ui-tabs.js');
      defineModal();
      defineTooltip();
      defineTabs();

      const dialog = document.createElement('sil-dialog');
      dialog.setAttribute('label', 'Confirm deletion');
      dialog.setAttribute('aria-describedby', 'ext-desc');
      const ext = document.createElement('p');
      ext.id = 'ext-desc';
      ext.textContent = 'This action cannot be undone.';
      document.body.append(ext, dialog);
      dialog.show();

      const dlg = dialog.shadowRoot.querySelector('dialog');
      const dialogLabel = dlg.getAttribute('aria-label');
      const dialogDesc = dialog.shadowRoot.querySelector('#dialog-desc')?.textContent || '';

      const existingDesc = document.createElement('span');
      existingDesc.id = 'keep-me';
      existingDesc.textContent = 'Existing hint';
      const tip = document.createElement('sil-tooltip');
      tip.setAttribute('text', 'Shortcut: Ctrl+K');
      const btn = document.createElement('button');
      btn.setAttribute('aria-describedby', 'keep-me');
      btn.textContent = 'Search';
      tip.appendChild(btn);
      document.body.append(existingDesc, tip);
      await new Promise((r) => setTimeout(r, 30));

      const tokensWhileConnected = (btn.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      const describedTexts = tokensWhileConnected.map((id) => document.getElementById(id)?.textContent || '');
      tip.remove();
      const tokensAfterRemove = (btn.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);

      const tabs = document.createElement('sil-tabs');
      tabs.setAttribute('label', 'Account sections');
      tabs.innerHTML = `
        <sil-tab-panel value="profile" label="Profile">Profile panel</sil-tab-panel>
        <sil-tab-panel value="billing" label="Billing">Billing panel</sil-tab-panel>
      `;
      document.body.appendChild(tabs);
      await new Promise((r) => setTimeout(r, 30));
      const tablistLabel = tabs.shadowRoot.querySelector('[role="tablist"]')?.getAttribute('aria-label');
      const tabCount = tabs.shadowRoot.querySelectorAll('[role="tab"]').length;

      return {
        dialogLabel,
        dialogDesc,
        tokensWhileConnected,
        describedTexts,
        tokensAfterRemove,
        tablistLabel,
        tabCount,
      };
    });

    expect(result.dialogLabel).toBe('Confirm deletion');
    expect(result.dialogDesc).toContain('cannot be undone');
    expect(result.tokensWhileConnected).toContain('keep-me');
    expect(result.describedTexts.join(' ')).toContain('Shortcut: Ctrl+K');
    expect(result.tokensAfterRemove).toEqual(['keep-me']);
    expect(result.tablistLabel).toBe('Account sections');
    expect(result.tabCount).toBe(2);
  });
});

test.describe('Support Chat, Real-LLM Prompt Input & Global Theme Helpers', () => {
  test('global setTheme/getTheme/toggleTheme mutate documentElement data-theme', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { setTheme, getTheme, toggleTheme, SILICA_THEMES } = await import('/src/utils/core-dom.js');
      const initial = getTheme();
      setTheme('nocturne');
      const afterSet = getTheme();
      const toggled = toggleTheme();
      setTheme('dark');
      const toggledBack = toggleTheme();
      return { themes: [...SILICA_THEMES], initial, afterSet, toggled, toggledBack, attr: document.documentElement.getAttribute('data-theme') };
    });

    expect(result.themes).toEqual(['light', 'dark', 'atelier', 'nocturne']);
    expect(result.initial).toBe('light');
    expect(result.afterSet).toBe('nocturne');
    expect(result.toggled).toBe('atelier');
    expect(result.toggledBack).toBe('light');
    expect(result.attr).toBe('light');
  });

  test('sil-chat widget mode open/close/unread, sanitizeUrl, intake, typing & rating', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { defineChat } = await import('/src/patterns/ui-chat.js');
      defineChat();
      const chat = document.createElement('sil-chat');
      chat.setAttribute('mode', 'widget');
      chat.setAttribute('unread', '4');
      chat.setAttribute('agent-name', 'Maya');
      chat.setAttribute('agent-avatar', 'javascript:alert(1)');
      chat.messages = [
        {
          sender: 'agent',
          author: 'Maya',
          text: 'Hello!',
          attachments: [{ name: 'Bad', url: 'javascript:alert(1)' }, { name: 'Guide', url: 'https://example.com/guide' }],
        },
      ];
      document.body.appendChild(chat);
      await new Promise((r) => setTimeout(r, 20));

      const unreadBefore = chat.unread;
      const unsafeAvatarImgs = chat.shadowRoot.querySelectorAll('.agent-avatar img').length;
      const attLinks = Array.from(chat.shadowRoot.querySelectorAll('.att-link')).map((a) => a.getAttribute('href'));
      chat.show();
      const openAfterShow = chat.open;
      const unreadAfterShow = chat.unread;
      chat.setTyping(true, 'Maya is typing…');
      const typingVisible = !chat.shadowRoot.querySelector('[data-typing]').hidden;
      chat.hide();
      const openAfterHide = chat.open;

      return { unreadBefore, unsafeAvatarImgs, attLinks, openAfterShow, unreadAfterShow, typingVisible, openAfterHide };
    });

    expect(result.unreadBefore).toBe(4);
    expect(result.unsafeAvatarImgs).toBe(0);
    expect(result.attLinks).toEqual(['https://example.com/guide']);
    expect(result.openAfterShow).toBe(true);
    expect(result.unreadAfterShow).toBe(0);
    expect(result.typingVisible).toBe(true);
    expect(result.openAfterHide).toBe(false);
  });

  test('sil-prompt-input emits full LLM options, slash commands, voice & enhance events', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { definePromptInput } = await import('/src/patterns/ui-prompt-input.js');
      definePromptInput();
      const pi = document.createElement('sil-prompt-input');
      pi.setAttribute('show-reasoning', '');
      pi.setAttribute('reasoning-effort', 'medium');
      pi.setAttribute('show-web-search', '');
      pi.setAttribute('show-deep-research', '');
      pi.setAttribute('show-voice', '');
      pi.setAttribute('show-enhance', '');
      pi.setAttribute('show-settings', '');
      pi.setAttribute('show-tokens', '');
      pi.setAttribute('context-limit', '128000');
      pi.modes = ['Chat', 'Code'];
      pi.commands = [{ name: 'explain', description: 'Explain selection', template: 'Explain this code:' }];
      document.body.appendChild(pi);
      await new Promise((r) => setTimeout(r, 20));

      let submitted = null;
      let enhanceFired = false;
      let voiceActive = null;
      let cmdFired = '';
      pi.addEventListener('sil-prompt-submit', (e) => { submitted = e.detail; });
      pi.addEventListener('sil-prompt-enhance', () => { enhanceFired = true; });
      pi.addEventListener('sil-prompt-voice', (e) => { voiceActive = e.detail.active; });
      pi.addEventListener('sil-prompt-command', (e) => { cmdFired = e.detail.name; });

      pi.shadowRoot.querySelector('[data-search-btn]').click();
      pi.shadowRoot.querySelector('[data-research-btn]').click();
      pi.shadowRoot.querySelector('[data-enhance-btn]').click();
      pi.shadowRoot.querySelector('[data-voice-btn]').click();
      pi.temperature = 0.2;
      pi.outputFormat = 'json';
      pi.systemPrompt = 'Be concise.';

      const ta = pi.shadowRoot.querySelector('textarea.prompt-input');
      ta.value = '/exp';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      pi.shadowRoot.querySelector('[data-command="explain"]').click();
      pi.shadowRoot.querySelector('[data-submit]').click();

      return {
        submitted,
        enhanceFired,
        voiceActive,
        cmdFired,
        tokenText: pi.shadowRoot.querySelector('[data-seam-tokens]')?.textContent || '',
      };
    });

    expect(result.enhanceFired).toBe(true);
    expect(result.voiceActive).toBe(true);
    expect(result.cmdFired).toBe('explain');
    expect(result.tokenText).toContain('tok');
    expect(result.submitted.options.reasoningEffort).toBe('medium');
    expect(result.submitted.options.webSearch).toBe(true);
    expect(result.submitted.options.deepResearch).toBe(true);
    expect(result.submitted.options.temperature).toBe(0.2);
    expect(result.submitted.options.outputFormat).toBe('json');
    expect(result.submitted.options.systemPrompt).toBe('Be concise.');
  });

  test('charts have zero native SVG <title> tooltips, ring chart has no gaps, activity grid uses Silica diagonal radius', async ({ page }) => {
    await loadHarness(page);
    const result = await page.evaluate(async () => {
      const { defineLineChart } = await import('/src/patterns/ui-line-chart.js');
      const { defineRingChart } = await import('/src/primitives/ui-ring-chart.js');
      const { defineBarChart } = await import('/src/primitives/ui-bar-chart.js');
      const { defineActivityGrid } = await import('/src/primitives/ui-activity-grid.js');
      const { defineChat } = await import('/src/patterns/ui-chat.js');
      const { definePromptInput } = await import('/src/patterns/ui-prompt-input.js');
      defineLineChart();
      defineRingChart();
      defineBarChart();
      defineActivityGrid();
      defineChat();
      definePromptInput();

      const lc = document.createElement('sil-line-chart');
      lc.series = { '7d': { label: '7d', labels: ['Mon', 'Tue'], values: [12, 24] } };
      const rc = document.createElement('sil-ring-chart');
      rc.segments = [
        { label: 'Core', valueText: '60%', percent: 60 },
        { label: 'Docs', valueText: '40%', percent: 40 },
      ];
      const bc = document.createElement('sil-bar-chart');
      bc.items = [{ label: 'Alpha', value: 50 }];
      const ag = document.createElement('sil-activity-grid');
      ag.setAttribute('month', 'Nov');
      ag.values = [1, 4, 8];
      const chat = document.createElement('sil-chat');
      const pi = document.createElement('sil-prompt-input');
      document.body.append(lc, rc, bc, ag, chat, pi);
      await new Promise((r) => setTimeout(r, 30));

      const segs = Array.from(rc.shadowRoot.querySelectorAll('.ring-seg'));
      const seg1Offset = Number(segs[1]?.getAttribute('stroke-dashoffset') || '0');
      const agRadius = getComputedStyle(ag.shadowRoot.querySelector('.activity-grid button')).borderRadius;
      const svgTitles = [lc, rc, bc, ag].reduce((n, el) => n + el.shadowRoot.querySelectorAll('svg title').length, 0);
      const nativeTitles = [lc, rc, bc, ag, chat, pi].reduce((n, el) => n + el.shadowRoot.querySelectorAll('[title]').length, 0);

      return { seg1Offset, agRadius, svgTitles, nativeTitles };
    });

    expect(result.svgTitles).toBe(0);
    expect(result.nativeTitles).toBe(0);
    expect(result.seg1Offset).toBe(-60);
    expect(result.agRadius).toBe('5px 2px');
  });

  test('table title sits outside with zebra rows & accent header; breadcrumb pill & pagination work cleanly', async ({ page }) => {
    await loadHarness(page);
    const res = await page.evaluate(async () => {
      const { defineTable } = await import('/src/patterns/ui-table.js');
      const { defineBreadcrumb } = await import('/src/patterns/ui-breadcrumb.js');
      const { definePagination } = await import('/src/patterns/ui-pagination.js');
      defineTable();
      defineBreadcrumb();
      definePagination();

      const table = document.createElement('sil-table');
      table.setAttribute('caption', 'Monthly billing');
      table.columns = [{ key: 'item', label: 'Item' }, { key: 'cost', label: 'Cost', numeric: true }];
      table.rows = [{ item: 'Seats', cost: '100' }, { item: 'Storage', cost: '40' }, { item: 'Bandwidth', cost: '20' }];

      const bc = document.createElement('sil-breadcrumb');
      bc.items = [{ value: 'ws', label: 'Workspace' }, { value: 'proj', label: 'Projects' }, { value: 'st', label: 'Silica Studio', current: true }];

      const pg = document.createElement('sil-pagination');
      pg.setAttribute('page', '1');
      pg.setAttribute('total-pages', '12');

      document.body.append(table, bc, pg);
      await new Promise((r) => setTimeout(r, 30));

      // Table checks
      const titleEl = table.shadowRoot.querySelector('.table-title');
      const shellEl = table.shadowRoot.querySelector('.table-shell');
      const titleOutside = Boolean(titleEl && !shellEl.contains(titleEl) && titleEl.textContent === 'Monthly billing' && !titleEl.hidden);
      const captionInside = table.shadowRoot.querySelectorAll('table caption').length;
      const rows = Array.from(table.shadowRoot.querySelectorAll('tbody tr'));
      const oddBg = getComputedStyle(rows[0]).backgroundColor;
      const evenBg = getComputedStyle(rows[1]).backgroundColor;
      const rowBorderBottom = getComputedStyle(rows[0].querySelector('td')).borderBottomWidth;
      const theadBg = getComputedStyle(table.shadowRoot.querySelector('thead th')).backgroundColor;
      const accentHex = getComputedStyle(table.shadowRoot.host).getPropertyValue('--sil-accent').trim();

      // Breadcrumb checks
      const hasGridIcon = Boolean(bc.shadowRoot.querySelector('.crumb-icon svg'));
      const currentChip = bc.shadowRoot.querySelector('.crumb-current[aria-current="page"]');

      // Pagination checks
      const events = [];
      pg.addEventListener('sil-page-change', (e) => events.push(e.detail));
      const prevDisabledInitial = pg.shadowRoot.querySelector('[part="prev"]').disabled;
      const ellipsisCount = pg.shadowRoot.querySelectorAll('.page-ellipsis').length;
      pg.shadowRoot.querySelector('[part="next"]').click();
      await new Promise((r) => setTimeout(r, 20));
      const pageAfterNext = pg.page;

      // Test jump to page 6 (both left & right ellipsis)
      pg.page = 6;
      await new Promise((r) => setTimeout(r, 20));
      const ellipsisMiddle = pg.shadowRoot.querySelectorAll('.page-ellipsis').length;

      return {
        titleOutside,
        captionInside,
        oddBg,
        evenBg,
        rowBorderBottom,
        theadBg,
        accentHex,
        hasGridIcon,
        currentText: currentChip?.textContent?.trim(),
        prevDisabledInitial,
        ellipsisCount,
        pageAfterNext,
        lastEvent: events[0],
        ellipsisMiddle,
      };
    });

    expect(res.titleOutside).toBe(true);
    expect(res.captionInside).toBe(0);
    expect(res.oddBg).not.toBe(res.evenBg);
    expect(res.rowBorderBottom).toBe('0px');
    expect(res.theadBg).not.toBe('rgba(0, 0, 0, 0)');
    expect(res.hasGridIcon).toBe(true);
    expect(res.currentText).toBe('Silica Studio');
    expect(res.prevDisabledInitial).toBe(true);
    expect(res.ellipsisCount).toBe(1);
    expect(res.pageAfterNext).toBe(2);
    expect(res.lastEvent).toEqual({ page: 2, previousPage: 1, totalPages: 12 });
    expect(res.ellipsisMiddle).toBe(2);
  });

  test('sil-theme-switch supports polarity, pairs, all 4 themes, keyboard nav, and setTheme; sil-table matches asymmetric corners & embeds sil-pagination', async ({ page }) => {
    await loadHarness(page);
    const res = await page.evaluate(async () => {
      const { defineThemeSwitch } = await import('/src/primitives/ui-theme-switch.js');
      const { defineTable } = await import('/src/patterns/ui-table.js');
      const { getTheme, setTheme } = await import('/src/utils/core-dom.js');
      defineThemeSwitch();
      defineTable();
      setTheme('light');

      const tsPol = document.createElement('sil-theme-switch');
      const tsAll = document.createElement('sil-theme-switch');
      tsAll.setAttribute('mode', 'all');
      const tsCustom = document.createElement('sil-theme-switch');
      tsCustom.themes = ['atelier', 'nocturne'];

      const table = document.createElement('sil-table');
      table.setAttribute('caption', 'Billing');
      table.setAttribute('paginated', '');
      table.setAttribute('page-size', '2');
      table.columns = [{ key: 'item', label: 'Item' }, { key: 'cost', label: 'Cost', numeric: true }];
      table.rows = [{ item: 'A', cost: '1' }, { item: 'B', cost: '2' }, { item: 'C', cost: '3' }];
      table.footer = [{ text: 'Total', isHeader: true }, { text: '6', numeric: true }];

      document.body.append(tsPol, tsAll, tsCustom, table);
      await new Promise((r) => setTimeout(r, 30));

      const events = [];
      tsPol.addEventListener('sil-theme-change', (e) => events.push(e.detail));
      tsPol.shadowRoot.querySelector('[data-theme-option="dark"]').click();
      await new Promise((r) => setTimeout(r, 20));
      const themeAfterDarkClick = getTheme();

      // ArrowRight on all-mode switch moves from dark -> nocturne
      const allDarkBtn = tsAll.shadowRoot.querySelector('[data-theme-option="dark"]');
      allDarkBtn.focus();
      allDarkBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await new Promise((r) => setTimeout(r, 20));
      const themeAfterArrow = getTheme();

      // Check table tfoot asymmetric bottom radii match shell (BL=4px, BR=14px)
      const tfootCells = table.shadowRoot.querySelectorAll('tfoot tr:last-child > *');
      const tfootBL = getComputedStyle(tfootCells[0]).borderBottomLeftRadius;
      const tfootBR = getComputedStyle(tfootCells[tfootCells.length - 1]).borderBottomRightRadius;
      const embeddedPg = table.shadowRoot.querySelector('sil-pagination');
      const pgVisible = Boolean(embeddedPg && !embeddedPg.hidden);

      return {
        polCount: tsPol.shadowRoot.querySelectorAll('button').length,
        allCount: tsAll.shadowRoot.querySelectorAll('button').length,
        customCount: tsCustom.shadowRoot.querySelectorAll('button').length,
        themeAfterDarkClick,
        themeAfterArrow,
        event: events[0],
        tfootBL,
        tfootBR,
        pgVisible,
      };
    });

    expect(res.polCount).toBe(2);
    expect(res.allCount).toBe(4);
    expect(res.customCount).toBe(2);
    expect(res.themeAfterDarkClick).toBe('dark');
    expect(res.themeAfterArrow).toBe('nocturne');
    expect(res.event).toEqual({ theme: 'dark', previousTheme: 'light', tone: 'dark' });
    expect(res.tfootBL).toBe('4px');
    expect(res.tfootBR).toBe('14px');
    expect(res.pgVisible).toBe(true);
  });

  test('sil-menu supports option menu with cascading submenu, checkbox, escape, and inline tree expand/collapse + keyboard nav', async ({ page }) => {
    await loadHarness(page);
    const res = await page.evaluate(async () => {
      const { defineMenu } = await import('/src/patterns/ui-menu.js');
      defineMenu();

      const opt = document.createElement('sil-menu');
      opt.setAttribute('label', 'Options');
      opt.items = [
        { value: 'edit', label: 'Edit', icon: 'edit', shortcut: 'E' },
        {
          value: 'export',
          label: 'Export',
          icon: 'download',
          children: [{ value: 'pdf', label: 'PDF report' }, { value: 'json', label: 'JSON' }]
        },
        { type: 'separator' },
        { type: 'checkbox', value: 'pin', label: 'Pin', checked: false },
        { value: 'del', label: 'Delete', icon: 'trash', danger: true }
      ];

      const tree = document.createElement('sil-menu');
      tree.setAttribute('mode', 'tree');
      tree.setAttribute('heading', 'Files');
      tree.items = [
        { value: 'src', label: 'src', expanded: false, children: [{ value: 'app', label: 'app.js' }] },
        { value: 'pkg', label: 'package.json' }
      ];

      document.body.append(opt, tree);
      await new Promise((r) => setTimeout(r, 30));

      const selects = [];
      const toggles = [];
      opt.addEventListener('sil-menu-select', (e) => selects.push(e.detail));
      tree.addEventListener('sil-menu-select', (e) => selects.push(e.detail));
      tree.addEventListener('sil-menu-toggle', (e) => toggles.push(e.detail));

      // Open option menu & expand submenu via ArrowRight
      opt.shadowRoot.querySelector('.menu-trigger').click();
      await new Promise((r) => setTimeout(r, 20));
      const exportBtn = opt.shadowRoot.querySelector('[data-item-key="export"]');
      exportBtn.focus();
      exportBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await new Promise((r) => setTimeout(r, 20));
      const subOpen = exportBtn.getAttribute('aria-expanded') === 'true';

      // Click checkbox item (stays open!)
      opt.shadowRoot.querySelector('[data-item-key="pin"]').click();
      await new Promise((r) => setTimeout(r, 20));
      const stayedOpen = opt.open;

      // Press Escape closes menu
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise((r) => setTimeout(r, 20));
      const closedOnEsc = !opt.open;

      // Expand tree folder & click child
      const srcBtn = tree.shadowRoot.querySelector('[data-tree-key="src"]');
      srcBtn.click();
      await new Promise((r) => setTimeout(r, 20));
      const appBtn = tree.shadowRoot.querySelector('[data-tree-key="src/app"]');
      const appVisible = Boolean(appBtn && appBtn.offsetParent !== null);
      appBtn.click();
      await new Promise((r) => setTimeout(r, 20));

      return {
        subOpen,
        stayedOpen,
        closedOnEsc,
        pinChecked: selects.find((s) => s.value === 'pin')?.checked,
        togglesCount: toggles.length,
        appVisible,
        treeSelectedVal: tree.value,
      };
    });

    expect(res.subOpen).toBe(true);
    expect(res.stayedOpen).toBe(true);
    expect(res.closedOnEsc).toBe(true);
    expect(res.pinChecked).toBe(true);
    expect(res.togglesCount).toBe(1);
    expect(res.appVisible).toBe(true);
    expect(res.treeSelectedVal).toBe('app');
  });

  test('minimal Tier 1 components work (divider, copy-button, collapsible, popover) and modal has no drag strip', async ({ page }) => {
    await loadHarness(page);
    const res = await page.evaluate(async () => {
      const { defineDivider } = await import('/src/primitives/ui-divider.js');
      const { defineCopyButton } = await import('/src/primitives/ui-copy-button.js');
      const { defineCollapsible } = await import('/src/patterns/ui-collapsible.js');
      const { definePopover } = await import('/src/patterns/ui-popover.js');
      const { defineModal } = await import('/src/patterns/ui-modal.js');
      defineDivider(); defineCopyButton(); defineCollapsible(); definePopover(); defineModal();

      const div = document.createElement('sil-divider');
      div.setAttribute('label', 'OR');
      const copyBtn = document.createElement('sil-copy-button');
      copyBtn.setAttribute('value', 'silica-ui');
      const col = document.createElement('sil-collapsible');
      col.setAttribute('heading', 'More');
      col.textContent = 'Hidden text';
      const pop = document.createElement('sil-popover');
      pop.setAttribute('label', 'Info');
      pop.textContent = 'Popover content';
      const modal = document.createElement('sil-dialog');

      document.body.append(div, copyBtn, col, pop, modal);
      await new Promise((r) => setTimeout(r, 30));

      col.shadowRoot.querySelector('.trigger').click();
      const colOpen = col.open;

      pop.shadowRoot.querySelector('.trigger-btn').click();
      const popOpen = pop.open;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const popClosedEsc = !pop.open;

      const hasGrabBar = Boolean(modal.shadowRoot.querySelector('.grab-bar, .grab-pill'));
      return {
        divLabel: div.shadowRoot.querySelector('.label').textContent,
        colOpen,
        popOpen,
        popClosedEsc,
        hasGrabBar,
      };
    });

    expect(res.divLabel).toBe('OR');
    expect(res.colOpen).toBe(true);
    expect(res.popOpen).toBe(true);
    expect(res.popClosedEsc).toBe(true);
    expect(res.hasGrabBar).toBe(false);
  });

  test('sil-kbd, sil-timeline, and sil-code-block render safely with keys, markers, line numbers, and copy button', async ({ page }) => {
    await loadHarness(page);
    const res = await page.evaluate(async () => {
      const { defineKbd } = await import('/src/primitives/ui-kbd.js');
      const { defineTimeline } = await import('/src/patterns/ui-timeline.js');
      const { defineCodeBlock } = await import('/src/patterns/ui-code-block.js');
      defineKbd(); defineTimeline(); defineCodeBlock();

      const kbd = document.createElement('sil-kbd');
      kbd.setAttribute('keys', 'Ctrl,Shift,P');

      const tl = document.createElement('sil-timeline');
      tl.items = [
        { title: 'Built', time: '10:00', status: 'success', icon: 'check' },
        { title: 'Shipped', time: '10:05', status: 'accent', description: '<script>window.__xss=1</script>' }
      ];

      const cb = document.createElement('sil-code-block');
      cb.setAttribute('filename', 'app.ts');
      cb.setAttribute('language', 'ts');
      cb.setAttribute('line-numbers', '');
      cb.code = 'const a = 1;\nconst b = "<img onerror=1>";';

      document.body.append(kbd, tl, cb);
      await new Promise((r) => setTimeout(r, 30));

      return {
        kbdCount: kbd.shadowRoot.querySelectorAll('kbd').length,
        tlCount: tl.shadowRoot.querySelectorAll('li').length,
        xssRan: Boolean(window.__xss),
        cbFile: cb.shadowRoot.querySelector('.filename').textContent,
        cbLang: cb.shadowRoot.querySelector('.lang').textContent,
        cbLineCount: cb.shadowRoot.querySelectorAll('.code-line').length,
        cbCopyVal: cb.shadowRoot.querySelector('sil-copy-button').getAttribute('value'),
        cbImgInjected: cb.shadowRoot.querySelectorAll('img').length,
      };
    });

    expect(res.kbdCount).toBe(3);
    expect(res.tlCount).toBe(2);
    expect(res.xssRan).toBe(false);
    expect(res.cbFile).toBe('app.ts');
    expect(res.cbLang).toBe('ts');
    expect(res.cbLineCount).toBe(2);
    expect(res.cbCopyVal).toContain('const a = 1;');
    expect(res.cbImgInjected).toBe(0);
  });

  test('modular CSS bundles (all.css) apply semantic & short utilities inside @layer and yield to user CSS', async ({ page }) => {
    await loadHarness(page);
    const res = await page.evaluate(async () => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/dist/all.css';
      document.head.appendChild(link);
      await new Promise((resolve, reject) => {
        link.addEventListener('load', resolve, { once: true });
        link.addEventListener('error', reject, { once: true });
      });

      const userStyle = document.createElement('style');
      userStyle.textContent = '.sil-p-4.user-override { padding: 30px; }';
      document.head.appendChild(userStyle);

      const grid = document.createElement('div');
      grid.className = 'sil-grid sil-cols-3 sil-gap-4';
      const card = document.createElement('div');
      card.className = 'sil-card-matte sil-p-4';
      const overridden = document.createElement('div');
      overridden.className = 'sil-p-4 user-override';
      const raised = document.createElement('div');
      raised.className = 'sil-card-raised sil-aspect-video sil-sticky';
      const prose = document.createElement('article');
      prose.className = 'sil-prose';
      const eyebrow = document.createElement('span');
      eyebrow.className = 'sil-eyebrow';
      eyebrow.textContent = 'status';
      const statusPill = document.createElement('span');
      statusPill.className = 'sil-success-soft sil-radius-sm';
      grid.append(card, overridden, raised, prose, eyebrow, statusPill);
      document.body.appendChild(grid);

      const gStyle = getComputedStyle(grid);
      const cStyle = getComputedStyle(card);
      const oStyle = getComputedStyle(overridden);
      const rStyle = getComputedStyle(raised);
      const pStyle = getComputedStyle(prose);
      const eStyle = getComputedStyle(eyebrow);
      const sStyle = getComputedStyle(statusPill);
      return {
        gridDisplay: gStyle.display,
        gridGap: gStyle.gap,
        cardRadius: cStyle.borderRadius,
        cardPadding: cStyle.paddingTop,
        overridePadding: oStyle.paddingTop,
        raisedShadow: rStyle.boxShadow,
        raisedAspect: rStyle.aspectRatio,
        raisedPos: rStyle.position,
        proseMaxW: pStyle.maxWidth,
        eyebrowTransform: eStyle.textTransform,
        statusRadius: sStyle.borderRadius,
      };
    });

    expect(res.gridDisplay).toBe('grid');
    expect(res.gridGap).toBe('16px');
    expect(res.cardRadius).toBe('14px 4px');
    expect(res.cardPadding).toBe('16px');
    expect(res.overridePadding).toBe('30px');
    expect(res.raisedShadow).not.toBe('none');
    expect(res.raisedAspect).toBe('16 / 9');
    expect(res.raisedPos).toBe('sticky');
    expect(parseFloat(res.proseMaxW)).toBeGreaterThan(400);
    expect(parseFloat(res.proseMaxW)).toBeLessThan(700);
    expect(res.eyebrowTransform).toBe('uppercase');
    expect(res.statusRadius).toBe('8px 3px');
  });
});
