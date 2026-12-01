import test from 'node:test';
import assert from 'node:assert/strict';
import {FOREST} from '../src/openworld/forest-data.ts';
import {allowsHabitat} from '../src/openworld/forest-ecology.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WorldPropGenerator} from '../src/openworld/world-generation.ts';
import {originForestRules} from '../src/openworld/forest.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const preset={forestLandscape:true,spawnHeight:0,waterLevel:-0.25,tileSize:2,stepHeight:0.85,spawnFlatRadius:14,maxHeight:16};
const field=new TerrainField(preset,20261125);
test('every TNTN has explicit bounds; impossible cave and volcanic habitats do not spawn',()=>{
  assert.equal(Object.keys(FOREST).length,50);
  assert.equal(originForestRules().filter(r=>r.density>0).length,45);
  for(const [kind,entry]of Object.entries(FOREST)){
    const r=entry.ecology;assert.ok(r.soils.length&&r.note);
    const good={soil:r.soils[0],elevation:r.elevation[0],moisture:r.moisture[0],canopy:r.canopy[0],temperature:r.temperature[0],bank:r.bank[0],slope:0};
    assert.equal(allowsHabitat(kind,good),r.enabled);
    assert.equal(allowsHabitat(kind,{...good,soil:'deep_water'}),false);
    for(const key of ['elevation','moisture','canopy','temperature','bank'])assert.equal(allowsHabitat(kind,{...good,[key]:r[key][1]+0.01}),false,kind+' '+key);
    assert.equal(allowsHabitat(kind,{...good,slope:r.maxSlope+0.01}),false);
  }
});
test('actual generator emits only resources allowed on that exact terrain and is seed stable',()=>{
  const first=new WorldPropGenerator(20261125,field,originForestRules());
  const second=new WorldPropGenerator(20261125,field,originForestRules());
  let count=0;
  for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){
    const props=first.generateChunk(x,z,32);assert.deepEqual(props,second.generateChunk(x,z,32));
    for(const prop of props){count++;assert.ok(allowsHabitat(prop.kind,field.habitatAt(prop.x,prop.z)),prop.kind);}
  }
  assert.ok(count>100);
});
test('wilderness has no constructed stairs; logical heights remain finite at cliffs',()=>{
  for(let z=-80;z<=80;z+=2)for(let x=-80;x<=80;x+=2){
    if(Math.hypot((x+0.5)*2,(z+0.5)*2)>preset.spawnFlatRadius*1.2)assert.equal(field.stairAtGrid(x,z),null);
    assert.ok(Number.isFinite(field.heightAt(x,z)));
  }
});
test('authored starter TNTN is relocated to valid habitat without giving items or resetting harvested IDs',()=>{
  const game=new AdventureSession();game.nodes[0].removed=true;
  game.initialize({heightAt:(x,z)=>field.heightAt(x,z),habitatAt:(x,z)=>field.habitatAt(x,z),waterLevel:-0.25,blocked:()=>false});
  const mapped={pine_tree:'nature_pine',boulder:'nature_boulder',mushroom:'nature_cap_mushroom',fiber_patch:'nature_grass',clay:'nature_clay_bank',iron_ore:'nature_iron'};
  for(const node of game.nodes)if(!node.removed&&mapped[node.kind])assert.ok(allowsHabitat(mapped[node.kind],field.habitatAt(node.x,node.z)));
  assert.equal(game.nodes[0].removed,true);assert.equal(game.loot.items.length,0);assert.equal(game.supplies.wood,0);
});
