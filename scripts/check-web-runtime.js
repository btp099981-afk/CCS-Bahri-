const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve('www');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
let checked=0;
for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
 const attrs=match[1],body=match[2];
 const src=(attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)||[])[1];
 if(src){
  if(src.startsWith('./')){
   const target=path.resolve(root,src.slice(2));
   if(!target.startsWith(root+path.sep)||!fs.existsSync(target))throw new Error('Missing local script: '+src);
   if(/\.js(?:[?#].*)?$/.test(src)){
    try{new vm.Script(fs.readFileSync(target,'utf8'),{filename:src});checked++}
    catch(error){console.error(error.stack);process.exit(1)}
   }
  }
  continue;
 }
 if(!body.trim())continue;
 const type=(attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)||[])[1]||'text/javascript';
 if(type==='module'||type==='text/javascript'||type==='application/javascript'){
  try{new vm.Script(body,{filename:'www/index.html:inline-'+(++checked)+'.js'})}
  catch(error){console.error(error.stack);process.exit(1)}
 }
}
const library=JSON.parse(fs.readFileSync(path.join(root,'content/learning-library-ar.json'),'utf8'));
for(const key of ['visuals','studies','readings'])if(!Array.isArray(library[key])||!library[key].length)throw new Error('Learning library section missing: '+key);
for(const item of library.visuals){const file=path.join(root,'content',item.file);if(!fs.existsSync(file))throw new Error('Missing visual resource: '+item.file)}
if(!html.includes('id="page-home"')||!fs.readFileSync(path.join(root,'premium-mobile.js'),'utf8').includes("const minimal=$('#page-home .scoc-home-minimal')"))throw new Error('Home dashboard recovery hook missing');

const premium=fs.readFileSync(path.join(root,'premium-mobile.js'),'utf8');
if(premium.includes("['community','👥','المجتمع']"))throw new Error('Unapproved community entry found in mobile navigation.');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const item of library.visuals){
 const asset='./content/'+item.file;
 if(!sw.includes("'"+asset+"'"))throw new Error('Visual resource is not included in offline cache: '+asset);
}
for(const folder of ['content/hymns','content/videos']){
 const dir=path.join(root,folder);
 if(fs.existsSync(dir)){
  const files=fs.readdirSync(dir,{withFileTypes:true}).filter(x=>x.isFile()&&/\.(mp3|m4a|aac|wav|ogg|opus|mp4|webm|mov|mkv)$/i.test(x.name));
  if(files.length)throw new Error('Audio/video library must remain empty of bundled media: '+folder);
 }
}

if(library.visuals.length<50)throw new Error('Expected at least 50 offline visual lessons.');
if(library.studies.length<20)throw new Error('Expected at least 20 guided Bible studies and reflections.');
if(library.readings.length<12)throw new Error('Expected at least 12 guided Bible reading resources.');
for(const item of library.visuals){
 const asset=path.join(root,'content',item.file);
 if(!fs.existsSync(asset))throw new Error('Rendered offline infographic missing: '+item.file);
 const bytes=fs.readFileSync(asset);
 const validPng=path.extname(asset).toLowerCase()==='.png'&&bytes.toString('hex',0,8)==='89504e470d0a1a0a';
 const validJpeg=path.extname(asset).toLowerCase()==='.jpg'&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
 if(bytes.length<50000||(!validPng&&!validJpeg))throw new Error('Rendered infographic is invalid or unexpectedly small: '+item.file);
}
console.log('Validated '+checked+' inline JavaScript blocks, local script paths, '+library.visuals.length+' visuals, '+library.studies.length+' Bible studies and '+library.readings.length+' reading guides.');
