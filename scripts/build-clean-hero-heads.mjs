import fs from 'node:fs/promises';
import sharp from 'sharp';

const root='docs/heroes/v3',encoded={},anchors={},measurements={};
const skin=(r,g,b)=>r>165&&g>95&&b>70&&r-g>12&&r-b>35&&g-b>8;
await fs.mkdir(root+'/heads',{recursive:true});
for(const hero of ['lam','phong']){
 const source=root+'/sources/'+hero+'-heads-clean.png',meta=await sharp(source).metadata(),frames=[],attachment=[];measurements[hero]=[];
 for(let d=0;d<4;d++){
  const index=(hero==='lam'?[0,3,2,1]:[0,1,2,3])[d],left=index%2*Math.floor(meta.width/2),top=Math.floor(index/2)*Math.floor(meta.height/2),width=Math.floor(meta.width/2),height=Math.floor(meta.height/2);
  const {data}=await sharp(source).extract({left,top,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let x0=width,y0=height,x1=-1,y1=-1,neckY=-1;
  for(let y=0;y<height;y++){let skinCount=0;for(let x=0;x<width;x++){
   const i=(y*width+x)*4;if(data[i+3]<=127)continue;
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
   if(skin(data[i],data[i+1],data[i+2]))skinCount++;
  }if(skinCount>=4)neckY=y;}
  if(neckY<0||x1<x0)throw Error('Head or connected skin neck missing '+hero+'/'+d);
  const neckXs=[];for(let y=neckY-2;y<=neckY;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4;if(data[i+3]>127&&skin(data[i],data[i+1],data[i+2]))neckXs.push(x);}
  neckXs.sort((a,b)=>a-b);const neckX=neckXs[Math.floor(neckXs.length/2)],scale=40/(neckY-y0),w=Math.round((x1-x0+1)*scale),h=Math.round((y1-y0+1)*scale);
  const cut=await sharp(data,{raw:{width,height,channels:4}}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(w,h,{kernel:'nearest'}).png().toBuffer();
  const posX=64-Math.round((neckX-x0)*scale),posY=56-Math.round((neckY-y0)*scale);
  if(posX<0||posY<0||posX+w>128||posY+h>128)throw Error('Head outside cell '+hero+'/'+d);
  const cell=await sharp({create:{width:128,height:128,channels:4,background:'#00000000'}}).composite([{input:cut,left:posX,top:posY}]).ensureAlpha().raw().toBuffer();
  let crownMin=128,crownMax=0;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4;cell[i+3]=cell[i+3]>127?255:0;if(!cell[i+3])cell[i]=cell[i+1]=cell[i+2]=0;else if(y>=19&&y<=30){crownMin=Math.min(crownMin,x);crownMax=Math.max(crownMax,x);}}
  await sharp(cell,{raw:{width:128,height:128,channels:4}}).png().toFile(`${root}/heads/${hero}-${d}.png`);
  const runs=[];for(let i=0;i<cell.length;){let count=1;while(count<255&&i+count*4<cell.length&&cell.subarray(i,i+4).equals(cell.subarray(i+count*4,i+count*4+4)))count++;runs.push(count,cell[i],cell[i+1],cell[i+2],cell[i+3]);i+=count*4;}
  frames.push(Buffer.from(runs).toString('base64'));attachment.push({neck:[64,56],crown:[Math.round((crownMin+crownMax)/2),28]});
  measurements[hero].push({direction:d,sourceQuadrant:index,sourceNeck:[neckX,neckY],sourceBounds:[x0,y0,x1,y1],scale,placement:[posX,posY],neck:[64,56]});
 }
 encoded[hero]=frames;anchors[hero]=attachment;
}
const code=`// Generated from clean head/neck art. Clothing is never part of these images.\nconst data=${JSON.stringify(encoded)};\nexport const HERO_HEAD_ANCHORS:Record<'lam'|'phong',{neck:[number,number];crown:[number,number]}[]>=${JSON.stringify(anchors)};\nconst cache=new Map<string,Uint8ClampedArray>();\nexport function heroHead(hero:'lam'|'phong',direction:number):Uint8ClampedArray{\n const key=hero+':'+direction;let pixels=cache.get(key);if(pixels)return pixels;\n const bytes=atob(data[hero][direction]??data[hero][0]);pixels=new Uint8ClampedArray(128*128*4);let offset=0;\n for(let i=0;i<bytes.length;i+=5)for(let n=0;n<bytes.charCodeAt(i);n++)for(let k=1;k<5;k++)pixels[offset++]=bytes.charCodeAt(i+k);\n cache.set(key,pixels);return pixels;\n}\n`;
await fs.writeFile('src/openworld/hero-head-pixels.ts',code);
await fs.writeFile(root+'/head-measurements.json',JSON.stringify({source:'clean connected head-neck turnarounds',targetNeck:[64,56],measurements},null,2)+'\n');
console.log('Baked clean heads at measured skin-neck sockets; no clothing fragments.');
