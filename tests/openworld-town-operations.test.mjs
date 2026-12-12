import test from 'node:test';import assert from 'node:assert/strict';
import {TownIndustry,townDashboard}from '../src/openworld/town-operations.ts';
import {PUBLIC_BUILDINGS,architectureFor,houseExteriorWidth}from '../src/openworld/building-architecture.ts';
import {CATALOG_FURNITURE}from '../src/openworld/catalog-data.ts';
test('public architecture is buildable from the same catalog; market is larger than any residence',()=>{for(const [id,def]of Object.entries(PUBLIC_BUILDINGS)){assert.deepEqual(CATALOG_FURNITURE[id].cost,def.cost);assert.equal(architectureFor(id).art,def.art);}assert.ok(architectureFor('village_market').extent>houseExteriorWidth(3));assert.equal(architectureFor('windmill').extent,16);});
test('industry spends actual stock, keeps job duration and pauses if its station or worker is absent',()=>{const t=new TownIndustry(),stock={manure:2,leaf_litter:2};t.update(30,1,8,1,new Set(['compost_bin']),stock);assert.equal(stock.manure,0);assert.equal(stock.rich_compost,undefined);const saved=new TownIndustry();saved.restore(t.snapshot());saved.update(30,1,8.5,1,new Set(),stock);assert.equal(stock.rich_compost,undefined);saved.update(30,1,8.8,0,new Set(['compost_bin']),stock);assert.equal(stock.rich_compost,undefined);saved.update(30,1,9,1,new Set(['compost_bin']),stock);assert.equal(stock.rich_compost,3);saved.update(30,1,9.5,1,new Set(['compost_bin']),stock);assert.equal(stock.rich_compost,3);});
test('grain production stops at three batches per day; a staffed well supplies bounded daily water',()=>{const t=new TownIndustry(),stock={wheat_grain:100};for(let h=6;h<17;h++)t.update(50,1,h,2,new Set(['windmill','well']),stock);assert.equal(stock.wheat_flour,6);assert.equal(stock.wheat_grain,94);assert.equal(stock.clean_water,12);const copy=new TownIndustry();copy.restore(t.snapshot());copy.update(50,1,17,2,new Set(['well']),stock);assert.equal(stock.clean_water,12);copy.update(50,2,6,2,new Set(['well']),stock);assert.equal(stock.clean_water,24);});
test('dashboard derives food days, capacity and civic effects from real stock and buildings',()=>{const empty=townDashboard({},4,3,[],0),fed=townDashboard({wheat_bread:6,berry:4},4,3,[{kind:'dining_hall'},{kind:'lamp_post'},{kind:'fence'}],1,[2]);assert.equal(fed.capacity,3);assert.equal(fed.foodDays,5);assert.ok(fed.happiness>empty.happiness);assert.ok(fed.safety>empty.safety);});


test('happiness speeds actual processing by 20 percent without creating unpaid output',()=>{
 const normal=new TownIndustry(),happy=new TownIndustry(),a={manure:2,leaf_litter:2},b={...a},stations=new Set(['compost_bin']);
 normal.update(0,1,8,1,stations,a,0,1);happy.update(0,1,8,1,stations,b,0,1.2);
 const duration=normal.jobs[0].remaining;assert.equal(happy.jobs[0].remaining,duration);assert.deepEqual(a,b);
 normal.update(duration/1.2,1,8.1,1,stations,a,0,1);happy.update(duration/1.2+.000001,1,8.1,1,stations,b,0,1.2);
 assert.ok(normal.jobs.length);assert.equal(happy.jobs.length,0);assert.equal(a.rich_compost??0,0);assert.equal(b.rich_compost,3);assert.equal(b.manure,0);assert.equal(b.leaf_litter,0);
 happy.update(duration,1,8.2,0,stations,b,0,1.2);assert.equal(b.rich_compost,3);
});
