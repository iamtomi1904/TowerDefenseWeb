import {syncLandmarkLighting,landmarkGlowIntensity} from '../src/openworld/landmark-sprite-layers.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rootLanternModel,purifyPillarModel,petrifiedPersonModel,detailedCouncilMenhirModel,naturalSceneryModel,crystalMirrorModel,runeDoorModel,disposeLandmarkMaterial} from '../src/openworld/landmark-25d.ts';

function textures(run){const previous=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=()=>new THREE.Texture();try{run();}finally{THREE.TextureLoader.prototype.load=previous;}}

test('depleted chapter crystal keeps a finite sprite and stops emitting until restored',()=>textures(()=>{
 const active=naturalSceneryModel('nature_lam_crystal_l','nature_lam_crystal_l',3),empty=naturalSceneryModel('nature_lam_crystal_l','nature_lam_crystal_l_depleted',3);
 assert.ok(active&&empty);assert.equal(empty.geometry.type,'PlaneGeometry');
 assert.ok([...empty.geometry.attributes.position.array].every(Number.isFinite));
 assert.equal(empty.material.emissiveMap,null);assert.equal(empty.material.emissiveIntensity,0);
 assert.notEqual(empty.material.color.getHex(),active.material.color.getHex());
 for(const model of [active,empty]){model.geometry.dispose();disposeLandmarkMaterial(model.material);}
}));

test('independent mirror and door atlas textures are released without sharing state',()=>textures(()=>{
 const first=crystalMirrorModel(2.1),second=crystalMirrorModel(2.1,true),door=runeDoorModel();
 assert.notEqual(first.material.map,second.material.map);assert.notEqual(first.material.map.offset.y,second.material.map.offset.y);
 for(const mesh of [first,second,door]) assert.equal(mesh.material.emissiveMap,mesh.material.map);
 let released=0;for(const mesh of [first,second,door]){mesh.material.map.addEventListener('dispose',()=>released++);mesh.geometry.dispose();disposeLandmarkMaterial(mesh.material);}
 assert.equal(released,3);
}));

test('council sprites provide finite front-facing rune anchors for both standing and fallen stones',()=>textures(()=>{
 for(const fallen of [false,true]){
  const stone=detailedCouncilMenhirModel(5,fallen);
  const rune=new THREE.Object3D();rune.position.fromArray(stone.userData.runePosition);rune.rotation.x=stone.userData.runeRotationX;stone.add(rune);stone.updateMatrixWorld(true);
  assert.ok([...rune.matrixWorld.elements].every(Number.isFinite));
  assert.equal(stone.userData.landmark25d,true);
  assert.ok(rune.position.z>0);
  stone.geometry.dispose();disposeLandmarkMaterial(stone.material);
 }
}));

test('every painted petrified pose retains its own awakening overlay',()=>textures(()=>{
 const trees=['a','b','c'].map(pose=>petrifiedPersonModel(pose,4));
 for(const tree of trees){const glow=tree.children[0];assert.ok(glow.isMesh);assert.equal(glow.visible,false);assert.equal(glow.userData.gardenWake.value,0);assert.notEqual(glow.geometry,tree.geometry);tree.geometry.dispose();glow.geometry.dispose();disposeLandmarkMaterial(tree.material);disposeLandmarkMaterial(glow.material);}
 assert.notEqual(trees[0].children[0].userData.gardenWake,trees[1].children[0].userData.gardenWake);
}));

test('purification pillars distinguish binding roots, an unlit released pillar, and a lit flame',()=>textures(()=>{
 const bound=purifyPillarModel(4,'bound'),free=purifyPillarModel(4,'free'),lit=purifyPillarModel(4,'lit');
 assert.equal(bound.children.length,1);assert.equal(free.children.length,0);assert.equal(lit.children.length,0);
 for(const pillar of [bound,free]){assert.equal(pillar.material.emissiveMap,null);assert.equal(pillar.material.emissiveIntensity,0);}
 assert.ok(lit.material.emissiveMap);assert.ok(lit.material.emissiveIntensity>0);
 for(const pillar of [bound,free,lit])pillar.traverse(part=>{if(part.isMesh){part.geometry.dispose();disposeLandmarkMaterial(part.material);}});
}));

test('root lantern starts dark with one stationary body and a selective light layer',()=>textures(()=>{
 const lamp=rootLanternModel(),light=lamp.children[0];
 assert.equal(lamp.material.emissiveMap,null);assert.equal(lamp.material.emissiveIntensity,0);
 assert.equal(light.visible,false);assert.equal(light.material.map,light.material.emissiveMap);assert.notEqual(light.material.map,lamp.material.map);
 assert.equal(light.userData.rootLanternLight,true);assert.deepEqual(light.scale.toArray(),[1,1,1]);
 lamp.traverse(part=>{if(part.isMesh){part.geometry.dispose();disposeLandmarkMaterial(part.material);}});
}));

test('redrawn dry roots do not inherit a missing chapter glow while corrupted roots keep selective emission',()=>textures(()=>{
 const dry=naturalSceneryModel('nature_giant_root_dry'),black=naturalSceneryModel('nature_black_root');
 assert.equal(dry.material.emissiveMap,null);
 assert.ok(black.material.emissiveMap);
 for(const model of [dry,black]){model.geometry.dispose();disposeLandmarkMaterial(model.material);}
}));

test('reconstructed scenery keeps sprite lighting and day/night emission after resource state replacement',()=>textures(()=>{
 const part=naturalSceneryModel('nature_lam_crystal_l'),mesh=new THREE.Mesh(part.geometry,part.material);
 assert.equal(mesh.geometry.userData.landmarkArt,'nature_lam_crystal_l');
 syncLandmarkLighting(mesh,0);assert.ok(mesh.layers.isEnabled(1));assert.equal(mesh.layers.isEnabled(0),false);
 assert.equal(mesh.material.emissiveIntensity,landmarkGlowIntensity('nature_lam_crystal_l',0));
 syncLandmarkLighting(mesh,1);assert.equal(mesh.material.emissiveIntensity,landmarkGlowIntensity('nature_lam_crystal_l',1));
 mesh.geometry.dispose();disposeLandmarkMaterial(mesh.material);
 const empty=naturalSceneryModel('nature_lam_crystal_l','nature_lam_crystal_l_depleted'),spent=new THREE.Mesh(empty.geometry,empty.material);
 syncLandmarkLighting(spent,0);assert.equal(spent.material.emissiveMap,null);assert.equal(spent.material.emissiveIntensity,0);
 spent.geometry.dispose();disposeLandmarkMaterial(spent.material);
}));
