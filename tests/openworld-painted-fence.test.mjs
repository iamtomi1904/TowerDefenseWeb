import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildFence} from '../src/openworld/base-dressing-view.ts';
import {paintedFenceGeometry} from '../src/openworld/painted-fence.ts';
test('every fence connection mask retains only its connected painted panels',()=>{
 const load=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
 try{for(let mask=0;mask<16;mask++){
  const fence=buildFence(mask),count=[1,2,4,8].filter(bit=>mask&bit).length;
  assert.equal(fence.children.length,count||2);
  fence.traverse(part=>{if(part.isMesh){assert.equal(part.geometry.type,'PlaneGeometry');assert.ok(part.userData.paintedFence);part.geometry.dispose();}});
  fence.children[0].material.dispose();
 }}finally{THREE.TextureLoader.prototype.load=load;}
});
test('fence panel UVs crop padding on all four sides',()=>{
 const g=paintedFenceGeometry(2.6,1.4),uv=g.attributes.uv;
 const us=Array.from({length:uv.count},(_,i)=>uv.getX(i)),vs=Array.from({length:uv.count},(_,i)=>uv.getY(i));
 assert.ok(Math.min(...us)>.1&&Math.max(...us)<.91);assert.ok(Math.min(...vs)>.04&&Math.max(...vs)<=.5);
 g.computeBoundingBox();assert.ok(Math.abs(g.boundingBox.min.y)<1e-6);g.dispose();
});
