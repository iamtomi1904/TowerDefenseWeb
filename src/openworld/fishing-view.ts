import * as THREE from 'three';import type {FishingCast}from './fishing.ts';
export class FishingView{
 readonly root=new THREE.Group();private bobber:THREE.Mesh;private line:THREE.Line;private time=0;
 constructor(){this.bobber=new THREE.Mesh(new THREE.BoxGeometry(.14,.24,.14),new THREE.MeshBasicMaterial({color:'#f4b35b'}));this.line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#e1d7a9',transparent:true,opacity:.8}));this.root.add(this.bobber,this.line);this.root.visible=false;}
 update(cast:FishingCast|null,p:{x:number;y:number;z:number},dt:number){this.root.visible=!!cast;if(!cast)return;this.time+=dt;this.bobber.position.set(cast.point.x,cast.point.y+(cast.phase==='bite'?-.1:Math.sin(this.time*4)*.05),cast.point.z);(this.bobber.material as THREE.MeshBasicMaterial).color.set(cast.phase==='bite'?'#f26651':'#f4b35b');const a=this.line.geometry.getAttribute('position')as THREE.BufferAttribute;a.setXYZ(0,p.x+.35,p.y+1.35,p.z);a.setXYZ(1,this.bobber.position.x,this.bobber.position.y,this.bobber.position.z);a.needsUpdate=true;this.line.geometry.computeBoundingSphere();}
 dispose(){this.bobber.geometry.dispose();(this.bobber.material as THREE.Material).dispose();this.line.geometry.dispose();(this.line.material as THREE.Material).dispose();this.root.removeFromParent();}
}
