import fs from 'node:fs/promises';import path from 'node:path';import {root,THREE,load} from './web-export-runtime.mjs';import {capture} from './cave-mesh-export.mjs';
await(await load('sprite-assets')).loadSpriteAssets(true);const {beaconEmberModel}=await load('landmark-25d');const ember=beaconEmberModel(),group=new THREE.Group();group.add(ember);
const camera=new THREE.PerspectiveCamera();camera.position.set(-36.742346,30,-36.742346);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);const facing=camera.getWorldQuaternion(new THREE.Quaternion());ember.quaternion.copy(facing);
const site=await capture(group,'carried-ember');site.x=site.z=0;for(const m of site.meshes)m.blending=ember.material.blending;
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/carried-ember-template.json'),JSON.stringify({seed:0,geometryStride:11,sites:[site],colliders:[]}));
const frames=[];for(const p of [[0,2.55,0],[-80,4,0],[390,15,-220]])for(const pitch of [Math.PI/6,Math.PI/6+.015]){
 camera.position.set(p[0]-36.742346,p[1]+30,p[2]-36.742346);camera.lookAt(p[0],p[1]+(pitch===Math.PI/6?0:1),p[2]);camera.updateMatrixWorld(true);const basis=camera.matrixWorld.elements;ember.position.set(p[0]+basis[0]*.28+basis[8]*.16,p[1]+.82,p[2]+basis[2]*.28+basis[10]*.16);ember.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()));group.updateMatrixWorld(true);frames.push({hero:p,cameraFacing:ember.quaternion.toArray(),position:ember.position.toArray()});
}
await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/carried-ember.json'),JSON.stringify({frames}));console.log('CARRIED_EMBER_SOURCE',site.meshes.length,frames.length);
