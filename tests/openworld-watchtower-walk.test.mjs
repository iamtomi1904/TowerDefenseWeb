import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {TOWER_STEPS,TOWER_SUMMIT,towerHeightAt,safeTowerMove} from '../src/openworld/watchtower.ts';
import {canTraverse} from '../src/openworld/traversal.ts';
test('the widened tower route can be walked continuously without jumping',()=>{
 for(const seed of [42,997,20261125]){const f=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,chapterOne:true,generationVersion:2,forestLandscape:true},seed);f.platformHeightAt=(x,z,base)=>towerHeightAt(x,z,base,(a,b)=>f.groundHeightAt(a,b));
  for(let i=1;i<TOWER_STEPS.length;i++){const a=TOWER_STEPS[i-1],b=TOWER_STEPS[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1);for(let j=0;j<n;j++){const from={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n},to={x:a.x+(b.x-a.x)*(j+1)/n,z:a.z+(b.z-a.z)*(j+1)/n};assert.equal(canTraverse(f,from,to,f.heightAt(from.x,from.z),.48),true,`${seed}: blocked step ${i}`);}}
 }
});
test('walking into the outside edge stops or slides while descending stairs remains possible',()=>{
 const p=TOWER_STEPS[12],ground=3.4,from={x:p.x,z:p.z,y:towerHeightAt(p.x,p.z,ground)},out={x:p.x+Math.sin(p.angle)*5,z:p.z+Math.cos(p.angle)*5},safe=safeTowerMove(from,out,ground);assert.notDeepEqual(safe,out);assert.ok(towerHeightAt(safe.x,safe.z,ground)!==undefined);
 const prev=TOWER_STEPS[11],next={x:from.x+(prev.x-from.x)*.1,z:from.z+(prev.z-from.z)*.1};assert.deepEqual(safeTowerMove(from,next,ground),next);
 const away={x:0,y:0,z:0},target={x:1,z:1};assert.deepEqual(safeTowerMove(away,target,ground),target);
});
