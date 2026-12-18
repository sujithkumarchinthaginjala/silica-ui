# Migrating to the Silica namespace

This is an unreleased breaking change. Do not publish it as a patch to an existing version. The standalone design prototype is unchanged by this API migration.

| Previous API | New API |
| --- | --- |
| `ui-button`, `ui-input`, other `ui-*` tags | `sil-button`, `sil-input`, corresponding `sil-*` tags |
| `ui-modal`, `ui-modal-view` | `sil-dialog`, `sil-dialog-view` |
| `ui-toggle` | `sil-switch` |
| `ui-dropdown` | `sil-select` |
| `UiButton`, `UiModal`, `UiToggle`, `UiDropdown` | `SilButton`, `SilDialog`, `SilSwitch`, `SilSelect` |
| `ui-modal-close` / `onUiModalClose` | `sil-dialog-close` / `onSilDialogClose` |
| Other `ui-*` events / `onUi*` callbacks | Corresponding `sil-*` events / `onSil*` callbacks |
| `--surface`, `--text`, other shared theme tokens | `--sil-surface`, `--sil-text`, corresponding `--sil-*` tokens |

Update markup, selectors, custom event listeners, framework imports, ref types, CSS overrides, and Angular/Vue template configuration together. Old `ui-*` tags are deliberately not registered. Do not load both releases in one application and expect interoperability.

## Registration

```js
import 'silica-ui/register/button';
import 'silica-ui/register/dialog';
import 'silica-ui/register/switch';
import 'silica-ui/register/select';
```

Or call explicit registrars:

```js
import { defineDialog } from 'silica-ui/dialog';
defineDialog();
```

The existing `/modal`, `/toggle`, `/dropdown` import paths and `defineModal`, `defineToggle`, `defineDropdown` names remain aliases for the NEW elements. They do not register legacy tags. Plain component imports are side-effect free; use `/register/<component>` for automatic registration. Compound imports register their child elements too.

## Values, forms, and sample content

Boolean attributes use presence: omit `disabled` to enable a control; `disabled="false"` still disables it. JavaScript and framework properties accept booleans. Array/object data must be assigned through documented properties (or supported JSON attributes).

Fieldset-disabled state no longer changes the control's own `disabled` attribute. Reset restores the initial connected value for OTP and combobox; form-state callbacks restore supported text-valued controls. File selection cannot be restored programmatically by the browser.

Charts, combobox options, and header navigation no longer include fictitious application data. Supply your own data. Standalone demos contain explicit examples. Plain-text labels such as combobox empty text and slider tick labels are not HTML slots.

See `component-api.md` for the element inventory and `bundle-sizes.md` for measured import costs. `custom-elements.json` and `vscode.html-data.json` ship with the package for editor integration. Metadata describes names, attributes, properties, and statically declared events, slots, and CSS parts. Computed names and detailed event payloads require the source/types.
