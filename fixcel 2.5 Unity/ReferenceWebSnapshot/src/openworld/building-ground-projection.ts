import * as THREE from 'three';
import {BUILDING_GROUND_CONTACTS,type BuildingGroundView} from './building-ground-data.ts';
import {BUILDING_ARCHITECTURE,houseExteriorWidth} from './building-architecture.ts';
import {buildingArtFrameRotation} from './public-building-art.ts';
import {redrawnProp} from './sprite-assets.ts';
interface GroundProfile{contact:BuildingGroundView;art:string;width:number;depth:number;imageHeight:number;rotation:number;key:string}
// Preserve the painted proportions. Folding a whole illustration into two walls
// also folds its roof, windows and annexes, which visibly shears the architecture.
export const BUILDING_FLOOR_OFFSET=.06;
export function buildingGroundGeometry(p:Omit<GroundProfile,'key'>,eye:{x:number;z:number}){
 const sx=eye.x<0?-1:1,sz=eye.z<0?-1:1;
 const right=new THREE.Vector3(sz*Math.SQRT1_2,0,-sx*Math.SQRT1_2);
 const up=new THREE.Vector3(-sx*Math.SQRT1_2*.5,Math.cos(Math.PI/6),-sz*Math.SQRT1_2*.5);
 const corner=new THREE.Vector3(sx*p.width/2,BUILDING_FLOOR_OFFSET,sz*p.depth/2);
 const anchor=p.contact.corner,positions:number[]=[],uvs:number[]=[];
 for(const [u,v]of [[0,0],[0,1],[1,0],[1,1]]){
  const point=corner.clone().addScaledVector(right,(u-anchor[0])*p.imageHeight).addScaledVector(up,(anchor[1]-v)*p.imageHeight);
  positions.push(point.x,point.y,point.z);uvs.push(u,1-v);
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex([0,1,2,2,1,3]);geometry.computeVertexNormals();
 geometry.userData.groundAnchor=corner.toArray();return geometry;
}
export function attachGroundedBuilding(mesh:THREE.Mesh,artId:string,extent:number,rotation=0,dimensions?:{width:number;depth:number}){
 const base=artId.replace(/_r[123]$/,''),q=((Math.round(rotation)%4)+4)%4,contact=BUILDING_GROUND_CONTACTS[base]?.[buildingArtFrameRotation(base,q)];if(!contact)return false;
 const tier=['house_hut','house_cabin','house_stone_house','house_manor_house'].indexOf(base)+1,definition=Object.values(BUILDING_ARCHITECTURE).find(d=>d.art===base),houseWidth=tier?houseExteriorWidth(tier):0;
 let width=dimensions?.width??definition?.width??houseWidth,depth=dimensions?.depth??definition?.depth??houseWidth*.7;if(!width||!depth)return false;if(q%2)[width,depth]=[depth,width];
 const profile:GroundProfile={contact,art:base,width,depth,imageHeight:extent,rotation:q,key:''};mesh.userData.groundProfile=profile;mesh.userData.billboard=false;mesh.quaternion.identity();mesh.geometry.dispose();mesh.geometry=buildingGroundGeometry(profile,{x:1,z:1});for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){m.side=THREE.DoubleSide;m.userData.buildingWindows=true;}return true;
}
const eye=new THREE.Vector3();
export function updateGroundedBuilding(mesh:THREE.Mesh,camera:THREE.Camera){
 const p=mesh.userData.groundProfile as GroundProfile|undefined;if(!p)return false;
 camera.getWorldPosition(eye);if(mesh.parent)mesh.parent.worldToLocal(eye);eye.sub(mesh.position);const key=(eye.x<0?'-':'+')+(eye.z<0?'-':'+');
 if(key!==p.key){
  const offset=eye.x<0?(eye.z<0?2:1):(eye.z<0?3:0),view=(p.rotation+offset)%4;
  p.contact=BUILDING_GROUND_CONTACTS[p.art][buildingArtFrameRotation(p.art,view)];
  const art=redrawnProp(p.art,view);if(art)for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){const m=material as THREE.MeshStandardMaterial;m.map=art.map;if(m instanceof THREE.MeshStandardMaterial){m.normalMap=art.normalMap;m.userData.spriteNormalMap=art.normalMap;}m.needsUpdate=true;}
  mesh.geometry.dispose();mesh.geometry=buildingGroundGeometry(p,eye);p.key=key;
 }mesh.quaternion.identity();return true;
}
