import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {GEAR} from '../src/openworld/survival.ts';
import {harvestTool} from '../src/openworld/harvesting.ts';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
const p={x:10,y:0,z:10};
test('pick recipes match the codex and each held tool has its own transparent 64px layer',async()=>{
  const {entries}=JSON.parse(await readFile('public/forest-catalog.json','utf8'));
  const maps=[];
  for(const id of ['stone_pick','iron_pick']){
    const e=entries.find(e=>e.id===id);assert.deepEqual(GEAR[id].cost,e.recipe.cost);assert.equal(GEAR[id].durability,e.durability);
    const path=`public/openworld-art/v6/equipment/${id}.png`,a=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true}),n=await sharp(path.replace('.png','-normal.png')).ensureAlpha().raw().toBuffer();
    assert.equal(a.info.width,64);assert.equal(a.info.height,64);maps.push(a.data);
    let clear=0,solid=0;for(let i=3;i<a.data.length;i+=4){assert.equal(n[i],a.data[i]);if(a.data[i]===0)clear++;else solid++;}
    assert.ok(clear>2048&&solid>80);
  }
  assert.equal(maps[0].equals(maps[1]),false);
});
test('wrong or broken tools cannot damage an ore, consume durability or create drops',()=>{
  const g=new AdventureSession();g.survival.craft('rough_axe',{wood:20,stone:20,gel:0,food:0,cord:3},true);
  const axe=g.survival.weaponItem,before=g.survival.stamina;
  assert.equal(g.harvestHit('ore','nature_iron',p).completed,false);assert.equal(g.resourceDamage.size,0);assert.equal(g.loot.items.length,0);assert.equal(axe.durability,100);assert.equal(g.survival.stamina,before);
  g.survival.gear.push({id:'stone_pick',uid:'gear-100',durability:0});g.survival.weapon='gear-100';assert.equal(g.harvestHit('ore','nature_iron',p).completed,false);
  assert.equal(harvestTool('nature_boulder',null).allowed,true);assert.equal(harvestTool('nature_granite','stone_pick').allowed,false);
});
test('stone pick completes iron ore in two impacts; iron pick in one; gear and progress survive save',()=>{
  const g=new AdventureSession(),m={wood:20,stone:20,cord:10,ingot:10,charcoal:10,gel:0,food:0};
  g.survival.craft('stone_pick',m,true);const pick=g.survival.weaponItem;
  assert.equal(g.harvestHit('iron','nature_iron',p).completed,false);assert.equal(pick.durability,89);
  const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.resourceDamage.get('iron'),3);assert.equal(copy.survival.weaponItem.id,'stone_pick');
  assert.equal(copy.harvestHit('iron','nature_iron',p).completed,true);assert.equal(copy.supplies.stone,0);assert.ok(copy.loot.items.some(i=>i.resource==='ore'));
  g.survival.craft('iron_pick',m,true,true);assert.equal(g.harvestHit('granite','nature_granite',p).completed,true);assert.equal(g.survival.weaponItem.durability,179);
  g.survival.selected=5;assert.equal(g.harvestHit('other','nature_iron',p).completed,false);
});
test('crafting picks enforces stations, exact materials and duplicate ownership',()=>{
  const g=new AdventureSession(),m={wood:20,stone:20,cord:10,ingot:10,charcoal:10,gel:0,food:0};
  const before={...m};g.survival.craft('stone_pick',m,false);assert.deepEqual(m,before);
  g.survival.craft('stone_pick',m,true);assert.equal(m.wood,18);assert.equal(m.stone,14);assert.equal(m.cord,8);
  const paid={...m};g.survival.craft('stone_pick',m,true);assert.deepEqual(m,paid);
  g.survival.craft('iron_pick',m,true,false);assert.deepEqual(m,paid);
  g.survival.craft('iron_pick',m,true,true);assert.equal(m.ingot,7);assert.equal(m.charcoal,9);
  // The expanded catalog must not make a full valid equipment save restore empty.
  g.survival.gear=Object.keys(GEAR).map((id,i)=>({id,uid:`gear-${i+1}`,durability:GEAR[id].durability}));
  const copy=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(copy.survival.gear.length,Object.keys(GEAR).length);
});
test('basic gathered materials lead through workbench, stone pick, forge and smelting to iron pick',()=>{
  const g=new AdventureSession(),world={heightAt:()=>0,waterLevel:-1,blocked:()=>false};
  for(let i=0;i<20;i++){g.reward('pine_tree',p);g.reward('boulder',p);}
  for(let i=0;i<12;i++)g.reward('fiber_patch',p);
  for(let i=0;i<2;i++)g.reward('clay',p);
  const collect=()=>{for(const drop of [...g.loot.items])g.pickup(drop,drop.id);};collect();
  const bench={x:30,y:0,z:30},atBench={x:30,y:0,z:27};g.build(bench,atBench,world,'workbench');assert.equal(g.structures.length,1);
  for(let i=0;i<6;i++)g.homestead.process('cord',g.supplies,new Set(['workbench']));
  g.craftGear('stone_pick',atBench);assert.equal(g.survival.weaponItem.id,'stone_pick');
  for(let i=0;i<3;i++){assert.equal(g.harvestHit('iron-'+i,'nature_iron',p).completed,false);assert.equal(g.harvestHit('iron-'+i,'nature_iron',p).completed,true);}collect();
  g.homestead.makeBlueprint('forge',g.supplies,new Set(['workbench']));
  const forge={x:38,y:0,z:30},atForge={x:38,y:0,z:27};g.build(forge,atForge,world,'forge');assert.ok(g.structures.some(x=>x.kind==='forge'));
  g.build({x:30,y:0,z:38},{x:30,y:0,z:35},world,'campfire');assert.equal(g.nearStation('campfire',{x:30,y:0,z:35}),true);
  for(let i=0;i<2;i++)g.homestead.process('charcoal',g.supplies,new Set(['campfire']));
  for(let i=0;i<3;i++)g.homestead.process('ingot',g.supplies,new Set(['forge']));
  g.craftGear('iron_pick',atForge);assert.equal(g.survival.weaponItem.id,'iron_pick');
  assert.equal(g.harvestHit('granite-final','nature_granite',p).completed,true);
});
