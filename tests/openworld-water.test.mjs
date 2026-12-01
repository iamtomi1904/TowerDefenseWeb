import test from 'node:test';
import assert from 'node:assert/strict';
import {channelDepth,canWade,waterDepth,underwaterShade} from '../src/openworld/water.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {canTraverse} from '../src/openworld/traversal.ts';
import * as THREE from 'three';
import {createLitSpriteMaterial,updateSpriteWater} from '../src/openworld/sprite-lighting.ts';

test('river depth increases toward the center; streams are shallow; attenuation increases continuously',()=>{
  assert.ok(channelDepth(0,5,'river')>channelDepth(3,5,'river'));
  assert.ok(channelDepth(3,5,'river')>channelDepth(5,5,'river'));
  assert.ok(channelDepth(0,2,'stream')<0.95);
  assert.equal(waterDepth(2,-0.25),0);assert.equal(waterDepth(-0.85,-0.25),0.6);
  assert.equal(underwaterShade(0),0);assert.ok(underwaterShade(2)>underwaterShade(0.5));assert.ok(underwaterShade(100)<1.000001);
});
test('actual river terrain has several bed depths while preserving dry camp and saved foundations',()=>{
  const p={forestLandscape:true,tileSize:2,stepHeight:0.85,spawnFlatRadius:14,spawnHeight:0,waterLevel:-0.25};
  const a=new TerrainField(p,20261125),b=new TerrainField(p,20261125);
  const depths=new Set();let deep=0,shallow=0;
  for(let z=-100;z<=100;z+=2)for(let x=22;x<=70;x+=2){const d=a.waterDepthAt(x,z);assert.equal(d,b.waterDepthAt(x,z));if(d>0)depths.add(d.toFixed(2));if(d>0.95)deep++;else if(d>0)shallow++;}
  assert.ok(depths.size>=3);assert.ok(deep>100&&shallow>100);assert.equal(a.waterDepthAt(0,0),0);
  const protectedSite=new TerrainField(p,20261125,[{x:48,z:40,y:0,radius:8}]);assert.equal(protectedSite.waterDepthAt(48,40),0);
});
test('wading cannot tunnel across a deep channel, but old saves can retreat across its flat bed',()=>{
  assert.equal(canWade(0,0.6),true);assert.equal(canWade(0.6,1.45),false);assert.equal(canWade(2,2),true);assert.equal(canWade(2,1.4),true);
  const field={preset:{forestLandscape:true,waterLevel:0},heightAt:x=>x>0.8&&x<1.2?-2:0};
  assert.equal(canTraverse(field,{x:0,z:0},{x:2,z:0},0),false);
  assert.equal(canTraverse({...field,heightAt:()=>-0.6},{x:0,z:0},{x:2,z:0},0),true);
});
test('underwater sprite tint uses world height and can be disabled indoors without rebuilding materials',()=>{
  const material=createLitSpriteMaterial(new THREE.Texture(),new THREE.Texture());
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <color_fragment>\n#include <alphatest_fragment>'};
  material.onBeforeCompile(shader,{});
  assert.match(shader.vertexShader,/modelMatrix\*spriteWorld/);assert.match(shader.fragmentShader,/spriteWater.x-vSpriteWorldY/);
  updateSpriteWater(-0.25,true);assert.equal(shader.uniforms.spriteWater.value.y,1);
  updateSpriteWater(-10,false);assert.equal(shader.uniforms.spriteWater.value.y,0);
  material.dispose();
});
