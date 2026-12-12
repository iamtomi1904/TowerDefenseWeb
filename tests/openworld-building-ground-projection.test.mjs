import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {BUILDING_GROUND_CONTACTS} from '../src/openworld/building-ground-data.ts';
import {attachGroundedBuilding,updateGroundedBuilding,buildingGroundGeometry} from '../src/openworld/building-ground-projection.ts';
const close=(a,b)=>Math.abs(a-b)<1e-5;
test('all building images retain their proportions without folding roofs or shearing walls',()=>{
 let count=0;
 for(const [id,views]of Object.entries(BUILDING_GROUND_CONTACTS))for(const [q,contact]of views.entries())for(const eye of [{x:1,z:1},{x:-1,z:-1}]){
  const width=q%2?8:12,depth=q%2?12:8,g=buildingGroundGeometry({contact,width,depth,imageHeight:16,rotation:q},eye),positions=g.attributes.position;
  const vertices=Array.from({length:4},(_,i)=>new THREE.Vector3().fromBufferAttribute(positions,i));
  const vertical=vertices[0].clone().sub(vertices[1]),horizontal=vertices[2].clone().sub(vertices[0]);
  assert.ok(close(vertical.length(),16),id+' height changed');assert.ok(close(horizontal.length(),16),id+' width changed');assert.ok(close(vertical.clone().normalize().dot(horizontal.clone().normalize()),0),id+' image sheared');
  assert.ok(vertices[3].distanceTo(vertices[1].clone().add(horizontal))<1e-5,id+' image folded');
  const anchor=vertices[0].clone().addScaledVector(horizontal,contact.corner[0]).addScaledVector(vertical,-contact.corner[1]);
  assert.ok(close(anchor.x,(eye.x<0?-1:1)*width/2)&&close(anchor.z,(eye.z<0?-1:1)*depth/2)&&close(anchor.y,.06),id+' contact anchor drifted');
  g.dispose();count++;
 }
 assert.equal(count,168);
});

test('ground alignment preserves house coordinates and parent scale; goddess and round fixtures stay untouched',()=>{
 const parent=new THREE.Group();parent.position.set(30,2,40);parent.scale.setScalar(1.35);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(6.8,6.8),new THREE.MeshBasicMaterial());mesh.position.set(4,0,6);parent.add(mesh);
 assert.equal(attachGroundedBuilding(mesh,'house_cabin',6.8,1,{width:6.8,depth:4.76}),true);parent.updateMatrixWorld(true);const camera=new THREE.PerspectiveCamera();camera.position.set(-30,20,-40);camera.updateMatrixWorld();assert.equal(updateGroundedBuilding(mesh,camera),true);assert.deepEqual(mesh.position.toArray(),[4,0,6]);assert.deepEqual(parent.scale.toArray(),[1.35,1.35,1.35]);assert.deepEqual(mesh.quaternion.toArray(),[0,0,0,1]);
 const original=mesh.geometry;assert.equal(attachGroundedBuilding(mesh,'village_moon_fountain',10,0),false);assert.equal(attachGroundedBuilding(mesh,'village_windmill',16,0),false);assert.equal(mesh.geometry,original);
});

