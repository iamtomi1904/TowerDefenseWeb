import test from 'node:test';
import assert from 'node:assert/strict';
import {ShorePlantGenerator} from '../src/openworld/shore-plants.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WorldPropGenerator} from '../src/openworld/world-generation.ts';
import {originForestRules} from '../src/openworld/forest.ts';
import {allowsHabitat} from '../src/openworld/forest-ecology.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const preset={forestLandscape:true,spawnHeight:0,waterLevel:-.25,tileSize:2,stepHeight:.85,spawnFlatRadius:14,maxHeight:16};

test('additional shoreline plants respect habitats, existing candidates, ownership and minimum spacing',()=>{
 const field=new TerrainField(preset,20261125),base=new WorldPropGenerator(20261125,field,originForestRules()),shore=new ShorePlantGenerator(field),all=[];
 const coords=[];for(let z=-4;z<=4;z++)for(let x=-4;x<=2;x++)coords.push([x,z]);
 const saved=new Map();let count=0;
 for(const [x,z]of coords){
  const original=base.generateChunk(x,z,28),items=shore.generateChunk(x,z,28,(a,b,r)=>base.hasCandidateNear(a,b,r));saved.set(`${x},${z}`,items);
  assert.deepEqual(base.generateChunk(x,z,28),original);assert.ok(items.length<=64);
  for(const p of items){count++;assert.match(p.id,/^shore:nature_(reed|cattail|water_grass):/);assert.ok(allowsHabitat(p.kind,field.habitatAt(p.x,p.z)));assert.equal(base.hasCandidateNear(p.x,p.z,p.spacing),false);assert.equal(Math.floor(p.x/28),x);assert.equal(Math.floor(p.z/28),z);all.push(p);}
 }
 assert.ok(count>15,`found ${count}`);assert.equal(new Set(all.map(p=>p.id)).size,all.length);
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.ok(Math.hypot(all[i].x-all[j].x,all[i].z-all[j].z)>=1.05-1e-8);
 const again=new ShorePlantGenerator(field);for(const [x,z]of coords.reverse())assert.deepEqual(again.generateChunk(x,z,28,(a,b,r)=>base.hasCandidateNear(a,b,r)),saved.get(`${x},${z}`));
});
test('new wetland TNTN are harvestable drops, persist as removed IDs and never grant automatic inventory',()=>{
 const field=new TerrainField(preset,20261125),shore=new ShorePlantGenerator(field),g=new AdventureSession();
 let item;for(let z=-5;z<5&&!item;z++)for(let x=-4;x<3&&!item;x++)item=shore.generateChunk(x,z,28,()=>false)[0];assert.ok(item);
 const before=g.homestead.stock(g.supplies);const result=g.harvestHit(item.id,item.kind,{x:item.x,y:item.y,z:item.z});assert.equal(result.completed,true);assert.deepEqual(g.homestead.stock(g.supplies),before);assert.ok(g.loot.items.length>0);
 g.removed.add(item.id);const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.ok(restored.removed.has(item.id));assert.equal(restored.loot.items.length,g.loot.items.length);
 for(const drop of [...restored.loot.items])restored.pickup(item,drop.id);assert.equal(restored.loot.items.length,0);
});
test('supplemental plants respect excluded areas and do not enter the design preview',()=>{
 const field=new TerrainField(preset,20261125),shore=new ShorePlantGenerator(field);assert.deepEqual(shore.generateChunk(1,2,28,()=>true),[]);
 const preview=new ShorePlantGenerator(new TerrainField({...preset,forestLandscape:false},20261125));assert.deepEqual(preview.generateChunk(1,2,28,()=>false),[]);
});
