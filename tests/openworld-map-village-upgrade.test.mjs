import {remainingCropSeconds} from '../src/openworld/farming.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {originVillagePlan,villageMinimumGap,ORIGIN_VILLAGE_LAMPS,fitPublicVillage} from '../src/openworld/origin-village-design.ts';
import {RealmState} from '../src/openworld/realm-state.ts';
import {preservedTownSites} from '../src/openworld/settlement-layout.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {SHOP_OFFERS,buyVillageOffer,turnInBounty} from '../src/openworld/village-commerce.ts';
import {visibleVillageDistricts} from '../src/openworld/map-cartography.ts';
import {MYTHIC_FX,mythicFxLod} from '../src/openworld/mythic-fx-design.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
import {VILLAGE_DISTRICTS} from '../src/openworld/village-districts.ts';
import {RESOURCES} from '../src/openworld/homestead.ts';
import {GEAR} from '../src/openworld/survival.ts';
import {chapterField} from '../scripts/check-handcrafted-sites.mjs';
import {VILLAGE_SHOPS,villageServicePosition} from '../src/openworld/village-commerce.ts';

test('25 compact public yards keep distinct footprints, inner services and outer residences',()=>{
 for(let seed=0;seed<32;seed++){const plan=originVillagePlan(seed);assert.equal(plan.length,25);assert.equal(new Set(plan.map(p=>p.style)).size,8);assert.equal(plan.filter(p=>p.smoke).length,14);for(const p of plan){assert.ok(p.yard>p.width);if(p.zone==='homes')assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z))>=32);else assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z))<=48);}}
 assert.equal(ORIGIN_VILLAGE_LAMPS.length,48);const market=VILLAGE_DISTRICTS.find(d=>d.id==='market');assert.ok(market.radius*2>17);
});
test('public exterior migration leaves owned coordinates, interiors and occupied rooms intact',()=>{
 const r=new RealmState(),owned=r.ensureHouse('town:origin:house:1:1',{x:-90,y:3,z:12},3,'Nhà của bạn',true),room=r.ensureHouse('town:origin:house:2:2',{x:-80,y:3,z:10},2,'Đang vào'),publicHouse=r.ensureHouse('town:origin:house:3:3',{x:-70,y:3,z:5},1,'Nhà dân');
 const interior=owned.home.interior;r.current=room.id;for(const h of [owned,room,publicHouse])r.updatePublicExterior(h.id,{x:-50,y:4,z:50},2);
 assert.equal(owned.x,-90);assert.equal(owned.home.interior,interior);assert.equal(room.x,-80);assert.equal(publicHouse.x,-50);
 r.townLayouts['town:origin']=3;const restored=RealmState.restore(r.snapshot());assert.equal(restored.townLayouts['town:origin'],3);assert.equal(preservedTownSites(44,restored.houses.values(),restored.townLayouts)[0].x,-80);
});
test('public yards adapt around legacy owned homes instead of placing a new building over them',()=>{
 const plan=originVillagePlan(22).map((p,i)=>({...p,id:String(i)})),locked=[{id:'0',x:-10,z:12,width:11.6}],fitted=fitPublicVillage(plan,locked);assert.equal(fitted.length,25);assert.deepEqual(fitted[0],locked[0]);for(const p of fitted)if(p.id!=='0')assert.ok(Math.hypot(p.x-locked[0].x,p.z-locked[0].z)>=(p.width+locked[0].width)/2+5.05);assert.deepEqual(fitted,fitPublicVillage(plan,locked));
});
test('every shop offer points to a real resource or durable gear, and failed purchases never charge',()=>{
 for(const offers of Object.values(SHOP_OFFERS))for(const o of offers){if(o.kind==='resource')assert.ok(RESOURCES[o.id]);if(o.kind==='gear')assert.ok(GEAR[o.id]);}
 const s=new AdventureSession();buyVillageOffer(s,'seeds','wheat_seed');assert.equal(s.realm.wallet,0);assert.equal(s.activeHomestead.stock(s.supplies).wheat_seed,0);s.realm.wallet=100;
 buyVillageOffer(s,'tools','stone_pick');assert.equal(s.survival.gear.length,1);assert.equal(s.survival.gear[0].durability,GEAR.stone_pick.durability);const coins=s.realm.wallet;buyVillageOffer(s,'tools','stone_pick');assert.equal(s.realm.wallet,coins);
});
test('shop daily quota, livestock ownership and depot gear survive reload without duplicate rewards',()=>{
 const s=new AdventureSession();s.realm.wallet=1000;assert.match(buyVillageOffer(s,'livestock','chicken'),/chuồng/);assert.equal(s.realm.wallet,1000);s.husbandry.ensurePen('owned:coop','poultry_coop',{x:100,y:0,z:100});for(let i=0;i<6;i++)buyVillageOffer(s,'livestock','chicken');assert.equal(s.husbandry.residents('owned:coop').length,4);assert.equal(s.realm.livestock.chicken,0);assert.equal(s.realm.wallet,880);
 buyVillageOffer(s,'weapons','wood_sword');s.realm.gearStorage.push(s.survival.gear.pop());const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.husbandry.residents('owned:coop').length,4);assert.equal(copy.realm.livestock.chicken,0);assert.equal(copy.realm.gearStorage[0].id,'wood_sword');assert.equal(copy.survival.gear.length,0);
 const coins=copy.realm.wallet;buyVillageOffer(copy,'livestock','chicken');assert.equal(copy.realm.wallet,coins);
});
test('bounties pay once a day and compost consumes an actual bag item on a planted plot',()=>{
 const s=new AdventureSession();s.activeHomestead.add(s.supplies,'wood',30);s.activeHomestead.add(s.supplies,'cord',6);turnInBounty(s,'timber');assert.equal(s.realm.wallet,45);turnInBounty(s,'timber');assert.equal(s.realm.wallet,45);assert.equal(s.supplies.wood,15);
 const plot=s.farm.prepare(0,0,0);plot.seed='wheat_seed';s.position=[plot.x,plot.z];s.activeHomestead.add(s.supplies,'compost',2);s.useConsumable('compost');assert.equal(plot.growth,0);assert.equal(plot.fertilizer,'normal');assert.equal(remainingCropSeconds(plot),1560);assert.equal(s.activeHomestead.stock(s.supplies).compost,1);s.position=[100,100];s.useConsumable('compost');assert.equal(s.activeHomestead.stock(s.supplies).compost,1);
 const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.activeHomestead.stock(copy.supplies).compost,1);const restored=copy.farm.plots.values().next().value;assert.equal(restored.growth,0);assert.equal(restored.fertilizer,'normal');assert.equal(remainingCropSeconds(restored),1560);
});
test('district details never reveal unexplored footprints and every authored site has a bounded FX design',()=>{
 assert.equal(visibleVillageDistricts(()=>false).length,0);assert.equal(visibleVillageDistricts((x,z)=>Math.hypot(x+80,z)<3).length,0);assert.equal(visibleVillageDistricts(()=>true).length,VILLAGE_DISTRICTS.length);
 assert.equal(Object.keys(MYTHIC_FX).length,HANDCRAFTED_SITES.length);for(const [code,f]of Object.entries(MYTHIC_FX))assert.ok(f.motes+f.sparkles+f.runes+(f.orbit??0)+(f.smoke??0)<=(code==='L05'?450:300));assert.deepEqual([0,60,61,120,121].map(mythicFxLod),[1,1,.4,.4,0]);
});
test('the expanded public services stand on dry level courtyards across five world seeds',()=>{
 for(const seed of [20261125,42,997,8139,117]){const f=chapterField(seed);for(const shop of VILLAGE_SHOPS){const x=shop.x-80,z=shop.z+2;assert.ok(f.heightAt(x,z)>f.waterLevelAt(x,z)+.1,seed+': '+shop.service);assert.ok(f.slopeAt(x,z)<.7,seed+': '+shop.service);}}
});


test('an unrelated owned residence does not scatter the authored village; moved lots and vendors remain on their grid',()=>{
 const plan=originVillagePlan(42);assert.deepEqual(fitPublicVillage(plan,[{id:'remote-owned',x:-90,z:-80,width:8}]),plan);
 const locked=[{id:'owned',x:26,z:8,width:9.18}],fitted=fitPublicVillage(plan,locked);for(const p of plan){const q=fitted.find(a=>a.id===p.id);const blocked=Math.hypot(p.x-26,p.z-8)<(p.width+9.18)/2+5.05;if(!blocked)assert.deepEqual(q,p);else {assert.equal(Math.abs((q.x-p.x)%2),0);assert.equal(Math.abs((q.z-p.z)%2),0);}}
 const vendor=VILLAGE_SHOPS.find(s=>s.service==='tools'),moved=fitted.find(p=>p.id==='yard:03'),offset={x:moved.x-26,z:moved.z-8};assert.deepEqual(villageServicePosition(vendor,new Map([['tool_shop',offset]])),{x:villageServicePosition(vendor,new Map()).x+offset.x,z:villageServicePosition(vendor,new Map()).z+offset.z});
});

