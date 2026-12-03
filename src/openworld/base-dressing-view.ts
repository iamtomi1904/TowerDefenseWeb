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
export function buildPavers(cells:readonly {x:number;y:number;z:number}[],seed:number,spacing=1){const geometry=new THREE.BoxGeometry(.75,.045,.68),mat=new THREE.MeshStandardMaterial({roughness:1}),mesh=new THREE.InstancedMesh(geometry,mat,cells.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color(),scale=new THREE.Vector3();let i=0;for(const p of cells){const t=pathTile(seed,Math.floor(p.x/spacing),Math.floor(p.z/spacing));if(t.skip)continue;scale.set(spacing*(.78+t.variant*.07),1,spacing*(.8+(2-t.variant)*.06));q.setFromAxisAngle(new THREE.Vector3(0,1,0),t.variant*.035);m.compose(new THREE.Vector3(p.x+t.jx,p.y+.035,p.z+t.jz),q,scale);mesh.setMatrixAt(i,m);mesh.setColorAt(i,c.set(['#a7a99c','#bfaa9b','#c6b9a2'][t.variant]));i++;}mesh.count=i;mesh.receiveShadow=true;return mesh;}
export class OutdoorLamps {
 readonly root=new THREE.Group();private pools=new Map<string,THREE.Mesh>();private lights=Array.from({length:3},()=>{const l=new THREE.PointLight('#ffd078',0,14,2);l.layers.enable(1);this.root.add(l);return l;});private texture:THREE.CanvasTexture;
 constructor(){const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d')!,g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#ffd064b0');g.addColorStop(.35,'#ffbd4f70');g.addColorStop(1,'#f7b14c00');c.fillStyle=g;c.fillRect(0,0,64,64);this.texture=new THREE.CanvasTexture(canvas);}
 update(lamps:readonly LampPoint[],p:{x:number;z:number},hour:number,visible:boolean,reserved=1,torch?:{x:number;y:number;z:number}){this.root.visible=visible||!!torch;if(!this.root.visible)return;const live=new Set(lamps.map(l=>l.id)),alpha=lampPoolAlpha(hour);for(const [id,mesh]of this.pools)if(!live.has(id)){mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();mesh.removeFromParent();this.pools.delete(id);}for(const lamp of lamps){let mesh=this.pools.get(lamp.id);if(!mesh){mesh=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.MeshBasicMaterial({map:this.texture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));mesh.rotation.x=-Math.PI/2;this.pools.set(lamp.id,mesh);this.root.add(mesh);}mesh.visible=visible;mesh.position.set(lamp.x,lamp.y+.06,lamp.z);(mesh.material as THREE.MeshBasicMaterial).opacity=alpha*.52;}
  const selected=visible?pickLights(lamps,p,Math.max(0,4-reserved)):[];this.lights.forEach((light,i)=>{const lamp=selected[i];light.intensity=0;light.userData.lampActive=false;if(torch&&i===2){light.position.set(torch.x+.6,torch.y+1.5,torch.z);light.intensity=7;}else if(lamp&&alpha>.2){light.position.set(lamp.x,lamp.y+2.5,lamp.z);light.intensity=alpha*5;light.userData.lampActive=true;}});
 }
 get activeLights(){return this.root.visible?this.lights.filter(l=>l.userData.lampActive).length:0;}
 dispose(){this.texture.dispose();for(const m of this.pools.values()){m.geometry.dispose();(m.material as THREE.Material).dispose();}this.pools.clear();this.root.removeFromParent();}
}
export function fenceForStructures(structures:readonly {kind:string;x:number;z:number}[],item:{x:number;z:number}){const cells=new Set(structures.filter(s=>s.kind==='fence').map(s=>cellKey(Math.floor(s.x/2),Math.floor(s.z/2))));return buildFence(fenceMask({x:Math.floor(item.x/2),z:Math.floor(item.z/2)},cells));}
