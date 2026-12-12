import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import {computeStats,previewEquip,restoreProgress,addXp,spendSkill,xpToNext} from '../src/openworld/character-sheet.ts';
import {SurvivalState,GEAR} from '../src/openworld/survival.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {fenceMask,pickLights,lampPoolAlpha,cropStage,pathTile,buildLine} from '../src/openworld/base-dressing.ts';
import {Farming} from '../src/openworld/farming.ts';
const progress=restoreProgress(null),world={heightAt:()=>0,waterLevel:-1,blocked:()=>false},player={x:60,y:0,z:60};
test('character preview replaces the worn item, leaves live data unchanged and ignores broken items and tools',()=>{
 assert.deepEqual(computeStats({},progress),{maxHp:100,attack:4,defense:0,moveFactor:1,warmth:0,bagSlots:32});
 const eq={body:{uid:'a',id:'old',slot:'body',durability:10,stats:{defense:2}}},next={uid:'b',id:'bark_vest',slot:'body',durability:120,stats:{defense:4}};assert.equal(previewEquip(eq,next,'body',progress).find(d=>d.key==='defense').delta,2);assert.equal(eq.body.uid,'a');assert.equal(computeStats({body:{...next,durability:0},tool:{...next,slot:'tool',stats:{attack:100}}},progress).attack,4);
});
test('XP carries through levels, earns one point each and rejects invalid increments; skill caps are enforced',()=>{
 assert.equal(xpToNext(7),520);let p=addXp(progress,130+195+9);assert.equal(p.level,3);assert.equal(p.xp,9);assert.equal(p.skillPoints,2);assert.equal(addXp(p,NaN),p);p=spendSkill(p,'survival');assert.equal(p.skillPoints,1);assert.equal(computeStats({},p).maxHp,102);assert.equal(spendSkill({...p,skillPoints:0},'combat').skills.combat,0);assert.deepEqual(restoreProgress({level:NaN,xp:-2,skills:{combat:Infinity}}),progress);
});
test('legacy saves migrate equipped mining tools and clothes without giving a tool combat attack',()=>{
 const s=new SurvivalState();s.gear=[{uid:'gear-2',id:'rough_axe',durability:90},{uid:'gear-3',id:'bark_vest',durability:120}];const old={...s.snapshot(),version:1,weapon:'gear-2',body:'gear-3'};delete old.equipment;delete old.activeHand;const loaded=SurvivalState.restore(old);assert.equal(loaded.toolItem.id,'rough_axe');assert.equal(loaded.weaponItem.id,'rough_axe');assert.equal(loaded.attack,4);assert.equal(loaded.bodyItem.id,'bark_vest');assert.equal(loaded.defense,4);assert.equal(loaded.armorWarmth,.15);assert.deepEqual(SurvivalState.restore(loaded.snapshot()).snapshot(),loaded.snapshot());
});
test('weapon and tool stay equipped independently; the quick hand controls mining and only its durability wears',()=>{
 const s=new SurvivalState();s.gear=[{uid:'gear-2',id:'rough_axe',durability:100},{uid:'gear-3',id:'wood_sword',durability:55}];s.equip('gear-2');s.equip('gear-3');assert.equal(s.attack,9);assert.equal(s.toolItem.id,'rough_axe');s.selectHand('tool');assert.equal(s.attack,4);s.wearWeapon();assert.equal(s.toolItem.durability,99);assert.equal(s.gear[1].durability,55);s.selectHand('weapon');assert.equal(s.attack,9);
 const a=new AdventureSession();a.survival=s;s.selectHand('tool');assert.equal(a.harvestHit('tree','pine_tree',{x:60,y:0,z:60}).completed,false);assert.equal(a.harvestHit('tree','pine_tree',{x:60,y:0,z:60}).completed,true);
});
test('bag capacity, locked accessory slots, worn sets and new character progress survive a full journey save',()=>{
 const a=new AdventureSession(),s=a.survival;for(const [i,id]of ['field_pack','copper_ring','cloth_coat','cloth_hat','cloth_pants'].entries())s.gear.push({uid:'gear-'+(i+2),id,durability:GEAR[id].durability});assert.match(s.equip('gear-3'),/cấp 3/);s.equip('gear-2');assert.equal(s.bagCapacity,40);s.gainXp(500);s.equip('gear-3');s.equip('gear-4');s.equip('gear-5');s.equip('gear-6');assert.ok(s.defense>GEAR.cloth_coat.defense+GEAR.cloth_hat.defense+GEAR.cloth_pants.defense);s.learnSkill('combat');const loaded=AdventureSession.restore(JSON.stringify(a.snapshot()));assert.equal(loaded.survival.bagCapacity,40);assert.equal(loaded.survival.progress.skills.combat,1);assert.equal(loaded.survival.equipment.ring.id,'copper_ring');
});
test('fences join corners and T junctions, dragged rows use one axis, lights are bounded and deterministic',()=>{
 assert.equal(fenceMask({x:0,z:0},new Set()),0);assert.equal(fenceMask({x:0,z:0},new Set(['1:0','-1:0','0:-1'])),11);assert.equal(fenceMask({x:0,z:0},new Set(['0:1','-1:0'])),12);assert.deepEqual(buildLine({x:0,z:0},{x:6,z:4}),[{x:1,z:1},{x:3,z:1},{x:5,z:1},{x:7,z:1}]);const lamps=Array.from({length:10},(_,i)=>({x:i,z:0,id:i}));assert.equal(pickLights(lamps,{x:0,z:0}).length,4);assert.equal(pickLights(lamps,{x:500,z:0}).length,0);assert.ok(lampPoolAlpha(23)>lampPoolAlpha(12));assert.equal(lampPoolAlpha(-1),lampPoolAlpha(23));
});
test('paving is stable with gaps in the designed range; crops expose four distinct stages',()=>{
 let skipped=0;for(let x=0;x<100;x++)for(let z=0;z<100;z++){const a=pathTile(42,x,z);assert.deepEqual(a,pathTile(42,x,z));skipped+=a.skip;}assert.ok(skipped>=1500&&skipped<=2100);assert.deepEqual([0,.1,.5,1,NaN].map(cropStage),[0,1,2,3,0]);
});
test('wheat has a complete harvest, milling and cooking chain; forged accessories require the anvil before charging ingredients',()=>{
 const farm=new Farming(),plot=farm.prepare(61,0,61);assert.ok(farm.plant(plot,'wheat_seed',()=>true));plot.growth=1;assert.ok(farm.harvest(plot,42).wheat_grain>=2);
 const a=new AdventureSession();a.survival.gainXp(500);a.structures.push({id:'forge',kind:'forge',x:60,y:0,z:62});a.activeHomestead.add(a.supplies,'copper_ingot',2);a.activeHomestead.add(a.supplies,'quartz',1);assert.match(a.startCraft('copper_ring','gear',player),/đ[eê]/);assert.equal(a.activeHomestead.stock(a.supplies).copper_ingot,2);a.structures.push({id:'anvil',kind:'anvil',x:62,y:0,z:62});assert.match(a.startCraft('copper_ring','gear',player),/Đã xếp/);assert.equal(a.activeHomestead.stock(a.supplies).copper_ingot,0);
});
test('shared wildlife population filters both newly streamed and saved slimes from town footprints',()=>{
 const a=new AdventureSession();a.creatures.set('slime:1:1',{id:'slime:1:1',x:60,y:0,z:60,homeX:60,homeZ:60,hp:20,maxHp:20,state:'roam',timer:0,flash:0,aimX:0,aimZ:0});a.update(.1,player,{...world,spawnAllowed:()=>false});assert.equal(a.creatures.size,0);assert.equal(a.creatures,a.wildlife.slimes);assert.equal(a.slimeRespawns,a.wildlife.slimeRespawns);
});
test('slimes become eligible again after their saved respawn day once the player steps away',()=>{
 const a=new AdventureSession(),w=a.wildlife,p={x:80,z:80};w.streamSlimes(p,world,1,a.killed,()=>false,[]);const m=[...w.slimes.values()].find(m=>Math.hypot(m.x-p.x,m.z-p.z)>30);assert.ok(m);m.hp=0;a.killed.add(m.id);w.slimeRespawns.set(m.id,3);w.streamSlimes(p,world,2,a.killed,()=>false,[]);assert.equal(w.slimes.get(m.id).hp,0);w.streamSlimes(p,world,3,a.killed,()=>false,[]);assert.ok(w.slimes.get(m.id).hp>0);assert.equal(a.killed.has(m.id),false);
});
test('fence blueprints and packed resources persist while adjacent grid cells can form a continuous row',()=>{
 const a=new AdventureSession();a.supplies.wood=10;a.homestead.add(a.supplies,'branch',20);const p={x:61,y:0,z:57},first={x:61,y:0,z:61};assert.match(a.build(first,p,world,'fence'),/bản vẽ/);assert.equal(a.supplies.wood,10);a.homestead.blueprints.add('fence');for(const target of [first,{...first,x:63}]){assert.match(a.build(target,p,world,'fence'),/Đã đặt móng/);const project=[...a.construction.projects.values()].at(-1);assert.match(a.contributeConstruction(project.id,p),/Đã góp/);for(let i=0;i<31;i++)a.workConstruction(project.id,p,.1);}assert.equal(a.structures.length,2);assert.equal(a.supplies.wood,8);const copy=AdventureSession.restore(JSON.stringify(a.snapshot()));assert.equal(copy.structures.length,2);assert.ok(copy.homestead.blueprints.has('fence'));
});
test('harvested wheat is actually milled and baked by jobs at the correct stations with fuel',()=>{
 const a=new AdventureSession(),p={x:60,y:0,z:60};a.structures.push({id:'mill',kind:'windmill',x:62,y:0,z:60},{id:'stove',kind:'clay_stove',x:60,y:0,z:62});a.homestead.add(a.supplies,'wheat_grain',2);a.homestead.add(a.supplies,'clean_water',1);assert.match(a.startCraft('wheat_flour','process',p),/Đã xếp/);assert.equal(a.craftJobs[0].stationId,'mill');for(let i=0;i<100;i++)a.update(.1,p,{...world,spawnAllowed:()=>false});assert.equal(a.homestead.stock(a.supplies).wheat_flour,2);assert.match(a.startCraft('wheat_bread','process',p),/Đã xếp/);for(let i=0;i<200;i++)a.update(.1,p,{...world,spawnAllowed:()=>false});assert.equal(a.homestead.stock(a.supplies).wheat_bread,0);a.stationFuel.stove=45;for(let i=0;i<200;i++)a.update(.1,p,{...world,spawnAllowed:()=>false});assert.equal(a.homestead.stock(a.supplies).wheat_bread,1);a.survival.hunger=30;assert.match(a.useConsumable('wheat_bread'),/Đã ăn/);assert.equal(a.survival.hunger,70);
});
test('all seventeen new assets have distinct, transparent pixel icons and matching normal silhouettes',async()=>{
 const m=JSON.parse(await fs.readFile('assets/openworld/art-v37.json','utf8')),hashes=new Set();assert.equal(m.assets.length,17);for(const a of m.assets){const {data,info}=await sharp('public/openworld-art/v37/'+a.id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,320);assert.ok(data.some((v,i)=>i%4===3&&v===0));assert.ok(data.some((v,i)=>i%4===3&&v===255));hashes.add((await fs.readFile('public/openworld-art/v37/'+a.id+'.png')).toString('base64'));const base=await sharp('public/openworld-art/v37/world/'+a.id+'.png').extractChannel(3).raw().toBuffer(),normal=await sharp('public/openworld-art/v37/world/'+a.id+'-normal.png').extractChannel(3).raw().toBuffer();assert.deepEqual(base,normal);}assert.equal(hashes.size,17);
});
