import test from 'node:test';
import assert from 'node:assert/strict';
import {Wildlife} from '../src/openworld/wildlife.ts';
const world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
const player={x:180,z:180};
function settle(w,p=player,day=1,environment=world){for(let frame=0;frame<25;frame++)w.stream(p,environment,day);}

test('population fills over successive frames and never creates animals in the camera',()=>{
 const w=new Wildlife(9);w.stream(player,world,1);assert.ok(w.animals.size<=1);
 settle(w);assert.ok(w.animals.size>1);
 const hidden=new Wildlife(9);settle(hidden,player,1,{...world,visibleAt:()=>true});assert.equal(hidden.animals.size,0);
 const hostile=new Wildlife(9),killed=new Set();
 for(let frame=0;frame<9;frame++)hostile.streamSlimes(player,{...world,visibleAt:()=>true},1,killed,()=>false,[]);
 assert.equal(hostile.slimes.size,0);
});

test('ten unload and return trips preserve wounds, deaths and population identities across save',()=>{
 let w=new Wildlife(9);settle(w);
 const original=new Set(w.animals.keys()),[injured,victim]=[...w.animals.values()];assert.ok(injured&&victim);
 const wound=w.hit(injured.id,1,1).animal.hp;w.hit(victim.id,10000,1);
 for(let trip=0;trip<10;trip++){
  settle(w,{x:580,z:580});
  const copy=new Wildlife(9);copy.restore(w.snapshot());w=copy;
  settle(w);assert.equal(w.animals.get(injured.id)?.hp,wound);assert.equal(w.animals.has(victim.id),false);
  assert.deepEqual(new Set(w.animals.keys()),new Set([...original].filter(id=>id!==victim.id)));
 }
 settle(w,player,8);assert.ok(w.animals.has(victim.id));
});
