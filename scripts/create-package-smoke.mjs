// Creates consumer fixtures outside the repository. Angular's workspace is scaffolded by its CLI first.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const root = path.join(os.tmpdir(), 'silica-ui-0.1.0-smoke-20261206', 'sandbox');
const write = (app, file, content) => { const target=path.join(root,app,file); fs.mkdirSync(path.dirname(target),{recursive:true}); fs.writeFileSync(target,content); };
const json = (app,file,value) => write(app,file,JSON.stringify(value,null,2)+'\n');
const css = 'body{font:16px system-ui;background:#f3f5f8;color:#202b41;margin:40px}main{max-width:720px}section{margin:24px 0;padding:20px;border:1px solid #ccd3df;border-radius:12px}button{margin:8px;padding:8px}output{display:block;padding:8px}ui-dropdown{margin:16px}';
const tsconfig={compilerOptions:{target:'ES2022',module:'ESNext',moduleResolution:'Bundler',lib:['ES2022','DOM','DOM.Iterable'],strict:true,skipLibCheck:false,noEmit:true,jsx:'react-jsx',esModuleInterop:true,allowSyntheticDefaultImports:true},include:['src']};
for(const app of ['react','vue']) {
 json(app,'package.json',{name:`silica-smoke-${app}`,version:'0.0.0',private:true,type:'module',scripts:{build:app==='react'?'tsc --noEmit && vite build':'vue-tsc --noEmit && vite build',dev:'vite --host 127.0.0.1'},dependencies:app==='react'?{react:'19.3.1','react-dom':'19.3.1'}:{vue:'3.5.47'},devDependencies:{vite:'6.4.6',typescript:'5.9.3',...(app==='react'?{'@types/react':'^19.0.0','@types/react-dom':'^19.0.0'}:{'vue-tsc':'^3.0.0','@vitejs/plugin-vue':'5.2.4'})}});
 json(app,'tsconfig.json',tsconfig);
 write(app,'index.html',`<!doctype html><html data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Silica ${app} tarball smoke</title></head><body><div id="app"></div><script type="module" src="/src/main.${app==='react'?'tsx':'ts'}"></script></body></html>`);
 write(app,'src/style.css',css);
}
write('react','src/main.tsx',`import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {UiButton,UiDropdown} from 'silica-ui/react';
import './style.css';
function App(){
 const [value,setValue]=useState('one'),[events,setEvents]=useState(0),[clicks,setClicks]=useState(0),[disabled,setDisabled]=useState(false);
 return <main><h1>React tarball smoke</h1><section>
 <UiButton id="action" size="sm" variant="accent" disabled={disabled} onClick={()=>setClicks(n=>n+1)}>Run action</UiButton>
 <UiDropdown id="dropdown" size="sm" variant="accent" value={value} disabled={disabled} onChange={event=>{setValue(event.detail.value);setEvents(n=>n+1);}}>
 <option value="one">First option</option><option value="two">Second option</option></UiDropdown>
 </section><output id="value">{value}</output><output id="events">{events}</output><output id="clicks">{clicks}</output>
 <button id="programmatic" onClick={()=>setValue('one')}>Set first</button><button id="disable" onClick={()=>setDisabled(v=>!v)}>Toggle disabled</button></main>;
}
createRoot(document.getElementById('app')!).render(<React.StrictMode><App/></React.StrictMode>);
`);
write('react','src/types-smoke.ts',`import type {ComponentProps} from 'react';
import {UiButton,UiDropdown} from 'silica-ui/react';
import type {UiDropdown as DropdownElement} from 'silica-ui/dropdown';
type Props=ComponentProps<typeof UiDropdown>;
const props:Props={size:'sm',value:'one',onChange:e=>{const value:string=e.detail.value;void value;}};
// @ts-expect-error Invalid sizes must be rejected, not silently accepted as any.
const bad:ComponentProps<typeof UiButton>={size:'huge'};
declare const element:DropdownElement;
const value:string=element.value; element.open();
void [props,bad,value];
`);
write('vue','vite.config.ts',`import {defineConfig} from 'vite';import vue from '@vitejs/plugin-vue';export default defineConfig({plugins:[vue()]});`);
write('vue','src/main.ts',`import {createApp} from 'vue';import {SilicaUI} from 'silica-ui/vue';import App from './App.vue';import './style.css';createApp(App).use(SilicaUI).mount('#app');`);
write('vue','src/App.vue',`<script setup lang="ts">
import {ref} from 'vue';import {UiButton,UiDropdown} from 'silica-ui/vue';import type {UiDropdownChangeDetail} from 'silica-ui';
const value=ref('one'),events=ref(0),clicks=ref(0),disabled=ref(false);
function changed(event:CustomEvent<UiDropdownChangeDetail>){events.value++;if(event.detail.value!==value.value) throw Error('v-model did not update');}
</script>
<template><main><h1>Vue tarball smoke</h1><section>
<UiButton id="action" size="sm" variant="accent" :disabled="disabled" @click="clicks++">Run action</UiButton>
<UiDropdown id="dropdown" size="sm" variant="accent" v-model="value" :disabled="disabled" @change="changed"><option value="one">First option</option><option value="two">Second option</option></UiDropdown>
</section><output id="value">{{value}}</output><output id="events">{{events}}</output><output id="clicks">{{clicks}}</output>
<button id="programmatic" @click="value='one'">Set first</button><button id="disable" @click="disabled=!disabled">Toggle disabled</button></main></template>`);
write('vue','src/types-smoke.ts',`import {UiButton,UiDropdown} from 'silica-ui/vue';
type Props=InstanceType<typeof UiDropdown>['$props'];
const props:Props={modelValue:'one',size:'sm'};
type Change=NonNullable<Props['onChange']>;
const change:Change=event=>{const value:string=event.detail.value;void value;};
// @ts-expect-error Invalid sizes must be rejected.
const bad:InstanceType<typeof UiButton>['$props']={size:'huge'};
void [props,change,bad];`);
if(fs.existsSync(path.join(root,'angular','angular.json'))) {
 write('angular','src/main.ts',`import {bootstrapApplication} from '@angular/platform-browser';import {provideZoneChangeDetection} from '@angular/core';import {App} from './app/app';bootstrapApplication(App,{providers:[provideZoneChangeDetection()]}).catch(console.error);`);
 write('angular','src/styles.css',css);
 write('angular','src/app/app.ts',`import {Component,CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule,ReactiveFormsModule,FormControl,FormGroup} from '@angular/forms';
import {UiDropdownValueAccessor} from 'silica-ui/angular';
import type {UiDropdown as DropdownElement,UiDropdownChangeDetail} from 'silica-ui';
@Component({selector:'app-root',standalone:true,imports:[FormsModule,ReactiveFormsModule,UiDropdownValueAccessor],schemas:[CUSTOM_ELEMENTS_SCHEMA],template:
\`<main><h1>Angular tarball smoke</h1><section>
<ui-button id="action" size="sm" variant="accent" [disabled]="disabled" (click)="clicks=clicks+1">Run action</ui-button>
<ui-dropdown id="dropdown" size="sm" variant="accent" [(ngModel)]="value" (change)="changed($event)" [disabled]="disabled"><option value="one">First option</option><option value="two">Second option</option></ui-dropdown>
</section><output id="value">{{value}}</output><output id="events">{{events}}</output><output id="clicks">{{clicks}}</output>
<button id="programmatic" (click)="value='one';form.controls.choice.setValue('one')">Set first</button><button id="disable" (click)="toggleDisabled()">Toggle disabled</button>
<form [formGroup]="form"><ui-dropdown id="reactive" size="sm" formControlName="choice"><option value="one">First option</option><option value="two">Second option</option></ui-dropdown></form>
<output id="reactive-value">{{form.controls.choice.value}}</output><output id="touched">{{form.controls.choice.touched}}</output>
</main>\`})
export class App {value='one';events=0;clicks=0;disabled=false;form=new FormGroup({choice:new FormControl('one',{nonNullable:true})});
changed(event:Event){const e=event as CustomEvent<UiDropdownChangeDetail>;if(e.detail.value) this.events++;}
toggleDisabled(){this.disabled=!this.disabled;if(this.disabled)this.form.disable();else this.form.enable();}
typedElement(element:DropdownElement){const value:string=element.value;return value;}
}`);
 const config=JSON.parse(fs.readFileSync(path.join(root,'angular','angular.json'),'utf8'));
 const project=Object.values(config.projects)[0], build=project.architect.build;
 build.options.polyfills=['zone.js']; // Test conventional zone-backed Angular forms.
 json('angular','angular.json',config);
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'angular','package.json'),'utf8'));pkg.dependencies['@angular/forms']=pkg.dependencies['@angular/core'];pkg.dependencies['zone.js']='~0.15.1';json('angular','package.json',pkg);
}
// Keep the CLI's default budgets. Split heavyweight 3D code instead of raising limits.
write('react','vite.config.ts',`import {defineConfig} from 'vite';export default defineConfig({build:{rollupOptions:{output:{manualChunks:{three:['three'],gsap:['gsap'],react:['react','react-dom','react-dom/client']}}}}});`);
write('vue','vite.config.ts',`import {defineConfig} from 'vite';import vue from '@vitejs/plugin-vue';export default defineConfig({plugins:[vue()],build:{rollupOptions:{output:{manualChunks:{three:['three'],gsap:['gsap'],vue:['vue']}}}}});`);
if(fs.existsSync(path.join(root,'angular','angular.json'))) {
 const app=fs.readFileSync(path.join(root,'angular','src/app/app.ts'),'utf8');
 write('angular','src/app/workflow.ts',app.replace('export class App','export class Workflow'));
 write('angular','src/app/app.ts',`import {Component} from '@angular/core';import {RouterOutlet} from '@angular/router';@Component({selector:'app-root',standalone:true,imports:[RouterOutlet],template:'<router-outlet />'}) export class App {}`);
 write('angular','src/main.ts',`import {bootstrapApplication} from '@angular/platform-browser';import {provideZoneChangeDetection} from '@angular/core';import {provideRouter} from '@angular/router';import {App} from './app/app';bootstrapApplication(App,{providers:[provideZoneChangeDetection(),provideRouter([{path:'',loadComponent:()=>import('./app/workflow').then(m=>m.Workflow)}])]}).catch(console.error);`);
}
console.log(root);
