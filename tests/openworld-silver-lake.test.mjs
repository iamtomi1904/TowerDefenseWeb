import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {SILVER_LAKE,inSilverLake} from '../src/openworld/chapter-waterworks.ts';
import {silverLakeHabitatPlan,silverLakePlacement,silverStagOnLand} from '../src/openworld/silver-lake-habitat.ts';
import {Wildlife} from '../src/openworld/wildlife.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const terrain=seed=>new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed);
test('the authored lake supports distinct dry, shoreline and middle-water plant layers',()=>{
 for(const seed of [20261125,42,701]){const f=terrain(seed),live=silverLakeHabitatPlan().filter(p=>silverLakePlacement(p.kind,f.groundHeightAt(p.x,p.z),f.waterLevelAt(p.x,p.z)));
  for(const kind of ['white-pear','silver-lake-ruin','moonflower','silver-aquatic','silver-lotus'])assert.ok(live.some(p=>p.kind===kind),kind+' missing');
  for(const p of live){if(p.kind==='silver-lotus')assert.ok(inSilverLake(p.x,p.z,.5));if(p.kind==='silver-aquatic'){assert.ok(inSilverLake(p.x,p.z,.96));assert.equal(inSilverLake(p.x,p.z,.8),false);}if(p.kind==='white-pear')assert.ok(f.groundHeightAt(p.x,p.z)>f.waterLevelAt(p.x,p.z)+.15);}
 }
});
test('silver herd is real combat wildlife, survives save/load, and does not respawn after a kill',()=>{
 const f=terrain(20261125),world={heightAt:(x,z)=>f.groundHeightAt(x,z),waterLevel:f.preset.waterLevel,blocked:()=>false},wildlife=new Wildlife(42);
 wildlife.streamSilverLake(SILVER_LAKE,world,1,true);assert.equal(wildlife.animals.size,7);
 const deer=[...wildlife.animals.values()][0];assert.equal(deer.variant,'silver-stag');assert.ok(silverStagOnLand(deer.x,deer.z));
 const before=deer.hp;assert.equal(wildlife.hit(deer.id,1,1).dead,false);assert.equal(deer.hp,before-1);
 const copy=new Wildlife(42);copy.restore(JSON.parse(JSON.stringify(wildlife.snapshot())));copy.streamSilverLake(SILVER_LAKE,world,1,true);assert.equal(copy.animals.size,7);assert.equal(copy.animals.get(deer.id).hp,before-1);assert.equal(copy.animals.get(deer.id).variant,'silver-stag');
 assert.equal(copy.hit(deer.id,999,1).dead,true);copy.streamSilverLake(SILVER_LAKE,world,1,true);assert.equal(copy.animals.size,6);
});
test('large-antlered deer can be selected for melee on the high lake shore',()=>{
 const session=new AdventureSession(),f=terrain(20261125);session.wildlife.streamSilverLake(SILVER_LAKE,{heightAt:(x,z)=>f.groundHeightAt(x,z),waterLevel:f.preset.waterLevel,blocked:()=>false},1,true);
 const deer=[...session.wildlife.animals.values()][0],player={x:deer.x+2.5,y:deer.y,z:deer.z};
 assert.equal(session.beginWildlifeAction({x:deer.x+1.9,y:deer.y,z:deer.z},player)?.x,deer.x);
});

 test('Silver Lake is a distinct discoverable landmark without flattening its watershed',async()=>{const {HANDCRAFTED_SITES}=await import('../src/openworld/handcrafted-sites.ts');const site=HANDCRAFTED_SITES.find(s=>s.code==='L22');assert.equal(site.name,'Hồ Bạc');assert.equal(site.x,SILVER_LAKE.x);assert.equal(site.z,SILVER_LAKE.z);assert.equal(site.flatRadius,0);assert.equal(site.waterBias,undefined);assert.notEqual(site.id,HANDCRAFTED_SITES.find(s=>s.code==='L11').id);});

test('falling moon petals reach both dry ground and the lake surface without sinking',async()=>{
 const {silverPetalPose}=await import('../src/openworld/silver-lake-petals.ts');const trees=silverLakeHabitatPlan().filter(p=>p.kind==='white-pear');
 for(const seed of [20261125,42,701]){const f=terrain(seed);let wet=0,dry=0;
  for(let i=0;i<84;i++){const fraction=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);},time=(.9-fraction(i+10)+1)/.055,pose=silverPetalPose(trees[i%trees.length],i,time,f),surface=Math.max(f.groundHeightAt(pose.x,pose.z),f.waterLevelAt(pose.x,pose.z));assert.ok(Math.abs(pose.y-surface-.055)<.00001);assert.ok(pose.scale>0);if(pose.wet)wet++;else dry++;}
  assert.ok(wet>10,'petals must actually reach water');assert.ok(dry>10,'petals must also land under trees');
 }
});

test('silver deer pause to graze, resume roaming and flee if approached while hurt',()=>{
 const f=terrain(20261125),world={heightAt:(x,z)=>f.groundHeightAt(x,z),waterLevel:f.preset.waterLevel,blocked:()=>false},w=new Wildlife(42);w.streamSilverLake(SILVER_LAKE,world,1,true);const a=[...w.animals.values()][0],player={x:a.x+12,y:a.y,z:a.z},x=a.x,z=a.z;a.phase=1;w.update(.02,player,world,true,()=>{},12);assert.equal(a.state,'rest');assert.equal(a.x,x);assert.equal(a.z,z);a.phase=8;w.update(.02,player,world,true,()=>{},12);assert.equal(a.state,'roam');a.hp--;a.phase=1;w.update(.02,{x:a.x+4,y:a.y,z:a.z},world,false,()=>{},12);assert.equal(a.state,'flee');
});
