# Developer Showcase & Documentation Page — AI Prompt Template

Add this section to your `ai-input.md` (or paste it directly when requesting a showcase page for any component).

---

## Prompt to Copy

> **Role & Goal:**
> For the `<ui-[COMPONENT_NAME]>` Web Component in our **Spatial Optical Glass UI Library**, build a standalone, developer-facing **Interactive Showcase & Documentation Page** (`ui-[COMPONENT_NAME]-docs.html`) so developers can understand the component, test every variant/motion setting live, and decide when and how to use it for their specific use case.
>
> **Visual & System Alignment (Mandatory):**
> - Strictly follow our locked **Clean Refractive Optical Glass** design system: `'Liter'` font, Light Mode (`#f3f5f8`) default + Dark Mode (`#0a0a0c`), subtle `.ambient-bg` studio backdrop, and generous, non-congested architectural spacing (`max-width: 1040px`, spacious cards, clean dividers).
> - Include the **Top-Right Studio Control Bar** with live global toggles:
>   - `Light` / `Dark` theme switch
>   - `Refraction Grid` overlay toggle
>   - `Speed` presets (`0.4x`, `0.8x`, `1.2x`) synced to `--ui-motion-speed`
>   - 2027 Primary Color swatches (`Mineral Teal`, `Signal Vermilion`, `Optical Cobalt`, `Botanical Jade`)
>
> **Required Sections on Every Component Showcase Page:**
> 1. **Hero & Quick-Pick Summary:**
>    - Component tag name (`<ui-[COMPONENT_NAME]>`), one-line value proposition, and quick badges (e.g., `Framework-Agnostic`, `Three.js + GSAP`, `Accessible ARIA`, `Zero-Lock-In`).
>    - **"When to Use / When Not to Use" Callout Grid:** Concise 2-column guidance so developers can pick the right component for their use case in 5 seconds.
> 2. **Interactive Live Playground (Configurator + Live Code):**
>    - Left/Top: Live rendered component reacting instantly to controls (size, variant, state, disabled, component-specific attributes like `shape`, `fill-direction`, `stamp`, `orientation`, etc.).
>    - Right/Bottom: Auto-updating **Copy-Ready Code Snippet** (with tabs for **HTML**, **React**, and **Vue** usage + a one-click `Copy` button with subtle feedback) plus a live **Event Inspector** showing real-time `CustomEvent` payloads (e.g., `change`, `input`).
> 3. **Use-Case Recipes (Real-World Scenarios):**
>    - 3–4 realistic, spacious recipe cards showing the component in context (e.g., *Agentic AI Approval Flow*, *Settings & Policy Panel*, *Authentication Form*, *Toolbar / Segmented Control*) with a brief explanation of *why* this configuration fits that use case and an expandable/copyable code snippet for each recipe.
> 4. **Anatomy, Variants & States Matrix:**
>    - Clean visual gallery of all scales (`sm`, `md`, `lg`), visual variants, and edge states (`default`, `hover/focus`, `loading`, `readonly`, `disabled`, `error`).
> 5. **Developer API Reference Table:**
>    - Clean, scannable glass tables documenting:
>      - **Attributes / Props** (name, accepted values, default, description)
>      - **Methods** (e.g., `validate()`, `setErrorMessages()`, `open()`, `toggle()`)
>      - **Custom Events** (event name, `event.detail` schema)
>      - **CSS Design Tokens & `::part()` Hooks** (how to override colors, radius, or motion speed)
>      - **Keyboard & Accessibility Support** (keys like `Tab`, `Arrow`, `Enter`, `Space`, `Esc` and ARIA roles).
>
> **Technical Constraints:**
> - Deliver as a **single self-contained `.html` file** (imports Three.js `0.160.0` and GSAP `3.12.5` via `esm.sh`) so it previews instantly with zero build step.
> - Keep the UI calm, crisp, and architectural—never overcrowded, no heavy solid inverted blocks, and ensure all copyable code snippets stay 100% accurate to the exported `ui-[COMPONENT_NAME].js` API.

---

## Quick Usage Example

When you finish a component, just trigger it with one line:

> *"Using our Developer Showcase Prompt, generate the interactive showcase & docs page for `<ui-dropdown>` (or `<ui-input>`, `<ui-tabs>`, `<ui-toggle>`, `<ui-button>`)."*