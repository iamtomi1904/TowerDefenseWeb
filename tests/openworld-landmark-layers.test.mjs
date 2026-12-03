import test from 'node:test';
import assert from 'node:assert/strict';
import {spriteLayerGeometry,landmarkGlowIntensity} from '../src/openworld/landmark-sprite-layers.ts';
import {createLitSpriteMaterial} from '../src/openworld/sprite-lighting.ts';
import * as THREE from 'three';

test('canopy and solid roots reconstruct the original sprite with one foot and no UV gap',()=>{
 const w=34,h=42.5,foot=.985,split=.48,root=spriteLayerGeometry(w,h,foot,0,split),canopy=spriteLayerGeometry(w,h,foot,split,1);
 root.computeBoundingBox();canopy.computeBoundingBox();assert.ok(Math.abs(root.boundingBox.max.y-canopy.boundingBox.min.y)<1e-5);assert.ok(Math.abs(root.boundingBox.min.y-h*(foot-1))<1e-5);assert.ok(Math.abs(canopy.boundingBox.max.y-h*foot)<1e-5);
 const bounds=g=>Array.from({length:g.attributes.uv.count},(_,i)=>g.attributes.uv.getY(i));assert.ok(Math.abs(Math.max(...bounds(root))-Math.min(...bounds(canopy)))<1e-6);assert.equal(Math.min(...bounds(root)),0);assert.equal(Math.max(...bounds(canopy)),1);root.dispose();canopy.dispose();
});

test('solid trunk cannot use focus dither while canopy keeps it; masked magic is stronger at night',()=>{
 const map=new THREE.Texture(),normal=new THREE.Texture(),trunk=createLitSpriteMaterial(map,normal,0,false),canopy=createLitSpriteMaterial(map,normal);
 for(const [material,expected]of [[trunk,0],[canopy,1]]){const shader={uniforms:{},vertexShader:'',fragmentShader:''};material.onBeforeCompile(shader);assert.equal(shader.uniforms.spriteFocusDither.value,expected);material.dispose();}
 assert.ok(landmarkGlowIntensity('lm_mother_tree_awake',0)>landmarkGlowIntensity('lm_mother_tree_awake',1));assert.ok(landmarkGlowIntensity('lm_mother_tree_awake',0)>landmarkGlowIntensity('lm_mother_tree_sleep',0));assert.equal(landmarkGlowIntensity('lm_root_lantern_off',0),0);map.dispose();normal.dispose();
});

test('large landmark material keeps its native rectangular sampling grid in simple pixel mode',()=>{
 const map=new THREE.Texture(),normal=new THREE.Texture(),material=createLitSpriteMaterial(map,normal);material.userData.spritePixelGrid=new THREE.Vector2(768,960);
 const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <map_fragment>'};material.onBeforeCompile(shader);
 assert.deepEqual(shader.uniforms.spritePixelGrid.value.toArray(),[768,960]);assert.ok(shader.fragmentShader.includes('floor(artUV*spritePixelGrid)'));assert.ok(!shader.fragmentShader.includes('artUV*64.0'));
 material.dispose();map.dispose();normal.dispose();
});

test('a loaded 128-pixel boss frame retains twice the sampling detail of a regular actor',()=>{
 for(const [width,height]of [[64,64],[128,128],[192,192],[384,192]]){const map=new THREE.DataTexture(new Uint8Array(width*height*4),width,height),material=createLitSpriteMaterial(map,map),shader={uniforms:{},vertexShader:'',fragmentShader:''};material.onBeforeCompile(shader);assert.deepEqual(shader.uniforms.spritePixelGrid.value.toArray(),[width,height]);material.dispose();map.dispose();}
});
