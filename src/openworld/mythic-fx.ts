import * as THREE from 'three';
import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
import {MYTHIC_FX,MYTHIC_FX_BUDGET,mythicFxLod} from './mythic-fx-design.ts';
import {hash32} from './site-sampler.ts';
import {originVillagePlan} from './origin-village-design.ts';
import type {TerrainField} from './terrain.ts';
export interface MythicFxState{night:number;fullMoon:boolean;awake:boolean;purified:boolean;bridge:boolean;armillary:readonly number[]}
const vertex=`attribute vec4 fxSeed,fxStyle;attribute vec3 fxColour;
 uniform float fxTime,fxNight,fxPixel;varying vec4 vFx;
 varying vec3 vColour;
 void main(){
  float kind=fxStyle.x,phase=fxSeed.z,clock=fxTime/max(.1,fxStyle.y),cycle=fract(clock+phase);
  vec3 p=position;float a=phase*6.2831853;float radius=fxSeed.x;
  if(kind<.5){p+=vec3(cos(a+fxTime*.2)*radius,cycle*fxSeed.y,sin(a+fxTime*.2)*radius);}
  else if(kind<1.5){p+=vec3(cos(a)*radius,fxSeed.y*(.25+.75*phase)+sin(fxTime*.7+a)*.15,sin(a)*radius);}
  else if(kind<2.5){a+=floor(fxTime/max(.1,fxStyle.y)*16.)/16.*6.2831853;p+=vec3(cos(a)*radius,.12,sin(a)*radius);}
  else if(kind<3.5){p+=vec3(sin(a+cycle*2.)*cycle*.8,cycle*6.,cos(a+cycle)*cycle*.6);}
  else{a+=fxTime*.2;p+=vec3(cos(a)*radius,fxSeed.y+sin(a*2.)*radius*.25,sin(a)*radius);}
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  float size=fxStyle.z;if(kind>2.5&&kind<3.5)size*=.5+cycle*2.;
  gl_PointSize=clamp(size*fxPixel,1.5,kind>2.5&&kind<3.5?32.:9.);
  float pulse=floor((.6+.4*sin(fxTime*6.2831853/max(.1,fxStyle.y)+a))*4.+.5)/4.;
  float visibility=mix(fxStyle.w,1.,fxNight);
  if(kind>2.5&&kind<3.5)visibility=(1.-cycle)*.3;
  vFx=vec4(kind,pulse,visibility,cycle);vColour=fxColour;
 }`;
const fragment=`varying vec4 vFx;varying vec3 vColour;
 void main(){vec2 p=abs(floor(gl_PointCoord*7.)-3.);float alpha=1.;
  if(vFx.x>2.5&&vFx.x<3.5){alpha=(1.-smoothstep(1.,3.5,length(p)))*vFx.z;}
  else{if(min(p.x,p.y)>.5||max(p.x,p.y)>2.5)discard;alpha=vFx.z*vFx.y;}
  if(alpha<.02)discard;gl_FragColor=vec4(vColour*(vFx.x>2.5&&vFx.x<3.5?1.:1.55),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
/** Two shared GPU batches; time is uniform, not a CPU loop over animated particles. */
export class MythicFx {
 readonly root=new THREE.Group();readonly fxTime={value:0};readonly fxNight={value:0};readonly fxPixel={value:1};
 private groups:{mesh:THREE.Points;geometry:THREE.BufferGeometry;material:THREE.ShaderMaterial}[]=[];
 private beams=new Map<string,THREE.Mesh<THREE.PlaneGeometry,THREE.ShaderMaterial>>();private last={x:Infinity,z:Infinity};private clock=0;private signature='';private active=0;
 constructor(private field:TerrainField){
  this.root.name='mythic-fx';
  for(const smoke of [false,true]){
   const geometry=new THREE.BufferGeometry();for(const [name,size]of [['position',3],['fxSeed',4],['fxStyle',4],['fxColour',3]] as const)geometry.setAttribute(name,new THREE.Float32BufferAttribute(new Float32Array(MYTHIC_FX_BUDGET*size),size));geometry.setDrawRange(0,0);
   const material=new THREE.ShaderMaterial({uniforms:{fxTime:this.fxTime,fxNight:this.fxNight,fxPixel:this.fxPixel},vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,blending:smoke?THREE.NormalBlending:THREE.AdditiveBlending});
   const mesh=new THREE.Points(geometry,material);mesh.frustumCulled=false;mesh.name=smoke?'village-chimney-smoke':'landmark-pixel-motes';this.root.add(mesh);this.groups.push({mesh,geometry,material});
  }
 }
 private rebuild(p:{x:number;z:number},state:MythicFxState){
  const counts=[0,0];let remaining=MYTHIC_FX_BUDGET;
  const add=(group:number,base:THREE.Vector3,seed:number[],style:number[],colour:THREE.Color)=>{
   if(remaining<=0)return;const i=counts[group]++,g=this.groups[group].geometry;
   (g.getAttribute('position') as THREE.BufferAttribute).setXYZ(i,base.x,base.y,base.z);
   (g.getAttribute('fxSeed') as THREE.BufferAttribute).setXYZW(i,seed[0],seed[1],seed[2],seed[3]??0);
   (g.getAttribute('fxStyle') as THREE.BufferAttribute).setXYZW(i,style[0],style[1],style[2],style[3]);
   (g.getAttribute('fxColour') as THREE.BufferAttribute).setXYZ(i,colour.r,colour.g,colour.b);remaining--;
  };
  for(const site of [...HANDCRAFTED_SITES].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))){
   const d=Math.hypot(site.x-p.x,site.z-p.z),lod=mythicFxLod(d),f=MYTHIC_FX[site.code];if(!f||!lod||site.code==='L09'&&!state.bridge)continue;
   const colour=new THREE.Color(site.code==='L13b'&&!state.purified?'#ab85d1':f.colour),base=new THREE.Vector3(site.x,Math.max(this.field.heightAt(site.x,site.z),this.field.waterLevelAt(site.x,site.z))+.2,site.z);
   const day=site.code==='L03'||site.code==='L14'?0:site.code==='L15'?(state.awake?.65:.2):site.code==='L19'?.4:.25;
   const kinds=[[0,f.motes],[1,f.sparkles],[2,f.runes],[4,f.orbit??0]];
   for(const [kind,total]of kinds)for(let i=0;i<Math.round(total*lod)&&remaining>0;i++){
    const h=hash32(this.field.seed,site.mapIcon,i,kind+983)/4294967296,angle=i/Math.max(1,total),r=kind===2?Math.min(f.radius,10):Math.sqrt(h)*f.radius;
    let centre=base;if(site.code==='L05'||kind===1){centre=base.clone();const x=base.x+Math.cos(h*6.283)*r,z=base.z+Math.sin(h*6.283)*r;centre.y=Math.max(this.field.heightAt(x,z),this.field.waterLevelAt(x,z))+.15;}
    const phase=kind===2?angle:h;
    if(kind===4&&site.code==='L07'){centre=base.clone();centre.y+=16;}
    add(0,centre,[r,kind===4&&site.code==='L07'?(i%3)*.8:f.height,phase,0],[kind,f.period,kind===2?.18:kind===1?.11:.15,day],colour);
   }
   if(f.smoke){const houses=originVillagePlan(this.field.seed^0x9173).filter(h=>h.smoke);for(const h of houses)for(let i=0;i<6&&remaining>0;i++){if(lod<1&&i%2)continue;const x=site.x+h.x,z=site.z+h.z;add(1,new THREE.Vector3(x,this.field.heightAt(x,z)+h.width*.6,z),[0,6,i/6,0],[3,8,.6,.3],new THREE.Color('#b8c3b6'));}}
  }
  this.active=MYTHIC_FX_BUDGET-remaining;
  for(let k=0;k<2;k++){const g=this.groups[k].geometry;g.setDrawRange(0,counts[k]);for(const a of Object.values(g.attributes))a.needsUpdate=true;this.groups[k].mesh.visible=counts[k]>0;}
  this.last={...p};
 }
 update(dt:number,p:{x:number;z:number},camera:THREE.Camera,state:MythicFxState){
  this.fxTime.value+=dt;this.fxNight.value=state.night;this.fxPixel.value=Math.ceil(innerHeight/Math.max(1,Math.ceil(innerHeight/540)))*Math.abs(camera.projectionMatrix.elements[5])*.5;this.clock+=dt;
  const signature=[state.awake,state.purified,state.bridge,state.fullMoon,...state.armillary].join(':');
  if(this.clock>=2||Math.hypot(p.x-this.last.x,p.z-this.last.z)>8||signature!==this.signature){this.rebuild(p,state);this.signature=signature;this.clock=0;}
  for(const site of HANDCRAFTED_SITES){const f=MYTHIC_FX[site.code];if(!f?.beam)continue;const show=Math.hypot(p.x-site.x,p.z-site.z)<120&&state.night>.2&&(site.code!=='L08'||state.fullMoon);let mesh=this.beams.get(site.code);
   if(!show){if(mesh){mesh.geometry.dispose();mesh.material.dispose();mesh.removeFromParent();this.beams.delete(site.code);}continue;}
   if(!mesh){const mat=new THREE.ShaderMaterial({uniforms:{fxTime:this.fxTime,fxNight:this.fxNight,colour:{value:new THREE.Color(f.colour)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float fxTime,fxNight;uniform vec3 colour;varying vec2 vUv;void main(){float edge=1.-abs(vUv.x*2.-1.);float alpha=floor(edge*4.)/4.*(1.-vUv.y)*.16*fxNight;gl_FragColor=vec4(colour*1.6,alpha);}`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});const geo=new THREE.PlaneGeometry(site.code==='L21'?3.2:2.1,f.beam);geo.translate(0,f.beam/2,0);mesh=new THREE.Mesh(geo,mat);this.beams.set(site.code,mesh);this.root.add(mesh);}
   mesh.position.set(site.x,this.field.heightAt(site.x,site.z)+.3,site.z);mesh.rotation.y=Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]);if(site.code==='L21')mesh.material.uniforms.fxNight.value=state.night;
  }
 }
 get stats(){return {particles:this.active,budget:MYTHIC_FX_BUDGET,drawCalls:this.groups.filter(g=>g.mesh.visible).length+this.beams.size};}
 dispose(){for(const g of this.groups){g.geometry.dispose();g.material.dispose();}for(const b of this.beams.values()){b.geometry.dispose();b.material.dispose();}this.beams.clear();this.root.removeFromParent();}
}
