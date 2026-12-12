import * as THREE from 'three';
import type {SpriteFrame} from './sprite-assets.ts';
import type {VillageActorKind} from './village-life.ts';
export const VILLAGE_ACTOR_KINDS:readonly VillageActorKind[]=['guard','man','woman','child','bard','dancer','lau','mo','dong','chai','khai'];
const sheets=new Map<VillageActorKind,SpriteFrame>(),frames=new Map<string,SpriteFrame>();
export async function loadVillageLifeArt(){
 await Promise.all(VILLAGE_ACTOR_KINDS.map(async kind=>{const loader=new THREE.TextureLoader(),base='/openworld-art/village-life/'+kind;const [map,normalMap]=await Promise.all([loader.loadAsync(base+'.png'),loader.loadAsync(base+'-normal.png')]);for(const t of [map,normalMap]){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}map.colorSpace=THREE.SRGBColorSpace;normalMap.colorSpace=THREE.NoColorSpace;sheets.set(kind,{map,normalMap});}));
}
export const villageActorSheet=(kind:VillageActorKind)=>sheets.get(kind);
/** UV frames retain the native 128px character detail, with no 64px canvas conversion. */
export function villageActorFrame(kind:VillageActorKind,index:number):SpriteFrame|null{
 const sheet=sheets.get(kind);if(!sheet)return null;index=((Math.floor(index)%32)+32)%32;const key=kind+':'+index,found=frames.get(key);if(found)return found;
 const crop=(source:THREE.Texture)=>{const t=source.clone();t.repeat.set(1/8,1/4);t.offset.set(index%8/8,(3-Math.floor(index/8))/4);t.needsUpdate=true;return t;};
 const result={map:crop(sheet.map),normalMap:crop(sheet.normalMap)};frames.set(key,result);return result;
}
