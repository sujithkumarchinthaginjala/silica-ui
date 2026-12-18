import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-footer.js
 * @description Standalone Silica UI Editorial & Utility Footer (<sil-footer>) Web Component (Study 09).
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/spatial-glass.js';

const FOOTER_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: block;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .silica-footer {
    padding: 26px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: 20px 5px 20px 20px;
    box-sizing: border-box;
  }

  .footer-intro {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    align-items: flex-start;
  }

  .footer-intro h4 {
    font-size: 28px;
    line-height: 1.15;
    letter-spacing: -1px;
    font-weight: 500;
    margin: 0;
    max-width: 260px;
    color: var(--sil-text);
  }

  .top-btn {
    min-height: 36px;
    padding: 0 12px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 4px 10px 4px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 550 11px var(--sil-font-family-sans);
    cursor: pointer;
    flex-shrink: 0;
  }

  .top-btn:hover { background: var(--sil-accent-soft); border-color: var(--sil-muted); }
  .top-btn:focus-visible { outline: 2px solid var(--sil-focus); outline-offset: 2px; }

  .footer-links {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    margin: 26px 0;
  }

  .footer-links ::slotted(a),
  .footer-links a {
    color: var(--sil-muted);
    text-decoration: none;
    font-size: 11px;
  }

  .footer-links a:hover { text-decoration: underline; color: var(--sil-text); }

  .footer-wordmark {
    font-size: clamp(52px, 9vw, 104px);
    line-height: 1;
    letter-spacing: -0.075em;
    font-weight: 500;
    padding: 16px 0;
    color: var(--sil-text);
    border-top: 1px solid var(--sil-line);
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }

  .footer-wordmark span {
    font-size: 10px;
    letter-spacing: 0.4px;
    color: var(--sil-muted);
    padding-bottom: 9px;
    font-weight: 400;
  }

  .footer-meta {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    border-top: 1px solid var(--sil-line);
    padding-top: 16px;
    font-size: 10px;
    color: var(--sil-muted);
  }

  @media (max-width: 600px) {
    .silica-footer { padding: 20px; }
    .footer-intro h4 { font-size: 24px; }
  }
`;

const sheet = createSheet(FOOTER_CSS);

export class SilFooter extends HTMLElementBase {
  static get observedAttributes() {
    return ['headline', 'wordmark', 'tagline', 'copyright', 'note', 'top-label'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, sheet, FOOTER_CSS);
    this.shadowRoot.innerHTML = `
      <footer class="silica-footer" part="footer">
        <div class="footer-intro">
          <h4 part="headline"></h4>
          <button type="button" class="top-btn" part="top-button"></button>
        </div>
        <nav class="footer-links" part="links" aria-label="Footer navigation"><slot></slot></nav>
        <div class="footer-wordmark" part="wordmark">
          <strong class="wm-text"></strong>
          <span class="wm-tag"></span>
        </div>
        <div class="footer-meta" part="meta">
          <span class="meta-copy"></span>
          <span class="meta-note"></span>
        </div>
      </footer>
    `;

    this._topBtn = this.shadowRoot.querySelector('.top-btn');
    this._topBtn.addEventListener('click', () => {
      const ev = new CustomEvent('sil-footer-top', { bubbles: true, composed: true, cancelable: true });
      if (this.dispatchEvent(ev) && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['headline', 'wordmark', 'tagline', 'copyright', 'note', 'topLabel']) upgradeProperty(this, p);
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelector('h4').textContent = this.getAttribute('headline') || 'Room for your next good idea.';
    this._topBtn.textContent = this.getAttribute('top-label') || 'Back to top ↗';
    this.shadowRoot.querySelector('.wm-text').textContent = this.getAttribute('wordmark') || 'silica';
    this.shadowRoot.querySelector('.wm-tag').textContent = this.getAttribute('tagline') || 'SHAPED FOR EVERYDAY WORK';
    this.shadowRoot.querySelector('.meta-copy').textContent = this.getAttribute('copyright') || '© 2026 Silica UI';
    this.shadowRoot.querySelector('.meta-note').textContent = this.getAttribute('note') || 'Silica Component System';
  }
}

export function defineFooter(tagName = 'sil-footer') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilFooter);
  }
}

defineAttributeProperties(SilFooter, {
  "headline": {
    "attribute": "headline",
    "type": "string"
  },
  "wordmark": {
    "attribute": "wordmark",
    "type": "string"
  },
  "tagline": {
    "attribute": "tagline",
    "type": "string"
  },
  "copyright": {
    "attribute": "copyright",
    "type": "string"
  },
  "note": {
    "attribute": "note",
    "type": "string"
  },
  "topLabel": {
    "attribute": "top-label",
    "type": "string"
  }
});
