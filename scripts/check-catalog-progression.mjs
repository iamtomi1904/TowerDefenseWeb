import {chapterNodes}from '../src/openworld/chapter-resources.ts';
import fs from 'node:fs/promises';
import {NATURE_RULES}from '../src/openworld/catalog-data.ts';
import {CROPS}from '../src/openworld/farming.ts';
const c=JSON.parse(await fs.readFile('public/forest-catalog.json','utf8')),available=new Set(),stations=new Set(['construction']),steps=[];let tier=0,changed=true;
while(changed){changed=false;const unlock=[];
 // Authored chapter sources use their own harvest manager, rather than procedural ecology.
 for(const n of chapterNodes(20261125)){if(n.tool==='pick'&&n.tier>tier||n.tool==='axe'&&!available.has('wood_axe')||n.tool==='vessel'&&!available.has('glass_bottle'))continue;for(const item of [n.item,...(c.entries.find(e=>e.id===n.kind)?.drops??[]).map(d=>d.id)])if(!available.has(item)){available.add(item);changed=true;}}
 for(const id of ['lam_sap','alpha_wolf_pelt','silver_scale','eel_lord_fang','rot_dust','toad_skin','toad_slime','golden_feather',...(available.has('glass_bottle')?['firefly']:[])])if(!available.has(id)){available.add(id);changed=true;}

 for(const e of c.entries){
  const natural=e.kind==='nature'&&(e.ecology?.enabled||['nature_coal','nature_salt','nature_glow_mushroom','nature_sulfur','nature_obsidian','nature_crystal_geode'].includes(e.id))&&(NATURE_RULES[e.id]?.minTier??0)<=tier;
  if(natural||e.kind==='animal')for(const d of e.drops??[])if(!available.has(d.id)){available.add(d.id);changed=true;}
 }
 if(available.has('wood_shovel'))for(const [seed,crop]of Object.entries(CROPS))if(available.has(seed))for(const drop of crop.drops)if(!available.has(drop.id)){available.add(drop.id);changed=true;}
 for(const e of c.entries)if(e.recipe&&!available.has(e.id)&&stations.has(e.recipe.station)&&(e.recipe.requires??[]).every(id=>stations.has(id))&&Object.keys(e.recipe.cost).every(id=>available.has(id))){available.add(e.id);unlock.push(e.id);changed=true;if(e.kind==='furniture'){stations.add(e.stationId??e.id.slice(5));if(e.id==='furn_soaking_vat')available.add('stream_water');}if(e.id==='stone_pick')tier=Math.max(tier,1);if(e.id==='iron_pick')tier=2;}
 if(unlock.length)steps.push(unlock);
}
const locked=c.entries.filter(e=>e.recipe&&!available.has(e.id)).map(e=>e.id),allowedLater=new Set();
const unexpected=locked.filter(id=>!allowedLater.has(id));if(unexpected.length)throw Error('Unreachable first-map recipes: '+unexpected.join(', '));
if(!available.has('iron_pick'))throw Error('Iron pick cannot be reached');
await fs.mkdir('docs/validation-v32',{recursive:true});await fs.writeFile('docs/validation-v31/progression.json',JSON.stringify({steps,stations:[...stations],available:available.size,lockedLater:locked},null,2));console.log(`Progression reaches iron pick and ${available.size} identities; locked recipes: ${locked.join(', ')}.`);
