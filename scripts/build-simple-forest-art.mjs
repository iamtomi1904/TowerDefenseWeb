import fs from 'node:fs/promises';
import sharp from 'sharp';
const entries=JSON.parse(await fs.readFile('assets/openworld/v7/sources.json','utf8'));
await fs.mkdir('public/openworld-art/v7/world',{recursive:true});
for(const {id,source} of entries){
  // Production registration only: preserve generated artwork, prepare crisp logical pixels.
  const cropped=await sharp(source).trim({threshold:16}).png().toBuffer();
  const small=await sharp(cropped).resize(60,60,{fit:'inside',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let i=3;i<small.data.length;i+=4)small.data[i]=small.data[i]>=128?255:0;
  const tile=await sharp({create:{width:64,height:64,channels:4,background:'#00000000'}})
    .composite([{input:small.data,raw:small.info,left:Math.floor((64-small.info.width)/2),top:64-small.info.height}]).png().toBuffer();
  await sharp(tile).resize(320,320,{kernel:'nearest'}).png().toFile(`public/openworld-art/v7/${id}.png`);
  const world=await sharp(tile).resize(192,192,{kernel:'nearest'}).png().toBuffer();
  await fs.writeFile(`public/openworld-art/v7/world/${id}.png`,world);
  const pixels=await sharp(world).ensureAlpha().raw().toBuffer(),normal=Buffer.alloc(pixels.length);
  for(let i=0;i<pixels.length;i+=4){normal[i]=128;normal[i+1]=128;normal[i+2]=255;normal[i+3]=pixels[i+3];}
  await sharp(normal,{raw:{width:192,height:192,channels:4}}).png().toFile(`public/openworld-art/v7/world/${id}-normal.png`);
}
console.log(`Prepared ${entries.length} simplified sprites in v7; v6 originals retained.`);
