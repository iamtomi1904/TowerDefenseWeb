import * as THREE from 'three';
/** Fixed world texel density keeps masonry on a six-unit tower as fine as a two-unit panel. */
export function villagePixelMaterial(kind:'stone'|'roof'|'marble'){
 const size=32,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const hash=(Math.imul(x+31,73856093)^Math.imul(y+17,19349663))>>>0;
  const joint=kind==='marble'?false:y%8===0||(x+(Math.floor(y/8)%2)*8)%16===0;
  const value=joint?(kind==='roof'?177:194):[236,246,255][hash%3];data.set([value,value,value,255],(y*size+x)*4);
 }
 const map=new THREE.DataTexture(data,size,size);map.magFilter=map.minFilter=THREE.NearestFilter;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=false;map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
 const material=new THREE.MeshStandardMaterial({map,roughness:kind==='marble'?.78:1});material.userData.ownedFenceTextures=[map];
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 villageSurface;varying vec3 villageSurfaceNormal;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 villageP=vec4(transformed,1.0);vec3 villageN=normal;
   #ifdef USE_INSTANCING
    villageP=instanceMatrix*villageP;villageN=mat3(instanceMatrix)*villageN;
   #endif
   villageSurface=(modelMatrix*villageP).xyz;villageSurfaceNormal=normalize(mat3(modelMatrix)*villageN);
  `);
  shader.fragmentShader='varying vec3 villageSurface;varying vec3 villageSurfaceNormal;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
   vec3 vn=abs(villageSurfaceNormal);vec2 villageUV=vn.y>vn.x&&vn.y>vn.z?villageSurface.xz:vn.x>vn.z?villageSurface.zy:villageSurface.xy;
   diffuseColor*=texture2D(map,villageUV*.5);
  #endif`);
 };material.customProgramCacheKey=()=> 'ben-lau-world-pixel-'+kind;return material;
}
