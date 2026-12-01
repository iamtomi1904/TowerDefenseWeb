import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {LandscapeSurface} from '../src/openworld/landscape-surface.ts';
import {TerrainField,buildChunkTerrainMesh} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,waterLevel:-.25};
const field=new TerrainField(preset,20261125);

test('surface masks are continuous, seeded, bounded, and distinguish wet banks from uplands',()=>{
 const a=new LandscapeSurface(123),b=new LandscapeSurface(123),c=new LandscapeSurface(456);
 let varied=false;
 for(let x=-90;x<90;x+=7){
  const one=a.sample(x,30,2,-.25,5),again=b.sample(x,30,2,-.25,5),next=a.sample(x+.001,30,2,-.25,5);
  assert.deepEqual(one,again);varied ||=one.humus!==c.sample(x,30,2,-.25,5).humus;
  for(const key of ['wet','shore','rock','humus']){assert.ok(one[key]>=0&&one[key]<=1);assert.ok(Math.abs(one[key]-next[key])<.003);}
 }
 assert.ok(varied);
 assert.ok(a.sample(20,50,0,-.25,1).shore>.8);assert.equal(a.sample(20,50,10,-.25,30).shore,0);
 assert.equal(a.sample(20,50,0,-.25,1).rock,0);assert.equal(a.sample(20,50,10,-.25,30).wet,0);
});
test('neighboring chunks share vertex colors on equal-height edges and preserve gameplay heights',()=>{
 const materials=[new THREE.MeshStandardMaterial(),new THREE.MeshStandardMaterial(),new THREE.MeshStandardMaterial()];
 const before=[];for(let z=0;z<16;z++)for(let x=28;x<62;x+=2)before.push(field.heightAt(x,z));
 const left=buildChunkTerrainMesh(field,1,0,14,...materials),right=buildChunkTerrainMesh(field,2,0,14,...materials);
 const edge=group=>{
  const geom=group.children[0].geometry,p=geom.getAttribute('position'),c=geom.getAttribute('color'),map=new Map();
  for(let i=0;i<p.count;i++)if(p.getX(i)===56)map.set([p.getX(i),p.getY(i),p.getZ(i)].join(','),[c.getX(i),c.getY(i),c.getZ(i)]);
  return map;
 };
 const a=edge(left),b=edge(right);let matches=0;
 for(const [key,color]of a)if(b.has(key)){assert.deepEqual(color,b.get(key));matches++;}assert.ok(matches>0);
 const after=[];for(let z=0;z<16;z++)for(let x=28;x<62;x+=2)after.push(field.heightAt(x,z));assert.deepEqual(after,before);
 for(const group of [left,right]){for(const child of group.children)child.geometry.dispose();}for(const material of materials)material.dispose();
});
test('surface variants include soil and exposed rock without altering resource habitat rules',()=>{
 const textures=new Set();let varyingVertices=false;
 const mat=new THREE.MeshStandardMaterial();
 for(let z=-180;z<=180;z+=12)for(let x=-180;x<=180;x+=12)textures.add(field.surfaceAt(x,z).texture);
 assert.deepEqual([...textures].sort(),['grass','rock','shore']);
 const group=buildChunkTerrainMesh(field,1,1,14,mat,mat,mat),color=group.children[0].geometry.getAttribute('color');
 for(let i=0;i<color.count;i+=4)if(color.getX(i)!==color.getX(i+1))varyingVertices=true;assert.ok(varyingVertices);
 for(const mesh of group.children){for(const value of mesh.geometry.getAttribute('position').array)assert.ok(Number.isFinite(value));mesh.geometry.dispose();}mat.dispose();
});
