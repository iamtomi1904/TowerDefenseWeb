import test from 'node:test';
import assert from 'node:assert/strict';
import {HomesteadState} from '../src/openworld/homestead.ts';
const base=()=>({wood:1000,stone:1000,gel:0,food:0});
const home=()=>{const h=new HomesteadState();h.extra={fiber:100,cord:100,plank:100,clay:100,ingot:100,charcoal:100};return h;};
test('processing and blueprints require a real station; failures spend nothing',()=>{
 const h=home(),b=base(),before=structuredClone(h.snapshot());
 h.process('cord',b,new Set(['campfire']));assert.deepEqual(h.snapshot(),before);
 h.makeBlueprint('hut',b,new Set());assert.equal(h.blueprints.size,0);assert.deepEqual(h.snapshot(),before);
 h.makeBlueprint('hut',b,new Set(['workbench']));assert.ok(h.blueprints.has('hut'));
 const paid=h.snapshot();h.makeBlueprint('hut',b,new Set(['workbench']));assert.deepEqual(h.snapshot(),paid);
});
test('all house upgrades need the next learned blueprint and preserve furniture identities',()=>{
 const h=home(),b=base();h.makeBlueprint('hut',b,new Set(['workbench']));
 const chest=h.place('chest',4,0);assert.ok(chest);const oldId=chest.id;
 h.upgrade(b);assert.equal(h.tier,1);
 h.makeBlueprint('cabin',b,new Set(['workbench']));h.upgrade(b);assert.equal(h.tier,2);assert.equal(h.layout.width,26);
 h.makeBlueprint('stone_house',b,new Set(['forge']));h.upgrade(b);assert.equal(h.tier,3);assert.equal(h.layout.width,34);
 assert.equal(h.interior.objects[0].id,oldId);assert.deepEqual([chest.x,chest.z],[4,0]);
 const restored=HomesteadState.restore(h.snapshot(),true);assert.deepEqual(restored.interior,h.interior);assert.equal(restored.tier,3);
});
test('room placements retain an entrance lane and reject overlap and out of bounds',()=>{
 const h=home();assert.equal(h.place('bed',0,5),null);assert.equal(h.place('bed',99,0),null);
 assert.ok(h.place('bed',-4,0));assert.equal(h.place('chest',-3,0),null);assert.ok(h.place('chest',4,0));
 const a=h.interior.objects.map(x=>x.id);assert.equal(new Set(a).size,2);
});
test('chest transfer survives reload without duplication and snapshots do not alias storage',()=>{
 const h=home(),b=base();const initial=h.stock(b),chest=h.place('chest',4,0);h.transferChest(chest.id,b,true);assert.equal(b.wood,0);
 const snapshot=h.snapshot();snapshot.interior.objects[0].storage.wood=123;assert.equal(chest.storage.wood,initial.wood);
 const restored=HomesteadState.restore(h.snapshot(),true);restored.transferChest(chest.id,b,false);assert.deepEqual(restored.stock(b),initial);
 restored.transferChest(chest.id,b,false);assert.deepEqual(restored.stock(b),initial);
});
test('legacy houses retain their starter blueprint, invalid IDs and duplicate furniture are rejected',()=>{
 const h=home();h.place('chest',4,0);const save=h.snapshot();save.blueprints=[];save.interior.objects.push({...save.interior.objects[0]},{...save.interior.objects[0],id:'other:object:1',x:-4});
 const restored=HomesteadState.restore(save,true);assert.ok(restored.blueprints.has('hut'));assert.equal(restored.interior.objects.length,1);
});
