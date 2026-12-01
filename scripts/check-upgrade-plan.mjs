import fs from 'node:fs/promises';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {generateCave} from '../src/openworld/cave-layout.ts';
import {caveSpawns} from '../src/openworld/cave-spawns.ts';
import {findRoad} from '../src/openworld/roads.ts';
const rows=[],preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2};let defaultField,defaultTowns;
for(const seed of [20261125,42,7,1337,2026]){
 const f=new TerrainField(preset,seed),towns=new Map(),counts={};let samples=0,water=0,hot=0,safeWater=0;
 for(let x=-1500;x<=1500;x+=32)for(let z=-1500;z<=1500;z+=32){if(Math.hypot(x,z)<220)continue;const h=f.heightAt(x,z),b=f.biomeAt(x,z,h);samples++;water+=Number(h<f.preset.waterLevel);hot+=Number(b.temp>.8&&b.wet<.4);counts[b.id]=(counts[b.id]??0)+1;}
 for(let x=-44;x<=44;x+=4)for(let z=-44;z<=44;z+=4)if(Math.hypot(x,z)<45)safeWater+=Number(f.heightAt(x,z)<f.preset.waterLevel);
 for(let x=-1600;x<=1600;x+=512)for(let z=-1600;z<=1600;z+=512)for(const t of f.towns.around(x,z))if(f.townEligible(t)&&Math.hypot(t.x,t.z)<2000)towns.set(t.id,t);
 if(safeWater||towns.size<3)throw Error('Unsafe/unpopulated world '+seed);
 rows.push({seed,validTownsWithin2000:towns.size,starterWaterCells:safeWater,waterPercent:+(water/samples*100).toFixed(2),hotDryPercent:+(hot/samples*100).toFixed(2),biomePercent:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,+(v/samples*100).toFixed(2)]))});
 if(seed===20261125){defaultField=f;defaultTowns=[...towns.values()].filter(t=>Math.hypot(t.x,t.z)<1200);}
}
let rare=0;const caveTiers={};for(let seed=0;seed<300;seed++){const l=generateCave(seed),nodes=caveSpawns(seed,l);caveTiers[l.tier]=(caveTiers[l.tier]??0)+1;if(nodes.some(n=>['nature_quartz','nature_sulfur','nature_obsidian','nature_crystal_geode'].includes(n.kind)))rare++;}
const roadChecks=[];for(let i=0;i<defaultTowns.length;i++)for(let j=i+1;j<defaultTowns.length;j++){const a=defaultTowns[i],b=defaultTowns[j];if(Math.hypot(a.x-b.x,a.z-b.z)>700)continue;const start=performance.now(),path=findRoad(a,b,{heightAt:(x,z)=>defaultField.roadHeightAt(x,z),waterLevel:defaultField.preset.waterLevel});roadChecks.push({from:a.id,to:b.id,connected:!!path,milliseconds:+(performance.now()-start).toFixed(2)});}
const report={generationVersion:2,rows,caves:{samples:300,tiers:caveTiers,rareCaves:rare,rarePercent:rare/3},roads:{samples:roadChecks.length,connected:roadChecks.filter(r=>r.connected).length,targetPercent:90,meanMilliseconds:roadChecks.reduce((n,r)=>n+r.milliseconds,0)/Math.max(1,roadChecks.length),checks:roadChecks},note:'Road diagnostics are reported honestly, including unreachable pairs and generation times. These Node timings are not browser FPS.'};
await fs.writeFile('docs/reference-upgrade-plan/world-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,roads:{...report.roads,checks:undefined}}));
