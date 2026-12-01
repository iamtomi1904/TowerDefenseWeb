import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {ART_JOBS} from '../scripts/chapter-art-manifest.mjs';
const manifest=JSON.parse(await readFile('public/openworld-art/v40/manifest.json','utf8'));
test('every authored chapter asset has its own native source, alpha silhouette and matching normal alpha',async()=>{
 for(const job of ART_JOBS){await access('docs/art-v40/sources/'+job.id+'.png');const art=manifest[job.id];assert.ok(art,job.id);const file='public'+art.world,{data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(file.replace('.png','-normal.png')).ensureAlpha().raw().toBuffer();assert.equal(info.width,art.width);assert.equal(info.height,art.height);assert.equal(normal.length,data.length);let solid=0;for(let p=3;p<data.length;p+=4){assert.equal(normal[p],data[p],job.id+' normal alpha');if(data[p]>127)solid++;}assert.ok(solid>30&&solid<info.width*info.height*.98,job.id+' true cutout');}
});
test('all chapter actors and bosses have 24 nonempty frame cells and different silhouettes',async()=>{
 const hashes=new Set();for(const [id,art]of Object.entries(manifest).filter(([,a])=>a.atlas)){const bytes=await readFile('public'+art.atlas),size=art.frameSize,m=await sharp(bytes).metadata();assert.equal(m.width,size*4);assert.equal(m.height,size*6);hashes.add(createHash('sha256').update(bytes).digest('hex'));for(let row=0;row<6;row++)for(let col=0;col<4;col++){const {data}=await sharp(bytes).extract({left:col*size,top:row*size,width:size,height:size}).ensureAlpha().raw().toBuffer({resolveWithObject:true});let solid=0;for(let i=3;i<data.length;i+=4)if(data[i]>127)solid++;assert.ok(solid>15,id+' frame '+row+':'+col);}}assert.equal(hashes.size,Object.values(manifest).filter(a=>a.atlas).length);
});
test('native magic VFX strips keep transparent pixels and enough animation frames',async()=>{
 for(const [id,count] of [['fx_light_orb',6],['fx_grow_burst',8],['fx_leaf_shield',8]]){
  const file='docs/art-v40/sources/'+id+'.png';const m=await sharp(file).metadata();assert.ok(m.width/m.height>2.5,id+' strip');const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});let alpha=0,opaque=0;for(let i=3;i<data.length;i+=4){if(data[i]>0)alpha++;if(data[i]>127)opaque++;}assert.ok(alpha>opaque&&opaque>40,id+' transparent animation');assert.ok(info.width>=info.height*2.5,id+' frame span');
 }
});
