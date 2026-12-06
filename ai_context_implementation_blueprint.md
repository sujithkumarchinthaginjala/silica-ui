# Spatial Optical Glass UI Library — AI Context & Implementation Blueprint

Use this document as the **master system prompt / architecture reference** whenever designing, refining, or exporting new components for this library.

---

## 1. What We Are Building

We are building a **2027-ready, framework-agnostic Spatial Web Component Library** engineered around **Clean Refractive Optical Glass** and **calm, tactile physics**.

- **Target Era & Identity:** Built for modern web apps and **Agentic AI interfaces** (human-in-the-loop approvals, reasoning traces, spatial controls), moving past flat SaaS UI and overused "AI Purple" gradients.
- **Zero Framework Lock-In:** Every component is a native **ES Module Web Component** (`HTMLElement` + Shadow DOM) that works identically in vanilla HTML, React, Vue, Angular, and Svelte.
- **Core Aesthetic:** Architectural frosted crystal that refracts cleanly on both **Light Mode (Architectural Off-White `#f3f5f8`)** and **Dark Mode (Deep Obsidian `#0a0a0c`)**. Surfaces stay calm, minimal, and non-inverted—using soft translucent primary tints, hairline photon beams, and crisp specular bevels instead of heavy solid fills.

---

## 2. Technical Architecture & Thought of Implementation

### A. Hybrid Rendering: CSS Optical Glass + Scissor-Tested Three.js WebGL
- **Base Layer (Shadow DOM CSS):** Every glass surface renders a high-craft fallback using layered gradients, `backdrop-filter: blur(...) saturate(...)`, and multi-stop inset bevel shadows.
- **Optical Specular Layer (Three.js):** Each component auto-mounts a lightweight, fixed, pointer-events-none WebGL overlay canvas (`WebGLRenderer` with `setScissorTest(true)`).
  - Uses a single `OrthographicCamera` and `PlaneGeometry(2, 2)` scissor-tested to each element's live `getBoundingClientRect()`.
  - Uses a **clamped Signed Distance Field (`sdRoundedBox`)** fragment shader (`float cr = min(r, min(b.x, b.y))`) so rectangles, stadium pills, and circular orbs all render with razor-sharp top specular rims, curved upper studio gloss, pointer-reactive internal sheen, and directional refraction sweeps.
  - **Graceful Degradation:** Always wrapped in `try/catch` so if WebGL is unavailable, CSS optical glass still renders cleanly without errors.

### B. Kinematics & Motion System (GSAP)
- **Dynamic Motion Speed:** All animations scale dynamically via `--ui-motion-speed` (or a component `speed` attribute) supporting three locked presets:
  - `0.4x` (Slow / Inspection)
  - `0.8x` (Default / Calm Precision)
  - `1.2x` (Fast / Snappy)
- **Tactile & Purposeful Motion:** Avoid generic linear fades or cartoonish bounces. Favor physical metaphors: damped water-pond ripples, sequential stack landings, liquid-crystal leading-edge stretches, and micro-elastic feedback.
- **Accessibility:** Always honor `prefers-reduced-motion: reduce`, full ARIA roles/states, and complete keyboard navigation (`Arrow` keys, `Home`, `End`, `Enter`, `Space`, `Escape`, `Tab`).

### C. Typography, Theming & 2027 Color Tokens
- **Font Family:** `'Liter'` (`--ui-font-sans: 'Liter', system-ui, -apple-system, sans-serif`).
- **Theme Sync:** Components automatically observe `<html data-theme="light" | "dark">` via `MutationObserver` and `:host-context(html[data-theme="dark"])`.
- **2027 Primary Color Tokens (Non-Inverted Translucent Tints):**
  - **Iris Blue / Sapphire Blue (Default):** Light `#3949CC` / Dark `#648DFF`
  - **Mineral Teal:** Light `#0d7a73` / Dark `#38e0ce`
  - **Signal Vermilion:** Light `#d94414` / Dark `#ff7a45`
  - **Optical Cobalt:** Light `#1b4dff` / Dark `#6e9bff`
  - **Botanical Jade:** Light `#0f7b4b` / Dark `#34d399`
  - Exposed via `--ui-primary`, `--ui-primary-soft`, and `--ui-primary-ring` so adopters can re-theme the entire library in one CSS rule.

---

## 3. Completed & Locked Components (Current Inventory)

All five core primitives below are finalized and exported as standalone ES modules (`npm i three gsap`):

1. **`<ui-button>` (`ui-button.js`)**
   - Architectural rounded-rectangle glass (`sm`, `md`, `lg`; `default`, `accent`, `loading`, `disabled`).
   - Analytical 3D water-pond ripple shader supporting up to **3 overlapping click waves** (1.45s `power2.out`) + subtle GSAP press compression.

2. **`<ui-dropdown>` (`ui-dropdown.js`)**
   - Exact-width floating refractive glass menu.
   - **Sequential Stack Landing:** Options unfold cleanly one-after-one (`1 → 2 → 3`), each emerging from directly behind the preceding option while the glass container extends in sync, folding back in reverse on close.
   - **Crystalline Diamond-Reticle Indicator** (replaces generic checkmarks).
   - Configurable **Icon Stamp** (`stamp="on"|"off"`) followed by a calm **Liquid Water Meniscus Fill** (`fill-direction="vertical"|"horizontal"`).

3. **`<ui-tabs>` & `<ui-tab-panel>` (`ui-tabs.js`)**
   - Horizontal and vertical (`orientation="vertical"`) optical rails, plus standalone segmented control mode.
   - **Optical Liquid-Crystal Glide:** Leading edge of the glass lens extends toward the target tab before the trailing edge snaps magnetically into place (`expo.out`), paired with a synchronized Three.js directional refraction sweep and directional GSAP panel transitions.

4. **`<ui-toggle>` (`ui-toggle.js`)**
   - Sculpted **Capsule** (`shape="capsule"`) and **Floating Rail** (`shape="rail"`) silhouettes (`sm`, `md`, `lg`).
   - Circular refractive glass orb with a minimalist **optical iris core**, subtle translucent primary track tint when ON, and press-and-hold liquid droplet stretch anticipation.

5. **`<ui-input>` (`ui-input.js`)**
   - Complete form suite: `text`, `email`, `password`, `search`, `number`, `tel`, `url`, `date`, `time`, and `textarea`.
   - **Restriction & Validation Engine:** Email `allowed-domains` / `blocked-domains`, password strength meter + live rule pills (`A-Z`, `a-z`, `0-9`, `Symbol`), and live character restriction filters (`restrict="..."`).
   - **Custom Optical Glass Pickers:** Integrated searchable **Mobile Dial Code** selector (`dial-code="+91"`), plus custom-styled optical glass **Calendar** and **Time** popovers (no unstyled native browser pickers).
   - **Dynamic Error Message API:** Override any error message at runtime via `error-*` HTML attributes, `setErrorMessages({ ... })`, or `setError(msg)` with immediate live updates.

---

## 4. Standard Workflow & Rules for New Components

When asked to build the next component (e.g., `<ui-modal>`, `<ui-approval-card>`, `<ui-thought-trace>`, `<ui-card>`, `<ui-toast>`), follow this exact two-phase process:

### Phase 1 — Interactive Single-File Preview (`ui-<name>-demo.html`)
1. Build a **single self-contained `.html` file** importing Three.js (`https://esm.sh/three@0.160.0`) and GSAP (`https://esm.sh/gsap@3.12.5`) so it runs immediately in a browser preview.
2. Include the **Top-Right Studio Control Bar** with:
   - `Light` / `Dark` theme switcher
   - `Refraction Grid` toggle
   - `Speed` presets (`0.4x`, `0.8x`, `1.2x`)
   - 2027 Primary Color swatches (`Iris Blue`, `Mineral Teal`, `Signal Vermilion`, `Optical Cobalt`, `Botanical Jade`)
   - Any component-specific interactive toggles (e.g., shape, direction, variant).
3. Keep layouts **spacious and architectural** (generous padding, clean card separation, never congested) with the subtle `.ambient-bg` studio backdrop.

### Phase 2 — Repo-Ready Standalone Export (`ui-<name>.js`)
1. Once the user approves the UI and motion, export a clean ES module importing `'three'` and `'gsap'`.
2. Auto-mount a uniquely ID'd WebGL overlay canvas (`#ui-<name>-glass-overlay`) so components safely coexist before a future monorepo shared-engine refactor.
3. Use safe custom element registration (`if (!customElements.get(...))`), clean up GSAP tweens/observers/Three.js materials in `disconnectedCallback()`, and assign user-provided strings via `.textContent` to prevent XSS.
4. Keep icons custom, minimal, and geometric (avoid generic stock checkmarks or heavy solid fills), and never invert entire glass surfaces when a translucent tint + crisp ring communicates state better.
