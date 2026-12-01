import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildGroundCover} from '../src/openworld/ground-cover.ts';
import {coverBendWeight,forestTime,coverFocus,updateCoverFocus,createGroundCoverMaterial} from '../src/openworld/forest-motion.ts';
import {createLitSpriteMaterial,updateSpriteMotion} from '../src/openworld/sprite-lighting.ts';

test('grass geometry fixes roots while leaf litter carries no bend or compression height',()=>{
 const material=createGroundCoverMaterial();
 for(const kind of ['grass','leaves']){
  const mesh=buildGroundCover([{x:20,y:2,z:20,angle:1.2,scale:1.25,kind}],material);
  const p=mesh.geometry.getAttribute('position'),bend=mesh.geometry.getAttribute('coverBend'),height=mesh.geometry.getAttribute('coverHeight');let moving=0,roots=0;
  assert.equal(p.count,bend.count);assert.equal(height.count,p.count);
  for(let i=0;i<p.count;i++){
   assert.ok(bend.getX(i)>=0&&bend.getX(i)<=1);assert.ok(height.getX(i)>=0);
   if(kind==='leaves'){assert.equal(bend.getX(i),0);assert.equal(height.getX(i),0);}
   else if(Math.abs(p.getY(i)-2)<1e-6){roots++;assert.equal(bend.getX(i),0);assert.equal(height.getX(i),0);}else{moving++;assert.ok(bend.getX(i)>0);assert.ok(height.getX(i)>0);}
  }
  if(kind==='grass'){assert.ok(roots>0);assert.ok(moving>0);}
  assert.ok(mesh.geometry.boundingSphere.radius>.15);mesh.geometry.dispose();
 }
 assert.equal(coverBendWeight(NaN),0);assert.equal(coverBendWeight(-1),0);assert.equal(coverBendWeight(4),1);material.dispose();
});
test('tree and understory shaders receive the same display clock and finite player focus',()=>{
 const grass=createGroundCoverMaterial(),map=new THREE.Texture(),normal=new THREE.Texture(),tree=createLitSpriteMaterial(map,normal,1);
 const compile=mat=>{const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};mat.onBeforeCompile(shader,{});return shader;};
 const a=compile(grass),b=compile(tree);assert.equal(a.uniforms.forestTime,b.uniforms.spriteTime);assert.equal(a.uniforms.forestTime,forestTime);
 updateSpriteMotion(17);assert.equal(a.uniforms.forestTime.value,17);updateCoverFocus(10,-5);assert.equal(a.uniforms.coverFocus,coverFocus);assert.deepEqual(coverFocus.value.toArray(),[10,-5]);updateCoverFocus(NaN,Infinity);assert.deepEqual(coverFocus.value.toArray(),[10,-5]);
 grass.dispose();tree.dispose();map.dispose();normal.dispose();
});
