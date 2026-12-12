import test from 'node:test';
import assert from 'node:assert/strict';
import {Farming,farmPlotLimit,villagePlotLimit} from '../src/openworld/farming.ts';
const climate=()=>({temperature:.6,moisture:.5});
function planted(water=1){const f=new Farming(),p=f.prepare(0,0,0);f.plant(p,'apple_seed',()=>true);p.water=water;return {f,p};}
test('moisture thresholds integrate exactly across one long update',()=>{const a=planted(.6),b=planted(.6);a.f.update(1000,false,climate);for(let i=0;i<1000;i++)b.f.update(1,false,climate);assert.ok(Math.abs(a.p.growth-b.p.growth)<1e-10);assert.ok(Math.abs(a.p.water-b.p.water)<1e-10);});
test('dry crops pause through long drought and resume after watering without losing seed',()=>{const {f,p}=planted(0);f.update(24000,false,climate);assert.equal(p.growth,0);assert.equal(p.withered,false);assert.equal(p.seed,'apple_seed');f.water(p);f.update(100,false,climate);assert.ok(p.growth>0);});
test('ripe crops survive drought and sleep protection prevents withering without free growth',()=>{const {f,p}=planted(0);f.update(2400,false,climate,()=>1,()=>true);assert.equal(p.withered,false);assert.equal(p.growth,0);p.growth=1;f.update(2400,false,climate);assert.equal(p.withered,false);});
test('legacy saves keep plots, new ownership and lifecycle fields round trip',()=>{const {f,p}=planted(.3);p.owner='village';p.villageId='player-village';f.fertilize(p);const copy=new Farming();copy.restore(f.snapshot());assert.equal(copy.at(0,0).owner,'village');assert.equal(copy.at(0,0).fertilized,true);copy.restore([{id:'legacy',x:3,y:0,z:3,seed:null,growth:0,water:.6,cycle:0}]);assert.equal(copy.at(3,3).homeId,'home:1');assert.deepEqual([1,2,3].map(farmPlotLimit),[8,16,32]);assert.deepEqual([1,2].map(villagePlotLimit),[16,32]);});
