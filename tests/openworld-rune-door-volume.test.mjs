import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {runeDoorModel,crystalMirrorModel} from '../src/openworld/scenery-model.ts';

test('rune door morph leaves clear the walkable opening without changing topology',()=>{
 const door=runeDoorModel();
 try{
  const position=door.geometry.getAttribute('position');
  assert.ok([...position.array].every(Number.isFinite));
  assert.equal(door.geometry.morphAttributes.position[0].count,position.count);
  door.updateMatrixWorld(true);
  for(const x of [-.8,-.2,.2,.8]){
   const ray=new THREE.Raycaster(new THREE.Vector3(x,1.2,-4),new THREE.Vector3(0,0,1));
   door.morphTargetInfluences[0]=0;assert.ok(ray.intersectObject(door).length,'closed leaf covers passage');
   door.morphTargetInfluences[0]=1;assert.equal(ray.intersectObject(door).length,0,'open leaf clears passage');
  }
 }finally{door.geometry.dispose();door.material.dispose();}
});

test('cleansing removes crystal mirror corruption geometry and restores its glow',()=>{
 const dirty=crystalMirrorModel(2.1,true),clean=crystalMirrorModel(2.1,false);
 try{
  assert.ok(dirty.geometry.getAttribute('position').count>clean.geometry.getAttribute('position').count);
  assert.ok(dirty.material.emissiveIntensity<clean.material.emissiveIntensity);
  for(const mesh of [dirty,clean])assert.ok([...mesh.geometry.getAttribute('position').array].every(Number.isFinite));
 }finally{for(const mesh of [dirty,clean]){mesh.geometry.dispose();mesh.material.dispose();}}
});
