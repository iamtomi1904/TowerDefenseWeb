import {MOON_GATE_ART,MOON_GATE_DECOR_ART} from './moon-gate-art.ts';
import {WATCHTOWER_ART} from './watchtower-art.ts';
import {SUMMIT_OBSERVATORY_ART} from './summit-observatory-art.ts';
import {FARM_BUILDING_ART} from './farm-building-art.ts';
import * as THREE from 'three';
import {redrawnProp} from './sprite-assets.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {landmarkEffectTime} from './scenery-model.ts';
import {createLitSpriteMaterial,SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
export * from './scenery-model.ts';

// Painted silhouettes at a fixed dimetric angle; world coordinates retain gameplay height.
const facing=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(-1,Math.sqrt(2/3),-1),new THREE.Vector3(),new THREE.Vector3(0,1,0)));
const textures=new Map<string,THREE.Texture>();
export function landmarkSprite(id:string,size:number){
 if(id==='tower-signal-pyre')id='hunter-cold-hearth';
 const art=MOON_GATE_DECOR_ART[id]??(id==='moon-gate-sanctuary'?MOON_GATE_ART:id==='watchtower-ruin-25d'?WATCHTOWER_ART:id==='summit-observatory'?SUMMIT_OBSERVATORY_ART:id==='observatory-dais-25d'?{world:'/openworld-art/landmark-25d/observatory-dais.png',width:384,height:224,foot:.5}:id==='mushroom-lamp-25d'?{world:'/openworld-art/landmark-25d/mushroom-lamp.png',width:192,height:288,foot:.86,glow:'/openworld-art/landmark-25d/mushroom-lamp-glow.png'}:id==='seed-bell-25d'?{world:'/openworld-art/landmark-25d/seed-bell.png',width:192,height:288,foot:.04}:FARM_BUILDING_ART[id]??(ORIGIN_LIFE_ART as Record<string,any>)[id]??(CHAPTER_ART as Record<string,any>)[id]);
 // Extracted lantern frames omit dimensions; inherit their original atlas frame size.
 const source={world:art?.world??'/openworld-art/v39/'+id+'.png',width:art?.width??192,height:art?.height??192,foot:art?.foot??.9};
 if(!Number.isFinite(size)||size<=0)throw new Error('Invalid landmark size: '+id);
 const load=(url:string,data=false)=>{const cached=textures.get(url);if(cached)return cached;const t=new THREE.TextureLoader().load(url);t.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;textures.set(url,t);return t;};
 const frame=!art?redrawnProp(id):null;const map=frame?.map??load(source.world);const material=art||frame?createLitSpriteMaterial(map,frame?.normalMap??load(art.world.replace('.png','-normal.png'),true)):new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.3,roughness:1,side:THREE.DoubleSide});
 material.userData.spritePixelGrid=new THREE.Vector2(source.width,source.height);
 const glow=(art as {glow?:string}|undefined)?.glow??(!Object.hasOwn(ORIGIN_LIFE_ART,id)&&Object.hasOwn(CHAPTER_ART,id)?source.world.replace('.png','-glow.png'):undefined);
 if(glow){material.emissive.set('#ffffff');material.emissiveMap=load(glow);material.emissiveIntensity=.25;}
 const height=size*source.height/source.width,geometry=new THREE.PlaneGeometry(size,height);geometry.translate(0,height*(source.foot-.5),0);
 geometry.userData.landmark25d=true;geometry.userData.landmarkArt=id;
 const mesh=new THREE.Mesh(geometry,material);mesh.name='2.5D · '+id;mesh.quaternion.copy(facing);mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.userData={card:true,ownedMaterial:true,landmark25d:true,landmarkArt:id};return mesh;
}
export function stoneLandmarkModel(kind:string,size:number,..._rest:unknown[]){return landmarkSprite(({menhir:'lm_menhir_a','fallen-menhir':'lm_menhir_c',seeder:'lm_seeder_statue',table:'lm_council_table',bowl:'garden-stone-bowl',mirror:'lm_lake_shrine',moon:'lm_moon_gate',gate:'lm_border_gate',tower:'watchtower-ruin-25d',wall:'ruined-wall-low','wall-arch':'ruined-wall-arch',arch:'ruined-wall-arch',beacon:'beacon-altar',cave:'prop_cave_mouth_l',well:'lm_whisper_well','old-well':'lm_whisper_well',temple:'lm_sunken_shrine'} as Record<string,string>)[kind],size);}
export function ancientTreeModel(size:number,hollow:boolean,awake=false){return landmarkSprite(hollow?'lm_spirit_hollow':awake?'lm_mother_tree_awake':'lm_mother_tree_sleep',size);}
export function detailedCouncilMenhirModel(size:number,fallen=false){const mesh=landmarkSprite(fallen?'lm_menhir_c':'lm_menhir_a',size);mesh.userData.runePosition=[0,size*(fallen?.2:.48),.025];mesh.userData.runeRotationX=0;return mesh;}
export function detailedCouncilTableModel(size=7.2){return landmarkSprite('lm_council_table',size);}
export function detailedBrokenWaystoneModel(size=8.2){return landmarkSprite('lm_broken_waystone',size);}
export function giantRootModel(size:number,arched=true){const mesh=landmarkSprite(arched?'nature_giant_root_arch':'nature_giant_root',size);mesh.material.color.set('#c5bbb0');return mesh;}
export function lamCrystalClusterModel(size:number,variant:'s'|'m'|'l'='l',..._rest:unknown[]){return landmarkSprite('nature_lam_crystal_'+variant,size);}
export function crystalMirrorModel(size=3.4,corrupted=false){const mesh=landmarkSprite('lm_crystal_mirror',size);const map=new THREE.TextureLoader().load('/openworld-art/v39/crystal-mirror-states.png');map.colorSpace=THREE.SRGBColorSpace;map.minFilter=map.magFilter=THREE.NearestFilter;map.generateMipmaps=false;map.repeat.set(.25,.5);mesh.material.userData.spritePixelGrid=new THREE.Vector2(768,384);map.offset.y=corrupted?0:.5;mesh.material.map=map;mesh.material.emissiveMap=map;mesh.material.userData.ownedTextures=[map];mesh.material.normalMap=null;mesh.userData.mirrorAtlas=true;return mesh;}
export function rootLanternModel(size=1.9){
 const mesh=landmarkSprite('lm_root_lantern',size),light=landmarkSprite('lm_root_lantern_on',size);
 mesh.material.emissiveMap=null;mesh.material.emissiveIntensity=0;
 // The extracted glow frame contains only petals/flame. Keep the wooden body single and stationary.
 light.material.map=light.material.emissiveMap;light.material.emissive.set('#ffffff');light.material.emissiveIntensity=1.2;
 light.material.depthWrite=false;light.position.set(0,size*(CHAPTER_ART.lm_root_lantern.foot-CHAPTER_ART.lm_root_lantern_on.foot),.015);
 light.quaternion.identity();light.visible=false;light.userData.rootLanternLight=true;mesh.add(light);return mesh;
}
export function purifyPillarModel(size:number,state:'bound'|'free'|'lit'){
 const mesh=landmarkSprite('lm_purify_pillar',size),material=mesh.material;
 mesh.userData.purifyState=state;
 material.color.set(state==='bound'?'#82728e':'#ffffff');
 material.emissive.set('#9ff3ec');material.emissiveIntensity=state==='lit'?.9:0;
 if(state!=='lit'){
  material.emissiveMap=null;
  const compile=material.onBeforeCompile,cache=material.customProgramCacheKey.bind(material);
  material.onBeforeCompile=(shader,renderer)=>{
   compile.call(material,shader,renderer);
   shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
    vec3 pillarPixel=texture2D(map,vMapUv).rgb;
    float cyan=step(pillarPixel.r*1.3,pillarPixel.g)*step(pillarPixel.r*1.2,pillarPixel.b)*step(.25,pillarPixel.g);
    if(vMapUv.y>.78&&cyan>.5)discard;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.21,.19),cyan);
   `);
  };
  material.customProgramCacheKey=()=>cache()+'-unlit-purify-pillar';
 }
 if(state==='bound'){
  const roots=blackRootModel(size*.9);roots.quaternion.identity();roots.position.set(0,.05,.045);
  roots.material.emissiveMap=null;roots.material.emissiveIntensity=0;
  mesh.add(roots);
 }
 return mesh;
}
export function petrifiedPersonModel(pose:string,size:number){
 const mesh=landmarkSprite('lm_petrified_person_'+(['a','b','c'].includes(pose)?pose:'a'),size);
 const wake={value:0},material=new THREE.MeshBasicMaterial({map:mesh.material.map,color:'#9ff3ec',transparent:true,alphaTest:.3,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.4,side:THREE.DoubleSide});
 material.onBeforeCompile=shader=>{shader.uniforms.gardenWake=wake;shader.fragmentShader='uniform float gardenWake;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n if(vMapUv.y>gardenWake)discard;');};
 material.customProgramCacheKey=()=> 'painted-garden-awakening-v1';
 const glow=new THREE.Mesh(mesh.geometry.clone(),material);glow.position.z=.02;glow.visible=false;glow.userData={ownedMaterial:true,gardenWake:wake};mesh.add(glow);return mesh;
}
export function floatingPlatformModel(variant:number){return landmarkSprite('lm_floating_stone_'+['s','m','l'][variant%3],2.48);}

export function bridgeGuardianModel(size:number){return landmarkSprite('lm_bridge_guardian',size);}
export function summitTelescopeModel(size:number){return landmarkSprite('summit-telescope',size);}
export function campSceneryModel(id:string,size:number){return landmarkSprite(id,size);}

export function blackRootModel(size:number,burnt=false){const mesh=landmarkSprite('nature_black_root',size);mesh.userData.burnt=burnt;if(burnt){mesh.material.color.set('#423c36');mesh.material.emissiveMap=null;mesh.material.emissiveIntensity=0;}return mesh;}
export function loreSteleModel(size=4.5){return landmarkSprite('rune-stele',size);}
export function lakeStepstoneModel(radius:number,spectral:boolean){return landmarkSprite(spectral?'lm_mirror_stepstone_ghost':'lm_mirror_stepstone_real',radius*2);}
export function beaconFlameModel(height=3){const mesh=landmarkSprite('beacon-flame',height);mesh.material.emissive.set('#9ff3ec');mesh.material.emissiveMap=mesh.material.map;mesh.material.emissiveIntensity=1.2;return mesh;}
export function beaconEmberModel(height=.55){return landmarkSprite('beacon_ember',height);}

export function naturalSceneryModel(kind:string,visualKind=kind,extent?:number){
 const depleted=visualKind.endsWith('_depleted');
 const id=(visualKind.startsWith('nature_')?visualKind:kind).replace(/_depleted$/,'');
 if(!redrawnProp(id)&&!Object.hasOwn(ORIGIN_LIFE_ART,id)&&!Object.hasOwn(CHAPTER_ART,id))return null;
 const mesh=landmarkSprite(id,extent??3);if(depleted){mesh.material.color.set('#596563');mesh.material.emissiveIntensity=0;mesh.material.emissiveMap=null;}return {geometry:mesh.geometry,material:mesh.material};
}

export function seedBellModel(index:number){const mesh=landmarkSprite('seed-bell-25d',.8+index*.025);mesh.userData.hollowBell=index;return mesh;}

export function hollowMushroomLampModel(){const mesh=landmarkSprite('mushroom-lamp-25d',.9);mesh.userData.hollowLamp=true;return mesh;}

export function observatoryDaisModel(radius=4.7){return landmarkSprite('observatory-dais-25d',radius*2);}

export function runeDoorModel(width=2.9){const mesh=landmarkSprite('lm_rune_door',width);const map=new THREE.TextureLoader().load('/openworld-art/v39/rune-door-states.png');map.colorSpace=THREE.SRGBColorSpace;map.minFilter=map.magFilter=THREE.NearestFilter;map.generateMipmaps=false;map.repeat.set(1/9,1);mesh.material.userData.spritePixelGrid=new THREE.Vector2(1728,192);mesh.material.map=map;mesh.material.emissiveMap=map;mesh.material.userData.ownedTextures=[map];mesh.material.normalMap=null;mesh.userData.doorAtlas=true;return mesh;}

export function waystonePedestalModel(){return landmarkSprite('lm_waystone_base',3.8);}
export function waystoneCrystalModel(){const mesh=landmarkSprite('fx_waystone_crystal',1.25);const map=mesh.material.map!.clone();map.repeat.set(1/8,1);map.needsUpdate=true;mesh.material.userData.ownedTextures=[map];mesh.material.map=map;mesh.material.emissiveMap=map;mesh.material.userData.spritePixelGrid=new THREE.Vector2(512,64);mesh.name='waystone-crystal';mesh.position.y=1.9;mesh.userData.waystoneActive={value:0};return mesh;}
export function fixedLandmarkFacing(){return facing.clone();}

export function disposeLandmarkMaterial(value:THREE.Material|THREE.Material[]){for(const material of Array.isArray(value)?value:[value]){for(const texture of material.userData.ownedTextures??[])texture.dispose();material.userData.ownedTextures=[];material.dispose();}}

/** Animate only the painted seal; an opened gate reveals the world through its arch. */
export function borderGateModel(size:number,sealed:boolean,colour:string){
 const mesh=landmarkSprite('lm_border_gate',size),material=mesh.material;
 const compile=material.onBeforeCompile,tint=new THREE.Color(colour);
 material.onBeforeCompile=(shader,renderer)=>{
  compile.call(material,shader,renderer);
  shader.uniforms.borderSealTime=landmarkEffectTime;
  shader.uniforms.borderSealTint={value:tint};
  shader.fragmentShader='uniform float borderSealTime;\n uniform vec3 borderSealTint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
   vec3 sealSample=texture2D(map,vMapUv).rgb;
   float sealRegion=step(.25,vMapUv.x)*step(vMapUv.x,.72)*step(.06,vMapUv.y)*step(vMapUv.y,.73);
   float sealPixel=sealRegion*step(sealSample.g*1.12,sealSample.r)*step(sealSample.g*1.25,sealSample.b)*step(.12,sealSample.b);
   ${sealed?'diffuseColor.rgb=mix(diffuseColor.rgb,borderSealTint*(.58+.25*sin(floor(vMapUv.y*96.0)*.24+floor(borderSealTime*4.0)*.35)),sealPixel*.7);':'if(sealPixel>.5)discard;'}
  `);
 };
 const cache=material.customProgramCacheKey.bind(material);material.customProgramCacheKey=()=>cache()+'-border-seal-'+sealed;
 mesh.userData.borderSealed=sealed;return mesh;
}

export function summitObservatoryModel(size=12){return landmarkSprite('summit-observatory',size);}
