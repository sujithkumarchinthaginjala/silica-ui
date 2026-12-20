import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-chat.js
 * @description Website Support / Live Chat (<sil-chat>) Web Component.
 * Distinct from <sil-conversation> (AI workspace): modeled after real customer support widgets
 * (Intercom / Zendesk / Crisp) with optional floating launcher bubble, agent presence header,
 * left/right speech bubbles, read receipts, typing indicator, date separators, quick-reply FAQs,
 * emoji picker, file attachments, pre-chat/offline intake form, and CSAT rating.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS,
  RAISED_CONTOUR_CSS
} from '../utils/core-dom.js';
import { sanitizeUrl } from '../utils/url-policy.js';
import { defineIcon } from '../primitives/ui-icon.js';
import { defineButton } from '../primitives/ui-button.js';
import { defineTooltip } from '../primitives/ui-tooltip.js';
import { defineBadge } from '../primitives/ui-badge.js';

const EMOJI_CHOICES = ['😊', '👍', '❤️', '🙏', '🎉', '😄', '👋', '🤔', '😅', '✅', '🔥', '👀'];

const CHAT_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: block;
    position: relative;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
    box-sizing: border-box;
  }

  :host([mode="widget"]) {
    position: fixed;
    inset-block-end: 20px;
    inset-inline-end: 20px;
    z-index: 1100;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
    pointer-events: none;
  }

  :host([mode="widget"][placement="bottom-left"]) {
    inset-inline-end: auto;
    inset-inline-start: 20px;
    align-items: flex-start;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  /* Launcher trigger (widget mode only) — matches Silica asymmetric raised action */
  .launcher-wrap {
    display: none;
    pointer-events: auto;
    position: relative;
  }

  :host([mode="widget"]) .launcher-wrap {
    display: inline-flex;
  }

  .launcher {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 48px;
    height: 48px;
    padding: 0 14px;
    border-radius: 15px 5px 15px 5px;
    border: 1px solid var(--sil-accent);
    background: var(--sil-accent);
    color: var(--sil-on-accent);
    box-shadow: var(--sil-overlay-shadow);
    font: 550 12.5px/1 var(--sil-font-family-sans);
    cursor: pointer;
    transition: transform 150ms ease, background-color 150ms ease, border-color 150ms ease;
  }

  .launcher:hover {
    background: var(--sil-accent-hover);
    border-color: var(--sil-accent-hover);
    transform: translateY(-1px);
  }

  .launcher:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 3px;
  }

  .launcher-badge {
    position: absolute;
    inset-block-start: -7px;
    inset-inline-end: -7px;
    pointer-events: none;
  }

  .launcher-badge[hidden] {
    display: none;
  }

  /* Support chat window — Silica matte surface (inline) / raised contour (widget) */
  .chat-window {
    pointer-events: auto;
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: var(--sil-chat-width, 400px);
    height: var(--sil-chat-height, 520px);
    max-height: calc(100vh - 96px);
    border: 1px solid var(--sil-line);
    border-radius: 16px 5px 16px 5px;
    background: var(--sil-canvas);
    overflow: hidden;
    position: relative;
  }

  :host([mode="widget"]) .chat-window {
    border-color: var(--sil-overlay-edge);
    background: var(--sil-raised);
    box-shadow: var(--sil-overlay-shadow);
  }

  :host([mode="widget"]:not([open])) .chat-window {
    display: none;
  }

  :host([mode="inline"]) .chat-window {
    max-width: var(--sil-chat-width, 100%);
    height: var(--sil-chat-height, 524px);
    box-shadow: none;
  }

  /* Calm matte header matching sil-conversation / sil-drawer */
  .chat-header {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px 14px;
    background: var(--sil-surface);
    color: var(--sil-text);
    border-bottom: 1px solid var(--sil-line);
    flex-shrink: 0;
  }

  .agent-avatar-wrap {
    position: relative;
    width: 34px;
    height: 34px;
    flex-shrink: 0;
  }

  .agent-avatar {
    width: 34px;
    height: 34px;
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-paper);
    color: var(--sil-text);
    border: 1px solid var(--sil-line);
    display: grid;
    place-items: center;
    font: 600 11.5px/1 var(--sil-font-family-mono);
    overflow: hidden;
  }

  .agent-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .presence-dot {
    position: absolute;
    inset-block-end: -2px;
    inset-inline-end: -2px;
    width: 10px;
    height: 10px;
    border-radius: 999px;
    border: 2px solid var(--sil-surface);
    background: var(--sil-color-status-success);
  }

  .presence-dot[data-presence="away"] {
    background: var(--sil-color-status-warning);
  }

  .presence-dot[data-presence="offline"] {
    background: var(--sil-muted);
  }

  .header-copy {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }

  .header-title {
    font: 600 13px/1.25 var(--sil-font-family-sans);
    letter-spacing: -0.01em;
    color: var(--sil-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .header-sub {
    font: 500 11px/1.25 var(--sil-font-family-mono);
    color: var(--sil-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .header-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  sil-tooltip[hidden],
  sil-button[hidden] {
    display: none;
  }

  /* Message stream */
  .chat-body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 14px 14px 12px;
    background: var(--sil-canvas);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .date-sep {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 2px 0 4px;
  }

  .date-sep span {
    padding: 3px 9px;
    border-radius: 7px 2px 7px 2px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    color: var(--sil-muted);
    font: 500 10px/1.2 var(--sil-font-family-mono);
    letter-spacing: 0.03em;
    text-transform: uppercase;
  }

  .system-msg {
    align-self: center;
    max-width: 88%;
    padding: 4px 10px;
    border: 1px dashed var(--sil-line);
    border-radius: 8px 3px 8px 3px;
    background: var(--sil-surface);
    color: var(--sil-muted);
    font: 500 11px/1.35 var(--sil-font-family-sans);
    text-align: center;
  }

  .msg-row {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    max-width: 86%;
  }

  .msg-row[data-sender="agent"] {
    align-self: flex-start;
  }

  .msg-row[data-sender="user"] {
    align-self: flex-end;
    flex-direction: row-reverse;
  }

  .msg-avatar {
    width: 26px;
    height: 26px;
    border-radius: 8px 2px 8px 2px;
    background: var(--sil-paper);
    border: 1px solid var(--sil-line);
    color: var(--sil-text);
    display: grid;
    place-items: center;
    font: 600 9.5px/1 var(--sil-font-family-mono);
    flex-shrink: 0;
    overflow: hidden;
  }

  .msg-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .msg-col {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .msg-row[data-sender="user"] .msg-col {
    align-items: flex-end;
  }

  .msg-author {
    font: 550 10.5px/1.2 var(--sil-font-family-sans);
    color: var(--sil-muted);
    padding-inline: 2px;
  }

  .bubble {
    padding: 9px 12px;
    font: 400 13px/1.5 var(--sil-font-family-sans);
    word-wrap: break-word;
    white-space: pre-wrap;
    border: 1px solid var(--sil-line);
    background: var(--sil-surface);
    color: var(--sil-text);
  }

  .msg-row[data-sender="agent"] .bubble {
    border-radius: 4px 14px 14px 14px;
  }

  .msg-row[data-sender="user"] .bubble {
    background: var(--sil-accent-soft);
    border-color: color-mix(in srgb, var(--sil-accent) 32%, var(--sil-line));
    color: var(--sil-text);
    border-radius: 14px 4px 14px 14px;
  }

  .bubble-attachments {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 7px;
  }

  .att-link,
  .att-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 8px;
    border-radius: 7px 2px 7px 2px;
    border: 1px solid var(--sil-line);
    font: 500 11px/1.3 var(--sil-font-family-mono);
    background: var(--sil-canvas);
    color: var(--sil-text);
    text-decoration: none;
    max-width: 220px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .att-link:hover {
    border-color: var(--sil-accent);
    color: var(--sil-accent);
  }

  .msg-meta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font: 500 10px/1.2 var(--sil-font-family-mono);
    color: var(--sil-muted);
    padding-inline: 2px;
  }

  .receipt {
    display: inline-flex;
    align-items: center;
    color: var(--sil-muted);
  }

  .receipt[data-status="read"] {
    color: var(--sil-accent);
  }

  /* Typing indicator */
  .typing-row {
    display: flex;
    align-items: center;
    gap: 7px;
    align-self: flex-start;
  }

  .typing-row[hidden] {
    display: none;
  }

  .typing-bubble {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 9px 12px;
    border-radius: 4px 12px 12px 12px;
    border: 1px solid var(--sil-line);
    background: var(--sil-surface);
  }

  .typing-dot {
    width: 5px;
    height: 5px;
    border-radius: 999px;
    background: var(--sil-muted);
    animation: sil-chat-bounce 1.2s infinite ease-in-out;
  }

  .typing-dot:nth-child(2) { animation-delay: 0.15s; }
  .typing-dot:nth-child(3) { animation-delay: 0.3s; }

  .typing-label {
    font: 500 10.5px/1.2 var(--sil-font-family-mono);
    color: var(--sil-muted);
  }

  @keyframes sil-chat-bounce {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.45; }
    30% { transform: translateY(-3px); opacity: 1; }
  }

  /* Quick replies docked above composer so they never clip */
  .quick-replies {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 8px 12px;
    border-top: 1px solid var(--sil-line);
    background: var(--sil-canvas);
    flex-shrink: 0;
  }

  .quick-replies[hidden] {
    display: none;
  }

  .qr-btn {
    border: 1px solid var(--sil-line);
    background: var(--sil-surface);
    color: var(--sil-text);
    border-radius: 9px 3px 9px 3px;
    padding: 5px 10px;
    font: 550 11.5px/1.2 var(--sil-font-family-sans);
    cursor: pointer;
    transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
  }

  .qr-btn:hover {
    border-color: var(--sil-accent);
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  .qr-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  /* Pre-chat / Offline intake form */
  .intake-view {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 18px 16px;
    background: var(--sil-canvas);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .intake-view[hidden] {
    display: none;
  }

  .intake-intro {
    margin: 0;
    font: 400 12.5px/1.5 var(--sil-font-family-sans);
    color: var(--sil-muted);
  }

  .intake-field {
    display: grid;
    gap: 4px;
  }

  .intake-field label {
    font: 550 11px/1.2 var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .intake-field input,
  .intake-field textarea {
    width: 100%;
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-surface);
    color: var(--sil-text);
    padding: 9px 11px;
    font: 400 13px/1.4 var(--sil-font-family-sans);
    transition: border-color 140ms ease, box-shadow 140ms ease;
  }

  .intake-field textarea {
    min-height: 76px;
    resize: vertical;
  }

  .intake-field input:focus-visible,
  .intake-field textarea:focus-visible {
    outline: none;
    border-bottom-color: var(--sil-focus);
    box-shadow: inset 0 -2px 0 0 var(--sil-focus);
  }

  .intake-submit {
    border: 1px solid var(--sil-accent);
    background: var(--sil-accent);
    color: var(--sil-on-accent);
    border-radius: 10px 4px 10px 4px;
    padding: 10px 14px;
    font: 600 12.5px/1.2 var(--sil-font-family-sans);
    cursor: pointer;
    transition: background-color 140ms ease;
  }

  .intake-submit:hover {
    background: var(--sil-accent-hover);
  }

  /* CSAT Rating card */
  .rating-card {
    margin-top: auto;
    padding: 12px;
    border: 1px solid var(--sil-line);
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-surface);
    display: grid;
    gap: 8px;
    text-align: center;
  }

  .rating-card[hidden] {
    display: none;
  }

  .rating-title {
    margin: 0;
    font: 550 12px/1.3 var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .rating-stars {
    display: inline-flex;
    justify-content: center;
    gap: 4px;
  }

  .star-btn {
    border: 0;
    background: transparent;
    color: var(--sil-muted);
    font-size: 19px;
    line-height: 1;
    padding: 4px;
    cursor: pointer;
    border-radius: 6px 2px 6px 2px;
  }

  .star-btn[data-active="true"] {
    color: var(--sil-color-status-warning);
  }

  .star-btn:hover {
    background: var(--sil-accent-soft);
  }

  .star-btn:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 1px;
  }

  .rating-thanks {
    margin: 0;
    font: 500 11.5px/1.3 var(--sil-font-family-mono);
    color: var(--sil-color-status-success);
  }

  /* Support composer — Silica bottom focus hairline */
  .composer-wrap {
    position: relative;
    border-top: 1px solid var(--sil-line);
    background: var(--sil-surface);
    padding: 8px 10px 9px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex-shrink: 0;
    transition: border-color 140ms ease, box-shadow 140ms ease;
  }

  .composer-wrap:focus-within {
    box-shadow: inset 0 -2px 0 0 var(--sil-focus);
  }

  .composer-wrap[hidden] {
    display: none;
  }

  .pending-files {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .pending-files[hidden] {
    display: none;
  }

  .pending-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 7px;
    border-radius: 7px 2px 7px 2px;
    border: 1px solid var(--sil-line);
    background: var(--sil-canvas);
    color: var(--sil-text);
    font: 500 10.5px/1.2 var(--sil-font-family-mono);
  }

  .pending-chip button {
    border: 0;
    background: transparent;
    color: var(--sil-muted);
    padding: 0;
    cursor: pointer;
    line-height: 1;
    font-size: 13px;
  }

  .composer-row {
    display: flex;
    align-items: flex-end;
    gap: 6px;
  }

  .composer-input {
    flex: 1;
    min-width: 0;
    min-height: 34px;
    max-height: 110px;
    border: 0;
    background: transparent;
    color: var(--sil-text);
    padding: 7px 4px;
    font: 400 13px/1.45 var(--sil-font-family-sans);
    resize: none;
    overflow-y: auto;
    outline: none;
  }

  .composer-input::placeholder {
    color: var(--sil-muted);
  }

  .send-btn::part(button) {
    border-radius: 9px 0;
  }

  .emoji-popover {
    position: absolute;
    inset-block-end: calc(100% + 7px);
    inset-inline-start: 10px;
    padding: 6px;
    display: grid;
    grid-template-columns: repeat(6, 30px);
    gap: 2px;
    z-index: 30;
  }

  .emoji-popover[hidden] {
    display: none;
  }

  .emoji-opt {
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 6px 2px 6px 2px;
    background: transparent;
    cursor: pointer;
    font-size: 16px;
    display: grid;
    place-items: center;
  }

  .emoji-opt:hover {
    background: var(--sil-accent-soft);
  }

  .chat-footer {
    text-align: center;
    font: 500 10px/1.3 var(--sil-font-family-mono);
    letter-spacing: 0.02em;
    color: var(--sil-muted);
    padding: 5px 10px 7px;
    border-top: 1px solid var(--sil-line);
    background: var(--sil-canvas);
  }

  .chat-footer[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .launcher,
    .qr-btn,
    .composer-wrap {
      transition: none;
    }
    .typing-dot {
      animation: none;
      opacity: 0.7;
    }
  }
`;

const chatSheet = createSheet(CHAT_CSS);

let nextMsgId = 0;

function getInitials(name) {
  const parts = String(name || 'Support').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeMsg(raw, fallbackIdx = 0) {
  const src = raw && typeof raw === 'object' ? raw : { text: String(raw ?? '') };
  const role = String(src.sender || src.from || src.role || 'agent').toLowerCase();
  const sender = role === 'user' || role === 'visitor' ? 'user' : role === 'system' ? 'system' : 'agent';
  return {
    id: String(src.id ?? `sup-${++nextMsgId}-${fallbackIdx}`),
    sender,
    author: src.author ? String(src.author) : '',
    avatar: src.avatar ? String(src.avatar) : '',
    text: String(src.text ?? src.content ?? ''),
    timestamp: src.timestamp ? String(src.timestamp) : '',
    date: src.date ? String(src.date) : '',
    status: src.status === 'sending' || src.status === 'sent' || src.status === 'delivered' || src.status === 'read' ? src.status : '',
    attachments: Array.isArray(src.attachments) ? src.attachments : [],
  };
}

/**
 * Customer support / live chat widget (`<sil-chat>`).
 *
 * Supports both `mode="inline"` (embedded panel) and `mode="widget"` (floating launcher bubble).
 *
 * Events:
 * - `sil-chat-send` (cancelable): `{ message, messages, value, attachments }`
 * - `sil-chat-quick-reply`: `{ label, value }`
 * - `sil-chat-intake`: `{ name, email, message }`
 * - `sil-chat-rate`: `{ rating }`
 * - `sil-chat-open` / `sil-chat-close`: `{}`
 * - `sil-chat-end`: `{ messages }`
 */
export class SilChat extends HTMLElementBase {
  static get observedAttributes() {
    return [
      'mode', 'open', 'placement', 'title', 'subtitle', 'agent-name', 'agent-avatar',
      'presence', 'unread', 'typing', 'typing-label', 'placeholder',
      'allow-attachments', 'allow-emoji', 'show-rating', 'rating', 'rating-label',
      'view', 'intake-intro', 'footer', 'disabled', 'quick-replies', 'messages',
    ];
  }

  constructor() {
    super();
    this._messagesData = [];
    this._quickRepliesData = [];
    this._pendingFiles = [];
    this._emojiOpen = false;
    this._onDocPointerDown = (e) => {
      if (!this._emojiOpen) return;
      if (!e.composedPath?.().includes(this._composerWrap)) {
        this._emojiOpen = false;
        this._emojiPopover.hidden = true;
      }
    };

    if (!isBrowser) return;

    defineIcon();
    defineButton();
    defineTooltip();
    defineBadge();

    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.innerHTML = `
      <section class="chat-window" part="window" role="region" aria-label="Support chat">
        <header class="chat-header" part="header">
          <div class="agent-avatar-wrap">
            <div class="agent-avatar" part="avatar" data-header-avatar></div>
            <span class="presence-dot" data-presence-dot data-presence="online" aria-hidden="true"></span>
          </div>
          <div class="header-copy">
            <span class="header-title" part="title" data-title>Support</span>
            <span class="header-sub" part="subtitle" data-subtitle>Typically replies in a few minutes</span>
          </div>
          <div class="header-actions">
            <slot name="header-actions"></slot>
            <sil-tooltip placement="left" text="End conversation">
              <sil-button variant="ghost" size="sm" icon data-end-btn aria-label="End conversation">
                <sil-icon slot="icon" name="check" size="14"></sil-icon>
              </sil-button>
            </sil-tooltip>
            <sil-tooltip placement="left" text="Minimize chat" data-close-tip hidden>
              <sil-button variant="ghost" size="sm" icon data-close-btn aria-label="Minimize chat">
                <sil-icon slot="icon" name="minus" size="14"></sil-icon>
              </sil-button>
            </sil-tooltip>
          </div>
        </header>

        <div class="intake-view" part="intake" data-intake hidden>
          <p class="intake-intro" data-intake-intro>Leave your details and our team will reply right here or by email.</p>
          <form data-intake-form style="display:grid;gap:10px;">
            <div class="intake-field">
              <label for="sil-chat-name">Your name</label>
              <input id="sil-chat-name" name="name" type="text" placeholder="Alex Morgan" required>
            </div>
            <div class="intake-field">
              <label for="sil-chat-email">Email address</label>
              <input id="sil-chat-email" name="email" type="email" placeholder="alex@company.com" required>
            </div>
            <div class="intake-field">
              <label for="sil-chat-msg">How can we help?</label>
              <textarea id="sil-chat-msg" name="message" placeholder="Tell us about your question…" required></textarea>
            </div>
            <button type="submit" class="intake-submit">Start conversation</button>
          </form>
        </div>

        <div class="chat-body" part="messages" role="log" aria-live="polite" aria-label="Chat messages" tabindex="0" data-body>
          <div data-msg-list style="display:flex;flex-direction:column;gap:10px;"></div>
          <div class="typing-row" data-typing hidden>
            <div class="typing-bubble" aria-hidden="true">
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
            </div>
            <span class="typing-label" data-typing-label></span>
          </div>
          <div class="rating-card" part="rating" data-rating hidden>
            <p class="rating-title" data-rating-label>How was your support experience?</p>
            <div class="rating-stars" role="group" aria-label="Rate support experience" data-rating-stars></div>
            <p class="rating-thanks" data-rating-thanks hidden>Thanks for your feedback!</p>
          </div>
        </div>

        <div class="quick-replies" part="quick-replies" data-quick-replies hidden></div>

        <div class="composer-wrap" part="composer" data-composer>
          <div class="emoji-popover raised-layer" role="listbox" aria-label="Insert emoji" data-emoji-popover hidden></div>
          <div class="pending-files" data-pending-files hidden></div>
          <div class="composer-row">
            <input type="file" multiple hidden data-file-input>
            <sil-tooltip placement="top" text="Attach file" data-attach-tip>
              <sil-button variant="ghost" size="sm" icon data-attach-btn aria-label="Attach file">
                <sil-icon slot="icon" name="paperclip" size="15"></sil-icon>
              </sil-button>
            </sil-tooltip>
            <sil-tooltip placement="top" text="Insert emoji" data-emoji-tip>
              <sil-button variant="ghost" size="sm" icon data-emoji-btn aria-label="Insert emoji" aria-expanded="false">
                <sil-icon slot="icon" name="smile" size="15"></sil-icon>
              </sil-button>
            </sil-tooltip>
            <textarea class="composer-input" part="input" rows="1" placeholder="Write a message…" aria-label="Message" data-input></textarea>
            <sil-tooltip placement="top" align="end" text="Send message">
              <sil-button variant="primary" size="sm" icon class="send-btn" part="send" aria-label="Send message" data-send>
                <sil-icon slot="icon" name="send" size="14"></sil-icon>
              </sil-button>
            </sil-tooltip>
          </div>
        </div>

        <div class="chat-footer" part="footer" data-footer hidden></div>
      </section>

      <div class="launcher-wrap">
        <sil-tooltip placement="left" text="Open support chat" data-launcher-tip>
          <button type="button" class="launcher" part="launcher" aria-label="Open support chat" aria-expanded="false" data-launcher>
            <sil-icon name="message-circle" size="19" data-launcher-icon></sil-icon>
          </button>
        </sil-tooltip>
        <sil-badge class="launcher-badge" variant="danger" size="sm" data-unread hidden></sil-badge>
      </div>
    `;
    applyStyles(this._shadow, chatSheet, CHAT_CSS);

    this._window = this._shadow.querySelector('.chat-window');
    this._hdrAvatar = this._shadow.querySelector('[data-header-avatar]');
    this._presenceDot = this._shadow.querySelector('[data-presence-dot]');
    this._titleEl = this._shadow.querySelector('[data-title]');
    this._subtitleEl = this._shadow.querySelector('[data-subtitle]');
    this._endBtn = this._shadow.querySelector('[data-end-btn]');
    this._closeBtn = this._shadow.querySelector('[data-close-btn]');
    this._closeTip = this._shadow.querySelector('[data-close-tip]');
    this._intakeEl = this._shadow.querySelector('[data-intake]');
    this._intakeIntroEl = this._shadow.querySelector('[data-intake-intro]');
    this._intakeForm = this._shadow.querySelector('[data-intake-form]');
    this._bodyEl = this._shadow.querySelector('[data-body]');
    this._msgListEl = this._shadow.querySelector('[data-msg-list]');
    this._typingRow = this._shadow.querySelector('[data-typing]');
    this._typingLabelEl = this._shadow.querySelector('[data-typing-label]');
    this._qrEl = this._shadow.querySelector('[data-quick-replies]');
    this._ratingCard = this._shadow.querySelector('[data-rating]');
    this._ratingLabelEl = this._shadow.querySelector('[data-rating-label]');
    this._ratingStarsEl = this._shadow.querySelector('[data-rating-stars]');
    this._ratingThanksEl = this._shadow.querySelector('[data-rating-thanks]');
    this._composerWrap = this._shadow.querySelector('[data-composer]');
    this._emojiPopover = this._shadow.querySelector('[data-emoji-popover]');
    this._emojiBtn = this._shadow.querySelector('[data-emoji-btn]');
    this._emojiTip = this._shadow.querySelector('[data-emoji-tip]');
    this._pendingFilesEl = this._shadow.querySelector('[data-pending-files]');
    this._fileInput = this._shadow.querySelector('[data-file-input]');
    this._attachBtn = this._shadow.querySelector('[data-attach-btn]');
    this._attachTip = this._shadow.querySelector('[data-attach-tip]');
    this._inputEl = this._shadow.querySelector('[data-input]');
    this._sendBtn = this._shadow.querySelector('[data-send]');
    this._footerEl = this._shadow.querySelector('[data-footer]');
    this._launcher = this._shadow.querySelector('[data-launcher]');
    this._launcherTip = this._shadow.querySelector('[data-launcher-tip]');
    this._launcherIcon = this._shadow.querySelector('[data-launcher-icon]');
    this._unreadBadge = this._shadow.querySelector('[data-unread]');

    this._buildEmojiPopover();
    this._bindEvents();
  }

  _buildEmojiPopover() {
    for (const emoji of EMOJI_CHOICES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-opt';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-label', emoji);
      btn.textContent = emoji;
      btn.addEventListener('click', () => {
        const start = this._inputEl.selectionStart ?? this._inputEl.value.length;
        const end = this._inputEl.selectionEnd ?? start;
        const next = this._inputEl.value.slice(0, start) + emoji + this._inputEl.value.slice(end);
        this._inputEl.value = next;
        this._autoResize();
        this._syncSendState();
        this._emojiOpen = false;
        this._emojiPopover.hidden = true;
        this._emojiBtn.setAttribute('aria-expanded', 'false');
        this._inputEl.focus();
      });
      this._emojiPopover.appendChild(btn);
    }
  }

  _bindEvents() {
    this._launcher.addEventListener('click', () => this.toggle());
    this._closeBtn.addEventListener('click', () => this.hide());
    this._endBtn.addEventListener('click', () => {
      this.showRating = true;
      this.dispatchEvent(new CustomEvent('sil-chat-end', {
        bubbles: true,
        composed: true,
        detail: { messages: this.messages },
      }));
    });

    this._window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this._emojiOpen) {
          e.preventDefault();
          this._emojiOpen = false;
          this._emojiPopover.hidden = true;
          this._emojiBtn.setAttribute('aria-expanded', 'false');
        } else if (this.mode === 'widget' && this.open) {
          e.preventDefault();
          this.hide();
          this._launcher.focus();
        }
      }
    });

    this._emojiBtn.addEventListener('click', () => {
      this._emojiOpen = !this._emojiOpen;
      this._emojiPopover.hidden = !this._emojiOpen;
      this._emojiBtn.setAttribute('aria-expanded', String(this._emojiOpen));
    });

    this._attachBtn.addEventListener('click', () => {
      if (!this.disabled) this._fileInput.click();
    });

    this._fileInput.addEventListener('change', () => {
      const files = Array.from(this._fileInput.files || []);
      if (files.length) {
        this._pendingFiles = [...this._pendingFiles, ...files.map((f) => ({ name: f.name, size: f.size, file: f }))];
        this._renderPendingFiles();
        this._syncSendState();
      }
      this._fileInput.value = '';
    });

    this._inputEl.addEventListener('input', () => {
      this._autoResize();
      this._syncSendState();
    });

    this._inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        this._submitComposer();
      }
    });

    this._sendBtn.addEventListener('click', () => this._submitComposer());

    this._intakeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(this._intakeForm);
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const message = String(fd.get('message') || '').trim();
      this.view = 'chat';
      this.dispatchEvent(new CustomEvent('sil-chat-intake', {
        bubbles: true,
        composed: true,
        detail: { name, email, message },
      }));
      if (message) this.send(message, { author: name || 'You' });
      this._intakeForm.reset();
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    document.addEventListener('pointerdown', this._onDocPointerDown);
    for (const prop of [
      'mode', 'open', 'placement', 'title', 'subtitle', 'agentName', 'agentAvatar',
      'presence', 'unread', 'typing', 'typingLabel', 'placeholder',
      'allowAttachments', 'allowEmoji', 'showRating', 'rating', 'ratingLabel',
      'view', 'intakeIntro', 'footer', 'disabled', 'quickReplies', 'messages',
    ]) {
      upgradeProperty(this, prop);
    }
    this._sync();
    this._renderMessages();
    this._renderQuickReplies();
    this._renderRating();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    document.removeEventListener('pointerdown', this._onDocPointerDown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._window) return;
    if (name === 'messages') {
      this._messagesData = parseJsonArray(newVal).map((m, i) => normalizeMsg(m, i));
      this._renderMessages();
      return;
    }
    if (name === 'quick-replies') {
      this._quickRepliesData = parseJsonArray(newVal);
      this._renderQuickReplies();
      return;
    }
    this._sync();
    if (name === 'show-rating' || name === 'rating' || name === 'rating-label') {
      this._renderRating();
    }
  }

  get mode() { return this.getAttribute('mode') === 'widget' ? 'widget' : 'inline'; }
  set mode(val) { this.setAttribute('mode', val === 'widget' ? 'widget' : 'inline'); }

  get open() { return this.hasAttribute('open'); }
  set open(val) {
    if (val) this.show();
    else this.hide();
  }

  get placement() { return this.getAttribute('placement') === 'bottom-left' ? 'bottom-left' : 'bottom-right'; }
  set placement(val) { this.setAttribute('placement', val === 'bottom-left' ? 'bottom-left' : 'bottom-right'); }

  get presence() {
    const p = (this.getAttribute('presence') || 'online').toLowerCase();
    return p === 'away' || p === 'offline' ? p : 'online';
  }
  set presence(val) { this.setAttribute('presence', val === 'away' || val === 'offline' ? val : 'online'); }

  get unread() { return Math.max(0, Math.floor(Number(this.getAttribute('unread')) || 0)); }
  set unread(val) {
    const n = Math.max(0, Math.floor(Number(val) || 0));
    if (n > 0) this.setAttribute('unread', String(n));
    else this.removeAttribute('unread');
  }

  get typing() { return this.hasAttribute('typing'); }
  set typing(val) { this.toggleAttribute('typing', Boolean(val)); }

  get view() { return this.getAttribute('view') === 'intake' ? 'intake' : 'chat'; }
  set view(val) { this.setAttribute('view', val === 'intake' ? 'intake' : 'chat'); }

  get allowAttachments() { return this.getAttribute('allow-attachments') !== 'false'; }
  set allowAttachments(val) { this.setAttribute('allow-attachments', val ? 'true' : 'false'); }

  get allowEmoji() { return this.getAttribute('allow-emoji') !== 'false'; }
  set allowEmoji(val) { this.setAttribute('allow-emoji', val ? 'true' : 'false'); }

  get showRating() { return this.hasAttribute('show-rating'); }
  set showRating(val) { this.toggleAttribute('show-rating', Boolean(val)); }

  get rating() {
    const n = Math.floor(Number(this.getAttribute('rating')) || 0);
    return n >= 1 && n <= 5 ? n : 0;
  }
  set rating(val) {
    const n = Math.floor(Number(val) || 0);
    if (n >= 1 && n <= 5) this.setAttribute('rating', String(n));
    else this.removeAttribute('rating');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { this.toggleAttribute('disabled', Boolean(val)); }

  get messages() { return this._messagesData.map((m) => ({ ...m })); }
  set messages(val) {
    this._messagesData = Array.isArray(val) ? val.map((m, i) => normalizeMsg(m, i)) : [];
    this._renderMessages();
  }

  get quickReplies() { return [...this._quickRepliesData]; }
  set quickReplies(val) {
    this._quickRepliesData = Array.isArray(val) ? val : parseJsonArray(val);
    this._renderQuickReplies();
  }

  /** Opens the floating support widget window and clears the unread badge. */
  show() {
    if (this.hasAttribute('open')) return;
    this.setAttribute('open', '');
    this.unread = 0;
    this._sync();
    this._inputEl?.focus();
    this.dispatchEvent(new CustomEvent('sil-chat-open', { bubbles: true, composed: true, detail: {} }));
  }

  /** Minimizes the floating support widget window. */
  hide() {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this._sync();
    this.dispatchEvent(new CustomEvent('sil-chat-close', { bubbles: true, composed: true, detail: {} }));
  }

  /** Toggles the floating support widget window open or closed. */
  toggle() {
    if (this.open) this.hide();
    else this.show();
  }

  /** Appends a message (`sender: 'agent' | 'user' | 'system'`) and scrolls into view. */
  appendMessage(message) {
    const normalized = normalizeMsg(message, this._messagesData.length);
    this._messagesData.push(normalized);
    this._renderMessages();
    this.scrollToBottom();
    return { ...normalized };
  }

  /** Updates an existing message by ID (e.g., delivery receipt `status: 'read'`). */
  updateMessage(id, patch = {}) {
    const idx = this._messagesData.findIndex((m) => m.id === id);
    if (idx < 0) return null;
    const prev = this._messagesData[idx];
    const next = normalizeMsg({ ...prev, ...patch, id: prev.id }, idx);
    this._messagesData[idx] = next;
    this._renderMessages();
    return { ...next };
  }

  /** Clears all chat messages and hides the rating card. */
  clearMessages() {
    this._messagesData = [];
    this.showRating = false;
    this.rating = 0;
    this._renderMessages();
  }

  /** Sends a visitor message, emitting cancelable `sil-chat-send`. */
  send(text, meta = {}) {
    if (this.disabled) return null;
    const value = String(text ?? '').trim();
    const attachments = Array.isArray(meta.attachments) ? meta.attachments : [];
    if (!value && !attachments.length) return null;

    const now = new Date();
    const defaultTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg = normalizeMsg({
      sender: 'user',
      author: meta.author || '',
      text: value,
      timestamp: meta.timestamp || defaultTime,
      status: meta.status || 'sent',
      attachments,
    }, this._messagesData.length);

    const allowed = this.dispatchEvent(new CustomEvent('sil-chat-send', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { message: { ...msg }, messages: [...this.messages, { ...msg }], value, attachments },
    }));
    if (!allowed) return null;

    this._messagesData.push(msg);
    this._renderMessages();
    this.scrollToBottom();
    return { ...msg };
  }

  /** Toggles the animated agent typing indicator. */
  setTyping(active, label = '') {
    this.typing = Boolean(active);
    if (label) this.setAttribute('typing-label', label);
    this._sync();
    if (active) this.scrollToBottom();
  }

  /** Sets the CSAT support rating (1–5) and emits `sil-chat-rate`. */
  rate(score) {
    const n = Math.max(1, Math.min(5, Math.floor(Number(score) || 0)));
    if (!n) return;
    this.rating = n;
    this._renderRating();
    this.dispatchEvent(new CustomEvent('sil-chat-rate', {
      bubbles: true,
      composed: true,
      detail: { rating: n },
    }));
  }

  scrollToBottom() {
    if (!this._bodyEl) return;
    this._bodyEl.scrollTop = this._bodyEl.scrollHeight;
  }

  _submitComposer() {
    if (this.disabled) return;
    const text = this._inputEl.value;
    const attachments = [...this._pendingFiles];
    const sent = this.send(text, { attachments });
    if (sent) {
      this._inputEl.value = '';
      this._pendingFiles = [];
      this._renderPendingFiles();
      this._autoResize();
      this._syncSendState();
    }
  }

  _autoResize() {
    if (!this._inputEl) return;
    this._inputEl.style.height = 'auto';
    this._inputEl.style.height = `${Math.min(110, Math.max(36, this._inputEl.scrollHeight))}px`;
  }

  _syncSendState() {
    if (!this._sendBtn) return;
    const hasPayload = Boolean(this._inputEl.value.trim() || this._pendingFiles.length);
    this._sendBtn.disabled = this.disabled || !hasPayload;
  }

  _renderPendingFiles() {
    if (!this._pendingFilesEl) return;
    this._pendingFilesEl.replaceChildren();
    this._pendingFilesEl.hidden = !this._pendingFiles.length;
    this._pendingFiles.forEach((file, idx) => {
      const chip = document.createElement('span');
      chip.className = 'pending-chip';
      const label = document.createElement('span');
      label.textContent = file.name;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.setAttribute('aria-label', `Remove ${file.name}`);
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        this._pendingFiles.splice(idx, 1);
        this._renderPendingFiles();
        this._syncSendState();
      });
      chip.append(label, rm);
      this._pendingFilesEl.appendChild(chip);
    });
  }

  _renderAvatarInto(container, name, avatarUrl) {
    container.replaceChildren();
    const safe = sanitizeUrl(avatarUrl, {
      allowedSchemes: ['https:', 'http:'],
      allowRelative: true,
      allowDataImage: true,
    });
    if (safe) {
      const img = document.createElement('img');
      img.src = safe;
      img.alt = name || 'Support agent';
      container.appendChild(img);
    } else {
      container.textContent = getInitials(name);
    }
  }

  _renderMessages() {
    if (!this._msgListEl) return;
    this._msgListEl.replaceChildren();
    let lastDate = '';
    const defaultAgent = this.getAttribute('agent-name') || this.getAttribute('title') || 'Support';
    const defaultAvatar = this.getAttribute('agent-avatar') || '';

    for (const msg of this._messagesData) {
      if (msg.date && msg.date !== lastDate) {
        lastDate = msg.date;
        const sep = document.createElement('div');
        sep.className = 'date-sep';
        const pill = document.createElement('span');
        pill.textContent = msg.date;
        sep.appendChild(pill);
        this._msgListEl.appendChild(sep);
      }

      if (msg.sender === 'system') {
        const notice = document.createElement('div');
        notice.className = 'system-msg';
        notice.textContent = msg.text;
        this._msgListEl.appendChild(notice);
        continue;
      }

      const row = document.createElement('div');
      row.className = 'msg-row';
      row.dataset.sender = msg.sender;
      row.dataset.msgId = msg.id;

      if (msg.sender === 'agent') {
        const av = document.createElement('div');
        av.className = 'msg-avatar';
        this._renderAvatarInto(av, msg.author || defaultAgent, msg.avatar || defaultAvatar);
        row.appendChild(av);
      }

      const col = document.createElement('div');
      col.className = 'msg-col';

      if (msg.sender === 'agent' && msg.author) {
        const author = document.createElement('span');
        author.className = 'msg-author';
        author.textContent = msg.author;
        col.appendChild(author);
      }

      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = msg.text;

      if (msg.attachments.length) {
        const attWrap = document.createElement('div');
        attWrap.className = 'bubble-attachments';
        for (const att of msg.attachments) {
          const label = typeof att === 'string' ? att : (att?.name || 'Attachment');
          const safeHref = typeof att === 'object' ? sanitizeUrl(att?.url, { allowedSchemes: ['https:', 'http:'], allowRelative: true }) : '';
          const node = document.createElement(safeHref ? 'a' : 'span');
          node.className = safeHref ? 'att-link' : 'att-pill';
          if (safeHref) {
            node.href = safeHref;
            node.target = '_blank';
            node.rel = 'noopener noreferrer';
          }
          const ic = document.createElement('sil-icon');
          ic.setAttribute('name', 'paperclip');
          ic.setAttribute('size', '11');
          const tx = document.createElement('span');
          tx.textContent = label;
          node.append(ic, tx);
          attWrap.appendChild(node);
        }
        bubble.appendChild(attWrap);
      }

      col.appendChild(bubble);

      if (msg.timestamp || (msg.sender === 'user' && msg.status)) {
        const meta = document.createElement('div');
        meta.className = 'msg-meta';
        if (msg.timestamp) {
          const time = document.createElement('span');
          time.textContent = msg.timestamp;
          meta.appendChild(time);
        }
        if (msg.sender === 'user' && msg.status) {
          const rc = document.createElement('span');
          rc.className = 'receipt';
          rc.dataset.status = msg.status;
          rc.setAttribute('aria-label', msg.status);
          rc.textContent = msg.status === 'sending' ? '…' : msg.status === 'sent' ? '✓' : '✓✓';
          meta.appendChild(rc);
        }
        col.appendChild(meta);
      }

      row.appendChild(col);
      this._msgListEl.appendChild(row);
    }
  }

  _renderQuickReplies() {
    if (!this._qrEl) return;
    this._qrEl.replaceChildren();
    this._qrEl.hidden = !this._quickRepliesData.length;
    for (const item of this._quickRepliesData) {
      const label = typeof item === 'string' ? item : (item?.label || item?.value || '');
      const value = typeof item === 'string' ? item : (item?.value || item?.label || '');
      if (!label) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qr-btn';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('sil-chat-quick-reply', {
          bubbles: true,
          composed: true,
          detail: { label, value },
        }));
        this.send(value);
      });
      this._qrEl.appendChild(btn);
    }
  }

  _renderRating() {
    if (!this._ratingCard) return;
    this._ratingCard.hidden = !this.showRating;
    if (!this.showRating) return;
    this._ratingLabelEl.textContent = this.getAttribute('rating-label') || 'How was your support experience?';
    const current = this.rating;
    this._ratingThanksEl.hidden = current === 0;
    this._ratingStarsEl.replaceChildren();
    for (let i = 1; i <= 5; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'star-btn';
      btn.dataset.active = String(i <= current);
      btn.setAttribute('aria-label', `Rate ${i} out of 5`);
      btn.setAttribute('aria-pressed', String(i === current));
      btn.textContent = i <= current ? '★' : '☆';
      btn.addEventListener('click', () => this.rate(i));
      this._ratingStarsEl.appendChild(btn);
    }
  }

  _sync() {
    if (!this._window) return;
    const isWidget = this.mode === 'widget';
    const title = this.getAttribute('title') || 'Support Team';
    const agentName = this.getAttribute('agent-name') || title;
    const subtitle = this.getAttribute('subtitle') || (
      this.presence === 'online' ? 'Online · Typically replies in ~2 min'
      : this.presence === 'away' ? 'Away · Replies may take longer'
      : 'Offline · Leave a message'
    );

    this._window.setAttribute('aria-label', title);
    this._titleEl.textContent = title;
    this._subtitleEl.textContent = subtitle;
    this._presenceDot.dataset.presence = this.presence;
    this._renderAvatarInto(this._hdrAvatar, agentName, this.getAttribute('agent-avatar') || '');

    this._closeTip.hidden = !isWidget;
    this._launcher.setAttribute('aria-expanded', String(this.open));
    this._launcher.setAttribute('aria-label', this.open ? 'Minimize support chat' : 'Open support chat');
    this._launcherTip?.setAttribute('text', this.open ? 'Minimize support chat' : 'Open support chat');
    this._launcherIcon.setAttribute('name', this.open ? 'chevron-down' : 'message-circle');

    const unread = this.unread;
    this._unreadBadge.hidden = unread === 0 || this.open;
    this._unreadBadge.textContent = unread > 9 ? '9+' : String(unread);

    const isIntake = this.view === 'intake';
    this._intakeEl.hidden = !isIntake;
    this._bodyEl.hidden = isIntake;
    this._qrEl.hidden = isIntake || !this._quickRepliesData.length;
    this._composerWrap.hidden = isIntake;
    this._intakeIntroEl.textContent = this.getAttribute('intake-intro') || 'Leave your details and our team will reply right here or by email.';

    this._typingRow.hidden = !this.typing;
    this._typingLabelEl.textContent = this.getAttribute('typing-label') || `${agentName} is typing…`;

    this._attachTip.hidden = !this.allowAttachments;
    this._emojiTip.hidden = !this.allowEmoji;
    this._inputEl.placeholder = this.getAttribute('placeholder') || 'Write a message…';
    this._inputEl.disabled = this.disabled;

    const footerText = this.getAttribute('footer') || '';
    this._footerEl.textContent = footerText;
    this._footerEl.hidden = !footerText;

    this._syncSendState();
  }
}

export function defineChat(tagName = 'sil-chat') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilChat);
  }
}

defineAttributeProperties(SilChat, {
  "title": { "attribute": "title", "type": "string" },
  "subtitle": { "attribute": "subtitle", "type": "string" },
  "agentName": { "attribute": "agent-name", "type": "string" },
  "agentAvatar": { "attribute": "agent-avatar", "type": "string" },
  "typingLabel": { "attribute": "typing-label", "type": "string" },
  "placeholder": { "attribute": "placeholder", "type": "string" },
  "ratingLabel": { "attribute": "rating-label", "type": "string" },
  "intakeIntro": { "attribute": "intake-intro", "type": "string" },
  "footer": { "attribute": "footer", "type": "string" }
});
