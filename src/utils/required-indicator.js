/**
 * Shared mandatory-field indicator styles and attribute sync for Silica form controls.
 */

export const REQUIRED_INDICATOR_CSS = /* css */ `
  .req-indicator {
    display: none;
    align-items: center;
    font: 550 9.5px/1.15 var(--sil-font-family-mono, ui-monospace, monospace);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sil-muted);
    border-inline-start: 2px solid var(--sil-accent);
    padding-inline-start: 5px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .req-indicator[data-variant="seam"] {
    border-inline-start: 0;
    padding-inline-start: 0;
    width: 2.5px;
    height: 10px;
    border-radius: 1px;
    background: var(--sil-accent);
    opacity: 0.85;
  }

  :host([required]) .req-indicator:not([hidden]) {
    display: inline-flex;
  }
`;

const HIDDEN_MODES = new Set(['none', 'off', 'false']);
const DEFAULT_MODES = new Set(['', 'tag', 'label', 'badge']);

/**
 * Syncs a control's `.req-indicator` element from its `required` and `required-indicator` attributes.
 * Supported `required-indicator` values:
 * - omitted / "" / "tag" / "label" / "badge": Silica vertical accent-seam tag ("Required")
 * - "seam": compact vertical accent seam bar only (no text)
 * - "none" / "off" / "false": hides the indicator while keeping constraint validation
 * - any other string: renders that custom label in the Silica accent-seam tag
 */
export function syncRequiredIndicator(host, indicatorEl) {
  if (!host || !indicatorEl) return;
  const raw = (host.getAttribute('required-indicator') ?? '').trim();
  const mode = raw.toLowerCase();

  if (!host.hasAttribute('required') || HIDDEN_MODES.has(mode)) {
    indicatorEl.hidden = true;
    indicatorEl.textContent = '';
    indicatorEl.removeAttribute('data-variant');
    return;
  }

  indicatorEl.hidden = false;
  if (mode === 'seam') {
    indicatorEl.dataset.variant = 'seam';
    indicatorEl.textContent = '';
    return;
  }

  indicatorEl.dataset.variant = 'tag';
  indicatorEl.textContent = DEFAULT_MODES.has(mode) ? 'Required' : raw;
}
