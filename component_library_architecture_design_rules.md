# Component Library Architecture, Design Rules & Packaging Guide

> **Purpose:** This document defines the hard architectural, visual, accessibility, browser compatibility, and packaging boundaries for our npm component library. Our theme is already established; these rules ensure every component we build remains consistent, composable, accessible, tree-shakeable, and maintainable as the library scales.

---

## 1. Foundational Principles & Book Takeaways

Every rule in this guide is grounded in established UI engineering and design system literature. Keep these core takeaways in mind during design reviews and PRs:

*   **Refactoring UI *(Adam Wathan & Steve Schoger)*:**
    *   **Hierarchy isn't just font size:** Use font weight and color contrast (e.g., muted secondary text) to establish hierarchy rather than relying solely on larger text.
    *   **Start with too much whitespace, then tighten:** Cramped UIs feel broken; generous spacing creates clarity.
    *   **Use shadows and borders intentionally:** Subtle borders (`1px solid`) combined with soft, layered shadows create realistic depth without muddy grays.
    *   **Labels are a last resort:** Don't add redundant labels when the format of the data speaks for itself (e.g., an email address or date).
*   **Practical UI *(Adham Dannaway)*:**
    *   **One primary action per view/section:** Establish a clear button hierarchy (Primary, Secondary, Tertiary/Ghost) so users never hesitate.
    *   **Touch targets & ergonomics:** Interactive elements must be at least `44×44px` (or `48×48px` on mobile) to prevent mis-taps.
    *   **Left-align text & forms:** Avoid center-aligning multi-line body copy or form labels; left alignment creates a strong visual anchor for scanning.
*   **Atomic Design *(Brad Frost)*:**
    *   Build from the bottom up: **Atoms** (Button, Input, Badge) → **Molecules** (SearchField, FormRow) → **Organisms** (Header, DataTable).
    *   Keep atoms strictly decoupled from business logic so they can be composed infinitely.
*   **Design Systems *(Alla Kholmatova)*:**
    *   Balance **functional patterns** (what a component *does*, e.g., a modal) with **perceptual patterns** (how it *feels*, e.g., motion, typography, tone).
    *   Shared language matters: Designers and engineers must use the exact same names for tokens, variants, and components.
*   **Laying the Foundations *(Andrew Couldwell)*:**
    *   Documentation is part of the product. A component is not "done" until its props, states, do's/don'ts, and accessibility notes are documented.
*   **Inclusive Components *(Heydon Pickering)* & W3C ARIA APG:**
    *   **No ARIA is better than bad ARIA.** Use native semantic HTML (`<button>`, `<dialog>`, `<details>`) first before reaching for custom ARIA roles.
    *   Accessibility is a baseline requirement, not a post-launch enhancement.

---

## 2. Architecture & Component Boundaries

### Rules
1.  **The "Rule of Three":** Do not add a component to the core npm package until it is needed in at least three distinct contexts. One-off widgets belong in application code.
2.  **Strict Layering:** Lower-level primitives (Atoms) must **never** import higher-level composites (Organisms).
3.  **Zero Business Logic:** Components must never fetch data, read global app state, or hardcode domain-specific copy. They accept data via props/slots and emit events.

### Example: Recommended Directory Structure
```text
src/
├── tokens/
│   ├── primitives.css        # Raw values (never imported directly by components)
│   └── semantic.css          # Theme-aware semantic tokens
├── primitives/               # Atoms: Button, Input, Icon, Text, Badge
│   └── Button/
│       ├── Button.tsx        # (or Button.ts for Web Components)
│       ├── Button.css
│       ├── Button.test.tsx
│       ├── Button.stories.tsx
│       └── index.ts
├── patterns/                 # Molecules/Organisms: Modal, Dropdown, Tabs, Card
├── utils/                    # Focus trap, ID generator, keyboard helpers
└── index.ts                  # Public barrel export (strictly curated)
```

---

## 3. Token & Styling Boundaries

### Rules
1.  **Two-Tier Token Architecture:** Separate **Primitive Tokens** (raw palette/scale values) from **Semantic Tokens** (intent-based roles). Components may **only** consume semantic tokens—never hardcoded hex values or magic pixel numbers.
2.  **Strict 8px Spacing Grid:** All padding, gaps, and layout spacing must use multiples of `8px` (`8, 16, 24, 32, 48...`), with `4px` permitted only for tight micro-layouts (e.g., icon-to-text gaps or badge padding).
3.  **No External Layout Ownership:** Components control their *internal* padding and alignment, **never** their external `margin` or page positioning. The parent layout container owns outer spacing.
4.  **Controlled Escape Hatches:** Expose customization strictly through CSS Custom Properties (and `::part()` if using Shadow DOM). Internal class names are private and subject to change.

### Example: Two-Tier CSS Tokens & Component Usage
```css
/* tokens/primitives.css — Raw scale (private to theme layer) */
:root {
  --raw-blue-600: #2563eb;
  --raw-blue-700: #1d4ed8;
  --raw-gray-100: #f3f4f6;
  --raw-gray-900: #111827;
  --raw-space-1: 4px;
  --raw-space-2: 8px;
  --raw-space-4: 16px;
}

/* tokens/semantic.css — Intent-based (public contract) */
:root {
  --color-action-primary: var(--raw-blue-600);
  --color-action-primary-hover: var(--raw-blue-700);
  --color-surface-subtle: var(--raw-gray-100);
  --color-text-primary: var(--raw-gray-900);
  --space-inline-sm: var(--raw-space-2);
  --space-inline-md: var(--raw-space-4);
}

/* primitives/Button/Button.css — Consumes ONLY semantic tokens */
.ui-button {
  /* ✅ Good: Internal padding, semantic tokens, controlled override hook */
  background-color: var(--btn-bg, var(--color-action-primary));
  padding: var(--space-inline-sm) var(--space-inline-md);
  gap: var(--raw-space-1); /* 4px micro-gap */

  /* ❌ Bad: Never set external margin on a reusable component */
  /* margin-bottom: 16px; */
}
```

---

## 4. Component API Design & Composition

### Rules
1.  **Composition Over Prop Explosion:** Never add boolean/config props for every layout variation (`hasHeader`, `headerTitle`, `showFooter`, `footerAlign`). Expose composable sub-components or named slots instead.
2.  **Standardized Prop Vocabulary:** Use identical prop names and value scales across the entire library:
    *   `size`: `"sm" | "md" | "lg"`
    *   `variant`: `"primary" | "secondary" | "ghost" | "danger"`
    *   `disabled`: `boolean`
    *   `loading`: `boolean`
3.  **Strict TypeScript Contracts:** Export narrow union types and extend native HTML attributes (`ComponentPropsWithoutRef<'button'>`) so consumers get full autocomplete and can pass `aria-*` or `data-*` attributes naturally.
4.  **Predictable Event Naming:** Use standard DOM/framework conventions (`onChange`, `onOpenChange` for React; `ui-change`, `ui-open-change` for Web Components) and always pass structured payloads.

### Example: Composition vs. Prop Explosion
```tsx
// ❌ BAD: Prop explosion — rigid, hard to maintain, impossible to customize
<Card
  title="Billing"
  subtitle="Manage your plan"
  hasIcon={true}
  iconName="credit-card"
  showFooter={true}
  footerButtonText="Upgrade"
  onFooterButtonClick={handleUpgrade}
/>

// ✅ GOOD: Composable sub-components — flexible, clean, self-documenting
<Card>
  <Card.Header>
    <Icon name="credit-card" aria-hidden="true" />
    <div>
      <Card.Title>Billing</Card.Title>
      <Card.Description>Manage your plan</Card.Description>
    </div>
  </Card.Header>
  <Card.Footer>
    <Button variant="primary" onClick={handleUpgrade}>
      Upgrade
    </Button>
  </Card.Footer>
</Card>
```

---

## 5. Interactive States, Ergonomics & Accessibility

### Rules
1.  **Six Mandatory Interactive States:** Every interactive component must explicitly design, implement, and test:
    1.  **Default**
    2.  **Hover**
    3.  **Active** (pressed)
    4.  **Focus** (`:focus-visible` — never remove outlines without a high-contrast replacement)
    5.  **Disabled** (visually distinct, non-interactive)
    6.  **Error / Invalid** (for form controls, paired with `aria-invalid="true"` and an error message linked via `aria-describedby`)
2.  **WCAG 2.1 AA Contrast Minimums:**
    *   Normal text: **4.5:1** minimum.
    *   Large text (18px+ bold / 24px+ regular) and UI controls/borders: **3:1** minimum.
3.  **Keyboard-First Navigation:**
    *   All interactive elements must be reachable via `Tab` / `Shift+Tab`.
    *   **Modals/Dialogs:** Must trap focus inside, return focus to the trigger on close, and close on `Escape`.
    *   **Menus, Tabs, Radio Groups:** Must support `Arrow` keys, `Home`, and `End`.
    *   **Live Feedback (Toasts/Alerts):** Must use `role="status"` (`aria-live="polite"`) or `role="alert"` (`aria-live="assertive"`).

### Example: Accessible Focus & Error State Pattern
```css
/* Use :focus-visible so mouse clicks don't trigger rings, but keyboard users always see them */
.ui-input:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.ui-input[aria-invalid="true"] {
  border-color: var(--color-border-danger);
}
```
```tsx
// Accessible Form Field linkage
<div>
  <label htmlFor={inputId}>Email address</label>
  <input
    id={inputId}
    type="email"
    aria-invalid={Boolean(error)}
    aria-describedby={error ? errorId : undefined}
  />
  {error && (
    <span id={errorId} role="alert">
      {error}
    </span>
  )}
</div>
```

---

## 6. Motion & Performance Boundaries

### Rules
1.  **Respect Reduced Motion:** All non-essential transitions and animations must be gated behind `prefers-reduced-motion: reduce`.
2.  **Animate Only Composited Properties:** Stick to `transform` and `opacity` for animations. Avoid animating `width`, `height`, `top`, or `margin` to prevent layout thrashing.
3.  **Lazy Initialization & Cleanup:** Heavy observers (`ResizeObserver`, `IntersectionObserver`), focus traps, or event listeners must only initialize on mount and clean up completely on unmount.

### Example: Motion-Safe CSS
```css
.ui-modal-panel {
  transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1),
              opacity 200ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .ui-modal-panel {
    transition: none;
  }
}
```

---

## 7. Browser Compatibility & Progressive Enhancement

### Rules
1.  **Define an Explicit Support Baseline:** Declare a `browserslist` target (e.g., **Baseline Widely Available** — last 2 major versions of Chrome, Edge, Safari, and Firefox) in `package.json` and feed it to Autoprefixer/Lightning CSS so vendor prefixes are handled automatically.
2.  **Progressive Enhancement with `@supports`:** Never rely on bleeding-edge CSS (`anchor-name`, `color-mix()`, `backdrop-filter`, `:has()`) without providing a clean fallback wrapped in `@supports`.
3.  **Feature Detection Over User-Agent Sniffing:** Never parse `navigator.userAgent` to branch logic. Always check for API availability (`'ResizeObserver' in window`) and guard browser globals (`typeof window !== 'undefined'`) so the library is **SSR-safe** (Next.js, Remix, Astro).
4.  **Safari / WebKit & Mobile Viewport Hygiene:**
    *   Always pair `100dvh` (dynamic viewport height) with a `100vh` fallback to avoid iOS Safari address-bar clipping.
    *   Reset native form control styling with `appearance: none` (and `-webkit-appearance: none`) before applying custom styles to `<select>`, `<input type="search">`, or `<button>`.
    *   Include `-webkit-backdrop-filter` alongside `backdrop-filter` when using frosted-glass surfaces.
5.  **Use CSS Logical Properties for RTL Readiness:** Prefer `padding-inline`, `margin-block`, and `inset-inline-start` over `padding-left`/`right` so components automatically adapt to right-to-left (RTL) languages across all modern browsers.

### Example: Fallbacks, Feature Detection & SSR Safety
```css
/* Progressive enhancement for modern CSS features */
.ui-overlay {
  /* Fallback for older browsers */
  background-color: rgba(17, 24, 39, 0.85);
  height: 100vh;
  height: 100dvh; /* Overrides 100vh in supporting mobile browsers */
}

@supports (backdrop-filter: blur(8px)) or (-webkit-backdrop-filter: blur(8px)) {
  .ui-overlay {
    background-color: rgba(17, 24, 39, 0.55);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }
}

/* Logical properties for automatic LTR/RTL support */
.ui-badge {
  padding-block: var(--raw-space-1);
  padding-inline: var(--raw-space-2);
}
```
```ts
// SSR-safe feature detection (never sniff navigator.userAgent)
export const canUseDOM =
  typeof window !== 'undefined' && typeof document !== 'undefined';

export function observeElementSize(
  el: HTMLElement,
  callback: ResizeObserverCallback
): () => void {
  if (!canUseDOM || typeof ResizeObserver === 'undefined') {
    return () => {};
  }
  const observer = new ResizeObserver(callback);
  observer.observe(el);
  return () => observer.disconnect();
}
```

---

## 8. Package Bundling, Distribution & Exports

### Rules
1.  **Tree-Shakeable by Default:** Set `"sideEffects": false` (or list only CSS files like `["**/*.css"]`) in `package.json` so bundlers drop unused components.
2.  **Modern ESM First (+ CJS Fallback if needed):** Ship unbundled or cleanly chunked ES Modules (`dist/esm`) alongside TypeScript declaration files (`.d.ts`). Use `tsup`, `vite` (library mode), or `rollup`.
3.  **Explicit `exports` Map:** Define a strict `"exports"` field in `package.json` so consumers cannot import private internal files.
4.  **Peer Dependencies:** Framework runtimes (`react`, `react-dom`, etc.) must **always** be listed in `peerDependencies`, never `dependencies`, to avoid duplicate runtime instances in the consumer's app.
5.  **Stylesheet Strategy:** Export a single compiled theme/reset CSS entry point (`@org/ui/styles.css`) and/or per-component CSS imports.

### Example: Production-Ready `package.json`
```json
{
  "name": "@your-org/ui",
  "version": "1.0.0",
  "type": "module",
  "sideEffects": [
    "**/*.css"
  ],
  "browserslist": [
    "defaults",
    "not IE 11",
    "not dead"
  ],
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    },
    "./styles.css": "./dist/styles.css",
    "./tokens.css": "./dist/tokens.css"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "scripts": {
    "build": "tsup src/index.ts --format esm,cjs --dts --clean",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  }
}
```

---

## 9. Versioning, Testing & Governance

### Rules
1.  **Strict Semantic Versioning (SemVer):**
    *   **Major (`X.0.0`):** Removing/renaming props, renaming semantic CSS tokens, changing event payload shapes, or altering DOM structure that breaks snapshots/queries.
    *   **Minor (`0.X.0`):** Adding new components, new optional props, or new CSS custom property hooks.
    *   **Patch (`0.0.X`):** Bug fixes, accessibility improvements, and internal refactors with zero API change.
2.  **Isolation + Kitchen Sink Testing:**
    *   Develop and document components in isolation (e.g., Storybook).
    *   Maintain a **Kitchen Sink** integration page rendering modals, dropdowns, tooltips, and forms together to catch `z-index` collisions, focus-trap conflicts, and CSS bleed.
3.  **Automated Accessibility & Cross-Browser Checks:** Run `axe-core` (via `vitest-axe` or Storybook a11y addon) and cross-browser visual/E2E checks (e.g., Playwright across Chromium, WebKit, and Firefox) in CI on every component.

### Pre-Merge Component Checklist
Before any new component PR is merged into `main`, verify:
- [ ] **Tokens:** Zero hardcoded colors, font sizes, or magic pixel spacing; uses semantic tokens only.
- [ ] **Layout:** Component does not apply external `margin` to its root element.
- [ ] **API:** Follows standard prop naming (`size`, `variant`, `disabled`) and uses composition over prop explosion.
- [ ] **Types:** Exports strict TypeScript interfaces and forwards refs/native HTML attributes.
- [ ] **States:** Default, Hover, Active, Focus (`:focus-visible`), Disabled, and Error states are styled and verified.
- [ ] **Accessibility:** Passes `axe-core`, supports full keyboard navigation, and respects `prefers-reduced-motion`.
- [ ] **Browser Compatibility:** Uses `@supports` fallbacks, SSR-safe feature detection, logical CSS properties, and verified in Chromium, Safari (WebKit), and Firefox.
- [ ] **Bundling:** Verified tree-shaking (no unintended side effects) and exported in `src/index.ts`.
- [ ] **Docs:** Includes usage examples, prop table, and Do/Don't guidelines.