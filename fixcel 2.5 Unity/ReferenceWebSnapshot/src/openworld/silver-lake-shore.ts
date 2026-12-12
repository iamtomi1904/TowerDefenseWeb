import * as THREE from 'three';
import {SILVER_LAKE,fallsChannel} from './chapter-waterworks.ts';
import {redrawnProp} from './sprite-assets.ts';
interface ShoreTerrain{groundHeightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}
interface ShorePoint{x:number;z:number;size:number;art:'nature_granite'|'nature_moss'}
/** Small rocks mark the waterline; moss follows damp ground, never the deep lake. */
export function silverShorePlan(t:ShoreTerrain){
 const points:ShorePoint[]=[];
 const add=(p:ShorePoint)=>{const y=t.groundHeightAt(p.x,p.z),water=t.waterLevelAt(p.x,p.z);if(y<water-.65)return;if(Math.max(...[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>Math.abs(t.groundHeightAt(p.x+dx*.4,p.z+dz*.4)-y)))>1.05)return;points.push(p);};
 for(let i=0;i<60;i++){const a=i*2.399963,r=1.015+(i%4)*.016;add({x:SILVER_LAKE.x+Math.cos(a)*SILVER_LAKE.radiusX*r,z:SILVER_LAKE.z+Math.sin(a)*SILVER_LAKE.radiusZ*r,size:.85+(i%4)*.18,art:i%3===0?'nature_moss':'nature_granite'});}
 for(let x=262;x<340;x+=4){const c=fallsChannel(x);if(!c)continue;for(const side of [-1,1])add({x,z:c.z+side*(c.halfWidth+1.2),size:.9+(x%3)*.15,art:x%8===6?'nature_moss':'nature_granite'});}
 return points;
}
export class SilverLakeShore{
 readonly root=new THREE.Group();private batches:{mesh:THREE.InstancedMesh;points:ShorePoint[]}[]=[];private matrix=new THREE.Matrix4();private position=new THREE.Vector3();private scale=new THREE.Vector3();private rotation=new THREE.Quaternion();private terrain:ShoreTerrain;
 constructor(terrain:ShoreTerrain){this.terrain=terrain;this.root.name='silver-lake-damp-shore';const points=silverShorePlan(terrain);
  for(const id of ['nature_granite','nature_moss'] as const){const art=redrawnProp(id),items=points.filter(p=>p.art===id);if(!art||!items.length)continue;const geometry=new THREE.PlaneGeometry(1,1).translate(0,.4,0),material=new THREE.MeshBasicMaterial({map:art.map,alphaTest:.45,side:THREE.DoubleSide,color:id==='nature_granite'?'#d9e5e9':'#a4bfac'}),mesh=new THREE.InstancedMesh(geometry,material,items.length);mesh.layers.set(1);mesh.frustumCulled=false;this.root.add(mesh);this.batches.push({mesh,points:items});}
 }
 update(camera:THREE.Camera){camera.getWorldQuaternion(this.rotation);for(const b of this.batches){b.points.forEach((p,i)=>{const y=Math.max(this.terrain.groundHeightAt(p.x,p.z),this.terrain.waterLevelAt(p.x,p.z)-.15);this.matrix.compose(this.position.set(p.x,y+.03,p.z),this.rotation,this.scale.setScalar(p.size));b.mesh.setMatrixAt(i,this.matrix);});b.mesh.instanceMatrix.needsUpdate=true;}}
 dispose(){for(const b of this.batches){b.mesh.geometry.dispose();(b.mesh.material as THREE.Material).dispose();b.mesh.dispose();}this.root.removeFromParent();}
}
