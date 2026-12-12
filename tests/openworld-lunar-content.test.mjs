import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {ChapterResources} from '../src/openworld/chapter-resources.ts';
import {lunarHarvestBlock,lunarResourceNodes} from '../src/openworld/lunar-harvest.ts';
import {moonGateGardenPlan,MOON_GATE_GARDEN} from '../src/openworld/moon-gate-garden-plan.ts';
import {moonGatePetalPose} from '../src/openworld/moon-gate-petals.ts';
import {moonRelicAt,MOON_RELIC_TEXT} from '../src/openworld/moon-relics.ts';
import {paintHero,paintOutfitGlow,paintGarment} from '../src/openworld/hero-doll.ts';
import {GEAR} from '../src/openworld/survival.ts';
import {CATALOG_PROCESSING} from '../src/openworld/catalog-data.ts';
import {itemArt} from '../src/openworld/item-art.ts';
import {MOON_GATE_OPENING} from '../src/openworld/moon-gate-opening.ts';
const world={heightAt:()=>0,waterLevel:-2,blocked:()=>false};
const at=(g,day,hour)=>g.survival.elapsed=((day-1)*24+hour-8)/24*1200;
const context={hasMoonVial:true,balance:50,mana:20,hasSight:true};

test('sanctuary has a broken wall enclosure, four spirit statues, lamps and mineable moonstone while leaving its entrance open',()=>{
 const p=moonGateGardenPlan(),g=MOON_GATE_GARDEN;
 assert.equal(p.filter(a=>a.kind==='moon-beast').length,4);
 assert.ok(p.filter(a=>a.kind==='moon-wall').length>=14);
 assert.ok(p.filter(a=>a.kind==='moon-lamp').length>=6);
 assert.equal(p.filter(a=>a.kind==='moon-stone').length,4);
 assert.ok(p.every(a=>!(Math.abs(a.x-g.x)<4&&a.z>g.z-3)));
 for(const kind of ['moon-wall','moon-beast','moon-lamp']){const r=p.find(a=>a.kind===kind);assert.equal(moonRelicAt(r).kind,kind);assert.ok(MOON_RELIC_TEXT[kind].text.length>60);}
});

test('every authored harvest plant is indexed once and broken stone never becomes a destructive relic resource',()=>{
 const nodes=lunarResourceNodes();assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length);
 for(const item of ['moon_blossom','white_pear','moon_grass_fiber','moon_willow_sap','silver_lotus_petal','moon_stone','moon_relic_dust'])assert.ok(nodes.some(n=>n.item===item));
 assert.ok(nodes.filter(n=>n.item==='moon_relic_dust').every(n=>n.tool==='hand'));
 for(const p of moonGateGardenPlan().filter(p=>['moonflower','white-pear','moon-grass','moon-willow','moon-stone'].includes(p.kind)))assert.ok(nodes.some(n=>n.x===p.x&&n.z===p.z&&n.kind===p.kind));
});

test('rare harvest enforces lunar windows, careful tools, vial, mana and knowledge',()=>{
 assert.match(lunarHarvestBlock('moon_blossom',7,12,'moon_sickle',context),/19:00/);
 assert.match(lunarHarvestBlock('moon_blossom',1,23,'moon_sickle',context),/không trăng/);
 assert.match(lunarHarvestBlock('moon_blossom',7,23,null,context),/Liềm/);
 assert.equal(lunarHarvestBlock('moon_blossom',7,23,'moon_sickle',context),undefined);
 assert.match(lunarHarvestBlock('moon_willow_sap',7,23,null,{}),/Bình/);
 assert.match(lunarHarvestBlock('moon_willow_sap',7,23,null,{...context,mana:3}),/4 Linh/);
 assert.match(lunarHarvestBlock('moon_willow_sap',7,23,null,{...context,balance:19}),/20/);
 assert.match(lunarHarvestBlock('silver_lotus_petal',5,23,null,context),/trăng tròn/);
 assert.match(lunarHarvestBlock('moon_relic_dust',7,23,null,{}),/Nhãn/);
 assert.match(lunarHarvestBlock('moon_stone',7,23,'stone_pick',context),/cuốc sắt/);
 assert.equal(lunarHarvestBlock('moon_stone',7,23,'iron_pick',context),undefined);
 assert.match(lunarHarvestBlock('white_pear',7,23,'good_axe',context),/Cất dụng cụ/);
});

test('pear shaking and careful clipping drop items once, preserve cooldown across midnight and restore depleted visuals after recovery',()=>{
 const r=new ChapterResources(42),pear=r.nodes.find(n=>n.item==='white_pear'),flower=r.nodes.find(n=>n.item==='moon_blossom');
 assert.equal(r.hit(pear,7,23,null,false,context).done,false);assert.equal(r.hit(pear,7,23,null,false,context).done,false);
 assert.deepEqual(r.hit(pear,7,23,null,false,context).drops,{white_pear:1});
 assert.equal(r.hit(flower,7,23,'moon_sickle',false,context).done,true);
 const copy=new ChapterResources(42);copy.restore(JSON.parse(JSON.stringify(r.snapshot())));
 assert.equal(copy.available(pear,8,1),false);assert.equal(copy.plantReady(flower.kind,flower.x,flower.z,8,1),false);
 assert.equal(copy.available(pear,10,23),true);assert.equal(copy.plantReady(flower.kind,flower.x,flower.z,10,23),true);
});

test('session harvesting charges no stamina or mana on a denied action, then spawns real loot and wears the active tool',()=>{
 const g=new AdventureSession(),flower=g.chapter.resources.nodes.find(n=>n.item==='moon_blossom'),p={x:flower.x,y:0,z:flower.z};at(g,7,12);const stamina=g.survival.stamina;
 assert.match(g.chapter.harvest(flower,p,world),/19:00/);assert.equal(g.survival.stamina,stamina);assert.equal(g.loot.items.length,0);
 at(g,7,23);const sickle=g.survival.grantCrafted('moon_sickle');g.survival.selectHand('tool');const durability=sickle.durability;
 assert.match(g.chapter.harvest(flower,p,world),/Đã thu/);assert.ok(g.loot.items.some(i=>i.resource==='moon_blossom'));assert.equal(sickle.durability,durability-1);
 g.chapter.harvestWait=0;const willow=g.chapter.resources.nodes.find(n=>n.item==='moon_willow_sap');g.activeHomestead.add(g.supplies,'moon_vial',1);const mana=g.magic.mana;g.chapter.harvest(willow,{x:willow.x,y:0,z:willow.z},world);assert.equal(g.magic.mana,mana-4);
});

test('moonstone takes two iron-pick strikes and its recovery survives a world save',()=>{
 const g=new AdventureSession();at(g,7,23);g.survival.grantCrafted('iron_pick');g.survival.selectHand('tool');const n=g.chapter.resources.nodes.find(n=>n.item==='moon_stone'),p={x:n.x,y:0,z:n.z};
 g.chapter.harvest(n,p,world);g.chapter.harvestWait=0;g.chapter.harvest(n,p,world);assert.ok(g.loot.items.some(i=>i.resource==='moon_stone'));
 const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.chapter.resources.available(n,8,1),false);assert.equal(copy.chapter.resources.available(n,14,23),true);
});

test('lunar recipes consume the harvested chain and precious clothes unlock only after the original three-night quest',()=>{
 assert.equal(CATALOG_PROCESSING.moon_thread.cost.moon_grass_fiber,3);assert.equal(CATALOG_PROCESSING.moon_silk.cost.silver_lotus_petal,1);assert.equal(GEAR.moonweave_circlet.cost.moon_stone,3);
 const g=new AdventureSession();assert.equal(g.chapter.recipeAllowed('moon_silk'),false);assert.equal(g.chapter.recipeAllowed('moonweave_skirt'),false);
 for(const [day,hour]of [[7,20],[8,20],[15,20]]){at(g,day,hour);g.chapter.observeMoon({x:-200,y:0,z:-420});}
 assert.ok(g.story.sideDone.has('side:moongate'));assert.equal(g.activeHomestead.stock(g.supplies).golden_feather,1);assert.equal(g.chapter.recipeAllowed('moon_silk'),true);assert.equal(g.chapter.recipeAllowed('moonweave_skirt'),true);assert.equal(g.chapter.relocate,null);
 const station={id:'lunar:loom',kind:'weaving_rack',x:0,y:0,z:0};g.structures.push(station);for(const [id,n]of Object.entries(GEAR.moonweave_skirt.cost))g.activeHomestead.add(g.supplies,id,n);
 assert.match(g.startCraft('moonweave_skirt','gear',{x:0,y:0,z:0}),/Đã xếp/);assert.equal(g.activeHomestead.stock(g.supplies).moon_silk,0);assert.ok(g.craftJobs.some(j=>j.id==='moonweave_skirt'));g.updateCraft(60,{x:0,y:0,z:0});assert.ok(g.survival.gear.some(i=>i.id==='moonweave_skirt'));assert.equal(g.survival.equipment.legs.id,'moonweave_skirt');const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.survival.equipment.legs.id,'moonweave_skirt');assert.ok(copy.survival.defense>=5);
});

test('skirts have a distinct flared silhouette and glowing embroidery stays on visible outfit pixels',()=>{
 for(const hero of ['lam','phong'])for(const direction of [0,1,2,3]){
  assert.notDeepEqual(paintGarment('moonweave_skirt',direction,1,'walk'),paintGarment('moonweave_pants',direction,1,'walk'));
  const outfit={body:'moonweave_coat',legs:'moonweave_skirt',feet:'moonweave_boots'},pixels=paintHero(hero,direction,1,'walk',outfit),glow=paintOutfitGlow(hero,direction,1,'walk',outfit,pixels);let lights=0;
  for(let i=0;i<glow.length;i+=4)if(glow[i+3]){lights++;assert.ok(pixels[i+3]);assert.equal(glow[i],pixels[i]);assert.equal(glow[i+1],pixels[i+1]);assert.equal(glow[i+2],pixels[i+2]);}assert.ok(lights>0);
 }
});

test('gate opening mask contains only transparent source pixels and all content icons/normal maps exist',async()=>{
 const [{data:color},{data:mask}]=await Promise.all(['moon-gate','moon-gate-opening'].map(id=>sharp('public/openworld-art/silver-lake/'+id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})));let opening=0;
 for(let i=3;i<mask.length;i+=4)if(mask[i]){opening++;assert.equal(color[i],0);}assert.ok(opening>10000);assert.ok(MOON_GATE_OPENING.width>.3);
 const content=JSON.parse(await fs.readFile('docs/art-map-upgrade/lunar-content.json','utf8'));for(const e of content){assert.equal(itemArt(e.id),e.image);await fs.access('public'+itemArt(e.id));if(e.kind==='armor'||e.kind==='tool')await fs.access('public'+e.image.replace('.png','-normal.png'));}
});

test('falling blossoms stay around the sanctuary and land on the actual surface',()=>{
 const surface={groundHeightAt:(x,z)=>x*.01+z*.005,waterLevelAt:()=>-100};let landed=0;
 for(let i=0;i<220;i++){const time=(.91-i*.618034%1+1)/.047,p=moonGatePetalPose(i,time,surface);assert.ok(Math.hypot(p.x+200,p.z+420)<60);if(Math.abs(p.y-surface.groundHeightAt(p.x,p.z)-.06)<1e-6)landed++;}assert.ok(landed>100);
});

 test('the expanded sanctuary foundation keeps all major ruins dry across world seeds',async()=>{
  const {TerrainField}=await import('../src/openworld/terrain.ts'),{WORLD_PRESETS}=await import('../src/openworld/presets.ts');
  for(const seed of [20261125,42]){const t=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed);
   for(const p of moonGateGardenPlan().filter(p=>['moon-wall','moon-beast','moon-lamp','moon-stone'].includes(p.kind)))assert.ok(t.groundHeightAt(p.x,p.z)>t.waterLevelAt(p.x,p.z)+.15,p.kind+' submerged for '+seed);
  }
 });
