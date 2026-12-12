import * as THREE from 'three';
import {paintedFenceGeometry,paintedFenceMaterial} from './painted-fence.ts';
import {fenceMask,cellKey,pathTile,pickLights,lampPoolAlpha} from './base-dressing.ts';
export interface LampPoint{x:number;y:number;z:number;id:string}
export function buildFence(mask:number){
 const root=new THREE.Group(),material=paintedFenceMaterial();
 const add=(width:number,x:number,z:number,angle:number,postOnly=false)=>{const panel=new THREE.Mesh(paintedFenceGeometry(width,1.4,postOnly),material);panel.position.set(x,0,z);panel.rotation.y=angle;panel.layers.set(1);panel.userData.paintedFence=true;root.add(panel);};
 for(const [bit,x,z]of [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]])if(mask&bit)add(1.1,x*.5,z*.5,x?0:Math.PI/2);
 if(!(mask&15)){add(.23,0,0,0,true);add(.23,0,0,Math.PI/2,true);}
 return root;
}
/** Small irregular stones, instanced across the entire path rather than one mesh per paver. */
export function buildPavers(cells:readonly {x:number;y:number;z:number}[],seed:number,spacing=1,paved=false){const geometry=new THREE.BoxGeometry(paved?.96:.75,.045,paved?.96:.68),mat=new THREE.MeshStandardMaterial({roughness:1}),mesh=new THREE.InstancedMesh(geometry,mat,cells.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color(),scale=new THREE.Vector3();let i=0;for(const p of cells){const t=paved?{skip:false,variant:Math.abs(Math.imul(Math.round(p.x),73)^Math.imul(Math.round(p.z),157)^seed)%3,jx:0,jz:0}:pathTile(seed,Math.floor(p.x/spacing),Math.floor(p.z/spacing));if(t.skip)continue;scale.set(paved?spacing:spacing*(.78+t.variant*.07),1,paved?spacing:spacing*(.8+(2-t.variant)*.06));q.setFromAxisAngle(new THREE.Vector3(0,1,0),paved?0:t.variant*.035);m.compose(new THREE.Vector3(p.x+t.jx,p.y+.035,p.z+t.jz),q,scale);mesh.setMatrixAt(i,m);mesh.setColorAt(i,c.set((paved?['#a4aa9d','#b5b9aa','#959f94']:['#a7a99c','#bfaa9b','#c6b9a2'])[t.variant]));i++;}mesh.count=i;mesh.receiveShadow=true;return mesh;}
export class OutdoorLamps {
 readonly root=new THREE.Group();private pools=new Map<string,THREE.Mesh>();private lights=Array.from({length:3},()=>{const l=new THREE.PointLight('#ffd078',0,24,2);l.layers.enable(1);this.root.add(l);return l;});private texture:THREE.CanvasTexture;
 constructor(){const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d')!,g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#ffd064b0');g.addColorStop(.35,'#ffbd4f70');g.addColorStop(1,'#f7b14c00');c.fillStyle=g;c.fillRect(0,0,64,64);this.texture=new THREE.CanvasTexture(canvas);}
 update(lamps:readonly LampPoint[],p:{x:number;z:number},hour:number,visible:boolean,reserved=1,torch?:{x:number;y:number;z:number}){this.root.visible=visible||!!torch;if(!this.root.visible)return;const live=new Set(lamps.map(l=>l.id)),alpha=lampPoolAlpha(hour);for(const [id,mesh]of this.pools)if(!live.has(id)){mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();mesh.removeFromParent();this.pools.delete(id);}for(const lamp of lamps){let mesh=this.pools.get(lamp.id);if(!mesh){mesh=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.MeshBasicMaterial({map:this.texture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));mesh.rotation.x=-Math.PI/2;this.pools.set(lamp.id,mesh);this.root.add(mesh);}mesh.visible=visible;mesh.position.set(lamp.x,lamp.y+.06,lamp.z);(mesh.material as THREE.MeshBasicMaterial).opacity=alpha*.78;}
  const selected=visible?pickLights(lamps,p,Math.max(0,4-reserved)):[];this.lights.forEach((light,i)=>{const lamp=selected[i];light.intensity=0;light.userData.lampActive=false;if(torch&&i===2){light.position.set(torch.x+.6,torch.y+1.5,torch.z);light.intensity=7;}else if(lamp&&alpha>.2){light.position.set(lamp.x,lamp.y+2.5,lamp.z);light.intensity=alpha*12;light.userData.lampActive=true;}});
 }
 get activeLights(){return this.root.visible?this.lights.filter(l=>l.userData.lampActive).length:0;}
 dispose(){this.texture.dispose();for(const m of this.pools.values()){m.geometry.dispose();(m.material as THREE.Material).dispose();}this.pools.clear();this.root.removeFromParent();}
}
export function fenceForStructures(_structures:readonly {kind:string;x:number;z:number}[],item:{x:number;z:number;rotation?:number}){const root=new THREE.Group(),panel=new THREE.Mesh(paintedFenceGeometry(2,1.4),paintedFenceMaterial());panel.layers.set(1);root.rotation.y=((item.rotation??0)%4)*Math.PI/2;root.userData.singleFenceCell=true;root.add(panel);return root;}

/** Two painted hinged leaves retain the fence pixel style. */
export function buildPenGate(open=false,rotation=0){
 const root=new THREE.Group(),material=paintedFenceMaterial();root.rotation.y=rotation*Math.PI/2;
 for(const sign of [-1,1]){const post=new THREE.Mesh(paintedFenceGeometry(.23,1.4,true),material);post.position.x=sign;post.layers.set(1);root.add(post);const hinge=new THREE.Group();hinge.position.x=sign;hinge.rotation.y=open?sign*Math.PI*.48:0;const leaf=new THREE.Mesh(paintedFenceGeometry(.95,1.25),material);leaf.position.x=-sign*.48;leaf.layers.set(1);hinge.add(leaf);root.add(hinge);}
 return root;
}
