import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {createHash}from 'node:crypto';import sharp from 'sharp';
test('all 15 repainted furniture sprites are unique, full-sized, grounded and share matching normals',async()=>{
 const sources=JSON.parse(await fs.readFile('assets/openworld/v9/sources.json','utf8'));assert.equal(sources.length,15);const hashes=new Set();
 for(const {id,source,prompt}of sources){assert.ok(prompt&&source);await fs.access(source);const image=await fs.readFile(`public/openworld-art/v9/world/${id}.png`),hash=createHash('sha256').update(image).digest('hex');assert.ok(!hashes.has(hash),id+' has reused art');hashes.add(hash);const {data,info}=await sharp(image).raw().toBuffer({resolveWithObject:true}),normal=await sharp(`public/openworld-art/v9/world/${id}-normal.png`).raw().toBuffer();assert.equal(info.width,192);assert.equal(info.height,192);assert.equal(info.channels,4);
  let left=192,right=0,top=192,bottom=0,count=0;for(let y=0;y<192;y++)for(let x=0;x<192;x++){const i=(y*192+x)*4;assert.ok(data[i+3]===0||data[i+3]===255);assert.equal(normal[i+3],data[i+3]);if(data[i+3]){count++;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}}
  assert.ok(right-left>80&&bottom-top>80,id+' cannot shrink into a corner');assert.ok(left>=3&&right<189&&top>0);assert.equal(bottom,191);assert.ok(count>4000);
 }
});
