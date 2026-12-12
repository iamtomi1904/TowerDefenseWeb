import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {ANIMALS} from '../src/openworld/catalog-data.ts';
const world={heightAt:()=>0,waterLevel:-1,blocked:()=>false,spawnAllowed:()=>false};
const animal=(species,x,z,y=0)=>({id:'animal:30:30',species,x,y,z,homeX:x,homeZ:z,hp:ANIMALS[species].hp,state:'rest',timer:0,phase:0,face:1});
test('live bait spends one portion per animal and capture requires the open compatible pen',()=>{
 const s=new AdventureSession(),p={x:1000,y:0,z:1004};s.position=[p.x,p.z];
 s.structures.push({id:'barn',kind:'large_barn',x:1000,y:0,z:1000});
 s.homestead.add(s.supplies,'wild_apple',3);s.toggleRanchLure();s.setRanchBait('wild_apple');
 const a=animal('animal_deer',1000,1002);s.wildlife.animals.set(a.id,a);s.update(.1,p,world);
 assert.equal(s.activeHomestead.stock(s.supplies).wild_apple,2);assert.ok(a.luredUntil>s.survival.elapsed);
 for(let i=0;i<10;i++)s.update(.1,p,world);
 assert.equal(s.activeHomestead.stock(s.supplies).wild_apple,2);
 assert.match(s.captureRanchAnimal(a.id),/mở cổng/);s.husbandry.pens.get('barn').gateClosed=false;
 assert.match(s.captureRanchAnimal(a.id),/Đã dẫn/);assert.equal(s.husbandry.animals.size,1);assert.equal(s.wildlife.animals.has(a.id),false);
});
test('live lure and cage cannot reach an animal above a cliff or through a wall',()=>{
 for(const blocked of [false,true]){
 const s=new AdventureSession(),p={x:1000,y:0,z:1000};s.position=[p.x,p.z];
 s.homestead.add(s.supplies,'wild_apple',2);s.homestead.add(s.supplies,'animal_cage',1);s.toggleRanchLure();s.setRanchBait('wild_apple');
 const a=animal('animal_rabbit',1002,1000,blocked?0:10);s.wildlife.animals.set(a.id,a);s.update(.1,p,{...world,blocked:()=>blocked});
 assert.equal(s.activeHomestead.stock(s.supplies).wild_apple,2);assert.equal(a.luredUntil,undefined);
 assert.match(s.catchInCage(a.id),/Đến gần/);assert.match(s.captureRanchAnimal(a.id),/Đến gần/);assert.equal(s.husbandry.carried.length,0);assert.equal(s.activeHomestead.stock(s.supplies).animal_cage,1);assert.equal(s.wildlife.animals.has(a.id),true);
 }
});
test('a live night predator frightens an unlit pen once, while a nearby lamp protects it',()=>{
 for(const lit of [false,true]){
 const s=new AdventureSession(),p={x:1000,y:0,z:1020};s.position=[p.x,p.z];s.survival.elapsed=700;
 s.structures.push({id:'coop',kind:'poultry_coop',x:1000,y:0,z:1000});
 if(lit)s.structures.push({id:'light',kind:'lamp_post',x:1001,y:0,z:1000});
 s.husbandry.ensurePen('coop','poultry_coop',{x:1000,y:0,z:1000});const pet=s.husbandry.add('animal_quail',1,true,'coop');
 const a=animal('animal_fox',1000,1002);s.wildlife.animals.set(a.id,a);s.update(.1,p,world);
 assert.equal(pet.friendship,lit?55:40);
 for(let i=0;i<5;i++)s.update(.1,p,world);assert.equal(pet.friendship,lit?55:40);assert.equal(s.husbandry.animals.size,1);
 }
});
