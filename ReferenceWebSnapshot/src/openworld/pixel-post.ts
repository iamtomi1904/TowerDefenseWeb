import * as THREE from 'three';

const fullscreenVertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

/** Render only the glow at half resolution. The base and dream pixel effect stay native. */
export class PixelPost {
 readonly target=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:THREE.HalfFloatType,depthBuffer:true});enabled=true;
 private glowTarget=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType,depthBuffer:false});
 private size=new THREE.Vector2();
 private bloom=true;
 private scene=new THREE.Scene();
 private glowScene=new THREE.Scene();
 private camera=new THREE.Camera();
 private quad=new THREE.PlaneGeometry(2,2);
 private glowMaterial=new THREE.ShaderMaterial({
   uniforms:{source:{value:this.target.texture},pixel:{value:new THREE.Vector2(1,1)}},
   vertexShader:fullscreenVertex,fragmentShader:`
   uniform sampler2D source;
   uniform vec2 pixel;
   varying vec2 vUv;
   void main(){
     vec3 glow=vec3(0.);
     for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
       vec3 p=texture2D(source,vUv+vec2(float(x),float(y))*2.5*pixel).rgb;
       float peak=max(p.r,max(p.g,p.b));
       glow+=p*max(0.,peak-1.1)/max(1.,peak);
     }
     gl_FragColor=vec4(glow/9.,1.);
   }`,depthTest:false,depthWrite:false,toneMapped:false
 });
 private material=new THREE.ShaderMaterial({uniforms:{source:{value:this.target.texture},glowMap:{value:this.glowTarget.texture},strength:{value:.24},memory:{value:0},memoryTint:{value:new THREE.Color('#f2e0b8')},grainFrame:{value:0}},vertexShader:fullscreenVertex,fragmentShader:`uniform sampler2D source,glowMap;uniform float strength,memory,grainFrame;uniform vec3 memoryTint;varying vec2 vUv;
 void main(){
 vec3 color=texture2D(source,vUv).rgb;
 if(strength>0.) color+=texture2D(glowMap,vUv).rgb*strength;
 if(memory>0.){
   float gray=dot(color,vec3(.2126,.7152,.0722));
   float edge=smoothstep(.31,.69,length(vUv-.5));
   vec2 grainPixel=floor(gl_FragCoord.xy);
   float grain=fract(sin(dot(grainPixel,vec2(12.9898,78.233))+grainFrame*2.37)*43758.5453)-.5;
   color=mix(color,gray*memoryTint,.6)*(1.-.3*edge)+grain*.028;
 }
 gl_FragColor=vec4(max(vec3(0.),color),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,depthTest:false,depthWrite:false});
 constructor(){
   this.scene.add(new THREE.Mesh(this.quad,this.material));
   this.glowScene.add(new THREE.Mesh(this.quad,this.glowMaterial));
 }
 setEffects(bloom:boolean,memory:boolean,timeMs:number){
   this.enabled=bloom||memory;
   this.bloom=bloom;
   this.material.uniforms.strength.value=bloom?.24:0;
   this.material.uniforms.memory.value=memory?1:0;
   this.material.uniforms.grainFrame.value=memory?Math.floor(timeMs/100)%1024:0;
 }
 begin(renderer:THREE.WebGLRenderer){
   if(!this.enabled)return;
   const {x,y}=renderer.getDrawingBufferSize(this.size);
   if(this.target.width!==x||this.target.height!==y){
     this.target.setSize(x,y);
     this.glowMaterial.uniforms.pixel.value.set(1/x,1/y);
   }
   if(this.bloom)this.glowTarget.setSize(Math.ceil(x/2),Math.ceil(y/2));
   renderer.setRenderTarget(this.target);
 }
 present(renderer:THREE.WebGLRenderer){
   if(!this.enabled)return;
   renderer.autoClear=true;
   if(this.bloom){
     renderer.setRenderTarget(this.glowTarget);
     renderer.render(this.glowScene,this.camera);
   }
   renderer.setRenderTarget(null);
   renderer.render(this.scene,this.camera);
 }
 dispose(){this.target.dispose();this.glowTarget.dispose();this.material.dispose();this.glowMaterial.dispose();this.quad.dispose();}
}
