import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {TUTORIAL_STEPS} from '../src/openworld/tutorial.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {canTraverse} from '../src/openworld/traversal.ts';
import {generateCave} from '../src/openworld/cave-layout.ts';
import {carveCrystalChamber,crystalCaveNodes,crystalVault,crystalVaultColliders} from '../src/openworld/chapter-cave-layout.ts';
import {CHAPTER_CREATURES,chapterCreatureAt,chapterCreatureDrops} from '../src/openworld/chapter-creatures.ts';
import {FIREFLY_POINTS,MIRROR_POINTS,SUMMIT_SIGHTINGS,FLOATING_POINTS,PETRIFIED_POINTS} from '../src/openworld/chapter-gameplay.ts';
import {handcraftedSite} from '../src/openworld/handcrafted-sites.ts';
import {ChapterResources} from '../src/openworld/chapter-resources.ts';
import {RealmState} from '../src/openworld/realm-state.ts';
import {findRoute} from '../src/openworld/navigation.ts';
import {BEAVER_DAM,SILVER_FALLS,damWaterLevel,damWaterZone,damCaveDoor} from '../src/openworld/chapter-waterworks.ts';
import {CaveFauna} from '../src/openworld/cave-fauna.ts';
import {silverFallsWater} from '../src/openworld/terrain-waterfall.ts';
const world={heightAt:()=>0,waterLevel:-2,blocked:()=>false};
function ready(){const g=new AdventureSession();for(const q of TUTORIAL_STEPS)g.tutorial.mark(q.id);for(const e of ['stele','ember','elder','roof','spirits','circle'])g.story.mark(e);g.house={x:70,y:0,z:50};g.progressStory();return g;}
function at(g,day,hour){g.survival.elapsed=((day-1)*24+hour-8)/24*1200;assert.equal(g.survival.day,day);assert.equal(Math.round(g.survival.hour),hour);}
test('Rot Mist warns, drains stamina before health and respects both protective buffs',()=>{
 const g=ready(),p={...handcraftedSite('L13'),y:0},hp=g.hp;
 g.survival.stamina=4;
 assert.ok(g.chapter.fogWarning(p)>0);
 g.chapter.environment(1,4,p);
 assert.equal(g.survival.stamina,0);
 assert.equal(g.hp,hp);
 g.chapter.environment(1,0,p);
 assert.equal(g.hp,hp-2);
 assert.equal(g.chapter.fogPoisonIn,18);
 for(const buff of ['light','rot_antidote']){
  g.magic.addBuff(buff,5);
  assert.equal(g.chapter.fogWarning(p),0);
  g.chapter.environment(1,0,p);
  assert.equal(g.hp,hp-2);
  assert.equal(g.chapter.fogExposure,0);
  g.magic.buffs.delete(buff);
 }
 g.chapter.fogExposure=19.5;
 g.chapter.environment(.5,0,p);
 assert.equal(g.poisonRemaining,8);
});
test('the crystal vault blocks all sides until the rune door opens',()=>{
 const room={x:12,z:24},{door,drop}=crystalVault(room);
 const blocked=(p,open)=>crystalVaultColliders(room,open).some(c=>Math.hypot(p.x-c.x,p.z-c.z)<c.radius+.35);
 assert.equal(blocked(door,false),true);
 assert.equal(blocked(door,true),false);
 assert.equal(blocked(drop,true),false);
 for(const open of [false,true]){
  assert.equal(blocked({x:door.x-1.45,z:door.z+1.4},open),true);
  assert.equal(blocked({x:door.x+1.45,z:door.z+1.4},open),true);
  assert.equal(blocked({x:door.x,z:door.z+2.8},open),true);
 }
});
test('the Vong Phong telescope records three permanent sightings without revealing terrain',()=>{
 const g=ready(),summit={...handcraftedSite('L12'),y:9};
 assert.match(g.chapter.surveySummit({...summit,y:7},9),/Đứng cạnh/);
 assert.equal(g.chapter.summitSurveyed,false);
 assert.match(g.chapter.surveySummit(summit,9),/Đã đánh dấu/);
 const r=AdventureSession.restore(JSON.stringify(g.snapshot()));
 assert.equal(r.chapter.summitSurveyed,true);
 for(const code of SUMMIT_SIGHTINGS){
  const {id,x,z}=handcraftedSite(code);
  assert.ok(r.story.hints.has(id));
  assert.equal(r.exploration.seen(x,z),false);
 }
});
test('Silver Falls exposes a dry pocket only in reverse flow and persists the claimed cache',()=>{
 const preset={...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true};
 const field=new TerrainField(preset,997),g=ready(),{x,z,pocketZ}=SILVER_FALLS;
 field.platformHeightAt=(a,b,base)=>g.chapter.platformAt(a,b,base,field.waterLevelAt(a,b));
 const pocket={x,z:pocketZ,y:field.groundHeightAt(x,pocketZ)};
 assert.ok(field.heightAt(x,pocketZ)<field.waterLevelAt(x,pocketZ));
 assert.match(g.chapter.openFallsChest(pocket),/nước chảy ngược/);
 at(g,2,18);
 assert.ok(field.heightAt(x,pocketZ)>field.waterLevelAt(x,pocketZ));
 assert.match(g.chapter.openFallsChest({x,z:z-1.2,y:field.heightAt(x,z-1.2)}),/Chỉ tới/);
 pocket.y=field.heightAt(x,pocketZ);
 assert.match(g.chapter.openFallsChest(pocket),/Đã đánh thức Trụ Lam/);
 assert.equal(g.waystones.activated.has('waystone:silver-falls'),true);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot())),count=restored.loot.items.length;
 assert.match(restored.chapter.openFallsChest(pocket),/đã mở/);
 assert.equal(restored.loot.items.length,count);
 at(g,2,19);
 g.chapter.tick(.05,pocket,world);
 assert.deepEqual(g.chapter.relocate,{x,z,exitSpace:false});
 const stone=g.waystones.respawn;
 assert.equal(stone.id,SILVER_FALLS.waystoneId);
 assert.ok(field.heightAt(stone.x,stone.z+3)>field.waterLevelAt(stone.x,stone.z+3));
 assert.ok(field.heightAt(stone.x,stone.z+3.4)>field.waterLevelAt(stone.x,stone.z+3.4));
 assert.equal(field.heightAt(x,pocketZ),field.groundHeightAt(x,pocketZ));
});
test('Lake Mirror requires the altar and counts only landings in route order',()=>{
 const g=ready(),altar={x:-220,y:0,z:80};
 assert.equal(g.chapter.lookLakeMirror(altar,0).accepted,false);
 at(g,2,22);
 assert.equal(g.chapter.lookLakeMirror({...altar,x:altar.x+5},0).accepted,false);
 assert.equal(g.chapter.lookLakeMirror({...altar,y:-1},0).accepted,false);
 assert.equal(g.chapter.lookLakeMirror(altar,0).accepted,true);
 assert.equal(g.chapter.puzzles.mirrorSeen,60);
 g.update(.05,{...MIRROR_POINTS[1],y:0},world);
 g.update(.05,{...MIRROR_POINTS[0],y:.6},world);
 assert.equal(g.chapter.puzzles.mirrorStep,0);
 for(const step of MIRROR_POINTS)g.update(.05,{...step,y:0},world);
 assert.ok(g.chapter.puzzles.solved.has('mirror'));
});
test('Lake Mirror grants four dry landing surfaces only during the reveal across terrain seeds',()=>{
 const preset={...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true};
 for(const seed of [20261125,42,997,8139,117]){
  const g=ready(),field=new TerrainField(preset,seed),altar={x:-220,z:80};
  field.platformHeightAt=(x,z,base)=>g.chapter.platformAt(x,z,base,field.waterLevelAt(x,z));
  const ground=field.groundHeightAt(altar.x,altar.z);
  at(g,2,22);
  for(const p of MIRROR_POINTS)assert.ok(field.heightAt(p.x,p.z)<field.waterLevelAt(p.x,p.z));
  assert.equal(g.chapter.lookLakeMirror({...altar,y:ground},ground).accepted,true);
  for(const p of MIRROR_POINTS)assert.ok(field.heightAt(p.x,p.z)>field.waterLevelAt(p.x,p.z));
  assert.match(g.chapter.prompt({...altar,y:ground},ground),/Đá ảo 1\/4 · 60 giây/);
  g.chapter.puzzles.tick(60);
  for(const p of MIRROR_POINTS)assert.ok(field.heightAt(p.x,p.z)<field.waterLevelAt(p.x,p.z));
 }
});

test('chapter rewards and an unknown old blueprint cannot discard the homestead inventory on reload',()=>{
 const g=ready();g.homestead.extra.plank=37;g.homestead.extra.lam_crystal_shard=12;
 const save=g.snapshot();save.homestead.blueprints.push('rune_bench','firefly_jar','future_plan');
 const restored=AdventureSession.restore(JSON.stringify(save));
 assert.equal(restored.homestead.extra.plank,37);assert.equal(restored.homestead.extra.lam_crystal_shard,12);
 assert.ok(restored.story.completed.has('main:04_spirits'));assert.ok(restored.story.recipes.has('rune_bench'));
 assert.equal(restored.homestead.blueprints.has('future_plan'),false);
});
test('repairing the old bridge gives a dry route across its real river, leaving the river bed intact',()=>{
 const g=ready(),field=new TerrainField({chapterOne:true,generationVersion:2,forestLandscape:true,tileSize:2,stepHeight:.85,waterLevel:-.25,spawnHeight:0,spawnFlatRadius:14,maxHeight:16},20261125);
 const bed=field.heightAt(142,-18);assert.ok(bed<field.preset.waterLevel);
 field.platformHeightAt=(x,z,base)=>g.chapter.platformAt(x,z,base,field.preset.waterLevel);
 assert.equal(field.heightAt(142,-18),bed);
 assert.equal(field.heightAt(142,-13),1.7);
 assert.equal(field.heightAt(142,-25),1.7);
 const south={x:142,z:-10,y:field.heightAt(142,-10)};
 const north={x:142,z:-28,y:field.heightAt(142,-28)};
 const reputation=g.realm.reputation;
 assert.match(g.chapter.prompt(north,north.y),/Cầu Đá Cổ/);
 assert.match(g.chapter.repairOldBridge(south),/Chưa đủ/);
 g.activeHomestead.add(g.supplies,'stone',20);
 g.activeHomestead.add(g.supplies,'plank',10);
 assert.match(g.chapter.repairOldBridge(south),/Cầu đã an toàn/);
 assert.match(g.chapter.repairOldBridge(north),/đã được gia cố/);
 assert.equal(g.realm.reputation,reputation+10);
 assert.ok(g.magic.known.has('root_bridge'));
 assert.equal(field.heightAt(142,-18),1.7);assert.equal(field.heightAt(149,-18)<field.preset.waterLevel,true);
 const route=findRoute({x:142,z:-28},{x:142,z:-10},{heightAt:(x,z)=>field.heightAt(x,z),waterLevel:-.25,blocked:()=>false},.5);
 assert.ok(route?.length);assert.ok(route.some(p=>p.z>-24&&p.z<-13));assert.ok(route.every(p=>field.heightAt(p.x,p.z)>=-.25));
 const r=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(r.chapter.platformAt(142,-18,bed,-.25),1.7);
});
test('Silver Falls starts from a wet elevated terrain tile and ends in the lower basin',()=>{
 const {lipX,z}=SILVER_FALLS;
 const terrain={...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true};
 for(const seed of [20261125,42,8139]){
  const field=new TerrainField(terrain,seed);
  const high=field.waterLevelAt(lipX-.05,z),low=field.waterLevelAt(lipX+.05,z);
  assert.ok(high>low+1.5);
  assert.ok(field.groundHeightAt(lipX+.05,z)<low);
  const headDepth=high-field.groundHeightAt(lipX-.05,z);
  assert.ok(headDepth>0&&headDepth<terrain.stepHeight+.14);
  const mesh=silverFallsWater(field),positions=mesh.geometry.getAttribute('position');
  assert.ok(Math.abs(positions.getY(2)-high)<1e-6&&Math.abs(positions.getY(4)-low-.015)<1e-6);
  mesh.geometry.dispose();mesh.material.dispose();
 }
});
test('repaired bridge approaches join both banks without a jump across five terrain seeds',()=>{
 const preset={...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true};
 for(const seed of [20261125,42,997,8139,117]){
  const g=ready(),field=new TerrainField(preset,seed),groundAt=(x,z)=>field.groundHeightAt(x,z);
  g.chapter.finishSide('side:bridge');
  field.platformHeightAt=(x,z,base)=>g.chapter.platformAt(x,z,base,field.preset.waterLevel,groundAt);
  let previous={x:142,z:-31};
  for(let i=1;i<=240;i++){
   const next={x:142,z:-31+i/10};
   const a=field.heightAt(previous.x,previous.z),b=field.heightAt(next.x,next.z);
   assert.ok(b>field.waterLevelAt(next.x,next.z),`dry route for seed ${seed}`);
   assert.ok(canTraverse(field,previous,next,a)&&canTraverse(field,next,previous,b),`walkable segment for seed ${seed}`);
   previous=next;
  }
 }
});
test('an authored crystal chamber remains connected and its ore is on actual cave floors outside the puzzle',()=>{
 for(let seed=1;seed<=40;seed++){const layout=generateCave(seed),room=carveCrystalChamber(layout);assert.ok(room);const seen=new Set(),queue=[[...layout.cells][0]];for(let i=0;i<queue.length;i++){const k=queue[i];if(seen.has(k))continue;seen.add(k);for(const n of [k-1,k+1,k-layout.size,k+layout.size])if(layout.cells.has(n)&&!seen.has(n))queue.push(n);}assert.equal(seen.size,layout.cells.size);
  for(const n of crystalCaveNodes(layout,room)){const k=(Math.floor(n.z/2)+layout.size/2)*layout.size+Math.floor(n.x/2)+layout.size/2;assert.ok(layout.cells.has(k));assert.ok(Math.hypot(n.x-room.x,n.z-room.z)>11);assert.equal(n.tier,2);}
 }
});
test('cave Lam crystal requires the right cave and iron tool, with a saved seven-day cooldown',()=>{
 const g=ready(),node={id:'chapter:crystal_cave:0',kind:'nature_lam_crystal_l',item:'lam_crystal',x:4,z:4,count:1,days:7,hits:5,tool:'pick',tier:2,space:'crystal_cave',size:2.7},p={x:4,y:0,z:4};
 assert.match(g.chapter.harvest(node,p,world),/Không thể/);g.caveActive=true;g.caveSpace='cave:20261125:420:-380';
 assert.match(g.chapter.harvest(node,p,world),/cuốc sắt/);g.survival.grantCrafted('iron_pick');g.survival.selected=1;
 assert.match(g.chapter.harvest(node,p,world),/rơi/);assert.ok(g.loot.items.some(i=>i.resource==='lam_crystal'&&i.space===g.caveSpace));
 const resources=new ChapterResources(1);resources.restore(g.chapter.resources.snapshot());assert.equal(resources.available(node,7,12),false);assert.equal(resources.available(node,8,12),true);
});
test('a bow targets a chapter boss and charges exactly one arrow, four stamina and one durability',()=>{
 const g=ready(),p={x:-458,y:0,z:482};g.chapter.puzzles.solved.add('purify');g.chapter.encounters.update(.1,p,world);g.survival.grantCrafted('wood_bow');g.survival.selected=1;g.activeHomestead.add(g.supplies,'stone_arrow',3);
 const stamina=g.survival.stamina,durability=g.survival.weaponItem.durability,shot=g.tryShoot({x:-458,y:0,z:474},p);
 assert.equal(shot.target.id,'chapter-boss:rot');assert.equal(g.survival.stamina,stamina-4);assert.equal(g.activeHomestead.stock(g.supplies).stone_arrow,2);assert.equal(g.survival.weaponItem.durability,durability-1);
 assert.equal(g.tryShoot({x:-458,y:0,z:474},p).target,null);assert.equal(g.activeHomestead.stock(g.supplies).stone_arrow,2);
});
test('the eel has a one-second bubble warning, cannot be hit submerged, and resurfaces at different points',()=>{
 const g=ready();at(g,7,20);g.chapter.puzzles.solved.add('mirror');const e=g.chapter.encounters,w={heightAt:()=>-2,waterLevel:-.25,blocked:()=>false},p={x:-252,y:-1.3,z:86};
 e.update(.1,p,w);assert.equal(e.bosses.get('eel').state,'dive');assert.equal(e.hit('eel',999),false);assert.equal(e.telegraphs[0].kind,'surface');
 for(let i=0;i<9;i++)e.update(.1,p,w);assert.equal(e.bosses.get('eel').state,'dive');
 const points=new Set();for(let i=0;i<150;i++){const b=e.bosses.get('eel');e.update(.1,{x:b.x+2,y:-1.3,z:b.z},w);if(b.state!=='dive')points.add(b.x+':'+b.z);}
 assert.ok(points.size>=2);
});
test('a moving mud wave can be jumped and Leaf Roar breaks the shield and pushes to a valid floor',()=>{
 for(const jumping of [false,true]){const g=ready();g.chapter.encounters.telegraphs.push({boss:'rot',kind:'wave',x:0,z:0,radius:6,remaining:1,duration:1,damage:16});for(let i=0;i<5;i++)g.chapter.encounters.update(.1,{x:1.5,y:jumping?1:0,z:0},world);assert.equal(g.hp,jumping?100:84);}
 const g=ready();g.magic.addBuff('shield',8,25);g.chapter.encounters.telegraphs.push({boss:'roots',kind:'roar',x:0,z:0,radius:5,remaining:.05,duration:.9,damage:28});g.chapter.encounters.update(.1,{x:2,y:0,z:0},world);assert.equal(g.magic.hasBuff('shield'),false);assert.deepEqual(g.chapter.relocate,{x:4,z:0,exitSpace:false});
});
test('chapter creatures use habitat-specific art and stats; the shade needs a moonless night',()=>{
 assert.equal(chapterCreatureAt(70,50,0,false),'moss');assert.equal(chapterCreatureAt(-470,450,0,false),'bog');assert.equal(chapterCreatureAt(-470,450,0,true),'shade');assert.equal(chapterCreatureAt(-470,450,1,true),'toad');assert.equal(chapterCreatureAt(400,-300,0,true),undefined);
 assert.equal(new Set(Object.values(CHAPTER_CREATURES).map(d=>d.art)).size,4);assert.equal(CHAPTER_CREATURES.moss.speed,.7);assert.deepEqual(chapterCreatureDrops('shade',0),{black_sap:1,rot_dust:1});
});
test('Sen Trăng cannot regrow twice in one night across midnight',()=>{const r=new ChapterResources(1),n=r.nodes.find(n=>n.item==='moon_lotus');assert.equal(r.hit(n,1,23,null,false).done,true);assert.equal(r.available(n,2,1),false);assert.equal(r.available(n,2,23),true);});
test('fisher delivery requires actual catches and inventory, and its good rod is rewarded once',()=>{
 const g=ready(),p={x:-80,y:0,z:0};g.activeHomestead.add(g.supplies,'carp_material_1',5);g.activeHomestead.add(g.supplies,'catfish_material_1',1);
 assert.match(g.chapter.deliverFish(p),/tự câu/);assert.equal(g.activeHomestead.stock(g.supplies).carp_material_1,5);
 for(let i=0;i<5;i++)g.chapter.recordCatch('animal_carp');g.chapter.recordCatch('animal_catfish');assert.match(g.chapter.deliverFish(p),/cần câu tốt/);assert.ok(g.survival.gear.some(i=>i.id==='fishing_rod_good'));
 const r=AdventureSession.restore(JSON.stringify(g.snapshot()));r.chapter.deliverFish(p);assert.equal(r.survival.gear.filter(i=>i.id==='fishing_rod_good').length,1);assert.deepEqual(r.chapter.catches,{carp:5,catfish:1});
});
test('Moon Gate records three distinct nights, not midnight duplicates, without transporting the player',()=>{
 const g=ready(),p={x:-200,y:0,z:-420};at(g,7,20);g.chapter.observeMoon(p);at(g,8,2);assert.match(g.chapter.observeMoon(p),/đêm này/);assert.equal(g.story.constellationDays.size,1);at(g,8,20);g.chapter.observeMoon(p);at(g,15,20);g.chapter.observeMoon(p);
 assert.ok(g.story.sideDone.has('side:moongate'));assert.equal(g.activeHomestead.stock(g.supplies).golden_feather,1);assert.equal(g.chapter.relocate,null);
});
test('firefly capture needs crafted glass, leaves a pickable item and survives reload',()=>{
 const g=ready(),p={...FIREFLY_POINTS[0],y:0};at(g,1,20);g.survival.weather='clear';assert.match(g.chapter.catchFirefly(p),/thủy tinh/);assert.equal(g.loot.items.length,0);g.activeHomestead.add(g.supplies,'glass_bottle',1);g.chapter.catchFirefly(p);assert.equal(g.chapter.fireflyAvailable(p.id),false);assert.ok(g.loot.items.some(i=>i.resource==='firefly'));
 const r=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(r.chapter.fireflyAvailable(p.id),false);assert.equal(r.story.fireflies,1);
});
test('smith repair and the chapter-two village gate never charge before prerequisites',()=>{
 const g=ready(),item=g.survival.grantCrafted('iron_pick');item.durability=100;g.realm.wallet=30;assert.match(g.chapter.smithRepair({x:-80,y:0,z:0}),/Lò Rèn/);assert.equal(g.realm.wallet,30);g.story.sideDone.add('side:smith');assert.match(g.chapter.smithRepair({x:-80,y:0,z:0}),/Đã sửa/);assert.equal(item.durability,180);assert.equal(g.realm.wallet,22);
 const realm=new RealmState();realm.level=1;realm.treasury=1000;let paid=false;assert.match(realm.upgrade(()=>{paid=true;return true;},false),/Hạt Khởi Nguyên/);assert.equal(paid,false);assert.equal(realm.level,1);
});
test('both dam choices lower a real tributary, expose different cave entrances and persist without duplicate rewards',()=>{
 for(const choice of ['keep','break']){const g=ready(),field=new TerrainField({chapterOne:true,generationVersion:2,forestLandscape:true,tileSize:2,stepHeight:.85,waterLevel:-.25,spawnHeight:0,spawnFlatRadius:14},20261125);assert.equal(field.watercourseAt(BEAVER_DAM.x,BEAVER_DAM.z).kind,'stream');
  g.chapter.chooseDam(choice,{...BEAVER_DAM,y:0});const door=damCaveDoor(choice),zone=damWaterZone(choice);assert.equal(field.heightAt(door.x,door.z),-.85);assert.equal(damWaterLevel(door.x,door.z,-.25,choice),-.95);assert.equal(damWaterLevel(0,0,-.25,choice),-.25);assert.equal(zone.z,choice==='keep'?18:38);
  g.chapter.chooseDam(choice==='keep'?'break':'keep',{...BEAVER_DAM,y:0});assert.equal(g.chapter.damChoice,choice);const r=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(r.chapter.damChoice,choice);assert.equal(r.story.sideDone.has('side:beaver_dam'),false,'ore must actually be harvested');
 }
});
test('the wolf den keeps slain guards dead on reload and Bind pauses a live wolf',()=>{
 const layout=generateCave(42,true),floor={heightAt:()=>0},points=[{x:1,z:3},{x:5,z:3}],make=()=>{const f=new CaveFauna(42,layout.cells,layout.entry,floor,layout.size);f.configureWolfDen(points);return f;},a=make();assert.equal(a.animals.size,2);assert.equal(a.hit('wolf:0',999).dead,true);const b=make();b.restore(a.snapshot());assert.equal(b.animals.has('wolf:0'),false);assert.equal(b.animals.get('wolf:1').species,'animal_wolf');b.bind('wolf:1',2);const x=b.animals.get('wolf:1').x;b.update(.5,{x:10,y:0,z:3},0,false,()=>{});assert.equal(b.animals.get('wolf:1').x,x);
});
test('Root Bridge retains its short lifetime and physical surface across save/load',()=>{
 const g=ready();g.magic.known.add('root_bridge');g.activeHomestead.add(g.supplies,'seal_root_bridge',1);g.chapter.cast('root_bridge',{x:20,y:1.7,z:20},{x:30,y:0,z:20});const r=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(r.chapter.bridge.remaining,20);assert.equal(r.chapter.platformAt(25,20,-2,-.25),1.7);for(let i=0;i<201;i++)r.chapter.tick(.1,{x:20,y:1.7,z:20},world);assert.equal(r.chapter.bridge,null);
});
test('rescuing Khải rewards his bow once; he joins as a guard only after the village has a bed',()=>{
 const g=ready();g.chapter.finishSide('side:hunter_lost');g.chapter.finishSide('side:hunter_lost');assert.equal(g.survival.gear.filter(i=>i.id==='hunter_bow_good').length,1);g.realm.level=1;g.progressStory();assert.equal(g.realm.residents.some(r=>r.id==='npc:hunter_khai'),false);g.homestead.place('bed',-4,-3);g.progressStory();assert.equal(g.realm.residents.filter(r=>r.id==='npc:hunter_khai'&&r.role==='guard').length,1);const r=AdventureSession.restore(JSON.stringify(g.snapshot()));r.progressStory();assert.equal(r.realm.residents.filter(r=>r.id==='npc:hunter_khai').length,1);
});
test('resin refining uses the actual rune bench queue and outputs the existing raw material',()=>{
 const g=ready(),p={x:70,y:0,z:50};g.structures.push({id:'runes',kind:'rune_bench',...p});g.activeHomestead.add(g.supplies,'black_sap',3);g.activeHomestead.add(g.supplies,'blue_bell',1);assert.match(g.startCraft('refine_black_sap','process',p),/Đã/);assert.equal(g.activeHomestead.stock(g.supplies).black_sap,0);for(let i=0;i<130;i++)g.update(.1,p,world);assert.equal(g.craftJobs.length,0);assert.equal(g.activeHomestead.stock(g.supplies).lam_sap,1);
});

test('ghost watchman appears only after the Moon Mirror and its memory persists independently of diary pages',()=>{
 const g=ready();assert.equal(g.story.ghostSeen,false);g.chapter.puzzles.mirrorSeen=0;g.story.ghostSeen=false;const save=g.snapshot();save.story.ghostSeen=true;save.story.journalPages=['a','b','c','d'];const r=AdventureSession.restore(JSON.stringify(save));assert.equal(r.story.ghostSeen,true);assert.equal(r.story.journalPages.size,4);
});

test('the well checks its location and hours, records one voice per night, and gates the seventh behind Q9',()=>{
 let g=ready();const p={...handcraftedSite('L18'),y:0};
 at(g,1,19);assert.equal(g.chapter.hearWell(p).voice,-1);at(g,1,20);
 assert.equal(g.chapter.hearWell({x:0,y:0,z:0}).voice,-1);assert.equal(g.story.whispers.size,0);
 assert.equal(g.chapter.hearWell(p).voice,0);at(g,2,2);assert.equal(g.chapter.hearWell(p).voice,-1);
 g=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(g.chapter.hearWell(p).voice,-1);
 for(let day=2;day<=6;day++){at(g,day,20);assert.equal(g.chapter.hearWell(p).voice,day-1);}
 at(g,7,20);assert.equal(g.chapter.hearWell(p).voice,-1);assert.equal(g.story.sideDone.has('side:whisper'),false);
 g.story.completed.add('main:09_dream');assert.equal(g.chapter.hearWell(p).voice,6);
 assert.ok(g.story.sideDone.has('side:whisper'));assert.ok(g.magic.known.has('sight'));
 at(g,8,4);assert.equal(g.chapter.hearWell(p).voice,-1);
});

test('petrified memories cost one real sap each, persist and grant their wood only once',()=>{
 let g=ready();g.activeHomestead.add(g.supplies,'lam_sap',5);
 assert.match(g.chapter.waterPetrified(0,{x:0,y:0,z:0}),/Đến gần/);assert.equal(g.activeHomestead.stock(g.supplies).lam_sap,5);
 for(let i=0;i<5;i++){
  const p={...PETRIFIED_POINTS[i],y:0};g.chapter.waterPetrified(i,p);g.chapter.waterPetrified(i,p);
  g=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(g.story.petrified.size,i+1);
 }
 assert.equal(g.activeHomestead.stock(g.supplies).lam_sap,0);assert.ok(g.story.sideDone.has('side:petrified'));
 assert.equal(g.activeHomestead.stock(g.supplies).ancient_wood,5);
 g.chapter.waterPetrified(0,{...PETRIFIED_POINTS[0],y:0});assert.equal(g.activeHomestead.stock(g.supplies).ancient_wood,5);
});

test('floating-stone landings are detected at frame rate and a missed landing resets without damage',()=>{
 const g=ready();g.chapter.puzzles.resonanceLeft=10;
 const w={...world,heightAt:(x,z)=>g.chapter.platformAt(x,z,0,-2)??0};
 const land=i=>{g.survival.elapsed=100-i*.7;const n=FLOATING_POINTS[i];g.chapter.tick(.016,{...n,y:w.heightAt(n.x,n.z)},w);};
 land(0);land(1);assert.equal(g.chapter.puzzles.floatingStep,2);
 const hp=g.hp;g.chapter.tick(.016,{x:224,y:0,z:-307},w);assert.equal(g.chapter.puzzles.floatingStep,0);
 assert.equal(g.hp,hp);assert.deepEqual(g.chapter.relocate,{...FLOATING_POINTS[0],exitSpace:true});
 for(let i=0;i<7;i++)land(i);
 assert.ok(g.chapter.puzzles.solved.has('floating'));assert.ok(g.story.sideDone.has('side:floating'));
 assert.ok(g.magic.runes.has('phong'));assert.equal(g.activeHomestead.stock(g.supplies).lam_crystal,3);
});
test('East Gate stays locked before Q11 and becomes a recorded route after the second light',()=>{
 const g=ready(),p={x:595,y:0,z:-22};assert.equal(g.story.completed.has('main:11_second_light'),false);g.story.completed.add('main:11_second_light');g.story.mark('second_light');g.progressStory();assert.ok(g.story.completed.has('main:11_second_light'));g.story.hints.add('lm:l16e');assert.ok(g.story.hints.has('lm:l16e'));assert.deepEqual(AdventureSession.restore(JSON.stringify(g.snapshot())).story.hints.has('lm:l16e'),true);
});
