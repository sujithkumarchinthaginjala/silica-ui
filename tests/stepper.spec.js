import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({page})=>{
 await page.goto('/demos/stepper.html');
 await page.evaluate(()=>customElements.whenDefined('ui-stepper'));
});

test('supplied deck uses its plates, stages, API and error guards',async({page})=>{
 const flow=page.locator('#playground');
 await expect(flow.getByRole('button',{name:/2. Review/})).toHaveAttribute('aria-current','step');
 await expect(flow.getByRole('region',{name:'Review'})).toBeVisible();
 await flow.getByRole('button',{name:/4. Deploy/}).click();
 await expect(flow).toHaveAttribute('active','1');
 await expect(page.locator('#events')).toContainText('ui-step-blocked');
 await page.locator('#error').check();
 expect(await flow.evaluate(el=>el.next())).toBe(false);
 await expect(flow).toHaveAttribute('active','1');
 await page.locator('#error').uncheck();
 await page.locator('#next').click();
 await expect(flow).toHaveAttribute('active','2');
 await page.locator('#next').click();await page.locator('#next').click();
 await expect(page.locator('#status')).toHaveText('Workflow complete');
 expect(await flow.evaluate(el=>el.matches(':state(completed)'))).toBe(true);
 await page.locator('#reset').click();await expect(flow).toHaveAttribute('active','0');
});

test('vertical split and inline keep one named panel visible',async({page})=>{
 await page.locator('#orientation').selectOption('vertical');
 await page.locator('#layout').selectOption('inline');
 const flow=page.locator('#playground');
 await expect(flow.locator('.inline-panel-host')).toHaveCount(1);
 await expect(flow.getByRole('region',{name:'Review'})).toBeVisible();
 await expect(flow.locator('.stage')).toBeHidden();
 await page.locator('#next').click();
 await expect(flow.getByRole('region',{name:'Approve'})).toBeVisible();
 await expect(flow.locator('ui-step-panel:not([hidden])')).toHaveCount(1);
 await flow.locator('ui-step').nth(2).evaluate(el=>el.label='Updated approval');
 await expect(flow.getByRole('region',{name:'Updated approval'})).toBeVisible();
});

test('keyboard moves focus without activation and skips disabled steps',async({page})=>{
 const example=page.locator('#split-example');
 await example.getByRole('button',{name:/1. Identity/}).focus();
 await page.keyboard.press('End');
 await expect(example.getByRole('button',{name:/2. Access/})).toBeFocused();
 await page.keyboard.press('Home');await page.keyboard.press('Enter');
 await expect(example).toHaveAttribute('active','0');
 await expect(example.getByRole('button',{name:/1. Identity/})).toBeFocused();
 const flow=page.locator('#playground');await page.locator('#linear').uncheck();
 await flow.evaluate(el=>el.dir='rtl');await flow.getByRole('button',{name:/2. Review/}).focus();
 await page.keyboard.press('ArrowRight');await expect(flow.getByRole('button',{name:/1. Scope/})).toBeFocused();
 await expect(flow).toHaveAttribute('active','1');
});

test('Iris and Sapphire colors inherit overrides and sizes use the shared scale',async({page})=>{
 const flow=page.locator('#playground');
 const color=()=>flow.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.plate[aria-current] .plate-index')).color);
 expect(await color()).toBe('oklch(0.479254 0.201039 271.072)');
 await page.locator('#theme').selectOption('dark');await expect.poll(color).toBe('oklch(0.668762 0.174564 266.802)');
 await page.locator('#palette').selectOption('jade');await expect.poll(color).toBe('rgb(52, 211, 153)');
 for(const [size,height] of [['sm',38],['md',46],['lg',54]]) {
  await page.locator('#size').selectOption(size);
  expect(await flow.evaluate(el=>el.shadowRoot.querySelector('.plate').getBoundingClientRect().height)).toBe(height);
 }
 await flow.evaluate(el=>el.style.setProperty('--ui-control-height-lg','62px'));
 expect(await flow.evaluate(el=>el.shadowRoot.querySelector('.plate').getBoundingClientRect().height)).toBe(62);
});

test('lazy properties survive upgrade, reflection notifies and text is safe',async({page})=>{
 const result=await page.evaluate(()=>{
 const C=customElements.get('ui-stepper'), S=customElements.get('ui-step');
 const host=document.createElement('test-deck');host.active=1;host.label='Upgrade flow';
 for(let i=0;i<2;i++){const step=document.createElement('test-step');step.label=i?'Second':'<img src=x>';host.append(step);}
 document.body.append(host);customElements.define('test-step',class extends S {});
 // The deck intentionally accepts ui-step definitions; replace aliases after checking their property upgrade.
 const preserved=host.firstElementChild.label;host.replaceChildren();
 for(let i=0;i<2;i++){const step=document.createElement('ui-step');step.label=i?'Second':preserved;host.append(step);}
 customElements.define('test-deck',class extends C {});
 let event;host.addEventListener('ui-step-change',e=>event=e.detail.index);host.active=0;
 return {preserved,event,active:host.getAttribute('active'),images:host.shadowRoot.querySelectorAll('img').length,label:host.label,focus:host.shadowRoot.delegatesFocus};
 });
 expect(result).toEqual({preserved:'<img src=x>',event:0,active:'0',images:0,label:'Upgrade flow',focus:true});
});

test('reduced motion, forced colors, shared styles and removal cleanup',async({page})=>{
 expect(await page.evaluate(()=>{const a=document.querySelector('#playground'),b=document.querySelector('#split-example');return a.shadowRoot.adoptedStyleSheets[0]===b.shadowRoot.adoptedStyleSheets[0];})).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'});
 const flow=page.locator('#playground');await flow.evaluate(el=>el.active=0);
 expect(await flow.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.plate[aria-current]')).outlineStyle)).toBe('solid');
 expect(await flow.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.plate')).transitionDuration)).toBe('0s');
 const cleanup=await page.evaluate(()=>{const elements=[...document.querySelectorAll('ui-stepper')],first=elements[0];elements.forEach(el=>el.remove());const gone=!document.querySelector('[data-ui-glass-overlay="surface"]');document.body.append(first);return {gone,navs:first.shadowRoot.querySelectorAll('nav').length,styles:first.shadowRoot.adoptedStyleSheets.length};});
 expect(cleanup).toEqual({gone:true,navs:1,styles:1});
});

test('standalone generated demo uses the supplied module with CSS and WebGL fallbacks',async({page})=>{
 await page.addInitScript(()=>{CSSStyleSheet.prototype.replaceSync=()=>{throw Error('unavailable')};const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)};});
 await page.route('https://esm.sh/**',async route=>{const files={'/three@0.160.0':'three/build/three.module.js','/gsap@3.12.5':'gsap/index.js','/gsap-core.js':'gsap/gsap-core.js','/CSSPlugin.js':'gsap/CSSPlugin.js'};await route.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:await readFile(new URL('../node_modules/'+files[new URL(route.request().url()).pathname],import.meta.url),'utf8')});});
 await page.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:''}));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('../demos/ui-stepper-demo.html',import.meta.url).href);
 await page.locator('#next').click();await expect(page.locator('#playground')).toHaveAttribute('active','2');
 expect(await page.locator('#playground').evaluate(el=>Boolean(el.shadowRoot.querySelector('style')))).toBe(true);expect(errors).toEqual([]);
});

test('studio loads the replacement and mobile uses a stacked rail',async({page})=>{
 await page.goto('/#stepper');await expect(page.frameLocator('#demo').getByRole('heading',{name:'Every stage, in focus.'})).toBeVisible();
 await page.goto('/demos/stepper.html');await page.setViewportSize({width:1440,height:1000});
 await page.screenshot({path:'test-results/stepper-deck-light.png',fullPage:true});
 await page.locator('#theme').selectOption('dark');await page.locator('#orientation').selectOption('vertical');await page.locator('#layout').selectOption('inline');
 await page.screenshot({path:'test-results/stepper-deck-dark.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 expect(await page.locator('#playground').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 await page.screenshot({path:'test-results/stepper-deck-mobile.png',fullPage:true});
});

test('lens slides smoothly without stretch distortion, preserves plates, and aligns without border offset',async({page})=>{
 const flow=page.locator('#playground');
 await page.locator('#speed').selectOption('0.4');
 await page.locator('#linear').uncheck();
 await flow.evaluate(el=>el.goTo(0));
 await page.waitForTimeout(1300);

 const firstPlate=flow.locator('.plate').first();
 const initialBox=await firstPlate.boundingBox();
 const initialLens=await flow.locator('.lens').boundingBox();
 expect(Math.abs(initialLens.x-initialBox.x)).toBeLessThanOrEqual(0.5);
 expect(Math.abs(initialLens.y-initialBox.y)).toBeLessThanOrEqual(0.5);

 const slideState=await flow.evaluate(async()=>{
  const stepper=document.querySelector('#playground');
  const before=stepper.shadowRoot.querySelector('.plate');
  const startLeft=stepper.shadowRoot.querySelectorAll('.plate')[0].getBoundingClientRect().left;
  stepper.goTo(2);
  await new Promise(r=>setTimeout(r,120));
  const after=stepper.shadowRoot.querySelector('.plate');
  const lens=stepper.shadowRoot.querySelector('.lens').getBoundingClientRect();
  const target=stepper.shadowRoot.querySelectorAll('.plate')[2].getBoundingClientRect();
  return {
   sameNode:before===after,
   noStretch:Math.abs(lens.width-target.width)<=0.5,
   midFlight:lens.left>startLeft+5 && lens.left<target.left-5,
   lensAnimating:Boolean(stepper._lensTween?.isActive())
  };
 });
 expect(slideState).toEqual({sameNode:true,noStretch:true,midFlight:true,lensAnimating:true});

 await page.waitForTimeout(1200);
 const settledBox=await flow.locator('.plate').nth(2).boundingBox();
 const settledLens=await flow.locator('.lens').boundingBox();
 expect(Math.abs(settledLens.x-settledBox.x)).toBeLessThanOrEqual(0.5);
 expect(Math.abs(settledLens.width-settledBox.width)).toBeLessThanOrEqual(0.5);
});
