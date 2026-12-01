import fs from 'node:fs/promises';
import sharp from 'sharp';
const catalog=JSON.parse(await fs.readFile('public/forest-catalog.json','utf8'));
await fs.mkdir('public/openworld-art/v6/world',{recursive:true});
const selected=catalog.entries.filter(e=>['tool','armor','furniture','animal'].includes(e.kind));
for(const e of selected){
 const small=await sharp('public'+e.image).trim({threshold:12}).resize(60,60,{fit:'inside',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<small.data.length;i+=4)small.data[i]=small.data[i]>=128?255:0;
 const logical=await sharp({create:{width:64,height:64,channels:4,background:'#00000000'}}).composite([{input:small.data,raw:small.info,left:Math.floor((64-small.info.width)/2),top:64-small.info.height}]).png().toBuffer();
 const tile=await sharp(logical).resize(192,192,{kernel:'nearest'}).png().toBuffer();
 await fs.writeFile(`public/openworld-art/v6/world/${e.id}.png`,tile);
 const {data,info}=await sharp(tile).raw().toBuffer({resolveWithObject:true}),normal=Buffer.alloc(data.length);
 for(let i=0;i<data.length;i+=4){normal[i]=128;normal[i+1]=128;normal[i+2]=255;normal[i+3]=data[i+3];}
 await sharp(normal,{raw:info}).png().toFile(`public/openworld-art/v6/world/${e.id}-normal.png`);
}
console.log(`Prepared ${selected.length} distinct catalog sprites and normals, preserving source art.`);
