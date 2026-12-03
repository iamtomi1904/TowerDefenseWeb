import * as THREE from 'three';
import {focusUniform,focusDepthUniform} from './sprite-lighting.ts';

/** Only a small foreground window is cut; the rest of the cliff retains depth/shadows. */
export function terrainFocus(material:THREE.Material):void{
 const before=material.onBeforeCompile,cache=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);shader.uniforms.terrainFocus=focusUniform;shader.uniforms.terrainFocusDepth=focusDepthUniform;
  shader.fragmentShader='uniform vec4 terrainFocus;\nuniform float terrainFocusDepth;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`vec2 focusDelta=(gl_FragCoord.xy-terrainFocus.xy)/terrainFocus.zw;
   if(vViewPosition.z<terrainFocusDepth-0.6&&dot(focusDelta,focusDelta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>cache()+'-terrain-focus-v1';
}

/** Blend existing grass/soil/rock atlas families using continuous per-vertex masks. */
export function blendForestGround(material:THREE.MeshStandardMaterial,chapterAtlas:THREE.Texture):void{
  material.onBeforeCompile=shader=>{
    shader.uniforms.chapterAtlas={value:chapterAtlas};
    shader.vertexShader='attribute vec2 surfaceUV;\nattribute vec2 surfaceMix;\nattribute vec3 surfaceTint;varying vec3 vSurfaceTint;attribute float surfaceTile;attribute float surfaceBlend;varying float vSurfaceBlend;varying vec2 vSurfaceWorld;\nvarying vec2 vSurfaceUV;\nvarying vec2 vSurfaceMix;\nvarying float vSurfaceTile;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vSurfaceTint=surfaceTint;vSurfaceUV=surfaceUV;vSurfaceMix=surfaceMix;vSurfaceTile=surfaceTile;vSurfaceBlend=surfaceBlend;vSurfaceWorld=(modelMatrix*vec4(position,1.0)).xz;');
    shader.fragmentShader='varying vec3 vSurfaceTint;uniform sampler2D chapterAtlas;\nvarying vec2 vSurfaceUV;\nvarying vec2 vSurfaceMix;\nvarying float vSurfaceTile;varying float vSurfaceBlend;varying vec2 vSurfaceWorld;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 localUV=clamp(vSurfaceUV,vec2(0.015625),vec2(0.984375))*0.25;
        float surfaceIndex=floor(vSurfaceTile+0.5);
        float tile=mod(surfaceIndex,8.0);
        float family=floor(surfaceIndex/8.0);
        float column=mod(tile,4.0);
        vec4 grassTex=texture2D(map,localUV+vec2(column,floor(tile/4.0))*0.25);
        vec4 soilTex=texture2D(map,localUV+vec2(column,2.0)*0.25);
        vec4 rockTex=texture2D(map,localUV+vec2(column,3.0)*0.25);
        vec4 sampledDiffuseColor=mix(grassTex,soilTex,clamp(vSurfaceMix.x,0.0,1.0));
        sampledDiffuseColor=mix(sampledDiffuseColor,rockTex,clamp(vSurfaceMix.y,0.0,1.0));
        float edge=min(min(vSurfaceUV.x,1.0-vSurfaceUV.x),min(vSurfaceUV.y,1.0-vSurfaceUV.y));
        float grid=1.0-smoothstep(0.012,0.028,edge);
        sampledDiffuseColor.rgb*=mix(1.0,0.83,grid);
        diffuseColor*=sampledDiffuseColor;
        if(family>0.0){
          vec2 tileUV=(clamp(vSurfaceUV,vec2(.016),vec2(.984))+vec2(column,8.0-family))*vec2(.25,.125);
          vec3 chapterColor=texture2D(chapterAtlas,tileUV).rgb*vSurfaceTint;
          if(family==5.0)chapterColor=mix(vec3(.82,.9,.96),chapterColor,.18);
          vec2 ditherPixel=floor(vSurfaceWorld*8.0);
          float threshold=fract(sin(dot(ditherPixel,vec2(12.9898,78.233)))*43758.5453);
          float coverage=step(threshold,vSurfaceBlend);
          diffuseColor.rgb=mix(diffuseColor.rgb,chapterColor*mix(.86,1.0,1.0-grid),coverage*(family==5.0?1.0:family==6.0?.66:family==4.0?.67:.84));
        }
      #endif
    `);
  };
  material.customProgramCacheKey=()=> 'forest-square-grid-dither-palette-v6';
}

/** World-aligned mottling and broken moss at exposed cliff lips, without changing geometry. */
export function shadeForestCliffs(material:THREE.MeshStandardMaterial):void{
  material.emissiveMap=material.map;
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float cliffDepth;\nvarying float vCliffDepth;\nvarying vec3 vCliffWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vCliffDepth=cliffDepth;vCliffWorld=(modelMatrix*vec4(position,1.0)).xyz;');
    shader.fragmentShader='varying float vCliffDepth;\nvarying vec3 vCliffWorld;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 stonePixel=floor(vCliffWorld*9.0)/9.0;
      float stonePatch=0.5+0.5*sin(stonePixel.x*1.8+sin(stonePixel.z*2.1)+stonePixel.y*3.5);
      float moss=(1.0-smoothstep(0.02,0.38,vCliffDepth))*smoothstep(0.43,0.82,stonePatch);
      diffuseColor.rgb*=mix(.68,1.03,1.0-vCliffDepth)*mix(0.98,1.02,stonePatch);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.72,1.18,0.62),moss*0.25);
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      #ifdef USE_COLOR
        totalEmissiveRadiance*=mix(vec3(1.0),vColor.rgb,0.25);
      #endif
      totalEmissiveRadiance*=mix(0.87,1.07,stonePatch);
      totalEmissiveRadiance=mix(totalEmissiveRadiance,totalEmissiveRadiance*vec3(0.72,1.18,0.62),moss*0.25);
    `);
  };
  material.customProgramCacheKey=()=> 'forest-cliff-moss-v1';
}
