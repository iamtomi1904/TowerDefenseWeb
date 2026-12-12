import * as THREE from 'three';
import type {Collider} from './props.ts';
import {villagePixelMaterial} from './village-material.ts';
/** Batched masonry, crenellations and pitched tower roofs. Gates remain eight units clear. */
export function buildVillageWall(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const root=new THREE.Group(),colliders:Collider[]=[],parts:{x:number;y:number;z:number;w:number;h:number;d:number;color:string}[]=[];
 const box=(x:number,z:number,w:number,h:number,d:number,y:number,color:string)=>{const p=at(x,z);parts.push({x:p.x,y:p.y+y,z:p.z,w,h,d,color});};
 const block=(x:number,z:number,w:number,d:number)=>{for(let a=-w/2+.45;a<w/2;a+=.85)for(let b=-d/2+.45;b<d/2;b+=.85){const p=at(x+a,z+b);colliders.push({x:p.x,z:p.z,radius:.62});}};
 let panels=0;
 for(const side of [-1,1])for(let tile=-27;tile<=26;tile++){
  const along=tile*2+1;if(Math.abs(along)<10)continue;
  for(const vertical of [false,true]){const x=vertical?side*57:along,z=vertical?along:side*57;
   box(x,z,vertical?2:2.02,2.5,vertical?2.02:2,1.25,'#8e8878');
   for(const offset of [-.65,.65])box(x+(vertical?0:offset),z+(vertical?offset:0),vertical?2:.55,.5,vertical?.55:2,2.75,'#aaa18c');
   // Recessed mortar courses and alternating darker stones remain visible at game zoom.
   for(const h of [.65,1.35,2.05])box(x,z,vertical?2.015:2.02,.045,vertical?2.02:2.015,h,'#6d6759');
   block(x,z,vertical?2:2.02,vertical?2.02:2);panels++;
  }
 }
 const towers:{x:number;z:number}[]=[];for(const x of [-57,57])for(const z of [-57,57])towers.push({x,z});
 for(const side of [-1,1])for(const along of [-7,7])towers.push({x:along,z:side*57},{x:side*57,z:along});
 const roofMaterial=villagePixelMaterial('roof');roofMaterial.color.set('#8b3a2b');
 const roofs=new THREE.InstancedMesh(new THREE.ConeGeometry(4.7,1.3,4),roofMaterial,towers.length),roofMatrix=new THREE.Matrix4(),roofQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/4);
 for(const {x,z}of towers){box(x,z,6,4.8,6,2.4,'#6d6759');box(x,z,6.35,.3,6.35,4.7,'#b0a38b');
  for(const h of [1,2,3,4])box(x,z,6.02,.06,6.02,h,'#56544b');
  for(const side of [-1,1]){box(x+side*3.02,z,.04,.9,.3,3.45,'#2e3533');box(x,z+side*3.02,.3,.9,.04,3.45,'#2e3533');}
  const p=at(x,z);roofMatrix.compose(new THREE.Vector3(p.x,p.y+5.35,p.z),roofQ,new THREE.Vector3(1,1,1));roofs.setMatrixAt(towers.findIndex(t=>t.x===x&&t.z===z),roofMatrix);block(x,z,6,6);
 }
 const lanterns:{x:number;y:number;z:number}[]=[];
 for(const side of [-1,1])for(const vertical of [false,true]){
  const x=vertical?side*57:0,z=vertical?0:side*57;box(x,z,vertical?.65:8,.5,vertical?8:.65,4.4,'#725135');
  for(const hand of [-1,1]){
   // Leaves hinge back against the towers, entirely outside the eight-unit passage.
   const local=(across:number,along:number)=>({x:x+(vertical?along:across),z:z+(vertical?across:along)}),door=local(hand*4.2,side*-1.8);
   box(door.x,door.z,vertical?3.6:.22,3.2,vertical?.22:3.6,1.6,'#785238');
   for(const y of [.55,2.55])box(door.x,door.z,vertical?3.65:.28,.14,vertical?.28:3.65,y,'#3a3831');
   for(let n=0;n<6;n++){const grain=local(hand*4.21,side*(-.3-n*.58));box(grain.x,grain.z,vertical?.025:.24,3.15,vertical?.24:.025,1.6,'#563d2d');}
   const lamp=local(hand*3.1,-side*.52),p=at(lamp.x,lamp.z);box(lamp.x,lamp.z,.48,.10,.48,3.35,'#3a3831');box(lamp.x,lamp.z,.56,.12,.56,3.9,'#3a3831');lanterns.push({x:p.x,y:p.y+3.63,z:p.z});
  }
 }
 const glass=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.42,.32),new THREE.MeshStandardMaterial({color:'#9fe7ed',emissive:'#9fe7ed',emissiveIntensity:.9}),lanterns.length),lampMatrix=new THREE.Matrix4();
 lanterns.forEach((p,i)=>{lampMatrix.makeTranslation(p.x,p.y,p.z);glass.setMatrixAt(i,lampMatrix);});root.add(glass);
 root.add(roofs);
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),villagePixelMaterial('stone'),parts.length),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),color=new THREE.Color();
 parts.forEach((p,i)=>{matrix.compose(new THREE.Vector3(p.x,p.y,p.z),q,new THREE.Vector3(p.w,p.h,p.d));mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(p.color));});root.add(mesh);root.userData.wallPanels=panels;root.userData.towers=towers.length;root.userData.openGateLeaves=8;root.userData.gateLanterns=lanterns.length;
 return {root,colliders};
}
