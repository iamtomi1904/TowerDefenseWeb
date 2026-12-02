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
import * as THREE from 'three';

export type AvatarId = 'hooded' | 'human';
export type SpriteAction = 'walk' | 'run' | 'attack' | 'hit';
export interface SpriteFrame {map: THREE.Texture; normalMap: THREE.Texture;glowMap?:THREE.Texture}
const packs = new Map<string, SpriteFrame[][]>();
let pine: SpriteFrame | null = null;
const props = new Map<string, SpriteFrame>();
const weapons = new Map<string, SpriteFrame>();
const armor: SpriteFrame[] = [];const animalPacks=new Map<string,SpriteFrame[][]>();
const chapterActors=new Map<string,SpriteFrame[][]>();
const base = '/openworld-art/v2/';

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
async function avatar(id: AvatarId): Promise<void> {
  const [map, normal] = await Promise.all([
    texture(id, false, '/openworld-art/v4/'), texture(id + '-normal', true, '/openworld-art/v4/')
  ]);
  for (const [action, firstRow] of [['walk', 0], ['attack', 3], ['hit', 6]] as const) {
    packs.set(`${id}:${action}`, [0, 1, 2].map(direction => [0, 1, 2, 3].map(col => ({
      map: frame(map, col, firstRow + direction), normalMap: frame(normal, col, firstRow + direction, true)
    }))));
  }
  packs.set(`${id}:run`, [0, 1, 2].map(direction => [0, 1, 2, 3].map(col => ({
    map: frame(map, col, direction), normalMap: frame(normal, col, direction, true)
  }))));
  // Atlas GPU textures are not rendered. Frame canvases retain their own pixel data.
  map.dispose(); normal.dispose();
}
export async function loadSpriteAssets(includeForest = false): Promise<void> {
  if(includeForest) await Promise.all(['stone_pick','iron_pick'].map(async key=>{
    const [map,normalMap]=await Promise.all([texture(key,false,'/openworld-art/v6/equipment/'),texture(key+'-normal',true,'/openworld-art/v6/equipment/')]);weapons.set(key,{map,normalMap});
  }));
  if(includeForest) await Promise.all(Object.keys(FOREST).map(async key => {
    const [map,normalMap] = await Promise.all([texture(key,false,natureArtDirectory(key)),texture(key+'-normal',true,natureArtDirectory(key))]);
    props.set(key,{map,normalMap});
  }));
  const [map, normalMap] = await Promise.all([texture('pine'), texture('pine-normal', true), avatar('hooded'), avatar('human')]);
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
    await Promise.all(['npc_villager_a','npc_villager_b'].map(async id=>{const directory='/openworld-art/origin-life/actors/';const [map,normal]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory)]);chapterActors.set(id,Array.from({length:9},(_,row)=>Array.from({length:4},(_,col)=>({map:frame(map,col,row),normalMap:frame(normal,col,row,true)}))));map.dispose();normal.dispose();}));
    await Promise.all(['village_bench','village_pavilion','village_market','village_chicken','village_pig','village_coop','village_granary','prop_market_stall','prop_barrel_crate_barrel','prop_barrel_crate_stack','prop_hay_bale','nature_snow_pine','nature_lily_pad'].map(async name=>{const directory='/openworld-art/origin-life/world/';const [map,normalMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);props.set(name,{map,normalMap});}));
    await Promise.all(['s','m','l'].map(async size=>{const name='prop_cave_mouth_'+size,directory='/openworld-art/origin-life/world/';const [map,normalMap,glowMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory),size==='l'?texture(name+'-glow',false,directory):undefined]);props.set(name,{map,normalMap,glowMap});}));
    {const id='lm_cave_crystal_entrance',directory='/openworld-art/origin-life/world/';const [map,normalMap,glowMap]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory),texture(id+'-glow',false,directory)]);props.set(id,{map,normalMap,glowMap});}
    {const id='prop_windmill',directory='/openworld-art/origin-life/world/';const [map,normalMap]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory)]);props.set(id,{map,normalMap});}
    {const id='prop_windmill_wings',directory='/openworld-art/origin-life/actors/';const [map,normal]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory)]);chapterActors.set(id,[Array.from({length:4},(_,col)=>({map:frame(map,col,0,false,256),normalMap:frame(normal,col,0,true,256)}))]);map.dispose();normal.dispose();}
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
        chapterActors.set(key,Array.from({length:rows},(_,row)=>Array.from({length:4},(_,col)=>({
          map:frame(map,col,row,false,size),normalMap:frame(normal,col,row,true,size),...(glow?{glowMap:frame(glow,col,row)}:{})
        }))));
        map.dispose();normal.dispose();glow?.dispose();
      })
    ));
    {const id='npc_elder_lau_keeper',directory='/openworld-art/origin-life/actors/';const [map,normal,glow]=await Promise.all([texture(id,false,directory),texture(id+'-normal',true,directory),texture(id+'-glow',false,directory)]);chapterActors.set(id,Array.from({length:9},(_,row)=>Array.from({length:4},(_,col)=>({map:frame(map,col,row),normalMap:frame(normal,col,row,true),glowMap:frame(glow,col,row)}))));map.dispose();normal.dispose();glow.dispose();}
    await Promise.all([['npc_moc_linh_elder',6],['npc_moc_linh_hide',1]].map(async([id,rows])=>{const name=String(id),directory='/openworld-art/origin-life/actors/';const [map,normal,glow]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory),texture(name+'-glow',false,directory)]);chapterActors.set(name,Array.from({length:Number(rows)},(_,row)=>Array.from({length:4},(_,col)=>({map:frame(map,col,row),normalMap:frame(normal,col,row,true),glowMap:frame(glow,col,row)}))));map.dispose();normal.dispose();glow.dispose();}));
    await Promise.all(Object.keys(ANIMALS).map(async id=>{
      const frog=id==='animal_marsh_frog',directory=frog?'/openworld-art/origin-life/':V35_ITEMS.includes(id)?'/openworld-art/v35/':id==='animal_bat'?'/openworld-art/v13/':'/openworld-art/v11/',name=frog||id==='animal_bat'||V35_ITEMS.includes(id)?id+'-atlas':id;
      const [map,normal]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);
      animalPacks.set(id,Array.from({length:6},(_,row)=>Array.from({length:4},(_,col)=>{
        const x=frog?(row<3?col+2:col%2):col,y=frog?row%3:row;
        return {map:frame(map,x,y),normalMap:frame(normal,x,y,true)};
      })));map.dispose();normal.dispose();
    }));
    await Promise.all(['crop_wheat',...(Object.hasOwn(CHAPTER_ART,'nature_blue_bell')?['nature_blue_bell']:[]),...Object.keys(CATALOG_GEAR),...Object.keys(CATALOG_FURNITURE).map(id=>'furn_'+id),...Object.keys(ANIMALS),'torch'].map(async name=>{const directory=Object.hasOwn(ORIGIN_LIFE_ART,name)?'/openworld-art/origin-life/world/':Object.hasOwn(CHAPTER_ART,name)?'/openworld-art/v40/world/':V37_ITEMS.includes(name)?'/openworld-art/v37/world/':V35_ITEMS.includes(name)?'/openworld-art/v35/world/':name==='fishing_rod'?'/openworld-art/v14/world/':V13_ITEMS.includes(name)?'/openworld-art/v13/world/':V12_ITEMS.includes(name)?'/openworld-art/v12/world/':V10_ITEMS.includes(name)?'/openworld-art/v10/world/':REPAINTED_ITEMS.includes(name)?'/openworld-art/v8/world/':name.startsWith('furn_')?'/openworld-art/v9/world/':'/openworld-art/v6/world/';const [map,normalMap]=await Promise.all([texture(name,false,directory),texture(name+'-normal',true,directory)]);if(Object.hasOwn(CATALOG_GEAR,name))weapons.set(name,{map,normalMap});else props.set(name,{map,normalMap});}));
    await Promise.all(['house_hut','house_cabin','house_stone_house','cave_entrance'].map(async name=>{const [map,normalMap]=await Promise.all([texture(name,false,'/openworld-art/v8/world/'),texture(name+'-normal',true,'/openworld-art/v8/world/')]);props.set(name,{map,normalMap});}));
    for(const [legacy,nature] of [['pine_tree','nature_pine'],['oak_tree','nature_oak'],['boulder','nature_boulder'],['mushroom','nature_cap_mushroom'],['iron_ore','nature_iron'],['clay','nature_clay_bank'],['fiber_patch','nature_grass']])props.set(legacy,props.get(nature)!);
  }
}
export function redrawnPine(): SpriteFrame | null {return pine;}
export function redrawnProp(key: string): SpriteFrame | null {return props.get(key) ?? null;}
export function weaponFrame(key: string): SpriteFrame | null {return weapons.get(key) ?? null;}
export function armorFrame(direction: number): SpriteFrame | null {return armor[direction] ?? null;}
export function sharedAvatarFrame(id:AvatarId,action:SpriteAction,direction:number,col:number):SpriteFrame|null{return packs.get(`${id}:${action}`)?.[direction]?.[col]??null;}
export function avatarFrames(id: AvatarId, action: SpriteAction): SpriteFrame[][] | null {
  const frames = packs.get(`${id}:${action}`);
  if (!frames) return null;
  // Per-player texture objects can be disposed when switching avatars without destroying the library.
  return frames.map(direction => direction.map(source => {
    const map = source.map.clone(), normalMap = source.normalMap.clone();
    map.needsUpdate = normalMap.needsUpdate = true;
    return {map, normalMap};
  }));
}

export function animalFrame(id:string,action:boolean,direction:number,col:number):SpriteFrame|null{return animalPacks.get(id)?.[direction+(action?3:0)]?.[col]??null;}

export function chapterActorFrame(id:string,action:'walk'|'act'|'hit',direction:number,col:number,phase=1){
  const atlas=chapterActors.get(id+'-phase-'+phase)??chapterActors.get(id);
  return atlas?.[(action==='hit'?6:action==='act'?3:0)+direction]?.[col%4]??(action==='hit'?atlas?.[direction]?.[col%4]:null)??null;
}
