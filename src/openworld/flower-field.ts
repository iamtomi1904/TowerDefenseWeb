import * as THREE from 'three';
import {FLOWER_FIELDS,flowerChunks,limitFlowerSamples,flowerNoise,type FlowerFieldSpec,type FlowerInstance} from './flower-density.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {natureArtDirectory} from './art-style.ts';
import {createLitSpriteMaterial,SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
import {faceInstancesToCamera} from './billboard.ts';
import {flowerPlacementAllowed,flowerPlantY} from './flower-placement.ts';
import {currentFlowerReply,decodeFlowers,type FlowerJob,type FlowerReply,type FlowerWorldState} from './flower-job.ts';
import type {TerrainField} from './terrain.ts';

type Placement=FlowerInstance&{spec:FlowerFieldSpec;y:number;distance:number};
type Batch={mesh:THREE.InstancedMesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>;signature:string};
const MAX_FLOWERS=9000;

/** Cosmetic flowers, shared by sprite type. Harvest resources remain in ChapterResources. */
export class FlowerFieldView {
 readonly root=new THREE.Group();private samples=new Map<string,FlowerInstance[]>();private batches=new Map<string,Batch>();
 private materials=new Map<string,THREE.MeshStandardMaterial>();private textures:THREE.Texture[]=[];
 private time={value:0};private night={value:0};private rotation=new THREE.Quaternion();private last={x:Infinity,z:Infinity};
 private noise:ReturnType<typeof flowerNoise>;private budgetClock=0;private active=0;
 private worker:Worker|null=null;private pending:{id:number;epoch:number;code:string}|null=null;private nextId=0;private epoch=0;private stateKey='';private dirty=false;private disposed=false;private player={x:Infinity,z:Infinity};private lotusBloom=true;
 private field:TerrainField;private occupied:(x:number,z:number)=>boolean;private worldState:()=>FlowerWorldState;
 private fallback:{spec:FlowerFieldSpec;chunks:Generator<FlowerInstance[]>;points:FlowerInstance[]}|null=null;
 constructor(field:TerrainField,occupied:(x:number,z:number)=>boolean=()=>false,worldState:()=>FlowerWorldState=()=>({damChoice:null,generation:2})){
  this.field=field;this.occupied=occupied;this.worldState=worldState;
  this.noise=flowerNoise(field.seed);this.root.name='visual-flower-fields';
  if(typeof Worker!=='undefined')try{
   this.worker=new Worker(new URL('./flower-worker.ts',import.meta.url),{type:'module'});
   this.worker.onmessage=(event:MessageEvent<FlowerReply>)=>{if(this.disposed)return;const reply=event.data,pending=this.pending;if(reply.id!==pending?.id)return;this.pending=null;
    if(!currentFlowerReply(reply,pending,this.epoch))return;
    if('error'in reply){this.stopWorker();return;}
    const spec=FLOWER_FIELDS.find(s=>s.code===reply.code);if(!spec||Math.hypot(spec.cx-this.player.x,spec.cz-this.player.z)>spec.edge+160)return;
    try{this.samples.set(reply.code,decodeFlowers(reply));this.dirty=true;}catch{this.stopWorker();}
   };this.worker.onerror=()=>this.stopWorker();
  }catch{this.worker=null;}
 }
 private stopWorker(){this.worker?.terminate();this.worker=null;this.pending=null;}
 private art(id:string){const art=ORIGIN_LIFE_ART[id]??(CHAPTER_ART as Record<string,{world:string;foot:number;width?:number;height?:number}>)[id];return art?{world:art.world,foot:art.foot,width:art.width??192,height:art.height??192}:{world:natureArtDirectory(id)+id+'.png',width:192,height:192,foot:.94};}
 private material(id:string){
  let material=this.materials.get(id);if(material)return material;
  const art=this.art(id),load=(url:string,normal=false)=>{const t=new THREE.TextureLoader().load(url);t.colorSpace=normal?THREE.NoColorSpace:THREE.SRGBColorSpace;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;this.textures.push(t);return t;};
  material=createLitSpriteMaterial(load(art.world),load(art.world.replace('.png','-normal.png'),true),1);material.userData.spritePixelGrid=new THREE.Vector2(art.width,art.height);
  if(id==='nature_blue_bell_carpet')material.normalScale.set(.35,.35);
  const glow=ORIGIN_LIFE_ART[id]?.glow;if(glow){material.emissiveMap=load(glow);material.emissive.set('#5bbaea');material.emissiveIntensity=.4;material.userData.aquaticGlow=true;}
  const original=material.onBeforeCompile;material.onBeforeCompile=(shader,renderer)=>{
   original.call(material!,shader,renderer);shader.uniforms.flowerTime=this.time;shader.uniforms.flowerNight=this.night;
   shader.vertexShader='uniform float flowerTime;attribute vec2 flowerPhaseSparkle;varying vec2 vFlowerPhaseSparkle;varying float vFlowerTip;varying vec2 vFlowerUv;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFlowerPhaseSparkle=flowerPhaseSparkle;vFlowerTip=uv.y;vFlowerUv=uv;transformed.x+=floor(sin(flowerTime*.65+instanceMatrix[3].x*.075+instanceMatrix[3].z*.05)*3.)/3.*.12*uv.y*uv.y;');
   shader.fragmentShader='uniform float flowerTime,flowerNight;varying vec2 vFlowerPhaseSparkle;varying float vFlowerTip;varying vec2 vFlowerUv;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float flowerPetal=max(step(diffuseColor.g*1.08,diffuseColor.b),step(diffuseColor.g*1.15,diffuseColor.r));float flowerLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(diffuseColor.rgb,clamp(mix(vec3(flowerLuma),diffuseColor.rgb,1.22)*1.12,0.0,1.0),flowerPetal);');
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float cycle=fract(flowerTime/1.7+vFlowerPhaseSparkle.x*.15915494);
    float flash=floor(smoothstep(.76,.87,cycle)*(1.-smoothstep(.9,1.,cycle))*4.+.5)/4.;
    float tip=smoothstep(.55,.95,vFlowerTip);
    totalEmissiveRadiance+=sampledDiffuseColor.rgb*flowerPetal*.28;
    totalEmissiveRadiance+=vec3(.07,.15,.22)*tip*(.25+.75*flowerNight);
    float tinyGlint=step(abs(vFlowerUv.x-.5),.025)*step(abs(vFlowerUv.y-.78),.025);
    totalEmissiveRadiance+=vec3(.8,1.12,1.4)*flash*vFlowerPhaseSparkle.y*tinyGlint*(.4+.6*flowerNight);
    ${id==='nature_moon_lotus'?'totalEmissiveRadiance*=.5+.5*floor((.5+.5*sin(flowerTime*1.5707963+vFlowerPhaseSparkle.x))*3.+.5)/3.;':''}
   `);
  };material.customProgramCacheKey=()=> 'origin-flower-lit-sparkle-v3:'+(id==='nature_moon_lotus');this.materials.set(id,material);return material;
 }
 private generateStep(spec:FlowerFieldSpec){
  if(!this.fallback)this.fallback={spec,chunks:flowerChunks(spec,this.field.seed,(x,z)=>flowerPlacementAllowed(spec,this.field,this.noise,x,z)),points:[]};
  const work=this.fallback,deadline=performance.now()+2;
  do{const chunk=work.chunks.next();if(chunk.done){this.samples.set(work.spec.code,limitFlowerSamples(work.points));this.fallback=null;this.dirty=true;return;}work.points.push(...chunk.value);}while(performance.now()<deadline);
 }
 private refresh(p:{x:number;z:number}){
  const candidates:Placement[]=[];
  for(const spec of FLOWER_FIELDS){const list=this.samples.get(spec.code);if(!list)continue;for(const f of list){const distance=Math.hypot(f.x-p.x,f.z-p.z);if(distance>120||distance>60&&(f.key&1)||this.occupied(f.x,f.z))continue;const y=flowerPlantY(spec.species[f.species].id,this.field,f.x,f.z);candidates.push({...f,spec,y,distance});}}
  if(candidates.length>MAX_FLOWERS)candidates.sort((a,b)=>a.distance-b.distance||a.key-b.key);candidates.length=Math.min(candidates.length,MAX_FLOWERS);this.active=candidates.length;
  const groups=new Map<string,Placement[]>();for(const f of candidates){const species=f.spec.species[f.species].id,id=species==='nature_moon_lotus'&&!this.lotusBloom?'nature_moon_lotus_bud':species,list=groups.get(id)??[];list.push(f);groups.set(id,list);}
  for(const [id,b]of this.batches)if(!groups.has(id)){this.root.remove(b.mesh);b.mesh.geometry.dispose();b.mesh.dispose();this.batches.delete(id);}
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),color=new THREE.Color();
  for(const [id,list]of groups){
   const signature=list.map(f=>f.spec.code+':'+f.key+':'+f.y).join(',');let batch=this.batches.get(id);if(batch?.signature===signature)continue;
   if(!batch||batch.mesh.instanceMatrix.count<list.length){if(batch){this.root.remove(batch.mesh);batch.mesh.geometry.dispose();batch.mesh.dispose();}
    const art=this.art(id),height=art.height/art.width,geometry=new THREE.PlaneGeometry(1,height);geometry.translate(0,height*(art.foot-.5),0);geometry.setAttribute('flowerPhaseSparkle',new THREE.InstancedBufferAttribute(new Float32Array(list.length*2),2));
    const mesh=new THREE.InstancedMesh(geometry,this.material(id),list.length);mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.name='flowers:'+id;batch={mesh,signature:''};this.root.add(mesh);this.batches.set(id,batch);
   }
   const phases=batch.mesh.geometry.getAttribute('flowerPhaseSparkle') as THREE.InstancedBufferAttribute;
   batch.mesh.count=list.length;for(const [i,f]of list.entries()){matrix.compose(position.set(f.x,f.y+.035,f.z),q,scale.set(f.scale*(id==='nature_blue_bell_carpet'&&(f.key&2)?-1:1),f.scale,f.scale));batch.mesh.setMatrixAt(i,matrix);batch.mesh.setColorAt(i,color.set(f.spec.species[f.species].tint??'#ffffff'));phases.setXY(i,f.phase,f.sparkle?1:0);}
   phases.needsUpdate=true;batch.mesh.instanceMatrix.needsUpdate=true;if(batch.mesh.instanceColor)batch.mesh.instanceColor.needsUpdate=true;batch.mesh.userData.billboardRotation=undefined;batch.mesh.computeBoundingSphere();batch.signature=signature;
  }
  this.last={x:p.x,z:p.z};
 }
 update(dt:number,p:{x:number;z:number},camera:THREE.Camera,time:number,night:number,lotusBloom=true){
  if(this.disposed)return;
  this.time.value=time;this.night.value=night;for(const material of this.materials.values())if(material.userData.aquaticGlow)material.emissiveIntensity=.4+night*.8;this.budgetClock+=dt;this.player={...p};
  const state=this.worldState(),key=JSON.stringify(state);if(key!==this.stateKey){this.stateKey=key;this.epoch++;this.samples.clear();this.fallback=null;this.dirty=true;}
  if(this.lotusBloom!==lotusBloom){this.lotusBloom=lotusBloom;this.dirty=true;}
  for(const spec of FLOWER_FIELDS)if(this.samples.has(spec.code)&&Math.hypot(spec.cx-p.x,spec.cz-p.z)>spec.edge+160){this.samples.delete(spec.code);this.dirty=true;}
  if(this.fallback&&Math.hypot(this.fallback.spec.cx-p.x,this.fallback.spec.cz-p.z)>this.fallback.spec.edge+160)this.fallback=null;
  const pending=FLOWER_FIELDS.filter(s=>!this.samples.has(s.code)&&Math.hypot(s.cx-p.x,s.cz-p.z)<s.edge+120).sort((a,b)=>Math.hypot(a.cx-p.x,a.cz-p.z)-Math.hypot(b.cx-p.x,b.cz-p.z))[0];
  if(this.worker){if(pending&&!this.pending){const job:FlowerJob={id:++this.nextId,epoch:this.epoch,code:pending.code,seed:this.field.seed,preset:this.field.preset,foundations:this.field.foundations,...state};this.pending={id:job.id,epoch:job.epoch,code:job.code};try{this.worker.postMessage(job);}catch{this.stopWorker();}}}
  else if(this.fallback||pending)this.generateStep(this.fallback?.spec??pending!);
  if(this.dirty||Math.hypot(p.x-this.last.x,p.z-this.last.z)>10||this.budgetClock>=2){this.refresh(p);this.budgetClock=0;this.dirty=false;}
  camera.getWorldQuaternion(this.rotation);for(const b of this.batches.values())faceInstancesToCamera(b.mesh,this.rotation);
 }
 get stats(){return {activeInstances:this.active,drawCalls:this.batches.size,loadedFields:this.samples.size,maxInstances:MAX_FLOWERS,generation:this.worker?'worker':'chunked-fallback',pending:this.pending?.code??this.fallback?.spec.code??null};}
 dispose(){this.disposed=true;this.stopWorker();this.fallback=null;for(const b of this.batches.values()){b.mesh.geometry.dispose();b.mesh.dispose();}for(const m of this.materials.values())m.dispose();for(const t of this.textures)t.dispose();this.batches.clear();this.samples.clear();this.root.removeFromParent();}
}
