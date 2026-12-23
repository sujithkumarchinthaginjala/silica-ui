import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { build } from 'vite';
import { chromium } from '@playwright/test';

// Isolate framework peers from the library's own node_modules and install the
// packed release, exercising precisely the files a consumer receives.
process.env.DOTNET_CLI_TELEMETRY_OPTOUT = '1';
process.env.POWERSHELL_TELEMETRY_OPTOUT = '1';
process.env.VSCODE_TELEMETRY_LEVEL = 'off';
const directory = process.env.SILICA_CONSUMER_DIR
  ? resolve(process.env.SILICA_CONSUMER_DIR)
  : mkdtempSync(join(tmpdir(), 'silica-consumer-'));
console.log('Consumer workspace:', directory);

const npmCli = process.env.npm_execpath?.endsWith('npm-cli.js') ? process.env.npm_execpath : null;
const npm = npmCli ? process.execPath : process.platform === 'win32' ? 'npm.cmd' : 'npm';
const runNpm = (args, cwd) => execFileSync(npm, npmCli ? [npmCli, ...args] : args, {
  cwd, shell: !npmCli && process.platform === 'win32', encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'], timeout: 180000,
});

if (!process.env.SILICA_CONSUMER_OFFLINE) {
  mkdirSync(directory, { recursive: true });
  const packDirectory = mkdtempSync(join(directory, 'pack-'));
  const manifest = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
  const packageName = manifest.name.replace(/^@/, '').replace('/', '-');
  const archive = join(packDirectory, packageName + '-' + manifest.version + '.tgz');

  // A publish lifecycle can affect npm output or inherit dry-run settings.
  // Use the actual archive, in a fresh directory, instead of parsing CLI JSON.
  runNpm(['pack', '.', '--ignore-scripts', '--dry-run=false', '--workspaces=false',
    '--json=false', '--pack-destination', packDirectory], process.cwd());
  const packedFile = statSync(archive, { throwIfNoEntry: false });
  assert.ok(packedFile?.isFile() && packedFile.size > 0, 'npm pack did not create the expected archive: ' + archive);

  writeFileSync(join(directory, 'package.json'), JSON.stringify({
    name: 'silica-consumer-check', private: true, type: 'module', dependencies: {
      'silica-ui': 'file:' + archive.replaceAll('\\', '/'),
      react: '18.3.1', 'react-dom': '18.3.1', '@types/react': '^18', '@types/react-dom': '^18', vue: '^3.5',
      '@angular/core': '^19.2', '@angular/common': '^19.2', '@angular/forms': '^19.2', '@angular/compiler': '^19.2', rxjs: '^7.8',
    },
  }));
  console.log('Installing isolated packed-package consumers...');
  runNpm(['install', '--ignore-scripts', '--dry-run=false', '--workspaces=false',
    '--fetch-retries=0', '--fetch-timeout=20000', '--no-audit', '--no-fund'], directory);
}
for(const file of ['framework-consumer.js','consumer-types.tsx'])copyFileSync(resolve('tests/fixtures',file),join(directory,file));
const config=JSON.parse(readFileSync('tsconfig.consumer.json'));config.include=['consumer-types.tsx'];writeFileSync(join(directory,'tsconfig.json'),JSON.stringify(config));
execFileSync(resolve('node_modules/.bin/tsc' + (process.platform==='win32'?'.cmd':'')),['-p',join(directory,'tsconfig.json')],{shell:process.platform==='win32',stdio:'inherit'});
const result=await build({configFile:false,root:directory,define:{'process.env.NODE_ENV':JSON.stringify('production')},logLevel:'error',build:{write:false,minify:true,lib:{entry:join(directory,'framework-consumer.js'),formats:['iife'],name:'FrameworkConsumer'}}});
const code=(Array.isArray(result)?result[0]:result).output.find(item=>item.type==='chunk').code;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
try {
 const page=await browser.newPage();page.on('pageerror', error => console.error('Browser:', error.message));await page.addScriptTag({content:code});
 const results=await page.evaluate(async()=>{
  const errors=[],check=(ok,m)=>{if(!ok)errors.push(m)};
  check(frameworkChecks.notificationHelpers(), 'notification helpers register their own elements');
  const dialogHost=document.createElement('div');document.body.append(dialogHost);const dialog=frameworkChecks.mountReactDialog(dialogHost);
  check(dialogHost.querySelector('sil-dialog-view').getAttribute('name')==='details','React dialog view name reflects');
  check(dialogHost.querySelector('sil-toast').hasAttribute('inline'),'React toast inline');
  dialog.render(false);check(!dialogHost.querySelector('sil-toast').hasAttribute('inline'),'React toast inline removed');dialog.destroy();
  const reactHost=document.createElement('div');document.body.append(reactHost);const react=frameworkChecks.mountReact(reactHost);
  const otp=reactHost.querySelector('sil-otp');check(otp.label==='React verification','React label');check(otp.disabled,'React boolean');
  react.render({value:'654321'});check(!otp.disabled,'React removed boolean');check(otp.label==='','React removed label');check(otp.value==='654321','React controlled value');
  const vueHost=document.createElement('div');document.body.append(vueHost);const vue=await frameworkChecks.mountVue(vueHost);const vo=vueHost.querySelector('sil-otp');
  check(vo.label==='Vue verification','Vue label');const input=vo.shadowRoot.querySelector('input');input.value='112233';input.dispatchEvent(new Event('input',{bubbles:true,composed:true}));await vue.tick();check(vue.value.value==='112233','Vue model');check(vue.updates()===1,'Vue exactly once');
  const checkbox=document.createElement('sil-checkbox');document.body.append(checkbox);const ng=frameworkChecks.angular(checkbox);ng.accessor.writeValue(true);check(checkbox.checked,'Angular write');checkbox.checked=false;checkbox.dispatchEvent(new CustomEvent('sil-checkbox-change',{detail:{checked:false}}));checkbox.dispatchEvent(new Event('change'));check(ng.changes.length===1,'Angular exactly once');ng.accessor.ngOnDestroy();checkbox.dispatchEvent(new CustomEvent('sil-checkbox-change'));check(ng.changes.length===1,'Angular cleanup');
  check(!customElements.get('sil-table'), 'unrelated table stays unregistered');
  const tabsHost=document.createElement('div');document.body.append(tabsHost);const destroyTabs=frameworkChecks.mountReactTabs(tabsHost);check(Boolean(customElements.get('sil-tab-panel')), 'compound child registration');destroyTabs();
  react.destroy();vue.destroy();return errors;
 });
 assert.deepEqual(results,[]);
 console.log('PASS: packed-package TypeScript consumers, React controlled/removed props, Vue model update and Angular CVA notification/cleanup.');
}finally{await browser.close()}
