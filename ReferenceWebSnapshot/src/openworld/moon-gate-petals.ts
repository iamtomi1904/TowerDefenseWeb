import * as THREE from 'three';
import {MOON_GATE_GARDEN,moonGateGardenPlan} from './moon-gate-garden-plan.ts';
interface Surface{groundHeightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}
/** A finite petal shower anchored to the local trees, with no per-petal draw calls. */
export function moonGatePetalPose(i:number,time:number,terrain:Surface,trees=moonGateGardenPlan().filter(p=>p.kind==='white-pear'||p.kind==='moon-willow')){
 const tree=trees[i%trees.length],phase=((time*.047+i*.618034)%1+1)%1,fall=Math.min(1,phase/.88),a=i*2.399963;
 const x=tree.x+Math.cos(a)*2+(MOON_GATE_GARDEN.x-tree.x)*fall*.19+Math.sin(time*.6+i)*.45*Math.sin(fall*Math.PI);
 const z=tree.z+Math.sin(a)*1.7+(MOON_GATE_GARDEN.z-tree.z)*fall*.19;
 return {x,z,y:Math.max(terrain.groundHeightAt(x,z),terrain.waterLevelAt(x,z))+.06+(1-fall)*tree.size*.78,scale:(phase>.94?(1-phase)/.06:1)*(.7+i%4*.1)};
}
export class MoonGatePetals{
 readonly mesh:THREE.InstancedMesh;
 private trees=moonGateGardenPlan().filter(p=>p.kind==='white-pear'||p.kind==='moon-willow');
 private matrix=new THREE.Matrix4();private pos=new THREE.Vector3();private scale=new THREE.Vector3();private rotation=new THREE.Quaternion();private spin=new THREE.Quaternion();private axis=new THREE.Vector3(0,0,1);
 private terrain:Surface;
 constructor(terrain:Surface){
  this.terrain=terrain;
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,.14,0,-.08,.04,0,-.05,-.09,0,.02,-.12,0,.08,0,0],3));geometry.setIndex([0,1,2,0,2,3,0,3,4]);geometry.computeVertexNormals();
  this.mesh=new THREE.InstancedMesh(geometry,new THREE.MeshBasicMaterial({color:'#f3e9ff',side:THREE.DoubleSide}),220);this.mesh.layers.set(1);this.mesh.frustumCulled=false;this.mesh.name='moon-gate-falling-blossoms';
 }
 update(time:number,camera:THREE.Camera){camera.getWorldQuaternion(this.rotation);for(let i=0;i<this.mesh.count;i++){const p=moonGatePetalPose(i,time,this.terrain,this.trees);this.spin.setFromAxisAngle(this.axis,time*.4+i);this.spin.premultiply(this.rotation);this.matrix.compose(this.pos.set(p.x,p.y,p.z),this.spin,this.scale.setScalar(p.scale));this.mesh.setMatrixAt(i,this.matrix);}this.mesh.instanceMatrix.needsUpdate=true;}
 dispose(){this.mesh.geometry.dispose();(this.mesh.material as THREE.Material).dispose();this.mesh.dispose();this.mesh.removeFromParent();}
}
