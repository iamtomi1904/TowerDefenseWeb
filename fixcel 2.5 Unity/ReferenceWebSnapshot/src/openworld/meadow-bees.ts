import * as THREE from 'three';
import type {AdventureSession} from './adventure-session.ts';
import type {TerrainField} from './terrain.ts';

/** All hovering bees share one instanced draw and one four-frame native strip. */
export class MeadowBees{
 readonly root=new THREE.Group();
 private geometry=new THREE.PlaneGeometry(.85,.85);
 private texture=new THREE.TextureLoader().load('/openworld-art/origin-life/creature_bee.png');
 private material:THREE.MeshBasicMaterial;
 private mesh:THREE.InstancedMesh;
 private matrix=new THREE.Matrix4();private position=new THREE.Vector3();private scale=new THREE.Vector3();private rotation=new THREE.Quaternion();private time=0;
 constructor(private game:AdventureSession,private field:TerrainField){
  this.texture.colorSpace=THREE.SRGBColorSpace;this.texture.minFilter=this.texture.magFilter=THREE.NearestFilter;this.texture.generateMipmaps=false;this.texture.repeat.x=.25;
  this.material=new THREE.MeshBasicMaterial({map:this.texture,transparent:true,alphaTest:.2,depthWrite:false});this.mesh=new THREE.InstancedMesh(this.geometry,this.material,24);this.mesh.count=0;this.mesh.frustumCulled=false;this.root.add(this.mesh);
 }
 update(dt:number,p:THREE.Vector3,camera:THREE.Camera){
  this.time+=dt;const g=this.game,day=g.survival.hour>=6&&g.survival.hour<18;this.root.visible=g.itemSpace==='outside';if(!this.root.visible)return;
  camera.getWorldQuaternion(this.rotation);this.texture.offset.x=Math.floor(this.time*10)%4/4;let count=0;
  const add=(x:number,z:number,y:number,i:number,angry=false)=>{if(count>=24)return;const angle=this.time*(angry?5:1.6)+i*2.399,radius=angry?.65:.6+(i%3)*.27;this.position.set(x+Math.sin(angle)*radius,y+Math.sin(angle*1.3+i)*.2,z+Math.cos(angle)*radius);this.scale.setScalar(.85);this.matrix.compose(this.position,this.rotation,this.scale);this.mesh.setMatrixAt(count++,this.matrix);};
  if(day)for(const hive of g.chapter.resources.nodes){if(hive.kind!=='nature_beehive'||Math.hypot(hive.x-p.x,hive.z-p.z)>55||!g.chapter.resources.available(hive,g.survival.day,g.survival.hour))continue;const y=this.field.heightAt(hive.x,hive.z)+1;for(let i=0;i<5;i++)add(hive.x,hive.z,y,i);}
  const swarm=g.chapter.bees.state;if(swarm&&Math.hypot(swarm.x-p.x,swarm.z-p.z)<40)for(let i=0;i<5;i++)add(swarm.x,swarm.z,this.field.heightAt(swarm.x,swarm.z)+1.15,i,true);
  this.mesh.count=count;if(count)this.mesh.instanceMatrix.needsUpdate=true;
 }
 dispose(){this.geometry.dispose();this.material.dispose();this.texture.dispose();this.mesh.dispose();this.root.removeFromParent();}
}
