import {natureArtDirectory}from '../src/openworld/art-style.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {FOREST} from '../src/openworld/forest-data.ts';
import {originForestRules} from '../src/openworld/forest.ts';
import {rollDrops} from '../src/openworld/drop-tables.ts';
import {ADVENTURE_SEED,AdventureSession} from '../src/openworld/adventure-session.ts';
import {WorldPropGenerator} from '../src/openworld/world-generation.ts';
import {TerrainField} from '../src/openworld/terrain.ts';

const preset={forestLandscape:true,noiseScale:0.022,octaves:3,maxHeight:16,ridgeWeight:0.15,spawnFlatRadius:14,spawnHeight:0,waterLevel:-0.25,tileSize:2,stepHeight:0.85,hasRiver:true};
test('50 authored resources use their own ground-registered art, excluding water terrain',async()=>{
  const rules=originForestRules();assert.equal(rules.length,50);
  for(const rule of rules){
    assert.ok(!/spring|rain|stream/.test(rule.kind));
    const {data,info}=await sharp(`public${natureArtDirectory(rule.kind)}${rule.kind}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,192);assert.equal(info.height,192);
    assert.ok(Array.from({length:192},(_,x)=>data[((191*192+x)*4)+3]).some(alpha=>alpha>100),rule.kind+' must touch ground');
  }
});
test('every source drops only its authored materials; pickup and save retain all new raw identities',()=>{
  const game=new AdventureSession();game.debugInventory=true;const point={x:10,y:0,z:10};
  for(const [kind,entry] of Object.entries(FOREST)){
    const before=game.loot.items.length;
    game.reward(kind,point);
    const drops=game.loot.items.slice(before),rolled=rollDrops(ADVENTURE_SEED,kind+':10.0000:10.0000',entry.drops);assert.equal(drops.length,Object.keys(rolled).length);
    for(const expected of entry.drops.filter(d=>rolled[d.id])){const drop=drops.find(item=>item.resource===expected.id);assert.ok(drop);assert.ok(drop.amount>=expected.min&&drop.amount<=expected.max);game.pickup(point,drop.id);}
  }
  const restored=AdventureSession.restore(JSON.stringify(game.snapshot()));
  assert.deepEqual(restored.homestead.stock(restored.supplies),game.homestead.stock(game.supplies));
});
test('all live nature sprites have matching, varied front-facing unit normals',async()=>{
  for(const kind of Object.keys(FOREST)){
    const albedo=await sharp(`public${natureArtDirectory(kind)}${kind}.png`).ensureAlpha().raw().toBuffer();
    const normal=await sharp(`public${natureArtDirectory(kind)}${kind}-normal.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    assert.equal(normal.info.width,192);assert.equal(normal.info.height,192);
    let varied=0;
    for(let i=0;i<albedo.length;i+=4){
      assert.equal(normal.data[i+3],albedo[i+3]);if(!albedo[i+3])continue;
      const x=normal.data[i]/127.5-1,y=normal.data[i+1]/127.5-1,z=normal.data[i+2]/127.5-1;
      assert.ok(z>0&&Math.abs(Math.hypot(x,y,z)-1)<0.02);
      if(Math.abs(x)+Math.abs(y)>0.08)varied++;
    }
    assert.ok(varied>30,kind+' needs relief, not a flat normal');
  }
  assert.ok(FOREST.nature_cedar.extent>FOREST.nature_fruit_tree.extent);
  assert.ok(FOREST.nature_sand_bank.extent<FOREST.nature_boulder.extent);
});
test('forest elevation preserves the camp and produces mountains, connected wet channels and varied stands deterministically',()=>{
  const field=new TerrainField(preset,20261125),again=new TerrainField(preset,20261125);
  assert.equal(field.heightAt(0,0),0);assert.equal(field.heightAt(12,-13),0);
  let peak=0,river=0,stream=0;
  for(let z=-180;z<=180;z+=4)for(let x=-180;x<=180;x+=4){
    const height=field.heightAt(x,z);assert.equal(height,again.heightAt(x,z));peak=Math.max(peak,height);
    if(height<preset.waterLevel){if(field.watercourseAt(x,z).kind==='river')river++;else stream++;}
  }
  assert.ok(peak>8);assert.ok(river>100);assert.ok(stream>30);
  const occupied=new TerrainField(preset,20261125,[{x:100,z:100,y:0.85,radius:8}]);
  assert.equal(occupied.heightAt(100,100),0.85);
  const generator=new WorldPropGenerator(20261125,field,originForestRules());
  const found=new Set();
  for(const [cx,cz] of [[1,1],[-2,-2],[3,0],[-4,2],[0,4]]){
    const props=generator.generateChunk(cx,cz,32);assert.deepEqual(props,generator.generateChunk(cx,cz,32));
    for(const prop of props){found.add(prop.kind);assert.ok(prop.kind==='nature_water_grass'||prop.y>=-0.04);if(['nature_reed','nature_cattail','nature_willow'].includes(prop.kind)){const water=field.watercourseAt(prop.x,prop.z);assert.ok(water.distance-water.width<12);}}
  }
  assert.ok(found.size>=15,`Expected diversity, found ${found.size}`);
});
test('wildlife designs retain the original species and materials plus the marsh frog',async()=>{
  const {entries}=JSON.parse(await readFile('public/forest-catalog.json','utf8'));
  const animals=entries.filter(e=>e.kind==='animal'),materials=entries.filter(e=>e.kind==='animal_material');
  assert.equal(animals.length,25);assert.ok(animals.some(e=>e.id==='animal_marsh_frog'));assert.ok(materials.length>=42);assert.equal(new Set(materials.map(m=>m.id)).size,materials.length);
  assert.equal(animals.filter(e=>e.group==='Dưới nước').length,6);
  for(const animal of animals){assert.ok(animal.habitat&&animal.behavior&&animal.method&&animal.activity);for(const drop of animal.drops)assert.ok(entries.find(m=>m.id===drop.id&&['animal_material','raw'].includes(m.kind)&&m.sources.includes(animal.id)));}
  assert.ok(entries.filter(e=>e.kind==='terrain').length>=3);
});
