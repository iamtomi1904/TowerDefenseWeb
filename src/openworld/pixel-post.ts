import * as THREE from 'three';
/** Bloom is sampled around bright pixels; the original nearest-filtered image stays sharp. */
export class PixelPost {
 readonly target=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:THREE.HalfFloatType,depthBuffer:true});enabled=true;
 private scene=new THREE.Scene();private camera=new THREE.Camera();private material=new THREE.ShaderMaterial({uniforms:{source:{value:this.target.texture},pixel:{value:new THREE.Vector2(1,1)},strength:{value:.16}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D source;uniform vec2 pixel;uniform float strength;varying vec2 vUv;
 vec3 bright(vec2 offset){vec3 p=texture2D(source,vUv+offset*pixel).rgb;return p*max(0.,max(p.r,max(p.g,p.b))-1.1)/max(1.,max(p.r,max(p.g,p.b)));}
 void main(){vec3 base=texture2D(source,vUv).rgb;vec3 glow=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)glow+=bright(vec2(float(x),float(y))*2.5)/9.;gl_FragColor=vec4(base+glow*strength,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,depthTest:false,depthWrite:false});
 constructor(){this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.material));}
 begin(renderer:THREE.WebGLRenderer){if(!this.enabled)return;const size=renderer.getDrawingBufferSize(new THREE.Vector2());if(this.target.width!==size.x||this.target.height!==size.y){this.target.setSize(size.x,size.y);this.material.uniforms.pixel.value.set(1/size.x,1/size.y);}renderer.setRenderTarget(this.target);}
 present(renderer:THREE.WebGLRenderer){if(!this.enabled)return;renderer.setRenderTarget(null);renderer.autoClear=true;renderer.render(this.scene,this.camera);}
 dispose(){this.target.dispose();this.material.dispose();(this.scene.children[0] as THREE.Mesh).geometry.dispose();}
}
