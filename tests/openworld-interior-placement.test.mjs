import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const player={x:0,y:0,z:0},target={x:5,y:0,z:0},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
function setup(){const s=new AdventureSession();s.house={x:100,y:0,z:100};s.homestead.enter();s.supplies.wood=40;s.supplies.stone=40;return s;}

test('shared village architecture does not prevent an indoor workbench, with the chosen view saved',()=>{
 const s=setup();assert.equal(s.canBuild(target,player,world,'workbench'),true);
 assert.match(s.build(target,player,world,'workbench',3),/Đã đặt.*trong nhà/);const bench=s.homestead.interior.objects[0];assert.equal(bench.kind,'workbench');assert.equal(bench.rotation,3);assert.equal(s.supplies.wood,34);assert.equal(s.supplies.stone,38);
 const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.homestead.interior.objects[0].rotation,3);assert.equal(copy.homestead.interior.objects[0].id,bench.id);
});

test('bed capacity is checked before both raw materials and packed furniture are spent',()=>{
 for(const packed of [false,true]){const s=setup();s.homestead.place('bed',-5,-3);s.homestead.place('bed',5,-3);if(packed)s.homestead.add(s.supplies,'furn_bed',1);const before=s.activeHomestead.stock(s.supplies);
  assert.equal(s.canBuild(target,player,world,'bed'),false);assert.match(s.build(target,player,world,'bed'),/đủ 2 giường/);assert.deepEqual(s.activeHomestead.stock(s.supplies),before);assert.equal(s.homestead.interior.objects.length,2);
 }
});

test('outdoor-only public and production structures stay blocked inside without consuming their packed items',()=>{
 for(const kind of ['forge','well','windmill','villager_home','poultry_coop']){const s=setup();s.homestead.add(s.supplies,'furn_'+kind,1);const before={stock:s.activeHomestead.stock(s.supplies),home:s.homestead.snapshot(),structures:structuredClone(s.structures)};assert.equal(s.canBuild(target,player,world,kind),false);assert.match(s.build(target,player,world,kind),/ngoài trời/);assert.deepEqual({stock:s.activeHomestead.stock(s.supplies),home:s.homestead.snapshot(),structures:s.structures},before);}
});

test('moving a full-capacity bed remains allowed and legacy furniture gets a valid default orientation',()=>{
 const s=setup(),a=s.homestead.place('bed',-5,-3);s.homestead.place('bed',5,-3);assert.equal(s.homestead.canPlaceKind('bed',-5,2,a.id),true);
 assert.match(s.moveFurniture(a.id,{x:-5,y:0,z:2},player,world),/Đã di chuyển/);assert.equal(a.z,2);const saved=s.snapshot();delete saved.homestead.interior.objects[0].rotation;assert.equal(AdventureSession.restore(JSON.stringify(saved)).homestead.interior.objects[0].rotation,0);
});

test('furniture snaps to whole occupied cells and adjacent chests survive saving with contents',()=>{const s=setup(),h=s.homestead,a=h.place('chest',-5.1,-3.8),b=h.place('chest',-3.1,-3.8);assert.ok(a&&b);assert.equal(a.x,-5);assert.equal(a.z,-3.5);a.storage={berry:7};b.storage={wood:4};assert.equal(h.place('barrel',-5,-3.5),null);const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.homestead.interior.objects.length,2);assert.equal(copy.homestead.interior.objects.find(o=>o.id===a.id).storage.berry,7);assert.equal(copy.homestead.interior.objects.find(o=>o.id===b.id).storage.wood,4);});
test('furniture footprints rotate and never cross the room edge or exit cells',()=>{const s=setup(),h=s.homestead;assert.equal(h.canPlaceKind('bed',7,0),false);assert.equal(h.canPlaceKind('chest',0,5),false);const bench=h.place('workbench',-4.2,-3.2,1);assert.ok(bench);assert.equal(bench.x,-4);assert.equal(bench.z,-3.5);assert.equal(h.canPlaceKind('barrel',-4,-2.5),false);});

test('moving preview is read-only, uses single interior cells, and agrees with the final placement',()=>{
 const s=setup(),chest=s.homestead.place('chest',-5,-3),blocker=s.homestead.place('chest',3,-3);assert.ok(chest&&blocker);chest.storage={berry:7};
 const before=s.homestead.snapshot(),to={x:-2.2,y:20,z:-3.2},preview=s.interiorMovePreview(chest.id,to,player);
 assert.equal(preview.valid,true);assert.deepEqual(preview.point,{x:-2,y:0,z:-3.5});assert.deepEqual(s.homestead.snapshot(),before);assert.deepEqual(to,{x:-2.2,y:20,z:-3.2});
 assert.equal(s.interiorMovePreview(chest.id,{x:blocker.x+.1,y:0,z:blocker.z+.1},player).valid,false);
 assert.equal(s.interiorMovePreview(chest.id,{x:0,y:0,z:5},player).valid,false);
 assert.match(s.moveFurniture(chest.id,{...to},player,world),/Đã di chuyển/);assert.equal(chest.x,preview.point.x);assert.equal(chest.z,preview.point.z);assert.equal(chest.storage.berry,7);
});
