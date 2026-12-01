import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {FOREST} from '../src/openworld/forest-data.ts';
import {allowsHabitat} from '../src/openworld/forest-ecology.ts';
import {generateCave} from '../src/openworld/cave-layout.ts';
import {reachableTargets} from '../src/openworld/reachability.ts';
import {LruMap} from '../src/openworld/lru.ts';
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2};

test('five seeds meet biome shares within three points, have actual hot dry land and three exclusive resources per biome',()=>{
 const expected={temperate:35,taiga:20,dry:15,wetland:15,highland:5,coast:10},special=Object.entries(FOREST).filter(([,e])=>e.ecology.biomes);assert.equal(special.length,18);
 for(const seed of [20261125,42,7,1337,2026]){const f=new TerrainField(preset,seed),counts={},resources=new Set();let n=0,hot=0;
  for(let x=-1500;x<=1500;x+=32)for(let z=-1500;z<=1500;z+=32){if(Math.hypot(x,z)<220)continue;const h=f.roadHeightAt(x,z),b=f.biomeAt(x,z,h),habitat=f.habitatAt(x,z);n++;counts[b.id]=(counts[b.id]??0)+1;hot+=Number(b.temp>.7&&b.wet<.38);for(const [id,e]of special)if(e.ecology.biomes.includes(habitat.biome)&&allowsHabitat(id,habitat)){resources.add(id);for(const biome of Object.keys(expected))if(biome!==habitat.biome)assert.equal(allowsHabitat(id,{...habitat,biome}),false);}}
  assert.ok(hot/n>=.08,'hot land '+seed);for(const [id,share]of Object.entries(expected))assert.ok(Math.abs((counts[id]??0)/n*100-share)<=3,seed+' '+id);for(const [id]of special)assert.ok(resources.has(id),seed+' missing valid habitat for '+id);
 }
});

test('two hundred caves of each size retain one connected floor component and at least fifteen percent floor',()=>{
 const checked={small:0,medium:0,large:0};for(let seed=0;seed<4000&&Object.values(checked).some(n=>n<200);seed++){const l=generateCave(seed);if(checked[l.tier]>=200)continue;checked[l.tier]++;assert.ok(l.cells.size>=l.size*l.size*.15);const first=l.cells.values().next().value,q=[first],seen=new Set(q);for(let i=0;i<q.length;i++){const x=q[i]%l.size,z=Math.floor(q[i]/l.size);for(const [a,b]of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){const k=b*l.size+a;if(a>=0&&b>=0&&a<l.size&&b<l.size&&l.cells.has(k)&&!seen.has(k)){seen.add(k);q.push(k);}}}assert.equal(seen.size,l.cells.size);}assert.deepEqual(checked,{small:200,medium:200,large:200});
});

test('connectivity checks reject a deep barrier and recover targets through a shallow ford',()=>{
 const targets=[{id:'near',kind:'camp',x:5,z:1},{id:'far',kind:'town',x:41,z:1}],barrier={preset:{waterLevel:0},roadHeightAt:x=>x>10&&x<18?-3:1};assert.equal(reachableTargets(barrier,targets,64).reached,1);assert.equal(reachableTargets({...barrier,roadHeightAt:(x,z)=>x>10&&x<18&&Math.abs(z-13)>2?-3:1},targets,64).reached,2);
});

test('cache recency survives overwrites, undefined values, deletes and long streaming churn',()=>{
 const c=new LruMap(1000);c.set('undefined',undefined);assert.equal(c.has('undefined'),true);for(let i=0;i<20000;i++){c.set(i,i);if(i>100)c.get(i-100);if(i%3===0)c.set(i,-i);}assert.equal(c.size,1000);assert.equal(c.has(0),false);assert.ok(c.has(19999));assert.equal(c.delete(19999),true);c.clear();assert.equal(c.size,0);c.set('new',9);assert.equal(c.get('new'),9);
});
