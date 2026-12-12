import test from 'node:test';import assert from 'node:assert/strict';
import {FoodStorage} from '../src/openworld/food-storage.ts';
import {RealmState} from '../src/openworld/realm-state.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
test('new deposits do not refresh old food, and consumption removes oldest lots first',()=>{
 const f=new FoodStorage();f.stock.deer_milk=2;f.advance(2000);f.stock.deer_milk+=3;assert.equal(f.remainingDays('deer_milk'),1/3);f.stock.deer_milk-=1;
 assert.equal(f.advance(400).deer_milk,1);assert.equal(f.stock.deer_milk,3);assert.equal(f.remainingDays('deer_milk'),5/3);
 f.stock.wood=10;f.stock.wheat_seed=20;f.advance(1e5);assert.equal(f.stock.wood,10);assert.equal(f.stock.wheat_seed,20);
});
test('preservation reduces age, changing storage does not reset age, and deleting stock removes its lots',()=>{
 const f=new FoodStorage();f.stock.deer_milk=4;f.advance(2400,.5);assert.equal(f.stock.deer_milk,4);assert.equal(f.remainingDays('deer_milk',.5),2);
 f.advance(1200,.25);assert.equal(f.remainingDays('deer_milk',1),.75);delete f.stock.deer_milk;assert.equal(f.remainingDays('deer_milk'),null);
 f.stock.deer_milk=1;assert.equal(f.remainingDays('deer_milk'),2);
});
test('realm snapshots keep old and fresh lots, sanitize forged counts, and migrate legacy stock safely',()=>{
 const r=new RealmState();r.stock.deer_milk=2;r.foodStorage.advance(2000);r.stock.deer_milk+=3;
 const copy=RealmState.restore(JSON.parse(JSON.stringify(r.snapshot())));assert.equal(copy.foodStorage.advance(400).deer_milk,2);assert.equal(copy.stock.deer_milk,3);
 const legacy=r.snapshot();delete legacy.foodAge;assert.equal(RealmState.restore(legacy).foodStorage.remainingDays('deer_milk'),2);
 const forged=r.snapshot();forged.foodAge.deer_milk=[{amount:999,age:2400}];const safe=RealmState.restore(forged);safe.foodStorage.advance(1);assert.equal(safe.stock.deer_milk,0);
});
test('live town clock applies warehouse and manor preservation to real stock',()=>{
 const world={heightAt:()=>0,waterLevel:-1,blocked:()=>false,spawnAllowed:()=>false},p={x:1000,y:0,z:1000};
 for(const level of [0,1,2]){const s=new AdventureSession();s.realm.stock.deer_milk=4;s.realm.foodStorage.advance(2380);s.survival.clockRate=300;
 if(level===1)s.structures.push({id:'store',kind:'central_warehouse',x:1000,y:0,z:1000});if(level===2){s.house={x:1000,y:0,z:1000};s.homestead.tier=4;}
 s.update(.1,p,world);assert.equal(s.realm.stock.deer_milk,level?4:0);assert.equal(s.foodPreservation,[1,.5,.25][level]);
 }
});
