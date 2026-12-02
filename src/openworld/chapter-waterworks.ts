/** A small authored tributary feeds the old river; its two banks stay navigable. */
export function reverseFalls(hour:number){return hour>=18&&hour<18.5;}
export const SILVER_FALLS={x:348,z:-232,pocketZ:-236,waystoneId:'waystone:silver-falls'} as const;

export function onFallsLanding(x:number,z:number){
 return Math.abs(x-SILVER_FALLS.x)<1.8&&z>=SILVER_FALLS.z-1.5&&z<=SILVER_FALLS.z+1;
}

export function inFallsPocket(x:number,z:number){
 return Math.abs(x-SILVER_FALLS.x)<2.1&&z>=SILVER_FALLS.pocketZ-1.4&&z<SILVER_FALLS.z-2;
}

export function silverFallsFloor(x:number,z:number,base:number,water:number,hour:number){
 if(!reverseFalls(hour)||Math.abs(x-SILVER_FALLS.x)>=2.1||z<SILVER_FALLS.pocketZ-1.4||z>SILVER_FALLS.z+2)
   return undefined;
 return Math.max(base,water+.15);
}
export const BEAVER_DAM={x:176,z:28} as const;
export type DamChoice='keep'|'break';
export function beaverDamPoint(generation=2){return generation===1?{x:-60,z:-59}:BEAVER_DAM;}
export function isBeaverCaveDoor(p:{x:number;z:number}){return p.x===176&&(p.z===18||p.z===38)||p.z===-59&&(p.x===-70||p.x===-50);}
export function chapterTributary(x:number,z:number){
 if(z< -24||z>66)return null;
 const fade=Math.min(1,(z+24)/6,(66-z)/6),center=176+Math.sin((z-28)*.035)*5;
 return {distance:Math.abs(x-center),width:Math.max(0,2.2*fade),kind:'stream' as const};
}
export function damWaterZone(choice:DamChoice|null,generation=2){if(choice&&generation===1)return {x:choice==='keep'?-70:-50,z:-59,halfX:8,halfZ:6,drop:.7};return choice?{x:176,z:choice==='keep'?18:38,halfX:6,halfZ:8,drop:.7}:null;}
export function damWaterLevel(x:number,z:number,base:number,choice:DamChoice|null,generation=2){const zone=damWaterZone(choice,generation);return zone&&Math.abs(x-zone.x)<=zone.halfX&&Math.abs(z-zone.z)<=zone.halfZ?base-zone.drop:base;}
export function damCaveDoor(choice:DamChoice|null,generation=2){const zone=damWaterZone(choice,generation);return zone?{x:zone.x,z:zone.z}:null;}
