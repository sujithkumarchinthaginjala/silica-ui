import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {chromium} from 'playwright';
const sandbox=path.join(os.tmpdir(),'silica-ui-0.1.0-smoke-20261206','sandbox');
const out=path.join(sandbox,'results');fs.mkdirSync(out,{recursive:true});
const only=process.argv.slice(2),apps=only.length?only:['react','vue','angular'];
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];
try {
 for(const app of apps) {
  const root=path.join(sandbox,app,app==='angular'?'dist/angular-smoke/browser':'dist');
  if(!fs.existsSync(path.join(root,'index.html'))) {results.push({app,error:'Production build missing'});continue;}
  const server=http.createServer((req,res)=>{
   const relative=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,''),file=path.resolve(root,relative||'index.html');
   if(!file.startsWith(root+path.sep) && file!==path.join(root,'index.html')) {res.writeHead(403);res.end();return;}
   if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
   const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'})[ext]||'application/octet-stream');res.end(fs.readFileSync(file));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const page=await browser.newPage({viewport:{width:1200,height:900},reducedMotion:'no-preference'}),errors=[],checks={};
  page.on('pageerror',error=>errors.push(error.message));
  const test=async(name,fn)=>{try{checks[name]=await fn();}catch(error){checks[name]={error:error.message};}};
  try {
   await page.goto(`http://127.0.0.1:${server.address().port}`,{waitUntil:'networkidle'});
   await page.locator('#dropdown .trigger').waitFor({timeout:15000});
   await test('render',()=>page.evaluate(()=>({button:!!document.querySelector('#action')?.shadowRoot?.querySelector('button'),dropdown:!!document.querySelector('#dropdown')?.shadowRoot?.querySelector('.trigger')})));
   await test('typedPropsReachDOM',()=>page.evaluate(()=>({buttonSize:document.querySelector('#action').getAttribute('size'),buttonVariant:document.querySelector('#action').getAttribute('variant'),dropdownSize:document.querySelector('#dropdown').getAttribute('size')})));
   await test('webgl',()=>page.evaluate(()=>{
    const hosts=[document.querySelector('#action'),document.querySelector('#dropdown')];
    return hosts.map(host=>{const entry=host._entry || host._triggerEntry,engine=entry?.engine;
     engine?._render();const gl=engine?.renderer?.getContext();let pixels=0;
     if(gl){const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);for(let i=3;i<data.length;i+=4) if(data[i])pixels++;}
     return {tag:host.tagName,available:engine?.available,drawCalls:engine?.renderer?.info.render.calls,coloredPixels:pixels};});
   }));
   await test('gsapButtonMotion',async()=>{
    const button=page.locator('#action button');await button.hover();await page.mouse.down();
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#action').shadowRoot.querySelector('button')).transform!=='none');
    const transform=await button.evaluate(el=>getComputedStyle(el).transform);await page.mouse.up();return {transform,clicks:await page.locator('#clicks').textContent()};
   });
   await test('dropdownMotionAndChange',async()=>{
    await page.locator('#dropdown .trigger').click();
    const motion=await page.locator('#dropdown').evaluate(el=>({timeline:!!el._tl,opacity:getComputedStyle(el.shadowRoot.querySelector('.menu')).opacity}));
    await page.locator('#dropdown').getByRole('option',{name:'Second option'}).click();
    await page.waitForFunction(()=>document.querySelector('#value').textContent?.trim()==='two');
    return {motion,value:await page.locator('#value').textContent(),events:await page.locator('#events').textContent()};
   });
   await test('programmaticWrite',async()=>{await page.locator('#programmatic').click();return page.locator('#dropdown').evaluate(el=>({value:el.value,label:el.shadowRoot.querySelector('.trigger-label').textContent}));});
   if(app==='angular') await test('reactiveForms',async()=>{
    await page.locator('#reactive .trigger').click();await page.locator('#reactive').getByRole('option',{name:'Second option'}).click();await page.locator('#programmatic').focus();
    await page.waitForFunction(()=>document.querySelector('#reactive-value').textContent?.trim()==='two');
    return {value:await page.locator('#reactive-value').textContent(),touched:await page.locator('#touched').textContent()};
   });
   await test('disabledWrite',async()=>{await page.locator('#disable').click();return page.evaluate(()=>({button:document.querySelector('#action').shadowRoot.querySelector('button').disabled,dropdown:document.querySelector('#dropdown').shadowRoot.querySelector('.trigger').disabled,reactive:document.querySelector('#reactive')?.shadowRoot.querySelector('.trigger').disabled}));});
   await page.screenshot({path:path.join(out,`${app}.png`),fullPage:true});
  } catch(error) {checks.startup={error:error.message};}
  results.push({app,checks,errors});await page.close();await new Promise(resolve=>server.close(resolve));
 }
} finally {await browser.close();}
fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
const failed=results.some(result=>result.error || result.errors.length || Object.values(result.checks).some(check=>check?.error) ||
 result.checks.typedPropsReachDOM?.buttonSize!=='sm' || result.checks.typedPropsReachDOM?.dropdownSize!=='sm' ||
 result.checks.dropdownMotionAndChange?.events?.trim()!=='1' || !result.checks.disabledWrite?.button || !result.checks.disabledWrite?.dropdown ||
 result.checks.webgl?.some(entry=>!entry.available || !entry.coloredPixels) ||
 (result.app==='angular' && (result.checks.reactiveForms?.value!=='two' || result.checks.reactiveForms?.touched!=='true' || !result.checks.disabledWrite?.reactive)));
if(failed) process.exitCode=1;
