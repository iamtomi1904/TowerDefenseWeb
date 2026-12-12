import test from 'node:test';import assert from 'node:assert/strict';
import {caveSeed,generateCave} from '../src/openworld/cave-layout.ts';
import {CaveWorld} from '../src/openworld/cave.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {InteriorWorld} from '../src/openworld/interior.ts';
import {HomesteadState} from '../src/openworld/homestead.ts';
import * as THREE from 'three';
test('cave seeds depend on world and door; layouts reproduce with one reachable exit',()=>{
 assert.notEqual(caveSeed(1,16,-8),caveSeed(2,16,-8));assert.notEqual(caveSeed(1,16,-8),caveSeed(1,17,-8));
 for(let seed=1;seed<=50;seed++){
  const a=generateCave(seed),b=generateCave(seed);assert.deepEqual(a,b);assert.ok(a.cells.size>30&&a.cells.size<a.size*a.size);
  const start=(Math.floor(a.entry.z/2)+a.size/2)*a.size+Math.floor(a.entry.x/2)+a.size/2,seen=new Set([start]),queue=[start];
  for(let i=0;i<queue.length;i++)for(const d of [-1,1,-a.size,a.size]){const n=queue[i]+d;if(a.cells.has(n)&&!seen.has(n)){seen.add(n);queue.push(n);}}
  assert.equal(seen.size,a.cells.size);for(const k of a.cells){assert.ok(k%a.size>0&&k%a.size<a.size-1&&Math.floor(k/a.size)>0&&Math.floor(k/a.size)<a.size-1);}
 }
});
test('cave entry, local movement bounds, reload and exit preserve the return point',t=>{
 const load=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=()=>new THREE.Texture();t.after(()=>{THREE.TextureLoader.prototype.load=load;});
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),memory=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}});
 const field=new TerrainField({forestLandscape:true,tileSize:2,stepHeight:.85,waterLevel:-.25,spawnHeight:0,spawnFlatRadius:14},20261125);
 const player={root:{position:new THREE.Vector3(16,0,-5)},placeAt(x,z,t){this.root.position.set(x,t.heightAt(x,z),z);}};
 const a=new CaveWorld(field);assert.equal(a.root.children.length,0);assert.equal(a.toggle(player,field),true);assert.ok(a.root.children.some(child=>child.isInstancedMesh));assert.equal(a.active,true);assert.equal(a.terrain.heightAt(player.root.position.x,player.root.position.z),0);assert.equal(a.terrain.heightAt(10000,0),20);
 a.save(player);const b=new CaveWorld(field);b.restore(player);assert.equal(b.active,true);assert.equal(b.toggle(player,field),true);assert.equal(player.root.position.x,16);assert.equal(player.root.position.z,-5);
 const c=new CaveWorld(field);c.restore(player);assert.equal(c.active,false);a.dispose();b.dispose();c.dispose();
 if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage;
});

test('interiors allocate their shell on entry and retain it when furniture moves',()=>{
 const home=new HomesteadState(),room=new InteriorWorld({},home);
 const table=home.place('workbench',2,-3);
 room.sync();assert.equal(room.root.children[0].children.length,0);
 home.enter();room.sync();
 const [shell,model]=room.root.children;
 const floor=shell.children.find(child=>child.isInstancedMesh);
 assert.ok(floor);
 table.x=4;room.sync();
 assert.equal(room.root.children[1],model);
 assert.equal(model.position.x,4);
 assert.ok(shell.children.includes(floor));
 assert.ok(room.colliders.some(c=>c.x===4&&c.z===-3));
 home.interior.objects=[];room.sync();
 assert.equal(room.root.children.length,1);
 assert.ok(shell.children.includes(floor));
 room.dispose();
});
test('cave simulation never records local coordinates as exterior or advances exterior creatures',()=>{
 const game=new AdventureSession();game.position=[16,-5];game.caveActive=true;game.update(.1,{x:-25,y:0,z:30},{heightAt:()=>0,waterLevel:-100,blocked:()=>false});
 assert.deepEqual(game.position,[16,-5]);assert.equal(game.creatures.size,0);assert.ok(game.survival.elapsed>0);
});
