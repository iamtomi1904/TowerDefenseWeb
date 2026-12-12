import fs from 'node:fs/promises';import sharp from 'sharp';
const source='docs/art-map-upgrade/sources/village-moon-fountain.png',out='public/openworld-art/farm-buildings',size=384;
await fs.mkdir(out,{recursive:true});
const raw=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=3;i<raw.data.length;i+=4)raw.data[i]=raw.data[i]>=128?255:0;
const clean=await sharp(raw.data,{raw:{width:raw.info.width,height:raw.info.height,channels:4}}).png().toBuffer(),trim=await sharp(clean).trim({threshold:8}).png().toBuffer(),meta=await sharp(trim).metadata(),scale=(size-32)/Math.max(meta.width,meta.height),w=Math.round(meta.width*scale),h=Math.round(meta.height*scale);
const resized=await sharp(trim).resize(w,h,{kernel:'nearest'}).png().toBuffer(),pixels=await sharp({create:{width:size,height:size,channels:4,background:'#00000000'}}).composite([{input:resized,left:Math.floor((size-w)/2),top:Math.floor(size*.94-h)}]).raw().toBuffer(),normal=Buffer.alloc(pixels.length),glow=Buffer.alloc(pixels.length),water=Buffer.alloc(pixels.length);
for(let i=0;i<pixels.length;i+=4){pixels[i+3]=pixels[i+3]>=128?255:0;normal.set([128,128,255,pixels[i+3]],i);if(pixels[i+3]&&pixels[i+2]>110&&pixels[i+1]>110&&pixels[i]<pixels[i+1]*.82&&pixels[i+2]>pixels[i]*1.18)glow.set(pixels.subarray(i,i+4),i);const y=Math.floor(i/4/size);if(pixels[i+3]&&y>size*.52&&y<size*.86&&pixels[i]<pixels[i+1]*.82&&pixels[i+2]>pixels[i]*1.18&&pixels[i+1]>45)water.set([255,255,255,255],i);}
// Select painted antique gold only; pale marble and blue water stay matte.
const metal=Buffer.alloc(pixels.length);
for(let i=0;i<pixels.length;i+=4){const [r,g,b,a]=pixels.subarray(i,i+4);if(a&&r>85&&g>55&&r>g*1.08&&g>b*1.22&&r>b*1.5)metal.set([255,255,255,255],i);}
for(const [suffix,data]of [['',pixels],['-normal',normal],['-glow',glow],['-water-mask',water],['-metal-mask',metal]])await sharp(data,{raw:{width:size,height:size,channels:4}}).png().toFile(out+'/village_moon_fountain'+suffix+'.png');
await fs.writeFile(out+'/moon-fountain-manifest.json',JSON.stringify({source,prompt:'docs/art-map-upgrade/moon-fountain-prompt.json',size,foot:.94,tool:'built-in image_gen'},null,2));
