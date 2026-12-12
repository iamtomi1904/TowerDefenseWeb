import * as THREE from 'three';
/** Tiny silver crosses, batched and depth-tested; no large opaque glow sprites. */
export class SilverSparkles extends THREE.Points<THREE.BufferGeometry,THREE.ShaderMaterial>{
 private clock={value:0};
 constructor(points:{x:number;y:number;z:number}[],size=4){
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>[p.x,p.y,p.z]),3));geometry.setAttribute('seed',new THREE.Float32BufferAttribute(points.map((_,i)=>i*2.399963),1));
  const clock={value:0};const material=new THREE.ShaderMaterial({uniforms:{silverTime:clock,pixelSize:{value:size}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:`attribute float seed;uniform float silverTime,pixelSize;varying float shine;void main(){shine=pow(max(0.,sin(silverTime*1.15+seed)),14.);vec3 p=position;p.y+=sin(silverTime*.35+seed)*.08;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=pixelSize;}`,
   fragmentShader:`varying float shine;void main(){vec2 q=abs(gl_PointCoord-.5);float cross=1.-step(.12,min(q.x,q.y));float core=1.-step(.27,max(q.x,q.y));float a=max(cross*.65,core)*shine;if(a<.04)discard;gl_FragColor=vec4(.75,.88,1.,a);}`});
  super(geometry,material);this.clock=clock;this.layers.set(1);this.frustumCulled=false;this.name='silver-moon-sparkles';
 }
 update(time:number){this.clock.value=time;}
 dispose(){this.geometry.dispose();this.material.dispose();this.removeFromParent();}
}
