import fs from 'node:fs/promises';
import path from 'node:path';
import {root, THREE, load} from './web-export-runtime.mjs';
globalThis.addEventListener=()=>{};
const {WorldCameraController}=await load('camera');
const cases=[];
for(const [width,height] of [[1280,720],[1920,1080],[1024,768]]){
 globalThis.innerWidth=width;globalThis.innerHeight=height;
 const controller=new WorldCameraController({addEventListener(){}});
 const start=new THREE.Vector3(-80,2.55,0);
 controller.resetIsometric(11,start);controller.update(start,1,null);
 const frames=[];
 for(let i=0;i<180;i++){
  const dt=[1/60,1/30,.05][i%3];
  const focus=start.clone().add(new THREE.Vector3(i<80?i*.05:4,i>=90?.85:0,i<80?0:(i-80)*.025));
  controller.update(focus,dt,null);
  const camera=controller.isoCamera;
  const points=[focus.clone(),focus.clone().add(new THREE.Vector3(2,0,0)),focus.clone().add(new THREE.Vector3(0,0,2)),focus.clone().add(new THREE.Vector3(0,2,0))];
  frames.push({dt,focus,eye:camera.position.clone(),points:points.map(world=>({world,viewport:world.clone().project(camera).multiplyScalar(.5).addScalar(.5)}))});
 }
 cases.push({width,height,start,frames});
}
await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/camera-follow.json'),JSON.stringify({cases}));
console.log('SOURCE_CAMERA_FOLLOW_EXPORTED',cases.length*180,'frames');
