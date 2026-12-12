import * as THREE from 'three';

export const billboardBasis={value:new THREE.Matrix4()};
export function setBillboardBasis(rotation:THREE.Quaternion){
  billboardBasis.value.makeRotationFromQuaternion(rotation);
}

// A zero scale still collapses harvested instances to a degenerate surface.
export const billboardInstanceSource=`
  mat4 orientedBillboard(mat4 placement) {
    vec3 scale = vec3(length(placement[0].xyz), length(placement[1].xyz), length(placement[2].xyz));
    return mat4(vec4(billboardBasis[0].xyz*scale.x,0.0),
      vec4(billboardBasis[1].xyz*scale.y,0.0),vec4(billboardBasis[2].xyz*scale.z,0.0),placement[3]);
  }
`;

/** Chunk roots share a world-aligned basis; only a camera uniform changes on turns. */
export function enableGpuBillboard(material:THREE.Material){
  if(material.userData.gpuBillboard)return;
  material.userData.gpuBillboard=true;
  const previous=material.onBeforeCompile;
  const cacheKey=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    previous.call(material,shader,renderer);
    shader.uniforms.billboardBasis=billboardBasis;
    shader.vertexShader='uniform mat4 billboardBasis;\n'+billboardInstanceSource+shader.vertexShader;
    for(const name of ['defaultnormal_vertex','project_vertex','worldpos_vertex'] as const){
      const oriented=THREE.ShaderChunk[name].replaceAll('instanceMatrix','orientedBillboard(instanceMatrix)');
      shader.vertexShader=shader.vertexShader.replace('#include <'+name+'>',oriented);
    }
    shader.vertexShader=shader.vertexShader.replace('spriteWorld=instanceMatrix*spriteWorld','spriteWorld=orientedBillboard(instanceMatrix)*spriteWorld');
  };
  material.customProgramCacheKey=()=>cacheKey+':gpu-tree-card-v1';
  material.needsUpdate=true;
}
