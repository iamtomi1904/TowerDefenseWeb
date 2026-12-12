import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const point={x:1000,y:0,z:1000},player={x:1000,y:0,z:1007},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
function setup(){const s=new AdventureSession();s.structures.push({...point,id:'coop',kind:'poultry_coop',rotation:0});const pen=s.husbandry.ensurePen('coop','poultry_coop',point,true);s.husbandry.add('animal_duck',1,true,pen.id);pen.food=3;pen.water=4;pen.products.poultry_egg=2;return {s,pen};}

test('rotating a completed pen keeps livestock, contents and rotation across saving',()=>{
 const {s,pen}=setup(),before=s.husbandry.snapshot();assert.match(s.rotateFurniture('coop',player,world),/Đã xoay/);assert.equal(s.structures[0].rotation,1);before.pens[0].rotation=1;assert.deepEqual(s.husbandry.snapshot(),before);
 const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.structures[0].rotation,1);assert.equal(copy.husbandry.pens.get('coop').products.poultry_egg,2);assert.equal(pen.food,3);
});

test('rotation refuses expanded occupancy or another terrace before changing the saved facing',()=>{
 const {s}=setup();s.structures.push({...point,z:1004.6,id:'bench',kind:'workbench'});assert.match(s.rotateFurniture('coop',player,world),/vướng/);assert.equal(s.structures[0].rotation,0);
 s.structures.pop();assert.match(s.rotateFurniture('coop',{...player,y:4},world),/vướng/);assert.equal(s.structures[0].rotation,0);
});

test('moving a waterside pen rejects dry destinations and immediately synchronizes the accepted location',()=>{
 const {s,pen}=setup(),destination={x:1008,y:0,z:1000};assert.match(s.moveFurniture('coop',destination,player,world),/ven nước/);assert.equal(pen.x,1000);assert.equal(s.structures[0].x,1000);
 assert.match(s.moveFurniture('coop',destination,player,{...world,heightAt:(x)=>x>1014?-2:0}),/Đã di chuyển/);assert.equal(pen.x,1008);assert.equal(pen.z,1000);assert.equal(pen.nearWater,true);assert.equal(pen.products.poultry_egg,2);assert.equal(s.husbandry.animals.size,1);
});

test('indoor crafting benches can rotate without spending materials or replacing their persistent ID',()=>{
 const s=new AdventureSession();s.house=point;s.homestead.enter();const bench=s.homestead.place('workbench',5,0);const before=s.homestead.stock(s.supplies);
 assert.match(s.rotateFurniture(bench.id,{x:0,y:0,z:0},world),/Đã xoay/);assert.equal(bench.rotation,1);assert.equal(s.homestead.interior.objects[0].id,bench.id);assert.deepEqual(s.homestead.stock(s.supplies),before);
});

test('capture into a rotated rectangular pen uses its new width and depth',()=>{
 const {s,pen}=setup();s.structures[0].rotation=1;pen.rotation=1;pen.gateClosed=false;s.position=[1004,1001];
 const a={id:'animal:quail',species:'animal_quail',x:1003.8,y:0,z:1000,homeX:1003.8,homeZ:1000,hp:40,state:'rest',timer:0,phase:0,face:1,luredUntil:1000};s.wildlife.animals.set(a.id,a);
 assert.doesNotMatch(s.captureRanchAnimal(a.id),/Đã dẫn vào chuồng/);assert.equal(s.husbandry.animals.size,1);
 a.x=1000;a.z=1003.8;s.position=[1000,1004];assert.match(s.captureRanchAnimal(a.id),/Đã dẫn vào chuồng/);assert.equal(s.husbandry.animals.size,2);
});
