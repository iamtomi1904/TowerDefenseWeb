import * as THREE from 'three';
interface Canal {kind:string;x:number;y:number;z:number}
/** Ground infrastructure follows the terrain grid; it is not a standing prop card. */
export function buildIrrigationChannel(all:readonly Canal[],point:Canal){
 const root=new THREE.Group(),stone=new THREE.MeshStandardMaterial({color:'#8d9990',roughness:1}),bed=new THREE.MeshStandardMaterial({color:'#61726b',roughness:1}),water=new THREE.MeshStandardMaterial({color:'#76c4cc',transparent:true,opacity:.75,roughness:.3,emissive:'#214c50',emissiveIntensity:.12});
 const block=(w:number,h:number,d:number,x:number,y:number,z:number,material:THREE.Material)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);root.add(m);return m;};
 block(1.8,.08,1.8,0,.04,0,bed);block(1.45,.02,1.45,0,.10,0,water).name='irrigation-water';
 for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const connected=all.some(p=>p.kind==='irrigation_canal'&&Math.abs(p.y-point.y)<.25&&Math.abs(p.x-point.x-dx*2)<.1&&Math.abs(p.z-point.z-dz*2)<.1);
  if(connected){block(dx?1:.7,.025,dx?.7:1,dx*.75,.105,dz*.75,water).name='irrigation-water';for(const sign of [-1,1])block(dx?1:.12,.16,dx?.12:1,dx*.75+(dz?sign*.48:0),.08,dz*.75+(dx?sign*.48:0),stone);}
  else for(let i=0;i<4;i++)block(dx?.17:.43,.16,dx?.43:.17,dx*.9+(dz?(i-1.5)*.44:0),.08,dz*.9+(dx?(i-1.5)*.44:0),stone);
 }
 return root;
}
export function updateIrrigationChannel(group:THREE.Group,amount:number,time:number){group.traverse(o=>{if(o instanceof THREE.Mesh&&o.name==='irrigation-water'){o.visible=amount>0;(o.material as THREE.MeshStandardMaterial).opacity=.68+Math.sin(time*1.5)*.05;}});}
