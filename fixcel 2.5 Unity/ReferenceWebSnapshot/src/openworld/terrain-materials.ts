import {ruinGroundNight,ruinGroundTime} from './ruin-ground-glow.ts';
import * as THREE from 'three';
import {RUIN_COURTS,RUIN_STONE_SEED_GLSL} from './ruin-ground.ts';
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
    shader.uniforms.ruinGroundNight=ruinGroundNight;shader.uniforms.ruinGroundTime=ruinGroundTime;
    shader.vertexShader='attribute vec2 surfaceUV;\nattribute vec2 surfaceMix;\nattribute vec3 surfaceTint;varying vec3 vSurfaceTint;attribute float surfaceTile;attribute float surfaceBlend;varying float vSurfaceBlend;varying vec2 vSurfaceWorld;\nvarying vec2 vSurfaceUV;\nvarying vec2 vSurfaceMix;\nvarying float vSurfaceTile;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vSurfaceTint=surfaceTint;vSurfaceUV=surfaceUV;vSurfaceMix=surfaceMix;vSurfaceTile=surfaceTile;vSurfaceBlend=surfaceBlend;vSurfaceWorld=(modelMatrix*vec4(position,1.0)).xz;');
    shader.fragmentShader='uniform float ruinGroundNight;uniform float ruinGroundTime;varying vec3 vSurfaceTint;uniform sampler2D chapterAtlas;\nvarying vec2 vSurfaceUV;\nvarying vec2 vSurfaceMix;\nvarying float vSurfaceTile;varying float vSurfaceBlend;varying vec2 vSurfaceWorld;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 ruinRadiance=vec3(0.);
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
          vec2 tileUV=(clamp(vSurfaceUV,vec2(.016),vec2(.984))+vec2(column,8.0-(family==9.0?2.0:family==8.0?4.0:family)))*vec2(.25,.125);
          vec3 chapterColor=texture2D(chapterAtlas,tileUV).rgb*vSurfaceTint;
          float ruinKeep=1.0;
          if(family==9.0){
            // Each monument has an authored court, rather than a generic stone field.
            vec2 court=vec2(0.);float courtRadius=1000.,courtKind=0.;
            ${RUIN_COURTS.map((c,i)=>`{vec2 d=vSurfaceWorld-vec2(${c.x.toFixed(1)},${c.z.toFixed(1)});float r=length(d/vec2(${c.rx.toFixed(1)},${c.rz.toFixed(1)}));if(r<courtRadius){courtRadius=r;court=d;courtKind=${i.toFixed(1)};}}`).join('\n')}
            vec2 stoneCell=floor(court/4.2),p=fract(court/4.2);
            float seed=${RUIN_STONE_SEED_GLSL};
            float turn=floor(seed*13.0);if(mod(turn,2.0)>0.5)p=p.yx;if(mod(turn,4.0)>1.5)p.x=1.-p.x;
            // Displaced exterior fragments; preserve the old grid in the inner foundation.
            float outer=step(.65,courtRadius);
            p+=outer*vec2(sin(seed*43.),cos(seed*31.))*.075;
            p=floor(p*64.)/64.;
            float portion=seed<.57?1.:seed<.81?.5:seed<.97?1./3.:0.;
            if(courtRadius<.36)portion=seed<.86?1.:.5;
            float chip=sin(floor(p.y*13.)*2.17+seed*19.)*.024;
            float stoneEdge=min(min(p.x-.035,p.y-.035),min(portion-.035-p.x-chip,.965-p.y));
            float slab=step(0.,stoneEdge);
            float grain=fract(sin(dot(floor(vSurfaceWorld*9.),vec2(12.9,78.2)))*43758.54);
            float stain=.5+.5*sin(p.x*5.+sin(p.y*7.+seed*9.));
            vec3 stone=mix(vec3(.43,.46,.45),vec3(.65,.67,.62),seed*.42+stain*.35);
            // Light worn lip and recessed broken edge make every surviving piece legible.
            float lip=(1.-step(.042,stoneEdge))*slab;
            stone=mix(stone,vec3(.75,.75,.66),lip*.55);
            stone=mix(stone,vec3(.66,.69,.72),step(2.5,courtKind)*.38);
            // A restrained moss-green cast belongs to the stone, not just its joints.
            stone=mix(stone,stone*vec3(.88,1.02,.84),.32);
            stone*=.98+grain*.025;
            float crackLine=abs(p.y-(.22+p.x*.52+sin(floor(p.x*18.)*.91+seed*11.)*.028));
            float branch=abs(p.x-(.67-p.y*.24));
            float crack=(1.-step(.014,crackLine))*step(.24,seed);
            crack=max(crack,(1.-step(.012,branch))*step(.57,p.y)*step(.64,seed));
            stone=mix(stone,vec3(.20,.24,.23),crack*.8);
            // Fragments of an old inset border and diamond carving, rubbed away in places.
            vec2 inset=abs(p-.5);
            float border=1.-step(.013,abs(max(inset.x,inset.y)-.32));
            float diamond=1.-step(.016,abs(inset.x+inset.y-.21));
            float worn=step(.23,grain)*step(.7,seed)*step(.52,portion);
            // One readable old glyph on EVERY surviving slab, including half/third pieces.
            // Fit its strokes to the remaining stone instead of cutting the entire glyph away.
            vec2 glyph=vec2((p.x-.5*portion)/max(.12,portion-.12),(p.y-.5)/.8);
            float glyphKind=mod(floor(seed*31.),6.);
            float stem=(1.-step(.027,abs(glyph.x)))*step(abs(glyph.y),.30);
            float crown=(1.-step(.025,abs(abs(glyph.x)+abs(glyph.y-.12)-.19)))*step(-.04,glyph.y);
            float crossbar=(1.-step(.025,abs(glyph.y+.08)))*step(abs(glyph.x),.20);
            float fork=(1.-step(.027,abs(abs(glyph.x)-(glyph.y+.25)*.64)))*step(-.25,glyph.y)*step(glyph.y,.13);
            float eye=(1.-step(.025,abs(abs(glyph.x)+abs(glyph.y)-.24)));
            float runic=stem;
            if(glyphKind<1.)runic=max(stem,crown);
            else if(glyphKind<2.)runic=max(stem,crossbar);
            else if(glyphKind<3.)runic=max(stem,fork);
            else if(glyphKind<4.)runic=max(eye,crossbar);
            else if(glyphKind<5.)runic=max(crown,fork);
            else runic=max(stem,max(crown,crossbar));
            runic*=step(abs(glyph.x),.33)*step(abs(glyph.y),.34)*slab*(1.-crack);
            stone=mix(stone,vec3(.29,.35,.34),max(border,diamond)*worn*.64);
            float pit=step(.975,grain)*step(.06,stoneEdge);
            stone=mix(stone,vec3(.30,.33,.30),pit*.55);
            // Old mortar and tiny rubble remain visible in missing halves/thirds.
            vec3 mortar=mix(vec3(.24,.27,.25),vec3(.36,.38,.33),stain);
            float rubble=step(.84,grain)*step(.08,p.x)*step(.08,p.y);
            mortar=mix(mortar,vec3(.49,.51,.45),rubble*.65);
            chapterColor=mix(mortar,stone,slab);
            float moss=(1.-smoothstep(.0,.11,max(0.,stoneEdge)))*step(.43,stain)*step(.35,grain);
            chapterColor=mix(chapterColor,vec3(.28,.35,.23),moss*.48);
            // Broken concentric foundations, compass rays and moon crescents are sized
            // for the whole landmark, so the former architecture reads from a distance.
            vec2 design=floor(court*12.)/12.;
            float ringRadius=length(design),azimuth=atan(design.y,design.x);
            float band=1.-step(.48,abs(ringRadius-15.));
            float innerBand=1.-step(.30,abs(ringRadius-10.8));
            float sectors=step(.16,fract(azimuth*1.2732395+seed*.035));
            float carving=max(band,innerBand)*sectors;
            float ringLip=(1.-step(.10,abs(ringRadius-15.48)))*sectors;
            if(courtKind<.5){
              float square=max(abs(design.x),abs(design.y));
              carving=max(1.-step(.35,abs(square-14.)),1.-step(.22,abs(square-9.8)));
              ringLip=1.-step(.10,abs(square-14.35));
            }
            if(courtKind>1.5&&courtKind<2.5){
              carving=(1.-step(.30,abs(abs(design.x)-6.1)))*step(abs(design.y),20.);
              ringLip=(1.-step(.10,abs(abs(design.x)-6.45)))*step(abs(design.y),20.);
            }
            if(courtKind>.5&&courtKind<1.5){
              float rays=1.-step(.022,abs(sin(azimuth*4.)));
              carving=max(carving,rays*step(5.,ringRadius)*step(ringRadius,12.));
            }
            if(courtKind>2.5){
              vec2 moon=vec2(mod(design.x+3.5,7.)-3.5,abs(design.y)-12.8);
              float crescent=(1.-step(1.1,length(moon)))*step(.92,length(moon-vec2(.48,.18)));
              carving=max(carving,crescent*step(abs(design.y),14.5)*step(10.,abs(design.y)));
            }
            float surviving=slab*(1.-crack)*step(.08,grain);
            chapterColor=mix(chapterColor,vec3(.22,.29,.29),carving*surviving*.78);
            chapterColor=mix(chapterColor,vec3(.77,.76,.66),ringLip*surviving*.7);
            // Emission is confined to surviving carved stone, never dirt or fractures.
            float smallRune=max(border,diamond)*worn*.45;
            float runeMask=max(max(carving,smallRune)*surviving,runic);
            chapterColor=mix(chapterColor,vec3(.16,.25,.23),runic*.85);
            vec3 runeColor=mix(vec3(.24,.82,.90),vec3(.63,.72,1.),step(2.5,courtKind));
            float pulse=.94+.06*sin(ruinGroundTime*.65+courtKind*1.7);
            ruinRadiance=runeColor*runeMask*(.35+ruinGroundNight*2.2)*pulse;
            chapterColor=mix(chapterColor,runeColor,runeMask*.55);

          }
          if(family==8.0){
            float grain=clamp(dot(chapterColor,vec3(.299,.587,.114))*1.7,0.0,1.0);chapterColor=mix(vec3(.67,.72,.80),vec3(.91,.94,.97),grain);
            // Static fallen petals are painted into the terrain itself: zero extra meshes.
            vec2 petalCell=floor(vSurfaceWorld*3.2),q=fract(vSurfaceWorld*3.2)-.5;
            float seed=fract(sin(dot(petalCell,vec2(127.1,311.7)))*43758.5453),angle=seed*6.2831853;
            q=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q;
            float radius=length((vSurfaceWorld-vec2(224.,-236.))/vec2(34.,26.));
            float belt=smoothstep(.98,1.12,radius)*(1.-smoothstep(1.58,1.82,radius));
            float cluster=.5+.5*sin(petalCell.x*.23+sin(petalCell.y*.19)*2.);
            float present=step(seed,(.34+cluster*.32)*belt);
            float shape=dot(q/vec2(.29,.145),q/vec2(.29,.145));
            float petal=present*(1.-step(1.,shape));
            vec3 petalColor=mix(vec3(.72,.63,.80),vec3(.98,.94,1.),step(.26,seed));
            petalColor*=mix(.78,1.,1.-step(.72,shape));
            chapterColor=mix(chapterColor,petalColor,petal);
          }
          if(family==5.0)chapterColor=mix(vec3(.82,.9,.96),chapterColor,.18);
          vec2 ditherPixel=floor(vSurfaceWorld*8.0);
          float threshold=fract(sin(dot(ditherPixel,vec2(12.9898,78.233)))*43758.5453);
          float coverage=step(threshold,vSurfaceBlend);
          ruinRadiance*=coverage;
          diffuseColor.rgb=mix(diffuseColor.rgb,chapterColor*(family==9.0?1.0:mix(.86,1.0,1.0-grid)),coverage*ruinKeep*(family==9.0?1.0:family==8.0?1.0:family==5.0?1.0:family==6.0?.66:family==4.0?.67:.84));
        }
      #endif
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=ruinRadiance;');
  };
  material.customProgramCacheKey=()=> 'forest-square-grid-dither-palette-v15-plant-aware-inscribed-stone';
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
