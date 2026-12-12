import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {VillageAgriculture} from '../src/openworld/village-agriculture.ts';
const tower={id:'public:tower',kind:'watchtower',x:1000,y:0,z:1000};

test('public guard roster migrates once and survives saving without respawning recruited guards',()=>{
 const v=new VillageAgriculture();assert.equal(v.realm.residents.filter(r=>r.role==='guard').length,2);
 const old=v.snapshot();delete old.guardRosterVersion;old.realm.residents=old.realm.residents.filter(r=>r.role!=='guard');
 v.restore(old);assert.equal(v.realm.residents.filter(r=>r.role==='guard').length,2);const saved=v.snapshot();v.restore(saved);assert.equal(v.realm.residents.length,10);
 v.realm.residents=v.realm.residents.filter(r=>r.role!=='guard');const copy=new VillageAgriculture();copy.restore(v.snapshot());assert.equal(copy.realm.residents.length,8);
});

test('public watchtower protection requires actual public guards and does not borrow private guards',()=>{
 const s=new AdventureSession();s.survival.elapsed=700;s.communityStructures.push({...tower});assert.equal(s.publicStaffedTowers.length,1);assert.equal(s.protectedAt(1020,1000),true);
 s.villageAgriculture.realm.residents=s.villageAgriculture.realm.residents.filter(r=>r.role!=='guard');s.realm.residents.push({id:'private',name:'Riêng',role:'guard'});
 assert.equal(s.publicStaffedTowers.length,0);assert.equal(s.protectedAt(1020,1000),false);
 s.communityStructures.push({...tower,id:'public:lamp',kind:'lamp_post'});assert.equal(s.protectedAt(1005,1000),true);s.survival.elapsed=0;assert.equal(s.protectedAt(1005,1000),false);
});

test('recruitment transfers the guard role and persists the reduced public staffing',()=>{
 const s=new AdventureSession();s.realm.level=1;s.realm.wallet=200;s.structures.push({id:'home',kind:'villager_home',x:50,y:0,z:50});s.communityStructures.push({...tower});
 for(const guard of s.villageAgriculture.realm.residents.filter(r=>r.role==='guard'))assert.match(s.recruitResident(guard.id,guard.name),/gia nhập/);
 assert.equal(s.publicStaffedTowers.length,0);assert.equal(s.realm.residents.filter(r=>r.role==='guard').length,2);
 const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.villageAgriculture.realm.residents.filter(r=>r.role==='guard').length,0);assert.equal(copy.realm.residents.filter(r=>r.role==='guard').length,2);
});

test('public guards receive a real tower patrol point and can strike nearby hostile creatures',()=>{
 const s=new AdventureSession();s.communityStructures.push({...tower});const guard=s.villageAgriculture.realm.residents.find(r=>r.role==='guard'),work=s.publicResidentWork(guard.id);assert.ok(work);assert.ok(Math.hypot(work.x-tower.x,work.z-tower.z)<10);
 s.survival.elapsed=700;const mob={id:'slime:30:30',x:work.x+1,y:0,z:work.z,homeX:work.x+1,homeZ:work.z,hp:16,maxHp:16,state:'roam',timer:0,flash:0,aimX:0,aimZ:0};s.creatures.set(mob.id,mob);
 assert.equal(s.guardDefend(guard.id,work,{heightAt:()=>0,waterLevel:-1,blocked:()=>false}),true);assert.equal(mob.hp,8);
 assert.equal(s.guardDefend(guard.id,work,{heightAt:()=>0,waterLevel:-1,blocked:()=>false}),false);
});
