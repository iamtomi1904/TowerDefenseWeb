import fs from 'node:fs';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {findRoad} from '../src/openworld/roads.ts';
const rows=[];
for(const seed of [20261125,42,7,1337,2026]){
 const f=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2},seed),towns=new Map();
 for(let x=-1600;x<=1600;x+=512)for(let z=-1600;z<=1600;z+=512)for(const t of f.towns.around(x,z))if(f.townEligible(t)&&Math.hypot(t.x,t.z)<1200)towns.set(t.id,t);
 const sites=[...towns.values()],world={heightAt:(x,z)=>f.roadHeightAt(x,z),waterLevel:f.preset.waterLevel},checks=[];
 for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++){
  const a=sites[i],b=sites[j];if(Math.hypot(a.x-b.x,a.z-b.z)>700)continue;
  const start=performance.now(),path=findRoad(a,b,world),cold=performance.now()-start,again=performance.now();findRoad(a,b,world);const warm=performance.now()-again;let deep=0;
  if(path)for(let k=1;k<path.length;k++){const c=path[k-1],d=path[k];for(let v=0;v<=8;v++)deep+=Number(world.heightAt(c.x+(d.x-c.x)*v/8,c.z+(d.z-c.z)*v/8)<world.waterLevel-1);}
  checks.push({from:a.id,to:b.id,connected:!!path,cold,warm,deep});
 }
 const row={seed,total:checks.length,connected:checks.filter(r=>r.connected).length,coldMean:checks.reduce((n,r)=>n+r.cold,0)/checks.length,warmMean:checks.reduce((n,r)=>n+r.warm,0)/checks.length,checks};rows.push(row);console.log(JSON.stringify({...row,checks:undefined}));
}
fs.mkdirSync('docs/validation-v36',{recursive:true});fs.writeFileSync('docs/validation-v36/roads.json',JSON.stringify({note:'Cold includes terrain and adjacency preparation. Warm runs a fresh A* over prepared adjacency; no whole-route result cache.',rows},null,2));
if(rows.some(r=>r.connected/r.total<.9||r.checks.some(c=>c.deep)))process.exitCode=1;
