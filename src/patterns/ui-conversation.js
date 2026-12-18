import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-conversation.js
 * @description Standalone Silica UI AI Conversation / Message Scroller (<sil-conversation>) Web Component (Study 12).
 * Supports both declarative slotted <sil-message> children and shadcn/AI-SDK-style `messages` parts arrays,
 * with open thread header, reset action (`sil-conversation-reset`), user-turn scroll anchor, and <sil-empty>.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS
} from '../utils/spatial-glass.js';
import { defineButton } from '../primitives/ui-button.js';
import { defineEmpty } from '../primitives/ui-empty.js';
import { defineIcon } from '../primitives/ui-icon.js';
import { defineMessage } from './ui-message.js';
import { defineReasoning } from './ui-reasoning.js';
import { defineToolCall } from './ui-tool-call.js';

const CONVERSATION_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: block;
    position: relative;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .conv-shell {
    position: relative;
    border: 1px solid var(--sil-line);
    border-radius: 16px 5px 16px 5px;
    background: var(--sil-canvas);
    display: flex;
    flex-direction: column;
    overflow: visible;
  }

  .conv-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 18px 10px;
  }

  .conv-head[hidden] {
    display: none;
  }

  .conv-head-copy {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .conv-title {
    font: 600 13px/1.3 var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .conv-subtitle {
    font: 400 12px/1.4 var(--sil-font-family-sans);
    color: var(--sil-muted);
  }

  .conv-subtitle[hidden] {
    display: none;
  }

  .conv-head-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .conv-viewport-wrap {
    position: relative;
    overflow: hidden;
  }

  .conv-scroll {
    overflow-y: auto;
    padding: 14px 18px 18px;
    max-height: var(--sil-conversation-max-height, 560px);
    min-height: var(--sil-conversation-min-height, 220px);
    display: flex;
    flex-direction: column;
    gap: 18px;
    scroll-behavior: smooth;
  }

  .conv-empty {
    margin: auto 0;
    display: grid;
    gap: 12px;
  }

  .conv-empty[hidden],
  .suggestions[hidden],
  .conv-composer[hidden],
  .scroll-btn[hidden],
  sil-button[hidden] {
    display: none;
  }

  .suggestions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }

  .scroll-btn {
    position: absolute;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    z-index: 4;
  }

  .scroll-btn::part(button) {
    border-radius: 999px;
    background: var(--sil-raised);
    border-color: var(--sil-overlay-edge);
    box-shadow: var(--sil-overlay-shadow);
  }

  .conv-composer {
    padding: 0 14px 14px;
  }

  @media (prefers-reduced-motion: reduce) {
    .conv-scroll {
      scroll-behavior: auto;
    }
  }
`;

const conversationSheet = createSheet(CONVERSATION_CSS);

function parseSuggestions(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return trimmed.split('|').map((s) => s.trim()).filter(Boolean);
}

/**
 * Conversation viewport & layout controller supporting slotted turns and AI-SDK-style `messages` data.
 */
export class SilConversation extends HTMLElementBase {
  static get observedAttributes() {
    return ['session-title', 'session-subtitle', 'show-header', 'show-reset', 'reset-label', 'busy', 'empty-title', 'empty-description', 'suggestions', 'auto-scroll', 'scroll-button-label'];
  }

  constructor() {
    super();
    this._suggestionsData = [];
    this._messagesData = null;
    this._sticky = true;
    this._observer = null;
    this._prevUserCount = 0;
    if (!isBrowser) return;

    defineButton();
    defineEmpty();
    defineIcon();
    defineMessage();
    defineReasoning();
    defineToolCall();

    this._shadow = this.attachShadow({ mode: 'open' });
    applyStyles(this._shadow, conversationSheet, CONVERSATION_CSS);
    this._shadow.innerHTML = `
      <div class="conv-shell" part="shell">
        <header class="conv-head" part="header" hidden>
          <div class="conv-head-copy">
            <div class="conv-title" data-session-title></div>
            <div class="conv-subtitle" data-session-subtitle hidden></div>
          </div>
          <div class="conv-head-actions">
            <slot name="header"></slot>
            <sil-button variant="ghost" size="sm" icon data-reset-btn aria-label="Reset conversation" hidden>
              <sil-icon slot="icon" name="refresh"></sil-icon>
            </sil-button>
          </div>
        </header>
        <div class="conv-viewport-wrap">
          <div class="conv-scroll" part="viewport" role="log" aria-live="polite" aria-relevant="additions" aria-busy="false">
            <div class="conv-empty" part="empty">
              <sil-empty data-empty>
                <sil-icon slot="icon" name="spark"></sil-icon>
                <div class="suggestions" part="suggestions"></div>
              </sil-empty>
            </div>
            <slot></slot>
          </div>
          <sil-button size="sm" variant="secondary" icon class="scroll-btn" part="scroll-button" aria-label="Jump to latest" hidden>
            <sil-icon slot="icon" name="arrow-down"></sil-icon>
          </sil-button>
        </div>
        <div class="conv-composer" part="composer" hidden>
          <slot name="composer"></slot>
        </div>
      </div>
    `;

    this._headEl = this._shadow.querySelector('.conv-head');
    this._titleEl = this._shadow.querySelector('[data-session-title]');
    this._subtitleEl = this._shadow.querySelector('[data-session-subtitle]');
    this._resetBtn = this._shadow.querySelector('[data-reset-btn]');
    this._scrollEl = this._shadow.querySelector('.conv-scroll');
    this._emptyWrap = this._shadow.querySelector('.conv-empty');
    this._emptyEl = this._shadow.querySelector('[data-empty]');
    this._suggestionsEl = this._shadow.querySelector('.suggestions');
    this._scrollBtn = this._shadow.querySelector('.scroll-btn');
    this._defaultSlot = this._shadow.querySelector('.conv-scroll slot');
    this._composerWrap = this._shadow.querySelector('.conv-composer');
    this._composerSlot = this._shadow.querySelector('.conv-composer slot');

    this._defaultSlot.addEventListener('slotchange', () => this._handleMessagesChanged());
    this._composerSlot.addEventListener('slotchange', () => {
      this._composerWrap.hidden = this._composerSlot.assignedElements({ flatten: true }).length === 0;
    });
    this._scrollEl.addEventListener('scroll', () => {
      const distFromBottom = this._scrollEl.scrollHeight - this._scrollEl.scrollTop - this._scrollEl.clientHeight;
      this._sticky = distFromBottom <= 56;
      this._updateScrollButton();
    });
    this._scrollBtn.addEventListener('click', () => {
      this._sticky = true;
      this.scrollToBottom('smooth');
      this._updateScrollButton();
    });
    this._resetBtn.addEventListener('click', () => {
      if (this.busy) return;
      this.dispatchEvent(new CustomEvent('sil-conversation-reset', { bubbles: true, composed: true, detail: {} }));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of ['sessionTitle', 'sessionSubtitle', 'showHeader', 'showReset', 'resetLabel', 'busy', 'messages', 'emptyTitle', 'emptyDescription', 'suggestions', 'autoScroll', 'scrollButtonLabel']) {
      upgradeProperty(this, prop);
    }
    this._prevUserCount = this._countUserMessages();
    this._observer = new MutationObserver(() => this._handleMessagesChanged());
    this._observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['streaming', 'from'] });
    this._sync();
    if (Array.isArray(this._messagesData)) this._renderMessages();
    this._handleMessagesChanged(true);
  }

  disconnectedCallback() {
    this._observer?.disconnect();
    this._observer = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._scrollEl) return;
    if (name === 'suggestions') {
      this._suggestionsData = parseSuggestions(newVal);
    }
    this._sync();
  }

  get autoScroll() { return this.getAttribute('auto-scroll') !== 'false'; }
  set autoScroll(val) { this.setAttribute('auto-scroll', val ? 'true' : 'false'); }

  get showHeader() {
    if (this.hasAttribute('show-header')) return this.getAttribute('show-header') === 'true';
    return Boolean(this.getAttribute('session-title') || this.getAttribute('session-subtitle') || this.showReset);
  }
  set showHeader(val) { this.setAttribute('show-header', val ? 'true' : 'false'); }

  get showReset() { return this.hasAttribute('show-reset') && this.getAttribute('show-reset') !== 'false'; }
  set showReset(val) { this.toggleAttribute('show-reset', Boolean(val)); }

  get busy() { return this.hasAttribute('busy'); }
  set busy(val) { this.toggleAttribute('busy', Boolean(val)); }

  get suggestions() { return this._suggestionsData; }
  set suggestions(val) {
    this._suggestionsData = parseSuggestions(val);
    this._sync();
  }

  get messages() { return this._messagesData; }
  set messages(val) {
    this._messagesData = Array.isArray(val) ? val : null;
    if (isBrowser && this._scrollEl) this._renderMessages();
  }

  /** Scrolls the thread viewport to the newest message. */
  scrollToBottom(behavior = 'auto') {
    if (!this._scrollEl) return;
    this._scrollEl.scrollTo({ top: this._scrollEl.scrollHeight, behavior });
  }

  _getSlottedElements() {
    if (!this._defaultSlot) return [];
    return this._defaultSlot.assignedElements({ flatten: true });
  }

  _hasMessages() {
    return this._getSlottedElements().length > 0;
  }

  _countUserMessages() {
    return this._getSlottedElements()
      .filter((el) => (el.getAttribute('from') || '').toLowerCase() === 'user').length;
  }

  _renderMessages() {
    if (!Array.isArray(this._messagesData)) return;
    const desiredIds = new Set();
    const existingByKey = new Map(
      Array.from(this.querySelectorAll(':scope > sil-message[data-managed]')).map((el) => [el.dataset.managed, el])
    );

    this._messagesData.forEach((msg, index) => {
      const key = String(msg.id ?? `turn-${index}`);
      desiredIds.add(key);
      let el = existingByKey.get(key);
      if (!el) {
        el = document.createElement('sil-message');
        el.dataset.managed = key;
        this.appendChild(el);
      }

      const sender = msg.from || msg.role || 'assistant';
      el.from = sender;
      el.streaming = Boolean(msg.streaming);
      el.editable = msg.editable ?? (sender === 'user');
      if (msg.author) el.author = msg.author;
      else el.removeAttribute('author');
      if (msg.model) el.model = msg.model;
      else el.removeAttribute('model');
      if (msg.timestamp) el.timestamp = msg.timestamp;
      else el.removeAttribute('timestamp');

      const parts = Array.isArray(msg.parts) ? msg.parts : [{ type: 'text', text: msg.content ?? msg.text ?? '' }];
      const reasoningParts = parts.filter((p) => p?.type === 'reasoning');
      const toolParts = parts.filter((p) => p?.type === 'tool' || (typeof p?.type === 'string' && p.type.startsWith('tool-')));
      const sourcesParts = parts.filter((p) => p?.type === 'sources').flatMap((p) => (Array.isArray(p.items) ? p.items : []));
      const attachmentParts = [
        ...(Array.isArray(msg.attachments) ? msg.attachments : []),
        ...parts.filter((p) => p?.type === 'file' || p?.type === 'paste'),
      ];
      const textBody = parts.filter((p) => p?.type === 'text').map((p) => p.text || '').join('\n\n');
      el.attachments = attachmentParts;
      el.sources = Array.isArray(msg.sources) ? msg.sources : sourcesParts;

      // Sync reasoning children cleanly in place to preserve user collapse/expand state
      const existingReasoning = Array.from(el.querySelectorAll(':scope > sil-reasoning[data-managed]'));
      reasoningParts.forEach((part, rIdx) => {
        let rEl = existingReasoning[rIdx];
        if (!rEl) {
          rEl = document.createElement('sil-reasoning');
          rEl.setAttribute('slot', 'reasoning');
          rEl.dataset.managed = String(rIdx);
          el.appendChild(rEl);
        }
        rEl.streaming = Boolean(part.streaming || part.state === 'streaming');
        if (part.duration !== undefined) rEl.setAttribute('duration', String(part.duration));
        if (part.label) rEl.setAttribute('label', part.label);
        if (Array.isArray(part.steps)) rEl.steps = part.steps;
        if (part.text !== undefined) rEl.setAttribute('text', part.text);
      });
      existingReasoning.slice(reasoningParts.length).forEach((extra) => extra.remove());

      // Sync tool trace children cleanly in place
      const existingTools = Array.from(el.querySelectorAll(':scope > sil-tool-call[data-managed]'));
      toolParts.forEach((part, tIdx) => {
        let tEl = existingTools[tIdx];
        if (!tEl) {
          tEl = document.createElement('sil-tool-call');
          tEl.setAttribute('slot', 'tools');
          tEl.dataset.managed = String(tIdx);
          el.appendChild(tEl);
        }
        tEl.setAttribute('name', part.name || part.toolName || 'tool');
        tEl.setAttribute('title', part.title || part.label || part.command || part.name || 'Tool call');
        tEl.status = part.status || (part.state === 'output-error' ? 'error' : part.state === 'output-available' ? 'completed' : 'running');
        if (part.duration) tEl.setAttribute('duration', part.duration);
        else tEl.removeAttribute('duration');
        if (part.input !== undefined) tEl.input = part.input;
        if (part.output !== undefined) tEl.output = part.output;
        if (part.error) tEl.setAttribute('error', part.error);
        else tEl.removeAttribute('error');
        if (part.reason) tEl.setAttribute('reason', part.reason);
      });
      existingTools.slice(toolParts.length).forEach((extra) => extra.remove());

      if (sender === 'user') {
        el.markdown = '';
        el.content = textBody;
      } else {
        el.content = '';
        el.markdown = textBody;
      }
    });

    for (const [key, node] of existingByKey.entries()) {
      if (!desiredIds.has(key)) node.remove();
    }
  }

  _handleMessagesChanged(initial = false) {
    const items = this._getSlottedElements();
    const hasMessages = items.length > 0;
    this._emptyWrap.hidden = hasMessages;
    this._composerWrap.hidden = this._composerSlot.assignedElements({ flatten: true }).length === 0;

    const isLive = this.busy || items.some((el) => el.hasAttribute('streaming'));
    this._scrollEl.setAttribute('aria-busy', String(isLive));
    if (this._resetBtn) this._resetBtn.disabled = isLive;

    const userCount = this._countUserMessages();
    const addedNewUserTurn = !initial && userCount > this._prevUserCount;
    this._prevUserCount = userCount;

    if (hasMessages && this.autoScroll && (addedNewUserTurn || (!initial && this._sticky))) {
      this._sticky = true;
      this.scrollToBottom(addedNewUserTurn ? 'smooth' : 'auto');
    }
    this._updateScrollButton();
  }

  _updateScrollButton() {
    if (!this._scrollEl || !this._scrollBtn) return;
    const hasMessages = this._hasMessages();
    const canScroll = this._scrollEl.scrollHeight > this._scrollEl.clientHeight + 24;
    const distFromBottom = this._scrollEl.scrollHeight - this._scrollEl.scrollTop - this._scrollEl.clientHeight;
    this._scrollBtn.hidden = !hasMessages || !canScroll || distFromBottom <= 56;
  }

  _sync() {
    if (!this._scrollEl) return;
    const showHead = this.showHeader;
    this._headEl.hidden = !showHead;
    const title = this.getAttribute('session-title') || 'New Thread';
    const subtitle = this.getAttribute('session-subtitle') || '';
    this._titleEl.textContent = title;
    this._subtitleEl.textContent = subtitle;
    this._subtitleEl.hidden = !subtitle;

    this._resetBtn.hidden = !this.showReset;
    this._resetBtn.setAttribute('aria-label', this.getAttribute('reset-label') || 'Reset conversation');
    this._resetBtn.disabled = this.busy || this._getSlottedElements().some((el) => el.hasAttribute('streaming'));

    this._emptyEl.setAttribute('heading', this.getAttribute('empty-title') || 'Start a conversation');
    this._emptyEl.setAttribute('description', this.getAttribute('empty-description') || 'Ask a question, inspect reasoning, or choose a prompt below.');
    this._scrollBtn.setAttribute('aria-label', this.getAttribute('scroll-button-label') || 'Jump to latest');

    this._suggestionsEl.innerHTML = '';
    this._suggestionsEl.hidden = !this._suggestionsData.length;
    this._suggestionsData.forEach((entry) => {
      const label = typeof entry === 'string' ? entry : (entry?.label ?? entry?.prompt ?? '');
      const prompt = typeof entry === 'string' ? entry : (entry?.prompt ?? entry?.label ?? '');
      const btn = document.createElement('sil-button');
      btn.setAttribute('size', 'sm');
      btn.setAttribute('variant', 'secondary');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('sil-suggestion-select', {
          bubbles: true,
          composed: true,
          detail: { label, prompt }
        }));
      });
      this._suggestionsEl.appendChild(btn);
    });
  }
}

export function defineConversation(tagName = 'sil-conversation') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilConversation);
  }
}

defineAttributeProperties(SilConversation, {
  "sessionTitle": { "attribute": "session-title", "type": "string" },
  "sessionSubtitle": { "attribute": "session-subtitle", "type": "string" },
  "resetLabel": { "attribute": "reset-label", "type": "string" },
  "emptyTitle": { "attribute": "empty-title", "type": "string" },
  "emptyDescription": { "attribute": "empty-description", "type": "string" },
  "scrollButtonLabel": { "attribute": "scroll-button-label", "type": "string" }
});
