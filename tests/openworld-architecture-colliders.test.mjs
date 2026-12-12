import {BUILDING_GROUND_CONTACTS} from '../src/openworld/building-ground-data.ts';
import {rectangularBodyColliders} from '../src/openworld/architecture-colliders.ts';
import {houseExteriorWidth} from '../src/openworld/building-architecture.ts';

test('saved homes block every wall corner while leaving their door approach open',()=>{
 for(let tier=1;tier<=4;tier++)for(let rotation=0;rotation<4;rotation++){
  const width=houseExteriorWidth(tier),depth=width*.7,x=37,z=-21,cs=rectangularBodyColliders({x,z,width,depth,rotation}),a=rotation*Math.PI/2;
  for(const sx of [-1,1])for(const sz of [-1,1]){const u=sx*(width/2-.2),v=sz*(depth/2-.2);assert.ok(blocked(cs,x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)));}
  const f=buildingFacing(rotation);assert.equal(blocked(cs,x+f.x*(depth/2+1),z+f.z*(depth/2+1)),false);
 }
});
import test from 'node:test';import assert from 'node:assert/strict';import {architectureBodyColliders} from '../src/openworld/architecture-colliders.ts';import {architectureFor} from '../src/openworld/building-architecture.ts';import {buildingFacing} from '../src/openworld/construction.ts';
const blocked=(cs,x,z)=>cs.some(c=>Math.hypot(c.x-x,c.z-z)<c.radius+.3);
test('large civic buildings block their visible body instead of a single tiny centre point',()=>{for(const kind of ['church','barracks','adventurer_guild','weapon_shop','tool_shop','general_shop','seed_shop','village_market','town_hall','dining_hall','central_warehouse','herbal_clinic','windmill','watchtower','villager_home'])for(let rotation=0;rotation<4;rotation++){const b={kind,x:0,z:0,rotation},cs=architectureBodyColliders(b),d=architectureFor(kind),f=buildingFacing(rotation);assert.ok(cs.length>1);assert.equal(blocked(cs,0,0),true);const side=Math.min(d.width,d.extent*.64)/2-.2;assert.equal(blocked(cs,f.z*side,-f.x*side),true);const door=BUILDING_GROUND_CONTACTS[d.art]?d.depth/2+1:d.extent*.285+.43;assert.equal(blocked(cs,f.x*door,f.z*door),false,kind+' door '+rotation);}});
test('pen footprints and open workbenches do not become solid blocks around the animals or interaction spot',()=>{assert.equal(architectureBodyColliders({kind:'large_barn',x:0,z:0}).length,0);assert.equal(architectureBodyColliders({kind:'workbench',x:0,z:0}).length,0);});
test('grounded rectangular buildings block all painted wall corners and leave the real frontage accessible',()=>{
 for(const kind of ['town_hall','herbal_clinic','central_warehouse','church','weapon_shop'])for(let rotation=0;rotation<4;rotation++){
  const d=architectureFor(kind),cs=architectureBodyColliders({kind,x:0,z:0,rotation}),a=rotation*Math.PI/2;
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*(d.width/2-.2),z=sz*(d.depth/2-.2);assert.ok(blocked(cs,x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)),kind+' corner '+rotation);}
  const f=buildingFacing(rotation);assert.equal(blocked(cs,f.x*(d.depth/2+1),f.z*(d.depth/2+1)),false,kind+' frontage');
 }
});
