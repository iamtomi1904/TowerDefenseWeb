import * as THREE from 'three';
import {SILVER_FALLS,SILVER_LAKE,fallsChannel} from './chapter-waterworks.ts';
import type {TerrainField} from './terrain.ts';

/** Mesh the channel surface and cliff face along the same tile edges used by terrain. */
export function silverFallsWater(field:TerrainField) {
  const {x,z,lipX,headX,halfWidth}=SILVER_FALLS;
  const lip=lipX-x,head=headX-x;
  const surface=field.waterLevelAt(lipX-.05,z);
  const outlet=field.waterLevelAt(lipX+.05,z);
  const outside=halfWidth-.04;
  const positions=[
    lip-2,surface,-outside, lip-2,surface,outside,
    lip+.025,surface,-outside, lip+.025,surface,outside,
    lip+.06,outlet+.015,-outside, lip+.06,outlet+.015,outside,
  ];
  const uvs=[0,.97,1,.97,0,1,1,1,0,2,1,2],indices=[0,1,2,2,1,3,2,3,4,4,3,5];
  const tile=field.preset.tileSize;
  for(let wx=headX;wx<lipX-2;wx+=tile)for(let wz=z-34;wz<z+34;wz+=tile){
    const cx=wx+tile/2,cz=wz+tile/2,localSurface=field.waterLevelAt(cx,cz);
    if(localSurface<surface-.05||field.groundHeightAt(cx,cz)>=localSurface)continue;
    const start=positions.length/3,across=(cz-z+34)/68,t=(wx-headX)/(lipX-headX);
    positions.push(wx-x,localSurface,wz-z,wx-x,localSurface,wz+tile-z,wx+tile-x,localSurface,wz-z,wx+tile-x,localSurface,wz+tile-z);
    uvs.push(across,t,across+tile/68,t,across,t+tile/(lipX-headX),across+tile/68,t+tile/(lipX-headX));indices.push(start,start+1,start+2,start+2,start+1,start+3);
    const nextSurface=field.waterLevelAt(cx+tile,cz);
    if(nextSurface>outlet+1&&nextSurface<localSurface-.01&&field.groundHeightAt(cx+tile,cz)<nextSurface){
      const i=positions.length/3;
      positions.push(wx+tile-x,localSurface,wz-z,wx+tile-x,localSurface,wz+tile-z,wx+tile-x,nextSurface,wz-z,wx+tile-x,nextSurface,wz+tile-z);
      uvs.push(across,1,across+tile/68,1,across,2,across+tile/68,2);indices.push(i,i+1,i+2,i+2,i+1,i+3);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const phase={value:0},fading={value:0},night={value:0};
  const material=new THREE.MeshBasicMaterial({color:'#6cbce0',side:THREE.DoubleSide,transparent:true,depthWrite:false});
  const detailGrid={value:new THREE.Vector2(Math.ceil(outside*16),Math.max(19,Math.ceil((surface-outlet)*4)))};
  material.customProgramCacheKey=()=> 'silver-falls-moon-lake-v8-night';
  material.onBeforeCompile=shader=>{
    shader.uniforms.fallsNight=night;shader.uniforms.fallsPhase=phase;shader.uniforms.fallsFade=fading;shader.uniforms.fallsGrid=detailGrid;
    shader.vertexShader='varying vec2 fallsUv;\n varying vec2 fallsWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfallsUv=uv;fallsWorld=(modelMatrix*vec4(position,1.0)).xz;');
    shader.uniforms.silverLakeBounds={value:new THREE.Vector4(SILVER_LAKE.x,SILVER_LAKE.z,SILVER_LAKE.radiusX,SILVER_LAKE.radiusZ)};
    shader.fragmentShader='varying vec2 fallsUv;\n varying vec2 fallsWorld;\n uniform vec4 silverLakeBounds;\nuniform float fallsPhase, fallsFade,fallsNight;\nuniform vec2 fallsGrid;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      float lane=floor(fallsUv.x*fallsGrid.x);
      float cell=floor((fallsUv.y*fallsGrid.y-fallsPhase)+mod(lane*5.,17.));
      float fleck=step(.82,fract(sin(lane*28.31+cell*11.7)*43758.54));
      float ribbon=step(.56,fract(lane*.613))*step(1.,fallsUv.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.93,.96),min(.8,ribbon*.28+fleck*.44));
      float glint=step(.972,fract(sin(lane*61.17+cell*83.13)*18273.19));
      float twinkle=step(.7,sin(fallsPhase*2.2+lane*1.73+cell));
      diffuseColor.rgb += vec3(.65,.74,.85)*glint*twinkle;
      float lakeRadius=length((fallsWorld-silverLakeBounds.xy)/silverLakeBounds.zw);
      float calmLake=1.0-step(1.0,lakeRadius);
      // Static pixel tones describe depth without introducing flowing lake patterns.
      vec2 lakeCell=floor(fallsWorld*4.0);
      float lakeGrain=fract(sin(dot(lakeCell,vec2(127.1,311.7)))*43758.5453);
      float lakeShelf=step(.64,lakeRadius)*.22+step(.88,lakeRadius)*.35;
      vec3 stillWater=mix(vec3(.08,.30,.38),vec3(.22,.48,.51),lakeShelf);
      stillWater+=(step(.84,lakeGrain)-step(lakeGrain,.16))*.008;
      // Quiet depth bands and broken silver shoreline reflections, no fast lake current.
      float shore= smoothstep(.79,.99,lakeRadius);
      float shoreLine=step(.92,lakeRadius)*step(lakeRadius,.98)*step(.44,lakeGrain);
      float reflection=step(.965,sin(fallsWorld.y*2.7+sin(fallsWorld.x*.35)))*step(.90,lakeGrain);
      stillWater+=vec3(.14,.18,.18)*shore+vec3(.20,.23,.22)*shoreLine;
      stillWater+=vec3(.17,.20,.21)*reflection;
      vec2 currentCell=floor(fallsWorld*8.)/8.;
      float currentLine=step(.94,sin(currentCell.y*4.+sin(currentCell.x*.31)))*step(.62,sin(currentCell.x*.9-fallsPhase*.16));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.90,.92),currentLine*.3*(1.-calmLake));
      diffuseColor.rgb=mix(diffuseColor.rgb,stillWater,calmLake);
      diffuseColor.rgb+=vec3(.10,.15,.22)*calmLake*fallsNight;
      diffuseColor.a *= mix(mix(.91,.29,fallsFade),.98,calmLake);
      `);
  };
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Silver Falls terrain water';mesh.renderOrder=2;
  mesh.userData={card:true,ownedMaterial:true,fallsWater:{phase,fading,night}};
  return mesh;
}

/** One tile-clipped animated surface: impact foam, expanding waves and outlet streaks. */
export function silverFallsPool(field:TerrainField){
 const f=SILVER_FALLS,tile=field.preset.tileSize,positions:number[]=[],uvs:number[]=[],indices:number[]=[];
 for(let x=f.lipX;x<f.outletX;x+=tile)for(let z=f.z-30;z<f.z+30;z+=tile){
  const cx=x+tile/2,cz=z+tile/2,channel=fallsChannel(cx),surface=field.waterLevelAt(cx,cz);
  if(!channel||channel.high||Math.abs(cz-channel.z)>=channel.halfWidth||field.groundHeightAt(cx,cz)>=surface)continue;
  const i=positions.length/3,y=surface+.045;
  for(const [dx,dz]of [[0,0],[0,tile],[tile,0],[tile,tile]]){positions.push(x+dx-f.x,y,z+dz-f.z);uvs.push(x+dx-f.lipX,z+dz-f.z);}
  indices.push(i,i+1,i+2,i+2,i+1,i+3);
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const phase={value:0},fading={value:0};
 const material=new THREE.MeshBasicMaterial({color:'#4eacbf',transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false});
 material.customProgramCacheKey=()=> 'silver-falls-moving-pool-v1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.poolPhase=phase;shader.uniforms.poolFade=fading;
  shader.vertexShader='varying vec2 poolPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n poolPoint=uv;');
  shader.fragmentShader='varying vec2 poolPoint;\n uniform float poolPhase,poolFade;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=floor(poolPoint*8.0)/8.0;float t=poolPhase*.05;
   float radius=length(vec2((p.x-2.0)*.78,p.y));
   float crest=1.0-smoothstep(.04,.16,abs(fract(radius*.31-t*.66)-.5));
   float spread=1.0-smoothstep(5.0,30.0,radius);
   float impact=(1.0-smoothstep(2.5,8.5,radius));
   float cells=fract(sin(dot(floor(p*3.0)+floor(t*7.0),vec2(12.9898,78.233)))*43758.5453);
   float bubbles=step(.73,cells)*impact;
   float current=step(.90,sin(p.y*3.1+sin(p.x*.28-t*.7)))*(.5+.5*sin(p.x*1.7-t*3.0));
   float foam=clamp(crest*spread*.58+bubbles*.78+current*.18,0.0,1.0);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.97,1.0),foam);
   diffuseColor.a*=clamp(.16+foam*.74,0.0,.88)*(1.0-poolFade*.3);
  `);
 };
 const mesh=new THREE.Mesh(geometry,material);mesh.name='Silver Falls living plunge pool';mesh.renderOrder=3;mesh.userData={card:true,ownedMaterial:true,fallsWater:{phase,fading},fallsPool:true};return mesh;
}
