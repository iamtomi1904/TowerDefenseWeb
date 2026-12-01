import fs from 'node:fs/promises';
import sharp from 'sharp';
const manifest=JSON.parse(await fs.readFile('assets/openworld/art-v35.json','utf8'));
const dir='assets/openworld/v35',out='public/openworld-art/v35';await fs.mkdir(dir,{recursive:true});await fs.mkdir(out+'/world',{recursive:true});
async function normal(input,file){const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=0;i<data.length;i+=4){data[i]=128;data[i+1]=128;data[i+2]=255;}await sharp(data,{raw:info}).png().toFile(file);}
for(const a of manifest.assets){
 const source=dir+'/'+a.id+'-source.png';try{await fs.access(source);}catch{await fs.copyFile(a.source,source);}
 const meta=await sharp(source).metadata(),frames=[];let extent=1;
 for(const row of [0,2,4,1,3,5])for(let col=0;col<4;col++){
  const left=Math.floor(col*meta.width/4),top=Math.floor(row*meta.height/6),width=Math.floor((col+1)*meta.width/4)-left,height=Math.floor((row+1)*meta.height/6)-top;
  const tile=await sharp(source).extract({left,top,width,height}).png().toBuffer();const crop=await sharp(tile).trim({threshold:16}).ensureAlpha().raw().toBuffer({resolveWithObject:true});extent=Math.max(extent,crop.info.width,crop.info.height);frames.push(crop);
 }
 const tiles=[];for(let i=0;i<24;i++){
  const f=frames[i],w=Math.max(1,Math.round(f.info.width/extent*48)),h=Math.max(1,Math.round(f.info.height/extent*48));
  const resized=await sharp(f.data,{raw:f.info}).resize(w,h,{kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let j=3;j<resized.data.length;j+=4)resized.data[j]=resized.data[j]>127?255:0;
  tiles.push({input:resized.data,raw:resized.info,left:i%4*64+Math.floor((64-w)/2),top:Math.floor(i/4)*64+54-h});
 }
 const atlas=await sharp({create:{width:256,height:384,channels:4,background:'#00000000'}}).composite(tiles).png().toBuffer();await fs.writeFile(out+'/'+a.id+'-atlas.png',atlas);await normal(atlas,out+'/'+a.id+'-atlas-normal.png');
 const first=await sharp(atlas).extract({left:0,top:0,width:64,height:64}).png().toBuffer();
 await sharp(first).resize(320,320,{kernel:'nearest'}).png().toFile(out+'/'+a.id+'.png');const world=await sharp(first).resize(192,192,{kernel:'nearest'}).png().toBuffer();await fs.writeFile(out+'/world/'+a.id+'.png',world);await normal(world,out+'/world/'+a.id+'-normal.png');
}
const cells=await Promise.all(manifest.assets.map(async(a,i)=>({input:await sharp(out+'/'+a.id+'.png').resize(96,96,{kernel:'nearest'}).png().toBuffer(),left:i*96,top:0})));
await sharp({create:{width:manifest.assets.length*96,height:96,channels:4,background:'#dcd5b6'}}).composite(cells).png().toFile(dir+'/contact.png');
console.log('Prepared '+manifest.assets.length+' native sprite atlases with 24 frames each.');
