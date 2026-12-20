import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-navigation-menu.js
 * @description Standalone Silica UI Composable Navigation Menu (<sil-navigation-menu>,
 * <sil-navigation-item>, <sil-navigation-link>) Web Component (Study 13).
 * Minimal architectural navigation header with optional brand/actions slots, clean borderless
 * triggers (no bottom accent bar), and split-hairline raised-contour dropdown viewports.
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
import { defineIcon } from '../primitives/ui-icon.js';
import { sanitizeUrl } from '../utils/url-policy.js';

const NAV_MENU_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  ${RAISED_CONTOUR_CSS}
  :host {
    display: block;
    position: relative;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  .nav-shell {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    padding: 7px 12px;
    background: var(--sil-surface);
    border: 1px solid var(--sil-line);
    border-radius: 14px 5px 14px 5px;
    box-sizing: border-box;
  }

  .nav-lead {
    display: inline-flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex-wrap: wrap;
  }

  .nav-brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--sil-text);
    text-decoration: none;
    white-space: nowrap;
    padding: 4px 6px 4px 2px;
    border-radius: 7px 2px 7px 2px;
  }

  .nav-brand[hidden],
  .nav-actions[hidden],
  .nav-viewport[hidden],
  .nav-indicator[hidden] {
    display: none;
  }

  .nav-brand:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .nav-brand-dot {
    width: 8px;
    height: 8px;
    border-radius: 3px 1px 3px 1px;
    background: var(--sil-accent);
    flex-shrink: 0;
  }

  .nav-list {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .nav-trigger {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 32px;
    padding: 6px 10px;
    border: 1px solid transparent;
    border-radius: 9px 3px 9px 3px;
    background: transparent;
    color: var(--sil-muted);
    font: 550 12px/1 var(--sil-font-family-sans);
    text-decoration: none;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
    box-sizing: border-box;
  }

  .nav-trigger:hover {
    background: var(--sil-canvas);
    border-color: var(--sil-line);
    color: var(--sil-text);
  }

  .nav-trigger[aria-expanded="true"] {
    background: var(--sil-accent-soft);
    border-color: color-mix(in srgb, var(--sil-accent) 32%, var(--sil-line));
    color: var(--sil-accent);
  }

  .nav-trigger[aria-current="page"],
  .nav-trigger[data-active="true"] {
    color: var(--sil-accent);
    font-weight: 600;
  }

  .nav-trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .nav-chev {
    display: inline-flex;
    color: currentColor;
    opacity: 0.78;
    transition: transform 150ms ease, opacity 150ms ease;
  }

  .nav-trigger[aria-expanded="true"] .nav-chev {
    transform: rotate(180deg);
    opacity: 1;
  }

  .nav-actions {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-inline-start: auto;
  }

  /* Radix-style indicator pointer connecting trigger to raised viewport */
  .nav-indicator {
    position: absolute;
    top: calc(100% + 5px);
    width: 10px;
    height: 10px;
    transform: translateX(-50%) rotate(45deg);
    background: var(--sil-raised);
    border-top: 1px solid var(--sil-overlay-edge);
    border-left: 1px solid var(--sil-overlay-edge);
    z-index: 46;
    pointer-events: none;
    transition: left 160ms ease;
  }

  /* Clean raised-contour viewport sized uniformly across all 4 themes */
  .nav-viewport {
    position: absolute;
    top: calc(100% + 10px);
    left: 0;
    width: min(500px, 100%);
    padding: 10px;
    border-radius: 14px 5px 14px 5px;
    background: var(--sil-raised);
    border: 1px solid var(--sil-overlay-edge);
    box-shadow: var(--sil-overlay-shadow);
    z-index: 45;
    box-sizing: border-box;
    transition: left 160ms ease, width 160ms ease;
  }

  .nav-viewport[data-layout="list"] {
    width: min(312px, 100%);
    padding: 8px;
  }

  /* Seamless split-hairline featured layout */
  .panel-featured {
    display: grid;
    grid-template-columns: minmax(0, 0.84fr) minmax(0, 1.16fr);
    gap: 0;
    align-items: stretch;
  }

  .panel-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
  }

  .panel-list {
    display: grid;
    gap: 3px;
  }

  @media (max-width: 460px) {
    .panel-featured,
    .panel-grid {
      grid-template-columns: 1fr;
    }
  }

  .spotlight-card {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 7px;
    padding: 12px 14px 10px 10px;
    border: 0;
    border-inline-end: 1px solid var(--sil-line);
    border-radius: 8px 0 0 8px;
    background: transparent;
    color: var(--sil-text);
    text-decoration: none;
    text-align: left;
    cursor: pointer;
    font-family: var(--sil-font-family-sans);
    transition: background 130ms ease;
  }

  @media (max-width: 460px) {
    .spotlight-card {
      border-inline-end: 0;
      border-bottom: 1px solid var(--sil-line);
      border-radius: 8px 8px 0 0;
      padding: 10px 10px 12px;
    }
  }

  .spotlight-card:hover {
    background: var(--sil-accent-soft);
  }

  .spotlight-card:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: -2px;
  }

  .spotlight-icon {
    color: var(--sil-accent);
    display: inline-flex;
    align-items: center;
  }

  .spotlight-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--sil-text);
    letter-spacing: -0.01em;
  }

  .spotlight-desc {
    font-size: 11px;
    line-height: 1.5;
    color: var(--sil-muted);
  }

  .panel-links {
    display: grid;
    gap: 2px;
    padding-inline-start: 8px;
    align-content: start;
  }

  @media (max-width: 460px) {
    .panel-links {
      padding-inline-start: 0;
      padding-top: 6px;
    }
  }

  .panel-link {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-radius: 8px 2px 8px 2px;
    background: transparent;
    color: var(--sil-text);
    text-decoration: none;
    text-align: left;
    font-family: var(--sil-font-family-sans);
    cursor: pointer;
    box-sizing: border-box;
    transition: background 120ms ease;
  }

  .panel-link:hover,
  .panel-link[data-active="true"] {
    background: var(--sil-accent-soft);
  }

  .panel-link:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: -2px;
  }

  .panel-link-icon {
    color: var(--sil-muted);
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .panel-link:hover .panel-link-icon,
  .panel-link[data-active="true"] .panel-link-icon {
    color: var(--sil-accent);
  }

  .panel-link-body {
    display: grid;
    gap: 2px;
    min-width: 0;
    flex: 1;
  }

  .panel-link-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .panel-link-title {
    font-size: 12px;
    font-weight: 550;
    line-height: 1.3;
    color: var(--sil-text);
  }

  .panel-link[data-active="true"] .panel-link-title {
    color: var(--sil-accent);
  }

  .panel-link-tag {
    font: 500 10px/1 var(--sil-font-family-mono);
    color: var(--sil-muted);
    white-space: nowrap;
  }

  .panel-link-desc {
    font-size: 11px;
    line-height: 1.45;
    color: var(--sil-muted);
  }

  .slot-store {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .nav-trigger,
    .nav-chev,
    .spotlight-card,
    .panel-link {
      transition: none !important;
    }
  }
`;

const navMenuSheet = createSheet(NAV_MENU_CSS);

const CHILD_DEF_CSS = /* css */ `
  :host {
    display: none;
  }
`;
const childDefSheet = createSheet(CHILD_DEF_CSS);

/**
 * Link entry inside a <sil-navigation-item> submenu panel.
 */
export class SilNavigationLink extends HTMLElementBase {
  static get observedAttributes() {
    return ['title', 'description', 'href', 'value', 'icon', 'badge', 'featured', 'active'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, childDefSheet, CHILD_DEF_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of ['title', 'description', 'href', 'value', 'icon', 'badge', 'featured', 'active']) {
      upgradeProperty(this, prop);
    }
  }

  get featured() { return this.hasAttribute('featured'); }
  set featured(val) { this.toggleAttribute('featured', Boolean(val)); }

  get active() { return this.hasAttribute('active'); }
  set active(val) { this.toggleAttribute('active', Boolean(val)); }
}

/**
 * Top-level item in <sil-navigation-menu> representing a direct link or rich dropdown panel.
 */
export class SilNavigationItem extends HTMLElementBase {
  static get observedAttributes() {
    return ['label', 'value', 'href', 'icon', 'layout', 'active'];
  }

  constructor() {
    super();
    this._linksData = null;
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, childDefSheet, CHILD_DEF_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const prop of ['label', 'value', 'href', 'icon', 'layout', 'active', 'links']) {
      upgradeProperty(this, prop);
    }
  }

  get active() { return this.hasAttribute('active'); }
  set active(val) { this.toggleAttribute('active', Boolean(val)); }

  get links() {
    if (Array.isArray(this._linksData)) return this._linksData;
    return Array.from(this.querySelectorAll(':scope > sil-navigation-link')).map((el) => ({
      title: el.getAttribute('title') || el.textContent.trim(),
      description: el.getAttribute('description') || '',
      href: el.getAttribute('href') || '',
      value: el.getAttribute('value') || el.getAttribute('title') || el.textContent.trim(),
      icon: el.getAttribute('icon') || '',
      badge: el.getAttribute('badge') || '',
      featured: el.hasAttribute('featured'),
      active: el.hasAttribute('active'),
    }));
  }

  set links(val) {
    this._linksData = Array.isArray(val) ? val : null;
    this.closest?.('sil-navigation-menu')?._scheduleRender?.();
  }
}

/**
 * Minimal architectural navigation header with optional brand/actions slots and split-hairline popovers.
 */
export class SilNavigationMenu extends HTMLElementBase {
  static get observedAttributes() {
    return ['label', 'brand', 'brand-href', 'active', 'trigger', 'items'];
  }

  constructor() {
    super();
    this._itemsData = null;
    this._openValue = '';
    this._openedViaHover = false;
    this._closeTimer = null;
    this._observer = null;
    this._renderQueued = false;

    this._onDocPointerDown = (e) => {
      if (!this._openValue) return;
      const path = e.composedPath?.() || [];
      if (!path.includes(this._shell)) {
        this._setOpen('');
      }
    };

    if (!isBrowser) return;

    defineIcon();

    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.innerHTML = `
      <nav class="nav-shell" part="nav" aria-label="Main navigation">
        <div class="nav-lead">
          <slot name="brand">
            <a class="nav-brand" part="brand" data-brand hidden>
              <span class="nav-brand-dot" aria-hidden="true"></span>
              <span data-brand-text></span>
            </a>
          </slot>
          <ul class="nav-list" part="list"></ul>
        </div>
        <div class="nav-actions" part="actions" hidden>
          <slot name="actions"></slot>
        </div>
        <div class="nav-indicator" part="indicator" aria-hidden="true" hidden></div>
        <div class="nav-viewport raised-layer" id="nav-viewport" part="viewport" data-layout="featured" hidden></div>
        <div class="slot-store"><slot></slot></div>
      </nav>
    `;
    applyStyles(this._shadow, navMenuSheet, NAV_MENU_CSS);

    this._shell = this._shadow.querySelector('.nav-shell');
    this._brandEl = this._shadow.querySelector('[data-brand]');
    this._brandText = this._shadow.querySelector('[data-brand-text]');
    this._listEl = this._shadow.querySelector('.nav-list');
    this._actionsWrap = this._shadow.querySelector('.nav-actions');
    this._actionsSlot = this._shadow.querySelector('.nav-actions slot');
    this._indicatorEl = this._shadow.querySelector('.nav-indicator');
    this._viewportEl = this._shadow.querySelector('.nav-viewport');
    this._slotEl = this._shadow.querySelector('.slot-store slot');

    this._slotEl.addEventListener('slotchange', () => this._scheduleRender());
    this._actionsSlot.addEventListener('slotchange', () => {
      this._actionsWrap.hidden = this._actionsSlot.assignedElements({ flatten: true }).length === 0;
    });

    this._shell.addEventListener('mouseleave', () => {
      if (this.trigger === 'hover' && this._openValue) {
        this._closeTimer = setTimeout(() => this._setOpen(''), 140);
      }
    });
    this._shell.addEventListener('mouseenter', () => {
      clearTimeout(this._closeTimer);
    });
    this._shell.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._openValue) {
        e.preventDefault();
        const prev = this._openValue;
        this._setOpen('');
        this._listEl.querySelector(`[data-nav-value="${CSS.escape(prev)}"]`)?.focus();
      }
    });
  }

  connectedCallback() {
    if (!isBrowser) return;
    document.addEventListener('pointerdown', this._onDocPointerDown);
    for (const prop of ['label', 'brand', 'brandHref', 'active', 'trigger', 'items']) {
      upgradeProperty(this, prop);
    }
    this._observer = new MutationObserver(() => this._scheduleRender());
    this._observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['label', 'value', 'href', 'icon', 'badge', 'layout', 'active', 'title', 'description', 'featured'],
    });
    this._render();
  }

  disconnectedCallback() {
    if (!isBrowser) return;
    clearTimeout(this._closeTimer);
    document.removeEventListener('pointerdown', this._onDocPointerDown);
    this._observer?.disconnect();
    this._observer = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !isBrowser || !this._shell) return;
    if (name === 'items' && typeof newVal === 'string') {
      try { this._itemsData = JSON.parse(newVal); } catch { /* ignore */ }
    }
    this._scheduleRender();
  }

  get trigger() {
    return (this.getAttribute('trigger') || 'click').toLowerCase() === 'hover' ? 'hover' : 'click';
  }
  set trigger(val) { this.setAttribute('trigger', val === 'hover' ? 'hover' : 'click'); }

  get active() { return this.getAttribute('active') || ''; }
  set active(val) {
    if (val) this.setAttribute('active', String(val));
    else this.removeAttribute('active');
  }

  get items() { return this._itemsData; }
  set items(val) {
    this._itemsData = Array.isArray(val) ? val : null;
    this._scheduleRender();
  }

  /** Closes any currently open navigation dropdown panel. */
  close() {
    this._setOpen('');
  }

  _scheduleRender() {
    if (!isBrowser || this._renderQueued) return;
    this._renderQueued = true;
    queueMicrotask(() => {
      this._renderQueued = false;
      this._render();
    });
  }

  _resolveItems() {
    if (Array.isArray(this._itemsData)) {
      return this._itemsData.map((item, idx) => ({
        label: item.label || `Item ${idx + 1}`,
        value: item.value || item.label || `item-${idx}`,
        href: item.href || '',
        icon: item.icon || '',
        layout: item.layout || 'featured',
        active: Boolean(item.active),
        links: Array.isArray(item.links) ? item.links : [],
      }));
    }
    return Array.from(this.querySelectorAll(':scope > sil-navigation-item')).map((el, idx) => ({
      label: el.getAttribute('label') || `Item ${idx + 1}`,
      value: el.getAttribute('value') || el.getAttribute('label') || `item-${idx}`,
      href: el.getAttribute('href') || '',
      icon: el.getAttribute('icon') || '',
      layout: el.getAttribute('layout') || 'featured',
      active: el.hasAttribute('active'),
      links: el.links || [],
    }));
  }

  _setOpen(value) {
    const next = value || '';
    if (this._openValue === next) return;
    this._openValue = next;
    this._syncOpenState();
    this.dispatchEvent(new CustomEvent('sil-navigation-open-change', {
      bubbles: true,
      composed: true,
      detail: { openValue: this._openValue }
    }));
  }

  _emitSelect(payload) {
    if (payload.value) this.active = payload.value;
    this._setOpen('');
    this.dispatchEvent(new CustomEvent('sil-navigation-select', {
      bubbles: true,
      composed: true,
      detail: payload
    }));
  }

  _render() {
    if (!this._shell) return;
    this._shell.setAttribute('aria-label', this.getAttribute('label') || 'Main navigation');

    const brand = this.getAttribute('brand') || '';
    const brandHref = sanitizeUrl(this.getAttribute('brand-href') || '', {
      allowedSchemes: ['https:', 'http:', 'mailto:', 'tel:'],
      allowRelative: true,
    });
    this._brandEl.hidden = !brand;
    this._brandText.textContent = brand;
    if (brandHref) this._brandEl.setAttribute('href', brandHref);
    else this._brandEl.removeAttribute('href');

    this._actionsWrap.hidden = this._actionsSlot.assignedElements({ flatten: true }).length === 0;

    const items = this._resolveItems();
    this._resolvedItems = items;
    this._listEl.innerHTML = '';

    items.forEach((item, index) => {
      const li = document.createElement('li');
      const hasMenu = item.links.length > 0;
      const safeItemHref = sanitizeUrl(item.href, {
        allowedSchemes: ['https:', 'http:', 'mailto:', 'tel:'],
        allowRelative: true,
      });
      const isDirectLink = !hasMenu && Boolean(safeItemHref);
      const isActive = item.active || (this.active && (this.active === item.value || item.links.some((l) => (l.value || l.title) === this.active)));

      const ctrl = document.createElement(isDirectLink ? 'a' : 'button');
      ctrl.className = 'nav-trigger';
      ctrl.dataset.navValue = item.value;
      if (isDirectLink) {
        ctrl.href = safeItemHref;
      } else {
        ctrl.type = 'button';
      }
      if (isActive) {
        ctrl.setAttribute('aria-current', 'page');
        ctrl.dataset.active = 'true';
      }

      if (item.icon) {
        const ic = document.createElement('sil-icon');
        ic.setAttribute('name', item.icon);
        ic.setAttribute('size', '13');
        ctrl.appendChild(ic);
      }
      const lbl = document.createElement('span');
      lbl.textContent = item.label;
      ctrl.appendChild(lbl);

      if (hasMenu) {
        ctrl.setAttribute('aria-expanded', String(this._openValue === item.value));
        ctrl.setAttribute('aria-controls', 'nav-viewport');
        const chevWrap = document.createElement('span');
        chevWrap.className = 'nav-chev';
        chevWrap.setAttribute('aria-hidden', 'true');
        const chev = document.createElement('sil-icon');
        chev.setAttribute('name', 'chevron-down');
        chev.setAttribute('size', '11');
        chevWrap.appendChild(chev);
        ctrl.appendChild(chevWrap);

        ctrl.addEventListener('click', () => {
          const sameAndJustHovered = this._openValue === item.value && this._openedViaHover;
          this._openedViaHover = false;
          if (sameAndJustHovered) return;
          this._setOpen(this._openValue === item.value ? '' : item.value);
        });
        ctrl.addEventListener('mouseenter', () => {
          clearTimeout(this._closeTimer);
          if (this.trigger === 'hover' || this._openValue) {
            this._openedViaHover = this._openValue !== item.value;
            this._setOpen(item.value);
            setTimeout(() => { this._openedViaHover = false; }, 240);
          }
        });
        ctrl.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            this._setOpen(item.value);
            this._viewportEl.querySelector('a, button')?.focus();
          }
        });
      } else {
        ctrl.addEventListener('click', (e) => {
          if (!safeItemHref) e.preventDefault();
          this._emitSelect({ value: item.value, label: item.label, title: item.label, href: safeItemHref });
        });
      }

      ctrl.addEventListener('keydown', (e) => {
        const triggers = Array.from(this._listEl.querySelectorAll('.nav-trigger'));
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          triggers[(index + 1) % triggers.length]?.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          triggers[(index - 1 + triggers.length) % triggers.length]?.focus();
        }
      });

      li.appendChild(ctrl);
      this._listEl.appendChild(li);
    });

    this._syncOpenState();
  }

  _buildLinkNode(link) {
    const safeHref = sanitizeUrl(link.href, {
      allowedSchemes: ['https:', 'http:', 'mailto:', 'tel:'],
      allowRelative: true,
    });
    const isAnchor = Boolean(safeHref);
    const node = document.createElement(isAnchor ? 'a' : 'button');
    node.className = 'panel-link';
    if (isAnchor) {
      node.href = safeHref;
    } else {
      node.type = 'button';
    }
    const val = link.value || link.title || '';
    if (link.active || (this.active && this.active === val)) {
      node.dataset.active = 'true';
    }
    node.addEventListener('click', (e) => {
      if (!isAnchor) e.preventDefault();
      this._emitSelect({
        value: val,
        label: link.title || val,
        title: link.title || val,
        href: safeHref
      });
    });

    if (link.icon) {
      const iconBox = document.createElement('span');
      iconBox.className = 'panel-link-icon';
      iconBox.setAttribute('aria-hidden', 'true');
      const ic = document.createElement('sil-icon');
      ic.setAttribute('name', link.icon);
      ic.setAttribute('size', '13');
      iconBox.appendChild(ic);
      node.appendChild(iconBox);
    }

    const body = document.createElement('span');
    body.className = 'panel-link-body';
    const head = document.createElement('span');
    head.className = 'panel-link-head';
    const titleEl = document.createElement('span');
    titleEl.className = 'panel-link-title';
    titleEl.textContent = link.title || val;
    head.appendChild(titleEl);

    if (link.badge) {
      const tag = document.createElement('span');
      tag.className = 'panel-link-tag';
      tag.textContent = link.badge;
      head.appendChild(tag);
    }
    body.appendChild(head);

    if (link.description) {
      const desc = document.createElement('span');
      desc.className = 'panel-link-desc';
      desc.textContent = link.description;
      body.appendChild(desc);
    }
    node.appendChild(body);
    return node;
  }

  _buildSpotlightNode(link) {
    const safeHref = sanitizeUrl(link.href, {
      allowedSchemes: ['https:', 'http:', 'mailto:', 'tel:'],
      allowRelative: true,
    });
    const isAnchor = Boolean(safeHref);
    const node = document.createElement(isAnchor ? 'a' : 'button');
    node.className = 'spotlight-card';
    if (isAnchor) {
      node.href = safeHref;
    } else {
      node.type = 'button';
    }
    const val = link.value || link.title || '';
    node.addEventListener('click', (e) => {
      if (!isAnchor) e.preventDefault();
      this._emitSelect({ value: val, label: link.title || val, title: link.title || val, href: safeHref });
    });

    const iconBox = document.createElement('span');
    iconBox.className = 'spotlight-icon';
    iconBox.setAttribute('aria-hidden', 'true');
    const ic = document.createElement('sil-icon');
    ic.setAttribute('name', link.icon || 'spark');
    ic.setAttribute('size', '15');
    iconBox.appendChild(ic);

    const title = document.createElement('span');
    title.className = 'spotlight-title';
    title.textContent = link.title || val;

    node.append(iconBox, title);
    if (link.description) {
      const desc = document.createElement('span');
      desc.className = 'spotlight-desc';
      desc.textContent = link.description;
      node.appendChild(desc);
    }
    return node;
  }

  _syncOpenState() {
    if (!this._viewportEl || !this._listEl) return;
    const items = this._resolvedItems || [];
    const activeItem = items.find((i) => i.value === this._openValue && i.links.length > 0);

    Array.from(this._listEl.querySelectorAll('.nav-trigger[aria-expanded]')).forEach((btn) => {
      btn.setAttribute('aria-expanded', String(btn.dataset.navValue === this._openValue));
    });

    if (!activeItem) {
      this._viewportEl.hidden = true;
      this._viewportEl.innerHTML = '';
      if (this._indicatorEl) this._indicatorEl.hidden = true;
      return;
    }

    this._viewportEl.innerHTML = '';
    const layout = activeItem.layout || 'featured';
    const featuredLink = activeItem.links.find((l) => l.featured);
    const otherLinks = featuredLink ? activeItem.links.filter((l) => l !== featuredLink) : activeItem.links;
    const effectiveLayout = (layout === 'featured' && featuredLink) ? 'featured' : (layout === 'grid' ? 'grid' : 'list');
    this._viewportEl.dataset.layout = effectiveLayout;

    if (effectiveLayout === 'featured') {
      const wrap = document.createElement('div');
      wrap.className = 'panel-featured';
      wrap.appendChild(this._buildSpotlightNode(featuredLink));
      const rightCol = document.createElement('div');
      rightCol.className = 'panel-links';
      otherLinks.forEach((l) => rightCol.appendChild(this._buildLinkNode(l)));
      wrap.appendChild(rightCol);
      this._viewportEl.appendChild(wrap);
    } else if (effectiveLayout === 'grid') {
      const grid = document.createElement('div');
      grid.className = 'panel-grid';
      activeItem.links.forEach((l) => grid.appendChild(this._buildLinkNode(l)));
      this._viewportEl.appendChild(grid);
    } else {
      const list = document.createElement('div');
      list.className = 'panel-list';
      activeItem.links.forEach((l) => list.appendChild(this._buildLinkNode(l)));
      this._viewportEl.appendChild(list);
    }

    this._viewportEl.hidden = false;

    const activeBtn = this._listEl.querySelector(`[data-nav-value="${CSS.escape(activeItem.value)}"]`);
    if (activeBtn && this._shell) {
      const shellRect = this._shell.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      const shellWidth = shellRect.width;
      const vpWidth = this._viewportEl.offsetWidth || Math.min(500, shellWidth);
      const triggerLeft = btnRect.left - shellRect.left;
      const clampedLeft = Math.max(0, Math.min(triggerLeft, Math.max(0, shellWidth - vpWidth)));
      this._viewportEl.style.left = `${clampedLeft}px`;
      if (this._indicatorEl) {
        this._indicatorEl.style.left = `${triggerLeft + btnRect.width / 2}px`;
        this._indicatorEl.hidden = false;
      }
    }
  }
}

export function defineNavigationLink(tagName = 'sil-navigation-link') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilNavigationLink);
  }
}

export function defineNavigationItem(tagName = 'sil-navigation-item') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilNavigationItem);
  }
}

export function defineNavigationMenu(tagName = 'sil-navigation-menu') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilNavigationMenu);
  }
}

defineAttributeProperties(SilNavigationLink, {
  "title": { "attribute": "title", "type": "string" },
  "description": { "attribute": "description", "type": "string" },
  "href": { "attribute": "href", "type": "string" },
  "value": { "attribute": "value", "type": "string" },
  "icon": { "attribute": "icon", "type": "string" },
  "badge": { "attribute": "badge", "type": "string" }
});

defineAttributeProperties(SilNavigationItem, {
  "label": { "attribute": "label", "type": "string" },
  "value": { "attribute": "value", "type": "string" },
  "href": { "attribute": "href", "type": "string" },
  "icon": { "attribute": "icon", "type": "string" },
  "layout": { "attribute": "layout", "type": "string" }
});

defineAttributeProperties(SilNavigationMenu, {
  "label": { "attribute": "label", "type": "string" },
  "brand": { "attribute": "brand", "type": "string" },
  "brandHref": { "attribute": "brand-href", "type": "string" },
  "active": { "attribute": "active", "type": "string" },
  "trigger": { "attribute": "trigger", "type": "string" }
});
