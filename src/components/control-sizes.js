// Shared sizing contract. Public tokens inherit from the consuming application.
export const controlSizes = /* css */ `
  :host {
    --_ui-height: var(--ui-control-height-md, 46px);
    --_ui-font-size: var(--ui-control-font-size-md, 0.9rem);
    --_ui-radius: var(--ui-control-radius-md, 11px);
  }
  :host([size="sm"]) {
    --_ui-height: var(--ui-control-height-sm, 38px);
    --_ui-font-size: var(--ui-control-font-size-sm, 0.8rem);
    --_ui-radius: var(--ui-control-radius-sm, 9px);
  }
  :host([size="lg"]) {
    --_ui-height: var(--ui-control-height-lg, 54px);
    --_ui-font-size: var(--ui-control-font-size-lg, 1rem);
    --_ui-radius: var(--ui-control-radius-lg, 12px);
  }
`;
