import test from 'node:test';import assert from 'node:assert/strict';
import {RoadGrid,civicWardAt,activeWatchtowers} from '../src/openworld/town-infrastructure.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {architectureFor} from '../src/openworld/building-architecture.ts';
import {CATALOG_FURNITURE} from '../src/openworld/catalog-data.ts';
const tower=(id,x=50)=>({id,kind:'watchtower',x,y:0,z:50});
test('watchtower is a buildable painted civic structure and staffing does not duplicate one guard',()=>{assert.equal(architectureFor('watchtower').art,'village_watchtower');assert.ok(CATALOG_FURNITURE.watchtower.cost.plank);assert.equal(activeWatchtowers([tower('b'),tower('a',100)],1).length,1);assert.equal(civicWardAt(50,50,22,[tower('a')],0),false);assert.equal(civicWardAt(70,50,22,[tower('a')],1),true);assert.equal(civicWardAt(75,50,22,[tower('a')],1),false);assert.equal(civicWardAt(50,50,12,[tower('a')],1),false);});
test('lamps protect at night without a guard, not outside their radius',()=>{const lamp={id:'lamp',kind:'lamp_post',x:50,y:0,z:50};assert.equal(civicWardAt(60,50,23,[lamp],0),true);assert.equal(civicWardAt(63,50,23,[lamp],0),false);});
test('roads have spatial height checks and exactly 20 percent bonus; indoor and caves exclude it',()=>{const s=new AdventureSession(),p={x:50,y:0,z:50};s.structures.push({...p,id:'road',kind:'stone_path'});assert.equal(s.roadMoveFactor(p),1.2);assert.equal(s.roadMoveFactor({...p,y:1}),1);assert.equal(s.roadMoveFactor({...p,x:52}),1);s.communityRoads.add([{x:70,y:2,z:70}]);assert.equal(s.roadMoveFactor({x:70,y:2,z:70}),1.2);s.communityRoads.clear();assert.equal(s.roadMoveFactor({x:70,y:2,z:70}),1);s.house={x:0,y:0,z:0};s.homestead.enter();assert.equal(s.roadMoveFactor(p),1);});
test('spatial road cells cover joints but not nearby grass or a different terrace',()=>{const roads=new RoadGrid();roads.add([{x:1,y:0,z:1},{x:2,y:0,z:1}]);assert.equal(roads.contains({x:1.5,y:0,z:1}),true);assert.equal(roads.contains({x:1.5,y:1,z:1}),false);assert.equal(roads.contains({x:1.5,y:0,z:2}),false);});

test('night guards strike real nearby slimes with cooldown, obstruction and height checks',()=>{
 const s=new AdventureSession(),p={x:1000,y:0,z:1000},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};s.survival.elapsed=700;s.realm.residents.push({id:'guard',name:'Canh',role:'guard'});
 const a={id:'slime:30:30',x:1002,y:0,z:1000,homeX:1002,homeZ:1000,hp:16,maxHp:16,state:'roam',timer:0,flash:0,aimX:0,aimZ:0};s.creatures.set(a.id,a);
 assert.equal(s.guardDefend('guard',p,{...world,blocked:()=>true}),false);a.y=4;assert.equal(s.guardDefend('guard',p,world),false);a.y=0;
 assert.equal(s.guardDefend('guard',p,world),true);assert.equal(a.hp,8);assert.equal(s.guardDefend('guard',p,world),false);
 s.survival.elapsed+=1.3;assert.equal(s.guardDefend('guard',p,world),true);assert.equal(a.hp,0);assert.ok(s.killed.has(a.id));assert.equal(s.slimeRespawns.get(a.id),s.survival.day+3);
});
test('guards repel wild predators at night but never strike livestock, harmless fauna or during daytime',()=>{
 const s=new AdventureSession(),p={x:1000,y:0,z:1000},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};s.realm.residents.push({id:'guard',name:'Canh',role:'guard'},{id:'farmer',name:'Nông',role:'farmer'});
 const a={id:'animal:30:30',species:'animal_fox',x:1002,y:0,z:1000,homeX:1002,homeZ:1000,hp:40,state:'rest',timer:0,phase:0,face:1};s.wildlife.animals.set(a.id,a);
 assert.equal(s.guardDefend('guard',p,world),false);s.survival.elapsed=700;assert.equal(s.guardDefend('farmer',p,world),false);
 a.species='animal_deer';assert.equal(s.guardDefend('guard',p,world),false);a.species='animal_fox';assert.equal(s.guardDefend('guard',p,world),true);assert.equal(a.hp,32);assert.equal(a.state,'flee');
});
