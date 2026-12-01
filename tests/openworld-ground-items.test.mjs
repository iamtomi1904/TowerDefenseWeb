import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {GroundItems} from '../src/openworld/ground-items.ts';
const point={x:10,y:0,z:10};

test('a tree takes five barehand hits and drops logs instead of crediting inventory',()=>{
  const game=new AdventureSession();
  for(let i=0;i<4;i++){assert.equal(game.harvestHit('tree-test','pine_tree',point).completed,false);assert.equal(game.loot.items.length,0);}
  assert.equal(game.harvestHit('tree-test','pine_tree',point).completed,true);
  assert.equal(game.supplies.wood,0);assert.equal(game.loot.items.length,1);assert.equal(game.loot.items[0].resource,'wood');assert.equal(game.loot.items[0].amount,3);
  game.pickup({x:100,y:0,z:100});assert.equal(game.supplies.wood,0);
  const id=game.loot.items[0].id;game.pickup(point,id);assert.equal(game.supplies.wood,3);assert.equal(game.loot.items.length,0);
  game.pickup(point,id);assert.equal(game.supplies.wood,3);
});
test('tools reduce tree hits; every impact consumes durability; a broken tool gives no bonus',()=>{
  const g=new AdventureSession();g.survival.craft('wood_axe',{wood:0,stone:0,gel:0,food:0,branch:3,fiber:2},true);
  const axe=g.survival.weaponItem;assert.ok(axe);
  assert.equal(g.harvestHit('a','pine_tree',point).completed,false);assert.equal(g.harvestHit('a','pine_tree',point).completed,false);assert.equal(g.harvestHit('a','pine_tree',point).completed,true);
  assert.equal(axe.durability,37);axe.durability=0;
  for(let i=0;i<4;i++)assert.equal(g.harvestHit('b','pine_tree',point).completed,false);
  assert.equal(g.harvestHit('b','pine_tree',point).completed,true);
});
test('discarding materials preserves counts, pickup is spatial and interior loot stays separate',()=>{
  const g=new AdventureSession();g.supplies.wood=10;
  g.discard('wood',4,point);assert.equal(g.supplies.wood,6);assert.equal(g.loot.items[0].amount,4);
  g.discard('wood',99,point);g.discard('wood',-1,point);g.discard('wood',NaN,point);assert.equal(g.supplies.wood,6);assert.equal(g.loot.items.length,1);
  g.house={...point};g.homestead.enter();g.pickup(point);assert.equal(g.supplies.wood,6);
  g.discard('wood',2,point);assert.equal(g.loot.items[1].space,'home');g.pickup(point);assert.equal(g.supplies.wood,6);
  g.homestead.leave();g.pickup(point);assert.equal(g.supplies.wood,10);
});
test('discarded gear keeps its exact identity and durability, cannot stay equipped or be duplicated',()=>{
  const g=new AdventureSession();g.survival.craft('wood_axe',{wood:0,stone:0,gel:0,food:0,branch:3,fiber:2},true);
  const original={...g.survival.weaponItem};original.durability=17;g.survival.gear[0].durability=17;
  g.discard('gear:'+original.uid,1,point);assert.equal(g.survival.weaponItem,null);assert.equal(g.survival.gear.length,0);assert.deepEqual(g.loot.items[0].gear,original);
  const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.deepEqual(restored.loot.items[0].gear,original);
  restored.pickup(point);assert.deepEqual(restored.survival.gear,[original]);assert.equal(restored.loot.items.length,0);
});
test('ground items and partial resource damage survive reload; invalid drops are rejected',()=>{
  const g=new AdventureSession();g.harvestHit('partial','pine_tree',point);g.reward('boulder',point);
  const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.resourceDamage.get('partial'),1);assert.deepEqual(copy.loot.snapshot(),g.loot.snapshot());
  copy.reward('mushroom',point);assert.notEqual(copy.loot.items[0].id,copy.loot.items[1].id);
  const loot=new GroundItems();const valid=g.loot.items[0];loot.restore([valid,valid,{...valid,id:'loot-2',amount:-1},{...valid,id:'loot-3',x:Infinity},{...valid,id:'loot-4',resource:'unknown'}],[]);assert.equal(loot.items.length,1);
});
test('prototype water flasks are removed during migration and cannot be made from wood',()=>{
  const g=new AdventureSession();g.supplies.wood=20;g.homestead.extra.cord=5;g.survival.flask=true;g.survival.water=3;g.quickbar[0]='water';
  const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(restored.survival.flask,false);assert.equal(restored.survival.water,0);assert.equal(restored.quickbar[0],null);
  assert.match(restored.craftFlask(point),/thủy tinh/);assert.equal(restored.supplies.wood,20);assert.equal(restored.homestead.extra.cord,5);
});

test('without a bottle drinking requires a nearby water source and consumes no imaginary flask',()=>{
  const g=new AdventureSession();g.survival.thirst=40;const dry={heightAt:()=>0,blocked:()=>false,waterLevel:-1};
  g.drinkFromSource({x:0,y:0,z:0},dry);assert.equal(g.survival.thirst,40);
  const bank={...dry,heightAt:x=>x>1?-1:0,waterLevel:-0.8};
  g.drinkFromSource({x:0,y:0,z:0},bank);assert.equal(g.survival.thirst,65);assert.equal(g.hp,98);assert.equal(g.survival.flask,false);assert.equal(g.survival.water,0);
});

test('an axe cannot substitute for a mining pick, and flowers drop fiber rather than logs',()=>{
  const g=new AdventureSession();g.survival.craft('wood_axe',{wood:0,stone:0,gel:0,food:0,branch:3,fiber:2},true);
  for(let i=0;i<4;i++)assert.equal(g.harvestHit('rock-test','boulder',point).completed,false);
  assert.equal(g.harvestHit('rock-test','boulder',point).completed,true);
  g.reward('flower_patch',point);assert.equal(g.loot.items.at(-1).resource,'fiber');
});
