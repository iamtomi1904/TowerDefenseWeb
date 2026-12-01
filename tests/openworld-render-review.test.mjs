import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {sceneColors} from '../src/openworld/scene-color.ts';
import {changedInstance} from '../src/openworld/instance-upload.ts';
import {faceInstancesToCamera} from '../src/openworld/billboard.ts';
import {OutdoorLamps} from '../src/openworld/base-dressing-view.ts';
import {PropBatch} from '../src/openworld/prop-batch.ts';
import {findRoute,NavigationJobs} from '../src/openworld/navigation.ts';
import {waterViewPoint} from '../src/openworld/water-view.ts';
import {TerrainField,buildChunkTerrainMesh} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {linkInstancedShadow,updateInstancedShadowLight,syncInstancedShadowBounds} from '../src/openworld/instanced-shadows.ts';

test('GPU shadows share source edits across growth, keep harvested slots hidden, and never rewrite source transforms',()=>{
 const geometry=new THREE.PlaneGeometry(2,5);geometry.translate(0,2.5,0);const body=new THREE.MeshBasicMaterial(),shadow=new THREE.MeshBasicMaterial();
 const batch=new PropBatch([{geometry,material:body,billboard:true},{geometry,material:shadow,groundShadow:true}]);let slots=batch.reserve(8),source=batch.meshes[0],cast=batch.meshes[1],matrix=new THREE.Matrix4().makeTranslation(3,2,4);source.setMatrixAt(slots[0],matrix);const before=source.instanceMatrix.array.slice();
 linkInstancedShadow(cast,source);syncInstancedShadowBounds(cast,source);assert.equal(cast.instanceMatrix,source.instanceMatrix);assert.deepEqual(source.instanceMatrix.array,before);assert.ok(cast.boundingSphere.radius>source.boundingSphere.radius);
 updateInstancedShadowLight(new THREE.Vector3(1,.1,-1),3,4);const shader={vertexShader:'#include <project_vertex>',uniforms:{}};shadow.onBeforeCompile(shader,{});assert.deepEqual(shader.uniforms.shadowSlope.value.toArray(),[3,-3]);assert.deepEqual(shader.uniforms.shadowFocus.value.toArray(),[3,4]);assert.ok(shader.vertexShader.includes('groundAnchor'));
 batch.reserve(100);source=batch.meshes[0];cast=batch.meshes[1];assert.equal(cast.instanceMatrix,source.instanceMatrix);source.getMatrixAt(slots[0],matrix);assert.deepEqual(new THREE.Vector3().setFromMatrixPosition(matrix).toArray(),[3,2,4]);batch.release([slots[0]]);cast.getMatrixAt(slots[0],matrix);assert.equal(new THREE.Vector3().setFromMatrixScale(matrix).lengthSq(),0);batch.dispose();
});

test('local sandy banks keep their warm color even inside a fully wetland biome',()=>{
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2},20261125);
 field.biomeAt=()=>({id:'wetland',blend:{temperate:0,taiga:0,dry:0,wetland:1,highland:0,coast:0}});
 field.surfaceAt=()=>({wet:0,shore:1,rock:0,humus:0,variation:0,texture:'shore'});
 const material=new THREE.MeshStandardMaterial(),group=buildChunkTerrainMesh(field,1,1,14,material,material,material),g=group.children[0].geometry,p=g.getAttribute('position'),c=g.getAttribute('color');let dry=0;
 for(let i=0;i<p.count;i++)if(p.getY(i)>=field.preset.waterLevel){dry++;assert.ok(c.getX(i)>c.getY(i));assert.ok(c.getY(i)>c.getZ(i));}
 assert.ok(dry>0);for(const mesh of group.children)mesh.geometry.dispose();material.dispose();
});

test('water review finds generated water and a dry unblocked bank, rather than the obsolete fixed coordinates',()=>{
 const w={waterLevel:0,heightAt:(x,z)=>Math.abs(x-72)<12&&Math.abs(z+24)<20?-1:1,blocked:(x,z)=>x>80};
 const p=waterViewPoint(w,{x:0,z:0},96);assert.ok(p);assert.ok(w.heightAt(p.x,p.z)>=0);assert.equal(w.blocked(p.x,p.z),false);
 assert.ok(Math.hypot(p.x-72,p.z+24)<32);assert.equal(waterViewPoint({...w,heightAt:()=>1},{x:0,z:0},32),null);
});

test('NPC navigation yields within budget, fairly completes routes and discards superseded schedules',()=>{
 let time=0,calls=0;const world={waterLevel:-1,heightAt:()=>{calls++;time+=.004;return 0;},blocked:(x,z)=>x>5&&x<9&&Math.abs(z)<3};
 const jobs=new NavigationJobs();jobs.request('a','old',{x:0,z:0},{x:18,z:0},world);jobs.step(.3,()=>time);assert.ok(calls>0);assert.equal(jobs.size,1);
 jobs.request('a','new',{x:0,z:0},{x:-5,z:0},world);jobs.request('b','work',{x:0,z:0},{x:12,z:5},world);let ready=[];
 for(let i=0;i<2000&&jobs.size;i++){const before=time;ready.push(...jobs.step(.3,()=>time));assert.ok(time-before<4,'One NPC search must not consume the complete search in one frame');}
 assert.equal(jobs.size,0);assert.deepEqual(new Set(ready.map(r=>r.key)),new Set(['new','work']));
 for(const r of ready){const to=r.id==='a'?{x:-5,z:0}:{x:12,z:5};assert.deepEqual(r.route,findRoute({x:0,z:0},to,world,.65,2500));assert.ok(r.route.every(p=>!world.blocked(p.x,p.z)));}
 jobs.request('a','discard',{x:0,z:0},{x:30,z:30},world);jobs.clear();assert.equal(jobs.size,0);assert.deepEqual(jobs.step(),[]);
});

test('scene review measures sRGB HSV and green hue, excluding HUD and transparent pixels',()=>{
 const pixels=new Uint8Array([0,255,0,255,255,128,0,255,128,128,128,255,0,255,0,0]);
 const a=sceneColors(pixels,4,1);assert.equal(a.pixels,3);assert.ok(Math.abs(a.meanValue-(2+128/255)/3)<1e-10);assert.equal(a.greenPercent,100/3);
 const b=sceneColors(pixels,4,1,[{x:0,y:0,width:1,height:1}]);assert.equal(b.pixels,2);assert.equal(b.greenPercent,0);assert.equal(b.passes,true);
 assert.equal(sceneColors(new Uint8Array(4),1,1).passes,false);assert.throws(()=>sceneColors(pixels,1,1));
});
test('framebuffer bottom-up rows map to top-left HUD rectangles without changing pixels',()=>{
 const pixels=new Uint8Array([255,0,0,255,0,255,0,255]),before=pixels.slice();
 assert.equal(sceneColors(pixels,1,2,[{x:0,y:0,width:1,height:1}],true).greenPercent,0);
 assert.equal(sceneColors(pixels,1,2,[{x:0,y:0,width:1,height:1}],false).greenPercent,100);assert.deepEqual(pixels,before);
});
test('streaming changes upload only edited slots; full camera turns still upload every changed matrix',()=>{
 const geometry=new THREE.PlaneGeometry(),material=new THREE.MeshBasicMaterial(),mesh=new THREE.InstancedMesh(geometry,material,8),m=new THREE.Matrix4();
 mesh.count=8;mesh.setMatrixAt(3,m.makeTranslation(2,0,0));mesh.setColorAt(3,new THREE.Color('red'));changedInstance(mesh,3,true);
 assert.deepEqual(mesh.instanceMatrix.updateRanges,[{start:48,count:16}]);assert.deepEqual(mesh.instanceColor.updateRanges,[{start:9,count:3}]);
 faceInstancesToCamera(mesh,new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.8));assert.deepEqual(mesh.instanceMatrix.updateRanges,[]);mesh.getMatrixAt(3,m);assert.equal(m.elements[12],2);
 const batch=new PropBatch([{geometry,material,billboard:true}]);const slots=batch.reserve(4);batch.meshes[0].instanceMatrix.clearUpdateRanges();batch.release([slots[2]]);assert.deepEqual(batch.meshes[0].instanceMatrix.updateRanges,[{start:32,count:16}]);batch.meshes[0].getMatrixAt(slots[2],m);assert.equal(new THREE.Vector3().setFromMatrixScale(m).lengthSq(),0);batch.dispose();mesh.dispose();
});
test('outside light pool stays at three shader lights across day, night and torch use; crystal makes four',()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 const lamps=new OutdoorLamps();try{
  const points=Array.from({length:8},(_,i)=>({id:'lamp-'+i,x:i*2,y:0,z:0})),p={x:0,z:0};
  const allocated=lamps.root.children.filter(o=>o.isPointLight);assert.equal(allocated.length,3);
  for(const hour of [8,19,23,8]){lamps.update(points,p,hour,true,1);assert.equal(allocated.filter(l=>l.visible).length,3);assert.ok(lamps.activeLights+1<=4);}
  lamps.update(points,p,23,true,2,{x:1,y:2,z:3});assert.equal(lamps.activeLights,2);assert.equal(allocated[2].intensity,7);assert.deepEqual(allocated[2].position.toArray(),[1.6,3.5,3]);
  lamps.update(points,p,23,false,2,{x:1,y:2,z:3});assert.equal(lamps.activeLights,0);assert.equal(allocated.filter(l=>l.intensity>0).length,1);
  lamps.update([],p,8,true,1);assert.equal(allocated.filter(l=>l.intensity>0).length,0);assert.equal(allocated.filter(l=>l.visible).length,3);
 }finally{lamps.dispose();globalThis.document=previous;}
});
