import {TOWER_CHEST,TOWER_DIARY_CHEST,TOWER_HEIGHT,TOWER_STEPS,TOWER_SUMMIT,towerHeightAt} from '../src/openworld/watchtower.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {DEFAULT_CHARACTER_PRESET,WORLD_PRESETS} from '../src/openworld/presets.ts';
import {canTraverse} from '../src/openworld/traversal.ts';
import {PURIFY_PILLARS} from '../src/openworld/chapter-gameplay.ts';
import {chapterPouch} from '../src/openworld/chapter-items.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {Puzzles,ARMILLARY_TARGET} from '../src/openworld/puzzles.ts';
import {CHAPTER_BOSSES,ROT_FLOOD,waveFront} from '../src/openworld/chapter-encounters.ts';
import {TUTORIAL_STEPS} from '../src/openworld/tutorial.ts';
const world={heightAt:()=>0,waterLevel:-2,blocked:()=>false};
const point={x:-458,y:0,z:480};
test('Già Lau drops the staff at the player elevation when the bag is full',()=>{
 const g=ready(),p={x:0,y:7.65,z:-560};
 for(const n of [1,2,3])g.story.addShard(n);
 for(const event of ['charter','rot','dream'])g.story.mark(event);
 g.chapter.progressStory();
 assert.ok(g.story.completed.has('main:09_dream'));
 assert.match(g.chapter.claimMotherReward(p),/Thủ Hộ Rễ/);
 g.chapter.encounters.defeated.add('roots');
 g.activeHomestead.add(g.supplies,'wood',9999);
 assert.ok(g.inventorySlotsUsed()>=g.survival.bagCapacity);
 assert.match(g.chapter.claimMotherReward(p),/Túi đồ đã đầy/);
 assert.equal(g.magic.rank,2);
 assert.ok(chapterPouch(g).some(i=>i.id==='origin_seed'));
 const loot=g.loot.items.find(i=>i.gear?.id==='root_staff');
 assert.deepEqual([loot.x,loot.y,loot.z],[p.x,p.y,p.z]);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));
 assert.match(restored.chapter.claimMotherReward(p),/đã trao/);
 assert.equal(restored.loot.items.filter(i=>i.gear?.id==='root_staff').length,1);
});
test('the defeated guardian finishes returning to the Mother Tree and stays returned on reload',()=>{
 const g=ready(),e=g.chapter.encounters,p={x:0,y:0,z:-558};
 g.story.completed.add('main:09_dream');
 g.chapter.puzzles.solved.add('roots');
 e.update(.1,p,world);
 assert.equal(e.hit('roots',600),true);
 assert.equal(e.guardianReturnProgress,0);
 for(let i=0;i<16;i++)e.update(.1,p,world);
 assert.ok(Math.abs(e.guardianReturnProgress-.5)<1e-9);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));
 assert.equal(restored.chapter.encounters.guardianReturnProgress,1);
 assert.equal(restored.chapter.encounters.bosses.has('roots'),false);
});
test('Bind pauses a Root Guardian warning for one second only after it enters phase two',()=>{
 const g=ready(),e=g.chapter.encounters,p={x:0,y:0,z:-558};
 g.story.completed.add('main:09_dream');
 e.update(.1,p,world);
 const b=e.bosses.get('roots');
 b.hp=299;
 assert.equal(e.bind(p,3),false,'shielded');
 g.chapter.puzzles.solved.add('roots');
 b.hp=300;
 assert.equal(e.bind(p,3),false,'at the phase threshold');
 b.hp=299;
 const warning={...p,boss:'roots',kind:'roots',radius:1,remaining:.25,duration:.9,damage:28};
 e.telegraphs.push(warning);
 assert.equal(e.bind(p,3),true);
 for(let i=0;i<9;i++)e.update(.1,p,world);
 assert.equal(warning.remaining,.25);
 for(let i=0;i<4;i++)e.update(.1,p,world);
 assert.equal(e.telegraphs.includes(warning),false);
 assert.ok(g.chapter.effects.some(effect=>effect.id==='root-eruption'));
});
test('the last full-moon night keeps the wolf after midnight and its charge stops before an obstacle',()=>{
 const g=ready(),e=g.chapter.encounters,{x,z}=CHAPTER_BOSSES.wolf;
 const terrain={...world,blocked:(px)=>px>x+3};
 const player={x:x+5,y:0,z};
 g.survival.elapsed=(8*24+1-8)*50;
 e.update(.1,player,terrain);
 const wolf=e.bosses.get('wolf');
 assert.ok(wolf);
 wolf.timer=0;
 e.update(.1,player,terrain);
 const charge=e.telegraphs.find(t=>t.kind==='charge');
 assert.ok(charge.length>0&&charge.length<8);
 const hp=g.hp;
 for(let i=0;i<9;i++)e.update(.1,{...player,z:z+3},terrain);
 assert.ok(wolf.x>x+1&&wolf.x<=x+3);
 assert.equal(g.hp,hp);
 g.survival.elapsed=(8*24+5-8)*50;
 e.update(.1,player,terrain);
 assert.equal(e.bosses.has('wolf'),false);
});
test('the purified core is a separate pickup and old saves retain the granted core',()=>{
 const g=ready(),e=g.chapter.encounters;
 g.chapter.puzzles.solved.add('purify');
 e.update(.1,point,world);
 assert.equal(e.hit('rot',999),true);
 const mask=g.loot.items.find(i=>i.quest==='item_white_mask');
 assert.ok(mask);
 g.pickup(mask,mask.id);
 const hasCore=session=>chapterPouch(session).some(i=>i.id==='rot_core_purified');
 assert.equal(hasCore(g),false);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));
 const core=restored.loot.items.find(i=>i.quest==='rot_core_purified');
 assert.ok(core);
 assert.equal(hasCore(restored),false);
 assert.match(restored.pickup(core,core.id),/Lõi Mục tinh lọc/);
 assert.equal(hasCore(AdventureSession.restore(JSON.stringify(restored.snapshot()))),true);
 const oldSave=g.snapshot();
 oldSave.groundItems=oldSave.groundItems.filter(i=>i.quest!=='rot_core_purified');
 assert.equal(hasCore(AdventureSession.restore(JSON.stringify(oldSave))),true);
});
test('phase two resin flood slows grounded players on the ring and leaves the center dry',()=>{
 const g=ready(),chapter=g.chapter,encounters=chapter.encounters;
 chapter.puzzles.solved.add('purify');
 const center={x:ROT_FLOOD.x,y:0,z:ROT_FLOOD.z};
 const edge={...center,x:center.x+ROT_FLOOD.inner+1};
 chapter.tick(.1,edge,world);
 assert.equal(encounters.rotFloodActive,false);
 encounters.bosses.get('rot').hp=240;
 const stamina=g.survival.stamina;
 chapter.tick(.1,edge,world);
 assert.equal(encounters.rotFloodActive,true);
 assert.equal(chapter.mudRemaining,.3);
 assert.ok(Math.abs(g.survival.stamina-(stamina-.3))<1e-9);
 assert.equal(encounters.rotFloodAt(center,0),false);
 assert.equal(encounters.rotFloodAt({...edge,y:.8},0),false);
 encounters.hit('rot',999);
 assert.equal(encounters.rotFloodActive,false);
});
test('Vua Slime Mục summons each wave, takes double bolt damage below 25 percent and eats arriving slimes',()=>{
 const g=ready(),e=g.chapter.encounters;
 g.magic.runes.add('hoa');g.magic.runes.add('phong');g.chapter.syncProgress();
 assert.ok(g.magic.known.has('bolt'));
 g.chapter.puzzles.solved.add('purify');
 e.update(.1,point,world);
 const b=e.bosses.get('rot');
 b.hp=95;
 e.update(.1,point,world);
 assert.equal(b.phase,3);
 for(const phase of [2,3])assert.equal([...g.creatures.keys()].filter(k=>k.startsWith('slime:chapter:boss:rot:'+phase+':')).length,3);
 e.hit('rot',18,true);
 assert.equal(b.hp,59);
 const food=g.creatures.get('slime:chapter:boss:rot:3:0');
 for(let i=0;i<25;i++)e.advanceRotFeed(food,.1,world);
 assert.equal(food.hp,0);
 assert.equal(b.hp,84);
 assert.equal(e.advanceRotFeed(food,.1,world),false);
 assert.equal(b.hp,84);
});
test('Eel Lord resumes interrupted surfacing and leaves a shard reachable from the final stone',()=>{
 const g=ready(),e=g.chapter.encounters,lake={heightAt:()=>-3.4,waterLevel:-.25,blocked:()=>false};
 const stone={x:-252,y:-.1,z:84};
 g.survival.elapsed=700;
 g.chapter.puzzles.solved.add('mirror');
 e.update(.1,stone,lake);
 const boss=e.bosses.get('eel');
 assert.equal(boss.state,'dive');
 assert.equal(e.hit('eel',999),false);
 g.caveActive=true;
 e.update(.1,stone,lake);
 assert.equal(e.telegraphs.length,0);
 g.caveActive=false;
 for(let i=0;i<12;i++)e.update(.1,stone,lake);
 assert.equal(boss.state,'hunt');
 assert.ok(Math.hypot(boss.x-stone.x,boss.z-stone.z)<4.5);
 assert.equal(e.hit('eel',999),true);
 const loaded=AdventureSession.restore(JSON.stringify(g.snapshot()));
 const shard=loaded.loot.items.find(item=>item.quest==='seal_shard_2');
 assert.ok(shard);
 assert.match(loaded.pickup(stone,shard.id),/Mảnh Ấn/);
 assert.ok(loaded.story.shards.has(2));
});
test('mud wave hits at the expanding front and can be jumped at the local ground height',()=>{
 const terrain={...world,heightAt:()=>3};
 for(const y of [3,3.8]){
  const g=new AdventureSession();
  const wave={boss:'rot',kind:'wave',x:point.x,z:point.z,radius:6,remaining:.75,duration:.75,damage:16};
  g.chapter.encounters.telegraphs.push(wave);
  const player={...point,x:point.x+2.4,y},hp=g.hp;
  g.chapter.encounters.update(.1,player,terrain);
  assert.equal(g.hp,hp);
  g.chapter.encounters.update(.1,player,terrain);
  g.chapter.encounters.update(.1,player,terrain);
  assert.ok(Math.abs(waveFront(wave)-2.4)<1e-9);
  assert.equal(g.hp,y===3?hp-16:hp);
 }
});
test('pillar effects require a successful interaction and use the pillar elevation',()=>{
 const g=new AdventureSession(),pillar=PURIFY_PILLARS[0],p={...pillar,y:5};
 assert.equal(g.chapter.interactPurifyPillar(0,p,2,'burn').accepted,false);
 g.torchRemaining=5;
 assert.equal(g.chapter.interactPurifyPillar(0,{...p,x:p.x+5},2,'burn').accepted,false);
 assert.equal(g.chapter.effects.length,0);
 assert.equal(g.chapter.interactPurifyPillar(0,p,2,'burn').accepted,true);
 assert.equal(g.chapter.interactPurifyPillar(0,p,2,'offer').accepted,false);
 g.activeHomestead.add(g.supplies,'lam_sap',1);
 assert.equal(g.chapter.interactPurifyPillar(0,p,2,'offer').accepted,true);
 assert.deepEqual(g.chapter.effects,[
  {id:'purify',at:{...pillar,y:2}},
  {id:'pillar-light',at:{...pillar,y:2}},
 ]);
});
test('tower stairs have traversable jump segments from dry ground across five terrain seeds',()=>{
 const preset={...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true};
 const {jumpVelocity,gravity}=DEFAULT_CHARACTER_PRESET;
 const peak=jumpVelocity**2/(2*gravity);
 for(const seed of [20261125,42,997,8139,117]){
  const field=new TerrainField(preset,seed);
  field.platformHeightAt=towerHeightAt;
  let from=TOWER_CHEST;
  for(const step of TOWER_STEPS){
   const y=field.heightAt(from.x,from.z);
   assert.ok(y>field.waterLevelAt(from.x,from.z));
   // A .35u tread may be walked with the .48u step allowance; higher approaches allow jumping.
   assert.equal(canTraverse(field,from,step,y+peak),true,`blocked tower approach seed ${seed} to ${step.x},${step.z}`);
   from=step;
  }
 }
});
test('the diary cache requires four pages and drops its reward only once across a reload',()=>{
 const g=new AdventureSession(),chest={...TOWER_DIARY_CHEST,y:2.55};
 assert.match(g.chapter.claimDiaryChest(chest,chest.y),/bốn trang/);
 for(const page of ['a','b','c','d'])g.story.journalPages.add(page);
 assert.match(g.chapter.towerPrompt(chest,chest.y),/Rương Lam Ấn/);
 assert.match(g.chapter.claimDiaryChest(chest,chest.y),/nguyên liệu rơi/);
 const loaded=AdventureSession.restore(JSON.stringify(g.snapshot()));
 const itemCount=loaded.loot.items.length;
 assert.ok(itemCount>0);
 assert.match(loaded.chapter.claimDiaryChest(chest,chest.y),/đã được tìm kiếm/);
 assert.equal(loaded.loot.items.length,itemCount);
});
test('tower signal requires the actual summit height above terrain and persists after reload',()=>{
 const g=new AdventureSession(),ground=12;
 assert.match(g.chapter.lightTowerSignal({...TOWER_SUMMIT,y:ground},ground),/Lên tới đỉnh/);
 assert.equal(g.realm.quests.has('tower:signal'),false);
 const summit={...TOWER_SUMMIT,y:ground+TOWER_HEIGHT};
 assert.match(g.chapter.lightTowerSignal(summit,ground),/200 bước/);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));
 assert.match(restored.chapter.lightTowerSignal(summit,ground),/đã được thắp/);
});
function ready(){const g=new AdventureSession();for(const q of TUTORIAL_STEPS)g.tutorial.mark(q.id);for(const e of ['stele','ember','elder','roof','spirits','circle'])g.story.mark(e);g.house={x:70,y:0,z:50};g.progressStory();return g;}
test('quest drops persist and can be collected even when the ordinary bag is full',()=>{const g=ready(),p={x:-268,y:0,z:-260};g.chapter.puzzles.armillary=[4,5,5];g.chapter.applyPuzzle(g.chapter.puzzles.rotateRing(0),p);assert.equal(g.story.shards.size,0);assert.equal(g.loot.items.length,0);const chest={...TOWER_CHEST,y:0};g.chapter.openTowerCache(chest);g.chapter.openTowerCache(chest);assert.equal(g.loot.items.length,1);const item=g.loot.items.find(i=>i.quest==='seal_shard_1');assert.ok(item);const loaded=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.ok(loaded.loot.items.some(i=>i.quest==='seal_shard_1'));assert.match(loaded.pickup(chest,item.id),/Mảnh Ấn/);assert.ok(loaded.story.shards.has(1));assert.equal(loaded.loot.items.some(i=>i.quest),false);loaded.progressStory();assert.equal(loaded.story.shards.size,1);});
test('Temple boss waits for three purified pillars and a locked aim warning precedes damage',()=>{const g=ready(),e=g.chapter.encounters;e.update(.1,point,world);assert.equal(e.bosses.has('rot'),false);g.chapter.puzzles.solved.add('purify');for(let i=0;i<16;i++)e.update(.1,point,world);assert.ok(e.bosses.has('rot'));assert.ok(e.telegraphs.length);const hp=g.hp;for(let i=0;i<5;i++)e.update(.1,point,world);assert.equal(g.hp,hp);for(let i=0;i<5;i++)e.update(.1,{x:point.x+10,y:0,z:point.z},world);assert.equal(g.hp,hp,'moving clear of locked target avoids damage');});
test('defeating rot boss drops the mask; Q8 waits for actual pickup and cannot reward twice',()=>{const g=ready();g.chapter.puzzles.solved.add('purify');const e=g.chapter.encounters;e.update(.1,point,world);e.hit('rot',1000);assert.ok(e.defeated.has('rot'));assert.equal(g.story.events.has('rot'),false);const item=g.loot.items.find(i=>i.quest==='item_white_mask');g.pickup({...item},item.id);assert.ok(g.story.completed.has('main:08_rot'));const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));restored.chapter.encounters.update(.1,point,world);assert.equal(restored.chapter.encounters.bosses.has('rot'),false);assert.equal(restored.loot.items.some(i=>i.quest==='item_white_mask'),false);});
test('guardian appears after the dream but its leaf shield blocks damage until three lamps are lit; retreat restores health',()=>{const g=ready(),p={x:0,y:0,z:-560},e=g.chapter.encounters;e.update(.1,p,world);assert.equal(e.bosses.size,0);for(const n of [1,2,3])g.chapter.takeShard(n);g.story.mark('dream');g.progressStory();e.update(.1,p,world);assert.ok(e.bosses.has('roots'));assert.equal(e.shielded('roots'),true);assert.equal(e.hit('roots',999),false);assert.equal(e.bosses.get('roots').hp,600);g.chapter.puzzles.solved.add('roots');e.update(.1,p,world);assert.ok(e.bosses.has('roots'));e.hit('roots',20);assert.equal(e.bosses.get('roots').hp,580);e.update(.1,{x:80,y:0,z:-560},world);assert.equal(e.bosses.get('roots').hp,600);});
test('dream requires all shards, circle and full moon night, and snapshots preserve the return location',()=>{const g=ready(),p={x:-18,y:0,z:-172};for(const n of [1,2,3])g.chapter.takeShard(n);assert.match(g.chapter.enterDream(p),/trăng tròn/);g.survival.elapsed=7800;assert.equal(g.survival.day,7);assert.equal(g.survival.hour,20);assert.match(g.chapter.enterDream(p),/ký ức/);assert.equal(g.itemSpace,'memory:roots');g.chapter.tick(.1,{x:3,y:0,z:7},world);const r=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(r.story.dream.active,true);assert.deepEqual(r.story.dream.local,[3,7]);assert.deepEqual(r.story.dream.returned,[-18,-172]);r.chapter.leaveDream(false);assert.equal(r.story.events.has('dream'),false);assert.deepEqual(r.chapter.relocate,{x:-18,z:-172,exitSpace:true});assert.equal(r.story.shards.size,3);});
test('memory timeout cannot overwrite the outdoor saved position or complete Q9',()=>{const g=ready();for(const n of [1,2,3])g.chapter.takeShard(n);g.position=[-18,-172];g.survival.elapsed=7800;g.chapter.enterDream({x:-18,y:0,z:-172});g.story.dream.remaining=.05;g.update(.1,{x:12,y:0,z:-8},world);assert.equal(g.story.dream.active,false);assert.deepEqual(g.position,[-18,-172]);assert.equal(g.story.events.has('dream'),false);});
test('Origin Seed requires three actual Gọi Mầm casts on different days across a reload',()=>{
 const g=ready();
 for(const n of [1,2,3])g.chapter.takeShard(n);
 g.story.mark('dream');g.story.mark('heart');g.realm.level=1;
 g.realm.residents=[{id:'a',name:'A',role:'farmer'},{id:'b',name:'B',role:'farmer'}];
 g.structures.push({id:'far-pillar',kind:'rune_pillar',x:150,y:0,z:150},{id:'near-pillar',kind:'rune_pillar',x:70,y:0,z:50});
 g.progressStory();const p={x:73,y:0,z:50};
 assert.match(g.chapter.plantOrigin(p,world),/Đã gieo/);
 const seals=g.activeHomestead.stock(g.supplies).seal_grow;
 g.magic.mana=g.magic.maxMana;
 g.chapter.cast('grow',p,p,'seal');
 assert.deepEqual(g.story.plant.wateredDays,[1]);
 g.magic.cooldowns.grow=0;
 g.chapter.cast('grow',p,p,'seal');
 assert.equal(g.activeHomestead.stock(g.supplies).seal_grow,seals-1);
 const loaded=AdventureSession.restore(JSON.stringify(g.snapshot()));
 for(const [day,elapsed] of [[2,1200],[3,2400]]){
   loaded.survival.elapsed=elapsed;
   loaded.magic.mana=loaded.magic.maxMana;
   loaded.magic.cooldowns.grow=0;
   loaded.chapter.cast('grow',p,p,'seal');
   assert.equal(loaded.story.plant.wateredDays.at(-1),day);
 }
 loaded.chapter.tick(.1,p,world);
 assert.equal(loaded.story.plant.awake,false);
 loaded.survival.setTimeOfDay(22);
 loaded.chapter.tick(.1,p,world);
 assert.ok(loaded.story.plant.awake);
 assert.ok(loaded.story.completed.has('main:11_second_light'));
 assert.ok(loaded.chapter.safeAt(73,50));
 assert.ok(loaded.magic.known.has('gate'));
 assert.equal(loaded.realm.level,2);
});
