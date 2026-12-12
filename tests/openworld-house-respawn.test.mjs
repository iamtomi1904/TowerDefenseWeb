import test from 'node:test';import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {HOUSES} from '../src/openworld/homestead.ts';
import {buildingFacing} from '../src/openworld/construction.ts';
import {buildingBodyFootprint,footprintDistance} from '../src/openworld/building-footprint.ts';

test('all house tiers respawn outside the footprint in the actual doorway direction after reload',()=>{
 for(const tier of [1,2,3,4])for(let rotation=0;rotation<4;rotation++){
  let s=new AdventureSession();s.house={x:100,y:3,z:200,rotation};s.homestead.tier=tier;s.homestead.place('chest',0,0);s.homestead.interior.objects[0].storage={wood:7};
  s=AdventureSession.restore(JSON.stringify(s.snapshot()));s.hp=0;const f=buildingFacing(rotation),r=3.7*HOUSES[tier].scale;
  assert.deepEqual(s.respawn(),[100+f.x*r,200+f.z*r]);
  const box={...s.house,...buildingBodyFootprint(tier===1?'house':'house_upgrade_'+tier,rotation)};
  assert.ok(footprintDistance({x:s.position[0],z:s.position[1]},box)>.5);
  assert.equal(s.homestead.interior.objects[0].storage.wood,7);assert.equal(s.indoors,false);
 }
});

test('owned village houses provide a fallback home but residents rooms never do',()=>{
 let s=new AdventureSession();s.realm.ensureResidentHome('residents',{x:40,y:0,z:40});assert.equal(s.homeRespawn,null);
 const h=s.realm.createOwned({x:80,y:0,z:120,rotation:3});h.home.tier=3;
 s=AdventureSession.restore(JSON.stringify(s.snapshot()));const r=3.7*HOUSES[3].scale;assert.deepEqual(s.respawn(),[80-r,120]);
});

test('initial beacon fallback remains available when no house is owned',()=>{
 const s=new AdventureSession();assert.deepEqual(s.respawn(),[2.4,2.4]);
});
