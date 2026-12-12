import * as THREE from 'three';
import {NavigationJobs,type NavWorld} from './navigation.ts';
import {villageLifeArrived,villageLifePlan,villageLifePose,villagePerformance,type VillageLifeActor,type VillageActorKind} from './village-life.ts';
import {villageActorSheet,VILLAGE_ACTOR_KINDS} from './village-life-art.ts';
import {VillageMusicEffects} from './village-music-effects.ts';
interface ActorState{actor:VillageLifeActor;x:number;z:number;heading:number;target:number;route:{x:number;z:number}[];key:string;retry:number;wait:number;slot:number}
interface Batch{mesh:THREE.InstancedMesh;cells:THREE.InstancedBufferAttribute}
/** Quest-free life is batched by actor sheet, with bounded asynchronous route searches. */
export class VillageLifeView{
 readonly root=new THREE.Group();elapsed=0;
 private actors:ActorState[]=[];private batches=new Map<VillageActorKind,Batch>();private navigation=new NavigationJobs();private coins:THREE.InstancedMesh;private musicEffects=new VillageMusicEffects();
 constructor(private origin:{x:number;z:number},private terrain:{heightAt(x:number,z:number):number}){
  this.root.position.set(origin.x,0,origin.z);this.root.add(this.musicEffects.mesh);const plan=villageLifePlan();
  for(const kind of VILLAGE_ACTOR_KINDS){
   const sheet=villageActorSheet(kind),group=plan.filter(a=>a.kind===kind);if(!sheet||!group.length)continue;
   const geometry=new THREE.PlaneGeometry(2.8,2.8).translate(0,1.12,0),cells=new THREE.InstancedBufferAttribute(new Float32Array(group.length*2),2);geometry.setAttribute('actorCell',cells);
   const material=new THREE.MeshLambertMaterial({map:sheet.map,alphaTest:.45,side:THREE.DoubleSide});
   material.onBeforeCompile=shader=>{shader.vertexShader='attribute vec2 actorCell;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=(uv+actorCell)/vec2(8.0,4.0);\n#endif');};material.customProgramCacheKey=()=> 'village-life-atlas-v1';
   const mesh=new THREE.InstancedMesh(geometry,material,group.length);mesh.frustumCulled=false;mesh.layers.set(1);mesh.name='village-life:'+kind;this.root.add(mesh);this.batches.set(kind,{mesh,cells});
   group.forEach((actor,slot)=>this.actors.push({actor,slot,x:origin.x+actor.points[0].x,z:origin.z+actor.points[0].z,heading:0,target:0,route:[],key:'',retry:0,wait:actor.offset*.15}));
  }
  this.coins=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1),new THREE.MeshStandardMaterial({color:'#e8bd54',metalness:.45,roughness:.5}),6);this.coins.frustumCulled=false;this.root.add(this.coins);
  const marks:number[]=[];for(let i=0;i<4;i++){const x=-10,z=-8+i*1.15,y=terrain.heightAt(origin.x+x,origin.z+z)+.06;for(const [a,b,c,d]of [[-.5,-.5,.5,-.5],[.5,-.5,.5,.5],[.5,.5,-.5,.5],[-.5,.5,-.5,-.5]])marks.push(x+a,y,z+b,x+c,y,z+d);}
  const chalk=new THREE.BufferGeometry();chalk.setAttribute('position',new THREE.Float32BufferAttribute(marks,3));this.root.add(new THREE.LineSegments(chalk,new THREE.LineBasicMaterial({color:'#e7dbb5',transparent:true,opacity:.65})));
 }
 nameplatePositions(){return this.actors.map(s=>({id:s.actor.id,kind:s.actor.kind,activity:s.actor.activity,x:s.x,y:this.terrain.heightAt(s.x,s.z),z:s.z}));}
 focusPositions(){return this.actors.map(s=>({x:s.x,y:this.terrain.heightAt(s.x,s.z),z:s.z}));}
 update(dt:number,camera:THREE.Camera,nav:NavWorld,defend?:(id:string,p:{x:number;y:number;z:number})=>void,street?:(x:number,z:number)=>boolean){
  this.elapsed+=Math.max(0,dt);const time=this.elapsed,matrix=new THREE.Matrix4(),rotation=camera.getWorldQuaternion(new THREE.Quaternion()),scale=new THREE.Vector3(),position=new THREE.Vector3();
  for(const ready of this.navigation.step(.65)){const state=this.actors.find(s=>s.actor.id===ready.id);if(state&&state.key===ready.key){state.route=ready.route??[];if(!ready.route){state.key='';state.retry=time+3;}}}
  for(const s of this.actors){
   const a=s.actor,moving=a.points.length>1;let target=a.points[s.target];
   if(moving&&villageLifeArrived(Math.hypot(s.x-this.origin.x-target.x,s.z-this.origin.z-target.z))&&time>=s.wait){s.target=(s.target+1)%a.points.length;s.key='';s.route=[];s.wait=time+(a.activity==='hide-seek'?1.4:a.activity==='stroll'?.7:.25);target=a.points[s.target];}
   if(moving&&time>=s.wait&&time>=s.retry&&!s.key){s.key=a.id+':'+s.target;this.navigation.request(a.id,s.key,s,{x:this.origin.x+target.x,z:this.origin.z+target.z},{...nav,blocked:(x,z,r)=>nav.blocked(x,z,r)||!!street&&!street(x,z)},.3,1800);}
   while(s.route.length&&Math.hypot(s.route[0].x-s.x,s.route[0].z-s.z)<.12)s.route.shift();let walking=false;
   if(dt>0&&time>=s.wait&&s.route.length){const next=s.route[0],dx=next.x-s.x,dz=next.z-s.z,d=Math.hypot(dx,dz),step=Math.min(d,(a.kind==='child'?2.7:1.55)*dt),x=s.x+dx/d*step,z=s.z+dz/d*step;
    if(!nav.blocked(x,z,.3)&&(!street||street(x,z))&&Math.abs(nav.heightAt(x,z)-nav.heightAt(s.x,s.z))<=1.02){s.x=x;s.z=z;s.heading=Math.atan2(dx,dz);walking=true;}else{s.route=[];s.key='';s.retry=time+1;}
   }
   const relative=s.heading-Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]),side=Math.sin(relative),direction=Math.abs(side)>.6?1:Math.cos(relative)<-.3?2:0;
   let frame=villageLifePose(a,time,walking,direction);if(a.activity==='watch'&&a.watch&&!villagePerformance(a.watch,time).performing)frame=0;
   const batch=this.batches.get(a.kind)!,child=a.kind==='child',hop=a.activity==='hopscotch'?Math.max(0,Math.sin((time+a.offset)*Math.PI*3))*.24:0,y=this.terrain.heightAt(s.x,s.z)+.035;
   position.set(s.x-this.origin.x,y+hop,s.z-this.origin.z);const size=child?.76:1;scale.set((walking&&direction===1&&side<0?-1:1)*size,size,size);matrix.compose(position,rotation,scale);batch.mesh.setMatrixAt(s.slot,matrix);batch.cells.setXY(s.slot,frame%8,3-Math.floor(frame/8));
   if(a.kind==='guard'&&dt>0)defend?.(a.id,{x:s.x,y,z:s.z});
  }
  for(const b of this.batches.values()){b.mesh.instanceMatrix.needsUpdate=true;b.cells.needsUpdate=true;}
  this.musicEffects.update(time,camera,(x,z)=>this.terrain.heightAt(this.origin.x+x,this.origin.z+z));
  for(let i=0;i<6;i++){const show=i<3?'bard':'dance',cycle=villagePerformance(show,time),centre=show==='bard'?-9:9,t=Math.min(1,(cycle.phase-(show==='bard'?24:15))/1.5),x=centre+(i%3-1)*3*(1-t),z=10+(6.4-10)*t,y=this.terrain.heightAt(this.origin.x+x,this.origin.z+z)+.5+Math.sin(t*Math.PI)*1.1;matrix.makeScale(cycle.tipping?1:0,cycle.tipping?1:0,cycle.tipping?1:0);matrix.setPosition(x,y,z);this.coins.setMatrixAt(i,matrix);}this.coins.instanceMatrix.needsUpdate=true;
 }
 dispose(){this.navigation.clear();this.musicEffects.dispose();this.root.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();if(o instanceof THREE.InstancedMesh)o.dispose();}});this.root.removeFromParent();}
}
