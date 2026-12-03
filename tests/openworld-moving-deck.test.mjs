import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {applyHorizontalSpriteDepth} from '../src/openworld/sprite-lighting.ts';

test('moving painted decks retain their current world height across shader recompilation',()=>{
 const material=new THREE.MeshStandardMaterial();
 const height=applyHorizontalSpriteDepth(material,3);
 const compile=()=>{const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <dithering_fragment>'};material.onBeforeCompile(shader,{});return shader;};
 const first=compile();assert.equal(first.uniforms.spriteDeckHeight.value,3);
 height.value=8.5;assert.equal(first.uniforms.spriteDeckHeight.value,8.5);
 const rebuilt=compile();assert.equal(rebuilt.uniforms.spriteDeckHeight,height);
 assert.match(rebuilt.fragmentShader,/gl_FragDepth/);
 material.dispose();
});
