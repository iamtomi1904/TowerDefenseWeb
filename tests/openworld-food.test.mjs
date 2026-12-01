import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {PROCESSING} from '../src/openworld/homestead.ts';
import {FOODS} from '../src/openworld/food.ts';
const p={x:10,y:0,z:10};
test('wild fruit restores hunger and stamina once, never health or phantom stock',()=>{
  const g=new AdventureSession();g.hp=20;g.survival.hunger=50;g.survival.stamina=40;
  g.homestead.add(g.supplies,'berry',1);g.eat('berry');assert.equal(g.survival.hunger,62);assert.equal(g.survival.stamina,50);assert.equal(g.hp,20);
  g.eat('berry');assert.equal(g.survival.hunger,62);
  g.homestead.add(g.supplies,'wild_apple',1);g.eat('wild_apple');assert.equal(g.survival.hunger,80);assert.equal(g.survival.stamina,65);
});
test('full applicable stats do not consume food; cooking ingredients and materials are not edible',()=>{
  const g=new AdventureSession();g.hp=10;g.homestead.add(g.supplies,'berry',1);g.eat('berry');assert.equal(g.homestead.stock(g.supplies).berry,1);
  g.survival.hunger=50;g.supplies.food=2;
  for(const id of ['food','oyster','chestnut','rosehip','glow_cap','wood']){g.eat(id);assert.equal(g.survival.hunger,50);assert.equal(g.hp,10);}
  assert.equal(g.supplies.food,2);g.hp=0;g.eat('berry');assert.equal(g.homestead.stock(g.supplies).berry,1);
});
test('campfire cooking consumes two raw mushrooms and produces one real stack; healing consumes that item',()=>{
  const g=new AdventureSession();g.supplies.food=4;
  g.cook(p);assert.equal(g.supplies.food,4);
  g.structures.push({id:'fire',kind:'campfire',...p});g.cook(p);assert.equal(g.supplies.food,2);assert.equal(g.homestead.stock(g.supplies).cooked_mushroom,1);assert.equal(g.survival.cooked,0);
  g.hp=40;g.survival.hunger=20;g.survival.stamina=40;g.heal(p,false);assert.equal(g.hp,85);assert.equal(g.survival.hunger,75);assert.equal(g.survival.stamina,70);assert.equal(g.homestead.stock(g.supplies).cooked_mushroom,0);
});
test('old cooked counters migrate exactly once; new food stacks survive quickbar, discard, pickup and save',()=>{
  const original=new AdventureSession().snapshot();original.survival.cooked=3;
  const g=AdventureSession.restore(JSON.stringify(original));assert.equal(g.survival.cooked,0);assert.equal(g.homestead.stock(g.supplies).cooked_mushroom,3);
  g.quickbar[2]='cooked_mushroom';g.discard('cooked_mushroom',1,p);assert.equal(g.homestead.stock(g.supplies).cooked_mushroom,2);g.pickup(p);assert.equal(g.homestead.stock(g.supplies).cooked_mushroom,3);
  const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.homestead.stock(copy.supplies).cooked_mushroom,3);assert.equal(copy.quickbar[2],'cooked_mushroom');
});
test('playable food classifications and mushroom recipe agree with authored encyclopedia',async()=>{
  const {entries}=JSON.parse(await readFile('public/forest-catalog.json','utf8'));
  for(const id of ['berry','wild_apple'])assert.equal(entries.find(e=>e.id===id).group,'Ăn được');
  for(const id of Object.keys(FOODS))assert.ok(entries.find(e=>e.id===id)?.image);
  const e=entries.find(e=>e.id==='cooked_mushroom');assert.deepEqual(PROCESSING.cooked_mushroom.cost,e.recipe.cost);assert.equal(PROCESSING.cooked_mushroom.station,e.recipe.station);
});
