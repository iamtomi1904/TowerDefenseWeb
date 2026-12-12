import {ruinGroundBlend} from './ruin-ground.ts';
import {SILVER_LAKE} from './chapter-waterworks.ts';
import {nearbyVisualSites} from './visual-regions.ts';
import {smoothstep} from './noise.ts';

export interface ChapterGroundField {preset:{chapterOne?:boolean};biomeAt(x:number,z:number,y?:number):{id:string};roads:{at(x:number,z:number):boolean}}
export interface ChapterGroundSample{family:number;blend:number;tint?:readonly[number,number,number]}
const PALETTE_GROUND:Record<string,{family:number;tint:readonly[number,number,number]}>={
 L01:{family:4,tint:[1.08,1.06,.85]},L02:{family:4,tint:[.75,.68,.54]},L04:{family:1,tint:[1,1.02,.79]},
 L07:{family:2,tint:[.84,.87,.95]},L08:{family:2,tint:[.84,1,1.02]},L09:{family:2,tint:[.92,1,.88]},
 L10:{family:4,tint:[.73,.63,.59]},L11:{family:2,tint:[.78,.92,.98]},L12:{family:2,tint:[.95,.96,1.02]},L12b:{family:2,tint:[.75,1.09,1.17]},
 L14:{family:4,tint:[.93,.9,.69]},L15:{family:4,tint:[.72,.67,.43]},L16E:{family:2,tint:[1.05,.98,.71]},L16S:{family:2,tint:[.78,1,.88]},L16W:{family:2,tint:[1.05,.85,.7]},
 L17:{family:4,tint:[.95,.8,.64]},L18:{family:2,tint:[.86,1.04,.98]},L19:{family:4,tint:[.72,.87,.72]},L20:{family:2,tint:[.67,.76,.94]},L21:{family:2,tint:[.82,.91,1.16]}
};
/** Pearl-silver soil fades into the forest beyond the flowering pear belt. */
export function silverLakeGroundBlend(x:number,z:number){const r=Math.hypot((x-SILVER_LAKE.x)/SILVER_LAKE.radiusX,(z-SILVER_LAKE.z)/SILVER_LAKE.radiusZ);return 1-smoothstep(1.5,1.85,r);}
/** One atlas-family selection for the visible terrain and the explorer's map. */
export function chapterGroundSample(field:ChapterGroundField,x:number,z:number,y:number,water:number):ChapterGroundSample{
 if(y<water-.08)return {family:0,blend:0};
 if(field.preset.chapterOne){const ruin=ruinGroundBlend(x,z);if(ruin>0)return {family:9,blend:ruin};}
 if(field.preset.chapterOne){const silver=silverLakeGroundBlend(x,z);if(silver>0)return {family:8,blend:silver};}
 if(field.biomeAt(x,z,y).id==='taiga')return {family:5,blend:1};
 if(field.preset.chapterOne){
  let family=0,blend=0,priority=0;const sites=nearbyVisualSites(x,z);
  for(const [code,kind,edge]of [['L06',2,58],['L05',6,75],['L03',7,58],['L13',3,145],['L13b',2,38],['L16N',5,48]]as const){
   const site=sites.find(s=>s.code===code);if(!site)continue;const distance=Math.hypot(x-site.x,z-site.z),weight=1-smoothstep(edge-10,edge,distance),score=weight*(site.visualTier==='S'?1.3:1)/(1+distance/edge*.1);
   if(score>priority){priority=score;family=kind;blend=weight;}
  }
  if(family)return {family,blend};
  let chosen:ChapterGroundSample|undefined,best=0;
  for(const s of sites){const palette=PALETTE_GROUND[s.code];if(!palette)continue;const edge=s.code==='L03'?104:s.heroRadius??s.areaRadius,weight=1-smoothstep(edge-10,edge,Math.hypot(x-s.x,z-s.z)),score=weight*(s.visualTier==='S'?1.3:1);if(score>best){best=score;chosen={family:palette.family,blend:weight,tint:palette.tint};}}
  if(chosen)return chosen;
 }
 if(field.biomeAt(x,z,y).id==='taiga')return {family:5,blend:1};
 return {family:field.roads.at(x,z)?1:0,blend:1};
}
export function chapterGroundFamily(field:ChapterGroundField,x:number,z:number,y:number,water:number){return chapterGroundSample(field,x,z,y,water).family;}
/** Warm trails, weathered stone, violet marsh, blue flowers and snow from the scene atlas. */
export const MAP_GROUND_COLORS:Record<number,readonly [number,number,number]>={1:[178,151,104],2:[147,159,145],3:[109,106,126],4:[127,151,159],5:[188,206,204],6:[110,157,161],7:[216,181,116],8:[214,224,237],9:[150,159,169]};
