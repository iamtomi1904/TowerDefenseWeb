import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PixelPost} from '../src/openworld/pixel-post.ts';
import {billboardBasis,enableGpuBillboard,setBillboardBasis} from '../src/openworld/gpu-billboard.ts';
import {createLitSpriteMaterial} from '../src/openworld/sprite-lighting.ts';
import {linkInstancedShadow} from '../src/openworld/instanced-shadows.ts';

test('bloom evaluates its blur at half resolution while the main image and dream stay native',()=>{
 const post=new PixelPost();
 let bound=null;
 const passes=[];
 const renderer={
  getDrawingBufferSize:target=>target.set(1279,719),
  setRenderTarget:target=>bound=target,
  render:()=>passes.push(bound&&[bound.width,bound.height]),
 };
 post.setEffects(true,false,100);
 post.begin(renderer);
 assert.deepEqual([bound.width,bound.height],[1279,719]);
 assert.equal(bound.texture.magFilter,THREE.NearestFilter);
 post.present(renderer);
 assert.deepEqual(passes,[[640,360],null]);
 passes.length=0;
 post.setEffects(false,true,200);
 post.begin(renderer);
 assert.equal(bound,post.target);
 post.present(renderer);
 assert.deepEqual(passes,[null]);
 passes.length=0;
 post.setEffects(false,false,300);
 post.begin(renderer);post.present(renderer);
 assert.deepEqual(passes,[]);
 post.dispose();
});

test('chunk card geometry, water clipping and its projected shadow share the GPU camera basis',()=>{
 const geometry=new THREE.PlaneGeometry(2,4),texture=new THREE.Texture();
 const material=createLitSpriteMaterial(texture,texture);
 const shadowMaterial=new THREE.MeshBasicMaterial({map:texture});
 enableGpuBillboard(material);
 const card=new THREE.InstancedMesh(geometry,material,1),shadow=new THREE.InstancedMesh(geometry,shadowMaterial,1);
 card.setMatrixAt(0,new THREE.Matrix4().makeTranslation(4,2,8));
 linkInstancedShadow(shadow,card);
 const cardShader={...THREE.ShaderLib.standard,uniforms:{}};
 const shadowShader={...THREE.ShaderLib.basic,uniforms:{}};
 material.onBeforeCompile(cardShader,undefined);
 shadowMaterial.onBeforeCompile(shadowShader,undefined);
 assert.equal(cardShader.uniforms.billboardBasis,billboardBasis);
 assert.equal(shadowShader.uniforms.billboardBasis,billboardBasis);
 assert.match(cardShader.vertexShader,/spriteWorld=orientedBillboard\(instanceMatrix\)/);
 assert.match(cardShader.vertexShader,/mat3\( orientedBillboard\(instanceMatrix\) \)/);
 assert.match(shadowShader.vertexShader,/cardPosition=modelMatrix\*orientedBillboard\(instanceMatrix\)/);
 const before=card.instanceMatrix.array.slice(),version=card.instanceMatrix.version;
 setBillboardBasis(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/3));
 assert.ok(Math.abs(billboardBasis.value.elements[0]-.5)<1e-8);
 assert.equal(card.instanceMatrix.version,version);
 assert.deepEqual(card.instanceMatrix.array,before);
 assert.equal(shadow.instanceMatrix,card.instanceMatrix);
 card.dispose();shadow.dispose();shadowMaterial.dispose();material.dispose();geometry.dispose();texture.dispose();
});
