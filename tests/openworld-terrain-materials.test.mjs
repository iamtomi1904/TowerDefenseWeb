import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TerrainField,buildChunkTerrainMesh} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {blendForestGround,shadeForestCliffs} from '../src/openworld/terrain-materials.ts';
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,waterLevel:-.25};

test('forest surface masks and atlas coordinates cover every vertex with bounded continuous values',()=>{
 const field=new TerrainField(preset,20261125),mat=new THREE.MeshStandardMaterial();let fractional=0,wet=0,walls=0;
 for(const [x,z]of [[1,0],[1,1],[2,0],[-3,-3]]){
  const group=buildChunkTerrainMesh(field,x,z,14,mat,mat,mat),geo=group.children[0].geometry,p=geo.getAttribute('position'),mix=geo.getAttribute('surfaceMix'),uv=geo.getAttribute('surfaceUV'),tile=geo.getAttribute('surfaceTile');
  assert.equal(mix.count,p.count);assert.equal(uv.count,p.count);assert.equal(tile.count,p.count);
  for(let i=0;i<p.count;i++){
   const a=mix.getX(i),b=mix.getY(i);assert.ok(a>=0&&a<=1&&b>=0&&b<=1);assert.ok(uv.getX(i)>=0&&uv.getX(i)<=1);assert.ok(tile.getX(i)>=0&&tile.getX(i)<=7);
   if(a>0&&a<1||b>0&&b<1)fractional++;
   if(p.getY(i)<preset.waterLevel-.1){wet++;assert.equal(a,1);assert.equal(b,0);}
  }
  for(const mesh of group.children){const depth=mesh.geometry.getAttribute('cliffDepth');if(depth){walls++;assert.equal(depth.count,mesh.geometry.getAttribute('position').count);for(let i=0;i<depth.count;i++)assert.ok(depth.getX(i)>=0);assert.ok([...depth.array].some(v=>v===0));assert.ok([...depth.array].some(v=>v>0));}mesh.geometry.dispose();}
 }
 assert.ok(fractional>10);assert.ok(wet>0);assert.ok(walls>0);mat.dispose();
});
test('new material attributes agree across equal-height chunk edges',()=>{
 const field=new TerrainField(preset,20261125),mat=new THREE.MeshStandardMaterial();
 const groups=[buildChunkTerrainMesh(field,1,0,14,mat,mat,mat),buildChunkTerrainMesh(field,2,0,14,mat,mat,mat)];
 const edge=group=>{const g=group.children[0].geometry,p=g.getAttribute('position'),mix=g.getAttribute('surfaceMix'),out=new Map();for(let i=0;i<p.count;i++)if(p.getX(i)===56)out.set(`${p.getY(i)},${p.getZ(i)}`,[mix.getX(i),mix.getY(i)]);return out;};
 const a=edge(groups[0]),b=edge(groups[1]);let common=0;for(const [key,value]of a)if(b.has(key)){common++;assert.deepEqual(value,b.get(key));}assert.ok(common>0);
 for(const group of groups)for(const mesh of group.children)mesh.geometry.dispose();mat.dispose();
});
test('preview meshes retain their original attributes and cliff textures are shared without ownership duplication',()=>{
 const mat=new THREE.MeshStandardMaterial(),field=new TerrainField({...preset,forestLandscape:false},20261125),group=buildChunkTerrainMesh(field,0,0,14,mat,mat,mat);
 for(const mesh of group.children){assert.equal(mesh.geometry.getAttribute('surfaceMix'),undefined);assert.equal(mesh.geometry.getAttribute('cliffDepth'),undefined);mesh.geometry.dispose();}
 const texture=new THREE.Texture(),cliff=new THREE.MeshStandardMaterial({map:texture});shadeForestCliffs(cliff);assert.equal(cliff.emissiveMap,texture);
 const top=new THREE.MeshStandardMaterial();blendForestGround(top);assert.notEqual(top.customProgramCacheKey(),cliff.customProgramCacheKey());
 mat.dispose();cliff.dispose();top.dispose();texture.dispose();
});
