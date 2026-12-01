import * as THREE from 'three';

/** Shared display time for tree and understory motion; never changes simulation state. */
export const forestWind={value:1};
export const forestTime={value:0};
export const coverFocus={value:new THREE.Vector2(-100000,-100000)};
export function updateCoverFocus(x:number,z:number):void{
  if(Number.isFinite(x)&&Number.isFinite(z))coverFocus.value.set(x,z);
}

/** Store a bounded bend weight in the geometry so roots remain fixed. */
export function coverBendWeight(height:number):number {
  return Number.isFinite(height)?Math.min(1,Math.max(0,height/.3))**2:0;
}

export function createGroundCoverMaterial():THREE.MeshStandardMaterial{
  const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1,
    emissive:'#34451a',emissiveIntensity:.14});
  material.onBeforeCompile=shader=>{
    shader.uniforms.forestTime=forestTime;shader.uniforms.forestWind=forestWind;shader.uniforms.coverFocus=coverFocus;
    shader.vertexShader='attribute float coverBend;\nattribute float coverHeight;\nuniform float forestTime;\nuniform float forestWind;\nuniform vec2 coverFocus;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 anchor=(modelMatrix*vec4(position,1.0)).xz;
      float bendWeight=coverBend;
      float phase=anchor.x*0.045+anchor.y*0.035;
      float gust=0.65+0.35*sin(forestTime*0.8-phase);
      float sway=(sin(forestTime*1.5-phase)*0.8*gust
        +sin(forestTime*3.1+anchor.x*0.73+anchor.y*0.37)*0.2)*0.06*bendWeight*forestWind;
      vec2 away=anchor-coverFocus;float distanceToPlayer=length(away);
      float proximity=1.0-smoothstep(0.15,0.85,distanceToPlayer);
      float pressure=proximity*0.08*bendWeight;
      transformed.y-=coverHeight*proximity*0.28;
      transformed.x+=sway;
      transformed.xz+=away/max(distanceToPlayer,0.01)*pressure;
    `);
  };
  material.customProgramCacheKey=()=> 'forest-ground-motion-v1';return material;
}
