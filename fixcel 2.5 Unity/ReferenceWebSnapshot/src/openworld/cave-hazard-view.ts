import * as THREE from 'three';
import type {CaveHazard} from './cave-fauna.ts';
export class CaveHazardView {
 readonly root=new THREE.Group();private views=new Map<number,THREE.Mesh>();
 update(hazards:readonly CaveHazard[],visible:boolean){
  this.root.visible=visible;const ids=new Set(hazards.map(h=>h.id));for(const [id,m]of this.views)if(!ids.has(id)){m.geometry.dispose();(m.material as THREE.Material).dispose();m.removeFromParent();this.views.delete(id);}
  for(const h of hazards){let m=this.views.get(h.id);if(!m){m=new THREE.Mesh(h.kind==='blast'?new THREE.RingGeometry(3.25,3.5,40):new THREE.IcosahedronGeometry(.24,0),new THREE.MeshBasicMaterial({color:h.kind==='blast'?'#ff9b3f':'#d49bff',transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));if(h.kind==='blast')m.rotation.x=-Math.PI/2;this.root.add(m);this.views.set(h.id,m);}m.position.set(h.x,h.y+.05,h.z);if(h.kind==='blast')(m.material as THREE.MeshBasicMaterial).opacity=.45+Math.sin(h.remaining*22)*.3;}
 }
 dispose(){for(const m of this.views.values()){m.geometry.dispose();(m.material as THREE.Material).dispose();}this.views.clear();this.root.removeFromParent();}
}
