import {silverLakeNightStrength} from './silver-lake-light.ts';
import {SilverSparkles} from './silver-sparkles.ts';
import {silverStagFrame,silverStagGrazingFrame} from './silver-lake-art.ts';
import * as THREE from 'three';
import {ANIMALS} from './catalog-data.ts';
import {redrawnProp,animalFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import type {Animal} from './wildlife.ts';
import {handcraftedSite} from './handcrafted-sites.ts';
const wolfHill=handcraftedSite('L14');
const animalExtents:Record<keyof typeof ANIMALS,number>={
 animal_deer:3.5,animal_boar:2.55,animal_bear:4.15,animal_wolf:2.45,animal_fox:1.8,
 animal_rabbit:1.15,animal_squirrel:.98,animal_badger:1.45,animal_hedgehog:.9,
 animal_pheasant:1.48,animal_quail:.88,animal_owl:1.45,animal_duck:1.42,
 animal_beaver:1.83,animal_otter:1.58,animal_carp:1.2,animal_trout:1.2,animal_catfish:1.38,
 animal_crab:.85,animal_shrimp:.65,animal_bat:1.42,animal_cave_beetle:2.3,
 animal_cave_spitter:2.45,animal_giant_eel:2.6,animal_marsh_frog:1.15,
};
export class WildlifeView {
 readonly root=new THREE.Group();private views=new Map<string,THREE.Mesh>();private silverGlints=new Map<string,SilverSparkles>();
 private readonly bodyShapes=new Map<number,THREE.PlaneGeometry>();
 private bodyShape(size:number){
   let geometry=this.bodyShapes.get(size);
   if(!geometry){
     geometry=new THREE.PlaneGeometry(size,size);
     geometry.translate(0,size*(.5-10/64),0);
     this.bodyShapes.set(size,geometry);
   }
   return geometry;
 }
 private readonly cameraOrientation=new THREE.Quaternion();
 private readonly frustum=new THREE.Frustum();
 private readonly projectionView=new THREE.Matrix4();
 private readonly bounds=new THREE.Sphere();
 private readonly eyeGeometry=new THREE.PlaneGeometry(.055,.043);
 private readonly eyeMaterial=new THREE.MeshBasicMaterial({color:'#ff459e',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 private wolfEyes(mesh:THREE.Mesh,visible:boolean,direction:number,action:boolean,column:number){
   let eyes=mesh.getObjectByName('wolf-moon-eyes');
   if(!eyes&&visible){
     eyes=new THREE.Group();
     eyes.name='wolf-moon-eyes';
     for(let i=0;i<2;i++){
       const eye=new THREE.Mesh(this.eyeGeometry,this.eyeMaterial);
       eye.layers.set(1);
       eyes.add(eye);
     }
     mesh.add(eyes);
   }
   if(!eyes)return;
   eyes.visible=visible&&direction!==2;
   if(!eyes.visible)return;
   const size=animalExtents.animal_wolf;
   const bob=(action?(direction===0?[0,3,6,0]:[0,2,3,0]):[0,-1,0,1])[column];
   const row=(direction===0?26:24)+bob;
   eyes.children[0].position.set(((direction===0?28.5:43.5)-32)*size/64,(54-row)*size/64,.012);
   eyes.children[1].position.set((35.5-32)*size/64,(54-row)*size/64,.012);
   eyes.children[1].visible=direction===0;
 }
 update(animals:Map<string,Animal>,camera:THREE.Camera,visible:boolean,wolfMoon=false,hour=12){
  this.root.visible=visible;if(!visible)return;
  camera.getWorldQuaternion(this.cameraOrientation);
  this.projectionView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  this.frustum.setFromProjectionMatrix(this.projectionView,camera.coordinateSystem,camera.reversedDepth);
  for(const [id,m]of this.views)if(!animals.has(id)){this.silverGlints.get(id)?.dispose();this.silverGlints.delete(id);m.removeFromParent();(m.material as THREE.Material).dispose();this.views.delete(id);}
  for(const a of animals.values()){
   let m=this.views.get(a.id);
   // The foot pivot is offset and frogs can jump above it.
   this.bounds.center.set(a.x,a.y,a.z);
   this.bounds.radius=animalExtents[a.species]+.3;
   if(!this.frustum.intersectsSphere(this.bounds)){
     if(m)m.visible=false;
     continue;
   }
   if(m)m.visible=true;
   if(!m){const art=redrawnProp(a.species);if(!art)continue;const size=animalExtents[a.species];const g=this.bodyShape(size);const material=createLitSpriteMaterial(art.map,art.normalMap);material.userData.spritePixelGrid=new THREE.Vector2(64,64);m=new THREE.Mesh(g,material);m.layers.set(1);this.root.add(m);this.views.set(a.id,m);}
   m.quaternion.copy(this.cameraOrientation);m.position.set(a.x,a.y+(a.species==='animal_marsh_frog'&&a.state!=='rest'?Math.max(0,Math.sin(((a.phase*1.4)%1-.25)/.55*Math.PI))*.3:0),a.z);const heading=a.heading??(a.face>0?Math.PI/2:-Math.PI/2),relative=heading-Math.atan2(camera.position.x-a.x,camera.position.z-a.z),direction=Math.cos(relative)>.55?0:Math.cos(relative)<-.55?2:1,action=a.species==='animal_marsh_frog'?a.state==='rest':a.state==='windup'||a.state==='recover',column=a.species==='animal_marsh_frog'?(a.state==='rest'?Math.floor(a.phase*2)%2:Math.min(3,Math.floor((a.phase*1.4)%1*4))):a.state==='rest'?0:Math.floor(a.phase*(a.state==='roam'?5:9))%4,frame=a.variant==='silver-stag'?(a.state==='rest'?silverStagGrazingFrame(direction,[0,1,2,1,2,3][Math.floor(a.phase*1.5)%6]):silverStagFrame(direction,column)):animalFrame(a.species,action,direction,column);if(frame){const material=m.material as THREE.MeshStandardMaterial;material.map=frame.map;material.normalMap=frame.normalMap;material.userData.spriteNormalMap=frame.normalMap;if(a.variant==='silver-stag'){(material.userData.spritePixelGrid as THREE.Vector2).set(512,a.state==='rest'?384:768);const hadGlow=!!material.emissiveMap;material.emissiveMap=frame.glowMap??null;if(!hadGlow)material.needsUpdate=true;material.emissive.set('#c5e8ff');material.emissiveIntensity=.2+silverLakeNightStrength(hour)*2.1;let glints=this.silverGlints.get(a.id);if(!glints){glints=new SilverSparkles(Array.from({length:9},(_,i)=>({x:Math.sin(i*2.4)*.8,y:.8+(i%4)*.45,z:.06})),3.5);m.add(glints);this.silverGlints.set(a.id,glints);}glints.update(performance.now()*.001+a.phase);m.position.y+=3.5*(.9-54/64)*(a.size??1);}}m.scale.setScalar(a.size??1);m.scale.x*=direction===1&&Math.sin(relative)<0?-1:1;(m.material as THREE.MeshStandardMaterial).color.set(a.state==='windup'?'#ffb19b':'#ffffff');
   if(a.species==='animal_wolf')this.wolfEyes(m,wolfMoon&&Math.hypot(a.x-wolfHill.x,a.z-wolfHill.z)<wolfHill.areaRadius,direction,action,column);
  }
 }
 dispose(){for(const g of this.silverGlints.values())g.dispose();this.silverGlints.clear();for(const m of this.views.values()){(m.material as THREE.Material).dispose();}for(const geometry of this.bodyShapes.values())geometry.dispose();this.bodyShapes.clear();this.eyeGeometry.dispose();this.eyeMaterial.dispose();this.views.clear();this.root.removeFromParent();}
}
