import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {Wildlife} from '../src/openworld/wildlife.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {ANIMALS} from '../src/openworld/catalog-data.ts';
import {foodInfo} from '../src/openworld/food.ts';

test('marsh frogs seek nearby shallow water, never attack and yield physical cooking ingredients',()=>{
 const wildlife=new Wildlife(9),frog={id:'animal:3:4',species:'animal_marsh_frog',x:2,y:0,z:0,homeX:2,homeZ:0,hp:12,state:'rest',timer:0,phase:0,face:1};wildlife.animals.set(frog.id,frog);
 const w={heightAt:x=>x>=4?-.5:0,waterLevel:0,blocked:()=>false};
 for(let i=0;i<50;i++)wildlife.update(.1,{x:0,y:0,z:0},w,false,()=>assert.fail('harmless frogs cannot hurt players'));
 assert.ok(frog.x>=4);assert.equal(ANIMALS.animal_marsh_frog.attack,0);assert.equal(foodInfo('frog_legs'),undefined);
 const g=new AdventureSession();g.wildlife.animals.set(frog.id,{...frog,hp:1});
 const killed=g.wildlife.hit(frog.id,20,1);assert.equal(killed.dead,true);assert.ok(killed.drops.frog_legs>0);
 g.loot.spawn(killed.drops,{x:0,y:0,z:0},'outside');assert.equal(g.activeHomestead.stock(g.supplies).frog_legs,0);assert.ok(g.loot.items.some(i=>i.resource==='frog_legs'));
 const point={x:0,y:0,z:0};g.pickup(point,g.loot.items[0].id);g.structures.push({id:'frog:fire',kind:'campfire',...point});g.stationFuel['frog:fire']=40;
 assert.deepEqual(g.recipeCost('cooked_meat','process'),{frog_legs:1});g.startCraft('cooked_meat','process',point);
 for(let i=0;i<210;i++)g.update(.1,point,{heightAt:()=>0,waterLevel:-1,blocked:()=>false});
 assert.equal(g.activeHomestead.stock(g.supplies).cooked_meat,1);
});

test('frog atlas supplies eighteen distinct registered transparent poses and matching normal pixels',async()=>{
 const path='public/openworld-art/origin-life/animal_marsh_frog-atlas',a=await sharp(path+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(path+'-normal.png').ensureAlpha().raw().toBuffer();assert.equal(a.info.width,384);assert.equal(a.info.height,192);
 const hashes=new Set();for(let row=0;row<3;row++)for(let col=0;col<6;col++){
  const pixels=[];let solid=0,bottom=0;
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const n=((row*64+y)*384+col*64+x)*4,alpha=a.data[n+3];assert.equal(alpha,normal[n+3]);assert.ok(alpha===0||alpha===255);if(alpha){solid++;bottom=Math.max(bottom,y);assert.ok(x>0&&x<63);}pixels.push(...a.data.subarray(n,n+4));}
  assert.ok(solid>100);assert.equal(bottom,53);hashes.add(createHash('sha256').update(Uint8Array.from(pixels)).digest('hex'));
 }
 assert.equal(hashes.size,18);
});
