import { defineAttributeProperties } from '../utils/attribute-properties.js';
/**
 * @file ui-menu.js
 * @description Standalone Silica UI Option & Tree Menu (<sil-menu>) Web Component.
 * Supports:
 *   - mode="menu" (default): triggered raised-contour option/action menu with cascading nested submenus,
 *     shortcuts, checkbox items, separators, headings, danger actions, and full keyboard navigation.
 *   - mode="tree": inline matte expandable tree menu with guide lines, chevron rotation, icons,
 *     badges/shortcuts, active selection, and full WAI-ARIA tree keyboard navigation.
 */

import {
  HTMLElementBase,
  isBrowser,
  upgradeProperty,
  createSheet,
  applyStyles,
  SPATIAL_GLASS_TOKENS
} from '../utils/core-dom.js';
import { renderIconSvg } from '../utils/icons.js';

const MENU_CSS = /* css */ `
  ${SPATIAL_GLASS_TOKENS}
  :host {
    display: inline-block;
    position: relative;
    max-width: 100%;
    font-family: var(--sil-font-family-sans);
    color: var(--sil-text);
  }

  :host([mode="tree"]) {
    display: block;
    width: 100%;
  }

  /* Trigger button (menu mode) */
  .menu-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 36px;
    padding: 0 14px;
    border: 1px solid var(--sil-line);
    border-radius: 10px 3px 10px 3px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font: 500 12.5px/1 var(--sil-font-family-sans);
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
      color 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .menu-trigger:hover:not(:disabled) {
    background: var(--sil-canvas);
    border-color: var(--sil-muted);
  }

  .menu-trigger[aria-expanded="true"] {
    background: var(--sil-accent-soft);
    border-color: var(--sil-accent);
    color: var(--sil-accent);
  }

  .menu-trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: 2px;
  }

  .menu-trigger:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .trigger-chevron {
    display: inline-flex;
    width: 13px;
    height: 13px;
    color: var(--sil-muted);
    transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .menu-trigger[aria-expanded="true"] .trigger-chevron {
    color: currentColor;
    transform: rotate(180deg);
  }

  /* Raised contour floating menu panel (overlay hierarchy) */
  .menu-panel {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    z-index: 60;
    min-width: 210px;
    max-width: min(320px, calc(100vw - 24px));
    padding: 5px;
    border: 1px solid var(--sil-overlay-edge, var(--sil-line));
    border-radius: 13px 4px 13px 4px;
    background: var(--sil-raised, var(--sil-surface));
    box-shadow: inset 0 1px 0 var(--sil-overlay-lip, rgba(255, 255, 255, 0.5)),
      var(--sil-overlay-shadow, 0 10px 26px rgba(0, 0, 0, 0.14));
    box-sizing: border-box;
    transform-origin: top left;
    transition: opacity 150ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  :host([align="end"]) .menu-panel {
    left: auto;
    right: 0;
    transform-origin: top right;
  }

  .menu-panel[hidden] {
    display: none;
  }

  .menu-panel.submenu-panel {
    top: -5px;
    left: calc(100% + 6px);
    z-index: 65;
    transform-origin: top left;
  }

  .menu-panel.submenu-panel.flip-left {
    left: auto;
    right: calc(100% + 6px);
    transform-origin: top right;
  }

  .menu-group-label {
    padding: 6px 9px 4px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sil-muted);
    user-select: none;
  }

  .menu-sep {
    height: 1px;
    margin: 4px 6px;
    background: var(--sil-line);
    border: 0;
  }

  .menu-item-wrap {
    position: relative;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 32px;
    padding: 6px 9px;
    border: 0;
    border-radius: 8px 2px 8px 2px;
    background: transparent;
    color: var(--sil-text);
    font: 500 12.5px/1.25 var(--sil-font-family-sans);
    text-align: left;
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 120ms cubic-bezier(0.16, 1, 0.3, 1),
      color 120ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .menu-item:hover:not(:disabled),
  .menu-item:focus-visible:not(:disabled),
  .menu-item[aria-expanded="true"] {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
    outline: none;
  }

  .menu-item.danger {
    color: var(--sil-danger, #9e3446);
  }

  .menu-item.danger:hover:not(:disabled),
  .menu-item.danger:focus-visible:not(:disabled) {
    background: var(--sil-danger-soft, rgba(158, 52, 70, 0.1));
    color: var(--sil-danger, #9e3446);
  }

  .menu-item:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  .item-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    opacity: 0.85;
  }

  .item-icon svg {
    width: 14px;
    height: 14px;
    display: block;
  }

  .item-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    color: var(--sil-accent);
  }

  .item-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .item-shortcut {
    font: 500 10.5px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--sil-muted);
    letter-spacing: 0.02em;
    flex-shrink: 0;
  }

  .item-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 6px;
    border-radius: 6px 2px 6px 2px;
    background: var(--sil-canvas);
    color: var(--sil-muted);
    font-size: 10px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .item-caret {
    display: inline-flex;
    width: 13px;
    height: 13px;
    color: var(--sil-muted);
    flex-shrink: 0;
    transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* Inline matte Tree mode */
  .tree-shell {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--sil-line);
    border-radius: 14px 4px 14px 4px;
    background: var(--sil-surface);
    box-sizing: border-box;
  }

  .tree-heading {
    margin: 0 0 6px;
    padding: 2px 8px 6px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--sil-muted);
    border-bottom: 1px solid var(--sil-line);
  }

  .tree-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .tree-children {
    margin: 2px 0 2px 15px;
    padding: 0 0 0 10px;
    list-style: none;
    border-left: 1px solid var(--sil-line);
  }

  .tree-children[hidden] {
    display: none;
  }

  .tree-row {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    min-height: 30px;
    padding: 5px 8px;
    border: 0;
    border-radius: 8px 2px 8px 2px;
    background: transparent;
    color: var(--sil-text);
    font: 500 12.5px/1.25 var(--sil-font-family-sans);
    text-align: left;
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 120ms cubic-bezier(0.16, 1, 0.3, 1),
      color 120ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .tree-row:hover:not(:disabled) {
    background: var(--sil-canvas);
  }

  .tree-row[aria-selected="true"] {
    background: var(--sil-accent-soft);
    color: var(--sil-accent);
    font-weight: 600;
  }

  .tree-row:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: -2px;
  }

  .tree-row.danger {
    color: var(--sil-danger, #9e3446);
  }

  .tree-row:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  .tree-caret {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 13px;
    color: var(--sil-muted);
    flex-shrink: 0;
    transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .tree-row[aria-expanded="true"] .tree-caret {
    transform: rotate(90deg);
  }

  .tree-spacer {
    width: 13px;
    flex-shrink: 0;
  }

  .slot-wrap {
    display: contents;
  }

  @media (prefers-reduced-motion: reduce) {
    .menu-trigger,
    .trigger-chevron,
    .menu-panel,
    .menu-item,
    .item-caret,
    .tree-row,
    .tree-caret {
      transition: none;
    }
  }
`;

const menuSheet = createSheet(MENU_CSS);

function itemKey(item, fallbackPath) {
  return String(item.value ?? item.id ?? item.label ?? fallbackPath);
}

export class SilMenu extends HTMLElementBase {
  static get observedAttributes() {
    return ['mode', 'label', 'heading', 'value', 'open', 'align', 'items', 'disabled', 'aria-label'];
  }

  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    this._itemsProp = [];
    this._expandedSet = new Set();
    this._isOpen = false;
    this._openSubmenus = new Set();
    this._onDocPointerDown = (e) => this._handleDocPointerDown(e);
    this._onDocKeyDown = (e) => this._handleDocKeyDown(e);
    this._root = document.createElement('div');
    this._root.className = 'menu-root';
    this.shadowRoot.appendChild(this._root);
    applyStyles(this.shadowRoot, menuSheet, MENU_CSS);
  }

  connectedCallback() {
    if (!isBrowser) return;
    for (const p of ['mode', 'label', 'heading', 'value', 'open', 'align', 'items', 'disabled']) {
      upgradeProperty(this, p);
    }
    this._seedExpanded(this._getItems(), []);
    this._isOpen = this.hasAttribute('open');
    this._render();
    if (this._isOpen && this.mode === 'menu') this._attachDocListeners();
  }

  disconnectedCallback() {
    this._detachDocListeners();
    this._isOpen = false;
    this._openSubmenus.clear();
  }

  attributeChangedCallback(name) {
    if (!isBrowser || !this._root) return;
    if (name === 'items') {
      try {
        const parsed = JSON.parse(this.getAttribute('items') || '[]');
        if (Array.isArray(parsed)) {
          this._itemsProp = parsed;
          this._seedExpanded(parsed, []);
        }
      } catch { /* ignore invalid JSON */ }
    } else if (name === 'open') {
      const next = this.hasAttribute('open');
      if (next !== this._isOpen) {
        this._isOpen = next;
        if (next && this.mode === 'menu') this._attachDocListeners();
        else this._detachDocListeners();
      }
    }
    this._render();
  }

  _getItems() {
    return Array.isArray(this._itemsProp) ? this._itemsProp : [];
  }

  _seedExpanded(items, prefix) {
    items.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const path = [...prefix, itemKey(item, `${prefix.join('.')}-${idx}`)];
      const key = path.join('/');
      if (item.expanded) this._expandedSet.add(key);
      if (Array.isArray(item.children)) this._seedExpanded(item.children, path);
    });
  }

  _attachDocListeners() {
    document.addEventListener('pointerdown', this._onDocPointerDown);
    document.addEventListener('keydown', this._onDocKeyDown);
  }

  _detachDocListeners() {
    document.removeEventListener('pointerdown', this._onDocPointerDown);
    document.removeEventListener('keydown', this._onDocKeyDown);
  }

  _handleDocPointerDown(e) {
    if (!this._isOpen) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(this)) this.close();
  }

  _handleDocKeyDown(e) {
    if (!this._isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
      this._triggerBtn?.focus();
    }
  }

  show() {
    if (this.disabled || this.mode !== 'menu' || this._isOpen) return;
    this._isOpen = true;
    this.setAttribute('open', '');
    this._attachDocListeners();
    this._render();
    this.dispatchEvent(new CustomEvent('sil-menu-open-change', {
      bubbles: true,
      composed: true,
      detail: { open: true }
    }));
  }

  close() {
    if (!this._isOpen && !this.hasAttribute('open')) return;
    this._isOpen = false;
    this._openSubmenus.clear();
    this.removeAttribute('open');
    this._detachDocListeners();
    this._render();
    this.dispatchEvent(new CustomEvent('sil-menu-open-change', {
      bubbles: true,
      composed: true,
      detail: { open: false }
    }));
  }

  toggle() {
    if (this._isOpen) this.close();
    else this.show();
  }

  _iconEl(name, cls = 'item-icon') {
    const svg = renderIconSvg(name, { size: 14 });
    if (!svg) return null;
    const span = document.createElement('span');
    span.className = cls;
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = svg;
    return span;
  }

  _emitSelect(item, pathArr) {
    const val = itemKey(item, pathArr.join('/'));
    if (item.type === 'checkbox') {
      item.checked = !item.checked;
    }
    this.setAttribute('value', val);
    this.dispatchEvent(new CustomEvent('sil-menu-select', {
      bubbles: true,
      composed: true,
      detail: {
        value: val,
        label: item.label || val,
        path: pathArr,
        checked: item.type === 'checkbox' ? Boolean(item.checked) : undefined,
        item
      }
    }));
    if (this.mode === 'menu' && item.type !== 'checkbox') {
      this.close();
      this._triggerBtn?.focus();
    } else {
      this._render();
    }
  }

  _render() {
    if (!this._root) return;
    this._root.replaceChildren();
    if (this.mode === 'tree') {
      this._renderTree();
    } else {
      this._renderDropdownMenu();
    }
  }

  _renderDropdownMenu() {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'menu-trigger';
    trigger.setAttribute('part', 'trigger');
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', String(this._isOpen));
    trigger.disabled = this.disabled;

    const slot = document.createElement('slot');
    slot.name = 'trigger';
    const fallbackLabel = document.createElement('span');
    fallbackLabel.textContent = this.label;
    const chev = this._iconEl('chevron-down', 'trigger-chevron');
    slot.appendChild(fallbackLabel);
    trigger.appendChild(slot);
    if (chev) trigger.appendChild(chev);

    trigger.addEventListener('click', () => this.toggle());
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && !this._isOpen) {
        e.preventDefault();
        this.show();
        const first = this._root.querySelector('.menu-panel:not([hidden]) .menu-item:not(:disabled)');
        first?.focus();
      }
    });
    this._triggerBtn = trigger;
    this._root.appendChild(trigger);

    const panel = this._buildMenuPanel(this._getItems(), [], false);
    panel.hidden = !this._isOpen;
    this._root.appendChild(panel);
  }

  _buildMenuPanel(items, prefixPath, isSubmenu) {
    const panel = document.createElement('div');
    panel.className = isSubmenu ? 'menu-panel submenu-panel' : 'menu-panel';
    panel.setAttribute('role', 'menu');
    panel.setAttribute('part', isSubmenu ? 'submenu' : 'panel');
    if (this.getAttribute('aria-label')) {
      panel.setAttribute('aria-label', this.getAttribute('aria-label'));
    }

    items.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      if (item.type === 'separator') {
        const sep = document.createElement('hr');
        sep.className = 'menu-sep';
        sep.setAttribute('role', 'separator');
        panel.appendChild(sep);
        return;
      }
      if (item.type === 'label') {
        const lbl = document.createElement('div');
        lbl.className = 'menu-group-label';
        lbl.setAttribute('role', 'presentation');
        lbl.textContent = item.label || '';
        panel.appendChild(lbl);
        return;
      }

      const key = itemKey(item, `${prefixPath.join('.')}-${idx}`);
      const pathArr = [...prefixPath, key];
      const pathKey = pathArr.join('/');
      const hasChildren = Array.isArray(item.children) && item.children.length > 0;

      const wrap = document.createElement('div');
      wrap.className = 'menu-item-wrap';
      wrap.setAttribute('role', 'none');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = item.danger ? 'menu-item danger' : 'menu-item';
      btn.setAttribute('role', item.type === 'checkbox' ? 'menuitemcheckbox' : 'menuitem');
      btn.setAttribute('part', 'item');
      btn.setAttribute('data-item-key', pathKey);
      btn.disabled = Boolean(item.disabled);
      if (item.type === 'checkbox') {
        btn.setAttribute('aria-checked', String(Boolean(item.checked)));
        const chk = document.createElement('span');
        chk.className = 'item-check';
        chk.setAttribute('aria-hidden', 'true');
        if (item.checked) chk.innerHTML = renderIconSvg('check', { size: 13 });
        btn.appendChild(chk);
      } else if (item.icon) {
        const ic = this._iconEl(item.icon);
        if (ic) btn.appendChild(ic);
      }

      const text = document.createElement('span');
      text.className = 'item-label';
      text.textContent = item.label || key;
      btn.appendChild(text);

      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = 'item-badge';
        badge.textContent = String(item.badge);
        btn.appendChild(badge);
      } else if (item.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'item-shortcut';
        sc.textContent = String(item.shortcut);
        btn.appendChild(sc);
      }

      let subPanel = null;
      if (hasChildren) {
        btn.setAttribute('aria-haspopup', 'menu');
        const subOpen = this._openSubmenus.has(pathKey);
        btn.setAttribute('aria-expanded', String(subOpen));
        const caret = this._iconEl('chevron-right', 'item-caret');
        if (caret) btn.appendChild(caret);

        subPanel = this._buildMenuPanel(item.children, pathArr, true);
        subPanel.hidden = !subOpen;

        const openSub = () => {
          // Close sibling submenus at the same level
          const prefix = prefixPath.join('/');
          for (const k of [...this._openSubmenus]) {
            const kParent = k.includes('/') ? k.slice(0, k.lastIndexOf('/')) : '';
            if (kParent === prefix && k !== pathKey) this._openSubmenus.delete(k);
          }
          this._openSubmenus.add(pathKey);
          subPanel.hidden = false;
          btn.setAttribute('aria-expanded', 'true');
          // Flip left if overflowing viewport right edge
          const rect = subPanel.getBoundingClientRect();
          if (rect.right > window.innerWidth - 8) subPanel.classList.add('flip-left');
          else subPanel.classList.remove('flip-left');
        };

        wrap.addEventListener('pointerenter', () => { if (!item.disabled) openSub(); });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (subPanel.hidden) openSub();
          else {
            this._openSubmenus.delete(pathKey);
            subPanel.hidden = true;
            btn.setAttribute('aria-expanded', 'false');
          }
        });
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
            openSub();
            subPanel.querySelector('.menu-item:not(:disabled)')?.focus();
          }
        });
      } else {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this._emitSelect(item, pathArr);
        });
      }

      btn.addEventListener('keydown', (e) => {
        const directBtns = [...panel.children]
          .filter((el) => el.classList.contains('menu-item-wrap'))
          .map((el) => el.querySelector(':scope > .menu-item'))
          .filter((b) => b && !b.disabled);
        const curIdx = directBtns.indexOf(btn);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          directBtns[(curIdx + 1) % directBtns.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          directBtns[(curIdx - 1 + directBtns.length) % directBtns.length]?.focus();
        } else if (e.key === 'ArrowLeft' && isSubmenu) {
          e.preventDefault();
          e.stopPropagation();
          this._openSubmenus.delete(prefixPath.join('/'));
          panel.hidden = true;
          const parentBtn = this._root.querySelector(`[data-item-key="${CSS.escape(prefixPath.join('/'))}"]`);
          parentBtn?.setAttribute('aria-expanded', 'false');
          parentBtn?.focus();
        }
      });

      wrap.appendChild(btn);
      if (subPanel) wrap.appendChild(subPanel);
      panel.appendChild(wrap);
    });

    return panel;
  }

  _renderTree() {
    const shell = document.createElement('div');
    shell.className = 'tree-shell';
    shell.setAttribute('part', 'tree-shell');

    if (this.heading) {
      const h = document.createElement('div');
      h.className = 'tree-heading';
      h.setAttribute('part', 'heading');
      h.textContent = this.heading;
      shell.appendChild(h);
    }

    const ul = this._buildTreeList(this._getItems(), [], false);
    ul.setAttribute('role', 'tree');
    ul.setAttribute('aria-label', this.getAttribute('aria-label') || this.heading || 'Tree menu');
    shell.appendChild(ul);
    this._root.appendChild(shell);
  }

  _buildTreeList(items, prefixPath, isGroup) {
    const ul = document.createElement('ul');
    ul.className = isGroup ? 'tree-children' : 'tree-list';
    if (isGroup) ul.setAttribute('role', 'group');

    const activeValue = this.getAttribute('value') || '';

    items.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      if (item.type === 'separator') {
        const sep = document.createElement('hr');
        sep.className = 'menu-sep';
        sep.setAttribute('role', 'separator');
        ul.appendChild(sep);
        return;
      }

      const key = itemKey(item, `${prefixPath.join('.')}-${idx}`);
      const pathArr = [...prefixPath, key];
      const pathKey = pathArr.join('/');
      const hasChildren = Array.isArray(item.children) && item.children.length > 0;
      const expanded = hasChildren && this._expandedSet.has(pathKey);
      const isSelected = activeValue === key || activeValue === pathKey;

      const li = document.createElement('li');
      li.setAttribute('role', 'none');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = item.danger ? 'tree-row danger' : 'tree-row';
      btn.setAttribute('role', 'treeitem');
      btn.setAttribute('part', isSelected ? 'treeitem active' : 'treeitem');
      btn.setAttribute('data-tree-key', pathKey);
      btn.setAttribute('aria-selected', String(isSelected));
      if (hasChildren) btn.setAttribute('aria-expanded', String(expanded));
      btn.disabled = Boolean(item.disabled);

      if (hasChildren) {
        const caret = this._iconEl('chevron-right', 'tree-caret');
        if (caret) btn.appendChild(caret);
      } else {
        const spacer = document.createElement('span');
        spacer.className = 'tree-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        btn.appendChild(spacer);
      }

      const iconName = item.icon || (hasChildren ? 'folder' : '');
      if (iconName) {
        const ic = this._iconEl(iconName);
        if (ic) btn.appendChild(ic);
      }

      const text = document.createElement('span');
      text.className = 'item-label';
      text.textContent = item.label || key;
      btn.appendChild(text);

      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = 'item-badge';
        badge.textContent = String(item.badge);
        btn.appendChild(badge);
      } else if (item.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'item-shortcut';
        sc.textContent = String(item.shortcut);
        btn.appendChild(sc);
      }

      const toggleNode = (force) => {
        const next = typeof force === 'boolean' ? force : !this._expandedSet.has(pathKey);
        if (next) this._expandedSet.add(pathKey);
        else this._expandedSet.delete(pathKey);
        this.dispatchEvent(new CustomEvent('sil-menu-toggle', {
          bubbles: true,
          composed: true,
          detail: { value: key, expanded: next, path: pathArr }
        }));
        this._render();
        this._root.querySelector(`[data-tree-key="${CSS.escape(pathKey)}"]`)?.focus();
      };

      btn.addEventListener('click', () => {
        if (hasChildren) toggleNode();
        this._emitSelect(item, pathArr);
      });

      btn.addEventListener('keydown', (e) => {
        const visibleRows = [...this._root.querySelectorAll('.tree-row:not(:disabled)')].filter((el) => el.offsetParent !== null);
        const cur = visibleRows.indexOf(btn);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          visibleRows[Math.min(cur + 1, visibleRows.length - 1)]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          visibleRows[Math.max(cur - 1, 0)]?.focus();
        } else if (e.key === 'ArrowRight' && hasChildren) {
          e.preventDefault();
          if (!this._expandedSet.has(pathKey)) toggleNode(true);
          else {
            const firstChild = li.querySelector('.tree-children .tree-row:not(:disabled)');
            firstChild?.focus();
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (hasChildren && this._expandedSet.has(pathKey)) {
            toggleNode(false);
          } else if (prefixPath.length) {
            const parentKey = prefixPath.join('/');
            this._root.querySelector(`[data-tree-key="${CSS.escape(parentKey)}"]`)?.focus();
          }
        } else if (e.key === 'Home') {
          e.preventDefault();
          visibleRows[0]?.focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          visibleRows[visibleRows.length - 1]?.focus();
        }
      });

      li.appendChild(btn);

      if (hasChildren) {
        const childList = this._buildTreeList(item.children, pathArr, true);
        childList.hidden = !expanded;
        li.appendChild(childList);
      }

      ul.appendChild(li);
    });

    return ul;
  }

  get mode() { return this.getAttribute('mode') === 'tree' ? 'tree' : 'menu'; }
  set mode(val) {
    if (val === 'tree') this.setAttribute('mode', 'tree');
    else this.removeAttribute('mode');
  }

  get label() { return this.getAttribute('label') || 'Options'; }
  set label(val) {
    if (val == null || val === '') this.removeAttribute('label');
    else this.setAttribute('label', String(val));
  }

  get heading() { return this.getAttribute('heading') || ''; }
  set heading(val) {
    if (val == null || val === '') this.removeAttribute('heading');
    else this.setAttribute('heading', String(val));
  }

  get value() { return this.getAttribute('value') || ''; }
  set value(val) {
    if (val == null || val === '') this.removeAttribute('value');
    else this.setAttribute('value', String(val));
  }

  get align() { return this.getAttribute('align') === 'end' ? 'end' : 'start'; }
  set align(val) {
    if (val === 'end') this.setAttribute('align', 'end');
    else this.removeAttribute('align');
  }

  get open() { return this._isOpen; }
  set open(val) {
    if (val) this.show();
    else this.close();
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  get items() { return this._getItems(); }
  set items(val) {
    this._itemsProp = Array.isArray(val) ? val : [];
    this._seedExpanded(this._itemsProp, []);
    this._render();
  }
}

export function defineMenu(tagName = 'sil-menu') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SilMenu);
  }
}

defineAttributeProperties(SilMenu, {
  "mode": { "attribute": "mode", "type": "string" },
  "label": { "attribute": "label", "type": "string" },
  "heading": { "attribute": "heading", "type": "string" },
  "value": { "attribute": "value", "type": "string" },
  "align": { "attribute": "align", "type": "string" },
  "open": { "attribute": "open", "type": "boolean" },
  "disabled": { "attribute": "disabled", "type": "boolean" }
});
