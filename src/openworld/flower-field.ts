import * as THREE from 'three';
import {FLOWER_FIELDS,scatterFlowers,flowersPerTile,flowerNoise,type FlowerFieldSpec,type FlowerInstance} from './flower-density.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {natureArtDirectory} from './art-style.ts';
import {createLitSpriteMaterial,SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
import {faceInstancesToCamera} from './billboard.ts';
import {originVillageClear} from './village-clearance.ts';

interface FlowerTerrain {seed:number;heightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number;slopeAt(x:number,z:number):number}
type Placement=FlowerInstance&{spec:FlowerFieldSpec;y:number;distance:number};
type Batch={mesh:THREE.InstancedMesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>;signature:string};
const MAX_FLOWERS=12000;

/** Cosmetic flowers, shared by sprite type. Harvest resources remain in ChapterResources. */
export class FlowerFieldView {
 readonly root=new THREE.Group();private samples=new Map<string,FlowerInstance[]>();private batches=new Map<string,Batch>();
 private materials=new Map<string,THREE.MeshStandardMaterial>();private textures:THREE.Texture[]=[];
 private time={value:0};private night={value:0};private rotation=new THREE.Quaternion();private last={x:Infinity,z:Infinity};
 private noise:ReturnType<typeof flowerNoise>;private budgetClock=0;private active=0;
 constructor(private field:FlowerTerrain,private occupied:(x:number,z:number)=>boolean=()=>false){this.noise=flowerNoise(field.seed);this.root.name='visual-flower-fields';}
 private art(id:string){const art=ORIGIN_LIFE_ART[id]??(CHAPTER_ART as Record<string,{world:string;foot:number;width?:number;height?:number}>)[id];return art?{world:art.world,foot:art.foot,width:art.width??192,height:art.height??192}:{world:natureArtDirectory(id)+id+'.png',width:192,height:192,foot:.94};}
 private material(id:string){
  let material=this.materials.get(id);if(material)return material;
  const art=this.art(id),load=(url:string,normal=false)=>{const t=new THREE.TextureLoader().load(url);t.colorSpace=normal?THREE.NoColorSpace:THREE.SRGBColorSpace;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;this.textures.push(t);return t;};
  material=createLitSpriteMaterial(load(art.world),load(art.world.replace('.png','-normal.png')),1);material.userData.spritePixelGrid=new THREE.Vector2(art.width,art.height);
  const original=material.onBeforeCompile;material.onBeforeCompile=(shader,renderer)=>{
   original.call(material!,shader,renderer);shader.uniforms.flowerTime=this.time;shader.uniforms.flowerNight=this.night;
   shader.vertexShader='attribute vec2 flowerPhaseSparkle;varying vec2 vFlowerPhaseSparkle;varying float vFlowerTip;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFlowerPhaseSparkle=flowerPhaseSparkle;vFlowerTip=uv.y;');
   shader.fragmentShader='uniform float flowerTime,flowerNight;varying vec2 vFlowerPhaseSparkle;varying float vFlowerTip;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float cycle=fract(flowerTime/1.7+vFlowerPhaseSparkle.x*.15915494);
    float flash=floor(smoothstep(.76,.87,cycle)*(1.-smoothstep(.9,1.,cycle))*4.+.5)/4.;
    float tip=smoothstep(.55,.95,vFlowerTip);
    totalEmissiveRadiance+=vec3(.07,.15,.22)*tip*(.25+.75*flowerNight);
    totalEmissiveRadiance+=vec3(.8,1.12,1.4)*flash*vFlowerPhaseSparkle.y*step(.5,vFlowerTip)*(.4+.6*flowerNight);
   `);
  };material.customProgramCacheKey=()=> 'origin-flower-lit-sparkle-v1';this.materials.set(id,material);return material;
 }
 private owner(spec:FlowerFieldSpec,x:number,z:number){
  const own=flowersPerTile(spec,x,z,this.noise);return !FLOWER_FIELDS.some(s=>s!==spec&&(s.category??'flowers')===(spec.category??'flowers')&&Math.hypot(x-s.cx,z-s.cz)<s.edge&&flowersPerTile(s,x,z,this.noise)>own);
 }
 private generate(spec:FlowerFieldSpec){
  return scatterFlowers(spec,this.field.seed,(x,z)=>{
   if(!this.owner(spec,x,z))return false;
   const y=this.field.heightAt(x,z),water=this.field.waterLevelAt(x,z),code=spec.code.split(':')[0];
   if(originVillageClear(x,z,this.field.seed)||this.field.slopeAt(x,z)>.85)return false;
   if(spec.category==='aquatic')return y>=water-1.2&&y<=water+.05;
   const moss=spec.category==='understory'&&['L06','L13b','L12b'].includes(code);
   return y>water+.12&&Math.hypot(x-spec.cx,z-spec.cz)>(moss?3:code==='L01'?6.5:code==='L15'?9:code==='L06'?14:code==='L17'?5:3);
  });
 }
 private refresh(p:{x:number;z:number}){
  const candidates:Placement[]=[];
  for(const spec of FLOWER_FIELDS){const list=this.samples.get(spec.code);if(!list)continue;for(const f of list){const distance=Math.hypot(f.x-p.x,f.z-p.z);if(distance>120||distance>60&&(f.key&1)||this.occupied(f.x,f.z))continue;const y=spec.category==='aquatic'?this.field.waterLevelAt(f.x,f.z)+.035:this.field.heightAt(f.x,f.z);candidates.push({...f,spec,y,distance});}}
  if(candidates.length>MAX_FLOWERS)candidates.sort((a,b)=>a.distance-b.distance||a.key-b.key);candidates.length=Math.min(candidates.length,MAX_FLOWERS);this.active=candidates.length;
  const groups=new Map<string,Placement[]>();for(const f of candidates){const id=f.spec.species[f.species].id,list=groups.get(id)??[];list.push(f);groups.set(id,list);}
  for(const [id,b]of this.batches)if(!groups.has(id)){this.root.remove(b.mesh);b.mesh.geometry.dispose();b.mesh.dispose();this.batches.delete(id);}
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),color=new THREE.Color();
  for(const [id,list]of groups){
   const signature=list.map(f=>f.spec.code+':'+f.key+':'+f.y).join(',');let batch=this.batches.get(id);if(batch?.signature===signature)continue;
   if(!batch||batch.mesh.instanceMatrix.count<list.length){if(batch){this.root.remove(batch.mesh);batch.mesh.geometry.dispose();batch.mesh.dispose();}
    const art=this.art(id),height=art.height/art.width,geometry=new THREE.PlaneGeometry(1,height);geometry.translate(0,height*(art.foot-.5),0);geometry.setAttribute('flowerPhaseSparkle',new THREE.InstancedBufferAttribute(new Float32Array(list.length*2),2));
    const mesh=new THREE.InstancedMesh(geometry,this.material(id),list.length);mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.name='flowers:'+id;batch={mesh,signature:''};this.root.add(mesh);this.batches.set(id,batch);
   }
   const phases=batch.mesh.geometry.getAttribute('flowerPhaseSparkle') as THREE.InstancedBufferAttribute;
   batch.mesh.count=list.length;for(const [i,f]of list.entries()){matrix.compose(position.set(f.x,f.y+.035,f.z),q,scale.setScalar(f.scale));batch.mesh.setMatrixAt(i,matrix);batch.mesh.setColorAt(i,color.set(f.spec.species[f.species].tint??'#ffffff'));phases.setXY(i,f.phase,f.sparkle?1:0);}
   phases.needsUpdate=true;batch.mesh.instanceMatrix.needsUpdate=true;if(batch.mesh.instanceColor)batch.mesh.instanceColor.needsUpdate=true;batch.mesh.userData.billboardRotation=undefined;batch.mesh.computeBoundingSphere();batch.signature=signature;
  }
  this.last={x:p.x,z:p.z};
 }
 update(dt:number,p:{x:number;z:number},camera:THREE.Camera,time:number,night:number){
  this.time.value=time;this.night.value=night;this.budgetClock+=dt;let changed=false;
  for(const spec of FLOWER_FIELDS)if(this.samples.has(spec.code)&&Math.hypot(spec.cx-p.x,spec.cz-p.z)>spec.edge+160){this.samples.delete(spec.code);changed=true;}
  const pending=FLOWER_FIELDS.filter(s=>!this.samples.has(s.code)&&Math.hypot(s.cx-p.x,s.cz-p.z)<s.edge+120).sort((a,b)=>Math.hypot(a.cx-p.x,a.cz-p.z)-Math.hypot(b.cx-p.x,b.cz-p.z))[0];
  // Generate one region per frame; no per-particle CPU animation.
  if(pending){this.samples.set(pending.code,this.generate(pending));changed=true;}
  if(changed||Math.hypot(p.x-this.last.x,p.z-this.last.z)>10||this.budgetClock>=2){this.refresh(p);this.budgetClock=0;}
  camera.getWorldQuaternion(this.rotation);for(const b of this.batches.values())faceInstancesToCamera(b.mesh,this.rotation);
 }
 get stats(){return {activeInstances:this.active,drawCalls:this.batches.size,loadedFields:this.samples.size,maxInstances:MAX_FLOWERS};}
 dispose(){for(const b of this.batches.values()){b.mesh.geometry.dispose();b.mesh.dispose();}for(const m of this.materials.values())m.dispose();for(const t of this.textures)t.dispose();this.batches.clear();this.samples.clear();this.root.removeFromParent();}
}
