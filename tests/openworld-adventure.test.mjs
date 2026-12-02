import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession, ADVENTURE_SAVE_KEY} from '../src/openworld/adventure-session.ts';
import {WORLD_SAVE_KEY} from '../src/openworld/world-save.ts';

const world = {heightAt: () => 0, blocked: () => false, waterLevel: -1};
const point = (x, z, y = 0) => ({x, y, z});
function act(game, target) {
  const player = point(target.x - 2.5, target.z);
  assert.ok(game.beginAction(target, player));
  for (let i = 0; i < 4; i++) game.update(0.1, player, world);
  return game.drainEvents();
}

test('single-player progression uses drops, stations and a learned blueprint; save preserves a finished house', () => {
  const game=new AdventureSession();game.initialize(world);
  for(const node of game.nodes.filter(n=>n.kind!=='iron_ore'&&Math.hypot(n.x,n.z)<25)){let result;for(let i=0;i<5&&!result?.completed;i++)result=game.harvestHit(node.id,node.kind,node);assert.equal(result.completed,true);node.removed=true;}
  assert.deepEqual(game.supplies,{wood:0,stone:0,gel:0,food:0});
  for(const item of [...game.loot.items])game.pickup(item,item.id);
  assert.deepEqual(game.supplies,{wood:18,stone:19,gel:0,food:4});
  game.build(point(6,-10),point(6,-6),world,'workbench');assert.equal(game.structures.length,1);
  const bench0=new Set(['workbench']);for(let i=0;i<2;i++)game.homestead.process('cord',game.supplies,bench0);
  game.craftGear('stone_pick',point(6,-7));assert.ok(game.survival.weaponItem?.id==='stone_pick');
  const ore={id:'test-ore-outside-camp',kind:'iron_ore',x:160,y:0,z:20,removed:false};for(let i=0;i<2;i++){const result=game.harvestHit(ore.id,ore.kind,ore);ore.removed=result.completed;}assert.equal(ore.removed,true);for(const item of [...game.loot.items])game.pickup(item,item.id);
  game.build(point(9,-3),point(9,1),world,'campfire');assert.equal(game.structures.length,2);
  for(let i=0;i<5;i++){game.reward('pine_tree',point(20,20));game.reward('fiber_patch',point(20,20));}
  for(const item of [...game.loot.items])game.pickup(item,item.id);
  game.craftGear('wood_axe',point(6,-7));assert.equal(game.axe,true);
  const wood=game.supplies.wood;game.craftGear('wood_axe',point(6,-7));assert.equal(game.supplies.wood,wood);
  const bench=new Set(['workbench']),fire=new Set(['campfire']);
  game.homestead.process('plank',game.supplies,bench);game.homestead.process('charcoal',game.supplies,fire);
  for(let i=0;i<3;i++)game.homestead.process('cord',game.supplies,bench);
  game.homestead.makeBlueprint('hut',game.supplies,bench);assert.ok(game.homestead.blueprints.has('hut'));
  const built=game.build(point(6,3),point(6,7),world);assert.ok(game.house,built);
  const before={...game.supplies};game.build(point(6,3),point(6,7),world);assert.deepEqual(game.supplies,before);
  const victims=[];
  for(let encounter=0;encounter<3;encounter++){
    // Streaming may unload a distant earlier candidate while another fight is in progress.
    const mob=[...game.creatures.values()].filter(m=>m.hp>0).sort((a,b)=>Math.hypot(a.x-game.position[0],a.z-game.position[1])-Math.hypot(b.x-game.position[0],b.z-game.position[1]))[0];assert.ok(mob);victims.push(mob);
    for(let n=0;n<12&&mob.hp>0;n++)act(game,mob);assert.equal(mob.hp,0);const item=game.loot.items.find(x=>x.resource==='gel'&&Math.hypot(x.x-mob.x,x.z-mob.z)<2);assert.ok(item);game.pickup(item,item.id);
  }
  assert.equal(game.kills,3);assert.equal(game.supplies.gel,3);
  game.removed.add('pine_tree:4:8');
  const restored=AdventureSession.restore(JSON.stringify(game.snapshot()));restored.initialize(world);
  assert.deepEqual(restored.supplies,game.supplies);assert.deepEqual(restored.house,game.house);assert.equal(restored.kills,3);
  assert.equal(restored.nodes.filter(n=>n.removed).length,20);assert.ok(restored.removed.has('pine_tree:4:8'));
  for(const mob of victims)assert.equal(restored.creatures.has(mob.id),false);
  assert.equal(restored.beginAction(restored.nodes[0],point(-8,4)),null);assert.notEqual(ADVENTURE_SAVE_KEY,WORLD_SAVE_KEY);
});

test('resources and enemies reject wrong elevation, out-of-range and repeated swings; moving away cancels impact', () => {
  const game = new AdventureSession(); game.initialize(world); const node = game.nodes[0];
  assert.equal(game.beginAction(node, point(node.x + 4, node.z)), null);
  assert.equal(game.beginAction(node, point(node.x + 2, node.z, 2)), null);
  assert.ok(game.beginAction(node, point(node.x + 2, node.z)));
  assert.equal(game.beginAction(node, point(node.x + 2, node.z)), null);
  for (let i = 0; i < 4; i++) game.update(0.1, point(0, 0), world);
  assert.equal(node.removed, false); assert.equal(game.supplies.wood, 0);
  for(let i=0;i<5;i++)act(game,node);assert.equal(game.supplies.wood,0);assert.equal(game.loot.items.length,1);game.pickup(node);assert.equal(game.supplies.wood,3);
  game.update(0.1, point(0, 0), world); assert.equal(game.supplies.wood, 3);
});

test('building spends nothing for water, occupied, sloped or distant ground', () => {
  for (const terrain of [
    {...world, waterLevel: 1}, {...world, blocked: () => true},
    {...world, heightAt: x => x > 7 ? 1 : 0}
  ]) {
    const game = new AdventureSession(); game.axe = true; game.homestead.blueprints.add('hut');game.homestead.extra={fiber:20,cord:10}; game.supplies.wood = 20; game.supplies.stone = 20;
    game.build(point(6, -10), point(6, -6), terrain);
    assert.equal(game.house, null); assert.deepEqual([game.supplies.wood, game.supplies.stone], [20, 20]);
  }
  const game = new AdventureSession(); game.axe = true; game.supplies.wood = game.supplies.stone = 20;
  game.build(point(40, 40), point(6, -6), world); assert.equal(game.house, null);
});

test('slime telegraphs can be dodged, safe camp takes no damage, death and recovery keep inventory', () => {
  const game = new AdventureSession(); game.initialize(world);
  const mob = [...game.creatures.values()][0];
  const player = point(mob.x + 1, mob.z);
  game.update(0.01, player, world); assert.equal(mob.state, 'windup'); assert.equal(game.hp, 100);
  for (let i = 0; i < 7; i++) game.update(0.1, point(player.x + 5, player.z), world);
  assert.equal(game.hp, 100);
  mob.state = 'windup'; mob.timer = 0.01; mob.aimX = player.x; mob.aimZ = player.z;
  game.update(0.02, player, world); assert.equal(game.hp, 92);
  const other = [...game.creatures.values()].find(other=>other.id!==mob.id); other.x = player.x; other.z = player.z;
  other.state = 'windup'; other.timer = 0.01; other.aimX = player.x; other.aimZ = player.z;
  game.update(0.02, player, world); assert.equal(game.hp, 92, 'invulnerability prevents piled-up damage');
  for (let i = 0; i < 20; i++) game.update(0.1, point(2.4, 2.4), world);
  assert.equal(game.hp, 92);
  game.supplies.wood = 9; game.hp = 0; assert.equal(game.dead, true);
  assert.equal(game.beginAction(game.nodes[0], game.nodes[0]), null);
  assert.deepEqual(game.respawn(), [2.4, 2.4]); assert.equal(game.hp, 100); assert.equal(game.supplies.wood, 9);
  game.supplies.food=3;game.hp = 30; game.heal(point(10, 10)); assert.equal(game.hp, 30); assert.equal(game.supplies.food, 3);
  game.house = point(8, -10); game.heal(point(8, -6)); assert.equal(game.hp, 100); assert.equal(game.supplies.food, 3);
});

test('malformed saves start clean; dead saves restore honestly; exploration streams creatures without resurrecting kills', () => {
  for (const raw of ['{', '{}', JSON.stringify({version: 1, hp: -10})]) assert.equal(AdventureSession.restore(raw).hp, 100);
  const game = new AdventureSession(); game.initialize(world); game.hp = 0;
  assert.equal(AdventureSession.restore(JSON.stringify(game.snapshot())).hp, 0);
  game.respawn(); game.killed.add('slime:camp:0'); game.creatures.delete('slime:camp:0');
  for (let x = 0; x < 1000; x += 36) game.update(0.05, point(x, 0), world);
  assert.ok(game.creatures.size < 40);
  game.update(0.05, point(2.4, 2.4), world);
  assert.equal(game.creatures.has('slime:camp:0'), false);
});
