import {BEN_LAU_DIRECTION_SIGNS as VILLAGE_DIRECTION_SIGNS,BEN_LAU_PLANTERS as VILLAGE_PLANTERS,BEN_LAU_LAMPS as VILLAGE_LAMP_PLAN} from './village-layout.ts';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {BEN_LAU_DIRECTION_SIGNS as VILLAGE_DIRECTION_SIGNS} from './village-layout.ts';
export {BEN_LAU_PLANTERS as VILLAGE_PLANTERS} from './village-layout.ts';
export function buildVillageDirections(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const root=new THREE.Group(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),geometries:THREE.BufferGeometry[]=[];
 const posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.15,2,.15),new THREE.MeshStandardMaterial({color:'#7a4a1e'}),VILLAGE_DIRECTION_SIGNS.length);
 let map:THREE.CanvasTexture|undefined;
 if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;const ctx=canvas.getContext('2d')!;ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';VILLAGE_DIRECTION_SIGNS.forEach((s,i)=>{ctx.fillStyle='#c98f4f';ctx.fillRect(0,i*32,256,32);ctx.fillStyle='#4a301b';ctx.fillRect(0,i*32,256,2);ctx.fillRect(0,i*32+30,256,2);ctx.fillText(s.label,128,i*32+16);});map=new THREE.CanvasTexture(canvas);map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;map.colorSpace=THREE.SRGBColorSpace;}
 VILLAGE_DIRECTION_SIGNS.forEach((s,i)=>{const p=at(s.x,s.z);m.makeTranslation(p.x,p.y+1,p.z);posts.setMatrixAt(i,m);const g=new THREE.PlaneGeometry(2.8,.4),uv=g.getAttribute('uv');for(let j=0;j<uv.count;j++)uv.setY(j,(15-i+uv.getY(j))/16);g.rotateY(Math.PI/4);g.translate(p.x,p.y+1.8,p.z);geometries.push(g);});
 const merged=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());const material=new THREE.MeshLambertMaterial({map,color:map?'#ffffff':'#c98f4f',side:THREE.DoubleSide});if(map)material.userData.ownedFenceTextures=[map];root.add(posts,new THREE.Mesh(merged,material));return root;
}
export function buildVillagePlanters(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const data:{x:number;z:number;y:number;w:number;h:number;d:number;color:string}[]=[];
 for(const p of VILLAGE_PLANTERS){for(const sign of [-1,1]){data.push({x:p.x+sign*(p.size/2-.15),z:p.z,y:.35,w:.3,h:.7,d:p.size,color:'#9a9a9a'},{x:p.x,z:p.z+sign*(p.size/2-.15),y:.35,w:p.size-.6,h:.7,d:.3,color:'#b1aca1'});}data.push({x:p.x,z:p.z,y:.2,w:p.size-.6,h:.4,d:p.size-.6,color:'#6b4a2b'});}
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:1}),data.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();data.forEach((s,i)=>{const p=at(s.x,s.z);m.compose(new THREE.Vector3(p.x,p.y+s.y,p.z),q,new THREE.Vector3(s.w,s.h,s.d));mesh.setMatrixAt(i,m);mesh.setColorAt(i,c.set(s.color));});return mesh;
}
export {BEN_LAU_LAMPS as VILLAGE_LAMP_PLAN} from './village-layout.ts';
/** Shared lamp housings and luminous glass use two instanced draws for the whole town. */
export function buildVillageLamps(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const root=new THREE.Group(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),parts:{x:number;z:number;y:number;w:number;h:number;d:number}[]=[];
 for(const p of VILLAGE_LAMP_PLAN){parts.push({...p,y:1,w:.13,h:2,d:.13},{...p,y:.1,w:.45,h:.2,d:.45},{...p,y:2.13,w:.5,h:.12,d:.5},{...p,y:2.55,w:.65,h:.13,d:.65});}
 const metal=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:'#2e3a42',roughness:.8}),parts.length);
 parts.forEach((p,i)=>{const v=at(p.x,p.z);m.compose(new THREE.Vector3(v.x,v.y+p.y,v.z),q,new THREE.Vector3(p.w,p.h,p.d));metal.setMatrixAt(i,m);});root.add(metal);
 const glass=new THREE.InstancedMesh(new THREE.BoxGeometry(.36,.32,.36),new THREE.MeshStandardMaterial({color:'#ffd36a',emissive:'#ffd36a',emissiveIntensity:.9,roughness:.5}),VILLAGE_LAMP_PLAN.length);
 VILLAGE_LAMP_PLAN.forEach((p,i)=>{const v=at(p.x,p.z);m.makeTranslation(v.x,v.y+2.34,v.z);glass.setMatrixAt(i,m);});root.add(glass);return root;
}
