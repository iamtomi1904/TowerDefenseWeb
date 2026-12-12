import * as THREE from 'three';
import {SILVER_LAKE} from './chapter-waterworks.ts';
import {silverLakeHabitatPlan} from './silver-lake-habitat.ts';
interface Terrain{groundHeightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}
/** Painted light cards preserve the fixed 2.5D camera with one local fill light and no shadow maps. */
export class SilverLakeMoonlight{
 readonly root=new THREE.Group();private strength={value:0};private time={value:0};private shafts:THREE.Mesh[]=[];private fill=new THREE.PointLight(0xe9f2ff,0,170,2);
 constructor(terrain:Terrain){
  this.root.name='silver-lake-moonlight';
  this.fill.name='silver-lake-local-daylight';this.fill.position.set(SILVER_LAKE.x,terrain.waterLevelAt(SILVER_LAKE.x,SILVER_LAKE.z)+30,SILVER_LAKE.z);this.fill.layers.enable(1);this.fill.castShadow=false;this.root.add(this.fill);
  const material=(shaft:boolean)=>new THREE.ShaderMaterial({uniforms:{moonNight:this.strength,moonTime:this.time},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 lightUv;void main(){lightUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:shaft?`varying vec2 lightUv;uniform float moonNight,moonTime;void main(){float center=.5+(lightUv.y-.5)*.2;float side=1.-smoothstep(.04,.5,abs(lightUv.x-center));float end=smoothstep(0.,.14,lightUv.y)*(1.-smoothstep(.78,1.,lightUv.y));float streak=.82+.18*sin(lightUv.x*34.+moonTime*.16);float a=side*side*end*streak*moonNight*.10;gl_FragColor=vec4(.64,.76,1.,a);}`:`varying vec2 lightUv;uniform float moonNight;void main(){float r=length((lightUv-.5)*2.);float a=(1.-smoothstep(.08,1.,r))*moonNight*.16;gl_FragColor=vec4(.53,.69,1.,a);}`});
  const surface=terrain.waterLevelAt(SILVER_LAKE.x,SILVER_LAKE.z),wash=new THREE.Mesh(new THREE.PlaneGeometry(SILVER_LAKE.radiusX*2.15,SILVER_LAKE.radiusZ*2.15),material(false));wash.rotation.x=-Math.PI/2;wash.position.set(SILVER_LAKE.x,surface+.08,SILVER_LAKE.z);wash.layers.set(1);this.root.add(wash);
  for(let i=0;i<3;i++){const shaft=new THREE.Mesh(new THREE.PlaneGeometry(13+i*3,34).translate(0,17,0),material(true));shaft.position.set(SILVER_LAKE.x+(i-1)*18,surface+.3,SILVER_LAKE.z+(i-1)*6);shaft.layers.set(1);this.shafts.push(shaft);this.root.add(shaft);}
  for(const lamp of silverLakeHabitatPlan().filter(p=>p.kind==='moon-lamp')){const ground=terrain.groundHeightAt(lamp.x,lamp.z);if(ground<=terrain.waterLevelAt(lamp.x,lamp.z))continue;const halo=new THREE.Mesh(new THREE.PlaneGeometry(11,11),material(false));halo.rotation.x=-Math.PI/2;halo.position.set(lamp.x,ground+.06,lamp.z);halo.layers.set(1);this.root.add(halo);}
 }
 update(time:number,camera:THREE.Camera,night:number){this.strength.value=night;this.fill.intensity=night*3600;this.time.value=time;this.root.visible=night>.001;for(const shaft of this.shafts)camera.getWorldQuaternion(shaft.quaternion);}
 dispose(){for(const child of this.root.children){if(child instanceof THREE.Mesh){child.geometry.dispose();(child.material as THREE.Material).dispose();}}this.root.removeFromParent();}
}
