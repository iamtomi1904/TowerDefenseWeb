import * as THREE from 'three';
import {caveSeed} from './cave-layout.ts';
import {createRng} from './noise.ts';
import {isBeaverCaveDoor} from './chapter-waterworks.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';

/** The entrance advertises the same seed-derived tier as the map behind it. */
export function caveMouthVariant(seed:number,door:{x:number;z:number}){
 if(door.x===420&&door.z===-380)return 'l';
 if(door.x===16&&door.z===-8||isBeaverCaveDoor(door))return 's';
 const roll=createRng(caveSeed(seed,door.x,door.z)^0x91617)();return roll<.55?'s':roll<.85?'m':'l';
}
export function caveMouthArtId(seed:number,door:{x:number;z:number}){return door.x===420&&door.z===-380?'lm_cave_crystal_entrance':'prop_cave_mouth_'+caveMouthVariant(seed,door);}
export function createCaveMouth(seed:number,door:{x:number;z:number}){
 const variant=caveMouthVariant(seed,door),id=caveMouthArtId(seed,door),entry=ORIGIN_LIFE_ART[id],art=redrawnProp(id)??redrawnProp('cave_entrance');if(!art)return null;
 const width={s:5.5,m:7,l:9}[variant],height=width*(entry?entry.height/entry.width:1),g=new THREE.PlaneGeometry(width,height);g.translate(0,((entry?.foot??1)-.5)*height,0);
 const material=createLitSpriteMaterial(art.map,art.normalMap);if(entry)material.userData.spritePixelGrid=new THREE.Vector2(entry.width,entry.height);if(art.glowMap){material.emissiveMap=art.glowMap;material.emissive.set('#9ff3ec');material.emissiveIntensity=.4;}
 const sprite=new THREE.Mesh(g,material);sprite.layers.set(1);sprite.name='cave-mouth';sprite.userData.caveVariant=variant;sprite.userData.artId=id;return sprite;
}
