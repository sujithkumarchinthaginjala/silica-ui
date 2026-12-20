import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('silica specimen board switches views, toggles fallbacks, exercises live components, and passes axe-core', async ({ page }) => {
  // This end-to-end flow includes three axe scans of a large component board.
  // Allow time for the full flow on CI across all supported browser engines.
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => Promise.all([
    'sil-button', 'sil-input', 'sil-card', 'sil-select', 'sil-dialog',
    'sil-accordion', 'sil-carousel', 'sil-checkbox', 'sil-radio', 'sil-tabs',
    'sil-stepper', 'sil-snackbar', 'sil-toast', 'sil-switch'
  ].map((t) => customElements.whenDefined(t))));

  // Light tone (default) shows Chalk and Atelier side-by-side; Dark panels are hidden
  const lightBoard = page.locator('.light-board');
  const atelierBoard = page.locator('.atelier-board');
  const darkBoard = page.locator('.dark-board');
  const nocturneBoard = page.locator('.nocturne-board');
  await expect(lightBoard).toBeVisible();
  await expect(atelierBoard).toBeVisible();
  await expect(darkBoard).toBeHidden();
  await expect(nocturneBoard).toBeHidden();

  await page.getByRole('button', { name: 'Chalk only' }).click();
  await expect(lightBoard).toBeVisible();
  await expect(atelierBoard).toBeHidden();

  await page.getByRole('button', { name: 'Atelier only' }).click();
  await expect(atelierBoard).toBeVisible();
  await expect(lightBoard).toBeHidden();

  await page.getByRole('button', { name: 'Compare themes' }).click();
  await expect(lightBoard).toBeVisible();
  await expect(atelierBoard).toBeVisible();

  // Top-right tone toggle switches to Dark tone (Graphite + Nocturne side-by-side)
  await page.locator('.tone-toggle').getByRole('button', { name: 'Dark' }).click();
  await expect(page.locator('#root')).toHaveAttribute('data-tone', 'dark');
  await expect(darkBoard).toBeVisible();
  await expect(nocturneBoard).toBeVisible();
  await expect(lightBoard).toBeHidden();
  await expect(atelierBoard).toBeHidden();

  await page.getByRole('button', { name: 'Graphite only' }).click();
  await expect(darkBoard).toBeVisible();
  await expect(nocturneBoard).toBeHidden();

  await page.getByRole('button', { name: 'Nocturne only' }).click();
  await expect(nocturneBoard).toBeVisible();
  await expect(darkBoard).toBeHidden();

  await page.getByRole('button', { name: 'Compare themes' }).click();
  await expect(darkBoard).toBeVisible();
  await expect(nocturneBoard).toBeVisible();

  // Accessibility check on Dark tone comparison view
  const darkAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(darkAxe.violations).toEqual([]);

  // Return to Light tone for remaining interactive tests & Light accessibility check
  await page.locator('.tone-toggle').getByRole('button', { name: 'Light' }).click();
  await expect(page.locator('#root')).toHaveAttribute('data-tone', 'light');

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

  await lightBoard.locator('sil-tabs').getByRole('tab', { name: 'Activity' }).click();
  await expect(lightBoard.locator('sil-tabs').getByRole('heading', { name: 'Everything is up to date.' })).toBeVisible();

  await lightBoard.locator('[data-step-next="light"]').click();
  await expect(lightBoard.locator('#light-stepper')).toHaveAttribute('active', '1');

  const openModalBtn = lightBoard.locator('[data-open-modal="light"]');
  await openModalBtn.click();
  await expect(page.locator('#light-modal')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('#light-modal')).not.toHaveAttribute('open', '');

  // Website Support Chat (<sil-chat>)
  await page.locator('[data-jump="ai"]').click();
  const chatSpec = lightBoard.locator('#light-ai-chat');
  await expect(chatSpec).toBeVisible();
  const chatHost = lightBoard.locator('#light-chat');
  await expect(chatHost.locator('.msg-row')).toHaveCount(3);
  await chatHost.evaluate((el) => { el.send('Test message from Studio'); });
  await expect(chatHost.locator('.msg-row[data-sender="user"]')).toHaveCount(2);
  await expect(chatHost.locator('.msg-row[data-sender="agent"]').last()).toContainText('Test message from Studio', { timeout: 3000 });
  await chatHost.locator('.qr-btn').first().click();
  await expect(chatHost.locator('.msg-row[data-sender="user"]')).toHaveCount(3);
  await chatHost.evaluate((el) => { el.showRating = true; el.rate(5); });
  await expect(chatHost).toHaveAttribute('rating', '5');
  const chatAxe = await new AxeBuilder({ page }).include('#light-ai-chat').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(chatAxe.violations).toEqual([]);

  // Study 12: Wave 1 AI Components (Conversation, Message, Reasoning, Tool Call, Prompt Input)
  const aiSpec = lightBoard.locator('#light-ai-workspace');
  await expect(aiSpec).toBeVisible();

  const aiConv = lightBoard.locator('#light-ai-conv');
  const firstReasoning = aiConv.locator('sil-reasoning').first();
  await firstReasoning.locator('.reasoning-trigger').click();
  await expect(firstReasoning).toHaveAttribute('open', '');

  const firstTool = aiConv.locator('sil-tool-call').first();
  await firstTool.locator('.trace-trigger').click();
  await expect(firstTool).toHaveAttribute('open', '');

  const firstSources = aiConv.locator('sil-message[from="assistant"] [data-sources-trigger]').first();
  await firstSources.click();
  await expect(aiConv.locator('sil-message[from="assistant"] [data-sources-list]').first()).toBeVisible();
  await expect(aiConv.locator('sil-message[from="assistant"] .code-wrap .code-lang').first()).toHaveText('css');

  const promptInput = lightBoard.locator('#light-ai-prompt');
  await promptInput.locator('[data-model-trigger]').click();
  await expect(promptInput.locator('[data-model-menu]')).toBeVisible();
  await promptInput.locator('[data-model-menu] [data-value="Silica Fast"]').click();
  await expect(promptInput).toHaveAttribute('model', 'Silica Fast');

  // Real-LLM controls: reasoning effort, web search, parameters popover, slash commands
  await promptInput.locator('[data-reasoning-btn]').click();
  await expect(promptInput).toHaveAttribute('reasoning-effort', 'high');
  await promptInput.locator('[data-search-btn]').click();
  await expect(promptInput).toHaveAttribute('web-search', '');
  await promptInput.locator('[data-settings-btn]').click();
  await expect(promptInput.locator('[data-settings-popover]')).toBeVisible();
  await promptInput.locator('[data-opt-format] button[aria-haspopup="listbox"]').click();
  await promptInput.locator('[data-opt-format] [data-value="json"]').click();
  await expect(promptInput).toHaveAttribute('output-format', 'json');
  await promptInput.locator('[data-settings-btn]').click();
  await promptInput.locator('textarea.prompt-input').fill('/aud');
  await expect(promptInput.locator('[data-slash-menu]')).toBeVisible();
  await promptInput.locator('[data-slash-menu] [data-command="audit"]').click();
  await expect(promptInput.locator('textarea.prompt-input')).toHaveValue(/Audit contrast ratios/);
  await promptInput.locator('textarea.prompt-input').fill('');

  // Paste multi-line snippet -> collapses into Pasted content box
  await promptInput.evaluate((el) => {
    const dt = new DataTransfer();
    dt.setData('text/plain', 'line 1\nline 2\nline 3\nline 4\nline 5\nline 6');
    // Firefox does not consistently populate clipboardData from the
    // ClipboardEvent constructor's initializer for synthetic events.
    const pasteEv = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(pasteEv, 'clipboardData', { value: dt });
    el.shadowRoot.querySelector('textarea.prompt-input').dispatchEvent(pasteEv);
  });
  const pasteCard = promptInput.locator('.paste-card');
  await expect(pasteCard).toBeVisible();
  await pasteCard.locator('.paste-toggle').click();
  await expect(pasteCard.locator('.paste-pre')).toContainText('line 6');

  await promptInput.locator('textarea.prompt-input').fill('Verify Chalk accent contrast');
  await promptInput.locator('[data-submit]').click();
  await expect(aiConv.locator('sil-message')).toHaveCount(4, { timeout: 5000 });
  const latestReply = aiConv.locator('sil-message').last();
  await expect(latestReply).not.toHaveAttribute('streaming', '', { timeout: 5000 });
  await expect(latestReply).toContainText('Chalk', { timeout: 5000 });

  await aiConv.locator('[data-reset-btn]').click();
  await expect(aiConv.locator('sil-message')).toHaveCount(2, { timeout: 5000 });

  // Study 13: Composable Navigation Menu
  await page.locator('[data-jump="nav"]').click();
  const navMenu = lightBoard.locator('#light-nav-menu');
  await expect(navMenu).toBeVisible();
  await navMenu.locator('[data-nav-value="Overview"]').click();
  await expect(navMenu.locator('.spotlight-card')).toBeVisible();
  await navMenu.locator('[data-nav-value="Components"]').click();
  await expect(navMenu.locator('.panel-grid')).toBeVisible();
  await navMenu.locator('.panel-link').first().click();
  await expect(navMenu.locator('.nav-viewport')).toBeHidden();

  // Accessibility & runtime error verification across both Light and Dark boards
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations).toEqual([]);
  expect(errors).toEqual([]);
});
