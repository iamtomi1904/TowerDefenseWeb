import test from 'node:test';
import assert from 'node:assert/strict';
import {Puzzles,BELL_MELODIES,MENHIR_ORDER} from '../src/openworld/puzzles.ts';
import {MagicState,moonPhase,moonPower} from '../src/openworld/magic.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {TUTORIAL_STEPS} from '../src/openworld/tutorial.ts';
import {ChapterResources} from '../src/openworld/chapter-resources.ts';

const world={heightAt:()=>0,waterLevel:-2,blocked:()=>false};
function initiated(){const g=new AdventureSession();TUTORIAL_STEPS.forEach(s=>g.tutorial.mark(s.id));g.story.mark('stele');g.story.mark('ember');g.story.mark('elder');g.house={x:70,y:0,z:50};g.progressStory();return g;}
function unlock(g){g.chapter.puzzles.guide=3;for(const melody of BELL_MELODIES)for(const note of melody)g.chapter.applyPuzzle(g.chapter.puzzles.bell(note),{x:40,y:0,z:-90});}

test('a mana potion delivers twenty points over ten seconds and cannot stack or restart on reload',()=>{
 let g=initiated();g.magic.mana=0;g.activeHomestead.add(g.supplies,'mana_potion',2);
 assert.match(g.chapter.use('mana_potion'),/10 giây/);assert.equal(g.magic.mana,0);
 g.chapter.use('mana_potion');assert.equal(g.activeHomestead.stock(g.supplies).mana_potion,1);
 for(let i=0;i<50;i++)g.magic.tick(.1,false,false,false);
 assert.ok(Math.abs(g.magic.mana-10)<1e-6);g=AdventureSession.restore(JSON.stringify(g.snapshot()));
 assert.ok(Math.abs(g.magic.buffs.get('mana_potion').remaining-5)<1e-6);
 for(let i=0;i<51;i++)g.magic.tick(.1,false,false,false);
 assert.ok(Math.abs(g.magic.mana-20)<1e-6);assert.equal(g.magic.hasBuff('mana_potion'),false);
});

test('Lotus Soup warms gradually, preserves its timer and never cools an overheated player',()=>{
 let g=initiated();g.magic.mana=0;g.survival.bodyTemperature=35;g.survival.hunger=50;g.activeHomestead.add(g.supplies,'lotus_soup',2);
 g.chapter.use('lotus_soup');assert.equal(g.survival.hunger,80);assert.equal(g.survival.bodyTemperature,35);
 for(let i=0;i<100;i++)g.chapter.tick(.1,{x:70,y:0,z:50},world);
 assert.ok(Math.abs(g.survival.bodyTemperature-35.5)<1e-6);g=AdventureSession.restore(JSON.stringify(g.snapshot()));
 g.chapter.use('lotus_soup');assert.equal(g.activeHomestead.stock(g.supplies).lotus_soup,1);
 for(let i=0;i<101;i++)g.chapter.tick(.1,{x:70,y:0,z:50},world);
 assert.ok(Math.abs(g.survival.bodyTemperature-36)<1e-6);assert.equal(g.magic.hasBuff('lotus_soup'),false);
 g.survival.bodyTemperature=39;g.survival.hunger=20;g.chapter.use('lotus_soup');g.chapter.tick(.1,{x:70,y:0,z:50},world);assert.equal(g.survival.bodyTemperature,39);
});
test('cleaning the already aligned cave mirrors opens the rune door and leaves rewards once',()=>{
 const g=initiated(),mirror={x:10,y:0,z:8},drop={x:14,y:0,z:14};
 const chapter=g.chapter;
 chapter.puzzles.mirrors=[0,1,2,3];
 chapter.crystalDrop=drop;
 chapter.crystalVaultDoor={x:drop.x,z:drop.z-1.65};
 g.caveActive=true;
 g.caveSpace='cave:1:420:-380';
 assert.equal(chapter.cleanCaveMirror(mirror).accepted,false);
 g.magic.addBuff('light',20);
 const result=chapter.cleanCaveMirror(mirror);
 assert.equal(result.solved,'crystal');
 chapter.applyPuzzle(result,mirror);
 assert.deepEqual(chapter.effects[0],{id:'purify',at:mirror});
 assert.equal(chapter.cleanCaveMirror(mirror).accepted,false);
 assert.equal(g.loot.items.filter(i=>i.quest==='seal_shard_3'&&i.space===g.caveSpace).length,1);
 assert.equal(g.loot.items.filter(i=>i.quest==='amber_figurine'&&i.space===g.caveSpace).length,1);
 const shard=g.loot.items.find(i=>i.quest==='seal_shard_3');
 const outside={...drop,z:drop.z-2};
 assert.match(g.pickup(outside,shard.id),/Đi qua cửa rune/);
 g.loot.step(.5);
 assert.equal(g.autoPickup(outside).length,0);
 assert.match(g.pickup(drop,shard.id),/Mảnh Ấn/);
 assert.ok(g.story.shards.has(3));
});
test('three bell rounds require following the wisps; wrong notes reset only current melody',()=>{const p=new Puzzles();assert.equal(p.bell(0).accepted,false);[0,1,2].forEach(i=>assert.equal(p.followWisp(i),true));p.bell(0);assert.equal(p.bell(1).wrong,true);assert.equal(p.bellCursor,0);for(const melody of BELL_MELODIES)for(const note of melody)p.bell(note);assert.ok(p.solved.has('bells'));const r=new Puzzles();r.restore(p.snapshot());assert.ok(r.solved.has('bells'));assert.equal(r.bell(0).accepted,false);});
test('menhir order has two distinct Mầm stones and failure cannot repeatedly spawn ambushes during reset',()=>{const p=new Puzzles();assert.equal(p.menhir(1).ambush,2);assert.equal(p.menhir(1).ambush,undefined);p.tick(3);for(const i of MENHIR_ORDER)p.menhir(i);assert.ok(p.solved.has('circle'));assert.equal(p.reset('circle'),false);});
test('crystal beam has exactly one ordered four-mirror solution and dirty mirror blocks it',()=>{const p=new Puzzles(),solutions=[];for(let n=0;n<256;n++){p.mirrors=[n%4,Math.floor(n/4)%4,Math.floor(n/16)%4,Math.floor(n/64)%4];p.crystalClean=true;if(p.crystalBeam().reached)solutions.push([...p.mirrors]);}assert.deepEqual(solutions,[[0,1,2,3]]);p.mirrors=solutions[0];p.crystalClean=false;assert.equal(p.crystalBeam().reached,false);});
test('Q4 delivers a usable bench blueprint and exactly one set of starter seals across reloads',()=>{const g=initiated();unlock(g);assert.ok(g.story.completed.has('main:04_spirits'));assert.ok(g.homestead.blueprints.has('rune_bench'));assert.equal(g.magic.rank,1);assert.equal(g.magic.maxMana,65);assert.equal(g.activeHomestead.stock(g.supplies).seal_light,3);const r=AdventureSession.restore(JSON.stringify(g.snapshot()));r.progressStory();assert.equal(r.activeHomestead.stock(r.supplies).seal_light,3);assert.ok(r.homestead.blueprints.has('rune_bench'));assert.ok(r.chapter.puzzles.solved.has('bells'));});
test('side branches can progress while circle is unfinished',()=>{const g=initiated();unlock(g);for(const n of [1,2,3])g.chapter.takeShard(n);assert.equal(g.story.completed.has('main:05_circle'),false);assert.equal(g.story.completed.has('main:06_shards'),true);});
test('failed cast costs neither mana nor seal and successful cast consumes one conductor',()=>{const g=initiated();unlock(g);const p={x:40,y:0,z:-90};g.magic.mana=0;const count=g.activeHomestead.stock(g.supplies).seal_light;assert.match(g.chapter.cast('light',p,p),/Nguyên khí/);assert.equal(g.activeHomestead.stock(g.supplies).seal_light,count);g.magic.mana=50;assert.match(g.chapter.cast('light',p,p),/Đã thi triển/);assert.equal(g.magic.mana,42);assert.equal(g.activeHomestead.stock(g.supplies).seal_light,count-1);assert.ok(g.magic.hasBuff('light'));assert.match(g.chapter.cast('light',p,p),/hồi/);assert.equal(g.activeHomestead.stock(g.supplies).seal_light,count-1);});
test('grow refuses mature and already treated plots before charging mana',()=>{const g=initiated();unlock(g);const p={x:70,y:0,z:50};const before=g.magic.mana;assert.match(g.chapter.cast('grow',p,p),/cây trồng/);assert.equal(g.magic.mana,before);});
test('shield absorbs a finite 25 health damage and cooldowns survive save',()=>{const m=new MagicState();m.promote(1);m.known.add('shield');m.cast('shield',()=>true);assert.equal(m.absorb(20),0);assert.equal(m.absorb(15),10);assert.equal(m.hasBuff('shield'),false);const r=new MagicState();r.restore(m.snapshot());assert.ok(r.canCast('shield').includes('hồi'));});
test('moon follows explicit 1-based two-day ranges from spec §7.4',()=>{assert.deepEqual(Array.from({length:8},(_,i)=>moonPhase(i+1)),[0,0,1,1,2,2,3,3]);assert.equal(moonPhase(9),0);assert.equal(moonPower(5),1.1);assert.equal(moonPower(7),1.25);});
test('chapter harvesting emits physical drops only after sufficient hits and respects cooldown days',()=>{const r=new ChapterResources(9),n=r.nodes.find(n=>n.item==='lam_crystal_shard');assert.equal(r.hit(n,1,12,null,false).done,false);assert.equal(r.hit(n,1,12,'stone_pick',false).done,false);const hit=r.hit(n,1,12,'stone_pick',false);assert.deepEqual(hit.drops,{lam_crystal_shard:2});assert.equal(r.available(n,3,12),false);assert.equal(r.available(n,4,12),true);});
test('new resources require actual stations and quest knowledge before taking ingredients',()=>{const g=new AdventureSession();g.supplies.wood=100;g.homestead.add(g.supplies,'stone',100);g.homestead.add(g.supplies,'lam_crystal_shard',100);const before=JSON.stringify(g.supplies);assert.match(g.startCraft('seal_light','process',{x:0,y:0,z:0}),/học/);assert.equal(JSON.stringify(g.supplies),before);});
