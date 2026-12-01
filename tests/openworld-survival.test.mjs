import test from 'node:test';
import assert from 'node:assert/strict';
import {SurvivalState, GEAR, DAY_SECONDS} from '../src/openworld/survival.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const supplies = () => ({wood: 50, stone: 50, gel: 50, food: 4,branch:50,fiber:50,cord:50,ingot:50,resin_glue:50});
const world = {heightAt: () => 0, blocked: () => false, waterLevel: -1};

test('equipment is an owned instance; unequip, quick slot and breakage change actual stats', () => {
  const s = new SurvivalState();assert.equal(s.attack,4);s.craft('rough_axe',supplies(),true);assert.equal(s.attack,4);assert.equal(s.toolItem.id,"rough_axe");
  s.selected = 5; assert.equal(s.attack, 4); assert.equal(s.weaponVisual, null);
  s.selected = 1; s.equip(s.gear[0].uid); assert.equal(s.attack, 4);
  s.equip(s.gear[0].uid); s.gear[0].durability = 1; s.wearWeapon();
  assert.equal(s.attack, 4); assert.equal(s.weaponVisual, null);
  const m = supplies(); s.repair(m, false); assert.equal(m.wood, 50);
  s.repair(m, true); assert.equal(m.wood, 48); assert.equal(m.stone, 49); assert.equal(s.attack, 4);assert.equal(s.toolItem.id,"rough_axe");
  const before = {...m}; s.repair(m, true); assert.deepEqual(m, before);
});

test('crafting requires the right station/materials, spends once and armor reduces damage', () => {
  const s = new SurvivalState(), m = supplies();
  s.craft('sword', m, false); assert.equal(s.gear.length, 0); assert.equal(m.wood, 50);
  s.craft('sword', m, true); assert.equal(s.attack, 26); assert.equal(m.wood, 47); assert.equal(m.stone, 45);
  const before = {...m}; s.craft('sword', m, true); assert.deepEqual(m, before);
  s.craft('bark_vest', m, true); assert.equal(s.defense, 4); assert.equal(s.receiveDamage(14), 10);
  assert.equal(s.bodyItem.durability, GEAR.bark_vest.durability - 1);
  s.equip(s.body); assert.equal(s.defense, 0);
  assert.equal(s.receiveDamage(14), 14);
});

test('time/weather are frame-rate independent, persistent and do not use offline wall time', () => {
  const a = new SurvivalState(), b = new SurvivalState();
  a.update(DAY_SECONDS, false);
  for (let i = 0; i < DAY_SECONDS * 10; i++) b.update(0.1, false);
  assert.ok(Math.abs(a.hour - b.hour) < 1e-8); assert.equal(a.day, 2); assert.equal(a.weather, b.weather);
  assert.ok(Math.abs(a.weatherRemaining - b.weatherRemaining) < 1e-7);
  const c = SurvivalState.restore(a.snapshot()); assert.deepEqual(c.snapshot(), a.snapshot());
  a.update(400, false); c.update(400, false); assert.deepEqual(c.snapshot(), a.snapshot());
  assert.equal(new SurvivalState().clockText, 'Ngày 1 · 08:00');
});

test('needs drain, water is consumed once, thirst zero is gradual pressure, and stations provide real cooking', () => {
  const s = new SurvivalState();s.flask=true;s.water=3;s.update(100,false);
  assert.ok(s.hunger < 100 && s.thirst < 100); s.drink(); assert.equal(s.water, 2); assert.equal(s.thirst, 100);
  s.drink(); assert.equal(s.water, 2);
  s.thirst = 0; assert.equal(s.update(1, false), 0.4); assert.equal(s.moveFactor, 0.75);
  const g = new AdventureSession(); g.axe = true; g.supplies = supplies();
  g.build({x: 6, y: 0, z: -12}, {x: 6, y: 0, z: -8}, world, 'campfire'); assert.equal(g.structures.length, 1);
  g.cook({x: 30, y: 0, z: 30}); assert.equal(g.supplies.food, 4);
  g.cook({x: 6, y: 0, z: -9}); assert.equal(g.supplies.food, 2); assert.equal(g.homestead.stock(g.supplies).cooked_mushroom, 1);
  g.hp = 50; g.survival.hunger = 20; g.heal({x: 20, y: 0, z: 20}); assert.equal(g.hp, 95); assert.equal(g.survival.hunger, 75);
  g.survival.water = 0; g.refill({x: 30, y: 0, z: 30}); assert.equal(g.survival.water, 0);
  g.refill({x: 2, y: 0, z: 2}); assert.equal(g.survival.water, 0);
});

test('old adventure saves migrate without losing house/materials; v2 keeps needs, gear and clock', () => {
  const g = new AdventureSession(); g.supplies = supplies();g.axe=true; g.house = {x: 9, y: 0, z: -7};
  const legacy = g.snapshot(); legacy.version = 1; delete legacy.survival; delete legacy.structures;
  const upgraded = AdventureSession.restore(JSON.stringify(legacy)); assert.deepEqual(upgraded.house, g.house); assert.deepEqual(upgraded.supplies, g.supplies); assert.equal(upgraded.survival.attack, 4);assert.equal(upgraded.survival.toolItem.id,"good_axe");
  upgraded.survival.update(200, true);
  const restored = AdventureSession.restore(JSON.stringify(upgraded.snapshot())); assert.deepEqual(restored.survival.snapshot(), upgraded.survival.snapshot());
  assert.equal(SurvivalState.restore({version: 1, elapsed: Infinity}).hunger, 100);
});
