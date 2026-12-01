import fs from 'node:fs';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {reachableTargets} from '../src/openworld/reachability.ts';
import {caveSites} from '../src/openworld/cave-sites.ts';
import {worldSites} from '../src/openworld/world-sites.ts';
const rows=[];
for(const seed of [20261125,42,7,1337,2026]){
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2},seed),sites=new Map();
 for(let x=-1400;x<=1400;x+=160)for(let z=-1400;z<=1400;z+=160){for(const t of field.towns.around(x,z))if(field.townEligible(t))sites.set(t.id,{...t,kind:'town'});for(const c of caveSites(seed,x,z,field))sites.set('cave:'+c.x+':'+c.z,{...c,id:'cave:'+c.x+':'+c.z,kind:'cave'});for(const s of worldSites(seed,x,z,field))sites.set(s.id,s);}
 const start=performance.now(),r=reachableTargets(field,[...sites.values()]);rows.push({seed,...r,milliseconds:performance.now()-start});console.log(seed,r.reached,r.total,(r.reached/r.total*100).toFixed(2)+'%',r.visited,(performance.now()-start).toFixed(0)+'ms');
}
fs.mkdirSync('docs/validation-v36',{recursive:true});fs.writeFileSync('docs/validation-v36/reachability.json',JSON.stringify(rows,null,2));
if(rows.some(r=>r.reached/r.total<.95))process.exitCode=1;
