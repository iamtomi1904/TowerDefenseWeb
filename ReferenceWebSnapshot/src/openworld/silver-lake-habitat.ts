import {SILVER_LAKE,inSilverLake,onFallsBankPath} from './chapter-waterworks.ts';
export type SilverLakeArt='moon-stone'|'moon-beast'|'moon-wall'|'moon-willow'|'moon-lamp'|'moon-grass'|'moonflower'|'silver-aquatic'|'silver-lotus'|'white-pear'|'silver-lake-ruin';
export interface SilverLakePlant{x:number;z:number;kind:SilverLakeArt;size:number;phase:number}
export function silverLakeHabitatPlan(){
 const out:SilverLakePlant[]=[],point=(angle:number,r:number)=>({x:SILVER_LAKE.x+Math.cos(angle)*SILVER_LAKE.radiusX*r,z:SILVER_LAKE.z+Math.sin(angle)*SILVER_LAKE.radiusZ*r});
 for(let i=0;i<156;i++)out.push({...point(i*2.399963,1.08+(i%7)*.065),kind:'moon-grass',size:1.5+(i%4)*.2,phase:i});
 for(let i=0;i<64;i++){const a=i*2.399963,r=1.1+(i%5)*.055;out.push({...point(a,r),kind:'moonflower',size:1.7+(i%3)*.15,phase:i});}
 for(let i=0;i<112;i++)out.push({...point(i*2.399963,.85+(i%5)*.022),kind:'silver-aquatic',size:1.7+(i%4)*.18,phase:i});
 for(let i=0;i<8;i++)out.push({...point(i*2.399963,Math.sqrt((i+.5)/8)*.46),kind:'silver-lotus',size:5.0+(i%3)*.45,phase:i});
 for(let i=0;i<24;i++)out.push({...point(i*Math.PI*2/24+.15,1.24+(i%3)*.14),kind:'white-pear',size:7.5+(i%3)*.5,phase:i});
 for(const [a,r]of [[.7,1.45],[2.5,1.32],[4.2,1.4]])out.push({...point(a,r),kind:'silver-lake-ruin',size:10,phase:a});
 for(const a of [.4,1.7,3.1,4.8])out.push({...point(a,1.45),kind:'moon-lamp',size:3.8,phase:a});
 return out.filter(p=>!onFallsBankPath(p.x,p.z));
}
export const SILVER_STAG_HOMES=Array.from({length:7},(_,i)=>({id:'animal:-703:'+i,x:SILVER_LAKE.x-12+(i%4)*5,z:SILVER_LAKE.z+SILVER_LAKE.radiusZ+7+Math.floor(i/4)*5}));
export function silverLakePlacement(kind:SilverLakeArt,ground:number,water:number){
 return kind==='silver-lotus'?ground<water-.4:kind==='silver-aquatic'?ground<water+.08&&ground>water-1.9:ground>water+.15;
}
/** Terrestrial herd never wanders into the lake or through the waterfall outlet. */
export const silverStagOnLand=(x:number,z:number)=>!inSilverLake(x,z,1.04)&&Math.hypot(x-SILVER_LAKE.x,z-SILVER_LAKE.z)<65;
