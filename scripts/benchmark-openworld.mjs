import fs from 'node:fs/promises';
import {runTerrainJob} from '../src/openworld/terrain-job.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {originForestRules} from '../src/openworld/forest.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';

const legacy=process.argv.includes('--legacy');
const sites=legacy?[[0,0],[1,0],[-3,0],[4,-2],[16,12],[-20,-15]].map(([cx,cz])=>({code:'legacy',cx,cz})):
 HANDCRAFTED_SITES.map(s=>({code:s.code,cx:Math.floor(s.x/28),cz:Math.floor(s.z/28)}));
const rows=[];
for(const seed of legacy?[20261125,42,997,8139,117]:[20261125])for(const {code,cx,cz}of sites){
 const result=runTerrainJob({key:cx+','+cz,cx,cz,cols:14,seed,preset:{...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:!legacy},foundations:[],rules:originForestRules()});
 rows.push({code,seed,cx,cz,milliseconds:Math.round(result.milliseconds*10)/10,vertices:result.meshes.reduce((n,m)=>n+m.attributes.position.array.length/3,0),props:result.props.length,bytes:result.meshes.reduce((n,m)=>n+Object.values(m.attributes).reduce((v,a)=>v+a.array.byteLength,0)+(m.index?.byteLength??0)+(m.matrices?.byteLength??0),0)});
}
const sorted=rows.map(r=>r.milliseconds).sort((a,b)=>a-b);
const summary={kind:'terrain-generation-cpu',chapterOne:!legacy,generationVersion:2,samples:rows.length,medianMs:sorted[Math.floor(sorted.length/2)],p95Ms:sorted[Math.floor(sorted.length*.95)],maxMs:sorted.at(-1),note:'Node timings of the terrain worker, not rendered FPS or TEC-05 acceptance. Default measures the actual chapter seed and 26 landmark chunks; --legacy is a separate procedural comparison. Historical v32/v36 reports are not overwritten.',rows};
const directory='docs/validation-final/performance';await fs.mkdir(directory,{recursive:true});
await fs.writeFile(directory+'/'+(legacy?'terrain-legacy-cpu.json':'terrain-chapter-cpu.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({...summary,rows:undefined}));
