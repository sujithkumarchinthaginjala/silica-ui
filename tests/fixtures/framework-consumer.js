import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { createApp, h, ref, nextTick } from 'vue';
import '@angular/compiler';
import { ElementRef } from '@angular/core';
import { SilOtp, SilCombobox, SilTabs, SilDialog, SilDialogView, SilToast } from 'silica-ui/react';
import { SilOtp as VueOtp } from 'silica-ui/vue';
import { SilCheckboxValueAccessor } from 'silica-ui/angular';
import { Toast, Snackbar } from 'silica-ui';

globalThis.frameworkChecks = {
  notificationHelpers() {
    const toast = Toast.show('Ready');
    const snackbar = Snackbar.show({ message: 'Saved', position: 'bottom-left' });
    return toast?.title === 'Ready' && snackbar?.message === 'Saved' && snackbar.position === 'bottom-left';
  },
  mountReactDialog(node) {
    const root = createRoot(node);
    const render = inline => flushSync(() => root.render(React.createElement(React.Fragment, null,
      React.createElement(SilDialog, { view: 'details' }, React.createElement(SilDialogView, { name: 'details' }, 'Details')),
      React.createElement(SilToast, { inline })
    )));
    render(true);
    return { render, destroy: () => root.unmount() };
  },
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
