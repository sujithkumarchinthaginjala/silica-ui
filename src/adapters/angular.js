import * as ngCore from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { ensureElementDefined, registerAll, Snackbar, Toast } from '../index.js';

function createValueAccessor({ selector, prop, events, mapWrite, mapRead, radioMode = false }) {
  class SilicaValueAccessor {
    constructor(elementRef, renderer) {
      this._el = elementRef;
      this._renderer = renderer;
      this._onChange = () => {};
      this._onTouched = () => {};
      this._writing = false;

      const node = elementRef?.nativeElement;
      if (node?.tagName) {
        const tag = node.tagName.toLowerCase();
        ensureElementDefined(tag);
        if (tag === 'ui-radio-group') ensureElementDefined('ui-radio');
      }
      if (node && typeof node.addEventListener === 'function') {
        const handleValue = (e) => {
          if (this._writing) return;
          if (radioMode && node.tagName === 'UI-RADIO') {
            if (node.checked) {
              this._onChange(e?.detail?.value ?? node.value);
            }
            return;
          }
          const next = mapRead ? mapRead(node, e) : node[prop];
          this._onChange(next);
        };

        for (const evt of events) {
          node.addEventListener(evt, handleValue);
        }
        node.addEventListener('blur', () => this._onTouched());
      }
    }

    writeValue(value) {
      const node = this._el?.nativeElement;
      if (!node) return;
      this._writing = true;
      try {
        if (radioMode && node.tagName === 'UI-RADIO') {
          node.checked = value === node.value;
          return;
        }
        const normalized = mapWrite ? mapWrite(value) : (value ?? '');
        if (node[prop] !== normalized) {
          this._renderer.setProperty(node, prop, normalized);
        }
      } finally {
        this._writing = false;
      }
    }

    registerOnChange(fn) {
      this._onChange = fn;
    }

    registerOnTouched(fn) {
      this._onTouched = fn;
    }

    setDisabledState(isDisabled) {
      const node = this._el?.nativeElement;
      if (!node) return;
      this._renderer.setProperty(node, 'disabled', Boolean(isDisabled));
    }
  }

  if (typeof ngCore.ɵɵdefineDirective === 'function' && typeof ngCore.ɵɵdirectiveInject === 'function') {
    const parsedSelectors = selector.split(',').map((s) => {
      const trimmed = s.trim();
      const idx = trimmed.indexOf('[');
      if (idx === -1) return [trimmed];
      const tag = trimmed.slice(0, idx);
      const attr = trimmed.slice(idx + 1, trimmed.indexOf(']'));
      return [tag, attr, ''];
    });

    SilicaValueAccessor.ɵfac = function SilicaValueAccessor_Factory(t) {
      return new (t || SilicaValueAccessor)(
        ngCore.ɵɵdirectiveInject(ngCore.ElementRef),
        ngCore.ɵɵdirectiveInject(ngCore.Renderer2)
      );
    };

    const features = [];
    if (typeof ngCore.ɵɵProvidersFeature === 'function') {
      features.push(
        ngCore.ɵɵProvidersFeature([
          {
            provide: NG_VALUE_ACCESSOR,
            useExisting: ngCore.forwardRef(() => SilicaValueAccessor),
            multi: true,
          },
        ])
      );
    }

    SilicaValueAccessor.ɵdir = ngCore.ɵɵdefineDirective({
      type: SilicaValueAccessor,
      selectors: parsedSelectors,
      standalone: true,
      features,
    });
  }

  return SilicaValueAccessor;
}

export const UiInputValueAccessor = createValueAccessor({
  selector: 'ui-input[formControlName],ui-input[formControl],ui-input[ngModel]',
  prop: 'value',
  events: ['ui-input', 'ui-input-change', 'input', 'change'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el) => el.value,
});

export const UiCheckboxValueAccessor = createValueAccessor({
  selector: 'ui-checkbox[formControlName],ui-checkbox[formControl],ui-checkbox[ngModel]',
  prop: 'checked',
  events: ['ui-checkbox-change', 'change'],
  mapWrite: (v) => Boolean(v),
  mapRead: (el) => Boolean(el.checked),
});

export const UiRadioValueAccessor = createValueAccessor({
  selector:
    'ui-radio-group[formControlName],ui-radio-group[formControl],ui-radio-group[ngModel],ui-radio[formControlName],ui-radio[formControl],ui-radio[ngModel]',
  prop: 'value',
  events: ['ui-radio-change', 'change'],
  radioMode: true,
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el, e) => e?.detail?.value ?? el.value,
});

export const UiToggleValueAccessor = createValueAccessor({
  selector: 'ui-toggle[formControlName],ui-toggle[formControl],ui-toggle[ngModel]',
  prop: 'checked',
  events: ['ui-toggle-change', 'change'],
  mapWrite: (v) => Boolean(v),
  mapRead: (el) => Boolean(el.checked),
});

export const UiDropdownValueAccessor = createValueAccessor({
  selector: 'ui-dropdown[formControlName],ui-dropdown[formControl],ui-dropdown[ngModel]',
  prop: 'value',
  events: ['ui-dropdown-change', 'change'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el, e) => e?.detail?.value ?? el.value,
});

export const SILICA_UI_DIRECTIVES = [
  UiInputValueAccessor,
  UiCheckboxValueAccessor,
  UiRadioValueAccessor,
  UiToggleValueAccessor,
  UiDropdownValueAccessor,
];

export { registerAll, Snackbar, Toast };
