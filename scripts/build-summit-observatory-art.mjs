import fs from 'node:fs/promises';
import sharp from 'sharp';
const spec=JSON.parse(await fs.readFile('docs/art-map-upgrade/summit-observatory-prompt.json','utf8')),out='public/openworld-art/landmark-25d';await fs.mkdir(out,{recursive:true});
const {data,info}=await sharp(spec.source).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=3;i<data.length;i+=4)data[i]=data[i]>=128?255:0;
const source=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer(),trimmed=await sharp(source).trim().png().toBuffer(),meta=await sharp(trimmed).metadata(),scale=Math.min(472/meta.width,472/meta.height),w=Math.round(meta.width*scale),h=Math.round(meta.height*scale),image=await sharp(trimmed).resize(w,h,{kernel:'nearest'}).png().toBuffer();
const color=await sharp({create:{width:512,height:512,channels:4,background:'#00000000'}}).composite([{input:image,left:Math.floor((512-w)/2),top:481-h}]).raw().toBuffer(),normal=Buffer.alloc(color.length),glow=Buffer.alloc(color.length);
for(let i=0;i<color.length;i+=4){const a=color[i+3],x=i/4%512,y=Math.floor(i/4/512),[r,g,b]=color.subarray(i,i+3);normal.set([128,128,255,a],i);if(a&&((y<280&&x>256&&b>r*1.06&&g>r*1.03&&b>180)||(y<140&&x>350&&r>230&&g>230&&b>230)))glow.set([Math.round(r*.45),Math.round(g*.55),Math.round(b*.6),a],i);}
for(const [suffix,bytes]of [['',color],['-normal',normal],['-glow',glow]])await sharp(bytes,{raw:{width:512,height:512,channels:4}}).png().toFile(out+'/summit-observatory'+suffix+'.png');
console.log('Built Vong Phong observatory 512x512, matched normal/glow.');
