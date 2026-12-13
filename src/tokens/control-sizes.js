// Shared sizing contract consuming Tier 2 semantic tokens (Silica / Contour scale: 36 / 44 / 52 px).
export const controlSizes = /* css */ `
  :host {
    --_ui-height: var(--control-height-md);
    --_ui-font-size: var(--font-size-md);
    --_ui-radius: var(--radius-md);
    --_ui-pad-x: var(--space-sm);
    --_ui-field-pad-x: var(--space-3);
    --_ui-icon-size: var(--icon-size-md);
  }
  :host([size="sm"]) {
    --_ui-height: var(--control-height-sm);
    --_ui-font-size: var(--font-size-sm);
    --_ui-radius: var(--radius-sm);
    --_ui-pad-x: var(--space-3);
    --_ui-field-pad-x: var(--space-3);
    --_ui-icon-size: var(--icon-size-sm);
  }
  :host([size="lg"]) {
    --_ui-height: var(--control-height-lg);
    --_ui-font-size: var(--font-size-lg);
    --_ui-radius: var(--radius-lg);
    --_ui-pad-x: 20px;
    --_ui-field-pad-x: var(--space-sm);
    --_ui-icon-size: var(--icon-size-lg);
  }
`;
