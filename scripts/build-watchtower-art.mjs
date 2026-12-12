import fs from 'node:fs/promises';
import sharp from 'sharp';
const spec=JSON.parse(await fs.readFile('docs/art-map-upgrade/watchtower-prompts.json','utf8')),out='public/openworld-art/landmark-25d';await fs.mkdir(out,{recursive:true});
const body=spec.items.find(i=>i.id==='watchtower-body'),raw=await sharp(body.source).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=3;i<raw.data.length;i+=4)raw.data[i]=raw.data[i]>=128?255:0;
const source=await sharp(raw.data,{raw:{width:raw.info.width,height:raw.info.height,channels:4}}).png().toBuffer(),trimmed=await sharp(source).trim().png().toBuffer(),meta=await sharp(trimmed).metadata(),scale=Math.min(476/meta.width,348/meta.height),w=Math.round(meta.width*scale),h=Math.round(meta.height*scale),image=await sharp(trimmed).resize(w,h,{kernel:'nearest'}).png().toBuffer(),color=await sharp({create:{width:512,height:384,channels:4,background:'#00000000'}}).composite([{input:image,left:Math.floor((512-w)/2),top:361-h}]).raw().toBuffer(),normal=Buffer.alloc(color.length),glow=Buffer.alloc(color.length);
for(let i=0;i<color.length;i+=4)normal.set([128,128,255,color[i+3]],i);
for(const [suffix,bytes]of [['',color],['-normal',normal],['-glow',glow]])await sharp(bytes,{raw:{width:512,height:384,channels:4}}).png().toFile(out+'/watchtower-ruin'+suffix+'.png');
await sharp(spec.items.find(i=>i.id==='watchtower-stone').source).resize(256,256,{kernel:'nearest'}).png().toFile(out+'/watchtower-stone.png');console.log('Built ruined watchtower body and shared stone texture.');
