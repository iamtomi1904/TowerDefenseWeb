import * as THREE from 'three';
import type {TerrainField} from './terrain.ts';

const riverTime={value:0};const diversion={value:new THREE.Vector4(0,0,0,0)};
export function setRiverDiversion(zone:{x:number;z:number;halfX:number;halfZ:number}|null){diversion.value.set(zone?.x??0,zone?.z??0,zone?.halfX??0,zone?.halfZ??0);}
export function updateRiverSurface(time:number):void {if(Number.isFinite(time))riverTime.value=time;}

/** World coordinates keep the pattern fixed when the player-following water plane moves. */
export function animateRiverMaterial(material:THREE.MeshStandardMaterial,local=false):void{
  material.onBeforeCompile=shader=>{
    shader.uniforms.riverTime=riverTime;shader.uniforms.riverDiversion=diversion;
    shader.vertexShader='varying vec2 vRiverXZ;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vRiverXZ=(modelMatrix*vec4(position,1.0)).xz;');
    shader.fragmentShader='uniform vec4 riverDiversion;\nuniform float riverTime;\nvarying vec2 vRiverXZ;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 waterPixels=floor(vRiverXZ*12.0)/12.0;
        vec2 uv=waterPixels/7.0-vec2(0.012,0.025)*riverTime;
        vec4 sampledDiffuseColor=texture2D(map,uv);
        diffuseColor*=sampledDiffuseColor;
      #endif
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 pixel=floor(vRiverXZ*10.0)/10.0;
      ${local?'':'if(riverDiversion.z>0.0&&abs(vRiverXZ.x-riverDiversion.x)<riverDiversion.z&&abs(vRiverXZ.y-riverDiversion.y)<riverDiversion.w)discard;'}
      float wave=sin(pixel.x*2.0+pixel.y*0.8-riverTime*1.3);
      float crossWave=sin(pixel.y*1.8-pixel.x*0.4-riverTime*0.7);
      float glint=smoothstep(0.91,0.995,wave)*smoothstep(0.55,0.95,crossWave);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.62,0.84,0.78),glint*0.16);
      vec2 rippleCell=floor(pixel/9.0);
      float rippleSeed=fract(sin(dot(rippleCell,vec2(12.9898,78.233)))*43758.5453);
      vec2 rippleCentre=(rippleCell+0.5+vec2(rippleSeed-.5,fract(rippleSeed*7.0)-.5)*.45)*9.0;
      float ripplePhase=fract(riverTime*.22+rippleSeed);
      float rippleRing=(1.0-smoothstep(.035,.13,abs(length(pixel-rippleCentre)-ripplePhase*2.6)))*(1.0-ripplePhase)*step(.73,rippleSeed);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.88,.94),rippleRing*.28);
    `);
  };
  material.customProgramCacheKey=()=> 'world-river-ripples-v3:'+local;
}

export interface ShoreSegment {x0:number;z0:number;x1:number;z1:number;inX:number;inZ:number}
/** Each wet tile owns its dry-facing edges, including edges crossing chunk boundaries. */
export function shoreSegments(field:TerrainField,cx:number,cz:number,cols:number):ShoreSegment[]{
  if(!field.preset.forestLandscape)return [];
  const out:ShoreSegment[]=[],ts=field.preset.tileSize,water=field.preset.waterLevel,sh=field.preset.stepHeight;
  for(let z=cz*cols;z<(cz+1)*cols;z++)for(let x=cx*cols;x<(cx+1)*cols;x++){
    const h=field.levelAtGrid(x,z)*sh;
    if(h>=water||water-h>1.1)continue;
    const x0=x*ts,z0=z*ts,x1=x0+ts,z1=z0+ts;
    const edges=[
      {dx:1,dz:0,x0:x1,z0,x1,z1,inX:-1,inZ:0},
      {dx:-1,dz:0,x0,z0,x1:x0,z1,inX:1,inZ:0},
      {dx:0,dz:1,x0,z0:z1,x1,z1,inX:0,inZ:-1},
      {dx:0,dz:-1,x0,z0,x1,z1:z0,inX:0,inZ:1}
    ];
    for(const edge of edges){
      const dry=field.levelAtGrid(x+edge.dx,z+edge.dz)*sh;
      if(dry>=water&&dry-water<.7)out.push({x0:edge.x0,z0:edge.z0,x1:edge.x1,z1:edge.z1,inX:edge.inX,inZ:edge.inZ});
    }
  }
  return out;
}

export function createShoreMaterial():THREE.MeshBasicMaterial{
  const material=new THREE.MeshBasicMaterial({color:'#b9e1cc',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.riverTime=riverTime;
    shader.vertexShader='varying vec2 vShoreXZ;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vShoreXZ=position.xz;');
    shader.fragmentShader='uniform float riverTime;\nvarying vec2 vShoreXZ;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float broken=0.5+0.5*sin(vShoreXZ.x*3.4+vShoreXZ.y*2.6-riverTime*1.1);
      diffuseColor.a*=smoothstep(0.28,0.62,broken)*(0.55+0.45*sin(riverTime*1.5+vShoreXZ.x*0.3));
    `);
  };
  material.customProgramCacheKey=()=> 'shore-ripples-v1';return material;
}

export function buildShoreRipples(segments:readonly ShoreSegment[],level:number,material:THREE.Material):THREE.Mesh{
  const positions:number[]=[];
  for(const s of segments){
    const p=(x:number,z:number,offset:number)=>[x+s.inX*offset,level+.045,z+s.inZ*offset];
    const a=p(s.x0,s.z0,.06),b=p(s.x1,s.z1,.06),c=p(s.x1,s.z1,.18),d=p(s.x0,s.z0,.18);
    positions.push(...a,...b,...c,...a,...c,...d);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  const mesh=new THREE.Mesh(geometry,material);mesh.name='shore-ripples';mesh.renderOrder=2;return mesh;
}
