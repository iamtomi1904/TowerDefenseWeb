import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import fs from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
let source=await fs.readFile(new URL('../src/openworld/character.ts',import.meta.url),'utf8');
// Movement uses real terrain/math/materials; omit browser-only frame factories.
source=source.replace(/^import .*pixel-sprites[.]ts';$/m,'const createExplorerFrames=()=>{throw Error("Browser-only frame factory");};').replace(/^import .*sprite-assets[.]ts';$/m,'const weaponFrame=()=>null,armorFrame=()=>null;');
source=source.replace(/from '([^']+)'/g,(_,p)=>'from '+JSON.stringify(p.startsWith('.')?new URL('../src/openworld/'+p.slice(2),import.meta.url).href:import.meta.resolve(p)));
const js=stripTypeScriptTypes(source);
const {ExplorerCharacter}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
import {SurvivalState} from '../src/openworld/survival.ts';
import {canTraverse} from '../src/openworld/traversal.ts';
function swimmer(){
 const p=Object.create(ExplorerCharacter.prototype);
 Object.assign(p,{armorParts:new Map(),armorVisual:{},preset:{walkSpeed:5,sprintSpeed:8,turnSpeed:10,colliderRadius:.35,gravity:20,jumpVelocity:7},root:new THREE.Group(),sprite:new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshStandardMaterial()),shadowMesh:new THREE.Mesh(),swimRing:new THREE.Mesh(),swimPlane:new THREE.Plane(new THREE.Vector3(0,1,0)),movementFactor:1,velocityY:0,grounded:true,speed:0,facingAngle:0,animTime:0,actionTime:0,hitTime:0,impactPause:0,swimExhausted:false});return p;
}
const field={preset:{forestLandscape:true,waterLevel:0},heightAt:(x)=>x<1?0:x<2?-.6:x<5?-3:0};
test('player walks into deep water, floats, swims across and returns to dry ground',()=>{
 const p=swimmer();p.placeAt(0,0,field);let swam=false;
 for(let i=0;i<400;i++){p.update(.02,new THREE.Vector2(1,0),0,false,false,field,[]);if(p.isSwimming){swam=true;assert.equal(p.root.position.y,-1.05);assert.equal(p.velocityY,0);assert.equal(p.sprite.material.clippingPlanes.length,1);}}
 assert.ok(swam);assert.ok(p.root.position.x>5);assert.equal(p.isSwimming,false);assert.equal(p.root.position.y,0);assert.equal(p.sprite.material.clippingPlanes.length,0);
});
test('swimming still blocks high banks and colliders, including long crossing sweeps',()=>{
 assert.equal(canTraverse(field,{x:2,z:0},{x:4,z:0},-1.05,.48,true),true);
 assert.equal(canTraverse({...field,heightAt:x=>x>3?2:-3},{x:2,z:0},{x:4,z:0},-1.05,.48,true),false);
 const p=swimmer();p.placeAt(2.5,0,field);for(let i=0;i<100;i++)p.update(.02,new THREE.Vector2(1,0),0,false,false,field,[{x:3.5,z:0,radius:.5}]);assert.ok(p.root.position.x<3);
});
test('deep save spawns afloat; exhaustion slows swimming without trapping the player',()=>{
 const p=swimmer();p.placeAt(3,0,field);assert.equal(p.root.position.y,-1.05);p.swimExhausted=true;
 for(let i=0;i<20;i++)p.update(.02,new THREE.Vector2(1,0),0,true,true,field,[]);
 assert.ok(p.root.position.x>3);assert.equal(p.isSprinting,false);assert.equal(p.velocityY,0);assert.ok(p.speed<2);
 const a=new SurvivalState();for(let i=0;i<100;i++)a.update(.1,false,true);assert.ok(Math.abs(a.stamina-40)<1e-6);a.update(1,false,false);assert.ok(Math.abs(a.stamina-48)<1e-6);
});

test('Silver Lake uses its elevated waterline immediately and swims beyond the narrow shallow rim',async()=>{
 const {TerrainField}=await import('../src/openworld/terrain.ts'),{WORLD_PRESETS}=await import('../src/openworld/presets.ts');
 const f=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2,chapterOne:true},20261125),p=swimmer();
 for(const [x,z]of [[224,-236],[224,-214]]){p.placeAt(x,z,f);assert.equal(p.isSwimming,true);assert.ok(Math.abs(p.root.position.y-(f.waterLevelAt(x,z)-1.05))<1e-6);assert.equal(p.swimRing.visible,true);assert.equal(p.sprite.material.clippingPlanes.length,1);assert.equal(p.swimPlane.constant,-f.waterLevelAt(x,z));p.update(.02,new THREE.Vector2(),0,false,false,f,[]);assert.equal(p.isSwimming,true);}
 p.placeAt(224,-211,f);assert.equal(p.isSwimming,false);assert.equal(p.swimRing.visible,false);
});
