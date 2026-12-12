import test from 'node:test';
import assert from 'node:assert/strict';
import {RUIN_COURTS,ruinGroundBlend} from '../src/openworld/ruin-ground.ts';
import {chapterGroundSample} from '../src/openworld/chapter-ground.ts';
import {MOON_GATE_GARDEN,moonGateGardenPlan} from '../src/openworld/moon-gate-garden-plan.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';

test('four ruin courts use ancient paving only above water and fade outside their footprint',()=>{
 const field={preset:{chapterOne:true},biomeAt:()=>({id:'forest'}),roads:{at:()=>false}};
 assert.deepEqual(RUIN_COURTS.map(p=>p.code),['L07','L12','L09','L21']);
 for(const p of RUIN_COURTS){
  assert.equal(ruinGroundBlend(p.x,p.z),1);
  assert.equal(chapterGroundSample(field,p.x,p.z,10,0).family,9);
  assert.equal(chapterGroundSample(field,p.x,p.z,-1,0).family,0);
  assert.equal(ruinGroundBlend(p.x+p.rx*1.2,p.z),0);
 }
 assert.equal(ruinGroundBlend(0,0),0);
});

test('moon garden preserves the entrance and supports its white plants on dry land',()=>{
 const plan=moonGateGardenPlan(),g=MOON_GATE_GARDEN;
 assert.ok(plan.every(p=>!(Math.abs(p.x-g.x)<4&&p.z>g.z-3)));
 for(const seed of [42,20261125]){
  const terrain=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed);
  const live=plan.filter(p=>terrain.groundHeightAt(p.x,p.z)>terrain.waterLevelAt(p.x,p.z)+.15);
  for(const kind of ['white-pear','moon-willow','moon-grass','moonflower','moon-lamp','silver-lake-ruin'])assert.ok(live.some(p=>p.kind===kind),`${kind} missing for seed ${seed}`);
 }
});

 test('trees avoid ruin foundations while moon grass uses only exposed broken-slab gaps',async()=>{
  const {ruinStoneSample,ruinPlantFits}=await import('../src/openworld/ruin-ground.ts');
  const plan=moonGateGardenPlan();let brokenGrass=0;
  for(const p of plan){
   const tree=p.kind==='white-pear'||p.kind==='moon-willow',small=p.kind==='moon-grass'||p.kind==='moonflower';
   if(tree)assert.equal(ruinPlantFits(p.x,p.z,1.1,false),true);
   if(small){assert.equal(ruinPlantFits(p.x,p.z,.35,true),true);const sample=ruinStoneSample(p.x,p.z);if(sample.inside){assert.equal(sample.stone,false);assert.notEqual(sample.portion,1);brokenGrass++;}}
  }
  assert.ok(brokenGrass>0,'retain plants in missing halves/thirds');
 });
