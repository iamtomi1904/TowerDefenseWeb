import * as THREE from 'three';
import {chapterActorFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
export const NPC_REVIEW_ACTORS={npc_elder_lau:'Già Lau',npc_elder_lau_keeper:'Già Lau · Người Giữ',npc_herbalist_mo:'Bà Mơ',npc_hunter_khai:'Khải',npc_smith_dong:'Đồng',npc_fisher_chai:'Lão Chài',npc_villager_a:'Dân làng nam',npc_villager_b:'Dân làng nữ',npc_moc_linh:'Mộc Linh',npc_moc_linh_elder:'Mộc Linh trưởng',npc_moc_linh_hide:'Mộc Linh · trốn'};
export class VillagerReview{
 readonly root=new THREE.Group();private views:{id:string;direction:number;mesh:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>}[]=[];
 constructor(){this.show();}
 show(actor=''){this.clear();const ids=Object.hasOwn(NPC_REVIEW_ACTORS,actor)?[actor]:['npc_villager_a','npc_villager_b'];for(const [i,id]of ids.entries())for(let direction=0;direction<3;direction++){
  const frame=chapterActorFrame(id,'walk',direction,0);if(!frame)continue;const geometry=new THREE.PlaneGeometry(2.8,2.8);geometry.translate(0,2.8*(54/64-.5),0);const mesh=new THREE.Mesh(geometry,createLitSpriteMaterial(frame.map,frame.normalMap));mesh.position.set((i-(ids.length-1)/2)*6,0,(direction-1)*4);mesh.layers.set(1);this.root.add(mesh);this.views.push({id,direction,mesh});
 }}
 update(camera:THREE.Camera,action:'walk'|'act'|'hit',column:number){for(const {id,direction,mesh}of this.views){const frame=chapterActorFrame(id,action,direction,column);if(!frame)continue;camera.getWorldQuaternion(mesh.quaternion);mesh.material.map=frame.map;mesh.material.normalMap=frame.normalMap;mesh.material.userData.spriteNormalMap=frame.normalMap;const glow=frame.glowMap??null;if(mesh.material.emissiveMap!==glow){mesh.material.emissiveMap=glow;mesh.material.needsUpdate=true;}mesh.material.emissive.set(glow?'#9ff3ec':'#000000');mesh.material.emissiveIntensity=.5;}}
 private clear(){for(const {mesh}of this.views){mesh.geometry.dispose();mesh.material.dispose();mesh.removeFromParent();}this.views=[];}
 dispose(){this.clear();this.root.removeFromParent();}
}
