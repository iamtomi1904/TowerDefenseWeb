import {LUNAR_ITEM_ART} from './lunar-item-art.ts';
import {loadSilverLakeArt} from './silver-lake-art.ts';
import {isPlayerBridge} from './player-bridge.ts';
import {loadVillageLifeArt} from './village-life-art.ts';
import {VILLAGE_FLOWER_SPECIES} from './village-flower-art.ts';
import {orientedBuildingArt} from './public-building-art.ts';
import {FARM_BUILDING_ART} from './farm-building-art.ts';
import {PUBLIC_BUILDINGS,architectureFor} from './building-architecture.ts';
import {FARM_BUILDINGS} from './farm-buildings.ts';
import {V37_ITEMS} from './item-art.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {V35_ITEMS} from './item-art.ts';
import {V13_ITEMS}from './item-art-v13.ts';
import {V12_ITEMS} from './item-art-v12.ts';
import {REPAINTED_ITEMS,V10_ITEMS} from './item-art.ts';
import {CATALOG_GEAR,CATALOG_FURNITURE,ANIMALS} from './catalog-data.ts';
import {natureArtDirectory} from './art-style.ts';
import {FOREST} from './forest-data.ts';
import {type AvatarId} from './avatar.ts';
import {paintHero} from './hero-doll.ts';
import {type HeroAction} from './hero-poses.ts';
import * as THREE from 'three';

export type {AvatarId} from './avatar.ts';
export type SpriteAction = HeroAction;
export interface SpriteFrame {map: THREE.Texture; normalMap: THREE.Texture;glowMap?:THREE.Texture}
const heroPoses = new Map<string, SpriteFrame>();
let pine: SpriteFrame | null = null;
const props = new Map<string, SpriteFrame>();
const weapons = new Map<string, SpriteFrame>();
const armor: SpriteFrame[] = [];
const animalPacks=new Map<string,{sheet:SpriteFrame;frames:Map<number,SpriteFrame>}>();
interface ActorAtlas {sheet:SpriteFrame;rows:number;size:number;poses:Map<number,SpriteFrame>}
const chapterActors=new Map<string,ActorAtlas>();
function registerActor(id:string,map:THREE.Texture,normalMap:THREE.Texture,rows:number,size=64,glowMap?:THREE.Texture){
  chapterActors.set(id,{sheet:{map,normalMap,glowMap},rows,size,poses:new Map()});
}
const base = '/openworld-art/v2/';
let broadleafAtlas: THREE.Texture | null = null;
export const broadleafTexture=()=>broadleafAtlas;
const treeLandmarkTextures=new Map<string,THREE.Texture>();
export const treeLandmarkTexture=(name:string)=>treeLandmarkTextures.get(name);

async function texture(name: string, normal = false, directory = base): Promise<THREE.Texture> {
  const map = await new THREE.TextureLoader().loadAsync(directory + name + '.png');
  map.colorSpace = normal ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  return map;
}
function frame(texture: THREE.Texture, col: number, row: number, normal = false,size=64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(texture.image as CanvasImageSource, col * size, row * size, size, size, 0, 0, size, size);
  const result = new THREE.CanvasTexture(canvas);
  result.colorSpace = normal ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  result.magFilter = result.minFilter = THREE.NearestFilter;
  result.generateMipmaps = false;
  return result;
}
function pixelsToFrame(pixels: Uint8ClampedArray, normal = false): THREE.CanvasTexture {
  const size = Math.round(Math.sqrt(pixels.length / 4));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(pixels), size, size), 0, 0);
  if (normal) {ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = '#8080ff'; ctx.fillRect(0, 0, size, size);}
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = normal ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  return map;
}

/** Both playable heroes share a rig; starter clothes are composed from wearable definitions. */
function storyHeroFrame(id:AvatarId,action:HeroAction,direction:number,col:number):SpriteFrame {
  const key=[id,action,direction,col].join(':');
  let pose=heroPoses.get(key);
  if(!pose){
    const pixels=paintHero(id,direction,col,action);
    pose={map:pixelsToFrame(pixels),normalMap:pixelsToFrame(pixels,true)};
    heroPoses.set(key,pose);
  }
  return pose;
}

export async function loadSpriteAssets(includeForest = false): Promise<void> {
  const landscapeReady=includeForest?Promise.all([
    broadleafAtlas?Promise.resolve():texture('broadleaf-canopy',false,'/openworld-art/origin-life/world/').then(map=>{broadleafAtlas=map;}).catch(()=>{}),
  ]):undefined;

  await landscapeReady;
  if(includeForest)await Promise.all(Object.keys(FARM_BUILDING_ART).map(async name=>{const directory=FARM_BUILDING_ART[name].world.slice(0,FARM_BUILDING_ART[name].world.lastIndexOf('/')+1);const [map,normalMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);const glowMap=FARM_BUILDING_ART[name].glow?await texture(name+'-glow',false,directory):undefined;props.set(name,{map,normalMap,glowMap});}));
  if(includeForest) await Promise.all([
    ...['stone_pick','iron_pick'].map(async key=>{
    const [map,normalMap]=await Promise.all([texture(key,false,'/openworld-art/v6/equipment/'),texture(key+'-normal',true,'/openworld-art/v6/equipment/')]);weapons.set(key,{map,normalMap});
  }),
    ...Object.keys(FOREST).map(async key => {
    const [map,normalMap] = await Promise.all([texture(key,false,natureArtDirectory(key)),texture(key+'-normal',true,natureArtDirectory(key))]);
    props.set(key,{map,normalMap});
    }),
  ]);
  const [map, normalMap] = await Promise.all([texture('pine'), texture('pine-normal', true)]);
  pine = {map, normalMap};
  const [armorMap, armorNormal] = await Promise.all([texture('armor', false, '/openworld-art/v4/'), texture('armor-normal', true, '/openworld-art/v4/')]);
  for (let col = 0; col < 3; col++) armor.push({map: frame(armorMap, col, 0), normalMap: frame(armorNormal, col, 0, true)});
  armorMap.dispose(); armorNormal.dispose();
  await Promise.all(['axe', 'sword'].map(async name => {
    const [map, normalMap] = await Promise.all([texture(name, false, '/openworld-art/v4/'), texture(name + '-normal', true, '/openworld-art/v4/')]);
    weapons.set(name, {map, normalMap});
  }));
  await Promise.all(['branch', 'pebble', 'fiber', 'clay', 'ore', 'wood_axe', 'wood_sword'].map(async name => {
    const [map, normalMap] = await Promise.all([texture(name, false, '/openworld-art/v5/'), texture(name + '-normal', true, '/openworld-art/v5/')]);
    if (name.startsWith('wood_')) weapons.set(name, {map, normalMap});
    else props.set(({branch: 'loose_branch', pebble: 'pebble', fiber: 'fiber_patch', clay: 'clay', ore: 'iron_ore'} as Record<string, string>)[name], {map, normalMap});
  }));
  await Promise.all(['mushroom', 'slime', 'boulder', 'stump', 'pillar'].map(async name => {
    const [map, normalMap] = await Promise.all([texture(name, false, '/openworld-art/v3/'), texture(name + '-normal', true, '/openworld-art/v3/')]);
    props.set(name === 'slime' ? 'blue_slime' : name === 'pillar' ? 'ruin_pillar' : name, {map, normalMap});
  }));
  if(includeForest){
    await Promise.all([loadVillageLifeArt(),loadSilverLakeArt()]);
    await Promise.all(['npc_villager_a','npc_villager_b'].map(async id=>{const directory='/openworld-art/origin-life/actors/';const [map,normal]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory)]);registerActor(id,map,normal,9);}));
    await Promise.all([...VILLAGE_FLOWER_SPECIES,'village_water_trough','village_pharmacy','village_bench','village_pavilion','village_market','village_chicken','village_pig','village_coop','village_granary','prop_market_stall','prop_barrel_crate_barrel','prop_barrel_crate_stack','prop_hay_bale','nature_snow_pine','nature_lily_pad'].map(async name=>{const directory='/openworld-art/origin-life/world/';const [map,normalMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);props.set(name,{map,normalMap});}));
    await Promise.all(['s','m','l'].map(async size=>{const name='prop_cave_mouth_'+size,directory='/openworld-art/origin-life/world/';const [map,normalMap,glowMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory),size==='l'?texture(name+'-glow',false,directory):undefined]);props.set(name,{map,normalMap,glowMap});}));
    {const id='lm_cave_crystal_entrance',directory='/openworld-art/origin-life/world/';const [map,normalMap,glowMap]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory),texture(id+'-glow',false,directory)]);props.set(id,{map,normalMap,glowMap});}
    {const id='prop_windmill',directory='/openworld-art/origin-life/world/';const [map,normalMap]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory)]);props.set(id,{map,normalMap});}
    {const id='prop_windmill_wings',directory='/openworld-art/origin-life/actors/';const [map,normal]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory)]);registerActor(id,map,normal,1,256);}
    await Promise.all(['ruined-wall-low','ruined-wall-arch'].map(async id => {
      const map = await texture(id,false,'/openworld-art/v39/');
      const normalMap = new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);
      normalMap.needsUpdate = true;
      props.set(id,{map,normalMap});
    }));
    const phaseAtlases:Record<string,number[]>={boss_slime_king_rot:[2,3],boss_root_guardian:[2]};
    await Promise.all(Object.entries(CHAPTER_ART).filter(([,entry])=>entry.type==='actor'||String(entry.type)==='boss').flatMap(([id,entry])=>
      [1,...(phaseAtlases[id]??[])].map(async phase=>{
        const key=phase===1?id:id+'-phase-'+phase;
        const native=ORIGIN_LIFE_ART[key],directory=native?.type==='actor'?'/openworld-art/origin-life/actors/':'/openworld-art/v40/actors/',size=(entry as {frameSize?:number}).frameSize??64,rows=native?.frames===36?9:6;
        const [map,normal,glow]=await Promise.all([texture(key,false,directory),texture(key+'-normal',true,directory),id==='npc_moc_linh'?texture(key+'-glow',false,directory):undefined]);
        registerActor(key,map,normal,rows,size,glow);
      })
    ));
    {const id='npc_elder_lau_keeper',directory='/openworld-art/origin-life/actors/';const [map,normal,glow]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory),texture(id+'-glow',false,directory)]);registerActor(id,map,normal,9,64,glow);}
    await Promise.all([['npc_moc_linh_elder',6],['npc_moc_linh_hide',1]].map(async([id,rows])=>{const name=String(id),directory='/openworld-art/origin-life/actors/';const [map,normal,glow]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory),texture(name+'-glow',false,directory)]);registerActor(name,map,normal,Number(rows),64,glow);}));
    await Promise.all(Object.keys(ANIMALS).map(async id=>{
      const frog=id==='animal_marsh_frog',directory=frog?'/openworld-art/origin-life/':V35_ITEMS.includes(id)?'/openworld-art/v35/':id==='animal_bat'?'/openworld-art/v13/':'/openworld-art/v11/',name=frog||id==='animal_bat'||V35_ITEMS.includes(id)?id+'-atlas':id;
      const [map,normal]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);
      animalPacks.set(id,{sheet:{map,normalMap:normal},frames:new Map()});
    }));
    await Promise.all(['crop_wheat',...(Object.hasOwn(CHAPTER_ART,'nature_blue_bell')?['nature_blue_bell']:[]),...Object.keys(CATALOG_GEAR),...Object.keys(CATALOG_FURNITURE).filter(id=>!isPlayerBridge(id)&&!Object.hasOwn(FARM_BUILDINGS,id)&&!Object.hasOwn(PUBLIC_BUILDINGS,id)).map(id=>'furn_'+id),...Object.keys(ANIMALS),'torch'].map(async name=>{const directory=Object.hasOwn(LUNAR_ITEM_ART,name)?'/openworld-art/lunar-items/':Object.hasOwn(ORIGIN_LIFE_ART,name)?'/openworld-art/origin-life/world/':Object.hasOwn(CHAPTER_ART,name)?'/openworld-art/v40/world/':V37_ITEMS.includes(name)?'/openworld-art/v37/world/':V35_ITEMS.includes(name)?'/openworld-art/v35/world/':name==='fishing_rod'?'/openworld-art/v14/world/':V13_ITEMS.includes(name)?'/openworld-art/v13/world/':V12_ITEMS.includes(name)?'/openworld-art/v12/world/':V10_ITEMS.includes(name)?'/openworld-art/v10/world/':REPAINTED_ITEMS.includes(name)?'/openworld-art/v8/world/':name.startsWith('furn_')?'/openworld-art/v9/world/':'/openworld-art/v6/world/';const [map,normalMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);if(Object.hasOwn(CATALOG_GEAR,name))weapons.set(name,{map,normalMap});else props.set(name,{map,normalMap});}));
    await Promise.all(['house_hut','house_cabin','house_stone_house','cave_entrance'].filter(name=>!Object.hasOwn(FARM_BUILDING_ART,name)).map(async name=>{const [map,normalMap]=await Promise.all([texture(name,false,'/openworld-art/v8/world/'),texture(name+'-normal',true,'/openworld-art/v8/world/')]);props.set(name,{map,normalMap});}));
    for(const [legacy,nature] of [['pine_tree','nature_pine'],['oak_tree','nature_oak'],['boulder','nature_boulder'],['mushroom','nature_cap_mushroom'],['iron_ore','nature_iron'],['clay','nature_clay_bank'],['fiber_patch','nature_grass']])props.set(legacy,props.get(nature)!);
  }
}
export function redrawnPine(): SpriteFrame | null {return pine;}
export function redrawnProp(key:string,rotation=0):SpriteFrame|null{const kind=key.replace(/^furn_/,''),base=architectureFor(kind)?.art??key;return props.get(orientedBuildingArt(base,rotation))??props.get(base)??props.get(key)??null;}
export function weaponFrame(key: string): SpriteFrame | null {return weapons.get(key) ?? null;}
export function armorFrame(direction: number): SpriteFrame | null {return armor[direction] ?? null;}
export function sharedAvatarFrame(id:AvatarId,action:SpriteAction,direction:number,col:number):SpriteFrame|null{return Number.isInteger(direction)&&direction>=0&&direction<4&&Number.isInteger(col)&&col>=0&&col<4?storyHeroFrame(id,action,direction,col):null;}
export function avatarFrames(id: AvatarId, action: SpriteAction): SpriteFrame[][] | null {

  // Per-player texture objects can be disposed when switching avatars without destroying the library.
  return Array.from({length:4},(_,direction)=>Array.from({length:4},(_,col)=>{
    const source=storyHeroFrame(id,action,direction,col);
    const map = source.map.clone(), normalMap = source.normalMap.clone();
    map.needsUpdate = normalMap.needsUpdate = true;
    return {map, normalMap};
  }));
}

export function animalFrame(id:string,action:boolean,direction:number,col:number):SpriteFrame|null{
  const pack=animalPacks.get(id);
  if(!pack||!Number.isInteger(direction)||direction<0||direction>2||!Number.isInteger(col)||col<0||col>3)return null;
  const frog=id==='animal_marsh_frog';
  const x=frog?(action?col%2:col+2):col;
  const y=direction+(action&&!frog?3:0);
  const key=y*8+x;
  let pose=pack.frames.get(key);
  if(!pose){
    pose={map:frame(pack.sheet.map,x,y),normalMap:frame(pack.sheet.normalMap,x,y,true)};
    pack.frames.set(key,pose);
  }
  return pose;
}

export function chapterActorFrame(id:string,action:'walk'|'act'|'hit',direction:number,col:number,phase=1){
  const atlas=chapterActors.get(id+'-phase-'+phase)??chapterActors.get(id);
  if(!atlas)return null;
  let row=(action==='hit'?6:action==='act'?3:0)+direction;
  if(action==='hit'&&row>=atlas.rows)row=direction;
  const x=col%4;
  if(!Number.isInteger(row)||row<0||row>=atlas.rows||!Number.isInteger(x)||x<0)return null;
  const key=row*4+x;
  let pose=atlas.poses.get(key);
  if(!pose){
    const {sheet,size}=atlas;
    pose={map:frame(sheet.map,x,row,false,size),normalMap:frame(sheet.normalMap,x,row,true,size)};
    if(sheet.glowMap)pose.glowMap=frame(sheet.glowMap,x,row);
    atlas.poses.set(key,pose);
  }
  return pose;
}
