import * as THREE from 'three';
import {villagePerformance} from './village-life.ts';
/** Crisp pixel glyphs, not text fonts: ♪, beamed notes and four-point gold glints. */
function noteTexture(){
 const width=48,height=16,data=new Uint8Array(width*height*4);
 for(let tile=0;tile<3;tile++)for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const head=(cx:number,cy:number)=>(x-cx)**2/10+(y-cy)**2/4<=1;
  const visible=tile===0?head(5,12)||x>=7&&x<=8&&y>=2&&y<=12||x>=8&&x<=12&&y>=2&&y<=4:tile===1?head(3,12)||head(11,11)||x>=5&&x<=6&&y>=3&&y<=12||x>=13&&x<=14&&y>=2&&y<=11||x>=5&&x<=14&&y>=2&&y<=4:Math.abs(x-8)*Math.abs(y-8)<=2&&Math.abs(x-8)+Math.abs(y-8)<7;
  if(visible)data.set([255,y%3===0?245:210,y%3===0?190:93,255],(y*width+tile*16+x)*4);
 }
 const map=new THREE.DataTexture(data,width,height);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;map.flipY=true;map.needsUpdate=true;return map;
}
export function villageMusicParticle(show:'bard'|'dance',time:number,index:number){
 const performance=villagePerformance(show,time),t=(time*.6+index*.137)%1,angle=time*.7+index*2.4;
 return {x:show==='bard'?-8.7+t*1.3:9+Math.cos(angle)*(.75+t*.5),z:show==='bard'?5+Math.sin(angle)*.2:5+Math.sin(angle)*(.75+t*.5),height:show==='bard'?1.6+t*1.4:1+t*1.8,size:performance.performing?Math.sin(t*Math.PI)*(.7+.3*Math.sin(time*9+index))*.34:0,glyph:index%3};
}
export class VillageMusicEffects{
 readonly mesh:THREE.InstancedMesh;private cells:THREE.InstancedBufferAttribute;private map=noteTexture();
 constructor(){
  const geometry=new THREE.PlaneGeometry(1,1);this.cells=new THREE.InstancedBufferAttribute(new Float32Array(24*2),2);geometry.setAttribute('noteCell',this.cells);
  const material=new THREE.MeshBasicMaterial({map:this.map,transparent:true,alphaTest:.3,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,blending:THREE.AdditiveBlending});material.color.setRGB(1.35,1.2,1);
  material.onBeforeCompile=s=>{s.vertexShader='attribute vec2 noteCell;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=(uv+noteCell)/vec2(3.0,1.0);\n#endif');};material.customProgramCacheKey=()=> 'village-gold-music-notes-v1';
  this.mesh=new THREE.InstancedMesh(geometry,material,24);this.mesh.frustumCulled=false;this.mesh.layers.set(1);this.mesh.name='golden-music-notes';
 }
 update(time:number,camera:THREE.Camera,ground:(x:number,z:number)=>number){const matrix=new THREE.Matrix4(),rotation=camera.getWorldQuaternion(new THREE.Quaternion()),position=new THREE.Vector3(),scale=new THREE.Vector3();for(let i=0;i<24;i++){const p=villageMusicParticle(i<12?'bard':'dance',time,i%12);matrix.compose(position.set(p.x,ground(p.x,p.z)+p.height,p.z),rotation,scale.setScalar(p.size));this.mesh.setMatrixAt(i,matrix);this.cells.setXY(i,p.glyph,0);}this.mesh.instanceMatrix.needsUpdate=true;this.cells.needsUpdate=true;}
 dispose(){this.map.dispose();}
}
