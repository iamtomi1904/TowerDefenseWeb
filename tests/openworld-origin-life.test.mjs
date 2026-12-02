import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {BeeSwarm} from '../src/openworld/bee-swarm.ts';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
const world={heightAt:()=>0,waterLevel:-2,blocked:()=>false};

test('five hive hits leave separate honey and wax pickups and save a four-day cooldown and angry bees',()=>{
 const g=new AdventureSession(),hive=g.chapter.resources.nodes.find(n=>n.kind==='nature_beehive'),p={x:hive.x,y:0,z:hive.z};
 for(let i=0;i<4;i++){g.chapter.harvest(hive,p,world);g.chapter.tick(.4,p,world);assert.equal(g.loot.items.length,0);}
 g.chapter.harvest(hive,p,world);assert.ok(g.loot.items.some(i=>i.resource==='honey'&&i.amount===2));assert.ok(g.loot.items.some(i=>i.resource==='beeswax'&&i.amount===1));
 assert.equal(g.activeHomestead.stock(g.supplies).honey,0);assert.equal(g.chapter.bees.state.remaining,5);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(restored.chapter.bees.state.remaining,5);
 assert.equal(restored.chapter.resources.available(hive,4,12),false);assert.equal(restored.chapter.resources.available(hive,5,12),true);
 restored.chapter.harvest(hive,p,world);assert.equal(restored.loot.items.filter(i=>i.resource==='honey').length,1);
});

test('bee pursuit expires after five seconds and cannot sting in another world space',()=>{
 const g=new AdventureSession(),bees=new BeeSwarm(),p={x:116,y:0,z:80};bees.disturb(p.x,p.z);g.caveActive=true;
 bees.update(1,g,p,world);assert.equal(g.hp,100);g.caveActive=false;bees.update(1,g,p,world);assert.equal(g.hp,98);
 for(let i=0;i<50;i++)bees.update(.1,g,p,world);assert.equal(bees.state,null);
});

test('honey is a timed food buff, refuses duplicate consumption and survives a reload',()=>{
 let g=new AdventureSession();g.survival.hunger=50;g.survival.stamina=0;g.activeHomestead.add(g.supplies,'honey',2);
 assert.match(g.chapter.use('honey'),/30 giây/);assert.equal(g.survival.hunger,60);assert.equal(g.survival.stamina,0);
 g.chapter.use('honey');assert.equal(g.activeHomestead.stock(g.supplies).honey,1);
 for(let i=0;i<100;i++)g.chapter.tick(.1,{x:0,y:0,z:0},world);
 assert.ok(Math.abs(g.survival.stamina-10)<1e-6);g=AdventureSession.restore(JSON.stringify(g.snapshot()));
 for(let i=0;i<201;i++)g.chapter.tick(.1,{x:0,y:0,z:0},world);
 assert.ok(Math.abs(g.survival.stamina-30)<1e-6);assert.equal(g.magic.hasBuff('honey'),false);
});

test('wax has a real workbench recipe use rather than an isolated encyclopedia entry',()=>{
 const g=new AdventureSession(),p={x:0,y:0,z:0};g.structures.push({id:'test:bench',kind:'workbench',...p});
 for(const [id,n]of Object.entries({branch:1,fiber:2,beeswax:1}))g.activeHomestead.add(g.supplies,id,n);
 assert.deepEqual(g.recipeCost('torch','process'),{branch:1,fiber:2,beeswax:1});assert.match(g.startCraft('torch','process',p),/Đã/);
 assert.equal(g.activeHomestead.stock(g.supplies).beeswax,0);
 for(let i=0;i<200;i++)g.update(.1,p,world);assert.ok(g.activeHomestead.stock(g.supplies).torch>0);
});

test('new natural materials keep their generated transparency, normals and four distinct bee frames',async()=>{
 const manifest=JSON.parse(await readFile('public/openworld-art/origin-life/manifest.json'));
 for(const id of ['nature_beehive','honey','beeswax','clue_tide_stone','clue_memory_ice']){const raw=await sharp('public'+manifest[id].world).ensureAlpha().raw().toBuffer(),normal=await sharp('public'+manifest[id].world.replace('.png','-normal.png')).ensureAlpha().raw().toBuffer();let solid=0;for(let i=3;i<raw.length;i+=4){if(raw[i]>127)solid++;assert.equal(raw[i],normal[i]);}assert.ok(solid>100&&solid<192*192*.95);}
 const bee='public'+manifest.creature_bee.atlas,frames=[];for(let i=0;i<4;i++)frames.push((await sharp(bee).extract({left:i*64,top:0,width:64,height:64}).png().toBuffer()).toString('base64'));assert.equal(new Set(frames).size,4);
});
