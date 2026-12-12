import test from 'node:test';
import assert from 'node:assert/strict';
import {supplyWellWater,applyFarmInfrastructure} from '../src/openworld/farm-infrastructure.ts';
import {Farming} from '../src/openworld/farming.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const well=()=>({id:'well',kind:'well',x:1,y:0,z:1});
const canal=(id,x,y=0)=>({id,kind:'irrigation_canal',x,y,z:1});

test('a physical well supplies twelve portions through connected canals without water crossing a gap or terrace',()=>{
 const w=well(),a=canal('a',7),b=canal('b',9),gap=canal('gap',13),high=canal('high',7,2),all=[w,a,b,gap,high];
 supplyWellWater(all,1,5);assert.equal(a.storage,undefined);
 supplyWellWater(all,1,6);assert.equal(a.storage.clean_water,8);assert.equal(b.storage.clean_water,4);assert.equal(gap.storage,undefined);assert.equal(high.storage,undefined);
 a.storage.clean_water=0;supplyWellWater(all,1,7);assert.equal(a.storage.clean_water,0);
 const restored=structuredClone(all);supplyWellWater(restored,1,9);assert.equal(restored[1].storage.clean_water,0);
 supplyWellWater(restored,2,6);assert.equal(restored[1].storage.clean_water,8);assert.equal(restored[2].storage.clean_water,8);
});

test('water stored by a well is consumed by real irrigation and leftover water goes to the worker stock once',()=>{
 const f=new Farming(),p=f.prepare(9,0,3);f.plant(p,'wheat_seed',()=>true);p.water=.1;
 const w=well(),a=canal('a',7),stock={clean_water:0};
 supplyWellWater([w,a],1,6,stock);assert.equal(stock.clean_water,4);
 applyFarmInfrastructure(f,[a],1,9);assert.equal(p.water,1);assert.equal(a.storage.clean_water,7);
 supplyWellWater([w,a],1,10,stock);assert.equal(stock.clean_water,4);assert.equal(a.storage.clean_water,7);
});

test('legacy water already collected today is not regenerated when old structures first gain well budgets',()=>{
 const w=well(),a=canal('a',5),stock={clean_water:12};supplyWellWater([w,a],3,10,stock,3);
 assert.equal(stock.clean_water,12);assert.equal(w.wellWaterRemaining,0);
 supplyWellWater([w,a],4,6,stock,3);assert.equal(a.storage.clean_water,8);assert.equal(stock.clean_water,16);
});

test('live session gives farmers well water without a processor and saves the shared daily limit',()=>{
 let g=new AdventureSession();g.realm.level=1;g.realm.name='Vườn';g.realm.stock={};g.realm.residents.push({id:'farmer',name:'Nông',role:'farmer'});
 g.structures.push(well(),canal('a',5));const p={x:50,y:0,z:50},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
 g.update(.01,p,world);assert.equal(g.structures[1].storage.clean_water,8);assert.equal(g.realm.stock.clean_water,4);
 g=AdventureSession.restore(JSON.stringify(g.snapshot()));g.update(.01,p,world);
 assert.equal(g.realm.stock.clean_water,4);assert.equal(g.structures[0].wellWaterRemaining,0);
});

test('packing and replacing a well cannot mint another daily water allowance',()=>{
 const budget={day:0,produced:0},stock={clean_water:0},first=well();
 supplyWellWater([first],1,8,stock,0,budget);assert.equal(stock.clean_water,12);
 const replacement={...well(),id:'new-well',x:100};
 supplyWellWater([replacement],1,9,stock,0,budget);assert.equal(stock.clean_water,12);
 const saved=structuredClone(budget);supplyWellWater([{...well(),id:'third'}],1,10,stock,0,saved);assert.equal(stock.clean_water,12);
 supplyWellWater([replacement],2,6,stock,0,saved);assert.equal(stock.clean_water,24);
});
