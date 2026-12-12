import * as THREE from 'three';
/** Keep painted walls/normals, recolour only warm pixels in the roof band. */
export function villageRoof(material:THREE.MeshStandardMaterial,colour:string){
 const base=material.onBeforeCompile.bind(material),tint=new THREE.Color(colour);
 material.onBeforeCompile=(shader,renderer)=>{base(shader,renderer);shader.uniforms.villageRoofTint={value:tint};shader.fragmentShader='uniform vec3 villageRoofTint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float roofBand=step(.46,vMapUv.y)*step(diffuseColor.b*1.18,diffuseColor.r);
   float roofLight=dot(diffuseColor.rgb,vec3(.3,.59,.11));
   diffuseColor.rgb=mix(diffuseColor.rgb,villageRoofTint*roofLight*1.65,roofBand*.83);`);
 };const key=material.customProgramCacheKey.bind(material);material.customProgramCacheKey=()=>key()+'-village-roof-v1';material.needsUpdate=true;
}
