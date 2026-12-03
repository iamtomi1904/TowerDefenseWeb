import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ExplorerCharacter} from '../src/openworld/character.ts';
import {DEFAULT_CHARACTER_PRESET} from '../src/openworld/presets.ts';
import {paintHero} from '../src/openworld/hero-doll.ts';
import {HERO_ACTION_DURATION} from '../src/openworld/hero-poses.ts';

// Canvas storage only: these tests exercise runtime action selection, not a WebGL renderer.
globalThis.ImageData=class {constructor(data,width,height){Object.assign(this,{data,width,height});}};
globalThis.document={createElement(tag){assert.equal(tag,'canvas');const canvas={width:0,height:0,pixels:null};const ctx={putImageData(image){canvas.pixels=new Uint8ClampedArray(image.data);},fillRect(){for(let i=0;i<canvas.pixels.length;i+=4)if(canvas.pixels[i+3])canvas.pixels.set([128,128,255],i);}};canvas.getContext=()=>ctx;return canvas;}};
const dry={heightAt:()=>0,preset:{waterLevel:-3,forestLandscape:true}};
const wet={heightAt:()=>-2,preset:{waterLevel:0,forestLandscape:true}};
const camera=new THREE.PerspectiveCamera();camera.position.set(0,6,10);camera.lookAt(0,1,0);camera.updateMatrixWorld();
const target=new THREE.Vector3(10,0,0);
const step=(actor,dt,terrain=dry)=>actor.update(dt,new THREE.Vector2(),0,false,false,terrain,[]);
function assertFrame(actor,action,col,dir=1){actor.faceCamera(camera);assert.ok(Buffer.from(actor.sprite.material.map.image.pixels).equals(Buffer.from(paintHero('lam',dir,col,action))),`runtime did not render ${action}/${dir}/${col}`);}

test('the live character renders each resource action and returns to idle after it ends',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');
 try{for(const action of ['chop','mine','pick','attack','gather']){
  actor.beginAction(target,action);assertFrame(actor,action,0);
  step(actor,HERO_ACTION_DURATION[action]*.55);
  assertFrame(actor,action,2);
  step(actor,1);assert.equal(actor.isActing,false);assertFrame(actor,'walk',0);
 }}finally{actor.dispose();}
});

test('using a bow selects the bow pose; fishing casts transition into the holding loop',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');
 try{
  actor.equippedWeapon='wood_bow';actor.beginAction(target);assertFrame(actor,'bow',0);step(actor,.23);assertFrame(actor,'bow',2);
  actor.equippedWeapon='fishing_rod';actor.usingTool=true;actor.beginAction(target,'fish_cast');assertFrame(actor,'fish_cast',0);
  step(actor,.7);assertFrame(actor,'fish',Math.floor(actor.animTime)%4);
  actor.usingTool=false;assertFrame(actor,'walk',0);
 }finally{actor.dispose();}
});

test('deep water renders a visible swimming stroke and restores walking on shore',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');
 try{
  actor.placeAt(0,0,wet);actor.faceToward(target);step(actor,.25,wet);assert.equal(actor.isSwimming,true);assert.equal(actor.root.position.y,-.78);
  assertFrame(actor,'swim',1);assert.equal(actor.sprite.material.clippingPlanes.length,1);
  step(actor,.25,wet);assertFrame(actor,'swim',2);
  actor.placeAt(0,0,dry);step(actor,.01,dry);assert.equal(actor.isSwimming,false);assertFrame(actor,'walk',0);assert.equal(actor.sprite.material.clippingPlanes.length,0);
 }finally{actor.dispose();}
});
