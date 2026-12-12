import {lunarHarvestGeometry,lunarHarvestShader,lunarPlantCanDeplete,type LunarPlantReady} from './lunar-plant-visual.ts';
import {SilverLakeMoonlight} from './silver-lake-moonlight.ts';
import {silverLakeNightStrength} from './silver-lake-light.ts';
import {SilverLakeInsects} from './silver-lake-insects.ts';
import {SilverLakeShore} from './silver-lake-shore.ts';
import {SilverLakePetals} from './silver-lake-petals.ts';
import {SilverSparkles} from './silver-sparkles.ts';
import * as THREE from 'three';
import {SILVER_LAKE} from './chapter-waterworks.ts';
import {SILVER_LAKE_ART,silverLakeArt} from './silver-lake-art.ts';
import {silverLakeHabitatPlan,silverLakePlacement,type SilverLakePlant} from './silver-lake-habitat.ts';
interface LakeTerrain{groundHeightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}
export class SilverLakeView{
 readonly root=new THREE.Group();private batches:{mesh:THREE.InstancedMesh;plants:SilverLakePlant[]}[]=[];private ready=false;private sparkles?:SilverSparkles;private petals?:SilverLakePetals;private shore?:SilverLakeShore;private insects?:SilverLakeInsects;private moonlight?:SilverLakeMoonlight;private terrain:LakeTerrain;private time=0;private night={value:0};
 constructor(terrain:LakeTerrain,private plantReady:LunarPlantReady=()=>true){this.terrain=terrain;this.root.name='silver-lake-habitat';}
 private build(){
  if(!Object.keys(SILVER_LAKE_ART).every(k=>silverLakeArt(k)))return;
  const t=this.terrain,plan=silverLakeHabitatPlan().filter(p=>silverLakePlacement(p.kind,t.groundHeightAt(p.x,p.z),t.waterLevelAt(p.x,p.z)));
  for(const [kind,meta]of Object.entries(SILVER_LAKE_ART)){const plants=plan.filter(p=>p.kind===kind);if(!plants.length)continue;const art=silverLakeArt(kind)!,ratio=meta.height/meta.width,geometry=new THREE.PlaneGeometry(1,ratio).translate(0,ratio*(.94-.5),0),material=new THREE.MeshBasicMaterial({map:art.map,alphaTest:.45,side:THREE.DoubleSide}),mesh=new THREE.InstancedMesh(geometry,material,plants.length);material.onBeforeCompile=shader=>{lunarHarvestShader(shader);shader.uniforms.lakeGlowPower={value:kind==='moon-lamp'?3.8:2.6};shader.uniforms.lakeNight=this.night;shader.uniforms.lakeGlowMap={value:art.glowMap};shader.fragmentShader='uniform float lakeNight,lakeGlowPower;uniform sampler2D lakeGlowMap;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n diffuseColor.rgb*=mix(1.0,.94,lakeNight);\n #ifdef USE_MAP\n diffuseColor.rgb+=texture2D(lakeGlowMap,vMapUv).rgb*lakeNight*lakeGlowPower*(1.-vLunarDepleted);\n #endif`);};material.customProgramCacheKey=()=> 'silver-lake-painted-glow-v4-harvest';lunarHarvestGeometry(mesh.geometry,plants.length);mesh.layers.set(1);mesh.frustumCulled=false;mesh.name='silver-lake:'+kind;this.root.add(mesh);this.batches.push({mesh,plants});}
  this.sparkles=new SilverSparkles(plan.filter(p=>p.kind!=='silver-lake-ruin').flatMap(p=>Array.from({length:p.kind==='white-pear'?6:2},(_,i)=>({x:p.x+Math.sin(p.phase+i*2.4)*p.size*.3,z:p.z+Math.cos(p.phase+i*2.4)*p.size*.2,y:(p.kind==='silver-lotus'?t.waterLevelAt(p.x,p.z):t.groundHeightAt(p.x,p.z))+p.size*(.25+i*.12)}))),4);this.root.add(this.sparkles);
  this.petals=new SilverLakePetals(t);this.root.add(this.petals.root);
  this.shore=new SilverLakeShore(t);this.root.add(this.shore.root);
  this.insects=new SilverLakeInsects(t);this.root.add(this.insects.root);
  this.moonlight=new SilverLakeMoonlight(t);this.root.add(this.moonlight.root);
  this.ready=true;
 }
 update(dt:number,p:{x:number;z:number},camera:THREE.Camera,hour:number){
  this.root.visible=Math.hypot(p.x-SILVER_LAKE.x,p.z-SILVER_LAKE.z)<220;if(!this.root.visible)return;if(!this.ready)this.build();this.time+=dt;this.sparkles?.update(this.time);this.petals?.update(this.time,camera);this.shore?.update(camera);this.night.value=silverLakeNightStrength(hour);this.insects?.update(this.time,camera,this.night.value);this.moonlight?.update(this.time,camera,this.night.value);
  const rotation=camera.getWorldQuaternion(new THREE.Quaternion()),matrix=new THREE.Matrix4(),scale=new THREE.Vector3(),position=new THREE.Vector3();
  for(const b of this.batches){const depleted=b.mesh.geometry.getAttribute('lunarDepleted') as THREE.InstancedBufferAttribute;b.plants.forEach((a,i)=>{depleted.setX(i,lunarPlantCanDeplete(a.kind)&&!this.plantReady(a.kind,a.x,a.z)?1:0);const y=a.kind==='silver-lotus'?this.terrain.waterLevelAt(a.x,a.z)+.055+Math.sin(this.time*.7+a.phase)*.015:this.terrain.groundHeightAt(a.x,a.z)+.025;matrix.compose(position.set(a.x,y,a.z),rotation,scale.setScalar(a.size));b.mesh.setMatrixAt(i,matrix);});b.mesh.instanceMatrix.needsUpdate=true;depleted.needsUpdate=true;}
 }
 colliders(){return silverLakeHabitatPlan().filter(p=>['white-pear','silver-lake-ruin'].includes(p.kind)&&silverLakePlacement(p.kind,this.terrain.groundHeightAt(p.x,p.z),this.terrain.waterLevelAt(p.x,p.z))).map(p=>({x:p.x,z:p.z,radius:p.kind==='white-pear'?.6:2}));}
 dispose(){this.moonlight?.dispose();this.insects?.dispose();this.shore?.dispose();this.petals?.dispose();this.sparkles?.dispose();for(const b of this.batches){b.mesh.geometry.dispose();(b.mesh.material as THREE.Material).dispose();b.mesh.dispose();}this.root.removeFromParent();}
}
