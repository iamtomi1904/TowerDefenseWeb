import test from 'node:test';
import assert from 'node:assert/strict';
import {forestAppearance,hasNaturalFooting} from '../src/openworld/forest-placement.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WorldPropGenerator} from '../src/openworld/world-generation.ts';
import {originForestRules} from '../src/openworld/forest.ts';
import {forestResource} from '../src/openworld/forest-data.ts';

test('natural footings reject cliffs beneath the base while permitting canopy overhang',()=>{
 const flat={heightAt:()=>0};assert.ok(hasNaturalFooting('nature_oak',0,0,1,.45,flat));
 assert.equal(hasNaturalFooting('nature_oak',0,0,1,.45,{heightAt:x=>x>.3?-.85:0}),false);
 assert.equal(hasNaturalFooting('nature_boulder',0,0,1,.55,{heightAt:(x,z)=>x>.3&&z>.3?.85:0}),false);
 assert.ok(hasNaturalFooting('nature_oak',0,0,1,.45,{heightAt:x=>x>2?-.85:0}));
 assert.equal(hasNaturalFooting('nature_oak',0,0,1,.45,{heightAt:()=>NaN}),false);
});
test('tree appearances keep seeded proportions, with occasional warm deciduous foliage and evergreen conifers',()=>{
 const looks=Array.from({length:30},(_,i)=>forestAppearance('nature_oak:'+i,'nature_oak'));
 assert.deepEqual(looks[4],forestAppearance('nature_oak:4','nature_oak'));assert.notDeepEqual(looks[4],looks[5]);
 for(const look of looks){assert.ok(look.width>=.92&&look.width<=1.08);assert.ok(look.height>=.94&&look.height<=1.06);if(look.tint[0]>1.1){assert.ok(look.tint[0]>=1.77&&look.tint[0]<=1.93);assert.ok(look.tint[1]>.94&&look.tint[1]<1.02);assert.ok(look.tint[2]>.62&&look.tint[2]<.68);}else for(const value of look.tint)assert.ok(value>=.90&&value<=1.04);}
 const many=Array.from({length:500},(_,i)=>forestAppearance('tree:'+i,'nature_oak'));const warm=many.filter(l=>l.tint[0]>1.1).length;assert.ok(warm>50&&warm<170);
 for(let i=0;i<100;i++)for(const value of forestAppearance('tree:'+i,'nature_pine').tint)assert.ok(value>=.90&&value<=1.04);
 assert.deepEqual(forestAppearance('stone','nature_boulder'),{width:1,height:1,tint:[1,1,1]});
});
test('actual tree and mineral placement has stable IDs and safe bases across chunk boundaries',()=>{
 const field=new TerrainField({forestLandscape:true,spawnHeight:0,waterLevel:-.25,tileSize:2,stepHeight:.85,spawnFlatRadius:14,maxHeight:16},20261125);
 const rules=originForestRules(),a=new WorldPropGenerator(20261125,field,rules),b=new WorldPropGenerator(20261125,field,rules);
 const coords=[[1,1],[2,1],[-2,-2],[3,0]],expected=new Map(coords.map(([x,z])=>[`${x},${z}`,a.generateChunk(x,z,28)]));let count=0;
 for(const [x,z]of coords.reverse()){
  const items=b.generateChunk(x,z,28);assert.deepEqual(items,expected.get(`${x},${z}`));
  for(const p of items){const n=forestResource(p.kind);if(n.tree||n.mineral){count++;const rule=rules.find(r=>r.kind===p.kind);assert.ok(hasNaturalFooting(p.kind,p.x,p.z,p.scale,rule.colliderRadius,field));}assert.match(p.id,/^nature_/);}
 }assert.ok(count>15,count);
});
