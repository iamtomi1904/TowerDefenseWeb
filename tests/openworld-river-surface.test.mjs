import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {shoreSegments,buildShoreRipples,animateRiverMaterial,createShoreMaterial,updateRiverSurface} from '../src/openworld/river-surface.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
const preset={forestLandscape:true,spawnHeight:0,waterLevel:-.25,tileSize:2,stepHeight:.85,spawnFlatRadius:14,maxHeight:16};

test('shore edges are owned once by wet cells and avoid deep water or tall cliffs',()=>{
 const field={preset,levelAtGrid:(x,z)=>x<0?-1:0};
 const left=shoreSegments(field,-1,0,14),right=shoreSegments(field,0,0,14);assert.equal(left.length,14);assert.equal(right.length,0);
 for(const s of left){assert.equal(s.x0,0);assert.equal(s.x1,0);assert.equal(s.inX,-1);}
 assert.deepEqual(shoreSegments({...field,levelAtGrid:x=>x<0?-3:0},-1,0,14),[]);
 assert.deepEqual(shoreSegments({...field,levelAtGrid:x=>x<0?-1:3},-1,0,14),[]);
 assert.deepEqual(shoreSegments({...field,preset:{...preset,forestLandscape:false}},-1,0,14),[]);
});
test('actual stream banks produce stable bounded segments without duplicate chunk edges',()=>{
 const field=new TerrainField(preset,20261125),seen=new Set();let count=0;
 for(const [x,z]of [[1,0],[1,1],[1,2],[2,0],[-1,2],[-2,2]]){
  const segments=shoreSegments(field,x,z,14);assert.deepEqual(segments,shoreSegments(field,x,z,14));assert.ok(segments.length<=14*14*4);
  for(const s of segments){const key=[s.x0,s.z0,s.x1,s.z1].join(',');assert.ok(!seen.has(key));seen.add(key);count++;}
 }
 assert.ok(count>10,count);
 const material=createShoreMaterial(),mesh=buildShoreRipples(shoreSegments(field,1,0,14),preset.waterLevel,material);
 const p=mesh.geometry.getAttribute('position');for(let i=0;i<p.count;i++){assert.ok(Number.isFinite(p.getX(i)));assert.ok(Math.abs(p.getY(i)-(preset.waterLevel+.045))<1e-6);}
 assert.equal(material.depthWrite,false);assert.equal(mesh.renderOrder,2);mesh.geometry.dispose();material.dispose();
});
test('water and shoreline shaders share display time and use world positions instead of following-plane UVs',()=>{
 const mat=new THREE.MeshStandardMaterial();animateRiverMaterial(mat);const shore=createShoreMaterial();
 const compile=material=>{const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};material.onBeforeCompile(shader,{});return shader;};
 const a=compile(mat),b=compile(shore);assert.equal(a.uniforms.riverTime,b.uniforms.riverTime);updateRiverSurface(12.5);assert.equal(a.uniforms.riverTime.value,12.5);updateRiverSurface(NaN);assert.equal(a.uniforms.riverTime.value,12.5);
 assert.match(a.vertexShader,/modelMatrix\*vec4\(position/);assert.match(a.fragmentShader,/texture2D\(map,uv\)/);assert.match(b.fragmentShader,/diffuseColor.a\*=/);
 mat.dispose();shore.dispose();
});
