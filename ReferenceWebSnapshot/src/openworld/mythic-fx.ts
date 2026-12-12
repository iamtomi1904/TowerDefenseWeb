import * as THREE from 'three';
import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
import {MYTHIC_FX,MYTHIC_FX_BUDGET,mythicFxLod} from './mythic-fx-design.ts';
import {hash32} from './site-sampler.ts';
import {originVillagePlan} from './origin-village-design.ts';
import {generateTownLegacy} from './settlement-layout.ts';
import {logicalPixels} from './logical-pixels.ts';
import {ARMILLARY_RINGS,ARMILLARY_CENTER_HEIGHT} from './watchtower.ts';
import {GARDEN_TREES} from './petrified-garden.ts';
import type {TerrainField} from './terrain.ts';
export interface MythicFxState{night:number;fullMoon:boolean;awake:boolean;purified:boolean;bridge:boolean;armillary:readonly number[];hour?:number;gardenAwake?:boolean}
export interface FloatingFxAnchor{x:number;y:number;z:number;phase:number}
const vertex=`attribute vec4 fxSeed,fxStyle;attribute vec3 fxColour;
 uniform float fxTime,fxNight,fxPixel;uniform vec2 fxViewport;varying vec4 vFx;varying float vGlyph,vPixels;
 varying vec3 vColour;
 float fxHash(float v){return fract(sin(v*91.3458)*47453.5453);}
 void main(){
  float kind=fxStyle.x,phase=fxSeed.z,clock=fxTime/max(.1,fxStyle.y),cycle=fract(clock+phase);
  vec3 p=position;float a=phase*6.2831853;float radius=fxSeed.x;
  if(kind<.5){float turn=cycle*6.2831853+a;p+=vec3(cos(a)*radius+cos(turn)*fxSeed.w,cycle*fxSeed.y,sin(a)*radius+sin(turn)*fxSeed.w);}
  else if(kind<1.5){float stepSeed=floor(clock+phase)+phase*1000.;p+=vec3(cos(a)*radius+(fxHash(stepSeed)-.5)*1.1,.85+fxHash(stepSeed+9.)*fxSeed.y,sin(a)*radius+(fxHash(stepSeed+4.)-.5)*1.1);}
  else if(kind<2.5){a+=floor(fxTime/max(.1,fxStyle.y)*16.)/16.*6.2831853;p+=vec3(cos(a)*radius,.12,sin(a)*radius);}
  else if(kind<3.5){p+=vec3(sin(a+cycle*2.)*cycle*.8,cycle*6.,cos(a+cycle)*cycle*.6);}
  else if(kind<4.5){a+=fxTime*.2+fxSeed.w;p+=vec3(cos(a)*radius,fxSeed.y+sin(a*2.)*radius*.25,sin(a)*radius);}
  else if(kind<5.5){p+=vec3(cos(a)*radius,(1.-cycle)*fxSeed.y,sin(a)*radius);}
  else if(kind<6.5){p+=vec3((cycle-.5)*radius*2.,fxSeed.y*phase,sin(a)*radius*.3);}
  else{a+=fxTime*.55;vec3 star=vec3(cos(a)*radius,-sin(a)*radius*sin(fxSeed.y),sin(a)*radius*cos(fxSeed.y));p+=vec3(star.x*cos(fxSeed.w)+star.z*sin(fxSeed.w),star.y,-star.x*sin(fxSeed.w)+star.z*cos(fxSeed.w));}
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  if(gl_Position.w>0.){vec2 screen=(gl_Position.xy/gl_Position.w*.5+.5)*fxViewport;gl_Position.xy=((floor(screen)+.5)/fxViewport*2.-1.)*gl_Position.w;}
  float size=fxStyle.z;if(kind>2.5&&kind<3.5)size*=.5+cycle*2.;
  gl_PointSize=ceil(kind>1.5&&kind<2.5?clamp(size*fxPixel,8.,24.):clamp(size*fxPixel,1.5,kind>2.5&&kind<3.5?32.:9.));
  vPixels=gl_PointSize;
  float pulsePeriod=kind>1.5&&kind<2.5&&fxStyle.y>10.?3.:fxStyle.y;
  float pulse=floor((.6+.4*sin(fxTime*6.2831853/max(.1,pulsePeriod)+a))*4.+.5)/4.;
  if(kind>.5&&kind<1.5)pulse=floor(sin(cycle*3.14159265)*4.+.5)/4.;
  if(kind<.5)pulse*=floor(min(1.,min(cycle,1.-cycle)*8.)*3.+.5)/3.;
  float visibility=fxStyle.w<0.?mix(1.,-fxStyle.w,fxNight):mix(fxStyle.w,1.,fxNight);
  if(kind>2.5&&kind<3.5)visibility=(1.-cycle)*.3;
  vFx=vec4(kind,pulse,visibility,cycle);vColour=fxColour;vGlyph=floor(fxSeed.w+.5);
 }`;
const fragment=`uniform sampler2D fxGlyphs;varying vec4 vFx;varying vec3 vColour;varying float vGlyph,vPixels;
 void main(){vec2 p=abs(floor(gl_PointCoord*7.)-3.);float alpha=1.;
  if(vFx.x>1.5&&vFx.x<2.5){alpha=texture2D(fxGlyphs,vec2((gl_PointCoord.x+mod(vGlyph,8.))/8.,1.-gl_PointCoord.y)).a*vFx.z*vFx.y;}
  else if(vFx.x>2.5&&vFx.x<3.5){alpha=(1.-smoothstep(1.,3.5,length(p)))*vFx.z;}
  else{vec2 crossPixel=abs(floor(gl_PointCoord*vPixels)-floor(vPixels*.5));if(vPixels>2.5&&min(crossPixel.x,crossPixel.y)>.5)discard;alpha=vFx.z*vFx.y;}
  if(alpha<.02)discard;gl_FragColor=vec4(vColour*(vFx.x>2.5&&vFx.x<3.5?1.:2.1),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
const runeVertex='attribute vec3 fxCentre;varying vec2 vRuneUv;\n'+vertex
 .replace('vec3 p=position;','vec3 p=fxCentre;vRuneUv=vec2(uv.x,1.-uv.y);')
 .replace('vec4 mv=modelViewMatrix*vec4(p,1.);','float glyphSize=max(fxStyle.z,8./max(.1,fxPixel));vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*glyphSize;p+=vec3(q.x,0.,q.y);vec4 mv=modelViewMatrix*vec4(p,1.);');
const runeFragment='varying vec2 vRuneUv;\n'+fragment.replaceAll('gl_PointCoord','vRuneUv')
 .replace('alpha=texture2D(fxGlyphs,','if(vGlyph>7.5){vec2 ringPixel=floor(vRuneUv*64.)/64.-.5;float r=length(ringPixel);alpha=(step(.462,r)-step(.491,r))*vFx.z*vFx.y;}else alpha=texture2D(fxGlyphs,');
/** Shared particle/smoke batches and one instanced floor-rune batch; animation stays on the GPU. */
export class MythicFx {
 readonly root=new THREE.Group();readonly fxTime={value:0};readonly fxNight={value:0};readonly fxPixel={value:1};
 private viewport={value:new THREE.Vector2(1,1)};private glyphs:THREE.Texture;
 private groups:{mesh:THREE.Points|THREE.Mesh;geometry:THREE.BufferGeometry;material:THREE.ShaderMaterial}[]=[];
 private beams=new Map<string,THREE.Mesh<THREE.PlaneGeometry,THREE.ShaderMaterial>>();private last={x:Infinity,z:Infinity};private clock=0;private signature='';private active=0;
 private chains:THREE.LineSegments<THREE.BufferGeometry,THREE.ShaderMaterial>|null=null;
 private field:TerrainField;private residences:()=>Iterable<{id:string;x:number;y:number;z:number}>;private floatingStones:()=>readonly FloatingFxAnchor[];
 constructor(field:TerrainField,residences:()=>Iterable<{id:string;x:number;y:number;z:number}>=()=>[],floatingStones:()=>readonly FloatingFxAnchor[]=()=>[]){
  this.field=field;this.residences=residences;this.floatingStones=floatingStones;
  this.root.name='mythic-fx';
  this.glyphs=new THREE.TextureLoader().load('/openworld-art/chapter-ui/rune-particles.png');this.glyphs.magFilter=this.glyphs.minFilter=THREE.NearestFilter;this.glyphs.generateMipmaps=false;
  for(let group=0;group<3;group++){
   const floor=group===2,geometry=floor?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry();
   if(floor){const quad=new THREE.PlaneGeometry(1,1);geometry.setIndex(quad.index!.clone());geometry.setAttribute('position',quad.getAttribute('position').clone());geometry.setAttribute('uv',quad.getAttribute('uv').clone());quad.dispose();(geometry as THREE.InstancedBufferGeometry).instanceCount=0;}
   for(const [name,size]of [[floor?'fxCentre':'position',3],['fxSeed',4],['fxStyle',4],['fxColour',3]] as const)geometry.setAttribute(name,floor?new THREE.InstancedBufferAttribute(new Float32Array(MYTHIC_FX_BUDGET*size),size):new THREE.Float32BufferAttribute(new Float32Array(MYTHIC_FX_BUDGET*size),size));geometry.setDrawRange(0,floor?6:0);
   const material=new THREE.ShaderMaterial({uniforms:{fxTime:this.fxTime,fxNight:this.fxNight,fxPixel:this.fxPixel,fxViewport:this.viewport,fxGlyphs:{value:this.glyphs}},vertexShader:floor?runeVertex:vertex,fragmentShader:floor?runeFragment:fragment,transparent:true,depthWrite:false,blending:group===1?THREE.NormalBlending:THREE.AdditiveBlending,side:floor?THREE.DoubleSide:THREE.FrontSide});
   const mesh=floor?new THREE.Mesh(geometry,material):new THREE.Points(geometry,material);mesh.layers.set(1);mesh.frustumCulled=false;mesh.name=['landmark-pixel-motes','village-chimney-smoke','landmark-floor-runes'][group];this.root.add(mesh);this.groups.push({mesh,geometry,material});
  }
 }
 private rebuild(p:{x:number;z:number},state:MythicFxState){
  const counts=[0,0,0];let remaining=MYTHIC_FX_BUDGET;
  const add=(group:number,base:THREE.Vector3,seed:number[],style:number[],colour:THREE.Color)=>{
   if(remaining<=0)return;const i=counts[group]++,g=this.groups[group].geometry;
   (g.getAttribute(group===2?'fxCentre':'position') as THREE.BufferAttribute).setXYZ(i,base.x,base.y,base.z);
   (g.getAttribute('fxSeed') as THREE.BufferAttribute).setXYZW(i,seed[0],seed[1],seed[2],seed[3]??0);
   (g.getAttribute('fxStyle') as THREE.BufferAttribute).setXYZW(i,style[0],style[1],style[2],style[3]);
   (g.getAttribute('fxColour') as THREE.BufferAttribute).setXYZ(i,colour.r,colour.g,colour.b);remaining--;
  };
  for(const site of [...HANDCRAFTED_SITES].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))){
   const d=Math.hypot(site.x-p.x,site.z-p.z),lod=mythicFxLod(d),f=MYTHIC_FX[site.code];if(!f||!lod||site.code==='L09'&&!state.bridge)continue;
   const colour=new THREE.Color(site.code==='L13b'&&!state.purified?'#ab85d1':f.colour),base=new THREE.Vector3(site.x,Math.max(this.field.heightAt(site.x,site.z),this.field.waterLevelAt(site.x,site.z))+.2,site.z);if(site.code==='L19'&&!state.gardenAwake)colour.multiplyScalar(.4);
   const day=site.code==='L03'||site.code==='L14'?0:site.code==='L15'?(state.awake?.65:.2):site.code==='L19'?.4:.25;
   const dawn=(state.hour??12)>=5&&(state.hour??12)<6,kinds=[[0,site.code==='L04'&&!dawn?18:f.motes],[1,f.sparkles],[2,f.runes],[4,f.orbit??0]];
   for(const [kind,total]of kinds)for(let i=0;i<Math.round(total*lod)&&remaining>0;i++){
    const h=hash32(this.field.seed,site.mapIcon,i,kind+983)/4294967296,angle=i/Math.max(1,total),radius=kind===0?(f.moteRadius??f.radius):kind===1?(f.sparkleRadius??f.radius):f.radius;let r=kind===2?(f.runeRadius??Math.min(f.radius,10)):Math.sqrt(h)*radius;
    let centre=base;if(site.code==='L05'||kind===1){centre=base.clone();const x=base.x+Math.cos(h*6.283)*r,z=base.z+Math.sin(h*6.283)*r;centre.y=Math.max(this.field.heightAt(x,z),this.field.waterLevelAt(x,z))+.15;}
    let phase=kind===2?angle:h;if(kind===2){centre=base.clone();centre.y-=.29;}
    const star=kind===4&&site.code==='L07';if(star){centre=base.clone();centre.y=this.field.groundHeightAt(site.x,site.z)+ARMILLARY_CENTER_HEIGHT;r=ARMILLARY_RINGS[i%3].radius;phase=Math.floor(i/3)/12;}
    if(kind===2&&site.code==='L07'){r=5.5+(i%3)*1.8;phase=Math.floor(i/3)/4-(state.armillary[i%3]??0)/8;}
    if(kind===2&&site.code==='L19'){const tree=GARDEN_TREES[i%GARDEN_TREES.length];centre=new THREE.Vector3(tree.x,this.field.heightAt(tree.x,tree.z)-.09,tree.z);r=0;}
    const height=kind===0?(f.moteHeight??f.height):kind===1?(f.sparkleHeight??f.height):f.height;
    const mode=star?7:kind===0?(site.code.startsWith('L16')?6:site.code==='L12'?5:0):kind,period=kind===2?(site.code==='L07'?1e9:site.code==='L15'?200:site.code==='L06'?90:site.code==='L19'?3.5+(i%9)*.25:f.period):kind===1?(f.sparklePeriod??1/.8):Math.max(5,height*.45);
    const visibility=site.code==='L11'?-.25:site.code==='L05'&&kind===0?0:site.code==='L21'?.15:day;
    add(kind===2?2:0,centre,[r,star?ARMILLARY_RINGS[i%3].tilt:height,phase,kind===2?i%8:star?-(state.armillary[i%3]??0)*Math.PI/4:kind===0?(f.swirl??1.2):0],[mode,period,kind===2?.65:kind===1?(f.sparkleSize??.36):.42,visibility],colour);
   }
   if(f.runes)for(let ring=0;ring<2;ring++){const r=(f.runeRadius??Math.min(f.radius,10))*(ring?.85:1.1),centre=base.clone();centre.y-=.29;add(2,centre,[0,0,ring*.5,8],[2,f.period,r*2,day],colour);}
   if(f.smoke){const houses=originVillagePlan(this.field.seed^0x9173),legacy=generateTownLegacy(this.field.seed^0x9173).buildings,actual=new Map([...this.residences()].map(h=>[h.id,h]));for(const [index,h]of houses.entries()){if(!h.smoke)continue;const saved=actual.get('town:origin:'+(legacy[index]?.id??h.id)),x=saved?.x??site.x+h.x,z=saved?.z??site.z+h.z;for(let i=0;i<6&&remaining>0;i++){if(lod<1&&i%2)continue;add(1,new THREE.Vector3(x,(saved?.y??this.field.heightAt(x,z))+h.width*.6,z),[0,6,i/6,0],[3,8,.6,.3],new THREE.Color('#b8c3b6'));}}}
  }
  this.active=MYTHIC_FX_BUDGET-remaining;
  for(let k=0;k<3;k++){const g=this.groups[k].geometry;if(k===2)(g as THREE.InstancedBufferGeometry).instanceCount=counts[k];else g.setDrawRange(0,counts[k]);for(const a of Object.values(g.attributes))a.needsUpdate=true;this.groups[k].mesh.visible=counts[k]>0;}
  this.last={...p};
 }
 private updateChains(p:{x:number;z:number}){
  const site=HANDCRAFTED_SITES.find(s=>s.code==='L20')!;
  if(Math.hypot(p.x-site.x,p.z-site.z)>120){this.disposeChains();return;}
  if(this.chains)return;
  const anchors=this.floatingStones();if(anchors.length<2)return;
  const positions:number[]=[],phases:number[]=[],lengths:number[]=[];let length=0;
  for(let i=0;i<anchors.length;i++){
   const a=anchors[i],b=anchors[(i+1)%anchors.length],end=length+Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
   positions.push(a.x,a.y,a.z,b.x,b.y,b.z);phases.push(a.phase,b.phase);lengths.push(length,end);length=end;
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('chainPhase',new THREE.Float32BufferAttribute(phases,1));geometry.setAttribute('chainLength',new THREE.Float32BufferAttribute(lengths,1));
  const material=new THREE.ShaderMaterial({uniforms:{fxTime:this.fxTime},vertexShader:`attribute float chainPhase,chainLength;uniform float fxTime;varying float vLength;void main(){vec3 p=position;p.y+=sin(fxTime*.65+chainPhase)*.8;vLength=chainLength;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float fxTime;varying float vLength;void main(){float pulse=fract(vLength/18.-fxTime/4.);float light=floor((.3+.7*step(.75,pulse))*4.)/4.;gl_FragColor=vec4(vec3(.68,.9,1.)*1.55,light*.55);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  this.chains=new THREE.LineSegments(geometry,material);this.chains.name='floating-stone-light-chains';this.chains.layers.set(1);this.chains.frustumCulled=false;this.root.add(this.chains);
 }
 private disposeChains(){if(this.chains){this.chains.geometry.dispose();this.chains.material.dispose();this.chains.removeFromParent();this.chains=null;}}
 update(dt:number,p:{x:number;z:number},camera:THREE.Camera,state:MythicFxState){
  const pixels=logicalPixels(innerWidth,innerHeight);this.viewport.value.set(pixels.width,pixels.height);
  this.fxTime.value+=dt;this.fxNight.value=state.night;this.fxPixel.value=pixels.height*Math.abs(camera.projectionMatrix.elements[5])*.5;this.clock+=dt;
  const signature=[state.awake,state.purified,state.bridge,state.fullMoon,state.gardenAwake,(state.hour??12)>=5&&(state.hour??12)<6,...state.armillary].join(':');
  if(this.clock>=2||Math.hypot(p.x-this.last.x,p.z-this.last.z)>8||signature!==this.signature){this.rebuild(p,state);this.signature=signature;this.clock=0;}
  for(const site of HANDCRAFTED_SITES){const f=MYTHIC_FX[site.code];if(!f?.beam)continue;const near=Math.hypot(p.x-site.x,p.z-site.z)<120;let mesh=this.beams.get(site.code);
   if(!near){if(mesh){mesh.geometry.dispose();mesh.material.dispose();mesh.removeFromParent();this.beams.delete(site.code);}continue;}
   if(!mesh){const sweep=site.code==='L12b';const mat=new THREE.ShaderMaterial({uniforms:{fxTime:this.fxTime,fxNight:{value:0},sweep:{value:sweep?1:0},colour:{value:new THREE.Color(f.beamColour??f.colour)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float fxTime,fxNight,sweep;uniform vec3 colour;varying vec2 vUv;void main(){float edge=1.-abs(vUv.x*2.-1.);if(sweep>.5)edge=1.-min(1.,abs(vUv.x-(.15+.7*(.5-.5*cos(fxTime*.785398))))*7.);float alpha=floor(edge*4.)/4.*(1.-vUv.y)*.23*fxNight;float breath=floor((.75+.25*sin(fxTime*.157))*3.+.5)/3.;gl_FragColor=vec4(colour*2.1,alpha*breath);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});const geo=new THREE.PlaneGeometry(sweep?9:site.code==='L21'?3.2:2.1,f.beam);geo.translate(0,f.beam/2,0);mesh=new THREE.Mesh(geo,mat);mesh.layers.set(1);this.beams.set(site.code,mesh);this.root.add(mesh);}
   mesh.visible=state.night>.2&&(site.code!=='L08'||state.fullMoon);mesh.position.set(site.x,this.field.heightAt(site.x,site.z)+.3+(f.beamLift??0),site.z);mesh.rotation.y=Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]);mesh.material.uniforms.fxNight.value=state.night*(site.code==='L21'&&!state.fullMoon?.65:1);
  }
  this.updateChains(p);
 }
 get stats(){return {particles:this.active,budget:MYTHIC_FX_BUDGET,drawCalls:this.groups.filter(g=>g.mesh.visible).length+[...this.beams.values()].filter(m=>m.visible).length+(this.chains?1:0)};}
 dispose(){this.disposeChains();this.glyphs.dispose();for(const g of this.groups){g.geometry.dispose();g.material.dispose();}for(const b of this.beams.values()){b.geometry.dispose();b.material.dispose();}this.beams.clear();this.root.removeFromParent();}
}
