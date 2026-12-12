import * as THREE from 'three';
import {villageRoadTiles} from './village-layout.ts';
/** Curbs are walkable; tile boundaries are derived from the actual road mask. */
export function buildVillageCurbs(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const tiles=villageRoadTiles(),set=new Set(tiles.map(p=>p.x+','+p.z)),edges:{x:number;z:number;vertical:boolean}[]=[];
 for(const p of tiles)for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]])if(!set.has((p.x+dx)+','+(p.z+dz)))edges.push({x:p.x*2+1+dx,z:p.z*2+1+dz,vertical:!!dx});
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:'#8b8b8b',roughness:1}),edges.length),m=new THREE.Matrix4(),q=new THREE.Quaternion();
 edges.forEach((e,i)=>{const p=at(e.x,e.z);m.compose(new THREE.Vector3(p.x,p.y+.35,p.z),q,new THREE.Vector3(e.vertical?.5:2,.7,e.vertical?2:.5));mesh.setMatrixAt(i,m);});return mesh;
}
