import * as THREE from 'three';
const direction={value:new THREE.Vector2()},focus={value:new THREE.Vector2()};
export function updateInstancedShadowLight(toLight:THREE.Vector3,x:number,z:number){
 const ly=Math.max(.25,Math.round(toLight.y*128)/128);
 direction.value.set(THREE.MathUtils.clamp(Math.round(toLight.x*128)/128/ly,-3,3),THREE.MathUtils.clamp(Math.round(toLight.z*128)/128/ly,-3,3));focus.value.set(x,z);
}
/** Cards and shadows share one GPU transform buffer. Only shadows project the card onto its anchor's floor. */
export function linkInstancedShadow(mesh:THREE.InstancedMesh,source:THREE.InstancedMesh){
 mesh.instanceMatrix=source.instanceMatrix;mesh.count=source.count;
 const material=mesh.material as THREE.MeshBasicMaterial;if(material.userData.instancedProjection)return;
 material.userData.instancedProjection=true;const previous=material.onBeforeCompile,cache=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=(shader,renderer)=>{previous.call(material,shader,renderer);shader.uniforms.shadowSlope=direction;shader.uniforms.shadowFocus=focus;
  shader.vertexShader='uniform vec2 shadowSlope;\nuniform vec2 shadowFocus;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
   vec4 cardPosition=modelMatrix*instanceMatrix*vec4(transformed,1.0);
   vec4 groundAnchor=modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);
   float cardHeight=cardPosition.y-groundAnchor.y;
   vec3 groundPosition=vec3(cardPosition.x-shadowSlope.x*cardHeight,groundAnchor.y+0.045,cardPosition.z-shadowSlope.y*cardHeight);
   vec4 mvPosition=viewMatrix*vec4(groundPosition,1.0);
   gl_Position=projectionMatrix*mvPosition;
   vec2 shadowDelta=groundAnchor.xz-shadowFocus;
   if(dot(shadowDelta,shadowDelta)>2304.0)gl_Position=vec4(2.0,2.0,2.0,1.0);
  `);
 };material.customProgramCacheKey=()=>cache()+'-instanced-ground-projection-v1';material.needsUpdate=true;
}
export function syncInstancedShadowBounds(mesh:THREE.InstancedMesh,source:THREE.InstancedMesh){
 if(!source.boundingSphere)source.computeBoundingSphere();mesh.boundingSphere??=new THREE.Sphere();mesh.boundingSphere.copy(source.boundingSphere!);
 // At most 3 units of horizontal projection per unit of height, in both axes.
 // Both the card and its bottom anchor lie inside the source sphere. With slopes clamped to 3,
 // the projected card lies within (1 + 2*sqrt(19)) radii; round up to 12 for conservative culling.
 // Avoid a second scan over instance matrices when bounds are refreshed.
 mesh.boundingSphere.radius*=12;mesh.boundingSphere.radius+=.05;
}
