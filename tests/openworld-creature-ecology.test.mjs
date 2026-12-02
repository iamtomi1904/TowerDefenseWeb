import test from 'node:test';
import assert from 'node:assert/strict';
import {slimeQuota,isPopulationSlimeId,Wildlife} from '../src/openworld/wildlife.ts';
import {RINGS} from '../src/openworld/difficulty.ts';
import {chapterCreatureVisible} from '../src/openworld/chapter-creatures.ts';
import {ChapterMudTrails} from '../src/openworld/chapter-mud-trails.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {newMoonNight,fullMoonNight} from '../src/openworld/magic.ts';

test('population quotas match ring density and the moon/village multipliers without affecting the safe ring',()=>{
 for(const ring of RINGS)for(const night of [false,true])for(const village of [false,true]){
  let count=0;for(let hash=0;hash<10000;hash++)count+=slimeQuota(hash,ring.density,night,village);
  assert.ok(Math.abs(count/10000-ring.density*(night?1.5:1)*(village?1.3:1))<.00011);
 }
 const world={heightAt:()=>1,waterLevel:-1,blocked:()=>false,visibleAt:()=>true},w=new Wildlife(9);
 for(let frame=0;frame<9;frame++)w.streamSlimes({x:800,z:800},world,1,new Set(),()=>false,[],{newMoonNight:true,balance:50});
 assert.equal(w.slimes.size,0);
});

test('all population copy IDs retain their death cooldown through a world save',()=>{
 const g=new AdventureSession();for(const suffix of ['',':extra',':extra2',':extra3']){
  const id='slime:-22:15'+suffix;assert.ok(isPopulationSlimeId(id));g.killed.add(id);g.slimeRespawns.set(id,4);
 }
 assert.equal(isPopulationSlimeId('slime:chapter:rot:add'),false);
 const saved=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.deepEqual(saved.slimeRespawns,g.slimeRespawns);
});

test('the authored swamp population keeps seven bog slimes, three toads and four moonless shades with cooldowns',()=>{
 const world={heightAt:()=>1,waterLevel:-1,blocked:()=>false},player={x:-350,z:450},w=new Wildlife(9),killed=new Set();
 for(let frame=0;frame<28;frame++)w.streamSwampResident(player,world,1,killed,()=>false,true);
 assert.deepEqual(['bog','toad','shade'].map(kind=>[...w.slimes.values()].filter(m=>m.variant===kind).length),[7,3,4]);
 const victim='slime:-703:0';w.slimes.delete(victim);killed.add(victim);w.slimeRespawns.set(victim,4);
 for(let frame=0;frame<28;frame++)w.streamSwampResident(player,world,3,killed,()=>false,true);
 assert.equal(w.slimes.has(victim),false);
 for(let frame=0;frame<28;frame++)w.streamSwampResident(player,world,4,killed,()=>false,true);
 assert.equal(w.slimes.has(victim),true);
 const daylight=new Wildlife(9);for(let frame=0;frame<28;frame++)daylight.streamSwampResident(player,world,1,new Set(),()=>false,false);
 assert.equal(daylight.slimes.size,10);
 const visible=new Wildlife(9);for(let frame=0;frame<28;frame++)visible.streamSwampResident(player,{...world,visibleAt:()=>true},1,new Set(),()=>false,true);
 assert.equal(visible.slimes.size,0);
});

test('bog footprints survive save, slow only on the same floor and expire in simulation time',()=>{
 const mud=new ChapterMudTrails(),p={x:2,y:1,z:3};mud.deposit(p);mud.deposit({...p,x:2.4});assert.equal(mud.patches.length,1);
 assert.equal(mud.tick(0,p),true);assert.equal(mud.tick(0,{...p,y:4}),false);
 const g=new AdventureSession();g.chapter.mudTrails.restore(mud.snapshot());g.chapter.mudRemaining=3;
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(restored.chapter.mudTrails.tick(0,p),true);assert.equal(restored.chapter.mudRemaining,3);
 assert.equal(restored.chapter.mudTrails.tick(6,p),false);
 mud.restore([{...p,remaining:99},{...p,remaining:2,x:Infinity}]);assert.equal(mud.patches.length,0);
});

test('Rot shades vanish by day, reveal within four steps of fog and remain visible outside fog or under Blue Light',()=>{
 assert.equal(chapterCreatureVisible('shade',false,true,false,1),false);
 assert.equal(chapterCreatureVisible('shade',true,true,false,5),false);
 assert.equal(chapterCreatureVisible('shade',true,true,false,4),true);
 assert.equal(chapterCreatureVisible('shade',true,false,false,5),true);
 assert.equal(chapterCreatureVisible('shade',true,true,true,5),true);
 assert.equal(chapterCreatureVisible('shade',true,true,true,6.1),false);
 assert.equal(chapterCreatureVisible('bog',false,true,false,8),true);
 const g=new AdventureSession();g.story.plant={x:70,z:50,plantedDay:1,wateredDays:[1,2,3],awake:true};assert.equal(g.chapter.safeAt(114,50),true);assert.equal(g.chapter.safeAt(116,50),false);
 const fresh=new AdventureSession();for(const [x,z]of [[-80,0],[70,50],[40,-90]])assert.equal(fresh.chapter.safeAt(x,z),true);
});

test('moonless and full-moon creatures share one night across midnight without overlapping',()=>{
 assert.equal(newMoonNight(3,1),true);assert.equal(newMoonNight(3,20),false);
 assert.equal(fullMoonNight(9,1),true);assert.equal(newMoonNight(9,1),false);
 assert.equal(newMoonNight(9,20),true);assert.equal(fullMoonNight(9,20),false);
 for(let day=1;day<=17;day++)for(const hour of [0,4,5,12,19,23])assert.equal(newMoonNight(day,hour)&&fullMoonNight(day,hour),false);
 const g=new AdventureSession();g.survival.elapsed=2050;
 assert.equal(g.survival.day,3);assert.equal(g.survival.hour,1);assert.equal(g.newMoonNight,true);
 g.survival.elapsed=9250;assert.equal(g.survival.day,9);assert.equal(g.newMoonNight,false);
});
