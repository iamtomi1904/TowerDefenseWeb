import {fallsTerrainLevel} from '../src/openworld/chapter-waterworks.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {HANDCRAFTED_SITES,STORY_ROADS,handcraftedSite,storyVegetation,storyRoadPoint} from '../src/openworld/handcrafted-sites.ts';
import {findRoad} from '../src/openworld/roads.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {StoryQuests,MagicState,moonPhase} from '../src/openworld/story-quests.ts';
import {TUTORIAL_STEPS} from '../src/openworld/tutorial.ts';
import {Exploration} from '../src/openworld/exploration.ts';
import {WorldPropGenerator} from '../src/openworld/world-generation.ts';
import {originForestRules} from '../src/openworld/forest.ts';
import {worldSites} from '../src/openworld/world-sites.ts';
import {caveSites} from '../src/openworld/cave-sites.ts';
import {LandmarkField} from '../src/openworld/landmarks.ts';
import {storySiteConflict} from '../src/openworld/handcrafted-sites.ts';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2,chapterOne:true};
const field=new TerrainField(preset,20261125);
const finishTutorial=g=>TUTORIAL_STEPS.forEach(s=>g.tutorial.mark(s.id));
test('v4 has 26 unique locations for 21 main landmarks and subpoints, with stable canonical coordinates',()=>{
 assert.equal(HANDCRAFTED_SITES.length,26);assert.equal(new Set(HANDCRAFTED_SITES.map(s=>s.id)).size,26);
 for(const s of HANDCRAFTED_SITES)assert.match(s.id,/^lm:[a-z0-9]+$/);
 assert.deepEqual([handcraftedSite('L17').x,handcraftedSite('L17').z],[40,-90]);
 assert.deepEqual([handcraftedSite('L12b').x,handcraftedSite('L12b').z],[420,-380]);
 for(const edge of STORY_ROADS)for(const code of edge)assert.ok(handcraftedSite(code));
});
test('land platforms are flat and dry, with the existing beacon and original town preserved',()=>{
 for(const s of HANDCRAFTED_SITES.filter(s=>s.flatRadius>0)){const y=field.heightAt(s.x,s.z);assert.ok(y>preset.waterLevel,s.code);for(let i=0;i<8;i++){const a=i*Math.PI/4,r=s.flatRadius*.65;assert.equal(field.heightAt(s.x+Math.cos(a)*r,s.z+Math.sin(a)*r),y,s.code);}}
 const raw=new TerrainField({...preset,chapterOne:false},20261125);for(const [x,z]of [[0,0],[16,-8],[-80,0]])assert.equal(field.heightAt(x,z),raw.heightAt(x,z));
 assert.equal(field.heightAt(70,50),0);
});
test('lake has a submerged basin and dry central island; bridge does not dam existing rivers and waterfall leaves its outer region unchanged',()=>{
 const lake=handcraftedSite('L08');assert.ok(field.heightAt(lake.x,lake.z)>preset.waterLevel);
 assert.ok(field.heightAt(lake.x+20,lake.z)<preset.waterLevel-2);
 const raw=new TerrainField({...preset,chapterOne:false},20261125);
 const bridge=handcraftedSite('L09'),falls=handcraftedSite('L11');
 for(const dx of [-4,0,4])assert.equal(field.heightAt(bridge.x+dx,bridge.z),raw.heightAt(bridge.x+dx,bridge.z));
 for(const dz of [-72,72])for(const dx of [-4,0,4])assert.equal(fallsTerrainLevel(falls.x+dx,falls.z+dz,0,preset.waterLevel,preset.stepHeight),undefined);
});
test('mountain cave shares its raised mountain and biome overrides retain normalized weights',()=>{
 assert.equal(field.heightAt(380,-360),field.heightAt(420,-380));
 for(const [code,biome]of [['L12','highland'],['L13','wetland'],['L16N','taiga']]){const s=handcraftedSite(code),b=field.biomeAt(s.x,s.z);assert.equal(b.id,biome);assert.ok(Math.abs(Object.values(b.blend).reduce((a,b)=>a+b,0)-1)<1e-9);}
 const swamp=field.habitatAt(-470,450);assert.equal(swamp.biome,'wetland');assert.ok(swamp.moisture>=.8);assert.equal(field.habitatAt(80,-630).biome,'taiga');assert.ok(field.habitatAt(80,-630).temperature<.3);
});
test('all twelve authored road links reach land or the lake shore without swimming across the basin',()=>{
 const world={heightAt:(x,z)=>field.roadHeightAt(x,z),waterLevel:preset.waterLevel};
 for(const [a,b]of STORY_ROADS){const route=findRoad(storyRoadPoint(a),storyRoadPoint(b),world);assert.ok(route?.length,a+' → '+b);for(const p of route)assert.ok(world.heightAt(p.x,p.z)>=preset.waterLevel-1);}
 assert.ok(Math.hypot(storyRoadPoint('L08').x-handcraftedSite('L08').x,storyRoadPoint('L08').z-handcraftedSite('L08').z)>40);
});
test('saved homes and farms override authored foundations, including when passed to another worker field',()=>{
 const saved=[{x:70,z:50,y:5.1,radius:8},{x:-200,z:-420,y:2.55,radius:1.6}];const a=new TerrainField(preset,20261125,saved),b=new TerrainField(JSON.parse(JSON.stringify(a.preset)),a.seed,JSON.parse(JSON.stringify(a.foundations)));
 for(const p of saved){assert.equal(a.heightAt(p.x,p.z),p.y);assert.equal(b.heightAt(p.x,p.z),p.y);}assert.equal(a.foundations.length,saved.length);
 for(const s of HANDCRAFTED_SITES)assert.equal(a.heightAt(s.x,s.z),b.heightAt(s.x,s.z),s.code);
});
test('natural resources respect hard clearings and fade at their edges, including worker generation',()=>{
 assert.equal(storyVegetation(40,-90),0);assert.equal(storyVegetation(40+28,-90),1);assert.ok(storyVegetation(40+22,-90)>0&&storyVegetation(40+22,-90)<1);
 const generator=new WorldPropGenerator(20261125,field,originForestRules());for(const p of generator.generateChunk(1,-3,32))assert.ok(storyVegetation(p.x,p.z)>0,p.id);
});
test('early story events wait for the tutorial, then complete in order with no repeat rewards',()=>{
 const g=new AdventureSession();g.story.mark('elder');g.story.mark('ember');g.story.mark('stele');g.house={x:500,y:0,z:0};g.progressStory();assert.equal(g.story.completed.size,0);assert.equal(g.realm.wallet,0);
 finishTutorial(g);assert.deepEqual(g.progressStory(),['main:01_ember','main:02_village','main:03_roof']);assert.equal(g.realm.wallet,20);assert.equal(g.realm.reputation,5);assert.ok(g.magic.runes.has('hoa'));g.progressStory();assert.equal(g.realm.wallet,20);assert.equal(g.realm.reputation,5);
 const r=AdventureSession.restore(JSON.stringify(g.snapshot()));r.progressStory();assert.equal(r.realm.wallet,20);assert.equal(r.realm.reputation,5);assert.equal(r.story.completed.size,3);
});
test('ember requires both reading the stele and touching the fire, and an elder conversation alone cannot skip it',()=>{
 const g=new AdventureSession();finishTutorial(g);g.story.mark('elder');g.story.mark('ember');g.progressStory();assert.equal(g.story.completed.size,0);g.story.mark('stele');g.progressStory();assert.equal(g.story.completed.size,2);assert.equal(g.realm.wallet,0);
});
test('legacy saves gain story state without changing their inventory, homes, gear, exploration or clock',()=>{
 const g=new AdventureSession();g.supplies.wood=21;g.house={x:70,y:3.4,z:50};g.survival.grantCrafted('rough_axe');g.exploration.reveal(90,50);const old=g.snapshot();delete old.story;delete old.magic;delete old.storyVersion;
 const r=AdventureSession.restore(JSON.stringify(old));assert.equal(r.story.migrated,true);assert.deepEqual(r.supplies,old.supplies);assert.deepEqual(r.house,old.house);assert.deepEqual(r.survival.snapshot(),old.survival);assert.deepEqual(r.exploration.snapshot(),old.explored);assert.equal(r.story.completed.size,0);
});
test('story discoveries persist independently of fog and undiscovered landmarks are absent from map POIs',()=>{
 const story=new StoryQuests();assert.equal(story.discovered.size,0);assert.ok(story.discover(0,0).some(s=>s.code==='L01'));assert.equal(story.discover(0,0).length,0);assert.ok(!story.discovered.has('lm:l15'));const r=new StoryQuests();r.restore(story.snapshot());assert.deepEqual(r.snapshot(),story.snapshot());
 const map=new Exploration();map.discover({id:'lm:l01',x:0,z:0,label:'Đèn Hiệu Khởi Nguyên',kind:'landmark'});const restored=new Exploration();restored.restore(map.snapshot());assert.equal(restored.poi.size,1);assert.equal(restored.poi.get('lm:l01').kind,'landmark');
});
test('invalid story completion order cannot grant a later quest or unlock arbitrary runes',()=>{
 const s=new StoryQuests();s.restore({version:1,events:['roof','unknown'],completed:['main:03_roof'],discovered:['lm:unknown']});assert.equal(s.completed.size,0);assert.equal(s.discovered.size,0);
 const m=new MagicState();m.restore({version:1,mana:Infinity,runes:['hu','phong','not_a_rune']});assert.equal(m.mana,50);assert.deepEqual([...m.runes],['phong']);
});
test('mana waits for ember, doubles at beacon, remains bounded and moon cycles every eight days',()=>{
 const m=new MagicState();m.mana=0;m.tick(.1,false,true,false);assert.equal(m.mana,0);m.tick(.1,true,false,false);assert.equal(m.mana,.05);m.tick(.1,true,true,false);assert.ok(Math.abs(m.mana-.15)<1e-9);m.mana=49.99;m.tick(.1,true,true,true);assert.equal(m.mana,50);assert.equal(moonPhase(4),1);assert.equal(moonPhase(12),1);assert.equal(moonPhase(1),moonPhase(9));
});
test('procedural ruins, camps, wells and new caves stay outside story sites; authored cave doors remain available',()=>{
 const landmarks=new LandmarkField(field);for(const s of HANDCRAFTED_SITES){for(const p of [...worldSites(20261125,s.x,s.z,field),...landmarks.around(s.x,s.z)])assert.equal(storySiteConflict(p.x,p.z),false,p.id);for(const p of caveSites(20261125,s.x,s.z,field))if(!(p.x===16&&p.z===-8||p.x===420&&p.z===-380||p.x===270&&p.z===300))assert.equal(storySiteConflict(p.x,p.z),false);}
 const doors=caveSites(20261125,420,-380,field);assert.ok(doors.some(p=>p.x===420&&p.z===-380));assert.ok(doors.some(p=>p.x===16&&p.z===-8));
});
test('saved town foundations survive the exclusion zone while new procedural towns cannot overlap it',()=>{
 const site={id:'town:new',x:70,z:50,radius:20,seed:7};assert.equal(field.townEligible(site),false);assert.equal(field.townEligible({...site,y:3.4}),true);
});
test('the three chapter-one sprites are distinct transparent PNGs with safe margins and valid anchors',async()=>{
 const manifest=JSON.parse(await fs.readFile(new URL('../public/openworld-art/v39/manifest.json',import.meta.url),'utf8')),hashes=new Set();assert.equal(manifest.length,3);
 for(const a of manifest){const bytes=await fs.readFile(new URL('../public'+a.path,import.meta.url)),meta=await sharp(bytes).metadata();assert.equal(meta.width,256);assert.equal(meta.height,256);assert.equal(meta.hasAlpha,true);assert.ok(a.bounds[0]>0&&a.bounds[1]>0&&a.bounds[2]<255&&a.bounds[3]<255);assert.equal(a.foot,(a.bounds[3]+1)/256);hashes.add(createHash('sha256').update(bytes).digest('hex'));}assert.equal(hashes.size,3);
});
test('built worker URLs resolve beneath the actual openworld public mount and their bundles exist',async()=>{
 const dir=new URL('../public/openworld/',import.meta.url),urls=new Set();
 for(const file of (await fs.readdir(dir)).filter(f=>f.endsWith('.js'))){const code=await fs.readFile(new URL(file,dir),'utf8');for(const m of code.matchAll(/["'](\/[^"']*assets\/[^"']*-worker-[^"']+\.js)["']/g))urls.add(m[1]);}
 for(const name of ['terrain','map','navigation','flower']){
  assert.ok([...urls].some(path=>path.includes('/'+name+'-worker-')),name+' worker missing');
 }
 for(const path of urls){assert.ok(path.startsWith('/openworld/assets/'),path);assert.ok((await fs.stat(new URL('../public'+path,import.meta.url))).size>0);}
});
