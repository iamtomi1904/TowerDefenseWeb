import * as THREE from 'three';
import type {Collider} from './props.ts';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {villagePixelMaterial} from './village-material.ts';
export function balustradePanelGeometry(){
 const pieces:THREE.BufferGeometry[]=[new THREE.BoxGeometry(2,.24,.34).translate(0,.12,0),new THREE.BoxGeometry(2,.18,.34).translate(0,1.8,0),new THREE.BoxGeometry(2,.06,.39).translate(0,1.92,0)];
 const profile=[[.12,.24],[.12,.35],[.075,.45],[.085,.65],[.15,.85],[.14,1.02],[.075,1.18],[.06,1.45],[.115,1.62],[.12,1.71]].map(([r,y])=>new THREE.Vector2(r,y));
 for(const x of [-.65,0,.65])pieces.push(new THREE.LatheGeometry(profile,12).translate(x,0,0));
 const merged=mergeGeometries(pieces);pieces.forEach(g=>g.dispose());return merged;
}
/** Thirty two-unit panels surrounding GAM-7's 10×9 council courtyard. */
export function councilBalustrade(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const panels:{x:number;z:number;vertical:boolean}[]=[],colliders:Collider[]=[],mesh=new THREE.Group();
 const panel=(x:number,z:number,vertical:boolean)=>{panels.push({x,z,vertical});
  for(const n of [-.7,0,.7]){const p=at(x+(vertical?0:n),z+(vertical?n:0));colliders.push({x:p.x,z:p.z,radius:.28});}
 };
 for(let x=-9;x<=9;x+=2){panel(x,-33,false);if(Math.abs(x)>4)panel(x,-17,false);}
 for(let z=-31;z<=-19;z+=2){panel(-9,z,true);panel(9,z,true);}
 const material=villagePixelMaterial('marble');material.color.set('#edeae0');const batch=new THREE.InstancedMesh(balustradePanelGeometry(),material,panels.length),m=new THREE.Matrix4(),q=new THREE.Quaternion();
 panels.forEach((p,i)=>{const v=at(p.x,p.z);q.setFromAxisAngle(new THREE.Vector3(0,1,0),p.vertical?Math.PI/2:0);m.compose(new THREE.Vector3(v.x,v.y,v.z),q,new THREE.Vector3(1,1,1));batch.setMatrixAt(i,m);});mesh.add(batch);
 const postPieces=[new THREE.BoxGeometry(.7,2.05,.7).translate(0,1.025,0),new THREE.BoxGeometry(.95,.22,.95).translate(0,2.15,0),new THREE.CylinderGeometry(.24,.36,.18,8).translate(0,2.35,0)],postGeometry=mergeGeometries(postPieces);postPieces.forEach(g=>g.dispose());
 const postMaterial=villagePixelMaterial('marble');postMaterial.color.set('#b9b4a9');const posts=new THREE.InstancedMesh(postGeometry,postMaterial,6);
 // Post caps and colliders stay outside x=[−4,4], preserving all four open gate tiles.
 for(const [i,[x,z]]of [[-9,-33],[9,-33],[-9,-17],[9,-17],[-4.5,-17],[4.5,-17]].entries()){const p=at(x,z);m.compose(new THREE.Vector3(p.x,p.y,p.z),new THREE.Quaternion(),new THREE.Vector3(1,Math.abs(x)===4.5?1.15:1,1));posts.setMatrixAt(i,m);colliders.push({x:p.x,z:p.z,radius:.42});}mesh.add(posts);
 mesh.userData.panelCount=panels.length;return {mesh,colliders};
}
