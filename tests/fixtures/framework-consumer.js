import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { createApp, h, ref, nextTick } from 'vue';
import '@angular/compiler';
import { ElementRef } from '@angular/core';
import { SilOtp, SilCombobox, SilTabs } from 'silica-ui/react';
import { SilOtp as VueOtp } from 'silica-ui/vue';
import { SilCheckboxValueAccessor } from 'silica-ui/angular';

globalThis.frameworkChecks = {
  mountReactTabs(node) {
    const root = createRoot(node);
    flushSync(() => root.render(React.createElement(SilTabs)));
    return () => root.unmount();
  },
  mountReact(node) {
    const root = createRoot(node);
    const render = props => flushSync(() => root.render(React.createElement(SilOtp, props)));
    render({ label: 'React verification', disabled: true, value: '123456' });
    return { render, destroy: () => root.unmount() };
  },
  async mountVue(node) {
    const value = ref('123456');
    let updates = 0;
    const app = createApp({ render: () => h(VueOtp, { label: 'Vue verification', modelValue: value.value, 'onUpdate:modelValue': v => { value.value = v; updates++; } }) });
    app.mount(node);
    return { value, updates: () => updates, tick: nextTick, destroy: () => app.unmount() };
  },
  angular(node) {
    const accessor = new SilCheckboxValueAccessor(new ElementRef(node), { setProperty: (el, key, value) => { el[key] = value; } });
    const changes = [];
    accessor.registerOnChange(v => changes.push(v));
    return { accessor, changes };
  },
};
