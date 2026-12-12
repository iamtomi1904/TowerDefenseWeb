import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import sharp from 'sharp';
import {PUBLIC_ART_SIZES,PUBLIC_BUILDING_ART,orientedBuildingArt} from '../src/openworld/public-building-art.ts';
import {PUBLIC_BUILDINGS,architectureIcon} from '../src/openworld/building-architecture.ts';
import {itemArt} from '../src/openworld/item-art.ts';
test('civic definitions use separate approved-style art and select all four saved orientations',()=>{for(const kind of ['church','barracks','adventurer_guild','weapon_shop','tool_shop','general_shop','seed_shop','watchtower','town_hall','village_market','central_warehouse','dining_hall','villager_home','herbal_clinic']){const base=PUBLIC_BUILDINGS[kind].art;assert.ok(Object.hasOwn(PUBLIC_ART_SIZES,base));assert.equal(itemArt('furn_'+kind),architectureIcon(base));for(let rotation=0;rotation<4;rotation++){const key=orientedBuildingArt(base,rotation);assert.ok(PUBLIC_BUILDING_ART[key]);assert.equal(orientedBuildingArt(base,rotation+4),key);}assert.equal(orientedBuildingArt(base,-1),orientedBuildingArt(base,3));}assert.equal(orientedBuildingArt('house_hut',1),'house_hut_r1');assert.equal(orientedBuildingArt('house_hut',3),'house_hut_r2');assert.equal(orientedBuildingArt('village_council',1),'village_council_r1');});
test('each baked civic view is distinct, padded, binary-transparent, and has an exactly matching normal alpha',async()=>{for(const [base,size]of Object.entries(PUBLIC_ART_SIZES)){const hashes=new Set();for(let r=0;r<4;r++){const key=orientedBuildingArt(base,r),path='public'+PUBLIC_BUILDING_ART[key].world,color=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(path.replace('.png','-normal.png')).ensureAlpha().raw().toBuffer();assert.equal(color.info.width,size);assert.equal(color.info.height,size);assert.equal(normal.length,color.data.length);let visible=0;for(let i=3;i<color.data.length;i+=4){const a=color.data[i];assert.ok(a===0||a===255);assert.equal(a,normal[i]);if(a)visible++;}assert.ok(visible>size*size*.12);for(const i of [3,(size-1)*4+3,(size*(size-1))*4+3,(size*size-1)*4+3])assert.equal(color.data[i],0);hashes.add(createHash('sha256').update(color.data).digest('hex'));}assert.equal(hashes.size,4,base);}});

test('all three farm pens resolve four dedicated views through the same player and village architecture',async()=>{
 const {FARM_BUILDINGS}=await import('../src/openworld/farm-buildings.ts');const {FARM_BUILDING_ART}=await import('../src/openworld/farm-building-art.ts');
 for(const kind of ['poultry_coop','small_hutch','large_barn']){const d=FARM_BUILDINGS[kind];assert.match(d.art,/^farm_/);assert.equal(itemArt('furn_'+kind),FARM_BUILDING_ART[d.art].icon);for(let r=0;r<4;r++){const key=orientedBuildingArt(d.art,r);assert.ok(FARM_BUILDING_ART[key]);assert.match(FARM_BUILDING_ART[key].world,/public-buildings/);}}
 assert.equal(FARM_BUILDINGS.small_hutch.extent,8);
});

test('farm infrastructure has dedicated icon art with all four saved orientations',async()=>{const {FARM_BUILDINGS}=await import('../src/openworld/farm-buildings.ts');for(const kind of ['feed_trough','irrigation_canal','frost_canopy','compost_bin']){const d=FARM_BUILDINGS[kind];assert.equal(d.art,'farm_'+kind);assert.equal(itemArt('furn_'+kind),PUBLIC_BUILDING_ART[d.art].icon);for(let r=0;r<4;r++)assert.ok(PUBLIC_BUILDING_ART[orientedBuildingArt(d.art,r)]);}});

test('well inventory uses the shared four-view village art',()=>{assert.equal(itemArt('furn_well'),PUBLIC_BUILDING_ART.village_stone_well.icon);});

test('production stations use shared four-view art in both packed and original recipe icons',async()=>{
 const {architectureFor}=await import('../src/openworld/building-architecture.ts');
 for(const kind of ['windmill','forge','workbench']){const def=architectureFor(kind);assert.ok(PUBLIC_BUILDING_ART[def.art]);assert.equal(itemArt('furn_'+kind),architectureIcon(def.art));assert.equal(itemArt(kind),architectureIcon(def.art));for(let r=0;r<4;r++)assert.ok(PUBLIC_BUILDING_ART[orientedBuildingArt(def.art,r)]);}
 assert.ok(architectureFor('windmill').extent>architectureFor('villager_home').extent);
});
