import {forestTime,forestWind} from './forest-motion.ts';
import * as THREE from 'three';

export const SPRITE_LIGHT_LAYER = 1;
export const focusUniform = {value: new THREE.Vector4(-10000, -10000, 1, 1)};
export const focusDepthUniform = {value: -10000};
const villageFocus={value:Array.from({length:12},()=>new THREE.Vector3())},villageFocusCount={value:0};
const buildingWindowHour={value:0};
export const buildingWindowsLit=(hour:number)=>hour>=18&&hour<23;
export function updateBuildingWindows(hour:number){buildingWindowHour.value=buildingWindowsLit(hour)?1:0;}
/** Reveal a small area around nearby NPCs through foreground roofs/painted foliage. */
export function updateVillageSpriteFocus(camera:THREE.Camera,points:readonly {x:number;y:number;z:number}[]){
 camera.updateMatrixWorld();villageFocusCount.value=Math.min(12,points.length);
 for(let i=0;i<villageFocusCount.value;i++){const p=points[i];villageFocus.value[i].set(p.x,p.y+1.1,p.z).applyMatrix4(camera.matrixWorldInverse);}
}
const hoverUniform={value:new THREE.Vector3(-10000,-10000,0)};
export function updateSpriteHover(p:{x:number;z:number}|null){hoverUniform.value.set(p?.x??-10000,p?.z??-10000,p?1:0);}
const focusCenter = new THREE.Vector3(), focusEdge = new THREE.Vector3(), focusUp = new THREE.Vector3(), focusRight = new THREE.Vector3();
const focusRotation = new THREE.Quaternion();
const timeUniform = forestTime;
const simpleStyle={value:0};
export function setSimpleSpriteStyle(enabled:boolean):void{simpleStyle.value=enabled?1:0;}
const waterUniform = {value:new THREE.Vector2(-1000,0)};
export function updateSpriteWater(level:number,enabled:boolean):void{waterUniform.value.set(level,enabled?1:0);}
export function updateSpriteMotion(time: number): void {timeUniform.value = time;}

/** Pixel dither only in the small part of a foreground card covering the explorer. */
export function updateSpriteFocus(camera: THREE.Camera, feet: THREE.Vector3, bufferSize: THREE.Vector2): void {
  camera.updateMatrixWorld();
  camera.getWorldQuaternion(focusRotation);
  focusUp.set(0, 1, 0).applyQuaternion(focusRotation);
  focusRight.set(1, 0, 0).applyQuaternion(focusRotation);
  focusCenter.copy(feet).addScaledVector(focusUp, 1.15).project(camera);
  focusEdge.copy(feet).addScaledVector(focusUp, 1.15).addScaledVector(focusRight, 1.05).project(camera);
  const rx = Math.max(8, Math.abs(focusEdge.x - focusCenter.x) * bufferSize.x / 2);
  focusEdge.copy(feet).addScaledVector(focusUp, 2.55).project(camera);
  const ry = Math.max(12, Math.abs(focusEdge.y - focusCenter.y) * bufferSize.y / 2);
  focusUniform.value.set((focusCenter.x * 0.5 + 0.5) * bufferSize.x, (focusCenter.y * 0.5 + 0.5) * bufferSize.y, rx, ry);
  focusDepthUniform.value = -focusEdge.copy(feet).applyMatrix4(camera.matrixWorldInverse).z - 0.1;
}

/** Painted face directions, in sprite tangent space (x right, y up, z towards viewer). */
export function paintSpriteNormals(grid: readonly string[]): {width: number; height: number; data: Uint8Array} {
  const width = Math.max(...grid.map(row => row.length));
  const height = grid.length;
  const data = new Uint8Array(width * height * 4);
  const normal = new THREE.Vector3();
  const stoneFaces: Record<string, [number, number, number]> = {
    C: [-0.45, 0.65, 0.65], c: [-0.6, 0.25, 0.8],
    S: [0.2, 0.3, 0.95], s: [0.65, -0.1, 0.75]
  };
  for (let y = 0; y < height; y++) {
    const row = grid[y];
    const occupied = [...row].map((ch, x) => ch !== '.' && ch !== '#' ? x : -1).filter(x => x >= 0);
    const left = occupied[0] ?? 0;
    const right = occupied.at(-1) ?? width - 1;
    for (let x = 0; x < width; x++) {
      const ch = row[x] ?? '.';
      const stone = stoneFaces[ch];
      if (stone) normal.set(...stone).normalize();
      else if (ch === '.' || ch === '#') normal.set(0, 0, 1);
      else {
        // Quantized rounded canopy/hood; cylindrical bark/stems get no vertical tilt.
        const nx = THREE.MathUtils.clamp((x - (left + right) / 2) / Math.max(1, (right - left + 1) / 2), -0.85, 0.85);
        const ny = 'bBwWm'.includes(ch) ? 0 : THREE.MathUtils.clamp(0.65 - y / height, -0.4, 0.65);
        const qx = Math.round(nx * 3) / 4;
        const qy = Math.round(ny * 4) / 4;
        normal.set(qx, qy, Math.sqrt(Math.max(0.1, 1 - qx * qx - qy * qy))).normalize();
      }
      const i = (y * width + x) * 4;
      data[i] = Math.round((normal.x * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round((normal.y * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round((normal.z * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  return {width, height, data};
}

export function createSpriteNormalTexture(grid: readonly string[]): THREE.DataTexture {
  const {data, width, height} = paintSpriteNormals(grid);
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.flipY = true; // Rows share the CanvasTexture albedo's top-left origin.
  texture.colorSpace = THREE.NoColorSpace; // Normal vectors are linear data, not sRGB colors.
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

export function createLitSpriteMaterial(map: THREE.Texture, normalMap: THREE.Texture, motion = 0,focusDither=true): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    map, normalMap, normalScale: new THREE.Vector2(simpleStyle.value?0.25:1,simpleStyle.value?0.25:1), alphaTest: 0.5,
    side: THREE.DoubleSide, roughness: 1, metalness: 0
  });
  material.userData.spriteNormalMap = normalMap;
  material.userData.surfaceClip=new THREE.Vector2();
  material.onBeforeCompile = shader => {
    shader.uniforms.villageFocus=villageFocus;shader.uniforms.villageFocusCount=villageFocusCount;
    shader.uniforms.spriteWindowHour=buildingWindowHour;shader.uniforms.spriteBuildingWindows={value:material.userData.buildingWindows?1:0};
    shader.vertexShader='varying vec3 vVillageView;\n'+shader.vertexShader;
    shader.fragmentShader='uniform vec3 villageFocus[12];uniform int villageFocusCount;varying vec3 vVillageView;uniform float spriteWindowHour;uniform float spriteBuildingWindows;\n'+shader.fragmentShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vVillageView=mvPosition.xyz;');
    shader.uniforms.spriteFocus = focusUniform;shader.uniforms.spriteHover=hoverUniform;
    shader.uniforms.spriteFocusDepth = focusDepthUniform;
    shader.uniforms.spriteFocusDither={value:focusDither?1:0};
    shader.uniforms.spriteTime = timeUniform;shader.uniforms.spriteWind=forestWind;
    shader.uniforms.spriteMotion = {value: motion};
    shader.uniforms.spriteWater=waterUniform;
    shader.uniforms.spriteSimple=simpleStyle;
    const image=map.image as {width?:number;height?:number}|undefined;
    // Keep the source detail, including rectangular scenery. The old 64px fallback
    // discarded most pixels of 192px plants before they reached the render buffer.
    shader.uniforms.spritePixelGrid={value:material.userData.spritePixelGrid??new THREE.Vector2(image?.width||64,image?.height||64)};
    shader.uniforms.spriteSurfaceClip={value:material.userData.surfaceClip??new THREE.Vector2()};
    shader.vertexShader = 'uniform float spriteWind;\nuniform float spriteTime;\nuniform float spriteMotion;\nvarying float vSpriteAnchorDepth;\nvarying float vSpriteWorldY;\nvarying vec2 vSpriteAnchorXZ;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float spritePhase = 0.0;
      #ifdef USE_INSTANCING
        spritePhase = instanceMatrix[3].x * 0.73 + instanceMatrix[3].z * 0.37;
      #endif
      if (spriteMotion > 1.5) {
        float bounce = sin(spriteTime * 4.2 + spritePhase);
        transformed.y = position.y * (0.92 - bounce * 0.08) + max(bounce, 0.0) * 0.16;
        transformed.x *= 1.0 + bounce * 0.06;
      } else if (spriteMotion > 0.5) {
        vec2 windAnchor=modelMatrix[3].xz;
        #ifdef USE_INSTANCING
          windAnchor+=instanceMatrix[3].xz;
        #endif
        float gust=0.65+0.35*sin(spriteTime*0.8-windAnchor.x*0.045-windAnchor.y*0.035);
        transformed.x += (sin(spriteTime*1.5-windAnchor.x*0.045-windAnchor.y*0.035)*0.008*gust
          +sin(spriteTime*3.1+spritePhase)*0.002)*min(position.y*position.y,12.0)*spriteWind;
      }
    `);
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      vec4 spriteAnchor = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        spriteAnchor = instanceMatrix * spriteAnchor;
      #endif
      vSpriteAnchorDepth = -(modelViewMatrix * spriteAnchor).z;vSpriteAnchorXZ=(modelMatrix*spriteAnchor).xz;
      vec4 spriteWorld=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        spriteWorld=instanceMatrix*spriteWorld;
      #endif
      vSpriteWorldY=(modelMatrix*spriteWorld).y;
    `);
    shader.fragmentShader = 'uniform vec2 spritePixelGrid;\nuniform float spriteFocusDither;\nuniform vec3 spriteHover;\nuniform vec2 spriteSurfaceClip;\nuniform float spriteSimple;\nuniform vec4 spriteFocus;\nuniform float spriteFocusDepth;\nuniform vec2 spriteWater;\nvarying float vSpriteAnchorDepth;\nvarying float vSpriteWorldY;\nvarying vec2 vSpriteAnchorXZ;\n' + shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
      bool spriteOutline=false;
      #ifdef USE_MAP
        vec2 artUV=vMapUv;
        if(spriteSimple>0.5)artUV=(floor(artUV*spritePixelGrid)+0.5)/spritePixelGrid;
        vec4 sampledDiffuseColor=texture2D(map,artUV);
        diffuseColor*=sampledDiffuseColor;
        if(spriteHover.z>.5&&distance(vSpriteAnchorXZ,spriteHover.xy)<.08&&sampledDiffuseColor.a<.5){float pixel=1.0/64.0;float edge=max(max(texture2D(map,artUV+vec2(pixel,0.)).a,texture2D(map,artUV-vec2(pixel,0.)).a),max(texture2D(map,artUV+vec2(0.,pixel)).a,texture2D(map,artUV-vec2(0.,pixel)).a));if(edge>.5){spriteOutline=true;diffuseColor=vec4(1.0);}}
      #endif
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     #ifdef USE_MAP
      if(spriteBuildingWindows>.5&&spriteWindowHour>.5&&vMapUv.y<.48){vec3 c=sampledDiffuseColor.rgb;float pane=step(.52,c.r)*step(.28,c.g)*step(c.b*2.4,c.g)*step(c.r*.45,c.g)*(1.0-step(.22,c.b));totalEmissiveRadiance+=vec3(1.0,.62,.18)*pane*2.3;}
     #endif
     if(spriteOutline)totalEmissiveRadiance=vec3(1.0);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if(spriteSimple>0.5){vec3 palette=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(1.0/2.2));diffuseColor.rgb=pow(floor(palette*24.0+0.5)/24.0,vec3(2.2));}
      if(spriteSurfaceClip.y>0.5&&vSpriteWorldY<spriteSurfaceClip.x)discard;
      float submerged=max(0.0,spriteWater.x-vSpriteWorldY)*spriteWater.y;
      float attenuation=1.0-exp(-submerged*0.55);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.25,0.57,0.67),attenuation);
    `);
    shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', `
      #include <alphatest_fragment>
      vec2 focusDelta = (gl_FragCoord.xy - spriteFocus.xy) / spriteFocus.zw;
      if(spriteFocusDither>.5){for(int i=0;i<12;i++){if(i>=villageFocusCount)break;vec2 delta=(vVillageView.xy-villageFocus[i].xy)/vec2(.85,1.25);if(vVillageView.z>villageFocus[i].z+.15&&dot(delta,delta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;}}
      if (spriteFocusDither>.5 && vSpriteAnchorDepth < spriteFocusDepth && dot(focusDelta, focusDelta) < 1.0) {
        if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 3.0) < 2.0) discard;
      }
    `);
  };
  material.customProgramCacheKey = () => 'pixel-sprite-native-grid-v9';
  return material;
}

export function applySpriteNormalMapping(root: THREE.Object3D, enabled: boolean): void {
  root.traverse(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of materials) {
      if (!(material instanceof THREE.MeshStandardMaterial) || !material.userData.spriteNormalMap) continue;
      const stored = material.userData.spriteNormalMap as THREE.Texture;
      // A cloned material JSON-copies userData, which turns the stored texture into a plain object.
      if (!stored.isTexture) continue;
      const desired = enabled ? stored : null;
      if (material.normalMap !== desired) {
        material.normalMap = desired;
        material.needsUpdate = true;
      }
    }
  });
}

export function createSpriteShadowMaterial(map: THREE.Texture): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map, color: '#000000', transparent: true, opacity: 0.26, alphaTest: 0.05,
    depthWrite: false, side: THREE.DoubleSide, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -1, forceSinglePass: true
  });
}

/** Project the sprite's silhouette along the incoming light onto its horizontal ground plane. */
export function projectSpriteShadow(source: THREE.Matrix4, toLight: THREE.Vector3, output: THREE.Matrix4, groundY?: number): THREE.Matrix4 {
  const s = source.elements;
  if (s[0] === 0 && s[1] === 0 && s[2] === 0) return output.makeScale(0, 0, 0);
  const lightY = Math.max(0.25, toLight.y);
  const lx = THREE.MathUtils.clamp(toLight.x / lightY, -3, 3);
  const lz = THREE.MathUtils.clamp(toLight.z / lightY, -3, 3);
  return output.set(
    s[0] - lx * s[1], s[4] - lx * s[5], 0, s[12],
    0, 0, 1, (groundY ?? s[13]) + 0.045,
    s[2] - lz * s[1], s[6] - lz * s[5], 0, s[14],
    0, 0, 0, 1
  );
}

/** A walkable painted deck occupies a horizontal surface, not the billboard's depth. */
export function applyHorizontalSpriteDepth(material:THREE.MeshStandardMaterial,height:number):{value:number}{
 const deckHeight={value:height};
 const compile=material.onBeforeCompile,cacheKey=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=(shader,renderer)=>{
  compile.call(material,shader,renderer);
  shader.uniforms.spriteDeckHeight=deckHeight;
  shader.vertexShader='varying float vSpriteDeckDepthScale;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSpriteDeckDepthScale=-projectionMatrix[2][2]/(2.0*max(0.05,viewMatrix[1][2]));');
  shader.fragmentShader='uniform float spriteDeckHeight;\nvarying float vSpriteDeckDepthScale;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragDepth=clamp(gl_FragCoord.z+(vSpriteWorldY-spriteDeckHeight)*vSpriteDeckDepthScale,0.0,1.0);');
 };
 material.customProgramCacheKey=()=>cacheKey()+'-horizontal-deck';material.needsUpdate=true;
 return deckHeight;
}
