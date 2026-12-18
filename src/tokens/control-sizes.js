// Shared sizing contract consuming Tier 2 semantic tokens (Silica / Contour scale: 36 / 44 / 52 px).
export const controlSizes = /* css */ `
  :host {
    --_sil-height: var(--sil-control-height-md, var(--sil-raw-height-md));
    --_sil-font-size: var(--sil-font-size-md);
    --_sil-radius: var(--sil-radius-md);
    --_sil-pad-x: var(--sil-space-sm);
    --_sil-field-pad-x: var(--sil-space-3);
    --_sil-icon-size: var(--sil-icon-size-md);
  }
  :host([size="sm"]) {
    --_sil-height: var(--sil-control-height-sm, var(--sil-raw-height-sm));
    --_sil-font-size: var(--sil-font-size-sm);
    --_sil-radius: var(--sil-radius-sm);
    --_sil-pad-x: var(--sil-space-3);
    --_sil-field-pad-x: var(--sil-space-3);
    --_sil-icon-size: var(--sil-icon-size-sm);
  }
  :host([size="lg"]) {
    --_sil-height: var(--sil-control-height-lg, var(--sil-raw-height-lg));
    --_sil-font-size: var(--sil-font-size-lg);
    --_sil-radius: var(--sil-radius-lg);
    --_sil-pad-x: 20px;
    --_sil-field-pad-x: var(--sil-space-sm);
    --_sil-icon-size: var(--sil-icon-size-lg);
  }
`;
