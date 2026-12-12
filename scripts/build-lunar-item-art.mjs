import fs from 'node:fs/promises';
import sharp from 'sharp';
import {paintGarment,paintHero,DOLL} from '../src/openworld/hero-doll.ts';
const customIcons={white_pear:'pear-fruit',moon_willow_sap:'moon-sap-vial',moon_thread:'moon-thread-spool',moon_silk:'moon-silk-fold',moon_ink:'moon-ink-bottle',moon_vial:'moon-sap-vial',pear_essence:'moon-sap-vial'};
const dir='public/openworld-art/lunar-items';await fs.mkdir(dir,{recursive:true});
const items=JSON.parse(await fs.readFile('docs/art-map-upgrade/lunar-content.json','utf8'));
for(const item of items.filter(e=>e.image.startsWith('/openworld-art/lunar-items/'))){
 const pixels=paintGarment(item.id,0,0,'idle');let input;
 if(pixels)input=await sharp(pixels,{raw:{width:DOLL,height:DOLL,channels:4}}).trim().png().toBuffer();
 else input=await sharp('public/openworld-art/silver-lake/'+(customIcons[item.id]??(item.id==='moon_sickle'?'moon-sickle':'moon-stone'))+'.png').trim().png().toBuffer();
 const icon=await sharp(input).resize(104,104,{fit:'inside',kernel:'nearest'}).png().toBuffer(),m=await sharp(icon).metadata();
 await sharp({create:{width:128,height:128,channels:4,background:'#00000000'}}).composite([{input:icon,left:Math.floor((128-m.width)/2),top:Math.floor((128-m.height)/2)}]).png().toFile(dir+'/'+item.id+'.png');
 const {data,info}=await sharp(dir+'/'+item.id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=0;i<data.length;i+=4){data[i]=128;data[i+1]=128;data[i+2]=255;}await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toFile(dir+'/'+item.id+'-normal.png');
}
const layers=[];for(const [row,hero]of ['lam','phong'].entries())for(let col=0;col<4;col++){
 const outfit=col===0?{body:'linen_blouse',legs:'linen_skirt',feet:'basic_boots'}:{body:'moonweave_coat',legs:hero==='lam'?'moonweave_skirt':'moonweave_pants',feet:'moonweave_boots',head:'moonweave_circlet'};
 const image=await sharp(paintHero(hero,col===0?0:col-1,1,'walk',outfit),{raw:{width:DOLL,height:DOLL,channels:4}}).png().toBuffer();layers.push({input:image,left:col*DOLL,top:row*DOLL});
}
await fs.mkdir('docs/validation-moon-gate',{recursive:true});const sheet=await sharp({create:{width:DOLL*4,height:DOLL*2,channels:4,background:'#203e36'}}).composite(layers).png().toBuffer();await sharp(sheet).resize(DOLL*12,DOLL*6,{kernel:'nearest'}).png().toFile('docs/validation-moon-gate/outfits.png');
console.log('Baked lunar equipment icons and modular outfit contact sheet.');

await fs.writeFile('src/openworld/lunar-item-art.ts','// Generated from lunar-content.json by build-lunar-item-art.mjs.\nexport const LUNAR_ITEM_ART:Record<string,string>='+JSON.stringify(Object.fromEntries(items.map(e=>[e.id,e.image])),null,2)+';\n');
