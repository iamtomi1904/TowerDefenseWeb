import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';

test('a saved town runs soil, crops, livestock, compost, cooking and dinner together on the live game clock',()=>{
 let g=new AdventureSession();const player={x:1001,y:0,z:1011},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false,spawnAllowed:()=>false};
 g.house={x:1000,y:0,z:1000};g.homestead.tier=2;g.realm.level=1;g.realm.name='Vườn Khởi Nguyên';g.position=[player.x,player.z];
 for(const [i,role]of ['farmer','rancher','processor','builder'].entries()){g.homestead.place('bed',i%2?6:-6,i<2?-5:5);g.realm.residents.push({id:'npc:'+i,name:role,role});}
 for(const [id,kind,x,z]of [['store','central_warehouse',1012,1000],['well','well',1012,1008],['coop','poultry_coop',1028,1000],['trough','feed_trough',1034,1004],['compost','compost_bin',1018,1006],['stove','clay_stove',1020,1016],['hall','dining_hall',1028,1020]])g.structures.push({id,kind,x,y:0,z});
 g.realm.stock={carrot_seed:4,grass_seed:20,clean_water:20,wood:30,leaf_litter:10,rich_compost:1,berry:20};g.townIndustry.enabled=new Set(['carrot_soup','boiled_egg','compost_from_manure']);
 g.husbandry.ensurePen('coop','poultry_coop',{x:1028,y:0,z:1000});for(let i=0;i<2;i++)g.husbandry.add('animal_pheasant',1,true,'coop');
 assert.match(g.orderVillagePlot(player,world,'carrot_seed'),/Đã đánh dấu/);
 const plotId=g.farm.at(player.x,player.z).id;g.survival.clockRate=100;
 for(let step=0;step<180;step++){g.update(.1,player,world);if(step===99){g=AdventureSession.restore(JSON.stringify(g.snapshot()));g.survival.clockRate=100;}}
 const totals={};for(const day of g.realm.stockLedger.snapshot().days)for(const [id,flow]of Object.entries(day.items)){totals[id]??={received:0,spent:0};totals[id].received+=flow.received;totals[id].spent+=flow.spent;}
 assert.equal(g.survival.day,2);assert.equal(g.dead,false);assert.equal(g.farm.plots.get(plotId).pendingTill,false);assert.equal(g.farm.plots.get(plotId).seed,'carrot_seed');
 for(const id of ['carrot','poultry_egg','manure','rich_compost','carrot_soup','boiled_egg'])assert.ok(totals[id]?.received>0,id+' missing from real receipts: '+JSON.stringify(totals));
 assert.equal(totals.poultry_egg.received,2);assert.equal(totals.manure.received,2);
 assert.ok(totals.grass_seed.spent>0);assert.ok(totals.clean_water.spent>0);assert.ok(totals.wood.spent>0);assert.ok(totals.carrot_seed.spent>0);
 assert.equal(g.realm.meals.lastDay,2);assert.equal(g.realm.meals.fed,g.realm.meals.needed);assert.equal(g.realm.meals.servedInHall,true);assert.equal(g.husbandry.animals.size,2);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.deepEqual(restored.realm.stockLedger.snapshot(),g.realm.stockLedger.snapshot());assert.equal(restored.realm.meals.lastDay,2);
});

test('same-day ranch collection requires a rancher and never repeats within a day',()=>{
 for(const staffed of [false,true]){const g=new AdventureSession(),p={x:1000,y:0,z:1000},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false,spawnAllowed:()=>false};
  g.structures.push({...p,id:'coop',kind:'poultry_coop'},{...p,x:1006,id:'trough',kind:'feed_trough'});g.realm.level=1;g.realm.meals.lastDay=1;g.realm.meals.fed=g.realm.meals.needed=1;
  if(staffed)g.realm.residents.push({id:'rancher',name:'Chăn nuôi',role:'rancher'});
  const pen=g.husbandry.ensurePen('coop','poultry_coop',p);pen.food=6;pen.water=6;for(let i=0;i<2;i++)g.husbandry.add('animal_pheasant',1,true,pen.id);g.survival.elapsed=1000;
  g.update(.01,p,world);assert.equal(g.realm.stock.poultry_egg??0,staffed?2:0);assert.equal(pen.products.poultry_egg??0,staffed?0:2);
  g.update(.01,p,world);assert.equal(g.realm.stock.poultry_egg??0,staffed?2:0);assert.equal(pen.products.poultry_egg??0,staffed?0:2);
 }
});
