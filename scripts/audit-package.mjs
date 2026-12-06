import fs from 'node:fs';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
const filename=process.argv[2] || 'silica-ui-0.1.0.tgz';
const packed=fs.readFileSync(filename),tar=zlib.gunzipSync(packed),files=new Map();
for(let offset=0;offset+512<=tar.length;) {
 const header=tar.subarray(offset,offset+512),read=(a,b)=>header.subarray(a,b).toString().replace(/\0.*$/s,'');
 const name=read(0,100),prefix=read(345,500),size=parseInt(read(124,136).trim(),8)||0;
 if(!name) break;
 const path=(prefix?prefix+'/':'')+name;
 if(header[156]===0 || header[156]===48) files.set(path,tar.subarray(offset+512,offset+512+size));
 offset+=512+Math.ceil(size/512)*512;
}
const names=[...files.keys()].sort(),pkg=JSON.parse(files.get('package/package.json').toString());
const unexpected=names.filter(name=>!name.startsWith('package/dist/') && !['package/package.json','package/README.md','package/LICENSE'].includes(name));
const missing=[];
for(const [key,entry] of Object.entries(pkg.exports)) {
 if(key.includes('*')) continue;
 for(const target of typeof entry==='string'?[entry]:Object.values(entry)) if(!files.has('package/'+target.replace(/^\.\//,''))) missing.push({key,target});
}
const declarations=names.filter(n=>n.endsWith('.d.ts'));
const maps=names.filter(n=>n.endsWith('.map'));
const report={filename,name:pkg.name,version:pkg.version,sha256:crypto.createHash('sha256').update(packed).digest('hex'),packedBytes:packed.length,fileCount:names.length,declarationCount:declarations.length,sourceMapCount:maps.length,sourceMapsEmbedSource:maps.some(n=>JSON.parse(files.get(n)).sourcesContent?.some(Boolean)),readme:files.has('package/README.md'),unexpected,missingExportTargets:missing,files:names};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/package-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,files:undefined},null,2));
if(unexpected.length || missing.length || !report.readme || !declarations.length) process.exitCode=1;
