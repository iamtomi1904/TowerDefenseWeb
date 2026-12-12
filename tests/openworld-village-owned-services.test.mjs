import test from 'node:test';
import assert from 'node:assert/strict';
import {RealmState} from '../src/openworld/realm-state.ts';
import {originVillagePlan,originVillageServiceIds,fitPublicVillage,ORIGIN_SHOP_PLAN} from '../src/openworld/origin-village-design.ts';
test('owned and currently occupied legacy shop residences survive without replacing public service slots',()=>{
 const realm=new RealmState(),plan=originVillagePlan(42),legacy=plan.map((_,i)=>({id:'legacy:'+i}));
 const owner=realm.ensureHouse('town:origin:legacy:0',{x:-70,y:2,z:12},3,'Nhà đã mua',true),occupied=realm.ensureHouse('town:origin:legacy:1',{x:-90,y:2,z:12},2,'Đang ở');realm.current=occupied.id;
 owner.home.add({},'wood',7);const before=JSON.stringify(realm.snapshot());
 const protectedIds=new Set([owner.id,occupied.id]),ids=originVillageServiceIds('town:origin',plan,legacy,protectedIds),locked=[owner,occupied].map(h=>({id:h.id,x:h.x+80,z:h.z,width:10}));
 const fitted=fitPublicVillage(plan.map((p,i)=>({...p,id:ids[i]})),locked);
 assert.equal(fitted.filter((_,i)=>plan[i].zone==='shops').length,ORIGIN_SHOP_PLAN.length);assert.ok(ids.slice(0,ORIGIN_SHOP_PLAN.length).every(id=>!protectedIds.has(id)));assert.equal(new Set(ids).size,ids.length);
 for(const p of fitted)assert.ok(locked.every(h=>Math.hypot(p.x-h.x,p.z-h.z)>=(p.width+h.width)/2+5.05));
 assert.equal(JSON.stringify(realm.snapshot()),before);const restored=RealmState.restore(realm.snapshot());assert.equal(restored.houses.get(owner.id).owned,true);assert.equal(restored.current,occupied.id);
});
