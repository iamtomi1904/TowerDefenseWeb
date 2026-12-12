import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const p={x:100,y:0,z:100},clinic={...p,id:'clinic',kind:'herbal_clinic'},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};

test('private and Ben Lau clinics consume only their corresponding medicine stock',()=>{
 for(const publicClinic of [false,true]){const s=new AdventureSession();(publicClinic?s.communityStructures:s.structures).push({...clinic});s.hp=40;s.survival.stamina=40;s.realm.stock={bandage:3};s.villageAgriculture.realm.stock={bandage:2};
  assert.match(s.useClinic('clinic',p),/Đã chăm sóc/);assert.equal(s.hp,65);assert.equal(s.survival.stamina,70);assert.equal(s.realm.stock.bandage,publicClinic?3:2);assert.equal(s.villageAgriculture.realm.stock.bandage,publicClinic?1:2);
  const used=(publicClinic?s.villageAgriculture.realm:s.realm).stockLedger.snapshot().days[0].items.bandage;assert.equal(used.spent,1);
 }
});

test('public clinic never takes private medicine when its own stock is empty, and poison takes one antidote',()=>{
 const s=new AdventureSession();s.communityStructures.push({...clinic});s.realm.stock={antidote:3,bandage:3};s.villageAgriculture.realm.stock={};s.poisonRemaining=30;assert.match(s.useClinic('clinic',p),/kho công cộng/);assert.equal(s.poisonRemaining,30);assert.equal(s.realm.stock.antidote,3);
 s.villageAgriculture.realm.stock.antidote=1;assert.match(s.useClinic('clinic',p),/giải độc/);assert.equal(s.poisonRemaining,0);assert.equal(s.villageAgriculture.realm.stock.antidote,0);assert.equal(s.realm.stock.antidote,3);
 assert.match(s.useClinic('clinic',p),/khỏe mạnh/);assert.equal(s.realm.stock.bandage,3);
});

test('medicine donations use real bag items and persist in public stock',()=>{
 const s=new AdventureSession();s.position=[100,100];s.communityStructures.push({...p,id:'warehouse',kind:'central_warehouse'});s.homestead.add(s.supplies,'bandage',5);assert.match(s.donateVillageStock('bandage',5),/Đã tiếp tế/);assert.equal(s.activeHomestead.stock(s.supplies).bandage,0);assert.equal(s.villageAgriculture.realm.stock.bandage,5);
 assert.match(s.donateVillageStock('bandage',5),/không đủ/);const saved=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(saved.villageAgriculture.realm.stock.bandage,5);
});

test('a different terrace blocks both treatment and public supply despite UI-provided ground height',()=>{
 const s=new AdventureSession();s.position=[100,100];s.communityStructures.push({...clinic},{...p,id:'warehouse',kind:'central_warehouse'});s.villageAgriculture.realm.stock={bandage:3};s.homestead.add(s.supplies,'bandage',5);s.hp=40;s.update(.01,{...p,y:8},world);
 assert.match(s.useClinic('clinic',p),/cùng bậc/);assert.equal(s.villageAgriculture.realm.stock.bandage,3);assert.match(s.donateVillageStock('bandage',5),/Đến kho/);assert.equal(s.activeHomestead.stock(s.supplies).bandage,5);
});
