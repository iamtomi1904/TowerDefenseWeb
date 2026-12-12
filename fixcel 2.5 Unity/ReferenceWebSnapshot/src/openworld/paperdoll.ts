import * as THREE from 'three';
import {paintGarment,paintHero,paintOutfitGlow,type HeroOutfit} from './hero-doll.ts';
import type {AvatarId} from './avatar.ts';
import type {SpriteAction, SpriteFrame} from './sprite-assets.ts';

const cache = new Map<string, SpriteFrame>();

function textureFrom(pixels: Uint8ClampedArray, normal = false): THREE.CanvasTexture {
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

/** Shared by world and character sheet. Recompose only on a new outfit/pose; never bake clothing into identity. */
export function outfitFrame(hero:AvatarId,equipped:HeroOutfit,direction:number,col:number,action:SpriteAction):SpriteFrame{
  const key=['outfit',hero,direction,col,action,...(['head','body','legs','feet'] as const).map(s=>equipped[s]??'')].join(':');
  const found=cache.get(key);if(found){cache.delete(key);cache.set(key,found);return found;}
  const pixels=paintHero(hero,direction,col,action,equipped),frame:SpriteFrame={map:textureFrom(pixels),normalMap:textureFrom(pixels,true),...(Object.values(equipped).some(id=>id?.startsWith('moonweave_'))?{glowMap:textureFrom(paintOutfitGlow(hero,direction,col,action,equipped,pixels))}:{})};
  cache.set(key,frame);
  if(cache.size>384){const oldest=cache.keys().next().value!;const previous=cache.get(oldest)!;previous.map.dispose();previous.normalMap.dispose();previous.glowMap?.dispose();cache.delete(oldest);}
  return frame;
}

/** A garment layer for one pose. The body sprite is not read or rewritten. */
export function garmentFrame(id: string, _slot: 'head' | 'body' | 'legs' | 'feet', direction: number, col: number, action: SpriteAction): SpriteFrame | null {
  const key = [id, direction, col, action].join(':');
  const existing = cache.get(key);
  if (existing) return existing;
  const pixels = paintGarment(id, direction, col, action);
  if (!pixels) return null;
  const frame = {map: textureFrom(pixels), normalMap: textureFrom(pixels, true)};
  cache.set(key, frame);
  return frame;
}
