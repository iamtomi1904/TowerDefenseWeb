import * as THREE from 'three';
import {TOWER_STAIR_END} from './watchtower.ts';
import {forestResource} from './forest-data.ts';
import {paintedTreeModel} from './pixel-tree-model.ts';
import {broadleafTexture} from './sprite-assets.ts';
import {focusUniform,focusDepthUniform} from './sprite-lighting.ts';
import {RUNE_STROKES} from './rune-glyphs.ts';

export const landmarkEffectTime={value:0};
export const landmarkNight={value:0};
/** Fade only fragments between the camera and the explorer, retaining 3D depth. */
function landmarkOcclusion(material:THREE.MeshStandardMaterial){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    shader.uniforms.landmarkFocus=focusUniform;shader.uniforms.landmarkFocusDepth=focusDepthUniform;
    shader.vertexShader='varying float landmarkFragmentDepth;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n landmarkFragmentDepth=-(modelViewMatrix*vec4(transformed,1.0)).z;');
    shader.fragmentShader='uniform vec4 landmarkFocus;uniform float landmarkFocusDepth;varying float landmarkFragmentDepth;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n vec2 focusDelta=(gl_FragCoord.xy-landmarkFocus.xy)/max(landmarkFocus.zw,vec2(1.0));if(landmarkFragmentDepth<landmarkFocusDepth-.05&&dot(focusDelta,focusDelta)<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.0)<2.0)discard;');
  };
  material.customProgramCacheKey=()=>key+'-focus-v1';
}

type Piece = {geometry: THREE.BufferGeometry; color: string; pattern?: number};

const patternSize = 96;
const patternCount = 5;
let pixelAtlas: THREE.DataTexture | undefined;
let landmarkAtlas: THREE.Texture | undefined;
let motherAtlas: THREE.Texture | undefined;
function motherTreeAtlas(){
  if(typeof document==='undefined')return broadleafTexture()??undefined;
  if(!motherAtlas){
    motherAtlas=new THREE.TextureLoader().load('/openworld-art/materials/mother-tree-atlas-v1.png');
    motherAtlas.colorSpace=THREE.SRGBColorSpace;
    motherAtlas.magFilter=motherAtlas.minFilter=THREE.NearestFilter;
    motherAtlas.generateMipmaps=false;
  }
  return motherAtlas;
}
/** World-aligned, hard-edged patina for the beacon's centuries-old stone and bronze. */
function ageBeaconSurface(material:THREE.MeshStandardMaterial,size:number){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    shader.uniforms.beaconAgeScale={value:size};
    shader.vertexShader='varying vec3 beaconAgePosition;varying vec3 beaconAgeNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n beaconAgePosition=position;beaconAgeNormal=normal;');
    shader.fragmentShader=`varying vec3 beaconAgePosition;varying vec3 beaconAgeNormal;uniform float beaconAgeScale;
      float beaconAgeHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float beaconAgeNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(mix(beaconAgeHash(i),beaconAgeHash(i+vec3(1,0,0)),f.x),mix(beaconAgeHash(i+vec3(0,1,0)),beaconAgeHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(beaconAgeHash(i+vec3(0,0,1)),beaconAgeHash(i+vec3(1,0,1)),f.x),mix(beaconAgeHash(i+vec3(0,1,1)),beaconAgeHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    `+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 ageP=floor(beaconAgePosition/beaconAgeScale*384.0)/384.0;
      float ageHi=max(vColor.r,max(vColor.g,vColor.b)),ageLo=min(vColor.r,min(vColor.g,vColor.b));
      float stoneAge=step(.15,ageHi)*step(vColor.r-.015,vColor.b)*(1.0-step(.12,ageHi-ageLo));
      float agePatch=beaconAgeNoise(ageP*25.0+vec3(3.1,1.7,5.3));
      float ageFine=beaconAgeNoise(ageP*110.0);
      float agePore=step(.76,beaconAgeHash(floor(ageP*384.0)))*step(.51,ageFine);
      float ageSeam=1.0-smoothstep(.006,.024,min(abs(ageP.y-.12),min(abs(ageP.y-.28),abs(ageP.y-.36))));
      float ageWet=(1.0-smoothstep(.025,.19,ageP.y))*.28+ageSeam*.65;
      float ageDrip=step(.61,beaconAgeNoise(vec3(ageP.x*88.0,ageP.y*5.0,ageP.z*88.0)))*(.25+ageWet);
      float ageShade=.94-step(.56,agePatch)*.17-agePore*.22-ageDrip*.15;
      diffuseColor.rgb*=mix(1.0,max(.40,ageShade),stoneAge);
      float ageLichen=step(.62,agePatch)*(.25+ageWet)*stoneAge;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.235,.135),clamp(ageLichen*.35,0.0,.55));
      float metalAge=max(1.0-step(.02,distance(vColor.rgb,vec3(.078,.275,.195))),max(1.0-step(.02,distance(vColor.rgb,vec3(.434,.195,.042))),1.0-step(.02,distance(vColor.rgb,vec3(.658,.323,.068)))));
      float oxide=step(.52,beaconAgeNoise(ageP*48.0+vec3(2.0,7.0,3.0)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.095,.073),metalAge*oxide*.58);
    `);
  };
  material.customProgramCacheKey=()=>key+'-ancient-weather-v1';
}

function landmarkStoneAtlas(){
  if(typeof document==='undefined')return sceneryPixelAtlas();
  if(!landmarkAtlas){
    landmarkAtlas=new THREE.TextureLoader().load('/openworld-art/materials/landmark-stone-atlas-v1.png');
    landmarkAtlas.flipY=false;
    landmarkAtlas.colorSpace=THREE.SRGBColorSpace;
    landmarkAtlas.magFilter=landmarkAtlas.minFilter=THREE.NearestFilter;
    landmarkAtlas.generateMipmaps=false;
  }
  return landmarkAtlas;
}
function sceneryPixelAtlas() {
  if (pixelAtlas) return pixelAtlas;
  const pixels = new Uint8Array(patternSize * patternSize * patternCount * 4);
  for (let band=0;band<patternCount;band++) for (let y=0;y<patternSize;y++) for (let x=0;x<patternSize;x++) {
    const fine=band===0||band===4;
    const px=fine?x:Math.floor(x/3),py=fine?y:Math.floor(y/3);
    const hash=(Math.imul(px+5,15731)^Math.imul(py+11,789221)^Math.imul(band+3,1376312589))>>>0;
    const seam=band===1?px%8===0:band===2?py%8===0||(px+4*Math.floor(py/8))%12===0:false;
    const pore=(Math.imul(Math.floor(px/3)+7,131)^Math.imul(Math.floor(py/2)+3,97))>>>0;
    const tone=band===0?(pore%37===0&&hash%3===0?211:hash%19===0?231:249):band===4?(hash%23===0?170:hash%8===0?211:hash%5===0?253:235)
      :seam?188:hash%17===0?191:hash%7===0?218:253;
    const offset=((band*patternSize+y)*patternSize+x)*4;
    if(band===4){
      const course=Math.floor(y/18),stagger=course%2*15;
      const joint=y%18===0||(x+stagger)%31===0;
      const crack=(x+Math.floor(y/4)*3+course*11)%53===0;
      const moss=y<27&&((Math.imul(Math.floor(x/3)+7,31)^Math.floor(y/3)*17)%29+29)%29<10;
      const value=joint?132:crack?157:tone;
      pixels.set(moss?[Math.round(value*.67),Math.round(value*.84),Math.round(value*.51),255]:[value,Math.round(value*.98),Math.round(value*.93),255],offset);
    }else pixels.set([tone,tone,tone,255],offset);
  }
  pixelAtlas=new THREE.DataTexture(pixels,patternSize,patternSize*patternCount);
  pixelAtlas.magFilter=pixelAtlas.minFilter=THREE.NearestFilter;
  pixelAtlas.generateMipmaps=false;
  pixelAtlas.needsUpdate=true;
  return pixelAtlas;
}

/** Vertex colors keep all pieces of a model in one draw call. */
function coloredMesh(pieces: Piece[],foliageAtlas?:THREE.Texture) {
  const positions: number[] = [], normals: number[] = [], colors: number[] = [], uvs: number[] = [], indices: number[] = [];
  for (const piece of pieces) {
    const geometry = piece.geometry;
    const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    const color = new THREE.Color(piece.color);
    const band = piece.pattern ?? 0;
    let minU=0,minV=0,maxU=1,maxV=1;
    for(let i=0;i<uv.count;i++){
      minU=Math.min(minU,uv.getX(i));maxU=Math.max(maxU,uv.getX(i));
      minV=Math.min(minV,uv.getY(i));maxV=Math.max(maxV,uv.getY(i));
    }
    const base = positions.length / 3;
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      colors.push(color.r, color.g, color.b);
      const u=(uv.getX(i)-minU)/(maxU-minU),v=(uv.getY(i)-minV)/(maxV-minV);
      if(foliageAtlas){
        const inset=.5/96;
        uvs.push((band%3+inset+u*(1-2*inset))/3,(3-Math.floor(band/3)+inset+v*(1-2*inset))/4);
      }else uvs.push((.5+u*(patternSize-1))/patternSize,(band*patternSize+.5+v*(patternSize-1))/(patternSize*patternCount));
    }
    const index = geometry.getIndex();
    for (let i = 0; i < (index?.count ?? position.count); i++) indices.push(base+(index ? index.getX(i) : i));
    geometry.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  const material = new THREE.MeshStandardMaterial({map:foliageAtlas??sceneryPixelAtlas(),vertexColors:true,flatShading:true,roughness:1});
  if(foliageAtlas){material.alphaTest=.48;material.side=THREE.DoubleSide;material.shadowSide=THREE.DoubleSide;}
  return {geometry, material};
}

/** Grounded solids with the same world extent and harvest anchor as the painted props. */
export function naturalSceneryModel(kind: string, visualKind = kind, extent?: number) {
  const crystal=/^nature_lam_crystal_([sml])(?:_depleted)?$/.exec(visualKind);
  if(crystal){const mesh=lamCrystalClusterModel(extent??(crystal[1]==='l'?3:1.5),crystal[1] as 's'|'m'|'l','lam',visualKind.endsWith('_depleted'));return {geometry:mesh.geometry,material:mesh.material};}

  const resource = forestResource(kind);
  const fallen = /fallen_log|deadwood|stump/.test(kind);
  const tree = resource?.tree || fallen || kind === 'pine_tree' || kind === 'oak_tree';
  const rock = resource?.mineral || ['boulder', 'iron_ore', 'pebble', 'clay', 'ruin_pillar'].includes(kind);
  if (!tree && !rock) return null;
  const size = extent ?? resource?.extent ?? (tree ? 3.9 : kind === 'ruin_pillar' ? 3.4 : kind === 'pebble' ? .8 : 1.9);
  const foliageAtlas=broadleafTexture();
  if(kind==='nature_maple'||kind==='nature_fruit_tree'||foliageAtlas&&['nature_oak','oak_tree','nature_chestnut','nature_birch','nature_elm','nature_rubber'].includes(kind))
    return broadleafScenery(kind,size,foliageAtlas??undefined);
  if(kind==='nature_granite')return graniteScenery(size);
  if(tree){
    const painted=paintedTreeModel(kind,visualKind,size);
    if(painted)return painted;
  }
  const pieces: Piece[] = [];
  const add = (geometry: THREE.BufferGeometry, color: string, x: number, y: number, z: number) =>
    pieces.push({geometry: geometry.translate(x * size, y * size, z * size), color,pattern:tree && /#(?:80|74|90|b6)/.test(color)?1:rock?2:0});
  const facet = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    add(new THREE.IcosahedronGeometry(size, 0).scale(w, h, d), color, x, y, z);
  if (fallen) {
    const upright = kind.includes('stump');
    const trunk = new THREE.CylinderGeometry(size*.14,size*.17,size*(upright?.32:.75),7);
    if (!upright) trunk.rotateZ(Math.PI/2);
    add(trunk,'#80523a',0,.16,0);
    const cut = new THREE.CylinderGeometry(size*.11,size*.11,size*.018,7);
    if (!upright) cut.rotateZ(Math.PI/2);
    add(cut,'#c39864',upright?0:.38,upright?.324:.16,0);
  } else if (/palm|bamboo/.test(kind)) {
    const bamboo = kind.includes('bamboo');
    const stems = bamboo ? [-.15, 0, .13] : [0];
    for (const x of stems) {
      const h = bamboo ? .85 - Math.abs(x) : .77;
      add(new THREE.CylinderGeometry(size*.035,size*.052,size*h,6),bamboo?'#6d9146':'#906146',x,h/2,0);
      for(let i=1;i<5;i++){
        add(new THREE.CylinderGeometry(size*.055,size*.055,size*.018,6),'#546838',x,h*i/5,0);
      }
    }
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*2/5;
      add(new THREE.BoxGeometry(size*.37,size*.055,size*.13).rotateZ(-.20).rotateY(angle),
        i%2?'#4f904b':'#72aa51',Math.cos(angle)*.16,.77,-Math.sin(angle)*.16);
    }
  } else if (tree) {
    const pale = /birch|snow/.test(visualKind);
    add(new THREE.CylinderGeometry(size * .041, size * .079, size * .69, 5), pale ? '#b6a89a' : '#805039', 0, .345, 0);
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3;
      add(new THREE.BoxGeometry(size * .074, size * .059, size * .22).rotateY(angle), '#74523b',
        Math.sin(angle) * .085, .031, Math.cos(angle) * .085);
    }
    if (/pine|fir|cedar/.test(visualKind)) {
      const shades = pale ? ['#28564d', '#5f8b80', '#c2d7cd'] : ['#235338', '#38723e', '#70a74c'];
      for (let i = 0; i < 3; i++) {
        add(new THREE.CylinderGeometry(0, size * (.35 - i * .075), size * .42, 7).rotateY(i * .2),
          shades[i], 0, .37 + i * .205, 0);
      }
    } else {
      const warm = /birch|maple|yellow/.test(kind);
      const shades = warm ? ['#80732d', '#a69438', '#d9bd51'] : ['#2c6437', '#438940', '#78ac48'];
      facet(shades[0], 0, .51, 0, .41, .27, .36);
      facet(shades[1], -.13, .69, -.04, .32, .28, .34);
      facet(shades[1], .17, .66, .08, .26, .23, .28);
      facet(shades[2], .04, .82, -.05, .23, .22, .24);
      if (kind.includes('fruit')) for (const [x, y, z] of [[.25,.68,.27],[-.23,.62,.24],[.16,.73,-.28]]) {
        facet('#cc5433', x, y, z, .045, .045, .045);
      }
    }
  } else if (kind === 'ruin_pillar') {
    add(new THREE.BoxGeometry(size * .43, size * .14, size * .43), '#797784', 0, .07, 0);
    add(new THREE.CylinderGeometry(size * .12, size * .15, size * .68, 6), '#92939b', 0, .47, 0);
    add(new THREE.BoxGeometry(size * .34, size * .13, size * .34), '#a6a5aa', 0, .85, 0);
  } else {
    const base = /coal|obsidian/.test(kind) ? '#404654' : /clay/.test(kind) ? '#a46d50' : '#777982';
    facet(base, -.085, .24, 0, .4, .31, .34);
    facet('#909097', .23, .14, .13, .23, .18, .22);
    const ore = /crystal|quartz|geode/.test(kind) ? '#87d9dd' : /copper|iron/.test(kind) ? '#c38a60'
      : /sulfur/.test(kind) ? '#d8bc58' : /salt|limestone|tin/.test(kind) ? '#cac1b5' : base;
    if (ore !== base) for (const [x,y,z] of [[-.18,.44,.12],[.08,.35,.24],[.25,.26,.04]]) {
      facet(ore, x, y, z, .11, .15, .1);
    }
  }
  return coloredMesh(pieces);
}

export function broadleafScenery(kind:string,size:number,atlas?:THREE.Texture) {
  const fruit=kind==='nature_fruit_tree';
  const chestnut=kind==='nature_chestnut';
  const birch=kind==='nature_birch',elm=kind==='nature_elm',rubber=kind==='nature_rubber';
  const row=fruit?0:kind==='nature_maple'?1:2;
  const green=['#456936','#355834','#577942','#739348','#507533','#819d4b','#8da653','#769645'];
  const pieces:Piece[]=[];
  const spread=elm?1.22:chestnut?1.08:birch?.79:rubber?.92:1;
  const tall=birch?1.16:rubber?1.08:elm?.92:1;
  const point=(x:number,y:number,z:number)=>new THREE.Vector3(x*size*spread,y*size*tall,z*size*spread);
  const branch=(from:THREE.Vector3,to:THREE.Vector3,radius:number,tip:number,color:string)=>{
    const axis=to.clone().sub(from);
    const thickness=birch?.59:rubber?.78:1;
    const wood=new THREE.CylinderGeometry(tip*size*thickness,radius*size*thickness,axis.length(),5,1,!!atlas);
    wood.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
    const center=from.clone().lerp(to,.5);
    pieces.push({geometry:wood.translate(center.x,center.y,center.z),color:birch?'#f0e2c8':rubber?'#955c43':color,pattern:atlas?9:1});
  };
  const fork=point(.01,.35,0);
  branch(point(-.04,0,.02),fork,.073,.048,'#805032');
  branch(fork,point(-.25,.63,.05),.048,.02,'#915637');
  branch(fork,point(.23,.59,.04),.044,.018,'#9e6038');
  branch(fork,point(.04,.74,-.13),.04,.018,'#865035');
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.4;
    branch(point(-.04,.085,.02),point(Math.cos(a)*.15,.01,Math.sin(a)*.13),.045,.011,'#724732');
  }
  const crowns=[
    [-.23,.56,.14,.19,.12,.15,'#ac492e'],[.23,.55,.09,.2,.12,.17,'#973f2d'],
    [-.08,.64,-.16,.23,.13,.18,'#b45533'],[-.27,.67,.03,.19,.14,.16,'#c16035'],
    [.26,.65,-.02,.18,.13,.15,'#ba5230'],[.08,.74,.14,.19,.13,.16,'#c46436'],
    [.04,.79,-.1,.20,.14,.16,'#d07940'],[-.105,.76,-.035,.14,.115,.13,'#ce7036'],
  ] as const;
  const paintedCrowns=atlas?[...crowns,
    [-.29,.65,-.09,.16,.11,.15,'#c86935'],[.25,.70,-.14,.14,.12,.15,'#d07843'],
    [-.01,.60,.22,.19,.12,.14,'#9c4932'],[.11,.7,-.20,.18,.11,.15,'#b75831'],
  ] as const:crowns;
  for(const [i,[x,y,z,w,h,d,color]] of paintedCrowns.entries()){
    if(atlas){
      const turn=Math.atan2(x,z)+i*.21;
      const spray=new THREE.PlaneGeometry(size*w*3.12*spread,size*(h+d)*2.1,2,1);
      const positions=spray.getAttribute('position');
      for(let vertex=0;vertex<positions.count;vertex++){
        if(vertex%3===1)positions.setZ(vertex,size*.052);
      }
      spray.computeVertexNormals();
      const tip=point(x,y,z);
      spray.rotateX(-.52-(i%3)*.23).rotateY(turn).translate(tip.x,tip.y,tip.z);
      const shade=y>.72?2:y<.64?0:1;
      const tint=birch?'#ffd993':chestnut?'#e5e7b5':rubber?'#c8e1b0':'#ffffff';
      pieces.push({geometry:spray,color:tint,pattern:row*3+shade});
      if(chestnut&&(i===0||i===3||i===4||i===5)){
        const center=point(x*.86+Math.sin(turn)*.08,y+.025,z*.86+Math.cos(turn)*.08);
        const burr=new THREE.IcosahedronGeometry(size*.042,0).scale(1,.83,1);
        pieces.push({geometry:burr.translate(center.x,center.y,center.z),color:'#b49048',pattern:9});
        for(let thorn=0;thorn<5;thorn++){
          const a=thorn*Math.PI*2/5;
          branch(center,center.clone().add(point(Math.sin(a)*.048,.035,Math.cos(a)*.048)),.012,0,'#cfad60');
        }
      }
      continue;
    }
    const foliage=new THREE.SphereGeometry(size,6,3).scale(w,h,d).rotateY(i*.71).translate(x*size,y*size,z*size);
    pieces.push({geometry:foliage,color:fruit?green[i]:color,pattern:3});
    if(fruit&&i<5){
      const a=i*Math.PI*.78;
      const apple=new THREE.BoxGeometry(.053*size,.056*size,.052*size).rotateY(a);
      apple.translate((x+Math.cos(a)*w*.92)*size,(y-h*.2)*size,(z+Math.sin(a)*d*.94)*size);
      pieces.push({geometry:apple,color:i%2?'#bd4c35':'#c07e38',pattern:3});
    }
  }
  return coloredMesh(pieces,atlas);
}

function graniteScenery(size:number) {
  const pieces:Piece[]=[];
  const rock=(x:number,y:number,z:number,w:number,h:number,d:number,angle:number,color:string)=>{
    const geometry=new THREE.IcosahedronGeometry(size,1).scale(w,h,d).rotateY(angle).translate(x*size,y*size,z*size);
    pieces.push({geometry,color,pattern:0});
  };
  rock(-.05,.255,-.025,.39,.34,.31,.28,'#8c8587');
  rock(.235,.15,.04,.24,.19,.22,-.44,'#77777a');
  rock(-.255,.115,.15,.24,.155,.22,.86,'#868386');
  rock(.13,.11,.23,.20,.14,.19,.18,'#969093');
  return coloredMesh(pieces);
}

export function buildingSceneryModel(id: string, size: number, roofColor?: string) {
  const market = id === 'village_market', stall = id === 'prop_market_stall';
  const pavilion = id === 'village_pavilion';
  const open = market || stall || pavilion;
  const pieces: Piece[] = [];
  const block = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, tilt = 0, pattern = 1) =>
    pieces.push({geometry: new THREE.BoxGeometry(w*size,h*size,d*size).rotateZ(tilt).translate(x*size,y*size,z*size),color,pattern});
  const wall = id.includes('stone') ? '#c0ac90' : '#c79766';
  const roof = roofColor ?? (id === 'village_pharmacy' ? '#63804c' : id === 'house_hut' ? '#a48b48' : '#a85538');
  const tileColors=[roof,new THREE.Color(roof).lerp(new THREE.Color('#e4c799'),.12).getStyle(),new THREE.Color(roof).multiplyScalar(.86).getStyle()];
  block(.72,market?.02:.07,.63,0,market?.01:.035,0,'#817761');
  if (!open) block(.64,.38,.54,0,.24,0,wall,0,id.includes('stone')?2:1);
  if(!open){
    const gable=new THREE.Shape();
    gable.moveTo(-.32,.425);gable.lineTo(.32,.425);gable.lineTo(0,.606);gable.closePath();
    pieces.push({geometry:new THREE.ExtrudeGeometry(gable,{depth:.54,bevelEnabled:false}).translate(0,0,-.27).scale(size,size,size),color:wall,pattern:1});
    for(const z of [-.28,.28]){
      block(.64,.036,.026,0,.426,z,'#795336');
      block(.044,.16,.028,0,.50,z,'#765036');
    }
  }
  for (const x of [-.31,.31]) for (const z of [-.26,.26]) block(.06,.43,.06,x,.24,z,'#684632');
  for (const sign of [-1,1]) {
    block(.40,.07,.68,sign*.18,.52,0,roof,-sign*.47,2);
    for(let row=0;row<7;row++)for(let col=0;col<10;col++){
      const x=.025+row*.052,z=(col-4.5)*.068+(row%2)*.012;
      const y=.52+(.18-x)*Math.tan(.47)+.043;
      block(.073,.014,.065,sign*x,y,z,tileColors[(row*7+col*3)%11===0?2:(row+col)%3===0?1:0],-sign*.47,0);
    }
    for(const z of [-.35,.35])block(.43,.026,.024,sign*.18,.535,z,'#795336',-sign*.47,1);
    if (!open) for (const z of [-.278,.278]) {
      block(.105,.108,.016,sign*.18,.29,z,'#674531');
      block(.074,.074,.021,sign*.18,.29,z*1.02,'#e8c77c',0,0);
      const face=Math.sign(z);
      block(.008,.082,.009,sign*.18,.29,face*.296,'#684632');
      block(.082,.008,.009,sign*.18,.29,face*.296,'#684632');
      for(const shutter of [-1,1])block(.025,.10,.019,sign*.18+shutter*.064,.29,face*.289,id==='village_pharmacy'?'#63804c':'#886c42');
    }
  }
  block(.034,.031,.75,0,.651,0,tileColors[1],0,0);
  if(!open){
    for(const side of [-1,1]){
      block(.019,.26,.028,side*.084,.17,.295,'#795336');
      block(.19,.022,.027,0,.292,.295,'#795336');
      for(const face of [-1,1])block(.19,.018,.026,side*.23,.365,face*.285,'#795336',side*.7);
    }
    block(.22,.025,.085,0,.052,.31,'#9c9987',0,0);
    for(let seam=0;seam<4;seam++)block(.002,.19,.003,(seam-1.5)*.029,.15,.290,'#3f2c22',0,0);
    block(.009,.018,.009,.046,.151,.300,'#c6a159',0,0);
    for(const face of [-1,1]){
      block(.09,.075,.019,0,.518,face*.29,'#53392b');
      for(const x of [-.018,.018])for(const y of [.503,.535])block(.023,.022,.005,x,y,face*.303,'#e8c77c',0,0);
    }
  }
  if (open&&!market) block(.62,.12,.13,0,.16,-.16,'#9b6945');
  else block(.15,.23,.018,0,.155,.279,'#53392b');
  if (id === 'village_pharmacy') {
    for(let i=0;i<7;i++)block(.057,.030,.20,(i-3)*.057,.37,.34,i%2?'#408580':'#69a7a0');
    block(.42,.045,.13,0,.17,.34,'#a36b43');
    for(const [i,color] of ['#d9a047','#dfc99a','#819958'].entries()){
      block(.041,.058,.045,(i-1)*.085,.223,.37,color,0,0);
      block(.046,.013,.049,(i-1)*.085,.257,.37,'#9d7756',0,0);
    }
    block(.10,.13,.03,.24,.31,.35,'#ded09b');
    const signLeaf=new THREE.Shape();signLeaf.moveTo(0,-.036*size);signLeaf.quadraticCurveTo(-.041*size,.012*size,.012*size,.042*size);signLeaf.quadraticCurveTo(.041*size,-.005*size,0,-.036*size);signLeaf.closePath();
    pieces.push({geometry:new THREE.ExtrudeGeometry(signLeaf,{depth:size*.004,bevelEnabled:false}).rotateZ(-.35).translate(.24*size,.31*size,.368*size),color:'#618049',pattern:0});
    block(.004,.063,.005,.24,.31,.374,'#365b34',-.35,0);
    for(let bunch=0;bunch<3;bunch++)for(let sprig=0;sprig<5;sprig++){
      const x=(bunch-1)*.09+(sprig-2)*.009,y=.405-Math.abs(sprig-2)*.008;
      block(.003,.066,.003,x,y,.305,'#795336',(sprig-2)*.12,0);
      pieces.push({geometry:new THREE.SphereGeometry(size*.012,5,3).scale(.60,1.8,.45).rotateZ((sprig-2)*.22).translate(x*size,(y-.024)*size,.31*size),color:['#63804c','#a888bf','#c6b350'][bunch],pattern:0});
    }
    for(const side of [-1,1]){
      block(.12,.06,.09,side*.24,.10,.345,'#956344');
      for(let leaf=0;leaf<5;leaf++){
        const x=side*.24+(leaf-2)*.019;
        block(.012,.042+(leaf%2)*.011,.012,x,.152,.35,'#63804c',leaf*.31,0);
        pieces.push({geometry:new THREE.SphereGeometry(size*.009,5,3).scale(1.3,.55,1).translate(x*size,.179*size,.35*size),color:leaf%2?'#c8a7dd':'#e8e0d0',pattern:0});
      }
    }
  }
  if (id.includes('stone') || id === 'village_pharmacy'){
    block(.105,.29,.10,.17,.61,-.17,'#ab9b83',0,2);
    block(.14,.025,.135,.17,.763,-.17,'#d1bea0',0,0);
    block(.080,.004,.075,.17,.778,-.17,'#3f332b',0,0);
  }
  if(market){
    // Keep furniture at human scale even though the market footprint is much larger.
    const heightScale=.62,floor=.02*size*heightScale;
    const worldBox=(w:number,h:number,d:number,x:number,y:number,z:number,color:string,pattern=1)=>block(w/size,h/size/heightScale,d/size,x/size,y/size/heightScale,z/size,color,0,pattern);
    const booths=[[-5,-4,0],[0,-4,1],[5,-4,2],[-5,4,3],[5,4,4]];
    for(const [x,z,type]of booths){
      const y=floor+1.05;
      worldBox(3.6,.12,1.05,x,y,z,'#a1764c');
      for(const side of [-1,1])worldBox(.13,1,.75,x+side*1.55,floor+.5,z,'#684632');
      worldBox(3.5,.48,.10,x,floor+.72,z+.43,'#795336');
      for(let slat=0;slat<10;slat++)worldBox(.018,.44,.015,x+(slat-4.5)*.34,floor+.72,z+.49,'#53392b');
      for(let tray=0;tray<3;tray++){
        const tx=x+(tray-1)*1.05;
        worldBox(.94,.06,.77,tx,y+.10,z,'#795336');
        for(const edge of [-1,1])worldBox(.035,.20,.77,tx+edge*.46,y+.19,z,'#a1764c');
        for(const edge of [-1,1])worldBox(.94,.20,.035,tx,y+.19,z+edge*.37,'#a1764c');
        if(type===0||type===1||type===4){
          for(let item=0;item<8;item++){
            const px=tx+(item%3-1)*.23,pz=z+(Math.floor(item/3)-1)*.20,py=y+.22;
            const geometry=type===4?new THREE.ConeGeometry(.10,.31,5).rotateZ(.25):new THREE.SphereGeometry(type===1?.075:.12,6,4);
            geometry.translate(px,py/heightScale,pz);pieces.push({geometry,color:type===4?'#63804c':type===1?'#d8bd70':tray%2?'#b56e36':'#a54435',pattern:0});
          }
        }else if(type===3){
          for(let roll=0;roll<3;roll++)pieces.push({geometry:new THREE.CylinderGeometry(.13,.13,.70,8).rotateX(Math.PI/2).translate(tx+(roll-1)*.25,(y+.25)/heightScale,z),color:['#789b9a','#b89476','#c9b78e'][tray],pattern:0});
        }else{
          worldBox(.08,.035,.60,tx,y+.22,z,'#795336');worldBox(.38,.12,.19,tx,y+.25,z-.18,'#7d8799',0);
        }
      }
      // Crates are stacked inside the stall, leaving the centre aisle clear.
      worldBox(.62,.52,.58,x-1.45,floor+.26,z-.9,'#a1764c');
      for(const side of [-1,1])worldBox(.025,.46,.60,x-1.45+side*.28,floor+.26,z-.9,'#53392b');
    }
  }
  const part = coloredMesh(pieces);
  if(market)part.geometry.scale(1,.62,1);
  landmarkOcclusion(part.material);
  const mesh = new THREE.Mesh(part.geometry, part.material);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

/** Mill body and its rotating sails each share one textured mesh. */
export function windmillSceneryModel(height:number){
  const body:Piece[]=[],sails:Piece[]=[];
  const block=(parts:Piece[],w:number,h:number,d:number,x:number,y:number,z:number,color:string,pattern:number)=>
    parts.push({geometry:new THREE.BoxGeometry(w*height,h*height,d*height).translate(x*height,y*height,z*height),color,pattern});
  body.push({geometry:new THREE.CylinderGeometry(height*.20,height*.24,height*.13,8).translate(0,height*.065,0),color:'#84766a',pattern:4});
  body.push({geometry:new THREE.CylinderGeometry(height*.145,height*.20,height*.56,8).rotateY(Math.PI/8).translate(0,height*.40,0),color:'#c9aa77',pattern:2});
  body.push({geometry:new THREE.CylinderGeometry(height*.026,height*.218,height*.22,8).rotateY(Math.PI/8).translate(0,height*.78,0),color:'#9f5939',pattern:2});
  block(body,.112,.18,.031,0,.135,.185,'#4e372b',1);
  block(body,.164,.03,.074,0,.045,.2,'#a89777',4);
  block(body,.12,.043,.026,0,.303,.176,'#774f35',1);
  block(body,.083,.028,.03,0,.305,.192,'#dfad64',3);
  for(let i=0;i<4;i++){
    const start=sails.length;
    block(sails,.031,.39,.031,0,.205,0,'#70432d',1);
    block(sails,.092,.25,.018,.043,.278,.002,i%2?'#d3b77f':'#e5cb91',3);
    for(const y of [.17,.25,.33,.4])block(sails,.094,.012,.02,.04,y,.012,'#a27a4b',1);
    for(const piece of sails.slice(start))piece.geometry.rotateZ(i*Math.PI/2);
  }
  block(sails,.087,.087,.067,0,0,0,'#95714a',1);
  const a=coloredMesh(body),b=coloredMesh(sails),mesh=new THREE.Mesh(a.geometry,a.material);
  landmarkOcclusion(a.material);landmarkOcclusion(b.material);
  const rotor=new THREE.Mesh(b.geometry,b.material);
  rotor.name='windmill-rotor';rotor.position.set(0,height*.665,height*.18);
  mesh.add(rotor);mesh.castShadow=mesh.receiveShadow=rotor.castShadow=true;
  return mesh;
}

/** Site silhouettes fit their existing footprints, leaving puzzle and passage anchors in world space. */
export function stoneLandmarkModel(kind: 'menhir'|'fallen-menhir'|'seeder'|'table'|'bowl'|'mirror'|'moon'|'gate'|'tower'|'wall'|'wall-arch'|'arch'|'beacon'|'cave'|'well'|'old-well'|'temple', size:number, accent='#71918d',sealed=true,element:'water'|'fire'|'snow'|'eye'='water') {
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,x:number,y:number,z:number,color:string,pattern=kind==='gate'||kind==='table'||kind==='moon'||kind==='beacon'?0:size>=6?4:2)=>{
    pieces.push({geometry:geometry.translate(x*size,y*size,z*size),color,pattern});
  };
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,c:string)=>{
    if(!['temple','wall','wall-arch','beacon'].includes(kind)||Math.min(w,h,d)<.02){add(new THREE.BoxGeometry(w*size,h*size,d*size),x,y,z,c);return;}
    const r=Math.min(w,h,d)*.12,shape=new THREE.Shape();
    shape.moveTo((-w/2+r)*size,(-h/2+r)*size);
    shape.lineTo((w/2-r)*size,(-h/2+r)*size);shape.lineTo((w/2-r)*size,(h/2-r)*size);
    shape.lineTo((-w/2+r)*size,(h/2-r)*size);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:(d-2*r)*size,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:r*size,bevelThickness:r*size}).translate(0,0,(-d/2+r)*size);
    add(geometry,x,y,z,c);
  };
  const drum=(top:number,bottom:number,h:number,y:number,color:string,x=0,z=0,sides=8)=>
    add(new THREE.CylinderGeometry(top*size,bottom*size,h*size,sides),x,y,z,color);
  const foot=kind==='gate'?'#536a73':kind==='beacon'?'#677182':'#4e586a',stone=kind==='gate'?'#829ea5':kind==='beacon'?'#868d9c':'#7d8799',edge=kind==='gate'?'#adc2bd':kind==='beacon'?'#a4abb8':'#a9b3c4';
  switch(kind){
    case 'temple': {
      const slate=['#3b4756','#5b6577','#a9b3c4','#7d8799'];
      // The front and center are open for the boss arena and the puzzle route.
      for(let course=0;course<5;course++)for(let col=-4;col<=4;col++){
        if((course===4&&Math.abs(col)>2)||(course>=3&&col===4)||(course>=2&&col===-4))continue;
        if(Math.abs(col)<=1&&course<3)continue;
        box(.087,.051,.13,col*.094+(course%2)*.018,.026+course*.054,-.425,slate[(course+col+8)%4]);
      }
      for(const side of [-1,1]){
        box(.18,.065,.24,side*.37,.034,-.35,foot);
        for(let row=0;row<5;row++){
          add(new THREE.CylinderGeometry(size*.049,size*.052,size*.060,12),side*.39,.091+row*.063,-.33,row%2?stone:slate[1]);
          if(row<3)add(new THREE.CylinderGeometry(size*.045,size*.050,size*.057,12),side*.43,.083+row*.060,-.16,row%2?slate[3]:edge);
        }
        box(.135,.05,.13,side*.39,.398,-.33,edge);
        box(.075,.019,.014,side*.39,.31,-.277,accent);
        for(let i=0;i<4;i++){
          const h=.025+i*.008;
          box(.09,h,.065,side*(.3+i*.045),h/2,-.08+(i%2)*.08,slate[i]);
        }
      }
      for(const side of [-1,1])for(const front of [false,true]){
        const x=side*(front?.43:.39),z=front?-.16:-.33,top=front?.23:.37;
        // Carved flutes follow the cylinder rather than painting a flat stripe across it.
        for(let flute=0;flute<12;flute++){
          const a=flute*Math.PI/6,r=.050;
          const from=new THREE.Vector3((x+Math.sin(a)*r)*size,.11*size,(z+Math.cos(a)*r)*size);
          const to=new THREE.Vector3(from.x,(top-.015)*size,from.z);
          add(new THREE.TubeGeometry(new THREE.LineCurve3(from,to),1,size*.0018,3),0,0,0,'#3d4945',0);
        }
        for(const y of [.112,top-.008])add(new THREE.CylinderGeometry(size*.055,size*.055,size*.012,12),x,y,z,edge,0);
        // The horizontal mud line is common to all four pillars.
        add(new THREE.CylinderGeometry(size*.054,size*.057,size*.092,12),x,.046,z,'#4b4a2e',0);
        for(let strand=0;strand<6;strand++){
          const a=strand*Math.PI/3+side*.2,length=.045+(strand%3)*.025;
          const nodes=Array.from({length:9},(_,i)=>{
            const t=i/8,r=.056+.008*Math.sin(t*Math.PI);
            return new THREE.Vector3((x+Math.sin(a+t*.22)*r)*size,(top-.014-t*length)*size,(z+Math.cos(a+t*.22)*r)*size);
          });
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),10,size*.0022,3),0,0,0,strand%2?'#4a5a2a':'#2e3a1a',0);
          for(let leaf=2;leaf<8;leaf+=2){
            const p=nodes[leaf];
            add(new THREE.SphereGeometry(size*.0065,5,3).scale(.45,1.7,.7).rotateZ((leaf%4?1:-1)*.5).rotateY(a),p.x/size,p.y/size,p.z/size,'#4a5a2a',0);
          }
        }
      }
      const portalTilt=Math.PI/12;
      for(const side of [-1,1]){
        const jamb=new THREE.BoxGeometry(size*.048,size*.16,size*.12).translate(side*.14*size,.08*size,0).rotateZ(portalTilt);
        add(jamb,0,0,-.425,stone,0);
      }
      for(let wedge=0;wedge<9;wedge++){
        const from=wedge*Math.PI/9+.006,to=(wedge+1)*Math.PI/9-.006;
        const shape=new THREE.Shape();shape.moveTo(Math.cos(from)*size*.165,Math.sin(from)*size*.165);
        shape.absarc(0,0,size*.165,from,to,false);shape.lineTo(Math.cos(to)*size*.115,Math.sin(to)*size*.115);shape.absarc(0,0,size*.115,to,from,true);shape.closePath();
        const geometry=new THREE.ExtrudeGeometry(shape,{depth:size*.12,bevelEnabled:true,bevelSize:size*.0015,bevelThickness:size*.0015,bevelSegments:1,curveSegments:3}).translate(0,size*.16,-size*.06).rotateZ(portalTilt);
        add(geometry,0,0,-.425,wedge%3?edge:stone,0);
      }
      const waterSeal=['00000000','01100110','10011001','00000000','01100110','10011001','00000000','00000000'];
      for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(waterSeal[y][x]==='1'){
        const glyph=new THREE.BoxGeometry(size*.0035,size*.0035,size*.002).translate((x-3.5)*size*.004,(.305+(3.5-y)*.004)*size,-size*.063).rotateZ(portalTilt);
        add(glyph,0,0,-.425,accent,0);
      }
      // Half the stone pediment survives; its exposed inner edge is fractured.
      const roof=new THREE.Shape();
      for(const [i,[x,y]]of [[.015,.425],[.035,.475],[.43,.285],[.43,.245],[.15,.375],[.11,.37],[.09,.415],[.06,.395]].entries()){
        if(i===0)roof.moveTo(x*size,y*size);else roof.lineTo(x*size,y*size);
      }
      roof.closePath();
      add(new THREE.ExtrudeGeometry(roof,{depth:size*.15,bevelEnabled:true,bevelSize:size*.0015,bevelThickness:size*.002,bevelSegments:1}).translate(0,0,-size*.075),0,0,-.425,stone,0);
      for(const drop of [0,.014]){
        const from=new THREE.Vector3(size*.05,size*(.453-drop),-size*.502),to=new THREE.Vector3(size*.41,size*(.273-drop),-size*.502);
        add(new THREE.TubeGeometry(new THREE.LineCurve3(from,to),1,size*.002,3),0,0,0,drop?foot:edge,0);
      }
      for(let joint=0;joint<4;joint++){
        const x=.10+joint*.075,y=.475-x*.5;
        const from=new THREE.Vector3(x*size,(y-.008)*size,-size*.502),to=new THREE.Vector3(x*size,(y-.033)*size,-size*.502);
        add(new THREE.TubeGeometry(new THREE.LineCurve3(from,to),1,size*.0015,3),0,0,0,foot,0);
      }
      // Broken roof ribs retain a recognizable triangular pediment, with the
      // center collapsed into the arena rather than a solid box over the gate.
      for(const side of [-1,1])for(let rib=0;rib<3;rib++){
        const x=side*(.25+rib*.055),y=.31-rib*.043;
        add(new THREE.BoxGeometry(size*.12,size*.025,size*.17).rotateZ(-side*.57),x,y,-.40,slate[rib]);
      }
      for(let step=0;step<4;step++)box(.23+step*.045,.018,.052,0,.008+step*.015,-.19-step*.055,slate[step]);
      for(const side of [-1,1]){
        for(let slab=0;slab<3;slab++){
          add(new THREE.BoxGeometry(size*.11,size*.024,size*.14).rotateZ(side*(.22+slab*.18)).rotateY(slab*.31),
            side*(.25+slab*.06),.023+slab*.012,-.22+slab*.06,slate[slab]);
        }
      }
      for(const side of [-1,1]){
        for(let i=0;i<7;i++){
          const h=.28-i*.024;
          box(.013,.033,.011,side*(.39+.015*Math.sin(i)),h,-.273,'#4c6550');
        }
        for(let i=0;i<3;i++){
          box(.012,.029,.009,side*.39,.15+i*.044,-.277,accent);
          box(.034,.009,.009,side*.39,.16+i*.044,-.278,accent);
        }
        add(new THREE.BoxGeometry(size*.065,size*.008,size*.009).rotateZ(side*.7),side*.30,.16,-.356,foot);
      }
      break;
    }
    case 'old-well':
    case 'well': {
      // Eight-pixel motifs from C18: leaf, wave, mountain, flame, snow, eye, star.
      const symbols=[
        ['00001100','00111100','01111010','01110110','01101110','01011100','00111000','01000000'],
        ['00000000','01100110','10011001','00000000','01100110','10011001','00000000','00000000'],
        ['00010000','00101000','01000100','10010010','00101001','01000100','11111111','00000000'],
        ['00010000','00110000','00101000','01001100','11001010','10100010','01100100','00111000'],
        ['10010010','01010100','00111000','11111110','00111000','01010100','10010010','00000000'],
        ['00000000','00111100','01000010','10011001','01011010','00111100','00000000','00000000'],
        ['00010000','00010000','11111110','01111100','00111000','01101100','01000100','00000000']
      ];
      for(const [i,rows] of (kind==='well'?symbols:[]).entries()){
        const angle=i*Math.PI*2/7;
        for(let y=0;y<8;y++)for(let x=0;x<8;x++){
          if(rows[y][x]!=='1')continue;
          const offset=(x-3.5)*.008;
          const pixel=new THREE.BoxGeometry(size*.0075,size*.0075,size*.008).rotateY(angle);
          add(pixel,Math.sin(angle)*.307+Math.cos(angle)*offset,.16+(3.5-y)*.008,
            Math.cos(angle)*.307-Math.sin(angle)*offset,i===0?'#9edf25':'#344944',0);
        }
      }
      const sides=10;
      drum(.31,.34,.055,.028,foot,0,0,sides);
      // Leave the center open so the actual water surface is visible inside.
      for(let row=0;row<3;row++)for(let i=0;i<sides;i++){
        const angle=(i+.5*(row%2))*Math.PI*2/sides;
        const geometry=new THREE.BoxGeometry(size*.169,size*.052,size*.08).rotateY(angle);
        add(geometry,Math.sin(angle)*.257,.08+row*.052,Math.cos(angle)*.257,row===2?edge:i%3?stone:foot);
      }
      break;
    }
    case 'fallen-menhir':
      add(new THREE.CylinderGeometry(size*.125,size*.15,size*.34,7).rotateZ(Math.PI/2),-.18,.14,0,'#7b8795',0);
      add(new THREE.CylinderGeometry(size*.14,size*.115,size*.32,7).rotateZ(Math.PI/2+.10).rotateY(.08),.20,.15,.055,'#a9b3c4',0);
      for(let i=0;i<6;i++)add(new THREE.SphereGeometry(size*.038,6,3).scale(1.2,.35,.7),-.31+i*.11,.265+(i%2)*.006,-.06+i%2*.05,i%2?'#4c6947':'#78845b',0);
      for(let i=0;i<3;i++)add(new THREE.BoxGeometry(size*.045,size*.005,size*.009).rotateY(.45),-.055,.265-i*.021,.02,'#414d5c',0);
      break;
    case 'menhir':
      drum(.145,.21,.16,.075,foot);
      add(new THREE.CylinderGeometry(.13*size,.17*size,.58*size,6).rotateZ(-.10),.025,.36,0,stone);
      add(new THREE.IcosahedronGeometry(.17*size,0).scale(.95,.72,.85),.05,.66,0,edge);
      for(let tuft=0;tuft<8;tuft++){
        const angle=tuft*Math.PI/4,r=.17;
        add(new THREE.SphereGeometry(size*.054,6,4).scale(1,.5,.65),Math.sin(angle)*r,.06+(tuft%3)*.023,Math.cos(angle)*r,tuft%2?'#506d46':'#7d8a5c',0);
      }
      for(const face of [-1,1])for(const [x,y,r]of [[-.045,.27,.017],[.065,.51,.021],[-.03,.59,.013]]){
        add(new THREE.CircleGeometry(size*r,7).rotateY(face<0?Math.PI:0),x,y,face*.162,'#384350',0);
      }
      const fracture=[new THREE.Vector3(-.065*size,.62*size,.17*size),new THREE.Vector3(.01*size,.49*size,.17*size),new THREE.Vector3(.025*size,.39*size,.17*size)];
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fracture),9,size*.002,3),0,0,0,'#46515c',0);
      break;
    case 'seeder':
      const robeProfile=[[.18,.015],[.165,.08],[.13,.25],[.105,.38],[.105,.49],[.13,.565],[.09,.63],[.042,.66]].map(([r,y])=>new THREE.Vector2(r*size,y*size));
      add(new THREE.LatheGeometry(robeProfile,14),0,0,0,stone,0);
      for(let fold=0;fold<14;fold++){
        const angle=fold*Math.PI/7;
        const points=[[.17,.035],[.15,.16],[.119,.29],[.10,.40]].map(([r,y])=>new THREE.Vector3(Math.sin(angle+.06*y)*r*size,y*size,Math.cos(angle+.06*y)*r*size));
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),9,size*.002,3),0,0,0,foot,0);
      }
      for(let row=0;row<2;row++)for(let panel=0;panel<7;panel++){
        const angle=(panel+row*.5)*Math.PI*2/7;
        const leaf=new THREE.Shape();
        leaf.moveTo(0,-size*.11);
        leaf.quadraticCurveTo(-size*.065,0,0,size*.12);
        leaf.quadraticCurveTo(size*.065,0,0,-size*.11);
        const radius=.09+row*.04;
        const panelGeometry=new THREE.ExtrudeGeometry(leaf,{depth:size*.004,bevelEnabled:false})
          .rotateX(-.12).rotateY(angle);
        add(panelGeometry,Math.sin(angle)*radius,.46-row*.18,Math.cos(angle)*radius,panel%2?stone:edge,0);
        const transform=(g:THREE.BufferGeometry)=>g.rotateX(-.12).rotateY(angle);
        for(let vein=0;vein<5;vein++){
          const height=(vein-2)*.035;
          const path=vein===0?[[0,-.085],[0,.085]]:[[0,height],[vein%2?.037:-.037,height+.026]];
          const points=path.map(([x,y])=>new THREE.Vector3(x*size,y*size,size*.0045));
          add(transform(new THREE.TubeGeometry(new THREE.LineCurve3(points[0],points[1]),1,size*.0015,3)),Math.sin(angle)*radius,.46-row*.18,Math.cos(angle)*radius,foot,0);
        }
      }
      for(let vine=0;vine<2;vine++){
        const path=Array.from({length:18},(_,i)=>{
          const t=i/17,angle=t*Math.PI*3+vine*Math.PI;
          return new THREE.Vector3(Math.cos(angle)*.15*size,(.04+t*.24)*size,Math.sin(angle)*.15*size);
        });
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),20,size*.006,4),0,0,0,'#607653',0);
      }
      add(new THREE.SphereGeometry(size*.10,8,6).scale(.82,1.15,.8),0,.73,0,edge,0);
      add(new THREE.SphereGeometry(size*.065,7,5).scale(.8,1,.45),0,.72,.065,stone,0);
      add(new THREE.TorusGeometry(size*.086,size*.011,4,18).scale(.85,1.18,.7),0,.73,.059,foot,0);
      add(new THREE.CylinderGeometry(size*.025,size*.035,size*.22,6).rotateZ(.65),-.12,.53,.04,stone,0);
      box(.09,.04,.07,-.07,.48,.12,edge);
      add(new THREE.CylinderGeometry(size*.03,size*.04,size*.17,6).rotateZ(-.45),.12,.58,.025,stone,0);
      add(new THREE.CylinderGeometry(size*.025,size*.035,size*.22,6).rotateZ(1.40),.31,.045,.13,edge,0);
      for(const side of [-1,1]){
        add(new THREE.SphereGeometry(size*.075,6,3).scale(1,.23,.7),side*.11,.59,-.01,'#6c8156',0);
      }
      break;
    case 'bowl':
      drum(.14,.23,.07,.035,foot,0,0,12);
      add(new THREE.CylinderGeometry(size*.32,size*.21,size*.16,16,1,true),0,.14,0,stone,2);
      add(new THREE.TorusGeometry(size*.32,size*.025,4,24).rotateX(Math.PI/2),0,.22,0,edge,2);
      drum(.205,.205,.018,.069,foot,0,0,16);
      break;
    case 'mirror': {
      // All engraving and highlights use the disc's local plane, including its normal offset.
      drum(.16,.23,.12,.06,'#7d8799',0,0,16);
      drum(.11,.16,.20,.21,'#7d8799',0,0,16);
      for(let flute=0;flute<12;flute++){
        const angle=flute*Math.PI/6;
        add(new THREE.BoxGeometry(size*.009,size*.13,size*.006).rotateY(angle),
          Math.sin(angle)*.135,.20,Math.cos(angle)*.135,'#596777',0);
      }
      const tilt=-Math.PI/6;
      const plane=(u:number,v:number,n=.025)=>new THREE.Vector3(
        u*size,(.40+n*Math.cos(tilt)-v*Math.sin(tilt))*size,
        (v*Math.cos(tilt)+n*Math.sin(tilt))*size);
      add(new THREE.CylinderGeometry(size*.33,size*.33,size*.045,48).rotateX(tilt),0,.40,0,'#0e1418',0);
      const rim=plane(0,0);
      add(new THREE.TorusGeometry(size*.32,size*.009,4,48).rotateX(Math.PI/2+tilt),rim.x/size,rim.y/size,rim.z/size,accent,0);
      const stripe=plane(0,0,.027);
      add(new THREE.BoxGeometry(size*.38,size*.002,size*.006).rotateY(.65).rotateX(tilt),stripe.x/size,stripe.y/size,stripe.z/size,'#e8ffff',0);
      for(let i=0;i<3;i++){
        const angle=i*Math.PI*2/3;
        // Rotate each set of three waves around the rim rather than stacking world-axis marks.
        for(let wave=0;wave<3;wave++){
          const path=Array.from({length:13},(_,j)=>{
            const u=(j-6)*.005;
            const v=.271+wave*.010+Math.sin(j*Math.PI/3)*.004;
            return plane(u*Math.cos(angle)-v*Math.sin(angle),u*Math.sin(angle)+v*Math.cos(angle),.027);
          });
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),12,size*.0018,3),0,0,0,accent,0);
        }
      }
      break;
    }
    case 'table': {
      drum(.18,.26,.12,.06,foot);
      drum(.16,.22,.30,.22,stone,0,0,10);
      drum(.43,.39,.105,.405,stone,0,0,24);
      const top=new THREE.Shape();top.absarc(0,0,size*.36,0,Math.PI*2,false);
      const recesses:{x:number;z:number;r:number}[]=[];
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7,x=Math.cos(angle)*.30,z=Math.sin(angle)*.30;
        const hole=new THREE.Path();hole.absarc(x*size,z*size,size*.022,0,Math.PI*2,true);top.holes.push(hole);
        drum(.022,.022,.003,.460,'#2a3240',x,-z,8);recesses.push({x,z:-z,r:.027});
      }
      for(let i=0;i<3;i++){
        const angle=i*Math.PI*2/3,x=Math.cos(angle)*.10,z=Math.sin(angle)*.10;
        const shape=new THREE.Shape();shape.moveTo(0,.065*size);shape.bezierCurveTo(-.055*size,.005*size,-.05*size,-.045*size,0,-.045*size);shape.bezierCurveTo(.05*size,-.045*size,.055*size,.005*size,0,.065*size);shape.closePath();
        const hole=new THREE.Path();hole.setFromPoints(shape.getPoints(16).map(p=>p.rotateAround(new THREE.Vector2(),-angle).add(new THREE.Vector2(x*size,-z*size))));top.holes.push(hole);
        add(new THREE.ShapeGeometry(shape,8).rotateX(-Math.PI/2).rotateY(-angle),x,.460,z,'#2a3240',0);recesses.push({x,z,r:.067});
      }
      add(new THREE.ExtrudeGeometry(top,{depth:size*.035,bevelEnabled:false,curveSegments:12}).rotateX(-Math.PI/2),0,.4575,0,edge,0);
      const root=(nodes:THREE.Vector3[],radius:number)=>{
        const curve=new THREE.CatmullRomCurve3(nodes),points=curve.getPoints(28);
        for(let j=0;j+1<points.length;j++){
          const mid=points[j].clone().add(points[j+1]).multiplyScalar(.5);
          if(recesses.some(h=>Math.hypot(mid.x/size-h.x,mid.z/size-h.z)<h.r))continue;
          add(new THREE.TubeGeometry(new THREE.LineCurve3(points[j],points[j+1]),1,radius*size,3),0,0,0,accent,0);
        }
      };
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4;
        root([0,.10,.20,.33].map((r,j)=>new THREE.Vector3(Math.cos(angle+j*.10)*r*size,.495*size,Math.sin(angle+j*.10)*r*size)),.0025);
        for(const side of [-1,1])root([[.18,.18],[.24,.18+side*.12],[.31,.18+side*.19]].map(([r,turn])=>new THREE.Vector3(Math.cos(angle+turn)*r*size,.495*size,Math.sin(angle+turn)*r*size)),.0014);
      }
      break;
    }
    case 'moon': {
      for(let step=0;step<7;step++){
        add(new THREE.CylinderGeometry(1,1,size*.025,32).scale((.88-step*.055)*size*.5,1,(.56-step*.04)*size*.5),0,.0125+step*.025,0,step%2?'#d8d2c0':'#f2eee2',0);
      }
      for(let block=0;block<24;block++){
        const from=block*Math.PI/12+.004,to=(block+1)*Math.PI/12-.004;
        const wedge=new THREE.Shape();
        wedge.moveTo(Math.cos(from)*size*.345,Math.sin(from)*size*.345);
        wedge.absarc(0,0,size*.345,from,to,false);
        wedge.lineTo(Math.cos(to)*size*.255,Math.sin(to)*size*.255);
        wedge.absarc(0,0,size*.255,to,from,true);wedge.closePath();
        const stone=new THREE.ExtrudeGeometry(wedge,{depth:size*.106,curveSegments:2,steps:1,bevelEnabled:true,bevelSize:size*.0008,bevelThickness:size*.002,bevelSegments:1});
        add(stone,0,.47,-.053,block%4?'#e8e3d2':'#d8d2c0',0);
      }
      for(const side of [-1,1]){
        box(.09,.025,.10,side*.40,.035,0,'#b0a890');
        drum(.028,.035,.13,.11,'#d8d2c0',side*.40,0,8);
        box(.08,.025,.085,side*.40,.185,0,'#e8e3d2');
        add(new THREE.SphereGeometry(size,8,6).scale(.026,.043,.027),side*.40,.235,0,'#c8c0ac',0);
        add(new THREE.SphereGeometry(size*.020,8,5),side*.40,.282,-.014,'#d8d2c0',0);
        add(new THREE.ConeGeometry(size*.005,size*.041,5).rotateX(-Math.PI/2),side*.40,.281,-.048,'#9e9d91',0);
        for(const wing of [-1,1])add(new THREE.SphereGeometry(size,7,5).scale(.008,.031,.021).rotateZ(wing*.18),side*.40+wing*.024,.235,.004,'#aaa794',0);
        add(new THREE.ConeGeometry(size*.015,size*.05,5).rotateX(.65),side*.40,.208,.027,'#b4b09e',0);
      }
      const crescent=new THREE.Shape();
      crescent.moveTo(.022*size,.05*size);
      crescent.quadraticCurveTo(-.055*size,0,.022*size,-.05*size);
      crescent.quadraticCurveTo(-.008*size,0,.022*size,.05*size);
      add(new THREE.ExtrudeGeometry(crescent,{depth:size*.004,bevelEnabled:false}),0,.77,.058,accent,0);
      break;
    }
    case 'gate':
    case 'arch': {
      const gate=kind==='gate', span=gate?.275:.31, post=gate?.16:.21;
      const height=gate?.55:.57;
      for(const side of [-1,1]){
        box(post*1.45,.11,.34,side*span,.055,0,foot);
        for(let row=0;row<8;row++){
          box(post+(row%2)*.012,height/8,.26-row*.009,side*(span-row*.006),.10+(row+.5)*height/8,0,row%4===0?new THREE.Color(stone).lerp(new THREE.Color(edge),.18).getStyle():stone);
        }
        box(.20,.07,.29,side*(span-.04),height+.10,0,gate?'#b28b58':accent);
      }
      if(gate)for(const side of [-1,1]){
        for(let moss=0;moss<7;moss++){
          const a=moss*Math.PI*2/7,r=.14;
          add(new THREE.SphereGeometry(size*.023,6,3).scale(1.3,.30,.85),side*span+Math.cos(a)*r,.073,Math.sin(a)*r,moss%2?'#526d42':'#788451',0);
        }
        for(const face of [-1,1]){
          const points=[[side*span-.043,.52,face*.111],[side*span-.014,.47,face*.114],[side*span-.019,.41,face*.116],[side*span+.012,.37,face*.117]].map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size));
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),9,size*.0018,3),0,0,0,'#43515d',0);
          for(let chip=0;chip<3;chip++)add(new THREE.CircleGeometry(size*.006,5).rotateY(face<0?Math.PI:0),side*span+(chip-1)*.041,.24+chip*.071,face*.124,'#4e586a',0);
        }
      }
      add(new THREE.BoxGeometry(size*span*2,size*.11,size*.23),0,height+.115,0,gate?'#7a563a':stone,gate?1:0);
      box(.20,.13,.28,0,height+.19,0,gate?'#88633f':accent);
      if(gate)for(const side of [-1,1]){box(.19,.045,.28,side*(span-.04),height+.16,0,'#c5a36e');box(.115,.10,.14,side*span,height+.24,0,'#86603e');}
      if(gate){
        const archPoints=[
          new THREE.Vector3(-span*size,(height+.05)*size,-.10*size),
          new THREE.Vector3(-span*.65*size,(height+.26)*size,-.10*size),
          new THREE.Vector3(0,(height+.33)*size,-.10*size),
          new THREE.Vector3(span*.65*size,(height+.26)*size,-.10*size),
          new THREE.Vector3(span*size,(height+.05)*size,-.10*size)
        ];
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPoints),16,size*.032,6),0,0,0,'#77664b',1);
        for(const side of [-1,1]){
          add(new THREE.CylinderGeometry(size*.016,size*.021,size*.21,5).rotateZ(-side*.65),
            side*span*.82,height+.17,-.11,'#a08b60',1);
        }
      }
      if(gate){
        const motifs={
          water:['00000000','01100110','10011001','00000000','01100110','10011001','00000000','00000000'],
          fire:['00010000','00110000','00101000','01001100','11001010','10100010','01100100','00111000'],
          snow:['10010010','01010100','00111000','11111110','00111000','01010100','10010010','00000000'],
          eye:['00000000','00111100','01000010','10011001','01011010','00111100','00000000','00000000']
        };
        for(const face of [-1,1])for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(motifs[element][y][x]==='1')
          box(.010,.010,.003,(x-3.5)*.011,height+.19+(3.5-y)*.011,face*.142,accent);
        if(!sealed)for(const side of [-1,1]){
          const points=[new THREE.Vector3(side*span*size,(height+.24)*size,-.04*size),new THREE.Vector3(side*(span-.035)*size,(height-.02)*size,.02*size),new THREE.Vector3(side*(span-.06)*size,(height-.16)*size,.04*size)];
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,size*.009,5),0,0,0,'#6a625a',1);
        }
      }
      if(gate&&sealed){
        for(let vine=0;vine<3;vine++){
          const points=Array.from({length:13},(_,i)=>{
            const t=i/12;
            return new THREE.Vector3((t-.5)*span*2*size,
              (.20+vine*.13+Math.sin(t*Math.PI*2+vine)*.055)*size,
              (.04+Math.sin(t*Math.PI+vine)*.05)*size);
          });
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),18,size*.015,5),0,0,0,'#231a1f',1);
          for(let thorn=3;thorn<12;thorn+=4){
            const p=points[thorn];
            add(new THREE.ConeGeometry(size*.011,size*.045,4).rotateZ((thorn%2?.6:-.6)),
              p.x/size,p.y/size+.025,p.z/size,'#5a3a6b',1);
          }
        }
        for(const side of [-1,1]){
          const points=Array.from({length:19},(_,i)=>{
            const h=i/18,angle=h*Math.PI*5;
            return new THREE.Vector3((side*span+Math.cos(angle)*.105)*size,
              (.10+h*.61)*size,Math.sin(angle)*.16*size);
          });
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,size*.018,5),0,0,0,'#231a1f',1);
          for(let thorn=2;thorn<18;thorn+=3){
            const origin=points[thorn],angle=thorn/18*Math.PI*5;
            const spike=new THREE.ConeGeometry(size*.012,size*.055,4);
            spike.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(angle),.3,Math.sin(angle)).normalize()));
            add(spike,origin.x/size+Math.cos(angle)*.022,origin.y/size+.01,origin.z/size+Math.sin(angle)*.022,'#5a3a6b',1);
          }
        }
      }
      if(gate&&sealed)for(const side of [-1,1])for(const eye of [-1,1])for(const face of [-1,1])
        box(.008,.004,.004,side*span+eye*.013,.39,face*.173,'#c8324a');
      for(const side of [-1,1]){
        for(let rune=0;rune<3;rune++)box(.028,.033,.008,side*span,.23+rune*.09,.139,accent);
        box(.22,.035,.37,side*span,.13,0,edge);
        box(.018,.19,.014,side*(span+.07),.36,.14,foot);
      }
      for(let i=-3;i<=3;i++)box(.072,.026,.085,i*.078,.018,.25, i%2?foot:stone);
      break;
    }
    case 'tower':
      for(let row=0;row<20;row++)for(let sector=0;sector<32;sector++){
        const angle=(sector+(row%2)*.5)*Math.PI/16;
        if(row<10&&Math.cos(angle)>-.05&&Math.sin(angle)>-.05)continue;
        // The final two shared treads pass through this broken upper landing.
        if(row>=12&&Math.cos(angle-TOWER_STAIR_END)>Math.cos(.27))continue;
        const doorU=Math.sin(angle-Math.PI/4)*.29,doorY=.020+row*.0355;
        if(Math.cos(angle-Math.PI/4)>0&&Math.abs(doorU)<.145&&doorY<.34+Math.sqrt(.145*.145-doorU*doorU))continue;
        if((row===8||row===9)&&[8,16,24].includes(sector))continue;
        const top=15+Math.floor(3*Math.sin(sector*.95));
        if(row>top)continue;
        const brick=new THREE.BoxGeometry(size*.055,size*.033,size*.10).rotateY(angle);
        add(brick,Math.sin(angle)*.29,.020+row*.0355,Math.cos(angle)*.29,
          (row+sector)%7===0?edge:stone,0);
      }
      const doorAngle=Math.PI/4;
      for(const side of [-1,1]){
        const u=side*.163,n=.31,x=u*Math.cos(doorAngle)+n*Math.sin(doorAngle),z=-u*Math.sin(doorAngle)+n*Math.cos(doorAngle);
        add(new THREE.BoxGeometry(size*.045,size*.32,size*.10).rotateY(doorAngle),x,.18,z,stone,0);
        add(new THREE.BoxGeometry(size*.085,size*.045,size*.14).rotateY(doorAngle),x,.025,z,foot,0);
        add(new THREE.BoxGeometry(size*.065,size*.018,size*.13).rotateY(doorAngle),x,.337,z,edge,0);
      }
      for(let wedge=0;wedge<9;wedge++){
        const from=wedge*Math.PI/9+.006,to=(wedge+1)*Math.PI/9-.006;
        const arch=new THREE.Shape();arch.moveTo(Math.cos(from)*size*.182,Math.sin(from)*size*.182);
        arch.absarc(0,0,size*.182,from,to,false);arch.lineTo(Math.cos(to)*size*.14,Math.sin(to)*size*.14);
        arch.absarc(0,0,size*.14,to,from,true);arch.closePath();
        const geometry=new THREE.ExtrudeGeometry(arch,{depth:size*.10,bevelEnabled:false,curveSegments:2}).translate(0,0,-size*.05).rotateY(doorAngle);
        add(geometry,Math.sin(doorAngle)*.31,.34,Math.cos(doorAngle)*.31,wedge%2?stone:edge,0);
      }
      for(let window=0;window<3;window++){
        const angle=(window+1)*Math.PI/2;
        add(new THREE.BoxGeometry(size*.032,size*.10,size*.003).rotateY(angle),Math.sin(angle)*.248,.34,Math.cos(angle)*.248,'#14181f',0);
        for(const side of [-1,1])add(new THREE.BoxGeometry(size*.006,size*.116,size*.009).rotateY(angle),Math.sin(angle)*.35+Math.cos(angle)*side*.023,.34,Math.cos(angle)*.35-Math.sin(angle)*side*.023,edge,0);
      }
      // Walkable spiral treads are built from TOWER_STEPS by StoryWorld.
      // A tilted fragment hangs from the shattered crown, with exposed masonry on its broken edge.
      for(let row=0;row<3;row++)for(let col=0;col<3-row;col++){
        const fragment=new THREE.BoxGeometry(size*.075,size*.046,size*.07).rotateZ(-.24).rotateY(.6);
        add(fragment,-.19+col*.06-row*.013,.52+row*.048,.19+col*.021,row%2?stone:edge,0);
      }
      for(let strand=0;strand<14;strand++){
        const angle=Math.PI*.72+strand*.075;
        const length=.28+(Math.sin(strand*2.1)+1)*.085;
        const nodes=Array.from({length:18},(_,i)=>{
          const turn=angle+Math.sin(i*.56+strand)*.026;
          return new THREE.Vector3(Math.sin(turn)*size*.347,(.61-i/17*length)*size,Math.cos(turn)*size*.347);
        });
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),22,size*.0018,3),0,0,0,'#254c2d',0);
        for(let leaf=1;leaf<17;leaf++)for(const side of [-1,1]){
          if((leaf+strand+side)%5===0)continue;
          const point=nodes[leaf],turn=angle+(leaf%2?.1:-.1);
          const blade=new THREE.Shape();
          blade.moveTo(0,-.014*size);
          for(const [x,y] of [[-.018,-.006],[-.012,.002],[-.022,.012],[-.008,.010],[0,.029],[.008,.010],[.022,.012],[.012,.002],[.018,-.006],[0,-.014]])blade.lineTo(x*size,y*size);
          const lean=side*.48+Math.sin(leaf+strand)*.16;
          const geometry=new THREE.ExtrudeGeometry(blade,{depth:size*.0012,bevelEnabled:false,curveSegments:1}).rotateZ(lean).rotateY(turn);
          const offset=side*.012;
          const x=point.x/size+Math.cos(turn)*offset+Math.sin(turn)*.006;
          const z=point.z/size-Math.sin(turn)*offset+Math.cos(turn)*.006;
          add(geometry,x,point.y/size,z,(leaf+strand)%3?'#3e9c35':'#0f6538',0);
          const vein=[new THREE.Vector3(0,-.011*size,.0016*size),new THREE.Vector3(0,.018*size,.0016*size)];
          const line=new THREE.TubeGeometry(new THREE.LineCurve3(vein[0],vein[1]),1,size*.0007,3).rotateZ(lean).rotateY(turn);
          add(line,x,point.y/size,z,'#76b64b',0);
        }
      }
      for(let sector=0;sector<16;sector++){
        const angle=sector*Math.PI/8;
        add(new THREE.BoxGeometry(size*.14,size*.045,size*.15).rotateY(angle),
          Math.sin(angle)*.29,.023,Math.cos(angle)*.29,foot);
      }
      for(let i=0;i<9;i++){
        const angle=i*2.4;
        add(new THREE.BoxGeometry(size*.07,size*.035,size*.05).rotateY(angle),
          Math.sin(angle)*.41,.018,Math.cos(angle)*.41,i%2?foot:stone);
      }
      break;
    case 'wall':
    case 'wall-arch': {
      const arch=kind==='wall-arch';
      for(let row=0;row<3;row++)for(let col=0;col<6;col++){
        if(row===2&&(col===0||col===5)||row===1&&col===5)continue;
        if(arch&&col>2&&row>0)continue;
        const x=(col-2.5)*.13+(row%2)*.035,y=.045+row*.091;
        box(.124,.084,.17,x,y,.008*Math.sin(col*3),row%2?stone:edge);
        if((row+col)%3===0)box(.035,.005,.015,x-.019,y+.043,.074,'#526a42');
      }
      if(arch){
        for(let row=0;row<3;row++)box(.12,.087,.19,-.285,.31+row*.09,0,row%2?edge:stone);
        for(let wedge=0;wedge<5;wedge++){
          const angle=Math.PI-wedge*Math.PI/12;
          add(new THREE.BoxGeometry(size*.076,size*.092,size*.18).rotateZ(angle-Math.PI/2),-.065+Math.cos(angle)*.22,.52+Math.sin(angle)*.22,0,wedge%2?stone:edge,0);
        }
      }
      for(let fragment=0;fragment<4;fragment++){
        const x=(fragment-1.5)*.20,z=.17+(fragment%2)*.11;
        add(new THREE.BoxGeometry(size*.09,size*.05,size*.075).rotateY(fragment*.7).rotateZ(.12),x,.025,z,fragment%2?foot:stone,0);
      }
      // Thin inlaid sprout survives on one stone, on both sides of the ruin.
      for(const side of [-1,1]){
        box(.007,.051,.003,-.035,.15,side*.097,accent);
        for(const branch of [-1,1])add(new THREE.BoxGeometry(size*.031,size*.006,size*.003).rotateZ(branch*.65),-.035+branch*.010,.164,side*.097,accent,0);
        for(let moss=0;moss<6;moss++){
          const x=-.31+moss*.043;
          add(new THREE.SphereGeometry(size*.023,5,3).scale(1,.32,.8),x,.274+(moss%2)*.008,side*.065,moss%2?'#4b653b':'#718253',0);
        }
      }
      break;
    }
    case 'beacon': {
      // Individually cut stones retain the circular terraces of the reference.
      const courses=[[.42,.405,.12,0,18],[.33,.315,.16,.12,14],[.25,.235,.08,.28,12]];
      for(const [bottom,top,h,base,count]of courses){
        drum(top*.62,bottom*.62,h,base+h/2,stone,0,0,24);
        for(let tile=0;tile<count;tile++){
          const from=tile*Math.PI*2/count+.005,to=(tile+1)*Math.PI*2/count-.005,inner=top*.60;
          const shape=new THREE.Shape();shape.moveTo(Math.cos(from)*inner*size,Math.sin(from)*inner*size);shape.lineTo(Math.cos(from)*top*size,Math.sin(from)*top*size);shape.absarc(0,0,top*size,from,to,false);shape.lineTo(Math.cos(to)*inner*size,Math.sin(to)*inner*size);shape.absarc(0,0,inner*size,to,from,true);shape.closePath();
          const geometry=new THREE.ExtrudeGeometry(shape,{depth:h*size,bevelEnabled:true,bevelSize:size*.0025,bevelThickness:size*.0025,bevelSegments:1,curveSegments:2}).rotateX(-Math.PI/2),position=geometry.getAttribute('position');
          for(let i=0;i<position.count;i++){
            const t=THREE.MathUtils.clamp(position.getY(i)/(h*size),0,1),f=1+(bottom/top-1)*(1-t);position.setX(i,position.getX(i)*f);position.setZ(i,position.getZ(i)*f);
          }
          geometry.computeVertexNormals();add(geometry,0,base,0,tile%5===0?'#737d8b':tile%3===0?'#9ca4b2':'#868d9c',0);
          // Small chips follow the actual outer edges rather than oversized noise.
          if(tile%3===0){const angle=from+.045;add(new THREE.IcosahedronGeometry(size*.008,0).scale(1,.45,.7),Math.cos(angle)*top,base+h-.003,Math.sin(angle)*top,'#677182',0);}
        }
      }
      for(const [i,cx,cz]of [[0,-.23,-.23],[1,.23,-.23],[2,-.23,.23],[3,.23,.23]]){
        box(.135,.035,.135,cx,.1375,cz,'#737d8b');box(.112,.025,.112,cx,.169,cz,'#a4abb8');
        box(.10,.255,.10,cx,.303,cz,'#868d9c');
        box(.108,.018,.108,cx,.415,cz,'#677182');box(.13,.035,.13,cx,.452,cz,'#a4abb8');
        const glyphs=[
          ['00011000','00011000','10011001','11011011','01111110','00111100','00011000','00011000'],
          ['00010000','00110000','00101000','01001100','11001010','10100010','01100100','00111000'],
          ['00000000','01100110','10011001','00000000','01100110','10011001','00000000','00000000'],
          ['00010000','00101000','01000100','10000010','10101010','10010010','11111110','00000000']
        ];

        for(const face of ['x','z'])for(const sign of [-1,1]){
          const px=cx+(face==='x'?sign*.051:0),pz=cz+(face==='z'?sign*.051:0);
          add(new THREE.BoxGeometry(size*(face==='x'?.002:.077),size*.105,size*(face==='z'?.002:.077)),px,.35,pz,'#677182',0);
          for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(glyphs[i][y][x]==='1'){
            const u=(x-3.5)*.008,v=.35+(3.5-y)*.008;
            const gx=face==='x'?cx+sign*.053:cx+u,gz=face==='z'?cz+sign*.053:cz+u;
            add(new THREE.BoxGeometry(size*(face==='x'?.002:.0075),size*.0075,size*(face==='z'?.002:.0075)),gx,v,gz,'#3b4756',0);
            add(new THREE.BoxGeometry(size*(face==='x'?.0015:.004),size*.004,size*(face==='z'?.0015:.004)),gx+(face==='x'?sign*.001:0),v,gz+(face==='z'?sign*.001:0),'#9ff3ec',0);
          }
        }
        for(let moss=0;moss<9;moss++){
          const angle=moss*2.39996,r=.042+(moss%3)*.009;
          add(new THREE.SphereGeometry(size*.011,5,3).scale(1,.35,.7),cx+Math.cos(angle)*r,.153+(moss%2)*.007,cz+Math.sin(angle)*r,moss%3?'#3e9c35':'#63804c',0);
        }
        const crack=[new THREE.Vector3((cx-.03)*size,.425*size,(cz-.052)*size),new THREE.Vector3((cx-.013)*size,.397*size,(cz-.052)*size),new THREE.Vector3((cx-.024)*size,.385*size,(cz-.052)*size)];
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crack),5,size*.0013,3),0,0,0,'#536071',0);
      }
      for(const [side,offset]of [[-1,-.06],[-1,.06],[1,0]]){
        const points=[[side*.13,.36,-.18+offset],[side*.24,.25,-.26+offset],[side*.38,.11,-.17+offset],[side*.46,.012,.01+offset]].map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size)),curve=new THREE.CatmullRomCurve3(points);
        const root=new THREE.TubeGeometry(curve,24,size*.022,7),position=root.getAttribute('position');
        for(let ring=0;ring<=24;ring++){const t=ring/24,c=curve.getPointAt(t),taper=1-t*.65;for(let face=0;face<=7;face++){const i=ring*8+face;position.setXYZ(i,c.x+(position.getX(i)-c.x)*taper,c.y+(position.getY(i)-c.y)*taper,c.z+(position.getZ(i)-c.z)*taper);}}
        root.computeVertexNormals();add(root,0,0,0,'#6a5a48',1);
        for(const shift of [-.009,0,.009]){
          const grain=points.map(p=>p.clone().add(new THREE.Vector3(shift*size,size*.014,0)));
          add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(grain),16,size*.0013,3),0,0,0,shift===0?'#8a7a64':'#4a3e32',1);
        }
        const fork=[points[2],points[2].clone().add(new THREE.Vector3(side*.05*size,-.045*size,.06*size)),points[3].clone().add(new THREE.Vector3(side*.04*size,0,.07*size))];
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fork),10,size*.007,4),0,0,0,'#6a5a48',1);
      }
      const bowlStart=pieces.length;
      for(let leg=0;leg<3;leg++){
        const angle=leg*Math.PI*2/3;
        const point=(r:number,y:number)=>new THREE.Vector3(Math.sin(angle)*r*size,y*size,Math.cos(angle)*r*size);
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([point(.19,.365),point(.17,.38),point(.125,.405),point(.15,.433)]),12,size*.014,7),0,0,0,'#4f8f7a',0);
        add(new THREE.SphereGeometry(size*.027,8,4).scale(1,.22,.65).rotateY(angle),Math.sin(angle)*.19,.365,Math.cos(angle)*.19,'#b07a3a',0);
      }
      const profile=[[0,.414],[.16,.414],[.19,.432],[.24,.535],[.244,.548],[.236,.557],[.225,.545],[.21,.490],[.15,.430],[0,.430]].map(([r,y])=>new THREE.Vector2(r*size,y*size));
      add(new THREE.LatheGeometry(profile,32),0,0,0,'#4f8f7a',0);
      drum(.15,.15,.003,.431,'#1f2a28',0,0,24);
      for(const [r,y,tube,color]of [[.239,.549,.008,'#b07a3a'],[.236,.557,.003,'#d49a4a'],[.174,.427,.004,'#b07a3a']] as const)add(new THREE.TorusGeometry(size*r,size*tube,5,40).rotateX(Math.PI/2),0,y,0,color as string,0);
      for(let rivet=0;rivet<12;rivet++){const angle=rivet*Math.PI/6;add(new THREE.SphereGeometry(size*.0035,5,3),Math.sin(angle)*.233,.532,Math.cos(angle)*.233,'#b07a3a',0);}
      const bowlEnd=pieces.length;
      // Carved root friezes wrap the sloped stone faces and the exposed terraces.
      const carving=(nodes:THREE.Vector3[],radius=.0017)=>{
        const curve=new THREE.CatmullRomCurve3(nodes);
        add(new THREE.TubeGeometry(curve,Math.max(6,nodes.length*2),size*radius,3),0,0,0,'#445767',0);
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes.map(p=>p.clone().add(new THREE.Vector3(0,size*.0012,0)))),Math.max(6,nodes.length*2),size*radius*.40,3),0,0,0,'#72c9c1',0);
      };
      for(const [bottom,top,h,base,count]of courses){
        const point=(angle:number,t:number)=>new THREE.Vector3(Math.sin(angle)*(bottom+(top-bottom)*t+.0015)*size,(base+t*h)*size,Math.cos(angle)*(bottom+(top-bottom)*t+.0015)*size);
        for(let motif=0;motif<count;motif++){
          const a=(motif+.5)*Math.PI*2/count;
          carving([point(a,.19),point(a+.018,.40),point(a,.69),point(a-.018,.84)]);
          for(const sign of [-1,1])carving([point(a+.01,.42),point(a+sign*.045,.55),point(a+sign*.075,.72)],.0013);
        }
      }
      for(const [radius,y,count]of [[.37,.123,18],[.282,.283,14],[.213,.364,12]]){
        carving(Array.from({length:65},(_,i)=>{const a=i*Math.PI/32;return new THREE.Vector3(Math.sin(a)*radius*size,y*size,Math.cos(a)*radius*size);}));
        for(let leaf=0;leaf<count;leaf++){
          const angle=leaf*Math.PI*2/count;
          carving([[-.026,-.008],[0,.008],[.026,-.008]].map(([turn,offset])=>new THREE.Vector3(Math.sin(angle+turn)*(radius+offset)*size,y*size,Math.cos(angle+turn)*(radius+offset)*size)),.0013);
        }
      }
      const bowlOrnamentStart=pieces.length;
      for(let leaf=0;leaf<12;leaf++){
        const a=leaf*Math.PI/6;
        const nodes=[[-.026,.478],[0,.507],[.026,.478],[0,.463],[-.026,.478]].map(([turn,y])=>{const r=.19+(y-.432)/.103*.05+.002;return new THREE.Vector3(Math.sin(a+turn)*r*size,y*size,Math.cos(a+turn)*r*size);});
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),12,size*.0018,3),0,0,0,'#b07a3a',0);
      }
      // Keep the fire height; narrow only the bowl, its rim, ornament and tripod.
      for(const piece of [...pieces.slice(bowlStart,bowlEnd),...pieces.slice(bowlOrnamentStart)])piece.geometry.scale(.84,1,.84);
      // Uneven losses on exposed stone edges; keep the rune panels readable.
      const agedStone=new Set(['#868d9c','#737d8b','#9ca4b2','#a4abb8']);
      for(const piece of pieces){
        if(!agedStone.has(piece.color))continue;
        const geometry=piece.geometry;geometry.computeBoundingBox();const box=geometry.boundingBox!,p=geometry.getAttribute('position'),normal=geometry.getAttribute('normal');
        const half=box.getSize(new THREE.Vector3()).multiplyScalar(.5),centre=box.getCenter(new THREE.Vector3());
        for(let vertex=0;vertex<p.count;vertex++){
          const x=p.getX(vertex),y=p.getY(vertex),z=p.getZ(vertex);
          const nearEdges=[Math.abs(x-centre.x)/Math.max(.0001,half.x),Math.abs(y-centre.y)/Math.max(.0001,half.y),Math.abs(z-centre.z)/Math.max(.0001,half.z)].filter(v=>v>.82).length;
          if(nearEdges<2)continue;
          const seed=Math.sin(Math.round(x/size*193)*12.9898+Math.round(y/size*193)*78.233+Math.round(z/size*193)*37.719)*43758.5453,chip=seed-Math.floor(seed);
          const loss=size*(.0005+(chip>.72?(chip-.72)*.015:0));
          p.setXYZ(vertex,x-normal.getX(vertex)*loss,y-normal.getY(vertex)*loss,z-normal.getZ(vertex)*loss);
        }
        geometry.computeVertexNormals();
      }
      for(const [bottom,top,h,base,count]of courses)for(let crack=0;crack<4;crack++){
        const a=(crack+.37)*Math.PI/2+base*2;
        const point=(turn:number,t:number)=>{const r=bottom+(top-bottom)*t+.002;return new THREE.Vector3(Math.sin(a+turn)*r*size,(base+t*h)*size,Math.cos(a+turn)*r*size);};
        const nodes=[point(-.055,.92),point(-.016,.68),point(-.034,.45),point(.012,.23),point(0,.08)];
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),12,size*.0020,3),0,0,0,'#394440',0);
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([nodes[2],point(.045,.50),point(.075,.38)]),5,size*.0013,3),0,0,0,'#394440',0);
      }
      for(const [i,cx,cz]of [[0,-.23,-.23],[1,.23,-.23],[2,-.23,.23],[3,.23,.23]])for(let patch=0;patch<8;patch++){
        const x=cx-.035+patch%4*.018,y=.186+Math.sin(patch*2.1+i)*.006+Math.floor(patch/4)*.020;
        add(new THREE.CircleGeometry(size*(.006+(patch%3)*.0025),6).rotateY(Math.PI),x,y,cz-.0535,patch%3===0?'#adb08a':patch%2?'#7b8059':'#43523d',0);
      }
      break;
    }
    case 'cave': {
      const blocks = new THREE.Shape();
      blocks.moveTo(-.5,0);blocks.lineTo(-.43,.30);blocks.lineTo(-.29,.54);
      blocks.lineTo(-.12,.64);blocks.lineTo(.24,.60);blocks.lineTo(.40,.41);
      blocks.lineTo(.5,0);blocks.lineTo(.20,0);blocks.lineTo(.17,.26);
      blocks.lineTo(.09,.35);blocks.lineTo(-.09,.35);blocks.lineTo(-.17,.26);
      blocks.lineTo(-.20,0);blocks.closePath();
      const arch = new THREE.ExtrudeGeometry(blocks,{depth:.43,bevelEnabled:true,bevelSize:.012,bevelThickness:.015,bevelSegments:1}).scale(size,size,size);
      add(arch,0,0,-.37,accent==='#6d638e'?'#8a8e98':accent,0);
      box(.4,.36,.035,0,.18,-.34,'#202929');
      add(new THREE.BoxGeometry(size*.39,size*.015,size*.44),0,.008,-.12,'#5a5e68',0);
      for(const [x,y,z,scale] of [[-.36,.13,.06,.13],[.37,.16,.09,.15],[-.27,.43,-.01,.09],[.14,.55,-.08,.08]]){
        add(new THREE.IcosahedronGeometry(scale*size,0).scale(1,.77,.92),x,y,z,edge,0);
      }
      break;
    }
  }
  const {geometry,material}=coloredMesh(pieces);
  const mesh=new THREE.Mesh(geometry,material);
  if(kind==='cave'&&accent==='#6d638e'){
    for(const [x,y,z,lean]of [[-.33,.10,.10,-.23],[.32,.06,.12,.26],[.05,.49,-.02,.14]]){
      const cluster=lamCrystalClusterModel(size*.21,'s','violet');
      cluster.position.set(x*size,y*size,z*size);cluster.rotation.z=lean;mesh.add(cluster);
    }
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(size*.36,size*.40),new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec2 glowUv;void main(){glowUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'varying vec2 glowUv;void main(){float r=floor(length(glowUv-.5)*24.0)/24.0;float a=.4*pow(1.0-smoothstep(.16,.50,r),2.0);gl_FragColor=vec4(.35,.90,.84,a);}'
    }));
    glow.rotation.x=-Math.PI/2;glow.position.set(0,size*.017,size*-.10);glow.userData={card:true,ownedMaterial:true};mesh.add(glow);
  }
  if(kind==='bowl'||kind==='beacon'){material.side=THREE.DoubleSide;material.shadowSide=THREE.FrontSide;}
  material.map=landmarkStoneAtlas();
  material.bumpMap=kind==='mirror'?null:material.map;material.bumpScale=.025;
  const glowColor=kind==='well'?'#9edf25':accent;
  material.emissive.set(glowColor);
  material.emissiveIntensity=kind==='well'||kind==='old-well'||kind==='cave'?0:kind==='wall'||kind==='wall-arch'?.3:.45;
  const accentColor=new THREE.Color(glowColor);
  material.onBeforeCompile=shader=>{
    shader.uniforms.landmarkAccent={value:accentColor};
    shader.uniforms.landmarkTime=landmarkEffectTime;
    if(kind==='moon'){
      shader.uniforms.landmarkNight=landmarkNight;
      shader.fragmentShader='uniform float landmarkNight;\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>','totalEmissiveRadiance+=vColor.rgb*landmarkNight*.08;\n#include <lights_fragment_begin>');
    }
    shader.fragmentShader='uniform vec3 landmarkAccent; uniform float landmarkTime;\n'+shader.fragmentShader;
    if(kind==='mirror')shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.92,.12,1.0-step(.02,max(vColor.r,max(vColor.g,vColor.b))));');
    if(kind==='mirror')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n float discMask=1.0-step(.02,max(vColor.r,max(vColor.g,vColor.b)));vec2 discUv=vec2(vMapUv.x,fract(vMapUv.y*5.0));float rippleFrame=mod(floor(landmarkTime*2.0),4.0);vec3 skyTone=mix(vec3(.014,.023,.030),vec3(.042,.102,.195),step(.55,discUv.y+rippleFrame*.004));diffuseColor.rgb=mix(diffuseColor.rgb,skyTone,discMask);');
    if(kind==='beacon'){
      shader.uniforms.landmarkNight=landmarkNight;
      shader.fragmentShader='uniform float landmarkNight;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',
        'float beaconRune=step(vColor.r+.15,vColor.g)*step(vColor.r+.15,vColor.b);totalEmissiveRadiance+=vec3(.35,.90,.84)*beaconRune*(.3+.7*landmarkNight);\n#include <lights_fragment_begin>');
      shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n float bronzeMask=max(1.0-step(.02,distance(vColor.rgb,vec3(.078,.275,.195))),max(1.0-step(.02,distance(vColor.rgb,vec3(.434,.195,.042))),1.0-step(.02,distance(vColor.rgb,vec3(.658,.323,.068)))));roughnessFactor=mix(roughnessFactor,.68,bronzeMask);');
      shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=.22*bronzeMask;');
    }
    if(kind==='gate')shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',
      'totalEmissiveRadiance+=vec3(.55,.015,.04)*step(.45,vColor.r)*(1.0-step(.06,vColor.g))*.5*(.6+.4*step(0.0,sin(landmarkTime*3.14159)));\n#include <lights_fragment_begin>');
    if(kind==='temple'||kind==='gate')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb,0.55);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float runeMask = 1.0 - smoothstep(0.025, 0.12, distance(vColor.rgb, landmarkAccent)); totalEmissiveRadiance *= runeMask * (0.65 + 0.35 * floor((0.5 + 0.5 * sin(landmarkTime * 1.7)) * 4.0) / 4.0);'.replace('\\n','\n'));
  };
  material.customProgramCacheKey=()=> 'landmark-accent-glow-v7-'+kind;
  if(kind==='beacon')ageBeaconSurface(material,size);
  if(kind==='tower'||kind==='temple'||kind==='cave'||kind==='gate')landmarkOcclusion(material);
  if(kind==='moon'){
    const inlays:Piece[]=[];
    for(const face of [-1,1])for(let constellation=0;constellation<8;constellation++){
      const points=Array.from({length:4},(_,star)=>{
        const angle=constellation*Math.PI/4+(star-1.5)*.045,r=.30+(star%2?.010:-.010);
        return new THREE.Vector3(Math.sin(angle)*size*r,(.47+Math.cos(angle)*r)*size,face*size*.057);
      });
      for(let i=0;i<points.length;i++){
        const p=points[i];inlays.push({geometry:new THREE.OctahedronGeometry(size*.0045,0).translate(p.x,p.y,p.z),color:'#e8f0f8',pattern:0});
        if(i>0)inlays.push({geometry:new THREE.TubeGeometry(new THREE.LineCurve3(points[i-1],p),1,size*.0012,3),color:'#a8b8c8',pattern:0});
      }
    }
    const etched=coloredMesh(inlays);etched.material.emissive.set('#e8f0f8');etched.material.emissiveIntensity=0;
    const stars=new THREE.Mesh(etched.geometry,etched.material);stars.userData={card:true,ownedMaterial:true,lunarEtching:true};mesh.add(stars);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(size*.255,size*.003,4,64),new THREE.MeshBasicMaterial({color:'#fff0a0',transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}));
    halo.position.y=size*.47;halo.userData={card:true,ownedMaterial:true,lunarHalo:true};halo.visible=false;mesh.add(halo);
  }
  if(kind==='temple'){
    const eyes=coloredMesh([-.12,-.10].map(x=>({geometry:new THREE.BoxGeometry(size*.008,size*.006,size*.003).translate(x*size,.105*size,-.351*size),color:'#C8324A',pattern:0})));
    eyes.material.dispose();
    const gaze=new THREE.Mesh(eyes.geometry,new THREE.MeshBasicMaterial({color:'#C8324A',transparent:true,opacity:.5,depthWrite:false}));
    gaze.userData={card:true,ownedMaterial:true,templeCorruption:true};mesh.add(gaze);
    mesh.userData.templeSurface=true;
    // C15: mineral tears, hanging algae and the dormant Water seal are separate
    // surface layers so purification removes corruption without replacing stone.
    const stains:Piece[]=[],algae:Piece[]=[],runes:Piece[]=[];
    const pixel=(list:Piece[],x:number,y:number,z:number,w:number,h:number,c:string)=>
      list.push({geometry:new THREE.BoxGeometry(w*size,h*size,.0015*size).translate(x*size,y*size,z*size),color:c,pattern:0});
    for(const side of [-1,1])for(let strip=0;strip<6;strip++){
      const x=side*.39+(strip-2.5)*.014;
      const top=.37-(strip%3)*.016,length=.06+((strip*7)%5)*.026;
      for(let j=0;j<Math.ceil(length/.008);j++)
        pixel(stains,x+Math.sin(j*.8+strip)*.002,top-j*.008,-.280,.005+(j%3)*.002,.009,j%4?'#2A1A33':'#5A3A6B');
      for(let j=0;j<5+strip%3;j++){
        pixel(algae,x,.25-j*.016,-.283,.004,.018,j%2?'#4A5A2A':'#2E3A1A');
        pixel(algae,x+(j%2?-.005:.005),.25-j*.016,-.284,.009,.004,'#4A5A2A');
      }
    }
    // Three stepped wave lines carved across the arch keystone.
    for(let row=0;row<3;row++)for(let col=0;col<13;col++)
      pixel(runes,-.099+col*.004,.268+row*.008+Math.round(Math.sin(col*Math.PI/4))*.002,-.364,.0045,.0035,'#9FF3EC');
    for(const [list,name] of [[stains,'templeCorruption'],[algae,'templeAlgae'],[runes,'templeWaterRune']] as const){
      const layer=coloredMesh(list),detail=new THREE.Mesh(layer.geometry,layer.material);
      detail.userData={card:true,ownedMaterial:true,[name]:true};
      if(name==='templeWaterRune'){layer.material.emissive.set('#9FF3EC');layer.material.emissiveIntensity=0;layer.material.color.set('#344944');}
      mesh.add(detail);
      if(name!=='templeWaterRune'){
        const rear=detail.clone();rear.geometry=detail.geometry.clone().translate(0,0,-size*.10);
        rear.userData={...detail.userData};mesh.add(rear);
      }
    }
  }
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData={card:true,ownedMaterial:true,wellFrame:kind==='well',templeSurface:kind==='temple',moonFrame:kind==='moon'};
  return mesh;
}

export function ancientTreeModel(size:number, hollow:boolean, awake=false) {
  const atlas=motherTreeAtlas();
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=1)=>pieces.push({geometry,color,pattern:atlas?(pattern===1?9:pattern===0?10:6):pattern});
  const point=(x:number,y:number,z:number)=>new THREE.Vector3(x*size,y*size,z*size);
  const taperedLimb=(path:THREE.Vector3[],width:number,endRatio=.22,segments=20)=>{
    const curve=new THREE.CatmullRomCurve3(path),sides=10;
    const tube=new THREE.TubeGeometry(curve,segments,width*size,sides);
    const positions=tube.attributes.position;
    for(let ring=0;ring<=segments;ring++){
      const t=ring/segments,center=curve.getPointAt(t),taper=1-t*(1-endRatio);
      for(let face=0;face<=sides;face++){
        const index=ring*(sides+1)+face;
        const grain=1+.065*Math.sin(face/sides*Math.PI*6+t*8);
        positions.setXYZ(index,center.x+(positions.getX(index)-center.x)*taper*grain,center.y+(positions.getY(index)-center.y)*taper*grain,center.z+(positions.getZ(index)-center.z)*taper*grain);
      }
    }
    tube.computeVertexNormals();return tube;
  };
  const limb=(path:THREE.Vector3[],width:number,color:string)=>
    add(hollow?new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),7,width*size,5):taperedLimb(path,width),color);
  const bark=hollow?'#8a7a64':awake?'#c8c0b0':'#b8b4a8';
  if(hollow){
    const shell=(inner:boolean)=>{
      const geometry=new THREE.CylinderGeometry(size*(inner?.18:.22),size*(inner?.22:.26),size*.43,24,12,true).translate(0,size*.215,0);
      const positions=geometry.attributes.position,index=geometry.index!,triangles:number[]=[];
      for(let i=0;i<index.count;i+=3){
        const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)];
        const x=ids.reduce((sum,id)=>sum+positions.getX(id),0)/(3*size),y=ids.reduce((sum,id)=>sum+positions.getY(id),0)/(3*size),z=ids.reduce((sum,id)=>sum+positions.getZ(id),0)/(3*size);
        const door=z>.12&&(Math.abs(x)<.095&&y<.14||y>=.14&&x*x+(y-.14)*(y-.14)<.095*.095);
        if(!door)triangles.push(...(inner?[ids[0],ids[2],ids[1]]:ids));
      }
      for(let i=0;i<positions.count;i++)if(positions.getY(i)>size*.40){const angle=Math.atan2(positions.getX(i),positions.getZ(i));positions.setY(i,positions.getY(i)+size*(.025*Math.sin(angle*7)+.018*Math.cos(angle*11)));}
      const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
      geometry.setIndex(triangles);geometry.computeVertexNormals();return geometry;
    };
    add(shell(false),'#8a7a64');add(shell(true),'#4a3e32');
    const rim=new THREE.RingGeometry(size*.18,size*.22,24).rotateX(-Math.PI/2);
    for(let i=0;i<rim.attributes.position.count;i++){
      const positions=rim.attributes.position,angle=Math.atan2(positions.getX(i),positions.getZ(i));
      positions.setY(i,size*(.43+.025*Math.sin(angle*7)+.018*Math.cos(angle*11)));
    }
    rim.computeVertexNormals();add(rim,'#b4a17d');
    add(new THREE.CylinderGeometry(size*.21,size*.21,size*.012,24).translate(0,size*.006,0),'#352e27',0);
    const arch=Array.from({length:17},(_,i)=>{const angle=Math.PI-i/16*Math.PI;return point(Math.cos(angle)*.101,.14+Math.sin(angle)*.101,.246);});
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arch),20,size*.012,6),'#b3a37b');
    for(const side of [-1,1])limb([point(side*.101,0,.246),point(side*.101,.08,.246),point(side*.101,.14,.246)],.012,'#a4946d');
    for(let leaf=0;leaf<9;leaf++){
      const x=(leaf-4)*.020,y=.22-Math.abs(leaf-4)*.010;
      add(new THREE.SphereGeometry(size*.021,6,4).scale(.65,1.9,.25).rotateZ((leaf-4)*.13).translate(x*size,y*size,.255*size),leaf%2?'#9edf25':'#75ab38',0);
    }
    add(new THREE.SphereGeometry(size*.035,8,6).translate(0,size*.14,size*.10),'#ffe8a0',0);
    for(const side of [-1,1]){
      const leaf=new THREE.Shape();
      leaf.moveTo(0,-.08*size);
      leaf.quadraticCurveTo(-.10*size,0,0,.12*size);
      leaf.quadraticCurveTo(.10*size,0,0,-.08*size);
      add(new THREE.ExtrudeGeometry(leaf,{depth:size*.006,bevelEnabled:false}).rotateX(-Math.PI/2)
        .translate(side*.23*size,.25*size,.05*size),'#75934e',0);
      limb([point(side*.12,.12,.02),point(side*.20,.20,.04),point(side*.23,.25,.05)],.009,'#95724b');
    }
    for(let step=0;step<5;step++){
      const angle=-.5+step*.50;
      const x=Math.cos(angle)*.25,z=Math.sin(angle)*.25,y=.03+step*.055;
      add(new THREE.CylinderGeometry(size*.045,size*.035,size*.012,10).scale(1,1,.7).translate(x*size,y*size,z*size),'#c5b28c',0);
      add(new THREE.CylinderGeometry(size*.007,size*.010,size*.035,5).translate(x*size,(y-.02)*size,z*size),'#9b9875',0);
    }
  }else{
    for(let trunk=0;trunk<3;trunk++){
      const path=Array.from({length:11},(_,i)=>{
        const height=i/10,angle=trunk*Math.PI*2/3+height*Math.PI*3;
        const radius=.065+Math.sin(height*Math.PI)*.018;
        return point(Math.cos(angle)*radius,height*.72,Math.sin(angle)*radius);
      });
      add(taperedLimb(path,.062,.52,48),
        trunk===1?(awake?'#b7ad98':'#9a958a'):bark);
      const runeColor=awake?'#a9ffca':'#3a3630';
      const onBark=(height:number,turn=0)=>{
        const angle=trunk*Math.PI*2/3+height*Math.PI*3+turn;
        const radius=.065+Math.sin(height*Math.PI)*.018+.062*(1-height*.48)+.001;
        return point(Math.cos(angle)*radius,height*.72,Math.sin(angle)*radius);
      };
      for(let glyph=0;glyph<10;glyph++){
        const h=.09+glyph*.059;
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([onBark(h),onBark(h+.014),onBark(h+.028)]),4,size*.0018,3),runeColor,0);
        for(const side of [-1,1])add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([onBark(h+.012),onBark(h+.023,side*.045),onBark(h+.029,side*.08)]),3,size*.0016,3),runeColor,0);
      }
    }
  }
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3+.37, x=Math.cos(angle),z=Math.sin(angle);
    if(hollow)limb([point(x*.10,.19,z*.10),point(x*.18,.075,z*.18),point(x*.30,.022,z*.30),point(x*.40,.006,z*.40)],.035,i%2?'#715039':bark);
    if(hollow)limb([point(x*.16,.34,z*.16),point(x*.23,.42,z*.23),point(x*.27,.46+(i%3)*.015,z*.27)],.025,'#6a5a48');
    else limb([point(0,.30,0),point(x*.11,.46,z*.12),point(x*.24,.56,z*.23),point(x*.30,.65,z*.28)],.037,bark);
  }

  if(!hollow){
    for(let arch=0;arch<4;arch++){
      const angle=arch*Math.PI/2+.5;
      const archPoint=(radius:number,height:number,turn:number)=>point(Math.cos(angle+turn)*radius,height,Math.sin(angle+turn)*radius);
      limb([archPoint(.10,.21,0),archPoint(.20,.24,.12),archPoint(.31,.18,.17),archPoint(.40,.015,.20)],
        .026,arch%2?(awake?'#c8c0b0':'#b8b4a8'):(awake?'#a79c85':'#9a958a'));
      limb([archPoint(.28,.19,.16),archPoint(.35,.08,.37),archPoint(.44,.009,.48)],
        .015,awake?'#b7ad98':'#9a958a');
    }
    // Twisted buttresses connect the spreading roots to the higher forks.
    for(let i=0;i<6;i++){
      const angle=i*2.4;
      const nodes=[[.20,.012,0],[.14,.11,.09],[.087,.29,.32],[.069,.48,.56],[.18,.65,.84]];
      limb(nodes.map(([r,h,turn])=>point(r*Math.cos(angle+turn),h,r*Math.sin(angle+turn))),
        .022+i%3*.004,i%2?(awake?'#c8c0b0':'#b8b4a8'):(awake?'#a79c85':'#9a958a'));
    }
    const leafColors=awake?['#c8f08a','#9edf25','#3e9c35','#0f6538']:['#9ab8ae','#7fa89a','#557a6e','#2f4a42'];
    for(let cluster=0;cluster<7;cluster++){
      const angle=cluster*Math.PI/3+.2;
      const cx=cluster===6?0:Math.cos(angle)*.255,cz=cluster===6?0:Math.sin(angle)*.255;
      const cy=cluster===6?.84:.68+(cluster%2)*.055;
      for(let tuft=0;tuft<9;tuft++){
        const turn=tuft*2.39996,r=tuft===8?0:.085;
        const x=cx+Math.cos(turn)*r,z=cz+Math.sin(turn)*r,y=cy+(tuft===8?.065:.025*Math.sin(turn));
        // A compact shaded core supports overlapping leaf sprays instead of a balloon silhouette.
        add(new THREE.SphereGeometry(size,9,5).scale(.073,.052,.065).rotateY(turn).translate(x*size,y*size,z*size),leafColors[tuft===8?0:tuft%3+1],3);
        for(let spray=0;spray<6;spray++){
          const a=turn+spray*Math.PI/3,r=.043+(spray%2)*.013;
          const blade=new THREE.Shape();
          blade.moveTo(0,-.040*size);
          for(const [lx,ly] of [[-.018,-.026],[-.028,-.009],[-.020,.004],[-.027,.019],[-.012,.025],[0,.051],[.012,.025],[.027,.019],[.020,.004],[.028,-.009],[.018,-.026]])blade.lineTo(lx*size,ly*size);
          blade.closePath();
          const leaf=new THREE.ShapeGeometry(blade).rotateX(-Math.PI*(.22+(spray%3)*.10)).rotateY(a).translate((x+Math.cos(a)*r)*size,(y+.020+(spray%2)*.021)*size,(z+Math.sin(a)*r)*size);
          add(leaf,leafColors[(spray+tuft)%3],3);
        }
      }
      if(awake)for(let leaf=0;leaf<4;leaf++){
        const turn=leaf*Math.PI/2+cluster;
        add(new THREE.SphereGeometry(size*.009,5,3).scale(1.9,.35,1).rotateZ(.25).rotateY(turn).translate((cx+Math.cos(turn)*.11)*size,(cy+.06)*size,(cz+Math.sin(turn)*.11)*size),'#72c9c1',0);
      }
    }
    if(awake)for(let i=0;i<40;i++){
      const a=i*2.39996,r=.35*Math.sqrt((i+.5)/40);
      add(new THREE.OctahedronGeometry(size*.0028,0).translate(Math.cos(a)*r*size,(.75+.12*(1-r/.35))*size,Math.sin(a)*r*size),'#a9ffca',0);
    }
    // Subtract a convex arched tunnel from every root/trunk in front of the recess.
    // Clipping interpolates UVs and normals, preserving the bark texture at cut edges.
    const outline=[[-.054,0],[.054,0],[.054,.12],...Array.from({length:9},(_,i)=>{
      const a=i*Math.PI/8;return [Math.cos(a)*.054,.12+Math.sin(a)*.054];
    })];
    type CutVertex={p:THREE.Vector3;n:THREE.Vector3;uv:THREE.Vector2};
    const local=(p:THREE.Vector3)=>({u:(-p.x+p.z)/Math.SQRT2/size,y:p.y/size,d:(-p.x-p.z)/Math.SQRT2/size});
    const planes:((p:THREE.Vector3)=>number)[]=[p=>local(p).d-.065,p=>.40-local(p).d];
    for(let edge=0;edge<outline.length;edge++){
      const [x,y]=outline[edge],[nx,ny]=outline[(edge+1)%outline.length];
      if(Math.hypot(nx-x,ny-y)<1e-6)continue;
      planes.push(p=>{const q=local(p);return (nx-x)*(q.y-y)-(ny-y)*(q.u-x);});
    }
    for(const piece of pieces){
      piece.geometry.computeBoundingBox();
      const bounds=piece.geometry.boundingBox!;
      if(bounds.min.y>size*.175)continue;
      const source=piece.geometry.index?piece.geometry.toNonIndexed():piece.geometry.clone();
      const position=source.attributes.position,normal=source.attributes.normal,uv=source.attributes.uv;
      const result:CutVertex[]=[];
      const emit=(polygon:CutVertex[])=>{for(let i=1;i+1<polygon.length;i++)result.push(polygon[0],polygon[i],polygon[i+1]);};
      const split=(polygon:CutVertex[],distance:(p:THREE.Vector3)=>number,inside:boolean)=>{
        const output:CutVertex[]=[];
        for(let i=0;i<polygon.length;i++){
          const a=polygon[i],b=polygon[(i+1)%polygon.length],da=distance(a.p)*(inside?1:-1),db=distance(b.p)*(inside?1:-1);
          if(da>=0)output.push(a);
          if((da>=0)!==(db>=0)){
            const t=da/(da-db);
            output.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),uv:a.uv.clone().lerp(b.uv,t)});
          }
        }
        return output;
      };
      for(let i=0;i<position.count;i+=3){
        let polygon=Array.from({length:3},(_,j)=>({p:new THREE.Vector3().fromBufferAttribute(position,i+j),n:new THREE.Vector3().fromBufferAttribute(normal,i+j),uv:new THREE.Vector2(uv.getX(i+j),uv.getY(i+j))}));
        for(const plane of planes){
          if(!polygon.length)break;
          emit(split(polygon,plane,false));polygon=split(polygon,plane,true);
        }
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(result.flatMap(v=>v.p.toArray()),3));
      geometry.setAttribute('normal',new THREE.Float32BufferAttribute(result.flatMap(v=>v.n.toArray()),3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(result.flatMap(v=>v.uv.toArray()),2));
      source.dispose();piece.geometry.dispose();piece.geometry=geometry;
    }
    // A recessed root hollow has a solid arched frame, floor and dark rear wall.
    const portal=new THREE.Shape();portal.moveTo(-.082,0);portal.lineTo(-.082,.13);
    portal.absarc(0,.13,.082,Math.PI,0,true);portal.lineTo(.082,0);portal.lineTo(.052,0);portal.lineTo(.052,.12);
    portal.absarc(0,.12,.052,0,Math.PI,false);portal.lineTo(-.052,0);portal.closePath();
    add(new THREE.ExtrudeGeometry(portal,{depth:.075,bevelEnabled:true,bevelSegments:1,bevelSize:.003,bevelThickness:.003}).scale(size,size,size).translate(0,0,size*.11).rotateY(-Math.PI*3/4),bark);
    const back=new THREE.Shape();back.moveTo(-.054,0);back.lineTo(-.054,.12);back.absarc(0,.12,.054,Math.PI,0,true);back.lineTo(.054,0);back.closePath();
    add(new THREE.ShapeGeometry(back,12).scale(size,size,size).translate(0,0,size*.066).rotateY(-Math.PI*3/4),'#151f1b',0);
    add(new THREE.BoxGeometry(size*.105,size*.007,size*.15).translate(0,size*.003,size*.13).rotateY(-Math.PI*3/4),'#687a66',0);
    for(let vine=0;vine<6;vine++){
      const angle=vine*Math.PI/3+.22,r=.30+vine%2*.03;
      const nodes=Array.from({length:13},(_,i)=>{const t=i/12;return point(Math.cos(angle)*r+.009*Math.sin(t*8+vine),.69-t*(.16+vine%3*.025),Math.sin(angle)*r+.008*Math.cos(t*7));});
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),16,size*.002,4),awake?'#a9ffca':'#6a8a80',0);
      for(let leaf=2;leaf<12;leaf+=2){const p=nodes[leaf];add(new THREE.SphereGeometry(size*.007,5,3).scale(1.7,.45,.8).rotateY(angle+leaf).translate(p.x,p.y,p.z),awake?'#a9ffca':'#6a8a80',0);}
    }
    const heart=new THREE.OctahedronGeometry(size*.045,0).scale(.8,1.5,.75)
      .translate(0,size*.095,size*.105).rotateY(-Math.PI*3/4);
    add(heart,awake?'#a9ffca':'#78ada0',0);
  }
  const {geometry,material}=coloredMesh(pieces,atlas);
  if(!hollow){
    material.flatShading=false;
    const heartColor=new THREE.Color(awake?'#a9ffca':'#78ada0');
    material.emissive.copy(heartColor);
    material.emissiveIntensity=awake?.8:.25;
    material.onBeforeCompile=shader=>{
      shader.uniforms.treeHeartColor={value:heartColor};
      shader.uniforms.treeHeartTime=landmarkEffectTime;
      shader.fragmentShader='uniform vec3 treeHeartColor; uniform float treeHeartTime;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        `#include <map_fragment>
        #ifdef USE_MAP
          float neutralBark = step(0.75, vMapUv.y);
          float barkTone = min(1.0, dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) * 1.8);
          // Vertex tint is applied later by color_fragment. Including it here
          // squared the silver bark tint and made the entire trunk muddy green.
          float leafTone = clamp(dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) * 2.6, 0.45, 1.15);
          vec2 grainCell=floor(fract(vMapUv*vec2(3.0,4.0))*vec2(384.0,96.0));
          float grainPhase=grainCell.y*.61+sin(grainCell.x*.027)*.8+sin(grainCell.x*.071)*.25;
          float furrow=1.0-step(.12,abs(sin(grainPhase)));
          float ridge=step(.88,sin(grainPhase+.35));
          float pore=step(.965,fract(sin(dot(grainCell,vec2(12.9898,78.233)))*43758.5453));
          float silverGrain=clamp(.83-furrow*.32+ridge*.13-pore*.09,.42,1.0);
          diffuseColor.rgb = vec3(mix(leafTone, mix(barkTone,silverGrain,.15), neutralBark));
        #endif
        `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= (1.0 - smoothstep(0.02, 0.10, distance(vColor.rgb, treeHeartColor))) * (0.75 + 0.25 * sin(treeHeartTime * 1.3));'.replace('\\n','\n'));
    };
    material.customProgramCacheKey=()=> 'mother-tree-heart-v6';
    landmarkOcclusion(material);
  }else{
    material.side=THREE.DoubleSide;material.emissive.set('#ffe8a0');material.emissiveIntensity=.38;
    material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(.8,vColor.r)*step(.6,vColor.g)*(1.0-step(.6,vColor.b));');};
    material.customProgramCacheKey=()=> 'spirit-hollow-interior-v1';landmarkOcclusion(material);
  }
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData={card:true,ownedMaterial:true};
  return mesh;
}

export function lakeStepstoneModel(radius:number, spectral:boolean) {
  const face = new THREE.CylinderGeometry(radius*.96,radius*.82,.42,12)
    .rotateY(Math.PI/12).translate(0,-.21,0);
  const rim = new THREE.CylinderGeometry(radius*.89,radius*.96,.12,12)
    .rotateY(Math.PI/12).translate(0,-.06,0);
  const {geometry,material} = coloredMesh([
    {geometry:face,color:spectral?'#648a98':'#707c7b',pattern:2},
    {geometry:rim,color:spectral?'#b2d8db':'#9eaca7',pattern:0},
  ]);
  if(spectral){
    material.transparent=true;
    material.opacity=.68;
    material.depthWrite=false;
    material.emissive.set('#416771');
    material.emissiveIntensity=.3;
  }
  const mesh=new THREE.Mesh(geometry,material);
  mesh.userData={card:true,ownedMaterial:true};
  return mesh;
}

export function floatingPlatformModel(variation: number) {
  const depth=1.10+variation*.20,pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=0)=>pieces.push({geometry,color,pattern});
  const rings=[[1.24,-.10],[1.15,-.32],[.79,-depth*.76],[.13,-depth-.18]];
  for(let layer=0;layer<rings.length-1;layer++)for(let side=0;side<4;side++){
    const [r,y]=rings[layer],[nextR,nextY]=rings[layer+1];
    const angle=side*Math.PI/2+Math.PI/4,nextAngle=angle+Math.PI/2;
    const corner=(radius:number,height:number,turn:number)=>[Math.cos(turn)*radius*Math.SQRT2,height,Math.sin(turn)*radius*Math.SQRT2];
    const q=[corner(r,y,angle),corner(r,y,nextAngle),corner(nextR,nextY,nextAngle),corner(nextR,nextY,angle)];
    const face=new THREE.BufferGeometry();face.setAttribute('position',new THREE.Float32BufferAttribute([...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]],3));
    face.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,1,1,0,0,0],2));face.computeVertexNormals();
    add(face,side===1||side===2?(layer===0?'#8a96a8':'#6a7688'):'#4a5468',0);
  }
  add(new THREE.BoxGeometry(2.48,.15,2.48).translate(0,-.075,0),'#8a96a8',0);
  for(let patch=0;patch<18;patch++){
    const angle=patch*2.39996,r=.63+patch%3*.20;
    const x=Math.cos(angle)*r,z=Math.sin(angle)*r;
    for(let blade=0;blade<3;blade++){
      const leaf=new THREE.Shape();leaf.moveTo(-.014,0);leaf.lineTo(.016,0);leaf.lineTo(.016+(blade-1)*.04,.075+(blade%2)*.035);leaf.closePath();
      add(new THREE.ExtrudeGeometry(leaf,{depth:.008,bevelEnabled:false}).rotateY(angle+blade*.8).translate(x+(blade-1)*.022,.005,z),blade===1?'#7ac84a':'#4b8f3d');
    }
    if(patch%3===0){
      add(new THREE.CylinderGeometry(.007,.009,.09,4).translate(x,.047,z),'#4b8f3d');
      for(let petal=0;petal<5;petal++){
        const t=petal*Math.PI*2/5;
        add(new THREE.SphereGeometry(.020,5,3).scale(1.5,.4,1).translate(x+Math.cos(t)*.027,.10,z+Math.sin(t)*.027),patch%2?'#cfdfed':'#a4d6df');
      }
      add(new THREE.BoxGeometry(.014,.011,.014).translate(x,.104,z),'#e8d48a');
    }
  }
  for(let root=0;root<4;root++){
    const a=root*Math.PI/2+variation*.2;
    const path=[new THREE.Vector3(Math.cos(a)*.95,-.23,Math.sin(a)*.95),new THREE.Vector3(Math.cos(a)*.72,-depth*.55,Math.sin(a)*.72),new THREE.Vector3(Math.cos(a)*.54,-depth-.38-root%2*.12,Math.sin(a)*.54)];
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),10,.025,4),'#8e8a80',1);
    for(let moss=0;moss<4;moss++)add(new THREE.SphereGeometry(.052,5,3).scale(1,.60,.6).translate(path[1].x+.032*Math.sin(moss),path[1].y-moss*.073,path[1].z),'#3e9c35');
  }
  for(const [x,z]of [[-.70,.50],[.55,-.65]])add(new THREE.OctahedronGeometry(.15,0).scale(.6,1.4,.6).rotateZ(.3).translate(x,-depth*.55,z),'#9ff3ec');
  for(const side of [-1,1]){
    add(new THREE.BoxGeometry(2.43,.012,.012).translate(0,-.16,side*1.22),'#72c9c1');
    add(new THREE.BoxGeometry(.012,.012,2.43).translate(side*1.22,-.16,0),'#72c9c1');
  }
  const {geometry,material}=coloredMesh(pieces);
  material.emissive.set('#72c9c1');material.emissiveIntensity=.35;
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(vColor.r+.08,vColor.g)*step(vColor.r+.08,vColor.b);');};
  material.customProgramCacheKey=()=> 'floating-root-island-v2';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};
  const dustPieces:Piece[]=Array.from({length:4},(_,i)=>({geometry:new THREE.BoxGeometry(.035,.035,.035).translate((i-1.5)*.6,-depth-.15,(i%2-.5)*.7),color:'#b5d5d6',pattern:0}));
  const dustParts=coloredMesh(dustPieces);dustParts.material.dispose();
  const dustMat=new THREE.MeshBasicMaterial({color:'#b5d5d6',transparent:true,opacity:.55,depthWrite:false});
  dustMat.onBeforeCompile=shader=>{
    shader.uniforms.floatDustTime=landmarkEffectTime;
    shader.vertexShader='uniform float floatDustTime;varying float dustFade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float phase=fract(floatDustTime*.24+floor((position.x+1.5)*4.0)*.23);transformed.y-=phase;dustFade=1.0-phase;');
    shader.fragmentShader='varying float dustFade;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=dustFade;');
  };
  dustMat.customProgramCacheKey=()=> 'floating-root-dust-v1';
  const dust=new THREE.Mesh(dustParts.geometry,dustMat);dust.userData={card:true,ownedMaterial:true};mesh.add(dust);return mesh;
}

/** D01: three, five or seven long hexagonal crystals with hard faces and luminous fissures. */
export function lamCrystalClusterModel(size:number,variant:'s'|'m'|'l'='l',tint:'lam'|'violet'='lam',depleted=false){
  const pieces:Piece[]=[],count=depleted?1:variant==='s'?3:variant==='m'?5:7;
  pieces.push({geometry:new THREE.IcosahedronGeometry(size*.27,1).scale(1,.25,.8).translate(0,size*.06,0),color:'#5b6577',pattern:0});
  for(let shard=0;shard<count;shard++){
    const angle=shard*2.39996,r=shard===0?0:.17;
    const height=depleted?.11:shard===0?.94:.43+shard%3*.12,radius=depleted?.035:shard===0?.075:.050+shard%2*.009;
    const tilt=shard===0?.035:.16+shard%3*.065;
    const rotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.sin(angle),0,-Math.cos(angle)),tilt);
    const origin=new THREE.Vector3(Math.cos(angle)*r*size,size*.04,Math.sin(angle)*r*size);
    const transform=(g:THREE.BufferGeometry)=>g.applyQuaternion(rotation).translate(origin.x,origin.y,origin.z);
    const colors=depleted?['#4f6870','#648b93','#8aa4a8','#72969b','#537b83','#4f6870']:tint==='violet'?['#453966','#5a4db0','#c8b8ff','#8c7be0','#5a4db0','#453966']:['#1f4c4f','#367d7a','#9ff3ec','#72c9c1','#367d7a','#1f4c4f'];
    for(let face=0;face<6;face++){
      const from=face*Math.PI/3,to=(face+1)*Math.PI/3;
      const x1=Math.cos(from)*radius*size,z1=Math.sin(from)*radius*size,x2=Math.cos(to)*radius*size,z2=Math.sin(to)*radius*size;
      const shoulder=height*.77*size,tip=height*size;
      const vertices=[x1,0,z1,x2,0,z2,x2,shoulder,z2,x1,0,z1,x2,shoulder,z2,x1,shoulder,z1,x1,shoulder,z1,x2,shoulder,z2,0,tip,0];
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,.77,0,0,1,.77,0,.77,0,.77,1,.77,.5,1],2));
      geometry.computeVertexNormals();
      // Reverse the winding: the ordered hexagon is clockwise when seen from outside its side.
      const index=Array.from({length:9},(_,i)=>Math.floor(i/3)*3+[0,2,1][i%3]);geometry.setIndex(index);geometry.computeVertexNormals();
      pieces.push({geometry:transform(geometry),color:colors[face],pattern:0});
      if(face===3){
        const edge=new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(x1,size*.10,z1),new THREE.Vector3(x1,shoulder*.94,z1)),1,size*.0013,3);
        pieces.push({geometry:transform(edge),color:'#e8ffff',pattern:0});
      }
      if(face===2||face===3)for(let crack=0;crack<(shard===0?3:2);crack++){
        const nodes=Array.from({length:5},(_,j)=>{
          const u=.25+crack*.19+Math.sin(j*2.3+crack)*.08;
          return new THREE.Vector3(x1+(x2-x1)*u,(height*(.19+crack*.18+j*.023))*size,z1+(z2-z1)*u).add(new THREE.Vector3(Math.cos((from+to)/2),0,Math.sin((from+to)/2)).multiplyScalar(size*.0009));
        });
        pieces.push({geometry:transform(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),6,size*.0011,3)),color:'#ffffff',pattern:0});
      }
    }
  }
  const {geometry,material}=coloredMesh(pieces);material.roughness=.30;material.emissive.set('#ffffff');material.emissiveIntensity=depleted?.12:1;
  material.onBeforeCompile=shader=>{
    shader.uniforms.lamCrystalTime=landmarkEffectTime;
    shader.fragmentShader='uniform float lamCrystalTime;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(1.0,.30,step(vColor.r+.02,vColor.g));');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float crystalMask=max(max(step(vColor.r+.02,vColor.g)*step(vColor.r+.02,vColor.b),step(vColor.r+.1,vColor.b)*step(vColor.g+.1,vColor.b)),step(.95,min(vColor.r,min(vColor.g,vColor.b))));totalEmissiveRadiance*=vColor.rgb*crystalMask*(.7+.2*sin(lamCrystalTime*2.0943951));');
  };
  material.customProgramCacheKey=()=> 'lam-crystal-cluster-v4';const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** C25: bronze scope, three splayed legs and a single bright lens glint. */
export function summitTelescopeModel(size:number) {
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  const cylinder=(radius:number,length:number,color:string,x:number,y:number,z:number,tilt=0)=>
    add(new THREE.CylinderGeometry(radius*size,radius*size,length*size,12).rotateX(tilt).translate(x*size,y*size,z*size),color);
  for(let leg=0;leg<3;leg++){
    const angle=leg*Math.PI*2/3+.35;
    const foot=new THREE.Vector3(Math.sin(angle)*size*.21,size*.025,Math.cos(angle)*size*.21);
    const hub=new THREE.Vector3(Math.sin(angle)*size*.035,size*.285,Math.cos(angle)*size*.035);
    add(new THREE.TubeGeometry(new THREE.LineCurve3(foot,hub),1,size*.017,6),leg===1?'#7a4a1a':'#b07a3a');
    add(new THREE.CylinderGeometry(size*.028,size*.036,size*.015,8).translate(foot.x,size*.012,foot.z),'#5b6577');
    add(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0,size*.16,0),foot.clone().lerp(hub,.35)),1,size*.006,4),'#7a4a1a');
  }
  cylinder(.055,.045,'#4f8f7a',0,.29,0);
  for(const side of [-1,1])add(new THREE.BoxGeometry(size*.018,size*.10,size*.028).translate(side*size*.07,size*.34,0),'#b07a3a');
  add(new THREE.CylinderGeometry(size*.022,size*.022,size*.18,10).rotateZ(Math.PI/2).translate(0,size*.36,0),'#d49a4a');
  const tilt=1.04;
  cylinder(.075,.47,'#b07a3a',0,.40,0,tilt);
  for(const offset of [-.18,.02,.19]){
    const y=.40+Math.cos(tilt)*offset,z=Math.sin(tilt)*offset;
    cylinder(.087,.025,'#d49a4a',0,y,z,tilt);
  }
  const end=.241;
  cylinder(.069,.010,'#9ff3ec',0,.40+Math.cos(tilt)*end,Math.sin(tilt)*end,tilt);
  add(new THREE.TorusGeometry(size*.075,size*.008,4,16).rotateX(tilt-Math.PI/2).translate(0,size*(.40+Math.cos(tilt)*end),size*Math.sin(tilt)*end),'#d49a4a');
  add(new THREE.BoxGeometry(size*.011,size*.011,size*.011).translate(-size*.025,size*(.40+Math.cos(tilt)*(end+.012)+.020),size*Math.sin(tilt)*(end+.012)),'#e8ffff');
  cylinder(.039,.09,'#7a4a1a',0,.40-Math.cos(tilt)*.25,-Math.sin(tilt)*.25,tilt);
  for(const side of [-1,1])cylinder(.018,.013,'#4f8f7a',side*.081,.36,0);
  const {geometry,material}=coloredMesh(pieces);material.metalness=.55;material.roughness=.43;
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData={card:true,ownedMaterial:true};return mesh;
}

export function observatoryDaisModel(radius=4.7){
  const pieces:Piece[]=[];
  for(let segment=0;segment<24;segment++){
    const a=segment*Math.PI/12+.002,b=(segment+1)*Math.PI/12-.002;
    const tile=new THREE.Shape();tile.moveTo(Math.cos(a)*.8,Math.sin(a)*.8);tile.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);tile.absarc(0,0,radius,a,b,false);tile.lineTo(Math.cos(b)*.8,Math.sin(b)*.8);tile.absarc(0,0,.8,b,a,true);tile.closePath();
    pieces.push({geometry:new THREE.ExtrudeGeometry(tile,{depth:.14,bevelEnabled:false,curveSegments:2}).rotateX(-Math.PI/2),color:segment%4===0?'#a9b3c4':segment%3===0?'#5b6577':'#7d8799',pattern:0});
  }
  pieces.push({geometry:new THREE.CylinderGeometry(.8,.8,.14,24).translate(0,.07,0),color:'#7d8799',pattern:0});
  pieces.push({geometry:new THREE.RingGeometry(3.65,3.72,48).rotateX(-Math.PI/2).translate(0,.145,0),color:'#3b4756',pattern:0});
  pieces.push({geometry:new THREE.RingGeometry(4.22,4.3,48).rotateX(-Math.PI/2).translate(0,.145,0),color:'#a9b3c4',pattern:0});
  const {geometry,material}=coloredMesh(pieces);material.map=landmarkStoneAtlas();material.bumpMap=material.map;material.bumpScale=.012;
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** Rebuild the camp silhouettes with an open tent entrance, wood frames and pixel materials. */
export function campSceneryModel(id:string,size:number){
  const pieces:Piece[]=[];
  const wood='#77553a',cut='#b18a58',cloth='#a88a64',hem='#c4aa80';
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=1)=>pieces.push({geometry,color,pattern});
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:string,tilt=0,pattern=1)=>
    add(new THREE.BoxGeometry(w*size,h*size,d*size).rotateZ(tilt).translate(x*size,y*size,z*size),color,pattern);
  switch(id){
    case 'prop_tent_torn': {
      const half=.39,rise=.47,angle=Math.atan2(rise,half);
      const panel=Math.hypot(half,rise);
      const rope=(points:number[][],radius=.0025,color='#a9936c')=>{
        const path=points.map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size));
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),12,size*radius,3),color,0);
      };
      for(const side of [-1,1]){
        const skin=new THREE.Shape();
        skin.moveTo(-panel/2,-.405);skin.lineTo(panel/2,-.405);skin.lineTo(panel/2,.405);skin.lineTo(-panel/2,.405);skin.closePath();
        const tear=new THREE.Path();
        const cx=side<0?-.07:.06,cz=side<0?-.12:.13;
        for(const [i,[x,z]] of [[-.07,-.07],[.014,-.10],[.081,-.034],[.052,.004],[.073,.075],[-.006,.058],[-.065,.09],[-.042,.007]].entries()){
          if(i===0)tear.moveTo(cx+x,cz+z);else tear.lineTo(cx+x,cz+z);
        }
        tear.closePath();skin.holes.push(tear);
        add(new THREE.ExtrudeGeometry(skin,{depth:.012,bevelEnabled:false}).rotateX(Math.PI/2).rotateZ(-side*angle)
          .translate(side*half*.5,rise*.5,.01).scale(size,size,size),side<0?cloth:'#7a6244',0);
        for(const depth of [-.30,0,.30])box(panel,.016,.019,side*half*.5,rise*.5-.018,depth,wood,-side*angle,1);
        for(const seamZ of [-.27,.28])for(let stitch=0;stitch<15;stitch++){
          const along=(stitch-7)*panel*.061;
          box(.006,.016,.020,side*half*.5+along*Math.cos(angle),rise*.5-side*along*Math.sin(angle)+.009,seamZ,hem,-side*angle,0);
        }
        box(panel,.027,.018,side*half*.5,rise*.5,.422,hem,-side*angle,0);
        box(.022,.028,.82,side*half,.019,.015,wood);
        for(const end of [-1,1]){
          rope([[side*.32,.09,end*.35],[side*.47,.055,end*.43],[side*.57,.012,end*.53]]);
          box(.015,.095,.015,side*.57,.043,end*.53,cut,side*.22);
        }
        // Small stitched patch sits flush on the sloping hide.
        const along=-.19;
        box(.09,.016,.12,side*half*.5+along*Math.cos(angle),rise*.5-side*along*Math.sin(angle)+.009,-.24,'#8d7853',-side*angle,0);
      }
      for(const end of [-1,1])rope([[0,rise,end*.405],[.025,.22,end*.63],[.06,.008,end*.78]],.003);
      for(const z of [-.38,.39])box(.025,rise,.025,0,rise*.5,z,wood);
      box(.045,.045,.86,0,rise,.015,cut);
      const back=new THREE.Shape();
      back.moveTo(-half,0);back.lineTo(half,0);back.lineTo(0,rise);back.closePath();
      add(new THREE.ExtrudeGeometry(back,{depth:.016,bevelEnabled:false}).translate(0,0,-.40).scale(size,size,size),'#86734f',0);
      box(.56,.021,.57,0,.012,-.03,'#887251',0,0);
      break;
    }
    case 'prop_hide_rack':
    case 'furn_drying_rack': {
      for(const side of [-1,1]){
        box(.05,.62,.063,side*.33,.31,0,wood);
        box(.21,.044,.13,side*.33,.025,0,cut);
      }
      box(.82,.056,.058,0,.60,0,cut);
      for(const side of [-1,1])for(let wrap=0;wrap<4;wrap++)box(.078,.009,.082,side*.33,.57+wrap*.013,0,'#bdab7f',0,0);
      if(id==='prop_hide_rack')for(let tie=0;tie<5;tie++){
        const x=(tie-2)*.125;
        const cord=[new THREE.Vector3(x*size,.59*size,.035*size),new THREE.Vector3((x+.012)*size,.51*size,.052*size),new THREE.Vector3((x-.007)*size,.44*size,.038*size)];
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord),6,size*.003,3),'#bdab7f',0);
      }
      if(id!=='prop_hide_rack')for(let i=0;i<5;i++){
        const height=[.24,.36,.40,.35,.27][i];
        box(.10,height,.021,(i-2)*.095,.54-height/2,.034,i%2?'#a47751':'#bb9364',0,0);
      }
      break;
    }
    case 'tower-signal-pyre':
    case 'hunter-cold-hearth':
    case 'furn_campfire': {
      add(new THREE.CylinderGeometry(size*.34,size*.34,size*.03,10).translate(0,size*.016,0),'#494339',2);
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7;
        add(new THREE.IcosahedronGeometry(size*.128,0).scale(1,.63,.90).translate(Math.sin(angle)*size*.34,size*.083,Math.cos(angle)*size*.34),i%2?'#7d7974':'#9b957d',2);
      }
      for(const [index,angle]of (id==='tower-signal-pyre'?[-.6,.72,-.55,.68,.1]:[-.6,.72]).entries()){
        add(new THREE.CylinderGeometry(size*.055,size*.065,size*.5,6).rotateZ(Math.PI/2).rotateY(angle).translate(0,size*(.069+(id==='tower-signal-pyre'?index*.021:0)),0),'#55452f');
      }
      break;
    }
    case 'hunter-broken-bow': {
      const segments=[
        [[-.35,.035,-.18],[-.24,.05,-.02],[-.13,.06,.08],[-.035,.035,.11]],
        [[.08,.035,.15],[.20,.05,.11],[.29,.045,.02],[.37,.035,-.13]]
      ];
      for(const points of segments){
        const path=points.map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size));
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),8,size*.019,5),wood);
      }
      box(.105,.035,.065,-.07,.04,.10,cut,-.18,0);
      const cord=[[-.35,.045,-.18],[-.20,.025,-.13],[.02,.02,-.06]]
        .map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size));
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord),6,size*.004,3),'#c4b792',0);
      break;
    }
    case 'hunter-scarred-trunk': {
      add(new THREE.CylinderGeometry(size*.11,size*.21,size*.62,8).translate(0,size*.31,0),wood);
      add(new THREE.CylinderGeometry(size*.098,size*.098,size*.024,8).translate(0,size*.617,0),cut,0);
      box(.16,.08,.045,.03,.34,.145,'#c19b69',-.23,0);
      box(.11,.023,.04,.049,.353,.17,'#725640',-.23,0);
      for(let scratch=0;scratch<3;scratch++)box(.010,.18,.008,(scratch-1)*.032,.36,-.127,'#c19b69',-.31,0);
      for(const x of [-.24,.24])box(.28,.075,.17,x,.043,0,wood,-Math.sign(x)*.20);
      break;
    }
    case 'furn_chest': {
      box(.78,.37,.48,0,.19,0,wood);
      box(.81,.14,.51,0,.431,0,'#986b44');
      box(.79,.03,.52,0,.35,0,'#554235');
      for(const x of [-.24,.24]){
        box(.052,.5,.53,x,.25,0,'#82776a',0,2);
        box(.067,.06,.55,x,.437,0,'#a39372',0,2);
      }
      box(.115,.11,.025,0,.35,.271,'#cfad66',0,0);
      break;
    }
    default:return null;
  }
  const {geometry,material}=coloredMesh(pieces);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.userData={card:true,ownedMaterial:true};
  mesh.receiveShadow=true;
  return mesh;
}

/** Collapse static construction blocks into one colored draw per site. */
export function batchSceneryBlocks(group:THREE.Group, cube:THREE.BufferGeometry) {
  const blocks=group.children.filter((object):object is THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial> =>
    object instanceof THREE.Mesh&&object.geometry===cube&&object.material instanceof THREE.MeshLambertMaterial&&
    object.visible&&!object.children.length&&!Object.keys(object.userData).length);
  if(blocks.length<10)return;
  const geometry=cube.clone();
  const uv=geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(.5+uv.getX(i)*(patternSize-1))/patternSize,(.5+uv.getY(i)*(patternSize-1))/(patternSize*patternCount));
  }
  const blockMaterial=new THREE.MeshLambertMaterial({map:landmarkStoneAtlas()});
  blockMaterial.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',
      `#include <uv_vertex>
      #ifdef USE_INSTANCING_COLOR
        float stoneRange = max(instanceColor.r, max(instanceColor.g, instanceColor.b)) - min(instanceColor.r, min(instanceColor.g, instanceColor.b));
        if(stoneRange < 0.08) vMapUv.y += 0.8;
      #endif
      `);
  };
  blockMaterial.customProgramCacheKey=()=> 'scenery-block-stone-atlas-v1';
  const batch=new THREE.InstancedMesh(geometry,blockMaterial,blocks.length);
  batch.name='static scenery blocks';
  batch.userData={card:true,ownedMaterial:true,solidSceneryBatch:true};
  blocks.forEach((block,index)=>{
    block.updateMatrix();
    batch.setMatrixAt(index,block.matrix);
    batch.setColorAt(index,block.material.color);
    group.remove(block);
  });
  batch.computeBoundingSphere();
  group.add(batch);
}

export function petrifiedPersonModel(pose:string,size:number){
  const pieces:Piece[]=[],atlas=motherTreeAtlas();
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=9)=>pieces.push({geometry,color,pattern:atlas?pattern:pattern===9?1:0});
  const link=(points:number[][],radius:number,color='#8e8a80')=>{
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size)));
    add(new THREE.TubeGeometry(curve,8,size*radius,6),color);
  };
  const kneeling=pose==='b',paired=pose==='c';
  const heads:THREE.Vector3[]=[];
  for(const side of paired?[-1,1]:[0]){
    const facing=paired?side:1;
    const x=paired?0:side*.11,headY=kneeling?.55:.86,z=paired?side*.075:0;
    link([[x,0,0],[x-.025,.20,z],[x,.43,z],[x,headY-.12,z]],.085);
    // Paired chisel cuts spiral around the lower trunk and merge into the exposed roots.
    for(let channel=0;channel<9;channel++){
      const nodes=Array.from({length:15},(_,i)=>{
        const t=i/14,y=.025+t*(kneeling?.30:.48),turn=channel*Math.PI*2/9+t*2.8;
        return [x-.025*Math.sin(t*Math.PI)+Math.cos(turn)*.086,y,z*t+Math.sin(turn)*.086];
      });
      link(nodes,.0018,'#3a3630');
      link(nodes.map(([px,py,pz])=>[px+.0025,py,pz+.0015]),.0010,'#b8b0a0');
    }
    const headStart=pieces.length;
    add(new THREE.SphereGeometry(size*.075,8,6).scale(.78,1.15,.80).translate(x*size,headY*size,z*size),'#d0c8b8',10);
    add(new THREE.BoxGeometry(size*.018,size*.035,size*.025).translate(x*size,(headY-.005)*size,(z+facing*.063)*size),'#b8b0a0',10);
    add(new THREE.BoxGeometry(size*.032,size*.005,size*.008).translate(x*size,(headY-.043)*size,(z+facing*.056)*size),'#5f5a52',10);
    add(new THREE.BoxGeometry(size*.035,size*.008,size*.006).translate(x*size,(headY-.052)*size,(z+facing*.050)*size),'#b8b0a0',10);
    for(const eye of [-1,1]){
      add(new THREE.BoxGeometry(size*.026,size*.004,size*.005).rotateZ(eye*.12)
        .translate((x+eye*.025)*size,headY*size,(z+facing*.059)*size),'#3a3630',10);
      add(new THREE.BoxGeometry(size*.029,size*.008,size*.005).rotateZ(-eye*.12)
        .translate((x+eye*.026)*size,(headY+.018)*size,(z+facing*.056)*size),'#b8b0a0',10);
    }
    if(kneeling){
      for(const piece of pieces.slice(headStart)){
        piece.geometry.translate(-x*size,-(headY-.10)*size,-z*size).rotateX(.38)
          .translate(x*size,(headY-.10)*size,z*size);
      }
    }
    for(const arm of [-1,1]){
      const shoulder=[x+arm*.075,headY-.17,z];
      const elbow=kneeling?[x+arm*.13,headY-.29,z+.07]:paired?[x+arm*.19,headY-.23,z]:[x+arm*.18,headY-.04,z];
      const hand=kneeling?[x+arm*.04,headY-.20,z+.13]:paired?[x+arm*.23,headY-.16,0]:[x+arm*.22,headY+.13,z+.02];
      link([shoulder,elbow,hand],.025);
      if(!kneeling&&!paired)link([hand,[hand[0]+arm*.06,hand[1]+.07,hand[2]-.03]],.009);
    }
    for(let root=0;root<5;root++){
      const angle=root*Math.PI*2/5;
      link([[x,.14,0],[x+Math.cos(angle)*.12,.04,Math.sin(angle)*.10],
        [x+Math.cos(angle)*.23,.008,Math.sin(angle)*.22]],.019,'#5f5a52');
    }
    const cloak=new THREE.ConeGeometry(size*.13,size*.33,8,1,true).scale(1,1,.65)
      .translate(x*size,(headY-.32)*size,z*size);
    add(cloak,'#8e8a80');
    for(let fold=0;fold<10;fold++){
      const angle=fold*Math.PI/5;
      const nodes=Array.from({length:8},(_,i)=>{
        const t=i/7,r=.13*(1-t)+.005;
        return [x+Math.sin(angle+.10*t)*r,headY-.48+t*.31,z+Math.cos(angle+.10*t)*r*.65];
      });
      link(nodes,.002,'#5f5a52');
    }
    for(const shoulder of [-1,1]){
      const fork=[x+shoulder*.085,headY-.17,z-facing*.025];
      link([fork,[x+shoulder*.12,headY-.05,z-facing*.075],[x+shoulder*.18,headY+.035,z-facing*.08]],.009,'#8e8a80');
      link([[x+shoulder*.12,headY-.05,z-facing*.075],[x+shoulder*.09,headY+.025,z-facing*.13]],.004,'#5f5a52');
    }
    if(kneeling){
      link([[x-.06,.31,z],[x-.11,.13,z+.12],[x-.11,.055,z+.22]],.038,'#b8b0a0');
      link([[x+.06,.31,z],[x+.12,.06,z-.06],[x+.15,.04,z-.18]],.035,'#8e8a80');
    }
    const hairStart=pieces.length;
    for(let hair=0;hair<9;hair++){
      const offset=(hair-4)*.013;
      link([[x+offset,headY+.06,z],[x+offset*.9,headY-.025,z-facing*.045],
        [x+offset*1.2,headY-.14,z-facing*.07]],.006,'#5f5a52');
    }
    if(kneeling)for(const piece of pieces.slice(hairStart)){
      piece.geometry.translate(-x*size,-(headY-.10)*size,-z*size).rotateX(.38).translate(x*size,(headY-.10)*size,z*size);
    }
    heads.push(new THREE.Vector3(x*size,headY*size,(z+facing*.061)*size));
  }
  const canopyY=kneeling?.91:1.10;
  link([[0,kneeling?.32:.66,-.07],[.015,canopyY-.16,-.09],[0,canopyY,-.02]],.025);
  for(let leaf=0;leaf<9;leaf++){
    const angle=leaf*2.4,radius=.09+leaf%3*.055;
    const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
    link([[0,canopyY-.13,-.07],[x,canopyY-.035,z]],.006,'#8e8a80');
    add(new THREE.SphereGeometry(size*.055,6,3).scale(1,.23,.55).rotateY(angle)
      .translate(x*size,(canopyY+.012*Math.sin(leaf))*size,z*size),
      leaf%2?'#a8c8b0':'#6a9a80',6);
    link([[x-Math.cos(angle)*.035,canopyY+.015,z-Math.sin(angle)*.035],[x,canopyY+.02,z],[x+Math.cos(angle)*.035,canopyY+.015,z+Math.sin(angle)*.035]],.0015,'#3a6a50');
  }
  const {geometry,material}=coloredMesh(pieces,atlas);
  const statue=new THREE.Mesh(geometry,material);
  statue.userData={card:true,ownedMaterial:true,solidGarden:true};
  statue.castShadow=statue.receiveShadow=true;
  const eyePieces:Piece[]=[];
  for(const head of heads)for(const side of [-1,1]){
    const eye=new THREE.BoxGeometry(size*.022,size*.005,size*.006).translate(head.x+side*size*.025,head.y,head.z);
    if(kneeling)eye.translate(0,-size*.45,0).rotateX(.38).translate(0,size*.45,0);
    eyePieces.push({geometry:eye,color:'#9ff3ec',pattern:0});
  }
  for(const head of heads){
    const facing=head.z<0?-1:1;
    for(const side of [-1,1]){
      const points=[
        new THREE.Vector3(head.x,head.y-size*.16,head.z+facing*size*.025),
        new THREE.Vector3(head.x+side*size*.035,size*.35,facing*size*.09),
        new THREE.Vector3(head.x+side*size*.055,size*.16,facing*size*.075),
        new THREE.Vector3(head.x+side*size*.11,size*.045,facing*size*.12),
        new THREE.Vector3(head.x+side*size*.20,size*.019,facing*size*.18)
      ];
      eyePieces.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),10,size*.003,3),color:'#9ff3ec',pattern:0});
    }
  }
  const eyes=coloredMesh(eyePieces);
  eyes.material.dispose();
  const glow=new THREE.Mesh(eyes.geometry,new THREE.MeshBasicMaterial({color:'#9ff3ec',transparent:true,opacity:.8}));
  const wake={value:1};glow.userData={card:true,ownedMaterial:true,gardenWake:wake};
  glow.material.onBeforeCompile=shader=>{
    shader.uniforms.gardenWake=wake;
    shader.vertexShader='varying float gardenHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gardenHeight=position.y;');
    shader.fragmentShader='varying float gardenHeight;uniform float gardenWake;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float eyeRegion=step(${(kneeling?.44:.78)*size},gardenHeight);
      float frontier=(1.0-gardenWake)*${(kneeling?.40:.71)*size};
      if(eyeRegion<.5&&gardenHeight<frontier)discard;
      diffuseColor.a*=mix(1.0,max(.08,gardenWake),eyeRegion);
    `);
  };
  glow.material.customProgramCacheKey=()=> 'petrified-wake-v2-'+pose+'-'+size;
  statue.add(glow);
  return statue;
}

export function bridgeGuardianModel(size:number){
  const body:Piece[]=[],head:Piece[]=[];
  const sphere=(parts:Piece[],x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>{
    parts.push({geometry:new THREE.SphereGeometry(size,8,6).scale(w,h,d).translate(x*size,y*size,z*size),color,pattern:0});
  };
  const branch=(parts:Piece[],points:number[][],radius:number,color:string)=>{
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size)));
    parts.push({geometry:new THREE.TubeGeometry(curve,points.length>12?36:8,radius*size,5),color,pattern:0});
  };
  const spiral=(parts:Piece[],side:number,y:number,z:number,radius:number,turns=1.45,x=.17)=>{
    const points=Array.from({length:25},(_,i)=>{const t=i/24,a=t*Math.PI*2*turns,r=radius*(1-t*.88);return [side*x,y+Math.sin(a)*r,z+Math.cos(a)*r];});
    branch(parts,points,.008,'#697184');
    branch(parts,points.map(([x,y,z])=>[x+side*.0025,y+.003,z]),.0035,'#b1b9c8');
  };
  sphere(body,0,.25,-.06,.18,.25,.21,'#8a91a4');
  sphere(body,0,.09,-.10,.23,.09,.22,'#6d798d');
  for(const side of [-1,1]){
    branch(body,[[side*.13,.32,.04],[side*.13,.18,.15],[side*.14,.035,.21]],.045,'#9da7b8');
    sphere(body,side*.14,.035,.23,.06,.035,.07,'#a9b3c4');
    sphere(body,side*.13,.19,.14,.049,.052,.048,'#8a96a8');
    // Seated haunches fold beside the body; the rear feet tuck toward the front.
    sphere(body,side*.18,.15,-.15,.095,.13,.10,'#8a91a4');
    branch(body,[[side*.21,.16,-.14],[side*.225,.065,-.08],[side*.19,.035,.015]],.030,'#7d8799');
    sphere(body,side*.19,.035,.035,.060,.029,.075,'#a9b3c4');
    branch(body,[[side*.24,.13,-.18],[side*.25,.095,-.10],[side*.225,.075,-.055]],.0025,'#465162');
  }
  branch(body,[[0,.10,-.23],[.16,.15,-.30],[.23,.25,-.27],[.14,.28,-.25],[.12,.22,-.25]],.025,'#7c879b');
  sphere(body,-.03,.41,-.12,.14,.025,.12,'#608053');
  for(let tuft=0;tuft<15;tuft++){
    const a=tuft*2.39996,r=.10*Math.sqrt((tuft+.5)/15),x=-.02+Math.cos(a)*r,z=-.12+Math.sin(a)*r;
    sphere(body,x,.42+.014*Math.sin(tuft),z,.025,.013,.019,tuft%3?'#608842':'#92a65d');
  }
  const plinth=new THREE.BoxGeometry(size*.57,size*.06,size*.62).translate(0,size*.005,-size*.025);
  body.push({geometry:plinth,color:'#69778a',pattern:0});
  branch(body,[[-.09,.31,.11],[-.07,.27,.132],[-.04,.25,.145]],.0025,'#4a5669');

  sphere(head,0,.07,.015,.13,.15,.13,'#a9b3c4');
  sphere(head,0,.015,.14,.085,.065,.10,'#b1bac9');
  sphere(head,0,.032,.229,.056,.026,.019,'#69778a');
  branch(head,[[-.068,-.006,.20],[0,-.019,.236],[.068,-.006,.20]],.003,'#465162');
  for(const side of [-1,1]){
    sphere(head,side*.043,.035,.239,.010,.007,.005,'#3b4756');
    branch(head,[[side*.118,.108,.030],[side*.126,.123,.065],[side*.115,.111,.105]],.006,'#69778a');
    branch(head,[[side*.122,.115,.031],[side*.130,.130,.065],[side*.119,.118,.104]],.002,'#b1b9c8');
    sphere(head,side*.151,.12,-.014,.012,.035,.020,'#5b6577');
  }
  for(const side of [-1,1]){
    branch(head,[[side*.075,.16,0],[side*.12,.29,-.025],[side*.10,.39,.015]],.015,'#c2c8d2');
    branch(head,[[side*.12,.28,-.025],[side*.20,.34,-.015]],.009,'#a8b3c2');
    branch(head,[[side*.10,.35,0],[side*.16,.39,.01],[side*.18,.43,.015]],.008,'#a8b3c2');
    branch(head,[[side*.12,.26,-.025],[side*.065,.31,-.035],[side*.05,.35,-.04]],.008,'#a8b3c2');
    sphere(head,side*.145,.11,-.025,.023,.065,.038,'#8e98ab');
    for(let curl=0;curl<4;curl++)spiral(head,side,.13-curl*.052,-.055,.037,1.4,.125+(curl%2)*.008);
    spiral(body,side,.17,-.15,.068,1.55,.20);
    spiral(body,side,.34,.035,.048,1.25,.17);
    for(let toe=0;toe<3;toe++)branch(body,[[side*.14+(toe-1)*.018,.050,.245],[side*.14+(toe-1)*.018,.025,.285]],.0025,'#465162');
  }
  const torso=coloredMesh(body),face=coloredMesh(head);
  torso.material.flatShading=face.material.flatShading=false;
  for(const material of [torso.material,face.material]){material.map=landmarkStoneAtlas();material.bumpMap=material.map;material.bumpScale=.012;}
  const statue=new THREE.Mesh(torso.geometry,torso.material);
  statue.userData={card:true,ownedMaterial:true,bridgeGuardian:true};
  statue.castShadow=statue.receiveShadow=true;
  const skull=new THREE.Mesh(face.geometry,face.material);
  skull.position.set(0,size*.44,size*.065);
  skull.userData={card:true,ownedMaterial:true};
  skull.castShadow=skull.receiveShadow=true;
  statue.add(skull);statue.userData.guardianHead=skull;statue.userData.guardianSize=size;
  const dust=new THREE.Group();
  dust.visible=false;dust.userData.base=size*.64;dust.userData.fall=size*.22;
  for(let i=0;i<3;i++){
    const grain=new THREE.Mesh(new THREE.BoxGeometry(size*.016,size*.016,size*.016),
      new THREE.MeshBasicMaterial({color:'#a9b3c4'}));
    grain.position.set((i-1)*size*.075,i%2*size*.03,size*.14);
    grain.userData={card:true,ownedMaterial:true};
    dust.add(grain);
  }
  statue.add(dust);statue.userData.guardianDust=dust;
  for(const side of [-1,1]){
    const eye=new THREE.Mesh(new THREE.BoxGeometry(size*.013,size*.010,size*.035),
      new THREE.MeshBasicMaterial({color:'#273c3a'}));
    eye.position.set(side*size*.115,size*.08,size*.07);
    eye.userData={card:true,ownedMaterial:true,guardianEye:true};
    skull.add(eye);
  }
  return statue;
}

/** C16: a carved round column with three visible, persistent puzzle states. */
export function purifyPillarModel(size:number,state:'bound'|'free'|'lit'){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=2)=>pieces.push({geometry,color,pattern});
  const cylinder=(top:number,bottom:number,height:number,y:number,color:string,sides=12)=>
    add(new THREE.CylinderGeometry(top*size,bottom*size,height*size,sides).translate(0,y*size,0),color);
  cylinder(.19,.23,.075,.0375,'#5b6577');
  cylinder(.13,.17,.055,.10,'#a9b3c4');
  for(let row=0;row<5;row++)cylinder(.125-row*.003,.128-row*.003,.115,.185+row*.118,row%2?'#7d8799':'#a9b3c4');
  cylinder(.18,.115,.075,.78,'#7d8799');
  add(new THREE.CylinderGeometry(size*.24,size*.15,size*.10,16,1,true).translate(0,size*.865,0),'#a9b3c4');
  add(new THREE.TorusGeometry(size*.24,size*.016,4,24).rotateX(Math.PI/2).translate(0,size*.915,0),'#a9b3c4');
  cylinder(.15,.15,.018,.817,'#3b4756');
  const sprout=['00010000','00010000','01110110','01111110','00111100','00011000','00010000','00010000'];
  for(let face=0;face<4;face++)for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(sprout[y][x]==='1'){
    const angle=face*Math.PI/2;
    add(new THREE.BoxGeometry(size*.014,size*.014,size*.004).translate((x-3.5)*size*.012,(.49+(3.5-y)*.012)*size,.12*size).rotateY(angle),'#2a3240',0);
    add(new THREE.BoxGeometry(size*.009,size*.009,size*.003).translate((x-3.5)*size*.012,(.49+(3.5-y)*.012)*size,.123*size).rotateY(angle),state==='lit'?'#9ff3ec':'#385b52',0);
  }
  const path=Array.from({length:97},(_,i)=>{
    const angle=i/96*Math.PI*6;
    return new THREE.Vector3(Math.cos(angle)*size*.145,(.16+i/96*.53)*size,Math.sin(angle)*size*.145);
  });
  if(state==='bound'){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),96,size*.017,5),'#231a1f',1);
    for(let i=3;i<94;i+=5){
      const angle=i/96*Math.PI*6,p=path[i];
      add(new THREE.ConeGeometry(size*.011,size*.05,4).rotateZ(-Math.PI/2).rotateY(-angle).translate(p.x+Math.cos(angle)*size*.018,p.y,p.z+Math.sin(angle)*size*.018),'#5a3a6b',0);
    }
    for(const x of [-.035,.035])add(new THREE.BoxGeometry(size*.012,size*.006,size*.006).translate(x*size,size*.36,size*.151),'#c8324a',0);
  }else{
    // Charred bands remain visible after the roots burn away.
    const char=path.map(p=>{const r=size*(.129-(p.y/size-.16)*.025);return new THREE.Vector3(p.x/.145/size*r,p.y,p.z/.145/size*r);});
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(char),72,size*.003,3),'#2a2420',0);
  }
  if(state==='lit'){
    cylinder(.19,.19,.012,.867,'#9ff3ec',20);
    for(let i=0;i<3;i++)add(new THREE.ConeGeometry(size*(.045-i*.012),size*(.17-i*.035),5).rotateZ((i-1)*.18).translate((i-1)*size*.035,size*(.97+i*.016),0),i===1?'#e2fff2':'#9ff3ec',0);
  }
  const {geometry,material}=coloredMesh(pieces);
  material.map=landmarkStoneAtlas();material.side=THREE.DoubleSide;
  material.bumpMap=material.map;material.bumpScale=.014;
  material.emissive.set('#ffffff');material.emissiveIntensity=state==='lit'?1:state==='bound'?.6:0;
  material.onBeforeCompile=shader=>{
    shader.uniforms.purifyTime=landmarkEffectTime;
    shader.vertexShader='uniform float purifyTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n if(position.y>'+String(size*.92)+'){float tick=floor(purifyTime*6.0);transformed.x+=sin(tick+position.y*13.0)*'+String(size*.008)+';}');
    shader.fragmentShader='uniform float purifyTime;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float resin=step(vColor.r+.10,vColor.g)*step(vColor.r+.10,vColor.b);
      float core=step(.7,vColor.r)*step(.85,vColor.g)*step(.75,vColor.b);
      float eyes=step(vColor.g+.3,vColor.r)*step(vColor.b+.3,vColor.r);
      totalEmissiveRadiance*=vColor.rgb*max(max(resin,core),eyes*(.55+.45*sin(purifyTime*2.0)));
    `);
  };
  material.customProgramCacheKey=()=> 'purification-pillar-v2';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData={card:true,ownedMaterial:true,purifyState:state};return mesh;
}

/** C22: silver root column and four wooden petals opening in four charge steps. */
export function rootLanternModel(size=1.9){
  const atlas=motherTreeAtlas();
  const build=(open:boolean)=>{
    const pieces:Piece[]=[];
    const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:atlas?9:1});
    for(let stem=0;stem<3;stem++){
      const points=Array.from({length:17},(_,i)=>{const h=i/16,a=stem*Math.PI*2/3+h*3.4;return new THREE.Vector3(Math.cos(a)*size*.055,h*size*.71,Math.sin(a)*size*.055);});
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),20,size*.036,6),stem%2?'#b8b0a0':'#8e8a80');
      const a=stem*Math.PI*2/3;
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a)*size*.22,0,Math.sin(a)*size*.22),new THREE.Vector3(Math.cos(a)*size*.10,size*.035,Math.sin(a)*size*.10),points[3]]),9,size*.029,5),'#8e8a80');
    }
    add(new THREE.SphereGeometry(size*.11,10,5).scale(1,.35,1).translate(0,size*.70,0),'#5f5a52');
    for(let petal=0;petal<4;petal++){
      const leaf=new THREE.Shape();leaf.moveTo(0,0);leaf.bezierCurveTo(-size*.16,size*.13,-size*.13,size*.26,0,size*.35);leaf.bezierCurveTo(size*.13,size*.26,size*.16,size*.13,0,0);
      const angle=petal*Math.PI/2,tilt=open?1.12:.25;
      const transform=(g:THREE.BufferGeometry)=>g.rotateX(tilt).rotateY(angle).translate(0,size*.70,0);
      add(transform(new THREE.ExtrudeGeometry(leaf,{depth:size*.014,bevelEnabled:false,curveSegments:5})),petal%2?'#d0c8b8':'#b8b0a0');
      const vein=new THREE.CatmullRomCurve3([new THREE.Vector3(0,size*.02,size*.018),new THREE.Vector3(0,size*.16,size*.018),new THREE.Vector3(0,size*.31,size*.018)]);
      add(transform(new THREE.TubeGeometry(vein,6,size*.004,3)),'#5f5a52');
      for(let branch=0;branch<4;branch++)for(const side of [-1,1]){
        const y=size*(.065+branch*.052),reach=size*(.075-branch*.011);
        const grain=new THREE.CatmullRomCurve3([new THREE.Vector3(0,y,size*.018),new THREE.Vector3(side*reach*.55,y+size*.024,size*.018),new THREE.Vector3(side*reach,y+size*.045,size*.018)]);
        add(transform(new THREE.TubeGeometry(grain,3,size*.0025,3)),'#8e8a80');
      }
    }
    return coloredMesh(pieces,atlas);
  };
  const closed=build(false),open=build(true);
  closed.geometry.morphAttributes.position=[open.geometry.attributes.position.clone()];
  closed.geometry.morphAttributes.normal=[open.geometry.attributes.normal.clone()];
  open.geometry.dispose();open.material.dispose();
  const mesh=new THREE.Mesh(closed.geometry,closed.material);mesh.updateMorphTargets();
  mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true,rootLantern:true};
  const flame=new THREE.Mesh(new THREE.IcosahedronGeometry(size*.10,1),new THREE.MeshBasicMaterial({color:'#9ff3ec',transparent:true,opacity:0}));
  flame.position.y=size*.79;flame.userData={card:true,ownedMaterial:true,rootFlame:true};flame.visible=false;mesh.add(flame);
  return mesh;
}

/** Masonry podium matches the summit collision rectangle, including its corners. */
export function towerFoundationModel(width:number,depth:number,height:number){
  const pieces:Piece[]=[];
  const brick=(w:number,h:number,d:number,x:number,y:number,z:number,c:string)=>pieces.push({geometry:new THREE.BoxGeometry(w,h,d).translate(x,y,z),color:c,pattern:0});
  const rows=Math.ceil(height/.43),rise=height/rows;
  for(let row=0;row<rows;row++){
    const y=(row+.5)*rise;
    for(const side of [-1,1])for(let col=0;col<8;col++){
      const span=width/8;brick(span-.014,rise-.013,.22,-width/2+(col+.5)*span,y,side*(depth/2-.11),(col+row)%3?'#83948c':'#a0aaa0');
    }
    for(const side of [-1,1])for(let col=0;col<7;col++){
      const span=(depth-.44)/7;brick(.22,rise-.013,span-.014,side*(width/2-.11),y,-(depth-.44)/2+(col+.5)*span,(col+row)%3?'#83948c':'#a0aaa0');
    }
  }
  for(let x=0;x<8;x++)for(let z=0;z<7;z++)brick(width/8-.012,.08,depth/7-.012,-width/2+(x+.5)*width/8,height-.04,-depth/2+(z+.5)*depth/7,(x+z)%3?'#89998b':'#a9b3a3');
  const {geometry,material}=coloredMesh(pieces);const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** C09: tilted double plinth, two fractured crystal halves and the damaged name. */
export function brokenWaystoneModel(size=8.2){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=0)=>pieces.push({geometry,color,pattern});
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,c:string)=>add(new THREE.BoxGeometry(w*size,h*size,d*size).translate(x*size,y*size,z*size),c);
  box(.72,.075,.51,0,.038,0,'#777866');box(.57,.085,.39,0,.118,0,'#98947b');
  const shard=()=>{
    const ring=Array.from({length:4},(_,i)=>{const a=i*Math.PI/2;return new THREE.Vector3(Math.cos(a)*size*.145,size*.15,Math.sin(a)*size*.145);});
    const broken=ring.map((p,i)=>new THREE.Vector3(p.x*.71,size*(.48+[.01,-.023,.016,-.018,.007,-.008][i]),p.z*.71));
    const verts:number[]=[];const tri=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>verts.push(...a.toArray(),...b.toArray(),...c.toArray());
    const bottom=new THREE.Vector3(0,-size*.08,0),center=new THREE.Vector3(0,size*.48,0);
    for(let i=0;i<4;i++){const j=(i+1)%4;tri(bottom,ring[j],ring[i]);tri(ring[i],ring[j],broken[j]);tri(ring[i],broken[j],broken[i]);tri(center,broken[i],broken[j]);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    const uv:number[]=[];for(let i=0;i<verts.length;i+=3)uv.push(verts[i]/(size*.30)+.5,(verts[i+1]/size+.08)/.59);
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
    return geometry;
  };
  add(shard().rotateZ(-.12).translate(-size*.105,size*.17,0),'#bfe8e4');
  add(shard().rotateZ(1.35).rotateY(.35).translate(size*.39,size*.10,size*.10),'#72c9c1');
  // Dark fractured edges make the break legible without a painted billboard.
  for(let i=0;i<5;i++)box(.025,.012,.006,-.18+i*.035,.61+(i%2)*.009,.069,'#367d7a');
  const letters=[['01110','10001','11111','10001','10001'],['111','010','010','010','111'],['10001','10001','10001','01010','00100'],['01110','10001','11111','10001','10001'],['10001','11001','10101','10011','10001']];
  let cursor=-.18;
  for(let letter=0;letter<letters.length;letter++){
    const rows=letters[letter];
    for(let y=0;y<5;y++)for(let x=0;x<rows[y].length;x++)if(rows[y][x]==='1'&&(letter<2||(x+y*3+letter)%4!==0))box(.006,.006,.003,cursor+x*.007,.13-y*.007,-.197,letter<2?'#3d453c':'#787965');
    if(letter===3){box(.006,.006,.003,cursor+.007,.143,-.197,'#787965');box(.006,.006,.003,cursor+.021,.143,-.197,'#787965');}
    cursor+=(rows[0].length+1)*.007+(letter===1?.015:0);
  }
  for(let scratch=0;scratch<6;scratch++)add(new THREE.BoxGeometry(size*.09,size*.002,size*.003).rotateZ(.20+scratch*.13).translate(size*.08,size*(.102+scratch*.006),-size*.199),'#b2ae92');
  for(let flower=0;flower<12;flower++){
    const a=flower*2.39996,x=Math.cos(a)*.30,z=Math.sin(a)*.23,y=flower%3===0?.12:.04;
    box(.004,.065,.004,x,y+.025,z,'#4c7757');
    for(let petal=0;petal<5;petal++){
      const angle=petal*Math.PI*2/5;
      add(new THREE.SphereGeometry(size*.011,5,3).scale(1.7,.35,1).rotateY(angle).translate(size*(x+Math.cos(angle)*.012),size*(y+.06),size*(z+Math.sin(angle)*.012)),petal%2?'#9fdfed':'#669fbd');
    }
  }
  const {geometry,material}=coloredMesh(pieces);geometry.rotateZ(-Math.PI*8/180);geometry.rotateY(Math.PI/4);
  material.emissive.set('#72c9c1');material.emissiveIntensity=.2;
  material.onBeforeCompile=shader=>{
    shader.uniforms.brokenTime=landmarkEffectTime;
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n float shardMask=step(vColor.r+.015,vColor.g)*step(vColor.r+.015,vColor.b);roughnessFactor=mix(roughnessFactor,.26,shardMask);');
    shader.fragmentShader='uniform float brokenTime;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float crystalMask=step(vColor.r+.015,vColor.g)*step(vColor.r+.015,vColor.b);totalEmissiveRadiance*=crystalMask*(.6+.4*cos(brokenTime*1.04719755));');
  };
  material.customProgramCacheKey=()=> 'broken-waystone-3d-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** D09: ground-hugging corrupt roots, violet thorns and three blinking red eyes. */
export function blackRootModel(size:number,burnt=false){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  for(let root=0;root<4;root++){
    const nodes=Array.from({length:13},(_,i)=>{
      const t=i/12;return new THREE.Vector3((t-.5)*size*.95,size*(.035+.025*Math.sin(t*Math.PI)),size*(Math.sin(t*6+root*1.7)*.09+(root-1.5)*.07));
    });
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),18,size*(root===0?.026:.016),6),burnt?'#2a2420':root%2?'#231a1f':'#3a2a33');
    if(!burnt)for(let thorn=2;thorn<12;thorn+=2){
      const p=nodes[thorn],sign=(thorn+root)%3?1:-1;
      const spike=new THREE.ConeGeometry(size*.013,size*.070,4).rotateZ(sign*.45).translate(p.x,p.y+size*.035,p.z);
      add(spike,'#5a3a6b');
    }
  }
  if(!burnt)for(let eye=0;eye<3;eye++){
    const x=(eye-1)*size*.22,z=Math.sin(eye*1.7)*size*.09;
    add(new THREE.SphereGeometry(size*.023,8,4).scale(1,.45,.62).translate(x,size*.077,z),'#c8324a');
    add(new THREE.BoxGeometry(size*.006,size*.004,size*.023).translate(x,size*.088,z),'#231a1f');
  }
  const {geometry,material}=coloredMesh(pieces);material.emissive.set('#c8324a');material.emissiveIntensity=burnt?0:.65;
  material.onBeforeCompile=shader=>{
    shader.uniforms.blackRootTime=landmarkEffectTime;
    shader.vertexShader='uniform float blackRootTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y*=1.0+floor((sin(blackRootTime*1.4)*.5+.5)*3.0)/3.0*.09;');
    shader.fragmentShader='uniform float blackRootTime;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(.4,vColor.r)*(1.0-step(.12,vColor.g))*(.3+.7*step(0.0,sin(blackRootTime*2.0)));');
  };
  material.customProgramCacheKey=()=> 'black-root-thorns-v1';const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** Twined silver roots use the same authored bark as the Mother Tree. */
export function giantRootModel(size:number,arched=true){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=9)=>pieces.push({geometry,color,pattern});
  const points=arched?[[-.46,0,0],[-.35,.31,0],[-.15,.52,.015],[.10,.55,0],[.34,.32,-.015],[.46,0,0]]:[[-.46,.04,0],[-.22,.12,-.025],[0,.16,0],[.27,.10,.025],[.46,.02,0]];
  const center=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size)));
  const frames=center.computeFrenetFrames(40,false);
  for(let strand=0;strand<3;strand++){
    const path=Array.from({length:41},(_,i)=>{
      const point=center.getPointAt(i/40),angle=strand*Math.PI*2/3+i*.24;
      return point.addScaledVector(frames.normals[i],Math.cos(angle)*size*.025).addScaledVector(frames.binormals[i],Math.sin(angle)*size*.025);
    });
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),40,size*(strand===0?.041:.030),8),strand===0?'#b8b4a8':'#9aaba0');
  }
  for(const side of [-1,1])for(let finger=0;finger<3;finger++){
    const path=[new THREE.Vector3(side*size*.40,size*.055,0),new THREE.Vector3(side*size*(.47+finger*.015),size*.018,(finger-1)*size*.05),new THREE.Vector3(side*size*(.50+finger*.017),0,(finger-1)*size*.085)];
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),8,size*.013,5),'#92a297');
    add(new THREE.SphereGeometry(size*.028,6,3).scale(1,.25,.8).translate(path[1].x,path[1].y,path[1].z),finger%2?'#527348':'#759059',10);
  }
  for(let knot=0;knot<8;knot++){
    const p=center.getPointAt((knot+1)/10);
    add(new THREE.SphereGeometry(size*.020,6,4).scale(1,.6,.6).translate(p.x,p.y+size*.045,p.z),knot%2?'#5b7954':'#84966b',10);
  }
  for(let mark=0;mark<3;mark++){
    const p=center.getPointAt(.22+mark*.22),y=p.y+.012*size,z=p.z-.060*size;
    add(new THREE.BoxGeometry(size*.003,size*.032,size*.003).translate(p.x,y,z),'#78ada0',10);
    for(const side of [-1,1])add(new THREE.BoxGeometry(size*.018,size*.003,size*.003).rotateZ(side*.65).translate(p.x+side*size*.006,y+size*.006,z),'#78ada0',10);
  }
  const {geometry,material}=coloredMesh(pieces,motherTreeAtlas());material.flatShading=false;
  material.emissive.set('#78ada0');material.emissiveIntensity=.20;
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n #ifdef USE_MAP\n float barkMask=1.0-step(.12,max(vColor.r,max(vColor.g,vColor.b))-min(vColor.r,min(vColor.g,vColor.b)));float barkTone=min(1.0,dot(sampledDiffuseColor.rgb,vec3(.2126,.7152,.0722))*1.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(barkTone),barkMask);\n #endif');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=1.0-smoothstep(.02,.10,distance(vColor.rgb,vec3(.188,.418,.352)));');
  };
  material.customProgramCacheKey=()=> 'giant-silver-root-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** Raised inner edge and dark outer cut read as a carved rune, without an icon disc. */
export function menhirRuneModel(kind:string,size=1.4,circled=false){
  const index=({mam:0,re:5,thach:1,thuy:2,phong:4,mon:7} as Record<string,number>)[kind]??0;
  const pieces:Piece[]=[];
  for(const [x1,y1,x2,y2] of RUNE_STROKES[index]){
    const from=new THREE.Vector3((x1-16)/32*size,(16-y1)/32*size,0),to=new THREE.Vector3((x2-16)/32*size,(16-y2)/32*size,0);
    for(const [radius,z,color]of [[.018,0,'#324c53'],[.0085,.004,'#86bbb6']] as const){
      const curve=new THREE.LineCurve3(from.clone().setZ(z),to.clone().setZ(z));
      pieces.push({geometry:new THREE.TubeGeometry(curve,1,size*radius,4),color,pattern:0});
    }
  }
  if(circled)for(const [radius,z,color]of [[.018,0,'#324c53'],[.0085,.004,'#86bbb6']] as const)
    pieces.push({geometry:new THREE.TorusGeometry(size*.37,size*radius,4,32).translate(0,0,z),color,pattern:0});
  const {geometry,material}=coloredMesh(pieces);material.emissive.set('#ffffff');material.emissiveIntensity=.25;
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(.1,vColor.r);');};
  material.customProgramCacheKey=()=> 'carved-menhir-rune-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** Ivy hangs from the real bridge rail heights rather than a camera-facing card. */
export function bridgeIvyModel(anchors:readonly {x:number;y:number;z:number}[]){
  const pieces:Piece[]=[];
  for(const [i,a]of anchors.entries()){
    const side=Math.sign(a.x),length=.8+(i%3)*.19;
    const points=Array.from({length:9},(_,j)=>{const t=j/8;return new THREE.Vector3(a.x+side*.05*Math.sin(t*4),a.y-t*length,a.z+.08*Math.sin(t*7+i));});
    pieces.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,.018,4),color:'#426446',pattern:0});
    for(let j=1;j<8;j++){
      const p=points[j],leaf=new THREE.Shape();
      leaf.moveTo(0,-.12);for(const [x,y]of [[-.09,-.02],[-.12,.07],[-.04,.06],[0,.14],[.04,.06],[.12,.07],[.09,-.02]])leaf.lineTo(x,y);leaf.closePath();
      const geometry=new THREE.ExtrudeGeometry(leaf,{depth:.012,bevelEnabled:false}).rotateZ(j%2?.35:-.35).rotateY(side*Math.PI/2).translate(p.x+side*.018,p.y,p.z+(j%2?.065:-.065));
      pieces.push({geometry,color:j%3?'#3e9c35':'#16623a',pattern:0});
    }
  }
  const {geometry,material}=coloredMesh(pieces);material.side=THREE.DoubleSide;
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** A03: five rows of incised lore script beneath the large sprout seal. */
export function loreSteleModel(size=4.5){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string,pattern=0)=>pieces.push({geometry,color,pattern});
  const outline=new THREE.Shape();outline.moveTo(-.17,0);outline.lineTo(-.17,.49);outline.quadraticCurveTo(-.16,.66,0,.65);outline.quadraticCurveTo(.17,.66,.17,.49);outline.lineTo(.17,0);outline.closePath();
  add(new THREE.ExtrudeGeometry(outline,{depth:.09,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:1,curveSegments:8}).scale(size,size,size).translate(0,0,-size*.045),'#7d8799',2);
  add(new THREE.BoxGeometry(size*.41,size*.055,size*.23).translate(0,size*.027,0),'#5b6577',2);
  const pixel=(x:number,y:number,w:number,h:number,c:string)=>{
    add(new THREE.BoxGeometry((w+.003)*size,(h+.003)*size,.003*size).translate(x*size,y*size,-size*.056),'#2a3240');
    add(new THREE.BoxGeometry(w*size,h*size,.003*size).translate(x*size,y*size,-size*.058),c);
  };
  const glyphs=[['00100','00100','10101','01110','00100','00100','00100'],['00100','01010','10001','10001','11111','00000','00000'],['11001','00110','00000','11001','00110','00000','00000'],['10001','10001','10101','01110','00100','00100','00100'],['11111','10001','10001','10001','10001','10001','10001']];
  for(let row=0;row<5;row++)for(let char=0;char<5;char++){
    const glyph=glyphs[(row*3+char)%glyphs.length];
    for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(glyph[y][x]==='1')pixel(-.13+char*.052+x*.008,.40-row*.065-y*.007,.005,.005,'#86bbb6');
  }
  for(const [x1,y1,x2,y2] of RUNE_STROKES[0]){
    const from=new THREE.Vector3((x1-16)/32*size*.25,(.54+(16-y1)/32*.25)*size,-size*.057),to=new THREE.Vector3((x2-16)/32*size*.25,(.54+(16-y2)/32*.25)*size,-size*.057);
    add(new THREE.TubeGeometry(new THREE.LineCurve3(from,to),1,size*.0045,4),'#2a3240');
    from.z-=size*.002;to.z-=size*.002;
    add(new THREE.TubeGeometry(new THREE.LineCurve3(from,to),1,size*.002,4),'#86bbb6');
  }
  for(let i=0;i<6;i++)add(new THREE.SphereGeometry(size*.028,6,3).scale(1,.4,.8).translate((i-2.5)*size*.052,size*.058,-size*.065),i%2?'#3e9c35':'#18331c');
  for(const points of [[[-.155,.49],[-.12,.46],[-.13,.43],[-.105,.41]],[[.16,.24],[.125,.22],[.14,.18],[.12,.15]]]){
    const crack=points.map(([x,y])=>new THREE.Vector3(x*size,y*size,-size*.056));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crack),6,size*.0015,3),'#2a3240');
  }
  const {geometry,material}=coloredMesh(pieces);material.map=landmarkStoneAtlas();material.bumpMap=material.map;material.bumpScale=.012;geometry.rotateZ(Math.PI/60);material.emissive.set('#9ff3ec');material.emissiveIntensity=.08;
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(.13,vColor.r)*step(vColor.r+.08,vColor.g)*step(vColor.r+.05,vColor.b);');};
  material.customProgramCacheKey=()=> 'lore-stele-carved-v2';const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true,beaconStele:true};return mesh;
}

/** C14: a tilted diamond crystal on a circular rotating stone bearing. */
export function crystalMirrorModel(size=3.4,corrupted=false){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  add(new THREE.CylinderGeometry(size*.24,size*.29,size*.08,16).translate(0,size*.04,0),'#5b6577');
  add(new THREE.CylinderGeometry(size*.19,size*.22,size*.05,16).translate(0,size*.105,0),'#a9b3c4');
  add(new THREE.CylinderGeometry(size*.065,size*.10,size*.22,8).translate(0,size*.23,0),'#7d8799');
  for(let mark=0;mark<8;mark++){
    const a=mark*Math.PI/4;
    add(new THREE.BoxGeometry(size*.006,size*.004,size*.025).rotateY(a).translate(Math.sin(a)*size*.18,size*.133,Math.cos(a)*size*.18),'#2a3240');
  }
  const shape=new THREE.Shape();shape.moveTo(0,-size*.23);shape.lineTo(size*.17,0);shape.lineTo(0,size*.23);shape.lineTo(-size*.17,0);shape.closePath();
  const transform=(g:THREE.BufferGeometry)=>g.rotateX(-Math.PI/7).translate(0,size*.48,0);
  add(transform(new THREE.ExtrudeGeometry(shape,{depth:size*.018,bevelEnabled:true,bevelSize:size*.009,bevelThickness:size*.006,bevelSegments:1})), '#9ff3ec');
  for(const side of [-1,1]){
    const path=new THREE.LineCurve3(new THREE.Vector3(0,-size*.20,size*.026),new THREE.Vector3(side*size*.145,0,size*.026));
    add(transform(new THREE.TubeGeometry(path,1,size*.003,3)),'#e8ffff');
  }
  if(corrupted){
    for(let patch=0;patch<5;patch++){
      const x=(patch%2?1:-1)*size*(.025+patch*.012),y=size*(-.12+patch*.052);
      add(transform(new THREE.CircleGeometry(size*(.043+patch%2*.015),6).translate(x,y,size*.030)),'#2a1a33');
      const path=new THREE.CatmullRomCurve3([new THREE.Vector3(x-size*.02,y-size*.02,size*.032),new THREE.Vector3(x+size*.008,y,size*.032),new THREE.Vector3(x-size*.005,y+size*.027,size*.032)]);
      add(transform(new THREE.TubeGeometry(path,4,size*.0025,3)),'#5a3a6b');
    }
  }
  const {geometry,material}=coloredMesh(pieces);material.map=landmarkStoneAtlas();material.emissive.set('#9ff3ec');material.emissiveIntensity=corrupted?.08:.35;
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(vColor.r+.08,vColor.g)*step(vColor.r+.08,vColor.b);');};
  material.customProgramCacheKey=()=> 'crystal-mirror-volume-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** C14: two stone leaves retract into an arched frame after four charge beats. */
export function runeDoorModel(width=2.9){
  const build=(opened:boolean)=>{
    const pieces:Piece[]=[];
    const add=(g:THREE.BufferGeometry,c:string)=>pieces.push({geometry:g,color:c,pattern:0});
    for(const side of [-1,1]){
      add(new THREE.BoxGeometry(width*.10,width*.70,width*.18).translate(side*width*.49,width*.35,0),'#5b6577');
      add(new THREE.BoxGeometry(width*.14,width*.07,width*.22).translate(side*width*.49,width*.035,0),'#7d8799');
      const shift=opened?side*width*.43:0;
      const leaf=new THREE.Shape();leaf.moveTo(side*.006*width,0);leaf.lineTo(side*.43*width,0);leaf.lineTo(side*.43*width,width*.61);leaf.lineTo(side*.30*width,width*.73);leaf.lineTo(side*.006*width,width*.78);leaf.closePath();
      add(new THREE.ExtrudeGeometry(leaf,{depth:width*.11,bevelEnabled:true,bevelSize:width*.006,bevelThickness:width*.006,bevelSegments:1}).translate(shift,0,-width*.055),'#7d8799');
      const strokes=[[[side*.015,.48],[side*.14,.36]],[[side*.14,.36],[side*.015,.36]],[[side*.16,.44],[side*.40,.44]],[[side*.035,.52],[side*.035,.69]]];
      for(const stroke of strokes){
        for(const [radius,z,color] of [[.009,-.064,'#2a3240'],[.0035,-.068,'#9ff3ec']] as const){
          const [a,b]=stroke.map(([x,y])=>new THREE.Vector3(x*width+shift,y*width,z*width));
          add(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,radius*width,4),color);
        }
      }
    }
    for(let i=0;i<11;i++){
      const a=i*Math.PI/10,x=Math.cos(a)*width*.48,y=width*.61+Math.sin(a)*width*.20;
      add(new THREE.BoxGeometry(width*.135,width*.11,width*.18).rotateZ(a-Math.PI/2).translate(x,y,0),i%2?'#a9b3c4':'#7d8799');
    }
    return coloredMesh(pieces);
  };
  const closed=build(false),open=build(true);closed.geometry.morphAttributes.position=[open.geometry.attributes.position.clone()];closed.geometry.morphAttributes.normal=[open.geometry.attributes.normal.clone()];open.geometry.dispose();open.material.dispose();
  const mesh=new THREE.Mesh(closed.geometry,closed.material);mesh.updateMorphTargets();mesh.material.map=landmarkStoneAtlas();mesh.material.emissive.set('#9ff3ec');mesh.material.emissiveIntensity=0;
  mesh.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(vColor.r+.1,vColor.g)*step(vColor.r+.1,vColor.b);');};mesh.material.customProgramCacheKey=()=> 'rune-door-volume-v1';mesh.castShadow=mesh.receiveShadow=true;return mesh;
}

/** Lam An vault masonry retains the exact solid wall footprint used by collision. */
export function vaultWallModel(width:number,depth:number,height=2.65){
  const alongZ=depth>width,length=Math.max(width,depth),thickness=Math.min(width,depth),pieces:Piece[]=[];
  const rows=Math.ceil(height/.38),rise=height/rows,span=.56;
  for(let row=0;row<rows;row++){
    const offset=row%2?span*.5:0;
    for(let cell=-1;cell<=Math.ceil(length/span);cell++){
      const left=Math.max(-length/2,-length/2+cell*span+offset),right=Math.min(length/2,-length/2+(cell+1)*span+offset);
      if(right-left<.015)continue;
      const brick=new THREE.BoxGeometry(right-left-.008,rise-.008,thickness).translate((left+right)/2,(row+.5)*rise,0);
      if(alongZ)brick.rotateY(Math.PI/2);
      pieces.push({geometry:brick,color:(row+cell)%5===0?'#5b6577':(row+cell)%3===0?'#a9b3c4':'#7d8799',pattern:0});
    }
  }
  const {geometry,material}=coloredMesh(pieces);material.map=landmarkStoneAtlas();material.bumpMap=material.map;material.bumpScale=.018;landmarkOcclusion(material);
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;return mesh;
}

/** C26: suspended seed husk with an open mouth and a visible wooden clapper. */
export function seedBellModel(index:number){
  const pieces:Piece[]=[];const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  const profile=[[.025,-.51],[.10,-.58],[.17,-.73],[.23,-.94],[.25,-1.05]].map(([r,y])=>new THREE.Vector2(r*(.92+index*.035),y));
  add(new THREE.LatheGeometry(profile,12),'#c9a35a');
  add(new THREE.TorusGeometry(.25*(.92+index*.035),.018,4,16).rotateX(Math.PI/2).translate(0,-1.05,0),'#a78343');
  const cord=new THREE.CatmullRomCurve3([new THREE.Vector3(),new THREE.Vector3(.025,-.25,0),new THREE.Vector3(0,-.51,0)]);add(new THREE.TubeGeometry(cord,8,.018,4),'#6a5a48');
  add(new THREE.CylinderGeometry(.010,.010,.40,5).translate(0,-.86,0),'#8a7a64');add(new THREE.SphereGeometry(.052,6,4).scale(.8,1.25,.8).translate(0,-1.10,0),'#6a5a48');
  for(let rib=0;rib<8;rib++){
    const a=rib*Math.PI/4;
    const nodes=profile.map(v=>new THREE.Vector3(Math.sin(a)*(v.x+.004),v.y,Math.cos(a)*(v.x+.004)));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),8,.005,3),'#a78343');
  }
  const {geometry,material}=coloredMesh(pieces);material.side=THREE.DoubleSide;const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true,hollowBell:index};return mesh;
}

export function hollowMushroomLampModel(){
  const pieces:Piece[]=[];const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  const profile=[[0,.30],[.10,.29],[.24,.22],[.34,.10],[.39,.015],[.35,-.025],[.18,-.015],[0,0]].map(([r,y])=>new THREE.Vector2(r,y));
  add(new THREE.LatheGeometry(profile,16),'#fff8d8');
  add(new THREE.CylinderGeometry(.045,.060,.30,7).translate(0,-.12,0),'#d8c49a');
  for(let gill=0;gill<12;gill++){
    const a=gill*Math.PI/6;
    add(new THREE.BoxGeometry(.012,.009,.26).rotateY(a).translate(Math.sin(a)*.19,-.027,Math.cos(a)*.19),'#a8906a');
  }
  for(let spot=0;spot<7;spot++){
    const a=spot*2.39996,r=spot===6?.04:.16+spot%2*.07,y=(r<=.10?.30-r*.10:r<=.24?.34-r*.5:.508-r*1.2)+.006;
    add(new THREE.SphereGeometry(.035,6,3).scale(1,.28,1).translate(Math.cos(a)*r,y,Math.sin(a)*r),'#9ff3ec');
  }
  const cord=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.30,0),new THREE.Vector3(.04,.70,.03),new THREE.Vector3(0,1.30,0)]);add(new THREE.TubeGeometry(cord,10,.018,4),'#63724c');
  const {geometry,material}=coloredMesh(pieces);material.emissive.set('#fff8d8');material.emissiveIntensity=.2;
  material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=max(step(.8,vColor.r)*step(.8,vColor.g),step(vColor.r+.1,vColor.g)*step(vColor.r+.1,vColor.b));');};material.customProgramCacheKey=()=> 'hollow-mushroom-lamp-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true,hollowLamp:true};return mesh;
}

/** C10: the teleport pedestal uses two carved stone tiers. */
export function waystonePedestalModel(){
  const pieces:Piece[]=[];
  const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  add(new THREE.BoxGeometry(2.5,.30,2.5).translate(0,.15,0),'#777866');
  add(new THREE.BoxGeometry(1.80,.32,1.80).translate(0,.46,0),'#98947b');
  for(const side of [-1,1])for(const axis of ['x','z']){
    const edge=new THREE.BoxGeometry(axis==='x'?.018:1.75,.025,axis==='z'?.018:1.75);
    edge.translate(axis==='x'?side*.89:0,.57,axis==='z'?side*.89:0);add(edge,'#777866');
  }
  add(new THREE.TorusGeometry(.61,.009,3,48).rotateX(-Math.PI/2).translate(0,.626,0),'#3b4756');
  for(let rune=0;rune<7;rune++){
    const a=rune*Math.PI*2/7;
    for(const [x1,y1,x2,y2]of RUNE_STROKES[[0,5,1,2,4,7,0][rune]]){
      const point=(x:number,y:number)=>new THREE.Vector3((x-16)/32*.19,.627,(y-16)/32*.19).applyAxisAngle(new THREE.Vector3(0,1,0),a).add(new THREE.Vector3(Math.sin(a)*.59,0,Math.cos(a)*.59));
      add(new THREE.TubeGeometry(new THREE.LineCurve3(point(x1,y1),point(x2,y2)),1,.006,3),'#3b4756');
    }
  }
  const {geometry,material}=coloredMesh(pieces);material.map=landmarkStoneAtlas();material.bumpMap=material.map;material.bumpScale=.012;
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;return mesh;
}

export function waystoneCrystalModel(){
  const source=new THREE.OctahedronGeometry(.55,0).scale(.75,1.45,.75),pieces:Piece[]=[];
  const position=source.getAttribute('position'),uv=source.getAttribute('uv'),colors=['#e8ffff','#9ff3ec','#72c9c1','#367d7a'];
  for(let face=0;face<position.count/3;face++){
    const geometry=new THREE.BufferGeometry(),vertices:number[]=[],coords:number[]=[];
    for(let i=0;i<3;i++){const n=face*3+i;vertices.push(position.getX(n),position.getY(n),position.getZ(n));coords.push(uv.getX(n),uv.getY(n));}
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));geometry.computeVertexNormals();pieces.push({geometry,color:colors[face%4],pattern:0});
  }
  source.dispose();const {geometry,material}=coloredMesh(pieces),active={value:0};material.roughness=.24;material.emissive.set('#8aa4a8');material.emissiveIntensity=.2;
  material.onBeforeCompile=shader=>{shader.uniforms.waystoneActive=active;shader.fragmentShader='uniform float waystoneActive;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(vec3(.254,.371,.392),diffuseColor.rgb,waystoneActive);');};material.customProgramCacheKey=()=> 'waystone-crystal-volume-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.name='waystone-crystal';mesh.position.y=1.9;mesh.userData.waystoneActive=active;mesh.castShadow=mesh.receiveShadow=true;return mesh;
}

/** C17: an eyeless porcelain mask, fractured once and marked with the Void seal. */
export function whiteMaskModel(){
  const pieces:Piece[]=[];const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  add(new THREE.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2).scale(.72,1,.23),'#f2f0ea');
  const surface=(x:number,y:number)=>new THREE.Vector3(x,y,.115*Math.sqrt(Math.max(0,1-(x/.36)**2-(y/.5)**2))+.003);
  const line=(points:THREE.Vector3[],radius:number,color:string)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),Math.max(8,points.length*2),radius,4),color);
  line(Array.from({length:33},(_,i)=>{const a=i*Math.PI/16;return new THREE.Vector3(Math.cos(a)*.36,Math.sin(a)*.5,0);}),.007,'#d8d4ca');
  line([[-.19,.34],[-.12,.19],[-.14,.04],[-.09,-.10]].map(([x,y])=>surface(x,y)),.003,'#a8a49a');
  const seal=Array.from({length:49},(_,i)=>{const a=i*Math.PI/24,r=i%2?.095:.104;return surface(Math.cos(a)*r,.21+Math.sin(a)*r);});line(seal,.005,'#c8324a');
  line([surface(-.075,.13),surface(0,.21),surface(.075,.29)],.006,'#c8324a');
  for(const side of [-1,1])line([[side*.33,.10,-.005],[side*.44,.03,-.015],[side*.47,-.18,-.016],[side*.37,-.26,-.01]].map(([x,y,z])=>new THREE.Vector3(x,y,z)),.012,'#1b181b');
  const {geometry,material}=coloredMesh(pieces),time={value:0};material.side=THREE.DoubleSide;material.emissive.set('#c8324a');material.emissiveIntensity=.6;material.roughness=.42;
  material.onBeforeCompile=shader=>{shader.uniforms.maskTime=time;shader.fragmentShader='uniform float maskTime;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float seal=step(vColor.g+.3,vColor.r)*step(vColor.b+.3,vColor.r);float beat=.5+.5*pow(max(0.0,sin(maskTime*5.2359878)),4.0);totalEmissiveRadiance*=seal*beat;');};material.customProgramCacheKey=()=> 'white-mask-volume-v1';
  const mesh=new THREE.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.whiteMaskTime=time;
  for(let i=0;i<3;i++){
    const mote=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,.018),new THREE.MeshBasicMaterial({color:'#8c57a4',transparent:true,opacity:.6,depthWrite:false}));mote.userData.whiteMaskMote=i;mesh.add(mote);
  }
  return mesh;
}

/** The supplied flame reference rebuilt as twisting volumes, never a billboard. */
export function beaconFlameModel(height=3.0){
  const pieces:Piece[]=[];
  for(let tongue=0;tongue<4;tongue++){
    const heightRatio=[1,.77,.86,.65][tongue],offset=[0,-.10,.10,.04][tongue],width=[.065,.035,.034,.047][tongue];
    const path=Array.from({length:13},(_,i)=>{const t=i/12;return new THREE.Vector3(height*(offset*t+Math.sin(t*7+tongue)*.07*t),height*t*heightRatio,height*Math.sin(t*5+tongue)*.035*t);});
    const curve=new THREE.CatmullRomCurve3(path),geometry=new THREE.TubeGeometry(curve,24,height*width,6),position=geometry.getAttribute('position');
    for(let ring=0;ring<=24;ring++){const t=ring/24,center=curve.getPointAt(t),taper=Math.pow(1-t,.8);for(let face=0;face<=6;face++){const i=ring*7+face;position.setXYZ(i,center.x+(position.getX(i)-center.x)*taper,center.y+(position.getY(i)-center.y)*taper,center.z+(position.getZ(i)-center.z)*taper);}}
    geometry.computeVertexNormals();pieces.push({geometry,color:['#72c9c1','#367d7a','#9ff3ec','#e8ffff'][tongue],pattern:0});
  }
  const part=coloredMesh(pieces);part.material.dispose();
  const material=new THREE.ShaderMaterial({
    uniforms:{flameTime:landmarkEffectTime,flameHeight:{value:height}},
    toneMapped:false,
    side:THREE.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 color;varying vec3 flameColor;uniform float flameTime,flameHeight;
      void main(){flameColor=color;vec3 p=position;float rise=clamp(p.y/flameHeight,0.0,1.0);float tick=floor(flameTime*8.0);
        p.x+=sin(tick*.7+p.y*3.0)*rise*flameHeight*.02;p.z+=cos(tick*.6+p.y*2.0)*rise*flameHeight*.015;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
    fragmentShader:'varying vec3 flameColor;void main(){gl_FragColor=vec4(flameColor*1.35,0.98);#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  });
  // Includes must begin on their own line for the renderer shader preprocessor.
  material.fragmentShader=material.fragmentShader.replace(';#include',';\n#include');
  const mesh=new THREE.Mesh(part.geometry,material);mesh.frustumCulled=false;mesh.renderOrder=2;
  mesh.userData={card:true,ownedMaterial:true};return mesh;
}

/** The ember is the separate gold teardrop pendant shown in the reference. */
export function beaconEmberModel(height=.55){
  const pieces:Piece[]=[];const add=(geometry:THREE.BufferGeometry,color:string)=>pieces.push({geometry,color,pattern:0});
  for(let rib=0;rib<4;rib++){
    const a=rib*Math.PI/2;
    const path=[[0,.05],[.20,.16],[.23,.32],[.16,.55],[.045,.79]].map(([r,y])=>new THREE.Vector3(Math.sin(a)*r*height,y*height,Math.cos(a)*r*height));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),20,height*.025,5),rib%2?'#b07a3a':'#d49a4a');
  }
  add(new THREE.CylinderGeometry(height*.075,height*.12,height*.045,10).translate(0,height*.08,0),'#d49a4a');
  add(new THREE.CylinderGeometry(height*.075,height*.07,height*.05,8).translate(0,height*.81,0),'#d49a4a');
  add(new THREE.TorusGeometry(height*.080,height*.018,4,12).translate(0,height*.94,0),'#d49a4a');
  const {geometry,material}=coloredMesh(pieces);material.metalness=.65;material.roughness=.4;
  const mesh=new THREE.Mesh(geometry,material);mesh.userData={card:true,ownedMaterial:true};mesh.castShadow=true;
  const flame=beaconFlameModel(height*.60);flame.position.y=height*.13;mesh.add(flame);return mesh;
}

/** Narrow moving light follows the altar carvings; sparks retain hard pixel edges. */
export function beaconRitualEffects(size=8.3){
  const group=new THREE.Group();
  for(let i=0;i<4;i++){
    const x=i%2? .23:-.23,z=i<2?-.23:.23;
    const nodes=[[x,.35,z+Math.sign(z)*.055],[x,.18,z+Math.sign(z)*.055],[x*.87,.285,z*.87],[x*.60,.365,z*.60],[x*.42,.435,z*.42]].map(([x,y,z])=>new THREE.Vector3(x*size,y*size,z*size));
    const material=new THREE.ShaderMaterial({uniforms:{ritualTime:landmarkEffectTime,ritualPhase:{value:i*.25}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec2 flowUv;void main(){flowUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'uniform float ritualTime,ritualPhase;varying vec2 flowUv;void main(){float p=fract(flowUv.x-ritualTime*.22+ritualPhase);float beam=1.0-smoothstep(.03,.16,abs(p-.5));gl_FragColor=vec4(.35,.90,.84,.10+beam*.75);}'
    });
    const strand=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),28,size*.0022,4),material);strand.userData={card:true,ownedMaterial:true};group.add(strand);
  }
  const vertices:number[]=[],phases:number[]=[];
  for(let i=0;i<12;i++)for(const [x,y]of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){vertices.push(x,y,0);phases.push(i/12);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('sparkPhase',new THREE.Float32BufferAttribute(phases,1));
  const material=new THREE.ShaderMaterial({uniforms:{ritualTime:landmarkEffectTime,altarSize:{value:size}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float sparkPhase;uniform float ritualTime,altarSize;varying float sparkFade;
      void main(){float t=fract(ritualTime*.28+sparkPhase);float a=sparkPhase*25.13+ritualTime*.55;float r=(.045+t*.07)*altarSize;
        vec3 centre=vec3(cos(a)*r,(.56+t*.30)*altarSize,sin(a)*r);vec4 view=modelViewMatrix*vec4(centre,1.0);
        view.xy+=position.xy*altarSize*.006;gl_Position=projectionMatrix*view;sparkFade=(1.0-t)*step(.04,t);}`,
    fragmentShader:'varying float sparkFade;void main(){gl_FragColor=vec4(.60,1.0,.94,sparkFade*.85);}'
  });
  const sparks=new THREE.Mesh(geometry,material);sparks.frustumCulled=false;sparks.renderOrder=3;sparks.userData={card:true,ownedMaterial:true};group.add(sparks);return group;
}

/** L01 sacred clearing: the approved altar remains the focal point of a larger ruin. */
export function beaconSanctuaryModel(){
  const pieces:Piece[]=[];const add=(geometry:THREE.BufferGeometry,color:string,pattern=0)=>pieces.push({geometry,color,pattern});
  for(const [inner,outer,count]of [[3.8,5.5,20],[5.75,7.7,28]])for(let tile=0;tile<count;tile++){
    if((tile*7+count)%13===0||tile===count-3)continue;
    const from=tile*Math.PI*2/count+.010,to=(tile+1)*Math.PI*2/count-.010;
    const shape=new THREE.Shape();shape.moveTo(Math.cos(from)*inner,Math.sin(from)*inner);shape.lineTo(Math.cos(from)*outer,Math.sin(from)*outer);shape.absarc(0,0,outer,from,to,false);shape.lineTo(Math.cos(to)*inner,Math.sin(to)*inner);shape.absarc(0,0,inner,to,from,true);shape.closePath();
    add(new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.018,bevelThickness:.012,bevelSegments:1,curveSegments:2}).rotateX(-Math.PI/2).translate(0,.018,0),tile%4===0?'#586876':tile%3===0?'#96a3a6':'#77888f');
    if(tile%3===0){
      const a=(from+to)/2,r=(inner+outer)/2;
      const crack=[new THREE.Vector3(Math.cos(a-.05)*(r-.40),.079,Math.sin(a-.05)*(r-.40)),new THREE.Vector3(Math.cos(a)*r,.079,Math.sin(a)*r),new THREE.Vector3(Math.cos(a+.02)*(r+.45),.079,Math.sin(a+.02)*(r+.45))];
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crack),5,.012,3),'#3b4756');
    }
  }
  for(const [i,a]of [1.35,2.05,2.65].entries()){
    const path=[[2.9,1.0],[4.5,1.1],[6.5,.60],[9.1,.22],[11.5,.045]].map(([r,y],j)=>new THREE.Vector3(Math.cos(a+j*.07)*r,y,Math.sin(a+j*.07)*r)),curve=new THREE.CatmullRomCurve3(path);
    const root=new THREE.TubeGeometry(curve,36,.42-i*.035,8),p=root.getAttribute('position');
    for(let ring=0;ring<=36;ring++){const t=ring/36,c=curve.getPointAt(t),taper=1-t*.84;for(let face=0;face<=8;face++){const n=ring*9+face;p.setXYZ(n,c.x+(p.getX(n)-c.x)*taper,c.y+(p.getY(n)-c.y)*taper*.75,c.z+(p.getZ(n)-c.z)*taper);}}
    root.computeVertexNormals();add(root,i%2?'#8e8a80':'#a39f91',1);
    for(let furrow=0;furrow<5;furrow++){
      const shift=(furrow-2)*.06,nodes=path.map((v,j)=>v.clone().add(new THREE.Vector3(Math.sin(a)*shift,.20*(1-j*.18),-Math.cos(a)*shift)));
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),24,.010,3),furrow%2?'#5f5a52':'#c0bbaa',1);
    }
    const branch=[path[2],path[2].clone().add(new THREE.Vector3(1.2,.05,-.8)),path[3].clone().add(new THREE.Vector3(1.4,-.10,-1.5))];
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(branch),14,.11,5),'#8e8a80',1);
  }
  for(let mark=0;mark<24;mark++){
    const angle=mark*Math.PI/12;
    for(const side of [-1,1]){
      const nodes=[[angle-side*.025,7.05],[angle,7.30],[angle+side*.025,7.05]].map(([a,r])=>new THREE.Vector3(Math.cos(a)*r,.085,Math.sin(a)*r));
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),5,.015,3),'#3b4756');
    }
  }
  const {geometry,material}=coloredMesh(pieces);material.map=landmarkStoneAtlas();material.bumpMap=material.map;material.bumpScale=.014;
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};
  const lightPieces:Piece[]=[];
  for(const radius of [4.1,5.35,7.3]){
    lightPieces.push({geometry:new THREE.TorusGeometry(radius,.013,3,96).rotateX(-Math.PI/2).translate(0,.09,0),color:'#72c9c1',pattern:0});
  }
  for(let spoke=0;spoke<8;spoke++){
    const a=spoke*Math.PI/4;
    const path=Array.from({length:17},(_,i)=>{const r=4.1+i/16*3.2,t=a+.045*Math.sin(i*.5);return new THREE.Vector3(Math.cos(t)*r,.09,Math.sin(t)*r);});
    lightPieces.push({geometry:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),20,.012,3),color:'#9ff3ec',pattern:0});
  }
  const lights=coloredMesh(lightPieces);lights.material.dispose();
  const glowMaterial=new THREE.ShaderMaterial({uniforms:{ritualTime:landmarkEffectTime,ritualNight:landmarkNight},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec3 ritualPosition;void main(){ritualPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform float ritualTime,ritualNight;varying vec3 ritualPosition;void main(){float wave=.5+.5*sin(length(ritualPosition.xz)*2.5-ritualTime*1.2);float breathe=.65+.35*sin(ritualTime*.8);gl_FragColor=vec4(.35,.90,.84,(.13+ritualNight*.40)*(.3+.7*wave)*breathe);}'
  });
  const glow=new THREE.Mesh(lights.geometry,glowMaterial);glow.userData={card:true,ownedMaterial:true};mesh.add(glow);return mesh;
}
