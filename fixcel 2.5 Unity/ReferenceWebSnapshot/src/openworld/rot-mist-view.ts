import * as THREE from 'three';
import {handcraftedSite} from './handcrafted-sites.ts';
import type {TerrainField} from './terrain.ts';

const swamp=handcraftedSite('L13');
/** All distances are in world units, including the light's six-unit opening. */
export class RotMistView {
 readonly root=new THREE.Group();
 private texture=new THREE.TextureLoader().load('/openworld-art/v39/fx_rot_fog.png');
 private figureMap=new THREE.TextureLoader().load('/openworld-art/v39/rot-mist-figure.png');
 private geometry:THREE.PlaneGeometry;
 private fog:THREE.ShaderMaterial;
 private figures:THREE.Sprite[]=[];
 constructor(field:TerrainField){
   const radius=swamp.areaRadius;
   this.texture.wrapS=this.texture.wrapT=THREE.RepeatWrapping;
   for(const map of [this.texture,this.figureMap]){
     map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.NearestFilter;
   }
   this.geometry=new THREE.PlaneGeometry(radius*2,radius*2,48,48);
   this.geometry.rotateX(-Math.PI/2);
   const pos=this.geometry.attributes.position;
   const floor=(x:number,z:number)=>Math.max(field.heightAt(x,z),field.waterLevelAt(x,z));
   for(let i=0;i<pos.count;i++)pos.setY(i,floor(swamp.x+pos.getX(i),swamp.z+pos.getZ(i))+.7);
   this.geometry.computeBoundingSphere();
   this.fog=new THREE.ShaderMaterial({
     transparent:true,depthWrite:false,side:THREE.DoubleSide,
     uniforms:{tile:{value:this.texture},time:{value:0},source:{value:new THREE.Vector2()},light:{value:0},radius:{value:radius}},
     vertexShader:`varying vec2 ground;void main(){
       ground=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`uniform sampler2D tile;uniform float time,light,radius;uniform vec2 source;varying vec2 ground;
     void main(){
       vec2 uv=ground/28.+vec2(.012,-.009)*time;
       vec4 mist=texture2D(tile,uv);
       float border=1.-smoothstep(radius-4.,radius,length(ground));
       float clearing=mix(1.,smoothstep(5.,6.,distance(ground,source)),light);
       float strand=smoothstep(.33,.44,mist.a);
       vec3 color=mix(mist.rgb,vec3(.23,.145,.29),strand*.72);
       gl_FragColor=vec4(color,(mist.a+.16*strand)*border*clearing);
       #include <colorspace_fragment>
     }`
   });
   this.root.position.set(swamp.x,0,swamp.z);
   this.root.add(new THREE.Mesh(this.geometry,this.fog));
   for(const [x,z] of [[-46,22],[25,-52],[47,28],[-18,-15],[7,49]]){
     const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:this.figureMap,transparent:true,depthWrite:false}));
     sprite.center.set(.5,.1);sprite.scale.set(3.4,4.5,1);
     sprite.position.set(x,floor(swamp.x+x,swamp.z+z),z);
     this.figures.push(sprite);this.root.add(sprite);
   }
 }
 update(x:number,z:number,dt:number,lit:boolean){
   const u=this.fog.uniforms;
   u.time.value+=dt;u.light.value=THREE.MathUtils.damp(u.light.value,lit?1:0,9,dt);
   u.source.value.set(x-swamp.x,z-swamp.z);
   for(const figure of this.figures){
     const d=Math.hypot(x-swamp.x-figure.position.x,z-swamp.z-figure.position.z);
     figure.material.opacity=.54*THREE.MathUtils.smoothstep(d,7,17)*(1-THREE.MathUtils.smoothstep(d,30,47));
     figure.visible=figure.material.opacity>.01;
   }
 }
 dispose(){
   this.root.removeFromParent();this.geometry.dispose();this.fog.dispose();
   for(const sprite of this.figures)sprite.material.dispose();
   this.texture.dispose();this.figureMap.dispose();
 }
}
