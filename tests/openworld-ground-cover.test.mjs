import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {groundCoverForChunk,buildGroundCover} from '../src/openworld/ground-cover.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,waterLevel:-.25};

test('understory is seeded, bounded, uniquely owned by a chunk and safely grounded',()=>{
 const field=new TerrainField(preset,20261125),seen=new Set();let count=0;
 for(const [cx,cz]of [[1,1],[2,1],[1,2],[-2,-2],[-1,-2],[3,0]]){
  const points=groundCoverForChunk(field,cx,cz,14);
  groundCoverForChunk(field,7,-8,14);assert.deepEqual(points,groundCoverForChunk(field,cx,cz,14));assert.ok(points.length<=96);
  for(const p of points){count++;assert.equal(Math.floor(p.x/28),cx);assert.equal(Math.floor(p.z/28),cz);const key=`${p.x},${p.z}`;assert.ok(!seen.has(key));seen.add(key);
   assert.ok(Math.hypot(p.x,p.z)>=14);assert.ok(p.y>preset.waterLevel+.12);
   assert.ok(Math.abs(p.y-field.heightAt(p.x,p.z)-.015)<1e-9);
   for(const [x,z]of [[.6,0],[-.6,0],[0,.6],[0,-.6]])assert.ok(Math.abs(field.heightAt(p.x+x,p.z+z)-(p.y-.015))<.08);
  }
 }assert.ok(count>10,`Expected cover, found ${count}`);
});
test('cover respects foundations/exclusion, refuses water/cliffs and stays absent from design preview',()=>{
 const dry={preset,seed:1,heightAt:()=>0,habitatAt:()=>({slope:0,soil:'humus',canopy:1,moisture:1})};
 const points=groundCoverForChunk(dry,2,2,14);assert.ok(points.some(p=>p.kind==='leaves'));assert.ok(points.some(p=>p.kind==='grass'));
 assert.deepEqual(groundCoverForChunk(dry,2,2,14,()=>true),[]);
 assert.deepEqual(groundCoverForChunk({...dry,heightAt:()=>-1},2,2,14),[]);
 assert.deepEqual(groundCoverForChunk({...dry,habitatAt:()=>({slope:1,soil:'humus'})},2,2,14),[]);
 assert.deepEqual(groundCoverForChunk({...dry,preset:{...preset,forestLandscape:false}},2,2,14),[]);
});
test('merged cover geometry remains finite, small and contains only cosmetic triangles',()=>{
 const material=new THREE.MeshStandardMaterial(),items=[{x:20,y:1,z:20,angle:.7,scale:1.25,kind:'grass'},{x:24,y:1,z:24,angle:2,scale:1,kind:'leaves'}];
 const mesh=buildGroundCover(items,material),p=mesh.geometry.getAttribute('position');assert.equal(mesh.material,material);assert.equal(p.count,69);
 for(let i=0;i<p.count;i++){assert.ok(Number.isFinite(p.getX(i)));assert.ok(p.getY(i)>=1&&p.getY(i)<1.4);assert.ok(Math.min(Math.hypot(p.getX(i)-20,p.getZ(i)-20),Math.hypot(p.getX(i)-24,p.getZ(i)-24))<.6);}
 assert.deepEqual(mesh.userData,{});mesh.geometry.dispose();material.dispose();
});
