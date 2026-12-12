import * as THREE from 'three';
import {SILVER_LAKE,inSilverLake} from './chapter-waterworks.ts';
import {silverLakeHabitatPlan} from './silver-lake-habitat.ts';
interface Surface{groundHeightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}
const fraction=(n:number)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export function silverPetalPose(tree:{x:number;z:number;size:number},i:number,time:number,terrain:Surface){
 const phase=(time*.055+fraction(i+10))%1,fall=Math.min(1,phase/.78),angle=fraction(i+20)*Math.PI*2;
 const startX=tree.x+Math.cos(angle)*2.2,startZ=tree.z+Math.sin(angle)*1.8;
 // Half land below the canopy; half drift inward far enough to reach the lake.
 const waterward=i%2===0,pull=waterward?.34:.045;
 const endX=tree.x+(SILVER_LAKE.x-tree.x)*pull+Math.cos(angle)*1.2,endZ=tree.z+(SILVER_LAKE.z-tree.z)*pull+Math.sin(angle)*1.2;
 const flutter=Math.sin(time*.55+i)*.3*Math.sin(fall*Math.PI),x=startX+(endX-startX)*fall+flutter,z=startZ+(endZ-startZ)*fall;
 const ground=terrain.groundHeightAt(x,z),water=terrain.waterLevelAt(x,z),wet=ground<water;
 return {x,z,y:Math.max(ground,water)+.055+(1-fall)*tree.size*.7,wet,phase,scale:(.8+fraction(i+70)*.5)*(phase>.96?(1-phase)/.04:1)};
}
/** Deterministic litter and a finite looping shower; static litter lives in the terrain shader; only flying/floating layers draw here. */
export class SilverLakePetals{
 readonly root=new THREE.Group();private falling:THREE.InstancedMesh;private water:THREE.InstancedMesh;private trees=silverLakeHabitatPlan().filter(p=>p.kind==='white-pear');private waterPoints:{x:number;z:number}[]=[];private matrix=new THREE.Matrix4();private quaternion=new THREE.Quaternion();private cameraRotation=new THREE.Quaternion();private spin=new THREE.Quaternion();private zAxis=new THREE.Vector3(0,0,1);private position=new THREE.Vector3();private scale=new THREE.Vector3();
 private terrain:Surface;
 constructor(terrain:Surface){
  this.terrain=terrain;
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,.12,0,-.065,.025,0,-.045,-.075,0,0,-.11,0,.055,-.04,0,.07,.04,0],3));geometry.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);geometry.computeVertexNormals();
  const material=new THREE.MeshBasicMaterial({color:'#f1eef5',side:THREE.DoubleSide});this.water=new THREE.InstancedMesh(geometry,material,72);this.falling=new THREE.InstancedMesh(geometry,material.clone(),240);
  for(const mesh of [this.water,this.falling]){mesh.layers.set(1);mesh.frustumCulled=false;this.root.add(mesh);}this.root.name='moon-blossom-petals';

  for(let i=0;i<72;i++){const angle=i*2.399963,r=.73+fraction(i+1000)*.23;this.waterPoints.push({x:SILVER_LAKE.x+Math.cos(angle)*SILVER_LAKE.radiusX*r,z:SILVER_LAKE.z+Math.sin(angle)*SILVER_LAKE.radiusZ*r});}
 }
 update(time:number,camera:THREE.Camera){
  camera.getWorldQuaternion(this.cameraRotation);
  for(let i=0;i<this.falling.count;i++){const pose=silverPetalPose(this.trees[i%this.trees.length],i,time,this.terrain);this.quaternion.copy(this.cameraRotation);this.spin.setFromAxisAngle(this.zAxis,time*.4+i);this.quaternion.multiply(this.spin);this.matrix.compose(this.position.set(pose.x,pose.y,pose.z),this.quaternion,this.scale.setScalar(pose.scale));this.falling.setMatrixAt(i,this.matrix);}
  this.falling.instanceMatrix.needsUpdate=true;
  this.waterPoints.forEach((p,i)=>{const x=p.x+Math.sin(time*.08+i)*.3,z=p.z+Math.cos(time*.07+i)*.2,surface=this.terrain.waterLevelAt(x,z),wet=inSilverLake(x,z)&&this.terrain.groundHeightAt(x,z)<surface;this.quaternion.setFromEuler(new THREE.Euler(-Math.PI/2,0,i+Math.sin(time*.2+i)*.15));this.matrix.compose(this.position.set(x,surface+.07,z),this.quaternion,this.scale.setScalar(wet?1:0));this.water.setMatrixAt(i,this.matrix);});this.water.instanceMatrix.needsUpdate=true;
 }
 dispose(){this.water.geometry.dispose();for(const mesh of [this.water,this.falling]){(mesh.material as THREE.Material).dispose();mesh.dispose();}this.root.removeFromParent();}
}
