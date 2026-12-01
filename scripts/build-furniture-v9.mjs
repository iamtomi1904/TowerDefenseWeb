import fs from 'node:fs/promises';import sharp from 'sharp';
const entries=JSON.parse(await fs.readFile('assets/openworld/v9/sources.json','utf8'));
await fs.mkdir('public/openworld-art/v9/world',{recursive:true});
const manifest=[];
for(const e of entries){
 const {data,info}=await sharp(e.source).trim({threshold:12}).resize(60,60,{fit:'inside',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<data.length;i+=4)data[i]=data[i]>=128?255:0;
 const logical=await sharp({create:{width:64,height:64,channels:4,background:'#00000000'}}).composite([{input:data,raw:info,left:Math.floor((64-info.width)/2),top:64-info.height}]).png().toBuffer();
 await sharp(logical).resize(320,320,{kernel:'nearest'}).png().toFile(`public/openworld-art/v9/${e.id}.png`);
 const world=await sharp(logical).resize(192,192,{kernel:'nearest'}).png().toBuffer();await fs.writeFile(`public/openworld-art/v9/world/${e.id}.png`,world);
 const px=await sharp(world).raw().toBuffer(),normal=Buffer.alloc(px.length);for(let i=0;i<px.length;i+=4){normal[i]=128;normal[i+1]=128;normal[i+2]=255;normal[i+3]=px[i+3];}
 await sharp(normal,{raw:{width:192,height:192,channels:4}}).png().toFile(`public/openworld-art/v9/world/${e.id}-normal.png`);
 manifest.push({id:e.id,icon:`/openworld-art/v9/${e.id}.png`,world:`/openworld-art/v9/world/${e.id}.png`,logicalPixels:64,pivot:'bottom-center',normal:'flat',source:e.source});
}
await fs.writeFile('public/openworld-art/v9/manifest.json',JSON.stringify(manifest,null,2));
const tiles=await Promise.all(entries.map(async(e,i)=>({input:await sharp(`public/openworld-art/v9/${e.id}.png`).resize(152,152,{kernel:'nearest'}).png().toBuffer(),left:(i%5)*172+10,top:Math.floor(i/5)*172+10})));
await sharp({create:{width:860,height:Math.ceil(entries.length/5)*172,channels:4,background:'#26332c'}}).composite(tiles).png().toFile('assets/openworld/v9/contact-sheet.png');
console.log(`Prepared ${entries.length} new furniture sprites, normals, manifest and contact sheet.`);
