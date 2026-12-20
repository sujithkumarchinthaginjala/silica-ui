import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-avatar.js
 * @description Standalone Silica UI Avatar (<sil-avatar>) and Avatar Team Group (<sil-avatar-group>) Web Components (Study 10).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';
import { sanitizeUrl } from '../utils/url-policy.js';

const AVATAR_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    font-family: var(--sil-font-family-sans);
  }

  .avatar {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    background: var(--sil-canvas);
    border: 2px solid var(--sil-surface);
    border-radius: 14px 4px 14px 14px;
    color: var(--sil-text);
    font-size: 11px;
    font-weight: 550;
    overflow: hidden;
    box-sizing: border-box;
  }

  :host([tone="accent"]) .avatar {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
  }

  :host([tone="muted"]) .avatar {
    background: var(--sil-table-head);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const GROUP_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .people-row {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }

  .people-stack {
    display: flex;
    align-items: center;
    padding-left: 4px;
  }

  .people-stack ::slotted(sil-avatar) {
    margin-left: -6px;
  }

  .people-stack ::slotted(sil-avatar:first-child) {
    margin-left: 0;
  }

  .more-btn {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    background: var(--sil-canvas);
    border: 2px solid var(--sil-surface);
    border-radius: 14px 4px 14px 14px;
    color: var(--sil-text);
    font-size: 11px;
    font-weight: 550;
    margin-left: -6px;
    cursor: pointer;
  }

  .more-btn:hover { background: var(--sil-accent-soft); color: var(--sil-accent); }
  .more-btn:focus-visible { outline: 2px solid var(--sil-focus); outline-offset: 2px; }

  .people-copy strong { display: block; font-size: 13px; font-weight: 500; }
  .people-copy small { font-size: 11px; color: var(--sil-muted); display: block; margin-top: 4px; }

  .people-details {
    border-top: 1px solid var(--sil-line);
    margin-top: 18px;
    padding-top: 14px;
    font-size: 12px;
    line-height: 1.8;
  }

  .people-details[hidden] { display: none; }
`;

const avatarSheet = createSheet(AVATAR_CSS);
const groupSheet = createSheet(GROUP_CSS);

function getInitials(name, explicit) {
  if (explicit) return explicit.slice(0, 3).toUpperCase();
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export class SilAvatar extends HTMLElementBase {
  static get observedAttributes() {
    return ['name', 'initials', 'src', 'tone'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<span class="avatar" part="avatar" role="img"></span>`;
    applyStyles(this.shadowRoot, avatarSheet, AVATAR_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    upgradeProperty(this, 'name');
    upgradeProperty(this, 'initials');
    upgradeProperty(this, 'src');
    upgradeProperty(this, 'tone');
    this._sync();
  }

  attributeChangedCallback() { this._sync(); }

  _sync() {
    const el = this.shadowRoot?.querySelector('.avatar');
    if (!el) return;
    const rawSrc = this.getAttribute('src');
    const safeSrc = sanitizeUrl(rawSrc, {
      allowedSchemes: ['https:', 'http:'],
      allowRelative: true,
      allowDataImage: true,
    });
    const name = this.getAttribute('name') || '';
    const initials = getInitials(name, this.getAttribute('initials'));
    el.setAttribute('aria-label', name || initials);
    if (safeSrc) {
      const img = document.createElement('img');
      img.src = safeSrc;
      img.alt = name || initials;
      el.replaceChildren(img);
    } else {
      el.textContent = initials;
    }
  }
}

export class SilAvatarGroup extends HTMLElementBase {
  static get observedAttributes() {
    return ['heading', 'caption', 'overflow', 'expanded'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <div class="people-row" part="row">
        <div class="people-stack" role="group" aria-label="Team members">
          <slot></slot>
          <button type="button" class="more-btn" part="overflow" aria-expanded="false" aria-controls="details" hidden></button>
        </div>
        <div class="people-copy">
          <strong part="heading"></strong>
          <small part="caption"></small>
        </div>
      </div>
      <div class="people-details" id="details" part="details" hidden><slot name="details"></slot></div>
    `;
    applyStyles(this.shadowRoot, groupSheet, GROUP_CSS);

    this._moreBtn = this.shadowRoot.querySelector('.more-btn');
    this._detailsEl = this.shadowRoot.querySelector('.people-details');
    this._moreBtn.addEventListener('click', () => {
      this.expanded = !this.expanded;
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['heading', 'caption', 'overflow', 'expanded']) upgradeProperty(this, p);
    this._sync();
  }

  attributeChangedCallback() { this._sync(); }

  _sync() {
    if (!this._moreBtn) return;
    this.shadowRoot.querySelector('.people-copy strong').textContent = this.getAttribute('heading') || 'Made together.';
    this.shadowRoot.querySelector('.people-copy small').textContent = this.getAttribute('caption') || '';
    const over = Number(this.getAttribute('overflow'));
    this._moreBtn.hidden = !(over > 0);
    this._moreBtn.textContent = `+${over}`;
    this._moreBtn.setAttribute('aria-label', `Show ${over} more team members`);
    const exp = this.expanded;
    this._moreBtn.setAttribute('aria-expanded', String(exp));
    this._detailsEl.hidden = !exp;
  }

  get expanded() { return this.hasAttribute('expanded'); }
  set expanded(val) { val ? this.setAttribute('expanded', '') : this.removeAttribute('expanded'); }
}

export function defineAvatar(tagName = 'sil-avatar') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilAvatar);
  }
}

export function defineAvatarGroup(tagName = 'sil-avatar-group') {
  defineAvatar();
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilAvatarGroup);
  }
}

defineAttributeProperties(SilAvatar, {
  "name": {
    "attribute": "name",
    "type": "string"
  },
  "initials": {
    "attribute": "initials",
    "type": "string"
  },
  "src": {
    "attribute": "src",
    "type": "string"
  },
  "tone": {
    "attribute": "tone",
    "type": "string"
  }
});
defineAttributeProperties(SilAvatarGroup, {
  "heading": {
    "attribute": "heading",
    "type": "string"
  },
  "caption": {
    "attribute": "caption",
    "type": "string"
  },
  "overflow": {
    "attribute": "overflow",
    "type": "string"
  }
});
