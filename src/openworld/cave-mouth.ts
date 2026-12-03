import {landmarkSprite} from './landmark-25d.ts';

import {caveSeed} from './cave-layout.ts';
import {createRng} from './noise.ts';
import {isBeaverCaveDoor} from './chapter-waterworks.ts';

/** The entrance advertises the same seed-derived tier as the map behind it. */
export function caveMouthVariant(seed:number,door:{x:number;z:number}){
 if(door.x===420&&door.z===-380)return 'l';
 if(door.x===16&&door.z===-8||isBeaverCaveDoor(door))return 's';
 const roll=createRng(caveSeed(seed,door.x,door.z)^0x91617)();return roll<.55?'s':roll<.85?'m':'l';
}
export function caveMouthArtId(seed:number,door:{x:number;z:number}){return door.x===420&&door.z===-380?'lm_cave_crystal_entrance':'prop_cave_mouth_'+caveMouthVariant(seed,door);}
export function createCaveMouth(seed:number,door:{x:number;z:number}){
 const variant=caveMouthVariant(seed,door),id=caveMouthArtId(seed,door);
 const stone=id==='lm_cave_crystal_entrance'?'#6d638e':variant==='s'?'#686d5d':'#707580';
 const mesh=landmarkSprite(id,{s:5.5,m:7,l:9}[variant]);

 mesh.name='cave-mouth';
 mesh.userData.caveVariant=variant;
 mesh.userData.artId=id;
 return mesh;
}
