// The checked-in HTML is also the GitHub Pages entry. Rebuild each named
// entry from source and relink its hash when producing a release directory.
import {mkdir,readFile,writeFile,copyFile,rm,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url), out=new URL('release/public/',root);
const digest=b=>createHash('sha256').update(b).digest('hex').slice(0,12);
const files=await readdir(root);
const list=files.filter(f=>/^(?:index|camp|field|trial|archive|insights|lantern|expedition)\.html$/.test(f));
const pages=await Promise.all(list.map(async name=>[name,await readFile(new URL(name,root),'utf8')]));
const scripts=new Map();
for(const [,page] of pages){
 for(const [,old,stem] of page.matchAll(/data-(?:game|extra)-entry="(([a-z-]+)\.[0-9a-f]{12}\.mjs)"/g)){
  if(scripts.has(old))continue;
  const r=await build({entryPoints:[fileURLToPath(new URL(stem+'.mjs',root))],bundle:true,write:false,format:'esm',target:'es2022',minify:true});
  const data=r.outputFiles[0].contents;
  scripts.set(old,{name:stem+'.'+digest(data)+'.mjs',data});
 }
}
const boot=await readFile(new URL('boot.js',root)),loader='boot.'+digest(boot)+'.js';
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
const copy=name=>copyFile(new URL(name,root),new URL(name,out));
for(const file of files)if(/^(?:[a-z-]+\.mjs|[a-z-]+\.css|court(?:-archive)?\.js|_headers|_routes\.json|_worker\.js|version\.json)$/.test(file))await copy(file);
for(const dir of ['art','fonts','audio']){
 await mkdir(new URL(dir+'/',out));
 for(const file of await readdir(new URL(dir+'/',root))){
  if(!file.startsWith('.')&&(/^(?:.*\.(?:webp|woff2|txt)|README\.md)$/.test(file)||['pot-break.mp3','horse-path-loop.mp3','SOURCES.md'].includes(file)))await copy(dir+'/'+file);
 }
}
await writeFile(new URL(loader,out),boot);
for(const {name,data} of scripts.values())await writeFile(new URL(name,out),data);
for(let [name,s] of pages){
 s=s.replace(/boot\.[0-9a-f]{12}\.js/g,loader);
 for(const [old,asset] of scripts)s=s.replaceAll(old,asset.name);
 await writeFile(new URL(name,out),s);
}
console.log('Built',pages.length,'pages and',scripts.size,'bundles.');
