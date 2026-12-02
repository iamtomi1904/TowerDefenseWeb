import fs from 'node:fs';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {reachableTargets} from '../src/openworld/reachability.ts';
import {caveSites} from '../src/openworld/cave-sites.ts';
import {worldSites} from '../src/openworld/world-sites.ts';
import {HANDCRAFTED_SITES,storyRoadPoint} from '../src/openworld/handcrafted-sites.ts';
const rows=[];
for(const seed of process.argv.includes('--chapter-only')?[]:[20261125,42,7,1337,2026]){
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2},seed),sites=new Map();
 for(let x=-1400;x<=1400;x+=160)for(let z=-1400;z<=1400;z+=160){for(const t of field.towns.around(x,z))if(field.townEligible(t))sites.set(t.id,{...t,kind:'town'});for(const c of caveSites(seed,x,z,field))sites.set('cave:'+c.x+':'+c.z,{...c,id:'cave:'+c.x+':'+c.z,kind:'cave'});for(const s of worldSites(seed,x,z,field))sites.set(s.id,s);}
 const start=performance.now(),r=reachableTargets(field,[...sites.values()]);rows.push({seed,...r,milliseconds:performance.now()-start});console.log(seed,r.reached,r.total,(r.reached/r.total*100).toFixed(2)+'%',r.visited,(performance.now()-start).toFixed(0)+'ms');
}
if(rows.length){fs.mkdirSync('docs/validation-current',{recursive:true});fs.writeFileSync('docs/validation-current/reachability.json',JSON.stringify(rows,null,2));}
if(rows.some(r=>r.reached/r.total<.95))process.exitCode=1;
// Validate the actual Chapter 1 field as well; preserve historical v36 evidence.
const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2,chapterOne:true,maxHeight:16,hasRiver:true},20261125);
const primary=new Set(['L01','L02','L03','L04','L05','L06','L07','L08','L09','L12b','L13b','L15','L17']);
const targets=HANDCRAFTED_SITES.map(site=>{const point=storyRoadPoint(site.code);return {id:site.id,code:site.code,x:point.x,z:point.z,kind:'landmark',primary:primary.has(site.code),landmarkCenter:{x:site.x,z:site.z},approach:site.code==='L08'?'lake shore; island requires swimming or the moon bridge':'terrain approach; collider/interior/puzzle playthrough remains separate'};});
const started=performance.now(),result=reachableTargets(field,targets,900),missingPrimary=result.targets.filter(t=>primary.has(t.code)&&!t.reached).map(t=>t.id),passed=result.total===26&&result.reached/result.total>=.95&&!missingPrimary.length;
const report={seed:20261125,chapterOne:true,generationVersion:2,scope:'Authored terrain approaches; does not prove sprite collision, swimming or interior access.',...result,missingPrimary,passed,milliseconds:performance.now()-started};
fs.mkdirSync('docs/validation-final',{recursive:true});fs.writeFileSync('docs/validation-final/reachability-chapter.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({seed:report.seed,chapterOne:true,reached:report.reached,total:report.total,missing:report.targets.filter(t=>!t.reached).map(t=>t.id),missingPrimary,passed,milliseconds:report.milliseconds}));
if(!passed)process.exitCode=1;
