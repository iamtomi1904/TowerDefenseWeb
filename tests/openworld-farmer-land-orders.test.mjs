import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const point={x:21,y:0,z:1},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
function setup(){const g=new AdventureSession();g.position=[21,1];g.house={x:0,y:0,z:0};g.realm.level=1;g.realm.name='Làng';g.realm.residents.push({id:'farmer',name:'Nông',role:'farmer'});g.structures.push({id:'store',kind:'central_warehouse',x:11,y:0,z:1});g.realm.stock={wheat_seed:1,compost:1,clean_water:2};return g;}

test('land orders become tilled, fertilized, seeded and watered plots before producing a real harvest',()=>{
 const g=setup();assert.match(g.orderVillagePlot(point,world,'wheat_seed'),/Đã đánh dấu/);const p=g.farm.at(21,1);assert.equal(p.pendingTill,true);assert.equal(p.seed,null);assert.equal(g.realm.stock.wheat_seed,1);
 assert.equal(g.farm.plant(p,'wheat_seed',()=>true),false);
 g.realm.farmWork(1,8,g.farm,42);assert.equal(p.pendingTill,false);assert.equal(p.seed,null);
 g.realm.farmWork(1,9,g.farm,42);assert.equal(p.fertilizer,'normal');assert.equal(g.realm.stock.compost,0);
 g.realm.farmWork(1,10,g.farm,42);assert.equal(p.seed,'wheat_seed');assert.equal(g.realm.stock.wheat_seed,0);
 g.realm.farmWork(1,11,g.farm,42);assert.equal(p.water,1);assert.equal(g.realm.stock.clean_water,1);assert.equal(g.realm.stock.wheat_grain??0,0);
 g.farm.update(2400,true,()=>({temperature:.6,moisture:.6}));g.realm.farmWork(1,12,g.farm,42);assert.ok(g.realm.stock.wheat_grain>=2);assert.equal(p.growth,0);
});

test('orders survive reload, remain blocked when the real terrain becomes occupied, and can be cancelled without losing seeds',()=>{
 let g=setup();g.orderVillagePlot(point,world,'wheat_seed');g=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(g.farm.at(21,1).pendingTill,true);
 g.update(.01,point,{...world,blocked:(x,z)=>Math.abs(x-21)<2&&Math.abs(z-1)<2});assert.equal(g.farm.at(21,1).pendingTill,true);assert.equal(g.realm.stock.wheat_seed,1);
 assert.match(g.assignFarmPlot(g.farm.at(21,1).id,false),/Đã hủy/);assert.equal(g.farm.at(21,1),undefined);assert.equal(g.realm.stock.wheat_seed,1);
});

test('planning rejects water, unsuitable soil, occupied building footprints and remote stock areas before reserving land',()=>{
 for(const variant of [{...world,waterLevel:1},{...world,habitatAt:()=>({soil:'sand'})},{...world,blocked:()=>true}]){const g=setup();assert.doesNotMatch(g.orderVillagePlot(point,variant,'wheat_seed'),/Đã đánh dấu/);assert.equal(g.farm.plots.size,0);}
 const g=setup();g.structures.push({id:'market',kind:'village_market',x:34,y:0,z:1});assert.match(g.orderVillagePlot(point,world,'wheat_seed'),/chiếm chỗ/);assert.equal(g.farm.plots.size,0);
 const remote=setup();remote.structures[0].x=-100;assert.match(remote.orderVillagePlot(point,world,'wheat_seed'),/kho trung tâm/);assert.equal(remote.farm.plots.size,0);
});

test('farmers with no real plots cannot generate the old daily food or berries',()=>{
 const g=setup();g.realm.stock.food=10;g.realm.advanceDay(2,false,()=>{},0);
 assert.equal(g.realm.stock.food,9);assert.equal(g.realm.stock.berry??0,0);assert.equal(g.realm.stock.wheat_grain??0,0);
});

test('an obstructed land order cannot starve harvest, watering or another workable order',()=>{const g=setup();g.orderVillagePlot(point,world,'wheat_seed');const blocked=g.farm.at(21,1),ripe=g.farm.prepare(25,0,1);ripe.owner='village';ripe.villageId='player-village';g.farm.plant(ripe,'wheat_seed',()=>true);ripe.growth=1;const canTill=p=>p.id!==blocked.id;g.realm.farmWork(1,8,g.farm,42,1,'player-village',canTill);assert.ok(g.realm.stock.wheat_grain>=2);assert.equal(blocked.pendingTill,true);ripe.water=.1;g.realm.farmWork(1,9,g.farm,42,1,'player-village',canTill);assert.equal(ripe.water,1);assert.equal(blocked.pendingTill,true);const free=g.farm.prepare(29,0,1);free.owner='village';free.villageId='player-village';free.pendingTill=true;free.preferredSeed='wheat_seed';g.realm.farmWork(1,10,g.farm,42,1,'player-village',canTill);assert.equal(free.pendingTill,false);assert.equal(blocked.pendingTill,true);});

test('highland lake beds cannot be marked as dry farmland or used as building foundations',()=>{const g=setup(),lake={...world,heightAt:()=>12,waterLevelAt:()=>13},p={x:21,y:12,z:1};g.structures[0].y=12;assert.match(g.orderVillagePlot(p,lake,'wheat_seed'),/khô ráo/);assert.equal(g.farm.plots.size,0);assert.equal(g.canBuild(p,{x:16,y:12,z:1},lake,'workbench'),false);});
