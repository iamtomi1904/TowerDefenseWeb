import test from 'node:test';import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const point={x:51,y:0,z:51};
function farm(){const s=new AdventureSession();s.position=[51,51];const p=s.farm.prepare(51,0,51);p.water=0;s.activeHomestead.add(s.supplies,'clean_water',3);s.activeHomestead.add(s.supplies,'compost',2);s.activeHomestead.add(s.supplies,'garden_soil',2);s.supplies.wood=4;return {s,p};}

test('watering selects only plots on the player level and rejects death before spending',()=>{
 const {s,p}=farm();s.playerY=5;assert.match(s.waterFarm(point),/Đến gần/);assert.equal(p.water,0);assert.equal(s.activeHomestead.stock(s.supplies).clean_water,3);
 s.playerY=0;s.hp=0;assert.doesNotMatch(s.waterFarm(point),/Đã tưới/);assert.equal(s.activeHomestead.stock(s.supplies).clean_water,3);
 s.hp=100;assert.match(s.waterFarm(point),/Đã tưới/);assert.equal(p.water,1);assert.equal(s.activeHomestead.stock(s.supplies).clean_water,2);
});

test('fertilizing, raised beds and delegation cannot target a plot across a cliff',()=>{
 const {s,p}=farm();s.realm.level=1;s.realm.name='Thử';s.house={x:50,y:0,z:50};s.playerY=5;
 const before=s.activeHomestead.stock(s.supplies);assert.doesNotMatch(s.useConsumable('compost'),/Đã bón/);assert.doesNotMatch(s.upgradeFarmPlot(p.id),/Đã nâng/);assert.doesNotMatch(s.assignFarmPlot(p.id,true),/Đã giao/);
 assert.deepEqual(s.activeHomestead.stock(s.supplies),before);assert.equal(p.fertilized,false);assert.equal(p.raised,false);assert.equal(p.owner,'home');
 s.playerY=0;assert.match(s.useConsumable('compost'),/Đã bón/);
});

test('irrigation transfers reject a spoofed elevation and preserve both inventories',()=>{
 const {s}=farm();s.structures.push({id:'canal',kind:'irrigation_canal',...point,storage:{clean_water:2}});s.playerY=5;
 assert.doesNotMatch(s.fillIrrigation('canal',point),/Đã nạp/);assert.doesNotMatch(s.drainIrrigation('canal',point),/Đã rút/);assert.equal(s.structures[0].storage.clean_water,2);assert.equal(s.activeHomestead.stock(s.supplies).clean_water,3);
 s.playerY=0;assert.match(s.fillIrrigation('canal',point),/Đã nạp/);assert.equal(s.structures[0].storage.clean_water,5);
});

test('a trough on another terrace cannot supply the pen',()=>{
 const {s}=farm(),p=s.husbandry.ensurePen('pen','poultry_coop',point);s.husbandry.add('animal_pheasant',1,true,p.id);s.playerY=0;s.structures.push({id:'trough',kind:'feed_trough',...point,y:5});
 assert.match(s.fillPen(p.id),/Xây máng/);assert.equal(p.water,0);assert.equal(s.activeHomestead.stock(s.supplies).clean_water,3);
 s.structures[0].y=0;assert.match(s.fillPen(p.id),/Đã nạp/);assert.ok(p.water>0);
});
