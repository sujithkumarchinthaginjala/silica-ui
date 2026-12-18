import { defineInput } from '../primitives/ui-input.js';
import { defineCheckbox } from '../primitives/ui-checkbox.js';
import { defineRadio } from '../primitives/ui-radio.js';
import { defineToggle } from '../primitives/ui-toggle.js';
import { defineDropdown } from '../patterns/ui-dropdown.js';
import { defineSlider } from '../primitives/ui-slider.js';
import { defineNumberField } from '../primitives/ui-number-field.js';
import { defineTextarea } from '../primitives/ui-textarea.js';
import { defineTagInput } from '../primitives/ui-tag-input.js';
import { defineCombobox } from '../patterns/ui-combobox.js';
import { defineOtp } from '../primitives/ui-otp.js';
import { defineInputGroup } from '../primitives/ui-input-group.js';
import * as ngCore from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { registerAll, registerIcons, setIconResolver, Snackbar, Toast } from '../index.js';

function createValueAccessor({ register, selector, prop, events, mapWrite, mapRead, radioMode = false }) {
  class SilicaValueAccessor {
    constructor(elementRef, renderer) {
      this._el = elementRef;
      this._renderer = renderer;
      this._onChange = () => {};
      this._onTouched = () => {};
      this._writing = false;
      this._cleanups = [];

      const node = elementRef?.nativeElement;
      if (node?.tagName) {
        register();
      }
      if (node && typeof node.addEventListener === 'function') {
        const handleValue = (e) => {
          if (this._writing) return;
          if (radioMode && node.tagName === 'SIL-RADIO') {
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
          this._cleanups.push(() => node.removeEventListener(evt, handleValue));
        }
        const touched = () => this._onTouched();
        node.addEventListener('blur', touched);
        this._cleanups.push(() => node.removeEventListener('blur', touched));
      }
    }

    ngOnDestroy() { this._cleanups.forEach(cleanup => cleanup()); }

    writeValue(value) {
      const node = this._el?.nativeElement;
      if (!node) return;
      this._writing = true;
      try {
        if (radioMode && node.tagName === 'SIL-RADIO') {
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

export const SilInputValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineInput(); },
  selector: 'sil-input[formControlName],sil-input[formControl],sil-input[ngModel]',
  prop: 'value',
  events: ['sil-input'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el) => el.value,
});

export const SilCheckboxValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineCheckbox(); },
  selector: 'sil-checkbox[formControlName],sil-checkbox[formControl],sil-checkbox[ngModel]',
  prop: 'checked',
  events: ['sil-checkbox-change'],
  mapWrite: (v) => Boolean(v),
  mapRead: (el) => Boolean(el.checked),
});

export const SilRadioValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineRadio(); },
  selector: 'sil-radio-group[formControlName],sil-radio-group[formControl],sil-radio-group[ngModel],sil-radio[formControlName],sil-radio[formControl],sil-radio[ngModel]',
  prop: 'value',
  events: ['sil-radio-change'],
  radioMode: true,
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el, e) => e?.detail?.value ?? el.value,
});

export const SilSwitchValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineToggle(); },
  selector: 'sil-switch[formControlName],sil-switch[formControl],sil-switch[ngModel]',
  prop: 'checked',
  events: ['sil-switch-change'],
  mapWrite: (v) => Boolean(v),
  mapRead: (el) => Boolean(el.checked),
});

export const SilSelectValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineDropdown(); },
  selector: 'sil-select[formControlName],sil-select[formControl],sil-select[ngModel]',
  prop: 'value',
  events: ['sil-select-change'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el, e) => e?.detail?.value ?? el.value,
});

export const SilSliderValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineSlider(); },
  selector: 'sil-slider[formControlName],sil-slider[formControl],sil-slider[ngModel]',
  prop: 'value',
  events: ['sil-slider-input'],
  mapWrite: (v) => (v == null ? 0 : Number(v)),
  mapRead: (el) => Number(el.value),
});

export const SilNumberFieldValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineNumberField(); },
  selector: 'sil-number-field[formControlName],sil-number-field[formControl],sil-number-field[ngModel]',
  prop: 'value',
  events: ['sil-number-change'],
  mapWrite: (v) => (v == null ? 0 : Number(v)),
  mapRead: (el) => Number(el.value),
});

export const SilTextareaValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineTextarea(); },
  selector: 'sil-textarea[formControlName],sil-textarea[formControl],sil-textarea[ngModel]',
  prop: 'value',
  events: ['sil-textarea-input'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el) => el.value,
});

export const SilTagInputValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineTagInput(); },
  selector: 'sil-tag-input[formControlName],sil-tag-input[formControl],sil-tag-input[ngModel]',
  prop: 'tags',
  events: ['sil-tag-change'],
  mapWrite: (v) => (Array.isArray(v) ? v : (v == null ? '' : String(v))),
  mapRead: (el) => el.tags,
});

export const SilComboboxValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineCombobox(); },
  selector: 'sil-combobox[formControlName],sil-combobox[formControl],sil-combobox[ngModel]',
  prop: 'value',
  events: ['sil-combobox-change'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el) => el.value,
});

export const SilOtpValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineOtp(); },
  selector: 'sil-otp[formControlName],sil-otp[formControl],sil-otp[ngModel]',
  prop: 'value',
  events: ['sil-otp-input'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el) => el.value,
});

export const SilInputGroupValueAccessor = /* @__PURE__ */ createValueAccessor({
  register: () => { defineInputGroup(); },
  selector: 'sil-input-group[formControlName],sil-input-group[formControl],sil-input-group[ngModel]',
  prop: 'value',
  events: ['sil-input-group-input'],
  mapWrite: (v) => (v == null ? '' : String(v)),
  mapRead: (el) => el.value,
});

export const SILICA_UI_DIRECTIVES = [
  SilInputValueAccessor,
  SilCheckboxValueAccessor,
  SilRadioValueAccessor,
  SilSwitchValueAccessor,
  SilSelectValueAccessor,
  SilSliderValueAccessor,
  SilNumberFieldValueAccessor,
  SilTextareaValueAccessor,
  SilTagInputValueAccessor,
  SilComboboxValueAccessor,
  SilOtpValueAccessor,
  SilInputGroupValueAccessor,
];

export { registerAll, registerIcons, setIconResolver, Snackbar, Toast };
