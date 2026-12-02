import * as THREE from 'three';
import {ANIMALS} from './catalog-data.ts';
import {redrawnProp,animalFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import type {Animal} from './wildlife.ts';
import {handcraftedSite} from './handcrafted-sites.ts';
const wolfHill=handcraftedSite('L14');
export class WildlifeView {
 readonly root=new THREE.Group();private views=new Map<string,THREE.Mesh>();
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
   const size=1.8;
   const bob=(action?(direction===0?[0,3,6,0]:[0,2,3,0]):[0,-1,0,1])[column];
   const row=(direction===0?26:24)+bob;
   eyes.children[0].position.set(((direction===0?28.5:43.5)-32)*size/64,(54-row)*size/64,.012);
   eyes.children[1].position.set((35.5-32)*size/64,(54-row)*size/64,.012);
   eyes.children[1].visible=direction===0;
 }
 update(animals:Map<string,Animal>,camera:THREE.Camera,visible:boolean,wolfMoon=false){
  this.root.visible=visible;for(const [id,m]of this.views)if(!animals.has(id)){m.removeFromParent();m.geometry.dispose();(m.material as THREE.Material).dispose();this.views.delete(id);}
  for(const a of animals.values()){let m=this.views.get(a.id);if(!m){const art=redrawnProp(a.species);if(!art)continue;const size=a.species==='animal_marsh_frog'?1.15:a.species==='animal_giant_eel'?2.2:a.species==='animal_cave_beetle'?2.3:['animal_bear','animal_deer','animal_boar'].includes(a.species)?3:ANIMALS[a.species].group==='Dưới nước'?1.2:1.8;const g=new THREE.PlaneGeometry(size,size);g.translate(0,size/2-10/64*size,0);m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.layers.set(1);this.root.add(m);this.views.set(a.id,m);}
   camera.getWorldQuaternion(m.quaternion);m.position.set(a.x,a.y+(a.species==='animal_marsh_frog'&&a.state!=='rest'?Math.max(0,Math.sin(((a.phase*1.4)%1-.25)/.55*Math.PI))*.3:0),a.z);const heading=a.heading??(a.face>0?Math.PI/2:-Math.PI/2),relative=heading-Math.atan2(camera.position.x-a.x,camera.position.z-a.z),direction=Math.cos(relative)>.55?0:Math.cos(relative)<-.55?2:1,action=a.species==='animal_marsh_frog'?a.state==='rest':a.state==='windup'||a.state==='recover',column=a.species==='animal_marsh_frog'?(a.state==='rest'?Math.floor(a.phase*2)%2:Math.min(3,Math.floor((a.phase*1.4)%1*4))):a.state==='rest'?0:Math.floor(a.phase*(a.state==='roam'?5:9))%4,frame=animalFrame(a.species,action,direction,column);if(frame){const material=m.material as THREE.MeshStandardMaterial;material.map=frame.map;material.normalMap=frame.normalMap;material.userData.spriteNormalMap=frame.normalMap;}m.scale.x=direction===1&&Math.sin(relative)<0?-1:1;(m.material as THREE.MeshStandardMaterial).color.set(a.state==='windup'?'#ffb19b':'#ffffff');
   if(a.species==='animal_wolf')this.wolfEyes(m,wolfMoon&&Math.hypot(a.x-wolfHill.x,a.z-wolfHill.z)<wolfHill.areaRadius,direction,action,column);
  }
 }
 dispose(){for(const m of this.views.values()){m.geometry.dispose();(m.material as THREE.Material).dispose();}this.eyeGeometry.dispose();this.eyeMaterial.dispose();this.views.clear();this.root.removeFromParent();}
}
