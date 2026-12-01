import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const catalog=JSON.parse(await readFile(new URL('../public/forest-catalog.json',import.meta.url)));
const entries=catalog.entries,byId=new Map(entries.map(e=>[e.id,e]));
test('catalog has the requested counts, unique identities and one distinct image per entry',()=>{
  const minimum={nature:50,terrain:3,animal:24,animal_material:42,raw:105,processed:52,tool:23,armor:21,house:3,furniture:24,consumable:6};
  for(const [kind,n]of Object.entries(minimum))assert.ok(entries.filter(e=>e.kind===kind).length>=n,kind+' retains its original content');
  assert.equal(byId.size,entries.length);assert.equal(new Set(entries.map(e=>e.image)).size,entries.length);
});
test('all nature yields and material sources are reciprocal; wood has many tree sources',()=>{
  for(const e of entries.filter(e=>e.kind==='nature')){assert.ok(e.habitat&&e.tool&&e.description);for(const d of e.drops){assert.equal(byId.get(d.id)?.kind,'raw');assert.ok(d.min>0&&d.max>=d.min);assert.ok(byId.get(d.id).sources.includes(e.id));}}
  for(const e of entries.filter(e=>e.kind==='raw')){assert.ok(e.sources.length);assert.equal(e.recipe,undefined);assert.ok(e.uses);}
  assert.ok(byId.get('wood').sources.length>=10);assert.ok(byId.get('stone').sources.length>=10);
});
test('every manufactured item has a valid nonempty recipe, a station and no dependency cycles',()=>{
  for(const e of entries.filter(e=>!['raw','nature','terrain','animal','animal_material'].includes(e.kind))){assert.ok(e.recipe);assert.ok(catalog.stations[e.recipe.station]);assert.ok(e.recipe.count>0&&e.recipe.seconds>0);assert.ok(Object.keys(e.recipe.cost).length);for(const [id,n]of Object.entries(e.recipe.cost)){assert.ok(byId.has(id),id);assert.ok(Number.isSafeInteger(n)&&n>0);}}
  const visiting=new Set(),done=new Set();function visit(id){if(done.has(id))return;assert.ok(!visiting.has(id),'Recipe cycle at '+id);visiting.add(id);for(const child of Object.keys(byId.get(id).recipe?.cost||{}))visit(child);visiting.delete(id);done.add(id);}entries.forEach(e=>visit(e.id));
});
test('glass bottle is gated behind glass making; homes and equipment have complete specifications',()=>{
  assert.ok(byId.get('glass_bottle').recipe.cost.glass);assert.equal(byId.get('glass').recipe.station,'glass_furnace');assert.ok(byId.get('glass').recipe.cost.quartz_sand);
  const houses=entries.filter(e=>e.kind==='house');assert.deepEqual(houses.map(e=>e.tier),[1,2,3]);for(const house of houses){assert.ok(house.width>=18&&house.depth>=14&&house.blueprint&&house.rooms.length>=2);}
  for(const e of entries.filter(e=>['tool','armor'].includes(e.kind)))assert.ok(e.durability>0);
});
test('every illustration exists as its own PNG file',async()=>{
  for(const e of entries)await access(fileURLToPath(new URL('../public'+e.image,import.meta.url)));
});
