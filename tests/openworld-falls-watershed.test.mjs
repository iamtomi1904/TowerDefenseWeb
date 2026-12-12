import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {SILVER_FALLS,fallsChannel,fallsVegetation} from '../src/openworld/chapter-waterworks.ts';
const preset={...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true};
test('Silver Falls has a connected elevated stream, a broad high bank and lower valley',()=>{
 for(const seed of [42,997,20261125]){
  const field=new TerrainField(preset,seed),f=SILVER_FALLS;
  for(let x=f.headX+5;x<f.lipX-2;x+=4){const c=fallsChannel(x);assert.ok(field.waterLevelAt(x,c.z)>field.groundHeightAt(x,c.z),`dry upstream ${x}`);}
  for(let x=f.lipX+3;x<f.outletX-3;x+=4){const c=fallsChannel(x);assert.ok(field.groundHeightAt(x,c.z)<field.waterLevelAt(x,c.z),`dry outlet ${x}`);}
  for(const dz of [-28,28])assert.ok(field.groundHeightAt(f.lipX-10,f.z+dz)>field.groundHeightAt(f.lipX+10,f.z+dz)+8);
  assert.equal(fallsVegetation(f.lipX-12,fallsChannel(f.lipX-12).z),0);
  assert.ok(fallsVegetation(f.lipX-12,f.z+25)>0);
 }
});

test('both bank stair lanes connect all three high stream terraces on foot',async()=>{
 const {canTraverse}=await import('../src/openworld/traversal.ts');
 for(const seed of [42,997,20261125]){const f=new TerrainField(preset,seed);for(const b of [260,292,320])for(const side of [-1,1]){const z=SILVER_FALLS.z+side*18;for(let x=b+7;x>b-7;x-=.2){assert.equal(canTraverse(f,{x,z},{x:x-.2,z},f.heightAt(x,z),.48,false),true,`${seed}: blocked stair at ${x},${z}`);}}}
});
