import * as THREE from 'three';
import {ANIMALS} from './catalog-data.ts';
import {redrawnProp,animalFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import type {Animal} from './wildlife.ts';
export class WildlifeView {
 readonly root=new THREE.Group();private views=new Map<string,THREE.Mesh>();
 update(animals:Map<string,Animal>,camera:THREE.Camera,visible:boolean){
  this.root.visible=visible;for(const [id,m]of this.views)if(!animals.has(id)){m.removeFromParent();m.geometry.dispose();(m.material as THREE.Material).dispose();this.views.delete(id);}
  for(const a of animals.values()){let m=this.views.get(a.id);if(!m){const art=redrawnProp(a.species);if(!art)continue;const size=a.species==='animal_giant_eel'?2.2:a.species==='animal_cave_beetle'?2.3:['animal_bear','animal_deer','animal_boar'].includes(a.species)?3:ANIMALS[a.species].group==='Dưới nước'?1.2:1.8;const g=new THREE.PlaneGeometry(size,size);g.translate(0,size/2-10/64*size,0);m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.layers.set(1);this.root.add(m);this.views.set(a.id,m);}
   camera.getWorldQuaternion(m.quaternion);m.position.set(a.x,a.y,a.z);const heading=a.heading??(a.face>0?Math.PI/2:-Math.PI/2),relative=heading-Math.atan2(camera.position.x-a.x,camera.position.z-a.z),direction=Math.cos(relative)>.55?0:Math.cos(relative)<-.55?2:1,action=a.state==='windup'||a.state==='recover',frame=animalFrame(a.species,action,direction,a.state==='rest'?0:Math.floor(a.phase*(a.state==='roam'?5:9))%4);if(frame){const material=m.material as THREE.MeshStandardMaterial;material.map=frame.map;material.normalMap=frame.normalMap;material.userData.spriteNormalMap=frame.normalMap;}m.scale.x=direction===1&&Math.sin(relative)<0?-1:1;(m.material as THREE.MeshStandardMaterial).color.set(a.state==='windup'?'#ffb19b':'#ffffff');
  }
 }
 dispose(){for(const m of this.views.values()){m.geometry.dispose();(m.material as THREE.Material).dispose();}this.views.clear();this.root.removeFromParent();}
}
