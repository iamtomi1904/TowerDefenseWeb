import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {caveMouthVariant,caveMouthArtId} from '../src/openworld/cave-mouth.ts';
import {caveSeed,generateCave} from '../src/openworld/cave-layout.ts';

test('cave entrance silhouettes advertise the actual generated tier and authored chapter exceptions',()=>{
 assert.equal(caveMouthVariant(20261125,{x:16,z:-8}),'s');assert.equal(caveMouthVariant(20261125,{x:420,z:-380}),'l');
 for(let seed=1;seed<=20;seed++){
  const door={x:240+seed*4,z:-320},layout=generateCave(caveSeed(seed,door.x,door.z));
  assert.equal(caveMouthVariant(seed,door),{small:'s',medium:'m',large:'l'}[layout.tier]);
 }
});

test('Crystal Cavern uses its own lavender landmark drawing and leaves ordinary large mouths available',async()=>{
 assert.equal(caveMouthArtId(20261125,{x:420,z:-380}),'lm_cave_crystal_entrance');assert.match(caveMouthArtId(20261125,{x:16,z:-8}),/^prop_cave_mouth_s$/);
 const path='public/openworld-art/origin-life/world/lm_cave_crystal_entrance',a=await sharp(path+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(path+'-normal.png').ensureAlpha().raw().toBuffer(),glow=await sharp(path+'-glow.png').ensureAlpha().raw().toBuffer();assert.equal(a.info.width,640);assert.equal(a.info.height,640);let purple=0,shine=0;
 for(let n=0;n<a.data.length;n+=4){assert.equal(a.data[n+3],normal[n+3]);assert.ok(glow[n+3]<=a.data[n+3]);if(a.data[n+3]>127&&a.data[n+2]>a.data[n+1]*1.15)purple++;if(glow[n+3]>127)shine++;}assert.ok(purple>200&&shine>100);
});

test('three cave mouths have their own correctly sized transparent art, normals and a crystal glow mask',async()=>{
 for(const [variant,width,height]of [['s',384,384],['m',512,384],['l',640,512]]){
  const path='public/openworld-art/origin-life/world/prop_cave_mouth_'+variant,a=await sharp(path+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(path+'-normal.png').ensureAlpha().raw().toBuffer();assert.equal(a.info.width,width);assert.equal(a.info.height,height);
  let solid=0,empty=0;for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4,alpha=a.data[i+3];assert.equal(alpha,b[i+3]);if(alpha>127)solid++;else empty++;if(x===0||y===0||x===width-1||y===height-1)assert.equal(alpha,0);}
  assert.ok(solid>500&&empty>width*height*.3);
  for(const y of [.7,.75,.8]){const i=(Math.floor(height*y)*width+Math.floor(width*.5))*4;assert.ok(a.data[i+3]>240,variant+' cave mouth must occlude scenery behind it');}
 }
 const glow=await sharp('public/openworld-art/origin-life/world/prop_cave_mouth_l-glow.png').ensureAlpha().raw().toBuffer();assert.ok(glow.some((n,i)=>i%4===3&&n>127));
});
