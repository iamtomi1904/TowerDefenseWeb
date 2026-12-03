import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WorldCameraController} from '../src/openworld/camera.ts';

function scene(run){
 const previous=globalThis.window,win=new EventTarget(),canvas=new EventTarget();
 Object.assign(win,{innerWidth:1280,innerHeight:720});globalThis.window=win;
 const camera=new WorldCameraController(canvas),field={heightAt:()=>4};
 const focus=new THREE.Vector3(10,4,20);camera.resetIsometric(11,focus);camera.update(focus,1,field);
 try{run({camera,canvas,win,field,focus});}finally{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;}
}
function send(target,type,properties){const event=new Event(type,{cancelable:true});Object.assign(event,properties);target.dispatchEvent(event);return event;}

test('pointer drags, rotation commands and reflection retain the fixed dimetric orientation',()=>scene(({camera,canvas,win,field,focus})=>{
 const initial=camera.activeCamera.quaternion.clone();
 for(const button of [0,2]){send(canvas,'pointerdown',{button,clientX:20,clientY:20});send(win,'pointermove',{clientX:400,clientY:300});send(win,'pointerup',{});}
 camera.rotateStep(Math.PI/2);camera.toggleMode();camera.inspectReflection();camera.update(focus,1,field);
 assert.equal(camera.mode,'isometric');assert.equal(camera.activeCamera.isOrthographicCamera,true);
 assert.ok(camera.activeCamera.quaternion.angleTo(initial)<1e-6);
}));

test('wheel zoom remains available and following a raised surface preserves its actual world height',()=>scene(({camera,canvas,field,focus})=>{
 const initialZoom=camera.isoZoom,initialHeight=camera.activeCamera.position.y;
 const wheel=send(canvas,'wheel',{deltaY:-100});assert.equal(wheel.defaultPrevented,true);assert.ok(camera.isoZoom<initialZoom);
 const raised=focus.clone().add(new THREE.Vector3(0,5,0));camera.update(raised,1,field);
 assert.ok(Math.abs(camera.activeCamera.position.y-initialHeight-5)<1e-5);
 assert.equal(camera.activeCamera.isOrthographicCamera,true);
}));
