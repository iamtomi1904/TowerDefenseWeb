import test from 'node:test';
import assert from 'node:assert/strict';
import {CombatChain,pushCreature} from '../src/openworld/combat.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const world={heightAt:()=>0,blocked:()=>false,waterLevel:-1};
const point={x:20,y:0,z:20};
function setup(){const g=new AdventureSession();g.initialize(world);g.creatures.clear();g.creatures.set('test',{id:'test',x:22,y:0,z:20,homeX:22,homeZ:20,hp:30,state:'recover',timer:100,flash:0,aimX:0,aimZ:0});return g;}
function strike(g,player=point){const m=g.creatures.get('test');m.state='recover';m.timer=100;assert.ok(g.beginAction(m,player));for(let i=0;i<4;i++)g.update(.09,player,world);return g.drainEvents().filter(e=>e.type==='hit'||e.type==='kill');}

test('combo requires timely contacts on same target and weapon, resets after finisher',()=>{
 const c=new CombatChain();assert.equal(c.hit('a','x').step,1);c.update(.4);assert.equal(c.hit('a','x').step,2);assert.deepEqual(c.hit('a','x'),{step:3,multiplier:1.5,finisher:true});assert.equal(c.hit('a','x').step,1);
 assert.equal(c.hit('b','x').step,1);assert.equal(c.hit('b','y').step,1);c.update(1.11);assert.equal(c.hit('b','y').step,1);
});
test('third actual hit boosts damage and pushes only once; save does not retain combo',()=>{
 const g=setup(),m=g.creatures.get('test');assert.equal(strike(g)[0].combo,1);assert.equal(m.x,22);assert.equal(m.hp,26);
 assert.equal(strike(g)[0].combo,2);assert.equal(m.x,22);assert.equal(m.hp,22);
 const events=strike(g);assert.equal(events.length,1);assert.equal(events[0].combo,3);assert.equal(events[0].x,22);assert.equal(m.hp,16);assert.ok(Math.abs(m.x-23.4)<1e-8);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(strike(restored)[0].combo,1);
});
test('missed swing and harvesting reset combat; kill drops exactly one item',()=>{
 const g=setup(),m=g.creatures.get('test');strike(g);assert.ok(g.beginAction(m,point));for(let i=0;i<4;i++)g.update(.1,{x:35,y:0,z:20},world);assert.equal(strike(g)[0].combo,1);
 const n=g.nodes[0];assert.ok(g.beginAction(n,{x:n.x+2,y:n.y,z:n.z}));for(let i=0;i<4;i++)g.update(.1,{x:n.x+2,y:n.y,z:n.z},world);g.drainEvents();assert.equal(strike(g)[0].combo,1);
 m.hp=1;assert.equal(strike(g)[0].type,'kill');assert.equal(g.loot.items.filter(i=>i.resource==='gel').length,1);g.update(.1,point,world);assert.equal(g.loot.items.filter(i=>i.resource==='gel').length,1);
});
test('knockback sweeps narrow walls, both cliff directions, water and safe zones',()=>{
 for(const w of [{...world,blocked:x=>x>=22.3&&x<22.5},{...world,heightAt:x=>x>=22.3?2:0},{...world,heightAt:x=>x>=22.3?-2:0},{...world,heightAt:x=>x>=22.3?-1:0}]){const m={x:22,y:0,z:20};assert.ok(pushCreature(m,point,w,()=>false)<.3);assert.ok(m.x<22.3);}
 const m={x:22,y:0,z:20};assert.ok(pushCreature(m,point,world,x=>x>=22.3)<.3);
 assert.equal(pushCreature(m,m,world,()=>false),0);
});
