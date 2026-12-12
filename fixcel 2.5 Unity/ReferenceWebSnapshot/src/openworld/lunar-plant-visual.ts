import * as THREE from 'three';
export type LunarPlantReady=(kind:string,x:number,z:number)=>boolean;
export const lunarPlantCanDeplete=(kind:string)=>['moonflower','moon-grass','moon-stone'].includes(kind);
export function lunarHarvestGeometry(geometry:THREE.BufferGeometry,count:number){geometry.setAttribute('lunarDepleted',new THREE.InstancedBufferAttribute(new Float32Array(count),1));return geometry;}
export function lunarHarvestShader(shader:Parameters<THREE.Material['onBeforeCompile']>[0]){
 shader.vertexShader='attribute float lunarDepleted;varying float vLunarDepleted;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLunarDepleted=lunarDepleted;');
 shader.fragmentShader='varying float vLunarDepleted;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n if(vLunarDepleted>.5&&vMapUv.y>.28)discard;\n diffuseColor.rgb*=mix(1.,.55,vLunarDepleted);');
}
