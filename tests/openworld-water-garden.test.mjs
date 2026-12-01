import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {waterLeaves,buildWaterGarden} from '../src/openworld/water-garden.ts';

test('floating leaves are deterministic, chunk-owned and limited to shallow banks',()=>{
 const p={forestLandscape:true,tileSize:2,stepHeight:.85,waterLevel:-.25,spawnHeight:0,spawnFlatRadius:14};
 const field=new TerrainField(p,20261125),seen=new Set();let count=0;
 for(let z=-3;z<4;z++)for(let x=-2;x<4;x++){
   const leaves=waterLeaves(field,x,z,14);assert.deepEqual(leaves,waterLeaves(field,x,z,14));assert.ok(leaves.length<=12);
   for(const leaf of leaves){const d=field.waterDepthAt(leaf.x,leaf.z),c=field.watercourseAt(leaf.x,leaf.z);assert.ok(d>=.2&&d<=.95);assert.ok(c.distance>=c.width*.55);assert.equal(Math.floor(leaf.x/28),x);assert.equal(Math.floor(leaf.z/28),z);const key=leaf.x+','+leaf.z;assert.ok(!seen.has(key));seen.add(key);count++;}
 }
 assert.ok(count>10);
 assert.deepEqual(waterLeaves(new TerrainField({...p,forestLandscape:false},1),0,0,14),[]);
});
test('floating leaf mesh has finite upward faces above the surface and its own disposable material',()=>{
 const mesh=buildWaterGarden([{x:4,z:8,size:1,angle:1}],-.25),pos=mesh.geometry.getAttribute('position'),normal=mesh.geometry.getAttribute('normal');
 assert.ok(pos.count>30&&pos.count<300);assert.equal(mesh.layers.mask,2);
 for(let i=0;i<pos.count;i++){assert.ok(Number.isFinite(pos.getX(i)));assert.ok(Math.abs(pos.getY(i)+.185)<1e-6);assert.ok(normal.getY(i)>.99);}
 mesh.geometry.dispose();mesh.material.dispose();
});
