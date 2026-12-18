/**
 * Shared matte seam-card and collapsible chrome styles for Silica AI components
 * (`<sil-reasoning>` and `<sil-tool-call>`).
 */

export const AI_SEAM_PANEL_CSS = /* css */ `
  .ai-panel {
    position: relative;
    border: 1px solid var(--sil-line);
    border-inline-start: 2.5px solid var(--_ai-seam, var(--sil-accent));
    border-radius: 12px 4px 12px 4px;
    background: var(--sil-surface);
    color: var(--sil-text);
    font-family: var(--sil-font-family-sans);
    overflow: hidden;
    box-sizing: border-box;
    transition: border-color 150ms ease, background 150ms ease;
  }

  .ai-trigger {
    width: 100%;
    min-height: 40px;
    padding: 9px 12px;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    cursor: pointer;
    text-align: left;
  }

  .ai-trigger:hover {
    background: var(--sil-accent-soft);
  }

  .ai-trigger:focus-visible {
    outline: 2px solid var(--sil-focus);
    outline-offset: -2px;
  }

  .ai-trigger-lead {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
  }

  .ai-icon {
    color: var(--_ai-seam, var(--sil-accent));
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .ai-title {
    font-size: 12px;
    font-weight: 550;
    letter-spacing: -0.01em;
    color: var(--sil-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ai-meta {
    font: 500 10px/1.2 var(--sil-font-family-mono);
    color: var(--sil-muted);
    white-space: nowrap;
    flex-shrink: 0;
  }

  .ai-chevron {
    color: var(--sil-muted);
    flex-shrink: 0;
    display: inline-flex;
    transition: transform 160ms ease;
  }

  .ai-panel[data-open="true"] .ai-chevron {
    transform: rotate(180deg);
  }

  .ai-body {
    border-top: 1px solid var(--sil-line);
    padding: 12px 14px;
    background: var(--sil-canvas);
    font-size: 12px;
    line-height: 1.65;
    color: var(--sil-text);
  }

  .ai-body[hidden] {
    display: none;
  }

  @keyframes sil-ai-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.42; }
  }

  .ai-panel[data-active="true"] .ai-icon {
    animation: sil-ai-pulse 1.5s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .ai-panel,
    .ai-chevron,
    .ai-panel[data-active="true"] .ai-icon {
      transition: none !important;
      animation: none !important;
    }
  }
`;
