import test from 'node:test';
import assert from 'node:assert/strict';
import {FallsRiverLinks} from '../src/openworld/falls-river-links.ts';
import {Hydrology} from '../src/openworld/hydrology.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
test('both lower waterfall branches meet real rivers through a continuous wet channel',()=>{
 for(const seed of [42,997,20261125]){
  const natural=new Hydrology(seed),links=new FallsRiverLinks(natural),field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,chapterOne:true,generationVersion:2},seed);
  for(const path of links.routes){const end=path.at(-1),river=natural.sample(end.x,end.z);assert.ok(river.distance<river.width);
   for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],length=Math.hypot(b.x-a.x,b.z-a.z);for(let d=0;d<=length;d+=1){const t=d/length,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;assert.ok(field.groundHeightAt(x,z)<field.waterLevelAt(x,z),`dry confluence seed ${seed} at ${x},${z}`);}}
  }
 }
});
