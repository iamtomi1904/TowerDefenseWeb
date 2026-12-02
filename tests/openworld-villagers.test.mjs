import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {villagerAppearance,elderAppearance} from '../src/openworld/village-appearance.ts';

test('village appearance stays tied to identity across schedule changes and includes both genders',()=>{
 const ids=Array.from({length:100},(_,i)=>'resident:'+i),choices=ids.map(villagerAppearance);assert.equal(new Set(choices).size,2);assert.ok(choices.filter(id=>id==='npc_villager_a').length>=40);assert.deepEqual(ids.slice().reverse().map(villagerAppearance).reverse(),choices);
});

test('Keeper clothes cannot reveal Già Lau before the completed forest-heart quest',()=>{
 assert.equal(elderAppearance(new Set()),'npc_elder_lau');assert.equal(elderAppearance(new Set(['main:09_dream'])),'npc_elder_lau');assert.equal(elderAppearance(new Set(['main:10_heart'])),'npc_elder_lau_keeper');
});

test('B01–B05 and Keeper have three complete action groups, solid silhouettes and matching normal masks',async()=>{
 for(const id of ['npc_elder_lau','npc_elder_lau_keeper','npc_herbalist_mo','npc_hunter_khai','npc_smith_dong','npc_fisher_chai']){
  const path='public/openworld-art/origin-life/actors/'+id,a=await sharp(path+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(path+'-normal.png').ensureAlpha().raw().toBuffer();assert.equal(a.info.width,256);assert.equal(a.info.height,576);
  for(let row=0;row<9;row++)for(let col=0;col<4;col++){
   let bottom=-1,solid=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const n=((row*64+y)*256+col*64+x)*4,alpha=a.data[n+3];assert.equal(alpha,normal[n+3]);assert.ok(alpha===0||alpha===255);if(alpha){solid++;bottom=Math.max(bottom,y);assert.ok(x>0&&x<63&&y>0);}}
   assert.ok(solid>120&&solid<64*64*.6,id+':'+row+':'+col+' silhouette');assert.equal(bottom,53,id+':'+row+':'+col+' foot');
  }
 }
 const glow=await sharp('public/openworld-art/origin-life/actors/npc_elder_lau_keeper-glow.png').ensureAlpha().raw().toBuffer();assert.ok(glow.some((n,i)=>i%4===3&&n===255));
});

test('B06 has two distinct native 36-frame actors with transparent registered feet and normal masks',async()=>{
 const actorHashes=[];
 for(const id of ['npc_villager_a','npc_villager_b']){
  const path='public/openworld-art/origin-life/actors/'+id,a=await sharp(path+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(path+'-normal.png').ensureAlpha().raw().toBuffer();assert.equal(a.info.width,256);assert.equal(a.info.height,576);actorHashes.push(createHash('sha256').update(a.data).digest('hex'));
  const poses=new Set();for(let row=0;row<9;row++)for(let col=0;col<4;col++){
   let bottom=0,solid=0;const bytes=[];for(let y=0;y<64;y++)for(let x=0;x<64;x++){const n=((row*64+y)*256+col*64+x)*4,alpha=a.data[n+3];assert.equal(alpha,normal[n+3]);assert.ok(alpha===0||alpha===255);if(alpha){solid++;bottom=Math.max(bottom,y);assert.ok(x>0&&x<63&&y>0);}bytes.push(...a.data.subarray(n,n+4));}
   assert.ok(solid>150);assert.equal(bottom,53);poses.add(createHash('sha256').update(Uint8Array.from(bytes)).digest('hex'));
  }assert.equal(poses.size,36);
 }assert.equal(new Set(actorHashes).size,2);
});
