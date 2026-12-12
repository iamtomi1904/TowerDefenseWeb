import * as THREE from 'three';
import type {SilverLakeArt} from './silver-lake-habitat.ts';
export const SILVER_LAKE_ART:Record<SilverLakeArt,{width:number;height:number}>={'moon-stone':{width:256,height:256},'moon-beast':{width:256,height:320},'moon-wall':{width:320,height:192},'moon-willow':{width:256,height:320},'moon-lamp':{width:160,height:224},'moon-grass':{width:128,height:160},moonflower:{width:128,height:160},'silver-aquatic':{width:128,height:160},'silver-lotus':{width:192,height:192},'white-pear':{width:256,height:320},'silver-lake-ruin':{width:256,height:256}};
export interface LakeFrame{map:THREE.Texture;normalMap:THREE.Texture;glowMap:THREE.Texture}
const frames=new Map<string,LakeFrame>();
export async function loadSilverLakeArt(){await Promise.all([...Object.keys(SILVER_LAKE_ART),'silver-stag','silver-stag-graze','silver-dragonfly','white-butterfly'].map(async id=>{const loader=new THREE.TextureLoader(),base='/openworld-art/silver-lake/'+id,[map,normalMap,glowMap]=await Promise.all(['','-normal','-glow'].map(s=>loader.loadAsync(base+s+'.png?v=moon-sanctuary-20261206-r3')));for(const t of [map,normalMap,glowMap]){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}map.colorSpace=glowMap.colorSpace=THREE.SRGBColorSpace;normalMap.colorSpace=THREE.NoColorSpace;frames.set(id,{map,normalMap,glowMap});}));}
export const silverLakeArt=(id:string)=>frames.get(id);
const deerFrames=new Map<number,LakeFrame>();
export function silverStagFrame(direction:number,column:number,idle=false){const sheet=frames.get('silver-stag');if(!sheet)return null;const row=direction+(idle?3:0),index=row*4+column;let frame=deerFrames.get(index);if(frame)return frame;
 const crop=(source:THREE.Texture)=>{const t=source.clone();t.repeat.set(1/4,1/6);t.offset.set(column/4,(5-row)/6);t.needsUpdate=true;return t;};frame={map:crop(sheet.map),normalMap:crop(sheet.normalMap),glowMap:crop(sheet.glowMap)};deerFrames.set(index,frame);return frame;}

const grazingFrames=new Map<number,LakeFrame>();
export function silverStagGrazingFrame(direction:number,column:number){const sheet=frames.get('silver-stag-graze');if(!sheet)return silverStagFrame(direction,column,true);const index=direction*4+column;let frame=grazingFrames.get(index);if(frame)return frame;const crop=(source:THREE.Texture)=>{const t=source.clone();t.repeat.set(.25,1/3);t.offset.set(column/4,(2-direction)/3);t.needsUpdate=true;return t;};frame={map:crop(sheet.map),normalMap:crop(sheet.normalMap),glowMap:crop(sheet.glowMap)};grazingFrames.set(index,frame);return frame;}
