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
 try{for(const action of ['chop','mine','pick','attack','gather','land','sow','water','till','feed','build']){
  actor.beginAction(target,action);assertFrame(actor,action,0);
  step(actor,HERO_ACTION_DURATION[action]*.55);
  assertFrame(actor,action,2);
  step(actor,1);assert.equal(actor.isActing,false);assertFrame(actor,'idle',Math.floor(actor.animTime)%4);
 }}finally{actor.dispose();}
});

test('using a bow selects the bow pose; fishing casts transition into the holding loop',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');
 try{
  actor.equippedWeapon='wood_bow';actor.beginAction(target);assertFrame(actor,'bow',0);step(actor,.23);assertFrame(actor,'bow',2);
  actor.equippedWeapon='fishing_rod';actor.usingTool=true;actor.beginAction(target,'fish_cast');assertFrame(actor,'fish_cast',0);
  step(actor,.7);assertFrame(actor,'fish',Math.floor(actor.animTime)%4);
  actor.usingTool=false;assertFrame(actor,'idle',Math.floor(actor.animTime)%4);
 }finally{actor.dispose();}
});

test('deep water renders a visible swimming stroke and restores walking on shore',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');
 try{
  actor.placeAt(0,0,wet);actor.faceToward(target);step(actor,.25,wet);assert.equal(actor.isSwimming,true);assert.equal(actor.root.position.y,-1.05);
  assertFrame(actor,'swim',1);assert.equal(actor.sprite.material.clippingPlanes.length,1);
  step(actor,.25,wet);assertFrame(actor,'swim',2);
  actor.placeAt(0,0,dry);step(actor,.01,dry);assert.equal(actor.isSwimming,false);assertFrame(actor,'idle',Math.floor(actor.animTime)%4);assert.equal(actor.sprite.material.clippingPlanes.length,0);
 }finally{actor.dispose();}
});

test('idle, rising jump, falling and landing render distinct live poses before returning to breathing',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');actor.placeAt(0,0,dry);
 try{
  step(actor,.5);assertFrame(actor,'idle',Math.floor(actor.animTime)%4,0);
  actor.update(.02,new THREE.Vector2(),0,false,true,dry,[]);assert.equal(actor.grounded,false);
  assertFrame(actor,'jump',Math.min(3,Math.max(0,Math.floor((1-actor.velocityY/actor.preset.jumpVelocity)*4))),0);
  for(let i=0;i<100&&actor.velocityY>0;i++)step(actor,.02);
  assert.equal(actor.grounded,false);assertFrame(actor,'fall',Math.min(3,Math.floor(Math.abs(actor.velocityY)/actor.preset.jumpVelocity*4)),0);
  for(let i=0;i<100&&!actor.grounded;i++)step(actor,.02);
  assert.equal(actor.grounded,true);assertFrame(actor,'land',0,0);
  step(actor,.3);assertFrame(actor,'idle',Math.floor(actor.animTime)%4,0);
 }finally{actor.dispose();}
});


test('realm work animates without advancing character movement or combat during a paused dialog',()=>{
 const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');actor.placeAt(0,0,dry);
 try{
  for(const action of ['feed','build']){
   actor.beginAction(target,action);const position=actor.root.position.clone(),velocity=actor.velocityY;
   actor.advanceWorkAnimation(HERO_ACTION_DURATION[action]*.55);assertFrame(actor,action,2);
   assert.ok(actor.root.position.equals(position));assert.equal(actor.velocityY,velocity);
   actor.advanceWorkAnimation(-1);actor.advanceWorkAnimation(NaN);assertFrame(actor,action,2);
   actor.advanceWorkAnimation(1);assert.equal(actor.isActing,false);
  }
  actor.beginAction(target,'attack');actor.advanceWorkAnimation(1);assertFrame(actor,'attack',0);
 }finally{actor.dispose();}
});


test('walk and run alternate planted feet, passing knees and opposite hand swings',async()=>{
 const {heroPose}=await import('../src/openworld/hero-poses.ts');
 for(const action of ['walk','run']){
  const poses=[0,1,2,3].map(c=>heroPose(1,c,action));
  assert.equal(new Set(poses.map(p=>JSON.stringify(p))).size,4);
  assert.ok(poses[1].footL[1]<poses[1].footR[1]);assert.equal(poses[1].footR[1],104);
  assert.ok(poses[3].footR[1]<poses[3].footL[1]);assert.equal(poses[3].footL[1],104);
  assert.ok(poses[0].footL[0]>poses[2].footL[0]);assert.ok(poses[0].handL[0]<poses[2].handL[0]);
  for(const p of poses){for(const side of ['L','R']){const a=p['shoulder'+side],h=p['hand'+side];assert.ok(Math.hypot(h[0]-a[0],h[1]-a[1])<=25.81);}}
 }
});

 test('fitting preview selects exact action, frame and direction without moving the live actor',async()=>{
  const {HERO_ACTIONS}=await import('../src/openworld/hero-poses.ts');const actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');const before=actor.root.position.clone();
  try{for(const action of HERO_ACTIONS)for(let d=0;d<4;d++){actor.setPreviewPose(action,2,d);assertFrame(actor,action,2,d);assert.equal(actor.isActing,false);assert.ok(actor.root.position.equals(before));}actor.setPreviewPose(null);assertFrame(actor,'idle',0,0);}finally{actor.dispose();}
 });
