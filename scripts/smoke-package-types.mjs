import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import crypto from 'node:crypto';
const root=path.join(os.tmpdir(),'silica-ui-0.1.0-smoke-20261206','sandbox');
const results=[];
for(const app of ['react','vue','angular']) {
 const appRoot=path.join(root,app),require=createRequire(path.join(appRoot,'package.json')),ts=require('typescript');
 const file=path.join(appRoot,'src/editor-probe.ts').replaceAll('\\','/');
 const source=app==='react'
  ? `import {UiDropdown} from 'silica-ui/react';import type {ComponentProps} from 'react';type Props=ComponentProps<typeof UiDropdown>;const config:Props={ size:'sm' };const handler:NonNullable<Props['onChange']>=event=>{const selected:string=event.detail.value;void selected;};void [config,handler];`
  : app==='vue'
  ? `import {UiDropdown} from 'silica-ui/vue';type Props=InstanceType<typeof UiDropdown>['$props'];const config:Props={ size:'sm' };const handler:NonNullable<Props['onChange']>=event=>{const selected:string=event.detail.value;void selected;};void [config,handler];`
  : `import type {UiDropdown} from 'silica-ui/dropdown';import type {UiDropdownValueAccessor} from 'silica-ui/angular';declare const element:UiDropdown;declare const accessor:UiDropdownValueAccessor;element.value;accessor.writeValue('one');const selected:string=element.value;void selected;`;
 const options={strict:true,skipLibCheck:false,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,esModuleInterop:true};
 const host={getScriptFileNames:()=>[file],getScriptVersion:()=> '1',getScriptSnapshot:f=>{const text=f===file?source:ts.sys.readFile(f);return text==null?undefined:ts.ScriptSnapshot.fromString(text);},getCurrentDirectory:()=>appRoot,getCompilationSettings:()=>options,getDefaultLibFileName:o=>ts.getDefaultLibFilePath(o),fileExists:f=>f===file||ts.sys.fileExists(f),readFile:f=>f===file?source:ts.sys.readFile(f),readDirectory:ts.sys.readDirectory,directoryExists:ts.sys.directoryExists,getDirectories:ts.sys.getDirectories};
 const service=ts.createLanguageService(host);
 const completionAt=app==='angular'?source.indexOf('element.value')+'element.'.length:source.indexOf('{ size:')+2;
 const completions=service.getCompletionsAtPosition(file,completionAt,{includeCompletionsForModuleExports:false})?.entries.map(e=>e.name)||[];
 const hover=service.getQuickInfoAtPosition(file,source.lastIndexOf('.value')+2);
 const quickInfo=ts.displayPartsToString(hover?.displayParts);
 const diagnostics=ts.getPreEmitDiagnostics(service.getProgram()).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n'));
 const required=app==='angular'?['value','open','disabled']:['size','value','onChange'];
 const hashes=['dist/button.js','dist/dropdown.js','dist/adapters/vue.js'].map(relative=>{
  const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  return {file:relative,identical:hash(path.join(appRoot,'node_modules/silica-ui',relative))===hash(path.resolve(relative))};
 });
 const pkg=JSON.parse(fs.readFileSync(path.join(appRoot,'node_modules/silica-ui/package.json'),'utf8'));
 results.push({app,typescript:ts.version,packageVersion:pkg.version,requiredCompletions:required,found:required.filter(n=>completions.includes(n)),quickInfo,diagnostics,installedArtifact:hashes});service.dispose();
}
fs.mkdirSync(path.join(root,'results'),{recursive:true});fs.writeFileSync(path.join(root,'results/types-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.diagnostics.length||r.found.length!==r.requiredCompletions.length||!r.quickInfo.includes('string')||r.installedArtifact.some(h=>!h.identical))) process.exitCode=1;
