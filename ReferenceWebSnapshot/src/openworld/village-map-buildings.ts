import {architectureFor} from './building-architecture.ts';
import {buildingSignFor} from './building-sign-design.ts';
export interface VillageMapBuilding{id:string;kind:string;x:number;z:number;rotation?:number}
/** The actual derived village buildings, not guessed positions inside unexplored land. */
export function visibleVillageBuildings(seen:(x:number,z:number)=>boolean,buildings:Iterable<VillageMapBuilding>){
 return [...buildings].flatMap(b=>{
  const def=architectureFor(b.kind),symbol=buildingSignFor(b.kind)??({central_warehouse:'goods',forge:'tools',windmill:'town',well:'well',watchtower:'barracks'} as Record<string,string>)[b.kind];if(!def||!symbol||!b.id.startsWith('public:')||Math.hypot(b.x+80,b.z)>125)return [];
  const rotated=Math.abs(Math.round(b.rotation??0)%2),width=rotated?def.depth:def.width,depth=rotated?def.width:def.depth;
  if(![[0,0],[-width/2,-depth/2],[width/2,-depth/2],[-width/2,depth/2],[width/2,depth/2]].every(([x,z])=>seen(b.x+x,b.z+z)))return [];
  return [{...b,name:def.name,symbol,width,depth}];
 }).sort((a,b)=>Number(b.kind==='town_hall')-Number(a.kind==='town_hall')||a.kind.localeCompare(b.kind)||a.id.localeCompare(b.id));
}
