# Silica UI 1.1.0 — code-level release audit

Audited 20 December 2026. Recommendation: ship a corrective patch before recommending broad production adoption. No library implementation files were changed by this audit.

## Scope and evidence

- Source of truth: published npm tarball, fetched using npm pack silica-ui@1.1.0 --ignore-scripts.
- Tarball SHA-1: c9addb600635ae37add4218d66b0ed9cd31f7db3. Integrity: sha512-q+sbfrWx6GFmxhbfsKMCAt6x5nsKYFjMZwwfpXa4RFJU2wCT9tDQdul+xcSgnOmjX0sIbRHrW+bvQ4t0v7pKJw==.
- 111 source files recovered from published sourcesContent maps matched the checkout, ignoring CRLF/LF only. package.json, README and the cited core/adapter declarations also matched. Source references below therefore describe published code, not an assumed local revision. Source files live under C:/Web_Components; packaged declarations live under dist/types. Build/release configuration references are explicitly repository evidence.
- Local dynamic probes used a Vite production bundle of the extracted package and Chromium 1255. Security probes used only harmless local markers; nothing was sent externally.
- Strict TypeScript consumer probes used TypeScript 7.0.2. React typing resolution used the installed consumer fixture. CJS declaration resolution was checked separately with Node16 module resolution.
- npm audit --omit=dev and npm audit on the matching repository lockfile both returned zero known advisories. Runtime dependency is pinned GSAP 3.12.5; framework peers are optional and are resolved by consumers. This result does not cover arbitrary consumer peer versions or establish absence of unpublished vulnerabilities.
- No full 240-test cross-browser run, Firefox/WebKit revalidation, real screen-reader session, Angular AOT app build, heap-profile leak study, or complete framework-version matrix was performed in this audit. Findings distinguish runtime reproductions from source-review risks.

## Overall scorecard

| Dimension | Score | Reason |
|---|---:|---|
| System Design | 6/10 | Good registration/token foundations; native form, lifecycle and state contracts remain uneven. |
| DX | 5/10 | Clear selective imports, but supported API fails typing and the Vue quick start is stale. |
| Security | 3/10 | Reproduced injection through ordinary data APIs; dependency audit results do not offset first-party sink defects. |
| Production Readiness | 4/10 | Runtime packaging works, but security, native forms and accessibility need a patch before broad adoption. |

Scores are engineering judgments, not formal certification or CVSS ratings. Severity reflects application impact and the stated trust boundary.

## Package and architecture assessment

### Distribution and resolution

package.json lines 18–20 and 43–80 provide main/module/types and ESM/CJS conditional exports. All 108 root/register JS entries have matching CJS and declaration files; explicit export targets exist. Root, register, button and register/button imported without browser globals in both ESM and CJS. Root imports transitively load all component families. Runtime CJS resolution passed; declaration mode remains a separate issue (M5).

The sideEffects allowlist at package.json lines 29–36 correctly retains CSS and auto-registration modules while permitting component/wrapper tree-shaking. CSS exports and custom-element/editor metadata are included. The wildcard export also permits more internal subpaths than a strict explicit component allowlist; consider narrowing that surface in a future API cleanup.

| Artifact/build | Minified or archive bytes | Gzip bytes |
|---|---:|---:|
| npm tarball | 5,543,188 unpacked | 1,179,574 archive |
| Button registration | 119,108 | 39,519 |
| All registrations | 802,832 | 187,565 |
| React button, React external | 121,325 | 40,494 |
| Vue button, Vue external | 119,775 | 39,863 |
| Angular input accessor, Angular external | 170,711 | 51,838 |

Consumer measurements use Vite production minification, include GSAP/shared code, and exclude framework runtimes. Tarball gzip and application bundle gzip measure different things.

### Lifecycle, properties and encapsulation

Guarded registration is consistent in the reviewed definitions: e.g. src/primitives/ui-button.js lines 729–732 checks customElements existence and an existing tag before define. registerAll twice completed without an exception. This avoids duplicate definition errors; it does not reconcile two different library versions that compete for the same tag.

Most public controls use open Shadow DOM and expose part hooks. Compound panel/item elements use light DOM intentionally. Token injection is per document, and constructable stylesheet descriptors use WeakMap caching (src/utils/spatial-glass.js lines 67–106). The design supports shared themes, but cross-boundary ARIA and fallback style preservation require fixes. Slots use slotchange in several components; dynamic content behavior needs the same invariant tests as properties.

The attribute helper uses presence semantics for booleans and String(value) for ordinary values (src/utils/attribute-properties.js lines 3–16). Thus disabled="false" still means disabled, as with native boolean attributes. Complex options/series/items APIs have dedicated setters/parsers; they are not universally attribute-reflected. Make that distinction explicit in documentation. The shared upgradeProperty utility is correct (spatial-glass.js lines 60–65), but it is not applied uniformly (M6).

Cleanup is present in the sampled global resources: select removes document listeners (ui-dropdown.js lines 630–639); navigation removes its pointer listener and disconnects its MutationObserver (ui-navigation-menu.js lines 537–543); prompt input removes its pointer listener and revokes object URLs (ui-prompt-input.js lines 671–675); tabs disconnects ResizeObserver (ui-tabs.js lines 566–579); reasoning stops its interval (ui-reasoning.js lines 224–226). No general memory-leak claim is made without heap evidence. Select reconnect behavior is nevertheless broken (M8).

### SSR and adapters

The shared HTMLElementBase = globalThis.HTMLElement ?? class {} and isBrowser guard (spatial-glass.js lines 35–36) allow import without window/document. Constructors and methods still require a real browser; import safety is not server rendering of shadow content. Test real Next/Nuxt/Angular hydration separately.

React maps JS properties in a layout effect, maps custom events to DOM listeners, and removes those listeners (src/adapters/react.js lines 145–188). Vue forwards attributes/listeners and bridges modelValue to the configured custom event (src/adapters/vue.js lines 70–99). Angular accessors guard programmatic writes and clean up subscriptions (src/adapters/angular.js lines 31–76). Per-family registrar callbacks and pure factory annotations allow selective wrapper imports. Full registerAll, the Vue plugin, and the full Angular accessor array intentionally include more code.

Angular builds directive definitions using internal ɵɵdefineDirective/ɵɵProvidersFeature APIs (src/adapters/angular.js lines 84–124), while peers allow every version >=17. This is a compatibility risk to validate, not a reproduced Angular failure. Prefer compiler-generated partial declarations and an explicit supported-major test matrix.

Autocomplete assessment: core element/property names 7/10, React 5/10, Vue 5/10, native custom-event payloads 3/10. Invalid values generally lack explicit diagnostic messages and may fall back silently; supported variants also currently produce misleading errors (M4).

### Security coverage

Reviewed innerHTML, outerHTML, insertAdjacentHTML, SVG generation, URL assignment and dynamic template sinks. Static internal templates and empty-string clearing are not automatically XSS. Positive examples: select option labels use textContent (ui-dropdown.js lines 762–768); message markdown builds text nodes/code/strong nodes (ui-message.js lines 373–391); table display cells generally escape text and validate cell-link URLs (ui-table.js lines 1122–1139). Exceptions are documented below. No exploitable prototype-pollution path was confirmed; icon storage uses Map and built-in glyph lookup uses an own-property check (src/utils/icons.js lines 60–61 and 138–142). Global listeners are mostly interaction-scoped or removed on disconnect.

### Accessibility spot-check

Native dialog showModal is used (ui-modal.js line 814), providing modality and focus containment. Escape closed and focus returned to the launcher in the probe. Background controls were not reached during sampled Tab navigation; browser chrome/body transitions were observed, so this is not a claim of an exhaustive focus-trap test. Tabs ArrowRight skipped a disabled tab; select ArrowDown/End/Enter selected the last enabled option and closed. Button uses a native button with disabled/aria-busy (ui-button.js lines 643–651), but its form semantics fail. Accessible names/relationships still need M3 even though the scoped axe run reported zero violations.

W3C references: [Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/). These require an accessible dialog name, appropriate tab/panel relationships, and a working tooltip description reference.

## Prioritized findings

### Critical

None confirmed. No registry takeover, secret disclosure, or install-time arbitrary code execution was established.

### High

#### H1. Avatar text and image URLs become executable HTML

The public `name` and `src` attributes enter an HTML string without escaping. A profile name containing markup is interpreted as markup, even when the application correctly assigns it through setAttribute/property binding. This crosses the expected plain-text/data boundary. The packed-release Chromium probe produced a second image and executed its harmless error-handler marker.

**[src/primitives/ui-avatar.js](sandbox:/C:/Web_Components/src/primitives/ui-avatar.js), lines 150–160**

```js
  _sync() {
    const el = this.shadowRoot?.querySelector('.avatar');
    if (!el) return;
    const src = this.getAttribute('src');
    const name = this.getAttribute('name') || '';
    const initials = getInitials(name, this.getAttribute('initials'));
    el.setAttribute('aria-label', name || initials);
    if (src) {
      el.innerHTML = `<img src="${src}" alt="${name || initials}">`;
    } else {
      el.textContent = initials;
```

**Concrete fix:** Create the image with document.createElement("img"), assign img.alt and img.src as DOM properties, then replaceChildren(img). Validate allowed image URL schemes separately. Add hostile name/src regression tests.

#### H2. Line-chart data can execute script through three rendering sinks

JSON-parsed and property-assigned series values are not validated as finite numbers. String values concatenate into sum and are interpolated directly into HTML/SVG. A markup string in values executed the local marker in Chromium. The TypeScript number[] declaration does not protect JavaScript users, JSON attributes, or network data at runtime.

**[src/patterns/ui-line-chart.js](sandbox:/C:/Web_Components/src/patterns/ui-line-chart.js), lines 216–224**

```js
  attributeChangedCallback(name) {
    if (!isBrowser) return;
    if (name === 'series') {
      try {
        const parsed = JSON.parse(this.getAttribute('series') || 'null');
        if (parsed && typeof parsed === 'object') this._series = parsed;
      } catch { /* ignore */ }
    }
    this._render();
```

**[src/patterns/ui-line-chart.js](sandbox:/C:/Web_Components/src/patterns/ui-line-chart.js), lines 245–250**

```js
    this.shadowRoot.querySelector('[data-sub]').textContent = this.subtitle || '';

    const sum = values.reduce((a, b) => a + b, 0);
    const unit = this.unit || '';
    this.shadowRoot.querySelector('[data-total]').innerHTML = `${sum} <small>${escapeHtml(unit)}</small>`;
    this.shadowRoot.querySelector('[data-period-cap]').textContent = current.caption || '';
```

**[src/patterns/ui-line-chart.js](sandbox:/C:/Web_Components/src/patterns/ui-line-chart.js), lines 282–291**

```js
      const anchor = i === 0 ? 'start' : i === values.length - 1 ? 'end' : 'middle';
      svg += `<circle class="point" cx="${p[0]}" cy="${p[1]}" r="3"><title>${escapeHtml(labels[i])}: ${values[i]}</title></circle>`;
      svg += `<text x="${p[0]}" y="201" text-anchor="${anchor}">${escapeHtml(labels[i])}</text>`;
    });
    svg += '</svg>';

    this.shadowRoot.querySelector('[data-plot]').innerHTML = svg;
    this.shadowRoot.querySelector('[data-rows]').innerHTML = values.map((v, i) =>
      `<tr><th scope="row">${escapeHtml(labels[i])}</th><td>${v}</td></tr>`
    ).join('');
```

**Concrete fix:** Normalize every series at the API boundary, requiring arrays of finite numbers and appropriately typed labels. Reject invalid data with a descriptive error. Render totals/data cells with textContent and SVG nodes with createElementNS; escape every remaining textual interpolation.

#### H3. Navigation URLs lack a scheme policy

Navigation href/brand-href and message source URLs are assigned without checking their scheme. A navigation item containing a javascript: URL executed the local marker when clicked. The message-source sink is confirmed by code review, but script execution was not reproduced there; its target=_blank behavior differs. noopener/noreferrer does not constitute URL validation. Impact requires an application to supply attacker-influenced navigation/source data.

**[src/patterns/ui-navigation-menu.js](sandbox:/C:/Web_Components/src/patterns/ui-navigation-menu.js), lines 633–639**

```js

    const brand = this.getAttribute('brand') || '';
    const brandHref = this.getAttribute('brand-href') || '';
    this._brandEl.hidden = !brand;
    this._brandText.textContent = brand;
    if (brandHref) this._brandEl.setAttribute('href', brandHref);
    else this._brandEl.removeAttribute('href');
```

**[src/patterns/ui-navigation-menu.js](sandbox:/C:/Web_Components/src/patterns/ui-navigation-menu.js), lines 649–659**

```js
      const hasMenu = item.links.length > 0;
      const isDirectLink = !hasMenu && Boolean(item.href);
      const isActive = item.active || (this.active && (this.active === item.value || item.links.some((l) => (l.value || l.title) === this.active)));

      const ctrl = document.createElement(isDirectLink ? 'a' : 'button');
      ctrl.className = 'nav-trigger';
      ctrl.dataset.navValue = item.value;
      if (isDirectLink) {
        ctrl.href = item.href;
      } else {
        ctrl.type = 'button';
```

**[src/patterns/ui-message.js](sandbox:/C:/Web_Components/src/patterns/ui-message.js), lines 816–824**

```js
    list.forEach((src) => {
      const label = src?.title || src?.label || src?.url || 'Source';
      const link = document.createElement(src?.url ? 'a' : 'span');
      link.className = 'source-link';
      if (src?.url) {
        link.href = src.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
```

**Concrete fix:** Centralize URL parsing and a documented scheme allowlist. Permit relative URLs and https/http where appropriate; allow mailto/tel only for components that need them. Reject javascript:, vbscript:, and unwanted data: URLs after URL parsing/control-character normalization. Apply the same helper to all navigation item/link variants and message sources.

#### H4. Public button types and select controls do not implement native form semantics

The button sets type on a shadow-root button. That internal button is not associated with the enclosing light-DOM form, and the click handler only emits sil-click. The select is not a form-associated custom element. Reproduced: clicking type=submit emitted zero form submissions, type=reset left a changed native input unchanged, and a named select was absent from FormData. This is particularly surprising in a library advertising form-associated controls and explicit submit/reset button types.

**[src/primitives/ui-button.js](sandbox:/C:/Web_Components/src/primitives/ui-button.js), lines 643–651**

```js
    this._btn.setAttribute('aria-busy', this.hasAttribute('loading') ? 'true' : 'false');
    const typeAttr = this.getAttribute('type');
    this._btn.type = typeAttr || 'button';
    const ariaLabel = this.getAttribute('aria-label');
    if (ariaLabel) this._btn.setAttribute('aria-label', ariaLabel);
    else this._btn.removeAttribute('aria-label');
  }

  _syncSlotPresence() {
```

**[src/primitives/ui-button.js](sandbox:/C:/Web_Components/src/primitives/ui-button.js), lines 695–709**

```js

    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      this.dispatchEvent(
        new CustomEvent('sil-click', {
          bubbles: true,
          composed: true,
          detail: {
            variant: this.variant,
            size: this.size
          }
        })
      );
    });

```

**[src/patterns/ui-dropdown.js](sandbox:/C:/Web_Components/src/patterns/ui-dropdown.js), lines 549–557**

```js
export class SilSelect extends HTMLElementBase {
  static get observedAttributes() {
    return ['size', 'variant', 'placeholder', 'value', 'disabled', 'error', 'speed', 'fill-direction', 'stamp'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(getDropdownTemplate().content.cloneNode(true));
```

**Concrete fix:** Implement host-aware submit/reset activation, using the associated form and requestSubmit/reset while preserving constraint validation, disabled state, cancellation, and submitter name/value semantics. Make select form-associated with ElementInternals, name/required/value, reset, state restoration, validity, and fieldset-disabled handling. Test real native forms independently of Angular/Vue form bindings.

### Medium

#### M1. The SVG sanitizer is not safe for untrusted icon definitions

Regular-expression removal runs before HTML/SVG entity decoding and permits link elements/URL attributes. A character-reference-obfuscated javascript URL survived sanitization, became a normal javascript URL in the DOM, and executed the marker on activation. This is conditional on passing untrusted definitions to registerIcons or a resolver; trusted application-owned SVGs are a different trust boundary.

**[src/utils/icons.js](sandbox:/C:/Web_Components/src/utils/icons.js), lines 64–70**

```js
function sanitizeSvgFragment(svg) {
  return String(svg || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}
```

**[src/utils/icons.js](sandbox:/C:/Web_Components/src/utils/icons.js), lines 190–197**

```js
    `stroke-width="${Number(sw.toFixed(2))}"`,
    'stroke-linecap="round"',
    'stroke-linejoin="round"',
    ariaHidden ? 'aria-hidden="true"' : ''
  ].filter(Boolean).join(' ');

  return `<svg ${attrs}>${def.body}</svg>`;
}
```

**Concrete fix:** Either explicitly restrict the API to trusted static SVG and remove any implication of safe sanitization, or use a maintained, SVG-capable allowlist sanitizer. For glyphs, disallow links, scripts, foreignObject, animation-driven attribute changes, event attributes, external references, and URL-bearing attributes unless explicitly needed. Test the decoded DOM, not only strings.

#### M2. Table column dimensions allow HTML attribute injection

toCssLength returns arbitrary nonnumeric strings. The result is concatenated into a quoted style attribute without HTML escaping. A width containing a quote created a separate data-audit attribute on the published table col element. This establishes attribute injection; a full table-specific script-execution chain was not required or claimed. Risk is highest for schemas/configuration loaded from external data.

**[src/patterns/ui-table.js](sandbox:/C:/Web_Components/src/patterns/ui-table.js), lines 588–593**

```js
function toCssLength(val) {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'number' && Number.isFinite(val)) return `${val}px`;
  const s = String(val).trim();
  return /^\d+(\.\d+)?$/.test(s) ? `${s}px` : s;
}
```

**[src/patterns/ui-table.js](sandbox:/C:/Web_Components/src/patterns/ui-table.js), lines 1142–1155**

```js
  _colGroupHtml(cols) {
    const selectCol = this.selectable ? `<col class="selection-col" style="width:38px;">` : '';
    const dataCols = cols.map((c) => {
      const styles = [];
      const w = toCssLength(c.width);
      const minW = toCssLength(c.minWidth);
      const maxW = toCssLength(c.maxWidth);
      if (w) styles.push(`width:${w}`);
      else if (c.numeric) styles.push('width:1%');
      if (minW) styles.push(`min-width:${minW}`);
      if (maxW) styles.push(`max-width:${maxW}`);
      return `<col${styles.length ? ` style="${styles.join(';')}"` : ''}>`;
    }).join('');
    return `<colgroup>${selectCol}${dataCols}</colgroup>`;
```

**Concrete fix:** Create col elements using DOM APIs and assign col.style.width/minWidth/maxWidth. Validate CSS lengths (finite numbers or a deliberate set of units/functions). Do not interpolate caller-provided CSS text into HTML attributes.

#### M3. Shadow boundaries break accessible naming and relationships

Dialog: aria-label on sil-dialog is not forwarded to the internal native dialog; a visible heading alone does not name the dialog. Chromium AX tree reported an empty dialog name. Tooltip: aria-describedby is placed on a light-DOM trigger but points into the tooltip shadow root; the AX tree showed Help with no description. Tabs: labels are deliberately supplied to light-DOM panels, but the shadow tab buttons have no aria-controls relationship. These structural omissions are not repaired by visual labels. The scoped axe run returned no violations, illustrating why axe alone is insufficient.

**[src/patterns/ui-modal.js](sandbox:/C:/Web_Components/src/patterns/ui-modal.js), lines 434–453**

```js
  _buildDom() {
    if (this._domBuilt) return;
    applyStyles(this.shadowRoot, modalSheet, MODAL_CSS);

    const dialog = document.createElement('dialog');
    dialog.className = 'native-dialog';
    dialog.setAttribute('part', 'dialog');
    dialog.innerHTML = `
      <div class="backdrop-layer" part="backdrop" aria-hidden="true"></div>
      <div class="morph-shell raised-layer" part="surface">
        <span class="contour-light" aria-hidden="true"></span>
        <div class="content-stage" part="content">
          <div class="grab-bar" part="handle" title="Drag to rewind and close">
            <span class="grab-pill" aria-hidden="true"></span>
            <button type="button" class="close-btn" part="close" aria-label="Close modal">
              ${renderIconSvg('close', { size: '15' })}
            </button>
          </div>
          <div class="body-viewport" part="body">
            <slot></slot>
```

**[src/primitives/ui-tooltip.js](sandbox:/C:/Web_Components/src/primitives/ui-tooltip.js), lines 93–103**

```js
    applyStyles(this.shadowRoot, tooltipSheet, TOOLTIP_CSS);
    this._tipId = `sil-tip-${++nextId}`;
    this.shadowRoot.innerHTML = `
      <div class="tooltip-wrap" part="wrapper">
        <span class="trigger-slot" part="trigger"><slot></slot></span>
        <div class="raised-layer tooltip-bubble" part="bubble" role="tooltip" id="${this._tipId}" hidden>
          <span class="contour-light" aria-hidden="true"></span>
          <span class="tooltip-text"><slot name="content"></slot></span>
        </div>
      </div>
    `;
```

**[src/primitives/ui-tooltip.js](sandbox:/C:/Web_Components/src/primitives/ui-tooltip.js), lines 176–181**

```js
  _syncTriggerAria() {
    const target = this.querySelector('button, a, input, sil-button, [tabindex]') || this.firstElementChild;
    if (target && !target.hasAttribute('aria-describedby')) {
      target.setAttribute('aria-describedby', this._tipId);
    }
  }
```

**[src/patterns/ui-tabs.js](sandbox:/C:/Web_Components/src/patterns/ui-tabs.js), lines 667–682**

```js

    this._items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-value', item.value);
      btn.setAttribute('aria-selected', 'false');
      btn.disabled = item.disabled;
      btn.textContent = item.label;
      // A tab button lives in the shadow root while its panel is in light DOM.
      // ID references cannot reliably cross that boundary, so give each panel
      // an explicit name rather than emitting broken aria-labelledby IDs.
      if (!item.panel.hasAttribute('aria-label') && !item.panel.hasAttribute('aria-labelledby')) {
        item.panel.setAttribute('aria-label', item.label);
        item.panel.dataset.uiGeneratedLabel = item.label;
```

**Concrete fix:** Give the native dialog a supported name/description API and forward resolved text or valid same-root references. For tooltip, create/maintain a description node in the trigger’s own tree, preserving existing descriptions and removing owned references on disconnect; support custom-control internals explicitly. For tabs, use a DOM structure or supported element-reference strategy that provides valid tab/panel relationships. Validate actual accessibility-tree names/relationships and screen-reader behavior.

#### M4. Published adapter declarations reject supported API and omit event typing

React and Vue button declarations permit only default/accent while runtime supports primary/secondary/ghost/danger. React OTP runtime maps onSilOtpInput/onSilOtpComplete, but its declaration lists neither. Strict TypeScript reproduced TS2769 for primary and onSilOtpInput. Native custom-event listeners infer Event, so accessing detail reproduced TS2339. Core class declarations and HTMLElementTagNameMap help autocomplete, but wrappers/events drift from runtime.

**[dist/types/adapters/react.d.ts](sandbox:/C:/Web_Components/dist/types/adapters/react.d.ts), lines 124–130**

```js
export declare const SilButton: SilicaComponent<SilButtonElement, {
  size?: SilicaSize;
  variant?: 'default' | 'accent';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}>;
```

**[dist/types/adapters/react.d.ts](sandbox:/C:/Web_Components/dist/types/adapters/react.d.ts), lines 429–431**

```js
export declare const SilInputGroup: SilicaComponent<SilInputGroupElement, { name?: string; label?: string; prefix?: string; value?: string; placeholder?: string; actionLabel?: string; pattern?: string; helper?: string; disabled?: boolean; required?: boolean }>;
export declare const SilLineChart: SilicaComponent<SilLineChartElement, { title?: string; subtitle?: string; unit?: string; period?: string; series?: Record<string, unknown> }>;
export declare const SilOtp: SilicaComponent<SilOtpElement, { name?: string; value?: string; length?: number; label?: string; helper?: string; disabled?: boolean; required?: boolean }>;
```

**[dist/types/adapters/vue.d.ts](sandbox:/C:/Web_Components/dist/types/adapters/vue.d.ts), lines 78–81**

```js
export declare const SilAccordion: VueElement<Partial<Pick<SilAccordionElement, 'variant' | 'size' | 'multiple' | 'speed'>>>;
export declare const SilAccordionItem: VueElement<Partial<Pick<SilAccordionItemElement, 'open' | 'disabled' | 'value' | 'heading' | 'meta'>>>;
export declare const SilButton: VueElement<{ size?: SilicaSize; variant?: 'default' | 'accent'; loading?: boolean; disabled?: boolean; type?: 'button' | 'submit' | 'reset' }>;
export declare const SilCard: VueElement<Partial<Pick<SilCardElement, 'variant' | 'tone' | 'orientation' | 'padding' | 'interactive' | 'selectable' | 'selected' | 'disabled' | 'loading' | 'tilt' | 'cardId' | 'speed'>>>;
```

**[src/adapters/react.js](sandbox:/C:/Web_Components/src/adapters/react.js), lines 682–686**

```js
export const SilOtp = /* @__PURE__ */ createReactWrapper('sil-otp', { register: () => { defineOtp(); },
  displayName: 'SilOtp',
  props: ['name', 'value', 'length', 'label', 'helper', 'disabled', 'required'],
  events: { onSilOtpInput: 'sil-otp-input', onSilOtpComplete: 'sil-otp-complete' },
});
```

**[src/primitives/ui-button.js](sandbox:/C:/Web_Components/src/primitives/ui-button.js), lines 430–435**

```js
    /* Standardized Variants: primary (alias accent) | secondary (alias default) | ghost | danger */
    :host([variant="primary"]) button,
    :host([variant="accent"]) button {
      color: var(--sil-on-accent);
      border-color: var(--sil-accent);
      background: var(--sil-accent);
```

**Concrete fix:** Generate runtime metadata, core declarations, wrapper prop unions, callback signatures and per-element event overloads from one schema. Update scripts/build-types.mjs rather than only generated dist files. Add positive/negative consumer compilation fixtures: supported variants/events must compile; invalid variants and wrong event payload types must fail.

#### M5. CJS runtime exports share ESM-only declaration files

The package is type=module and both import/require conditions share a .d.ts target, making that declaration an ESM declaration. Runtime CJS imports passed. A .cts consumer compiled with module/moduleResolution=node16 produced TS1479 when resolving the declaration. This is a TypeScript resolution problem for that configuration, not a claim that JavaScript require fails or that every NodeNext setup fails.

**[package.json](sandbox:/C:/Web_Components/package.json), lines 13–20**

```js
  "type": "module",
  "description": "Framework-agnostic Spatial Optical Glass Web Components for Vanilla JS, React 18 & 19, Vue 3, and Angular 17+",
  "engines": {
    "node": ">=20"
  },
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/types/index.d.ts",
```

**[package.json](sandbox:/C:/Web_Components/package.json), lines 71–79**

```js
    "./*": {
      "types": "./dist/types/*.d.ts",
      "import": "./dist/*.js",
      "require": "./dist/*.cjs"
    },
    "./register/*": {
      "types": "./dist/types/register/*.d.ts",
      "import": "./dist/register/*.js",
      "require": "./dist/register/*.cjs"
```

**Concrete fix:** Provide condition-specific declarations: .d.ts/.d.mts for ESM and a consistent .d.cts declaration graph for CJS. Nest types under the import/require conditions. Compile real .mts and .cts package consumers under supported Node16/NodeNext/bundler configurations.

#### M6. Tabs do not replay pre-upgrade properties

Tabs implements a prototype value setter but connectedCallback does not delete/replay pre-existing own properties. Reproduced: assigning value before registration initialized the second tab; assigning first after upgrade changed the own property only, while the reflected attribute and selected tab remained second. This causes subtle failures with lazy-loaded custom elements.

**[src/patterns/ui-tabs.js](sandbox:/C:/Web_Components/src/patterns/ui-tabs.js), lines 531–553**

```js
  }

  get value() {
    return this.getAttribute('value') || '';
  }

  set value(val) {
    if (val === null || val === undefined || val === '') {
      this.removeAttribute('value');
    } else {
      this.setAttribute('value', String(val));
    }
  }

  connectedCallback() {
    this._engine = tabsGlass;
    this._railEntry = tabsGlass.register(this._tablist, { isLens: false });
    this._lensEntry = tabsGlass.register(this._lens, { isLens: true });

    if (!this._bound) {
      this._bindRailEvents();
      this._slot.addEventListener('slotchange', this._onSlotChange);
      this._bound = true;
```

**Concrete fix:** Call the shared upgradeProperty helper for every public tabs property before initialization (value, size, orientation, speed), and use a shared declaration/upgrade list across all components. Test setting properties before define, after upgrade, and after reconnect.

#### M7. Drawer and tooltip state APIs are not idempotent

Drawer.show sets open before opening the native dialog. attributeChangedCallback calls show again, resulting in two sil-drawer-open events for one method call. Tooltip.show changes visibility without reflecting open; after a hover/programmatic show, assigning open=false removes an already-absent attribute and does not invoke hide. The published probe reproduced both cases.

**[src/patterns/ui-drawer.js](sandbox:/C:/Web_Components/src/patterns/ui-drawer.js), lines 317–324**

```js
  attributeChangedCallback(name) {
    if (!isBrowser || !this._dialog) return;
    if (name === 'open') {
      if (this.hasAttribute('open')) {
        if (!this._dialog.open) this.show();
      } else if (this._dialog.open) {
        this.close('attribute');
      }
```

**[src/patterns/ui-drawer.js](sandbox:/C:/Web_Components/src/patterns/ui-drawer.js), lines 349–362**

```js
  show(sourceEl = null) {
    if (!isBrowser || !this._dialog) return;
    this._sourceEl = sourceEl instanceof HTMLElement ? sourceEl : (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (!this.hasAttribute('open')) this.setAttribute('open', '');
    if (!this._dialog.open) this._dialog.showModal();
    const firstInput = this.querySelector('input, select, textarea, sil-input, sil-button, button');
    if (firstInput && typeof firstInput.focus === 'function') firstInput.focus();
    else this._closeBtn.focus();

    this.dispatchEvent(new CustomEvent('sil-drawer-open', {
      bubbles: true,
      composed: true,
      detail: { id: this.id || '', placement: this.placement }
    }));
```

**[src/primitives/ui-tooltip.js](sandbox:/C:/Web_Components/src/primitives/ui-tooltip.js), lines 190–212**

```js
  show() {
    if (!isBrowser || this.disabled || !this._bubbleEl) return;
    const hasContent = Boolean(this.getAttribute('text') || this.querySelector('[slot="content"]'));
    if (!hasContent) return;
    this._dismissedByEsc = false;
    this._bubbleEl.hidden = false;
    this.dispatchEvent(new CustomEvent('sil-tooltip-open', { bubbles: true, composed: true }));
  }

  hide() {
    if (!isBrowser || !this._bubbleEl || this._bubbleEl.hidden) return;
    this._bubbleEl.hidden = true;
    this.dispatchEvent(new CustomEvent('sil-tooltip-close', { bubbles: true, composed: true }));
  }

  get text() { return this.getAttribute('text') || ''; }
  set text(val) { val ? this.setAttribute('text', String(val)) : this.removeAttribute('text'); }

  get placement() { return this.getAttribute('placement') || 'top'; }
  set placement(val) { this.setAttribute('placement', String(val || 'top')); }

  get open() { return !this._bubbleEl?.hidden; }
  set open(val) { val ? this.setAttribute('open', '') : this.removeAttribute('open'); }
```

**Concrete fix:** Use one guarded state transition function per component, with old/new equality checks and explicit attribute-reflection protection. Emit an event exactly once per state change. Make property setters invoke the state transition directly, including when the corresponding attribute is already absent.

#### M8. An open select loses document interactions after reconnect

Disconnect removes document listeners but leaves _isOpen true. Reconnect restores rendering but not those listeners, while open() exits early because it still considers itself open. Reproduced: detach/reappend an open select, send Escape, and aria-expanded remains true. This is a lifecycle-state bug, not evidence of a retained global-listener memory leak.

**[src/patterns/ui-dropdown.js](sandbox:/C:/Web_Components/src/patterns/ui-dropdown.js), lines 610–639**

```js
    for (const prop of ['value', 'size', 'variant', 'placeholder', 'disabled', 'speed', 'fillDirection', 'stamp']) {
      if (Object.hasOwn(this, prop)) { const value = this[prop]; delete this[prop]; this[prop] = value; }
    }
    this._engine = dropdownGlass;
    const isAccent = this.getAttribute('variant') === 'accent';

    this._triggerEntry = dropdownGlass.register(this._trigger, { isAccent, opacity: 1.0, layer: 'surface' });
    this._menuEntry = dropdownGlass.register(this._menu, { isAccent, opacity: 0.0, layer: 'overlay' });

    this._syncOptions();

    if (!this._bound) {
      this._bindEvents();
      this._slot.addEventListener('slotchange', this._onSlotChange);
      this._bound = true;
    }

    this._syncState();
  }

  disconnectedCallback() {
    if (this._tl) this._tl.kill();
    if (this._selectTl) this._selectTl.kill();
    gsap.killTweensOf([this._trigger, this._menu]);
    dropdownGlass.unregister(this._triggerEntry);
    dropdownGlass.unregister(this._menuEntry);
    this._triggerEntry = null;
    this._menuEntry = null;
    document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    document.removeEventListener('keydown', this._onDocumentKeyDown);
```

**[src/patterns/ui-dropdown.js](sandbox:/C:/Web_Components/src/patterns/ui-dropdown.js), lines 1155–1158**

```js
  open() {
    if (this._isOpen || this.hasAttribute('disabled')) return;
    this._isOpen = true;
    this._isSelecting = false;
```

**Concrete fix:** Reset/close the select synchronously on disconnect, including animation/open flags, or explicitly reattach open-state listeners on reconnect. Test reconnect while closed, opening, open, selecting, and closing.

#### M9. The stylesheet fallback is erased by component construction

applyStyles prepends a style node when constructable stylesheet adoption fails. Several constructors immediately replace shadowRoot.innerHTML, removing that fallback node. With replaceSync forced to throw in the published runtime, avatar had zero style elements and zero adopted sheets. The supported modern-browser path works, but the explicit CSSOM fallback is broken. This is distinct from the CSS backdrop-filter solid-surface fallback.

**[src/utils/spatial-glass.js](sandbox:/C:/Web_Components/src/utils/spatial-glass.js), lines 90–106**

```js
export const applyStyles = (root, descriptor, cssText) => {
  const doc = root.host.ownerDocument;
  ensureThemeTokens(doc);
  if (root.querySelector('style[data-spatial-glass]') || root.adoptedStyleSheets?.length) return;
  try {
    if (!descriptor.documents.has(doc)) {
      const sheet = new doc.defaultView.CSSStyleSheet();
      sheet.replaceSync(cssText);
      descriptor.documents.set(doc, sheet);
    }
    root.adoptedStyleSheets = [descriptor.documents.get(doc)];
  } catch {
    const style = doc.createElement('style');
    style.setAttribute('data-spatial-glass', '');
    style.textContent = cssText;
    root.prepend(style);
  }
```

**[src/primitives/ui-avatar.js](sandbox:/C:/Web_Components/src/primitives/ui-avatar.js), lines 132–137**

```js
  constructor() {
    super();
    if (!isBrowser) return;
    this.attachShadow({ mode: 'open' });
    applyStyles(this.shadowRoot, avatarSheet, AVATAR_CSS);
    this.shadowRoot.innerHTML = `<span class="avatar" part="avatar" role="img"></span>`;
```

**Concrete fix:** Build DOM before calling applyStyles, append a fragment without replacing the root, or centralize a helper that preserves owned styles. Add a forced CSSOM-fallback test for every component using applyStyles.

#### M10. Per-component tree-shaking works, but baseline cost remains high

A production build from the published package measured 119,108 bytes minified / 39,519 bytes gzip for button registration, including GSAP. One React button measured 40,494 bytes gzip with React external. The whole registry measured 187,565 bytes gzip. Selective imports do shed unused component families, but the shared GSAP/theme machinery imposes a large baseline even on simple controls.

**[src/primitives/ui-button.js](sandbox:/C:/Web_Components/src/primitives/ui-button.js), lines 23–29**

```js
import gsap from 'gsap';
import { controlSizes } from '../tokens/control-sizes.js';
import { irisLight, irisDark } from '../tokens/iris-palette.js';
import {
  HTMLElementBase,
  SPATIAL_GLASS_TOKENS,
  SPATIAL_GLSL_SDF,
```

**[src/utils/spatial-glass.js](sandbox:/C:/Web_Components/src/utils/spatial-glass.js), lines 8–16**

```js
import gsap from 'gsap';
import {
  PRIMITIVES_TOKEN_BODY,
  SHADOW_TOKENS_CSS,
  LIGHT_THEME_VARS_CSS,
  DARK_THEME_VARS_CSS,
  ATELIER_THEME_VARS_CSS,
  NOCTURNE_THEME_VARS_CSS
} from '../tokens/tokens.js';
```

**[src/utils/spatial-glass.js](sandbox:/C:/Web_Components/src/utils/spatial-glass.js), lines 75–84**

```js
  const style = doc.createElement('style');
  style.setAttribute('data-spatial-glass-theme', '');
  style.textContent = [
    `:root {\n${PRIMITIVES_TOKEN_BODY}\n${LIGHT_THEME_VARS_CSS}\n}`,
    `html[data-theme="light"], [data-theme="light"] {\n${LIGHT_THEME_VARS_CSS}\n}`,
    `html[data-theme="dark"], [data-theme="dark"] {\n${DARK_THEME_VARS_CSS}\n}`,
      `html[data-theme="atelier"], [data-theme="atelier"] {\n${ATELIER_THEME_VARS_CSS}\n}`,
    `html[data-theme="nocturne"], [data-theme="nocturne"] {\n${NOCTURNE_THEME_VARS_CSS}\n}`
  ].join('\n');
  (doc.head || doc.documentElement)?.appendChild(style);
```

**Concrete fix:** Separate core DOM/control functionality from optional motion/legacy visual machinery. Deliver theme rules as CSS or only requested themes instead of repeating broad JS token dependencies. Set absolute per-component gzip budgets, not only a threshold relative to the full registry. Keep per-family registration and pure wrapper factory annotations.

### Low

#### L1. OTP accepts a positive fractional length that becomes zero

The getter checks value>0 before flooring. length=0.5 passes the check, floors to 0, and renders zero cells. Reproduced in Chromium. This does not bypass an application’s server-side OTP verification; it is a component validation/DX defect.

**[src/primitives/ui-otp.js](sandbox:/C:/Web_Components/src/primitives/ui-otp.js), lines 225–230**

```js

  get length() { const value = Number(this.getAttribute('length')); return Number.isFinite(value) && value > 0 ? Math.min(12, Math.floor(value)) : 6; }
  set length(val) { this.setAttribute('length', String(val || 6)); }
  get value() { return this._inputEl ? this._inputEl.value : (this.getAttribute('value') || ''); }
  set value(val) { this.setAttribute('value', String(val ?? '').replace(/\D/g, '').slice(0, this.length)); }
  get name() { return this.getAttribute('name') || ''; }
```

**Concrete fix:** Validate an integer in the documented 1–12 range or clamp after flooring with Math.max(1, ...). Choose and document whether invalid lengths throw, clamp, or use the default. Cover fractions, NaN, Infinity, negative/zero values and length changes with existing content.

#### L2. The published Vue quick start uses the retired tag prefix

The Vue isCustomElement example checks ui- although the documented/runtime tags are sil-. Following the quick start causes the compiler to treat sil-* tags as unresolved Vue components. The released README also says Unreleased breaking migration.

**[README.md](sandbox:/C:/Web_Components/README.md), lines 94–102**

```js
export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('ui-'),
        },
      },
    }),
```

**[README.md](sandbox:/C:/Web_Components/README.md), lines 1–5**

```js
# Silica UI

Framework-agnostic custom elements with shared theme tokens, matte surfaces, GSAP motion, and form-associated controls. Includes adapters for React (18 & 19), Vue 3, and Angular (17+).

> Unreleased breaking migration: tags now use `sil-*`, wrappers use `Sil*`, and theme tokens use `--sil-*`. See [migration guide](docs/migration-sil-prefix.md).
```

**Concrete fix:** Change the compiler predicate to tag.startsWith("sil-"). Update release language and stale glass/prototype descriptions. Compile documentation examples against the packed artifact in CI.

#### L3. The tarball includes substantial optional debugging/release material

The tarball contains 591 files, including 234 .map files totaling 3,407,572 bytes: 61.5% of the 5,543,188-byte unpacked package. docs/implementation-plan.md is also shipped because all docs are included. Source maps contain original sources; this is not inherently a secret leak for an MIT library. No tests, node_modules, lockfile, CI config, .env or build configs were present in the archive inventory.

**[package.json](sandbox:/C:/Web_Components/package.json), lines 21–28**

```js
  "files": [
    "dist",
    "docs",
    "README.md",
    "LICENSE",
    "custom-elements.json",
    "vscode.html-data.json"
  ],
```

**[vite.config.js](sandbox:/C:/Web_Components/vite.config.js), lines 80–87**

```js
            build: {
              outDir: 'dist',
              emptyOutDir: true,
              sourcemap: true,
              lib: {
                entry: libraryEntries,
                formats: ['es', 'cjs'],
              },
```

**Concrete fix:** Decide explicitly whether consumers need full sourcesContent maps. If not, exclude them or ship debugging artifacts separately; if yes, document the intentional size tradeoff. Narrow docs to consumer-facing files and add a tarball allowlist/size check.

## Top 5 quick wins

1. **1.1.1: close plain-data injection paths.** Replace avatar/line-chart HTML interpolation, validate chart numbers, and build table col styles through DOM properties (H1, H2, M2).
2. **1.1.1: unify URL and SVG trust rules.** Apply one URL policy to navigation/source links and replace or explicitly constrain the SVG sanitizer (H3, M1).
3. **1.1.1: repair accessible names and simple state regressions.** Name the inner dialog, fix tooltip descriptions/reflection, guard drawer transitions, restore select reconnect behavior and clamp OTP length (M3, M7, M8, L1).
4. **1.1.1: repair the consumer contract.** Correct React/Vue unions and event callbacks, add a typed event map/overloads, fix the Vue compiler example, and ship CJS declarations if CJS TypeScript is supported (M4, M5, L2).
5. **1.1.1 if compatibility permits; otherwise 1.2.0: complete native forms.** Implement submit/reset and form-associated select with packed-package regression fixtures (H4). Add these, hostile-data tests, positive/negative TS consumers, pre-upgrade/reconnect tests and forced fallback tests to the release gate.

Keep motion/theme splitting and broader Angular/SSR integration coverage for a deliberate 1.2.0 pass. The repository workflow already runs Playwright, but package.json prepublishOnly only runs build (line 93); do not infer that a successful publish or existing suite covers the reproduced failures.

## Reproduction evidence

See adjacent runtime-results.json, a11y-results.json, fallback.json, bundles.json, npm-audit-prod.json and npm-audit-all.json. Temporary probe scripts and extracted published package are under C:/workspace/silica-110-audit. Their paths are local audit artifacts, not npm package files.
