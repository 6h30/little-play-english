// Build the single-file edition from the web project, without dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const mime={'.webp':'image/webp','.mp3':'audio/mpeg','.ttf':'font/ttf','.woff2':'font/woff2','.png':'image/png'};
const url=f=>'data:'+mime[path.extname(f)]+';base64,'+fs.readFileSync(path.join(root,f)).toString('base64');
const assets={};
for(const folder of ['img','voice','sunny']){
  for(const file of fs.readdirSync(path.join(root,folder)).sort()){
    const name=folder+'/'+file;
    if(/\.(webp|mp3)$/.test(name))assets[name]=url(name);
  }
}
function script(name){
 let s=read(name);
 function sub(a,b){
   if(!s.includes(a))throw Error('Missing '+a+' in '+name);
   s=s.replace(a,()=>b);
 }
 if(name==='core.js'){
   sub('const BE = window.BE = {', 'const BE = window.BE = { asset: key => window.playMedia[key],');
   sub("fetch('voice/index.json')",'Promise.resolve({ok:true,json:()=>('+read('voice/index.json')+')})');
   sub("fetch('img/index.json')",'Promise.resolve({json:()=>('+read('img/index.json')+')})');
   sub("au.src = 'voice/' + id + '.mp3'", "au.src = BE.asset('voice/' + id + '.mp3')");
   sub('url(img/${ok[m[1]]})', 'url(${BE.asset("img/"+ok[m[1]])})');
 }
 if(name==='activities.js')sub('src="img/v_ps_${n}.webp"','src="${BE.asset(\'img/v_ps_\'+n+\'.webp\')}"');
 if(name==='acts.js')sub('href="img/tk_${key}.webp"','href="${BE.asset(\'img/tk_\'+key+\'.webp\')}"');
 if(name==='acts.js')sub('href="sunny/gecko.png"','href="${BE.asset(\'sunny/gecko.png\')}"');
 if(name==='shell.js')sub('<img src="sunny/logo.webp"','<img src="${BE.asset(\'sunny/logo.webp\')}"');
 new Script(s,{filename:name});
 return s.replaceAll('</script','<\\/script');
}
let html=read('index.html')
 .replace('<link rel="manifest" href="manifest.webmanifest">','')
 .replace(/href="(icon-\d+\.png)"/g,(_,name)=>'href="'+url(name)+'"')
 .replace(/<link rel="stylesheet" href="([\w.]+)">/g,(_,file)=>{
   const css=read(file).replace(/url\('([^']+)'\)/g,(_,name)=>"url('"+url(name)+"')");
   return '<style>'+css+'</style>';
 })
 .replace('<script src="core.js">',()=>'<script>window.playMedia='+JSON.stringify(assets)+'</script>\n<script src="core.js">')
 .replace(/<script src="([\w.]+)"><\/script>/g,(_,file)=>'<script>\n'+script(file)+'\n</script>');
const credits=['sunny/Credits.txt','sunny/OFL-baloo2.txt','sunny/OFL-lora.txt','img/LICENSE-fluent-emoji.txt'].map(read).join('\n\n');
html=html.replace('</body>',()=>'<template id="licenses">'+credits.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>');
const output=process.argv[2]||'Little_Play_English.html';
fs.writeFileSync(output,html);
console.log(output,Object.keys(assets).length,'embedded media files');
