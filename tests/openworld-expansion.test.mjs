import test from 'node:test';import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {SurvivalState,GEAR,DAY_SECONDS} from '../src/openworld/survival.ts';
import {BiomeField} from '../src/openworld/biome.ts';
import {Hydrology} from '../src/openworld/hydrology.ts';
import {rollDrops} from '../src/openworld/drop-tables.ts';
import {generateCave} from '../src/openworld/cave-layout.ts';
import {caveSpawns} from '../src/openworld/cave-spawns.ts';
import {Wildlife} from '../src/openworld/wildlife.ts';
import {ANIMALS,CATALOG_RECIPES,CATALOG_FURNITURE} from '../src/openworld/catalog-data.ts';
import {Projectiles}from '../src/openworld/projectiles.ts';
import {worldSites}from '../src/openworld/world-sites.ts';
import {BAG_CAPACITY,stackLimit,usedSlots}from '../src/openworld/inventory-rules.ts';
const p={x:0,y:0,z:0},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
const tick=(g,seconds,at=p)=>{for(let i=0;i<seconds*10;i++)g.update(.1,at,world);};
test('queued production pays once, serializes each station, and resumes from a checkpoint',()=>{
 const g=new AdventureSession();g.structures=[{id:'bench',kind:'workbench',x:3,y:0,z:0},{id:'fire',kind:'campfire',x:-3,y:0,z:0}];g.supplies.wood=20;g.stationFuel.fire=90;
 g.startCraft('plank','process',p);g.startCraft('plank','process',p);g.startCraft('charcoal','process',p);assert.equal(g.supplies.wood,14);tick(g,4);
 assert.ok(g.craftJobs[0].remaining<5);assert.equal(g.craftJobs[1].remaining,CATALOG_RECIPES.plank.seconds);
 const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.deepEqual(copy.craftJobs,g.craftJobs);tick(copy,25);
 assert.equal(copy.craftJobs.length,0);assert.equal(copy.homestead.stock(copy.supplies).plank,4);assert.equal(copy.homestead.stock(copy.supplies).charcoal,2);assert.equal(copy.supplies.wood,14);
});
test('crafting without a station or duplicated equipment does not spend materials',()=>{
 const g=new AdventureSession();g.homestead.add(g.supplies,'branch',10);g.homestead.add(g.supplies,'fiber',10);const before=g.snapshot();g.startCraft('wood_axe','gear',p);assert.deepEqual(g.homestead.snapshot(),before.homestead);
 g.structures=[{id:'bench',kind:'workbench',x:3,y:0,z:0}];g.startCraft('wood_axe','gear',p);g.startCraft('wood_axe','gear',p);assert.equal(g.craftJobs.length,1);tick(g,20);assert.equal(g.survival.gear.length,1);assert.equal(g.survival.weaponItem.id,'wood_axe');
 const save=g.snapshot();save.craftJobs=[{id:'wood_axe',kind:'gear',remaining:999999},{id:'not-an-item',kind:'process',remaining:1}];assert.equal(AdventureSession.restore(JSON.stringify(save)).craftJobs.length,0);
});
test('all four armor slots persist, wear independently and contribute to defense',()=>{
 const s=new SurvivalState();for(const id of ['leaf_hat','leaf_coat','leaf_pants','leaf_boots'])s.grantCrafted(id);const before=s.defense;assert.ok(before>=4);s.receiveDamage(20);assert.ok(s.gear.every(i=>i.durability===GEAR[i.id].durability-1));const c=SurvivalState.restore(s.snapshot());assert.equal(c.armorItems.length,4);assert.equal(c.defense,before);c.gear[0].durability=0;assert.equal(c.armorItems.length,3);
});
test('iron repairs require a forge and the actual recipe materials',()=>{
 const s=new SurvivalState();s.grantCrafted('iron_pick');s.gear[0].durability=0;const m={wood:20,stone:20,ingot:0,charcoal:1,cord:1};s.repairAtStation(m,new Set(['workbench']));assert.equal(s.gear[0].durability,0);s.repairAtStation(m,new Set(['forge']));assert.equal(s.gear[0].durability,0);m.ingot=2;s.repairAtStation(m,new Set(['forge']));assert.equal(s.gear[0].durability,180);assert.equal(m.stone,20);assert.ok(m.ingot<2);
});
test('cave drops survive save/restore and cannot be picked up from another space',()=>{
 const g=new AdventureSession();g.caveActive=true;g.caveSpace='cave:20261125:16:-8';g.reward('nature_glow_mushroom',p);assert.ok(g.loot.items.length);const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));const item=copy.loot.items[0];copy.pickup(item,item.id);assert.equal(copy.loot.items.length,g.loot.items.length);copy.caveActive=true;copy.caveSpace=g.caveSpace;copy.pickup(item,item.id);assert.equal(copy.loot.items.length,g.loot.items.length-1);
});
test('renewable sources grow back by game day away from the player, without erasing old saves',()=>{
 const g=new AdventureSession(),at={x:0,y:0,z:0};for(let i=0;i<5;i++)g.harvestHit('test-tree','nature_oak',at);assert.equal(g.regrowth.length,1);g.removed.add('test-tree');g.survival.elapsed=DAY_SECONDS*12;g.update(.1,p,world);assert.equal(g.regrown.length,0);g.position=[100,100];g.update(.1,{x:100,y:0,z:100},world);assert.equal(g.regrown[0].id,'test-tree');assert.equal(g.removed.has('test-tree'),false);const old=g.snapshot();delete old.regrowth;delete old.harvestCycles;delete old.craftJobs;delete old.wildlife;assert.equal(AdventureSession.restore(JSON.stringify(old)).hp,g.hp);
});
test('drops are repeatable and a 25 percent side drop matches its distribution',()=>{
 const table=[{id:'stone',min:2,max:4,chance:.25}],a=rollDrops(99,'node',table);assert.deepEqual(a,rollDrops(99,'node',table));let sum=0;for(let i=0;i<10000;i++)sum+=rollDrops(99,'node-'+i,table).stone??0;assert.ok(Math.abs(sum/10000-.75)<.04);
});
test('climate is deterministic across 10000 samples and exposes all five biomes',()=>{
 const a=new BiomeField(20261125),b=new BiomeField(20261125),seen=new Set();for(let i=0;i<10000;i++){const x=(i%100-50)*53,z=(Math.floor(i/100)-50)*53,h=i%3===0?12:2;const v=a.sample(x,z,h);assert.deepEqual(v,b.sample(x,z,h));seen.add(v.id);}assert.equal(seen.size,5);assert.equal(a.sample(0,0,0).id,'temperate');
});
test('distant hydrology is order independent with finite sampled shores',()=>{
 const a=new Hydrology(7),b=new Hydrology(7),pts=Array.from({length:200},(_,i)=>[200+i*9,-300+(i%23)*13]);const forward=pts.map(([x,z])=>a.sample(x,z));const reverse=pts.toReversed().map(([x,z])=>b.sample(x,z)).reverse();assert.deepEqual(forward,reverse);assert.ok(forward.some(v=>v.distance<v.width));assert.ok(forward.every(v=>Number.isFinite(v.distance)&&v.width>0));assert.equal(a.sample(0,0).width,0);
});
test('cave ore nodes lie in reachable floor cells with deeper ores gated by depth',()=>{
 for(let seed=1;seed<=30;seed++){const layout=generateCave(seed),nodes=caveSpawns(seed,layout);assert.deepEqual(nodes,caveSpawns(seed,layout));for(const n of nodes){const cell=(Math.floor(n.z/2)+layout.size/2)*layout.size+Math.floor(n.x/2)+layout.size/2;assert.ok(layout.cells.has(cell));if(n.kind==='nature_tin')assert.ok(n.depth>.55);if(n.kind==='nature_quartz')assert.ok(n.depth>.7);}}
});
test('wildlife follows land/water habitats, saves kills and respects respawn days',()=>{
 const a=new Wildlife(9),b=new Wildlife(9);a.stream({x:80,z:80},world,1);b.stream({x:80,z:80},world,1);assert.deepEqual(a.snapshot(),b.snapshot());assert.ok(a.animals.size);assert.ok([...a.animals.values()].every(v=>ANIMALS[v.species].group!=='Dưới nước'));const animal=a.animals.values().next().value,result=a.hit(animal.id,10000,1);assert.equal(result.dead,true);assert.ok(Object.keys(result.drops).length);const copy=new Wildlife(9);copy.restore(a.snapshot());copy.stream({x:80,z:80},world,1);assert.equal(copy.animals.has(animal.id),false);copy.stream({x:80,z:80},world,8);assert.equal(copy.animals.has(animal.id),true);
 const water={...world,heightAt:()=>-2,waterLevel:0};const fish=new Wildlife(9);for(let frame=0;frame<25;frame++)fish.stream({x:80,z:80},water,1);assert.ok(fish.animals.size);assert.ok([...fish.animals.values()].every(v=>ANIMALS[v.species].group==='Dưới nước'));
});
test('station water stays in a crafted vat, is local to nearby work and is paid once',()=>{
 const g=new AdventureSession(),bank={...world,heightAt:x=>x>6?-1:0,waterLevel:-.25};g.structures=[{id:'vat',kind:'soaking_vat',x:3,y:0,z:0},{id:'stove',kind:'clay_stove',x:0,y:0,z:0}];g.homestead.add(g.supplies,'charcoal',4);g.stationFuel.stove=90;g.fillWaterStation(p,bank);assert.equal(g.stationWater.vat,20);assert.equal(g.homestead.stock(g.supplies).stream_water,0);assert.equal(g.craftStock({x:50,y:0,z:0}).stream_water,0);
 g.startCraft('clean_water','process',p);assert.equal(g.stationWater.vat,19);tick(g,25);assert.equal(g.homestead.stock(g.supplies).clean_water,1);const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.stationWater.vat,19);assert.equal(copy.survival.flask,false);assert.equal(copy.survival.water,0);
});
test('weather preview durations and all five weather modes survive a reload',()=>{
 for(const weather of ['clear','cloudy','rain','fog','snow']){const s=new SurvivalState();s.setWeather(weather,600);s.grantCrafted('wood_axe');const c=SurvivalState.restore(s.snapshot());assert.equal(c.weather,weather);assert.equal(c.weatherRemaining,600);assert.equal(c.gear.length,1);}
});
test('arrows sweep through targets once and stop at walls without tunnelling',()=>{
 const arrows=new Projectiles();let hits=0;arrows.shoot({x:0,y:1,z:0},{x:8,y:1,z:0},10);arrows.update(.5,[{id:'a',x:5,y:0,z:0}],world,()=>hits++);assert.equal(hits,1);assert.equal(arrows.arrows.length,0);
 arrows.shoot({x:0,y:1,z:0},{x:8,y:1,z:0},10);arrows.update(.5,[{id:'a',x:5,y:0,z:0}],{...world,blocked:x=>x>=3&&x<=3.4},()=>hits++);assert.equal(hits,1);assert.equal(arrows.arrows.length,0);
});
test('bow charges ammunition and durability at launch; batching arrows survives saves',()=>{
 const g=new AdventureSession(),shooter={x:60,y:0,z:0};g.survival.grantCrafted('wood_bow');const target={id:'test-slime',x:70,y:0,z:0,homeX:70,homeZ:0,hp:30,state:'roam',timer:0,flash:0,aimX:0,aimZ:0};g.creatures.set(target.id,target);assert.match(g.tryShoot(target,shooter).text,/Hết/);assert.equal(g.projectiles.arrows.length,0);
 g.homestead.add(g.supplies,'stone_arrow',2);const durability=g.survival.weaponItem.durability;assert.ok(g.tryShoot(target,shooter).target);assert.equal(g.homestead.stock(g.supplies).stone_arrow,1);assert.equal(g.survival.weaponItem.durability,durability-1);g.tryShoot(target,shooter);assert.equal(g.homestead.stock(g.supplies).stone_arrow,1);for(let i=0;i<10;i++)g.update(.1,shooter,world);assert.ok(target.hp<30);
 g.structures=[{id:'bench',kind:'workbench',x:3,y:0,z:0}];for(const id of ['branch','flint','fiber'])g.homestead.add(g.supplies,id,30);g.startCraft('stone_arrow','gear',p);g.startCraft('stone_arrow','gear',p);const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.craftJobs.length,2);tick(copy,40);assert.equal(copy.homestead.stock(copy.supplies).stone_arrow,11);
});
test('ruins and camps reproduce by sector and their looted state survives saves',()=>{
 const field={heightAt:()=>0,preset:{waterLevel:-1}},a=worldSites(8,0,0,field),b=worldSites(8,0,0,field);assert.deepEqual(a,b);assert.ok(a.length);assert.ok(a.every(s=>Math.hypot(s.x,s.z)>=55));const g=new AdventureSession();g.lootedSites.add(a[0].id);assert.ok(AdventureSession.restore(JSON.stringify(g.snapshot())).lootedSites.has(a[0].id));
});
test('bag stacks have real capacity, partial pickup leaves the remaining ground item intact',()=>{
 const g=new AdventureSession();g.supplies.wood=50*(BAG_CAPACITY-1)+48;assert.equal(g.inventorySlotsUsed(),32);g.loot.spawn({wood:5},p,'outside');const item=g.loot.items[0];g.pickup(item,item.id);assert.equal(g.supplies.wood,1600);assert.equal(item.amount,3);assert.equal(g.loot.items.length,1);g.loot.spawn({stone:2},p,'outside');const stone=g.loot.items.find(i=>i.resource==='stone');g.pickup(stone,stone.id);assert.equal(g.supplies.stone,0);assert.ok(g.loot.items.includes(stone));
 assert.equal(stackLimit('wood'),50);assert.equal(stackLimit('plank'),20);assert.equal(usedSlots({wood:51,plank:21},2),6);const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.supplies.wood,1600);assert.equal(copy.loot.items.find(i=>i.resource==='wood').amount,3);
});
test('two physical benches run in parallel and full-bag output drops at the original station',()=>{
 const g=new AdventureSession();g.structures=[{id:'a',kind:'workbench',x:3,y:0,z:0},{id:'b',kind:'workbench',x:-3,y:0,z:0}];g.supplies.wood=100;g.startCraft('plank','process',p);g.startCraft('plank','process',p);assert.notEqual(g.craftJobs[0].stationId,g.craftJobs[1].stationId);g.supplies.wood=1600;const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));tick(copy,9);assert.equal(copy.craftJobs.length,0);assert.equal(copy.homestead.stock(copy.supplies).plank,0);assert.equal(copy.loot.items.reduce((n,i)=>n+i.amount,0),4);assert.ok(copy.loot.items.every(i=>Math.abs(i.x)<5));
});
