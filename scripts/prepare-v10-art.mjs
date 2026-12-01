import fs from 'node:fs/promises';
import sharp from 'sharp';
const dir='assets/openworld/v10',out='public/openworld-art/v10',sources=JSON.parse(await fs.readFile(dir+'/sources.json','utf8'));
await fs.mkdir(out+'/world',{recursive:true});
for(const a of sources){
 await fs.copyFile(a.source,dir+'/'+a.id+'-source.png');
 const cut=await sharp(a.source).trim({threshold:12}).resize(56,56,{fit:'inside',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<cut.data.length;i+=4)cut.data[i]=cut.data[i]>128?255:0;
 const logical=await sharp({create:{width:64,height:64,channels:4,background:'#00000000'}}).composite([{input:cut.data,raw:cut.info,left:Math.floor((64-cut.info.width)/2),top:64-cut.info.height-2}]).png().toBuffer();
 await sharp(logical).resize(320,320,{kernel:'nearest'}).png().toFile(out+'/'+a.id+'.png');
 const world=await sharp(logical).resize(192,192,{kernel:'nearest'}).png().toBuffer();await fs.writeFile(out+'/world/'+a.id+'.png',world);
 const {data,info}=await sharp(world).raw().toBuffer({resolveWithObject:true});for(let i=0;i<data.length;i+=4){data[i]=128;data[i+1]=128;data[i+2]=255;}await sharp(data,{raw:info}).png().toFile(out+'/world/'+a.id+'-normal.png');
}
const cells=await Promise.all(sources.map(async(a,i)=>({input:await sharp(out+'/'+a.id+'.png').resize(128,128,{kernel:'nearest'}).png().toBuffer(),left:i%4*128,top:Math.floor(i/4)*128})));
await sharp({create:{width:512,height:Math.ceil(sources.length/4)*128,channels:4,background:'#e5ddbb'}}).composite(cells).png().toFile(dir+'/contact-sheet.png');
console.log('Prepared '+sources.length+' native painted assets.');
