import test from 'node:test';import assert from 'node:assert/strict';
import {RealmState} from '../src/openworld/realm-state.ts';
import {treatResident,residentCanWork} from '../src/openworld/town-clinic.ts';
test('clinic treats residents using actual medicine, with no cost for healthy residents',()=>{
 const stock={antidote:1,bandage:1},r={health:40,stamina:30,poisoned:true};assert.equal(treatResident(r,stock),true);assert.deepEqual(r,{health:65,stamina:60,poisoned:false});assert.deepEqual(stock,{antidote:0,bandage:0});assert.equal(treatResident(r,stock),false);
 const healthy={health:100,stamina:100};stock.bandage=2;assert.equal(treatResident(healthy,stock),false);assert.equal(stock.bandage,2);
});
test('hourly clinic care persists across saves and does not consume twice in one hour',()=>{
 const realm=new RealmState();realm.residents.push({id:'guard:1',name:'Guard',role:'guard',health:25,stamina:0,poisoned:true});realm.stock={bandage:4,antidote:1};assert.equal(residentCanWork(realm.residents[0]),false);
 realm.advanceClinic(1,8,true);assert.equal(realm.stock.bandage,3);assert.equal(realm.residents[0].poisoned,false);assert.equal(residentCanWork(realm.residents[0]),true);
 const restored=RealmState.restore(realm.snapshot());restored.advanceClinic(1,8.9,true);assert.equal(restored.stock.bandage,3);assert.deepEqual(restored.residents,realm.residents);
 restored.advanceClinic(1,9,true);assert.equal(restored.stock.bandage,2);
});
test('absent or closed clinic cannot spend medicine; old saves default healthy',()=>{
 const realm=new RealmState();realm.residents.push({id:'worker:1',name:'Worker',role:'farmer',health:30,poisoned:true});realm.stock={antidote:3,bandage:3};realm.advanceClinic(1,7,false);realm.advanceClinic(1,20,true);assert.equal(realm.stock.antidote,3);assert.equal(realm.stock.bandage,3);
 const saved=realm.snapshot();saved.residents=[{id:'worker:old',name:'Old',role:'farmer'}];assert.equal(RealmState.restore(saved).residents[0].health,100);
});

test('an exhausted farmer stops spending town water and resumes after clinic care',async()=>{
 const {Farming}=await import('../src/openworld/farming.ts');const r=new RealmState(),farm=new Farming();r.level=1;r.residents.push({id:'farmer:1',name:'Farmer',role:'farmer',health:25,stamina:0});r.stock={clean_water:4,bandage:1};
 const p=farm.prepare(0,0,0);p.owner='village';p.villageId='player-village';farm.plant(p,'wheat_seed',()=>true);p.water=0;
 r.farmWork(1,8,farm,42,1,'player-village');assert.equal(p.water,0);assert.equal(r.stock.clean_water,4);
 r.advanceClinic(1,9,true);r.farmWork(1,9,farm,42,1,'player-village');assert.ok(p.water>0);assert.equal(r.stock.clean_water,3);
});

test('wounded residents visit an open clinic, rest if incapacitated at night and resume their actual job after healing',async()=>{
 const {npcSchedule}=await import('../src/openworld/npc-schedule.ts'),home={x:0,z:0},work={x:30,z:30},clinic={x:12,z:14};
 const care={needed:true,canWork:false,clinic};assert.deepEqual(npcSchedule(10,home,work,'farmer',0,undefined,care).target,clinic);assert.equal(npcSchedule(10,home,work,'farmer',0,undefined,care).activity,'idle');
 const night=npcSchedule(23,home,work,'guard',0,undefined,care);assert.equal(night.activity,'rest');assert.deepEqual(night.target,home);
 assert.equal(npcSchedule(10,home,work,'farmer',0,undefined,{needed:false,canWork:true,clinic}).key,'work:farmer');assert.deepEqual(npcSchedule(10,home,work,'farmer',0,undefined,{needed:false,canWork:true,clinic}).target,work);
 assert.equal(npcSchedule(23,home,work,'guard',0,undefined,{needed:true,canWork:true,clinic}).activity,'work');
});
