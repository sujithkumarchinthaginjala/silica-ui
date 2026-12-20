import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-message.js
 * @description Standalone Silica UI Chat Message (<sil-message>) Web Component (Study 12).
 * Boxless assistant response flow + crisp user bubble with XSS-safe inline markdown formatting
 * (paragraphs, bold, inline code, bullet lists, and code blocks) in Silica tokens.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';
import { defineAvatar } from '../primitives/ui-avatar.js';
import { defineBadge } from '../primitives/ui-badge.js';
import { defineButton } from '../primitives/ui-button.js';
import { defineIcon } from '../primitives/ui-icon.js';
import { defineLoader } from '../primitives/ui-loader.js';
import { sanitizeUrl } from '../utils/url-policy.js';

const MESSAGE_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .msg-row {
    display: flex;
    gap: 12px;
    align-items: stretch;
    width: 100%;
  }

  .msg-row[data-from="user"] {
    justify-content: flex-end;
  }

  .msg-rail {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
    width: 28px;
  }

  .msg-rail[hidden] {
    display: none;
  }

  .msg-avatar sil-avatar::part(avatar) {
    width: 28px;
    height: 28px;
    border-radius: 9px 2px 9px 2px;
    font-size: 10px;
    border: 1px solid var(--sil-line);
  }

  .msg-spine {
    width: 1px;
    flex: 1;
    min-height: 12px;
    margin: 6px 0 4px;
    background: var(--sil-line);
  }

  .msg-row[data-from="user"] .msg-spine,
  .msg-row[data-from="system"] .msg-spine {
    display: none;
  }

  :host([streaming]) .msg-spine {
    width: 2px;
    background: var(--sil-accent);
  }

  .msg-main {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .msg-row[data-from="user"] .msg-main {
    align-items: flex-end;
  }

  .msg-head {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    min-height: 22px;
    font-size: 11px;
    color: var(--sil-muted);
  }

  .msg-head[hidden],
  .msg-model[hidden],
  .msg-time[hidden],
  .msg-actions[hidden],
  .msg-fallback[hidden],
  .msg-markdown[hidden],
  .msg-attachments[hidden],
  .msg-sources[hidden],
  .sources-list[hidden],
  .msg-edit-btn[hidden] {
    display: none;
  }

  .msg-attachments {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    max-width: min(100%, 78%);
  }

  .msg-row[data-from="user"] .msg-attachments {
    justify-content: flex-end;
  }

  .msg-att-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 8px;
    border: 1px solid var(--sil-line);
    border-radius: 8px 2px 8px 2px;
    background: var(--sil-surface);
    font: 500 11px/1.2 var(--sil-font-family-mono);
    color: var(--sil-muted);
  }

  .msg-att-chip sil-icon {
    color: var(--sil-accent);
  }

  .msg-sources {
    display: grid;
    gap: 6px;
    margin-top: 2px;
  }

  .sources-trigger {
    width: fit-content;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 6px 2px 0;
    border: 0;
    background: transparent;
    color: var(--sil-muted);
    font: 500 11.5px/1.2 var(--sil-font-family-sans);
    cursor: pointer;
    border-radius: 6px 2px 6px 2px;
    transition: color 140ms ease;
  }

  .sources-trigger:hover {
    color: var(--sil-text);
  }

  .sources-trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .sources-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-inline-start: 10px;
    border-inline-start: 2px solid var(--sil-line);
  }

  .source-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 9px;
    border: 1px solid var(--sil-line);
    border-radius: 8px 2px 8px 2px;
    background: var(--sil-surface);
    color: var(--sil-text);
    text-decoration: none;
    font: 500 11px/1.2 var(--sil-font-family-sans);
  }

  .source-link:hover {
    border-color: var(--sil-accent);
    color: var(--sil-accent);
  }

  .source-link:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .msg-user-tools {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .msg-edit-btn {
    opacity: 0.55;
    transition: opacity 140ms ease;
  }

  .msg-user-tools:hover .msg-edit-btn,
  .msg-user-tools:focus-within .msg-edit-btn,
  .msg-edit-btn:focus-visible {
    opacity: 1;
  }

  .msg-author {
    font-weight: 600;
    color: var(--sil-text);
  }

  .msg-time {
    font: 500 10px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
  }

  .msg-stack {
    display: grid;
    gap: 8px;
    width: 100%;
  }

  .msg-row[data-from="user"] .msg-stack {
    justify-items: end;
  }

  .msg-bubble {
    font-size: 13px;
    line-height: 1.66;
    color: var(--sil-text);
    word-break: break-word;
  }

  .msg-row[data-from="user"] .msg-bubble {
    max-width: min(100%, 78%);
    padding: 10px 14px;
    border: 1px solid var(--sil-line);
    border-radius: 14px 4px 14px 14px;
    background: var(--sil-surface);
  }

  .msg-row[data-from="system"] .msg-bubble {
    padding: 8px 12px;
    border: 1px dashed var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-surface);
    color: var(--sil-muted);
    font-size: 12px;
  }

  .msg-fallback {
    white-space: pre-wrap;
  }

  .msg-markdown {
    display: grid;
    gap: 10px;
  }

  .msg-markdown p,
  .msg-markdown ul {
    margin: 0;
  }

  .msg-markdown ul {
    padding-inline-start: 18px;
    display: grid;
    gap: 4px;
  }

  .msg-markdown strong {
    font-weight: 650;
    color: var(--sil-text);
  }

  .msg-markdown code.inline-code {
    font: 500 11.5px/1.3 var(--sil-font-family-mono);
    padding: 1px 5px;
    border: 1px solid var(--sil-line);
    border-radius: 5px 2px 5px 2px;
    background: var(--sil-surface);
    color: var(--sil-text);
  }

  .msg-markdown .code-wrap {
    border: 1px solid var(--sil-line);
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-surface);
    overflow: hidden;
  }

  .msg-markdown .code-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 8px 4px 12px;
    background: var(--sil-canvas);
    border-bottom: 1px solid var(--sil-line);
  }

  .msg-markdown .code-lang {
    font: 550 10px/1 var(--sil-font-family-mono);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--sil-muted);
  }

  .msg-markdown .code-copy::part(button) {
    min-height: 24px;
    width: 24px;
    padding: 0;
  }

  .msg-markdown pre.code-block {
    margin: 0;
    padding: 10px 12px;
    overflow: auto;
    background: transparent;
    font: 11.5px/1.55 var(--sil-font-family-mono);
    color: var(--sil-text);
    white-space: pre;
  }

  .msg-stream {
    display: none;
    align-items: center;
    gap: 7px;
    margin-top: 6px;
    font: 550 10px/1.2 var(--sil-font-family-mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--sil-accent);
  }

  :host([streaming]) .msg-stream {
    display: inline-flex;
  }

  .msg-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-wrap: wrap;
    margin-top: 2px;
  }

  .msg-actions sil-button[data-active="true"]::part(button) {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }
`;

const messageSheet = createSheet(MESSAGE_CSS);

function appendInlineFormatted(parent, text) {
  const tokens = String(text || '').split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  for (const tok of tokens) {
    if (!tok) continue;
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
      const code = document.createElement('code');
      code.className = 'inline-code';
      code.textContent = tok.slice(1, -1);
      parent.appendChild(code);
    } else if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
      const strong = document.createElement('strong');
      strong.textContent = tok.slice(2, -2);
      parent.appendChild(strong);
    } else {
      parent.appendChild(document.createTextNode(tok));
    }
  }
}

function createCodeCard(lang, codeText) {
  const wrap = document.createElement('div');
  wrap.className = 'code-wrap';

  const head = document.createElement('div');
  head.className = 'code-head';
  const langSpan = document.createElement('span');
  langSpan.className = 'code-lang';
  langSpan.textContent = lang || 'code';

  const copyBtn = document.createElement('sil-button');
  copyBtn.className = 'code-copy';
  copyBtn.setAttribute('variant', 'ghost');
  copyBtn.setAttribute('size', 'sm');
  copyBtn.setAttribute('icon', '');
  copyBtn.setAttribute('aria-label', 'Copy code snippet');
  const copyIcon = document.createElement('sil-icon');
  copyIcon.setAttribute('slot', 'icon');
  copyIcon.setAttribute('name', 'copy');
  copyBtn.appendChild(copyIcon);
  let timer = null;
  copyBtn.addEventListener('click', () => {
    navigator.clipboard?.writeText?.(codeText).catch(() => {});
    copyIcon.setAttribute('name', 'check');
    clearTimeout(timer);
    timer = setTimeout(() => copyIcon.setAttribute('name', 'copy'), 1400);
  });

  head.append(langSpan, copyBtn);

  const pre = document.createElement('pre');
  pre.className = 'code-block';
  const code = document.createElement('code');
  code.textContent = codeText;
  pre.appendChild(code);

  wrap.append(head, pre);
  return wrap;
}

function renderSafeMarkdown(container, rawText) {
  container.innerHTML = '';
  const source = String(rawText || '').replace(/\r\n?/g, '\n').trim();
  if (!source) return;

  const segments = [];
  let cursor = 0;
  while (cursor < source.length) {
    const start = source.indexOf('```', cursor);
    if (start === -1) {
      segments.push({ type: 'text', value: source.slice(cursor) });
      break;
    }
    if (start > cursor) {
      segments.push({ type: 'text', value: source.slice(cursor, start) });
    }
    const end = source.indexOf('```', start + 3);
    if (end === -1) {
      segments.push({ type: 'code', value: source.slice(start + 3) });
      break;
    }
    segments.push({ type: 'code', value: source.slice(start + 3, end) });
    cursor = end + 3;
  }

  for (const segment of segments) {
    if (!segment.value.trim()) continue;
    if (segment.type === 'code') {
      const nl = segment.value.indexOf('\n');
      const firstLine = nl >= 0 ? segment.value.slice(0, nl).trim() : '';
      const hasLang = /^[a-z0-9_-]{1,16}$/i.test(firstLine);
      const lang = hasLang ? firstLine : 'code';
      const body = nl >= 0 && hasLang ? segment.value.slice(nl + 1) : segment.value.replace(/^\n/, '');
      container.appendChild(createCodeCard(lang, body.replace(/\n$/, '')));
      continue;
    }

    const lines = segment.value.split('\n');
    let listEl = null;
    let paraLines = [];

    const flushPara = () => {
      if (!paraLines.length) return;
      const p = document.createElement('p');
      appendInlineFormatted(p, paraLines.join(' '));
      container.appendChild(p);
      paraLines = [];
    };

    const flushList = () => {
      if (!listEl) return;
      container.appendChild(listEl);
      listEl = null;
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        flushPara();
        flushList();
        continue;
      }
      if (/^[-*]\s+/.test(trimmed)) {
        flushPara();
        if (!listEl) listEl = document.createElement('ul');
        const li = document.createElement('li');
        appendInlineFormatted(li, trimmed.replace(/^[-*]\s+/, ''));
        listEl.appendChild(li);
      } else {
        flushList();
        paraLines.push(trimmed);
      }
    }
    flushPara();
    flushList();
  }
}

/**
 * Chat turn container composing Silica primitives with safe inline markdown support.
 */
export class SilMessage extends HTMLElementBase {
  static get observedAttributes() {
    return ['from', 'author', 'timestamp', 'model', 'content', 'markdown', 'streaming', 'show-actions', 'show-avatar', 'editable', 'liked'];
  }

  constructor() {
    super();
    this._copyTimer = null;
    this._markdownValue = '';
    this._attachmentsData = [];
    this._sourcesData = [];
    this._sourcesOpen = false;
    if (!isBrowser) return;

    defineAvatar();
    defineBadge();
    defineButton();
    defineIcon();
    defineLoader();

    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.innerHTML = `
      <article class="msg-row" part="row" data-from="assistant">
        <div class="msg-rail" part="avatar">
          <div class="msg-avatar">
            <slot name="avatar"><sil-avatar tone="accent" name="Silica" initials="AI" data-avatar></sil-avatar></slot>
          </div>
          <div class="msg-spine" aria-hidden="true"></div>
        </div>
        <div class="msg-main" part="main">
          <header class="msg-head" part="header">
            <span class="msg-author">Silica</span>
            <sil-badge class="msg-model" size="sm" variant="neutral" hidden></sil-badge>
            <span class="msg-time" hidden></span>
          </header>
          <div class="msg-stack">
            <slot name="reasoning"></slot>
            <slot name="tools"></slot>
            <div class="msg-attachments" part="attachments" hidden></div>
            <div class="msg-user-tools">
              <sil-button variant="ghost" size="sm" icon class="msg-edit-btn" data-user-edit aria-label="Edit prompt" hidden>
                <sil-icon slot="icon" name="edit"></sil-icon>
              </sil-button>
              <div class="msg-bubble" part="content">
                <div class="msg-fallback" hidden></div>
                <div class="msg-markdown" hidden></div>
                <slot></slot>
                <span class="msg-stream" aria-live="polite">
                  <sil-loader size="sm"></sil-loader>
                  <span>Synthesizing</span>
                </span>
              </div>
            </div>
            <div class="msg-sources" part="sources" hidden>
              <button type="button" class="sources-trigger" data-sources-trigger aria-expanded="false">
                <sil-icon name="globe" size="12"></sil-icon>
                <span data-sources-label></span>
                <sil-icon name="chevron-down" size="12" data-sources-chev></sil-icon>
              </button>
              <div class="sources-list" data-sources-list hidden></div>
            </div>
          </div>
          <div class="msg-actions" part="actions">
            <sil-button variant="ghost" size="sm" icon data-action="copy" aria-label="Copy message">
              <sil-icon slot="icon" name="copy" data-copy-icon></sil-icon>
            </sil-button>
            <sil-button variant="ghost" size="sm" icon data-action="regenerate" aria-label="Regenerate response">
              <sil-icon slot="icon" name="refresh"></sil-icon>
            </sil-button>
            <sil-button variant="ghost" size="sm" icon data-action="like" aria-label="Mark helpful" aria-pressed="false">
              <sil-icon slot="icon" name="thumbs-up"></sil-icon>
            </sil-button>
            <sil-button variant="ghost" size="sm" icon data-action="dislike" aria-label="Mark not helpful" aria-pressed="false">
              <sil-icon slot="icon" name="thumbs-down"></sil-icon>
            </sil-button>
            <slot name="actions"></slot>
          </div>
          <slot name="footer"></slot>
        </div>
      </article>
    `;
    applyStyles(this._shadow, messageSheet, MESSAGE_CSS);

    this._row = this._shadow.querySelector('.msg-row');
    this._railWrap = this._shadow.querySelector('.msg-rail');
    this._avatarEl = this._shadow.querySelector('[data-avatar]');
    this._headEl = this._shadow.querySelector('.msg-head');
    this._authorEl = this._shadow.querySelector('.msg-author');
    this._modelEl = this._shadow.querySelector('.msg-model');
    this._timeEl = this._shadow.querySelector('.msg-time');
    this._fallbackEl = this._shadow.querySelector('.msg-fallback');
    this._markdownEl = this._shadow.querySelector('.msg-markdown');
    this._attEl = this._shadow.querySelector('.msg-attachments');
    this._editBtn = this._shadow.querySelector('[data-user-edit]');
    this._sourcesWrap = this._shadow.querySelector('.msg-sources');
    this._sourcesTrigger = this._shadow.querySelector('[data-sources-trigger]');
    this._sourcesLabel = this._shadow.querySelector('[data-sources-label]');
    this._sourcesChev = this._shadow.querySelector('[data-sources-chev]');
    this._sourcesList = this._shadow.querySelector('[data-sources-list]');
    this._actionsEl = this._shadow.querySelector('.msg-actions');
    this._copyIcon = this._shadow.querySelector('[data-copy-icon]');
    this._likeBtn = this._shadow.querySelector('[data-action="like"]');
    this._dislikeBtn = this._shadow.querySelector('[data-action="dislike"]');

    this._editBtn.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('sil-message-action', {
        bubbles: true,
        composed: true,
        detail: {
          action: 'edit',
          from: this.from,
          content: this.getTextContent(),
          attachments: [...this._attachmentsData]
        }
      }));
    });

    this._sourcesTrigger.addEventListener('click', () => {
      this._sourcesOpen = !this._sourcesOpen;
      this._syncSources();
    });

    this._actionsEl.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'copy') {
        const txt = this.getTextContent();
        navigator.clipboard?.writeText?.(txt).catch(() => {});
        this._copyIcon.setAttribute('name', 'check');
        clearTimeout(this._copyTimer);
        this._copyTimer = setTimeout(() => { this._copyIcon.setAttribute('name', 'copy'); }, 1400);
      } else if (action === 'like' || action === 'dislike') {
        const target = action === 'like' ? 'up' : 'down';
        this.liked = this.liked === target ? '' : target;
      }
      this.dispatchEvent(new CustomEvent('sil-message-action', {
        bubbles: true,
        composed: true,
        detail: { action, from: this.from, content: this.getTextContent(), liked: this.liked }
      }));
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of ['from', 'author', 'timestamp', 'model', 'content', 'markdown', 'attachments', 'sources', 'streaming', 'showActions', 'showAvatar', 'editable', 'liked']) {
      upgradeProperty(this, prop);
    }
    this._sync();
  }

  disconnectedCallback() {
    clearTimeout(this._copyTimer);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._row) return;
    if (name === 'markdown') this._markdownValue = newVal || '';
    this._sync();
  }

  get from() {
    const f = (this.getAttribute('from') || 'assistant').toLowerCase();
    return f === 'user' || f === 'system' ? f : 'assistant';
  }
  set from(val) { this.setAttribute('from', String(val || 'assistant')); }

  get markdown() {
    return this._markdownValue || this.getAttribute('markdown') || '';
  }
  set markdown(val) {
    this._markdownValue = String(val ?? '');
    this._sync();
  }

  get streaming() { return this.hasAttribute('streaming'); }
  set streaming(val) { this.toggleAttribute('streaming', Boolean(val)); }

  get showActions() { return this.getAttribute('show-actions') !== 'false'; }
  set showActions(val) { this.setAttribute('show-actions', val ? 'true' : 'false'); }

  get showAvatar() {
    return this.getAttribute('show-avatar') === 'true';
  }
  set showAvatar(val) { this.setAttribute('show-avatar', val ? 'true' : 'false'); }

  get editable() { return this.hasAttribute('editable'); }
  set editable(val) { this.toggleAttribute('editable', Boolean(val)); }

  get attachments() { return this._attachmentsData; }
  set attachments(val) {
    this._attachmentsData = Array.isArray(val) ? val : [];
    this._renderAttachments();
  }

  get sources() { return this._sourcesData; }
  set sources(val) {
    this._sourcesData = Array.isArray(val) ? val : [];
    this._syncSources();
  }

  get liked() { return this.getAttribute('liked') || ''; }
  set liked(val) {
    if (val === 'up' || val === 'down') this.setAttribute('liked', val);
    else this.removeAttribute('liked');
  }

  /** Returns plain text of the message body for copy or export handlers. */
  getTextContent() {
    const mdText = this.markdown;
    if (mdText) return mdText;
    const attrText = this.getAttribute('content');
    if (attrText) return attrText;
    return Array.from(this.childNodes)
      .filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !n.getAttribute('slot')))
      .map((n) => n.textContent || '')
      .join('')
      .trim();
  }

  _sync() {
    if (!this._row) return;
    const sender = this.from;
    this._row.dataset.from = sender;

    const author = this.getAttribute('author') || (sender === 'user' ? 'You' : sender === 'system' ? 'System' : 'Silica');
    this._authorEl.textContent = author;

    this._railWrap.hidden = !this.showAvatar;
    this._avatarEl.setAttribute('name', author);
    this._avatarEl.setAttribute('tone', sender === 'assistant' ? 'accent' : 'muted');
    if (sender === 'assistant' && !this.getAttribute('author')) {
      this._avatarEl.setAttribute('initials', 'AI');
    } else {
      this._avatarEl.removeAttribute('initials');
    }

    const model = this.getAttribute('model') || '';
    this._modelEl.textContent = model;
    this._modelEl.hidden = !model || sender !== 'assistant';

    const time = this.getAttribute('timestamp') || '';
    this._timeEl.textContent = time;
    this._timeEl.hidden = !time;

    const showExplicitHead = this.hasAttribute('author') || Boolean(model && sender === 'assistant') || Boolean(time);
    this._headEl.hidden = !showExplicitHead;

    const md = this.markdown;
    const content = this.getAttribute('content') || '';
    if (md) {
      this._fallbackEl.hidden = true;
      renderSafeMarkdown(this._markdownEl, md);
      this._markdownEl.hidden = false;
    } else {
      this._markdownEl.innerHTML = '';
      this._markdownEl.hidden = true;
      this._fallbackEl.textContent = content;
      this._fallbackEl.hidden = !content;
    }

    const showActions = sender === 'assistant' && !this.streaming && this.showActions;
    this._actionsEl.hidden = !showActions;

    const likeActive = this.liked === 'up';
    const dislikeActive = this.liked === 'down';
    this._likeBtn.setAttribute('aria-pressed', String(likeActive));
    this._likeBtn.dataset.active = String(likeActive);
    this._dislikeBtn.setAttribute('aria-pressed', String(dislikeActive));
    this._dislikeBtn.dataset.active = String(dislikeActive);

    this._editBtn.hidden = !(sender === 'user' && this.editable && !this.streaming);
    this._renderAttachments();
    this._syncSources();
  }

  _renderAttachments() {
    if (!this._attEl) return;
    this._attEl.innerHTML = '';
    this._attEl.hidden = !this._attachmentsData.length;
    this._attachmentsData.forEach((item) => {
      const chip = document.createElement('span');
      chip.className = 'msg-att-chip';
      const icon = document.createElement('sil-icon');
      const isPaste = item?.kind === 'paste' || (typeof item?.content === 'string' && !item?.file);
      icon.setAttribute('name', isPaste ? 'file-text' : 'paperclip');
      icon.setAttribute('size', '12');
      const txt = document.createElement('span');
      txt.textContent = isPaste
        ? `Pasted · ${item.lines || String(item.content || '').split(/\r?\n/).length} lines`
        : (typeof item === 'string' ? item : (item?.name || 'Attachment'));
      chip.append(icon, txt);
      this._attEl.appendChild(chip);
    });
  }

  _syncSources() {
    if (!this._sourcesWrap) return;
    const list = this._sourcesData;
    this._sourcesWrap.hidden = !list.length || this.streaming;
    if (!list.length) return;
    this._sourcesLabel.textContent = `${list.length} ${list.length === 1 ? 'source' : 'sources'}`;
    this._sourcesTrigger.setAttribute('aria-expanded', String(this._sourcesOpen));
    this._sourcesChev.setAttribute('name', this._sourcesOpen ? 'chevron-up' : 'chevron-down');
    this._sourcesList.hidden = !this._sourcesOpen;
    this._sourcesList.innerHTML = '';
    list.forEach((src) => {
      const label = src?.title || src?.label || src?.url || 'Source';
      const safeUrl = sanitizeUrl(src?.url, {
        allowedSchemes: ['https:', 'http:'],
        allowRelative: true,
      });
      const link = document.createElement(safeUrl ? 'a' : 'span');
      link.className = 'source-link';
      if (safeUrl) {
        link.href = safeUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      const gIcon = document.createElement('sil-icon');
      gIcon.setAttribute('name', 'globe');
      gIcon.setAttribute('size', '11');
      const sText = document.createElement('span');
      sText.textContent = label;
      link.append(gIcon, sText);
      this._sourcesList.appendChild(link);
    });
  }
}

export function defineMessage(tagName = 'sil-message') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilMessage);
  }
}

defineAttributeProperties(SilMessage, {
  "author": { "attribute": "author", "type": "string" },
  "timestamp": { "attribute": "timestamp", "type": "string" },
  "model": { "attribute": "model", "type": "string" },
  "content": { "attribute": "content", "type": "string" },
  "markdown": { "attribute": "markdown", "type": "string" }
});
