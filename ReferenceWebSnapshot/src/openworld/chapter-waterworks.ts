/** Authored watershed: a high spring/stream, cliff, plunge pool and low outlet. */
export function reverseFalls(hour:number){return hour>=18&&hour<18.5;}
export const SILVER_FALLS={x:348,z:-232,pocketZ:-236,waystoneId:'waystone:silver-falls',lipX:346,headX:190,outletX:428,halfWidth:8} as const;
export const SILVER_LAKE={name:'Hồ Bạc',x:224,z:-236,radiusX:34,radiusZ:26} as const;
export function inSilverLake(x:number,z:number,margin=1){return Math.pow((x-SILVER_LAKE.x)/SILVER_LAKE.radiusX,2)+Math.pow((z-SILVER_LAKE.z)/SILVER_LAKE.radiusZ,2)<=margin*margin;}
export function fallsUpperTier(x:number){return x<260?9:x<292?6:x<320?3:0;}
const ease=(a:number,b:number,n:number)=>{const t=Math.max(0,Math.min(1,(n-a)/(b-a)));return t*t*(3-2*t);};
export function fallsChannel(x:number){
 const f=SILVER_FALLS;if(x<f.headX||x>=f.outletX)return undefined;
 if(x<f.lipX){const along=f.lipX-x,n=(x-SILVER_LAKE.x)/SILVER_LAKE.radiusX;
  const lakeWidth=Math.abs(n)<1?SILVER_LAKE.radiusZ*Math.sqrt(1-n*n):0;
  const streamWidth=3.8+4.2*(1-ease(0,24,along))+.35*Math.sin(along*.09)*ease(14,34,along);
  const join=SILVER_LAKE.x+SILVER_LAKE.radiusX-4,t=Math.max(0,Math.min(1,(x-join)/(f.lipX-join)));
  const center=SILVER_LAKE.z+(f.z-SILVER_LAKE.z)*ease(join,f.lipX,x)+4*Math.sin(t*Math.PI*2)*ease(join,join+18,x)*(1-ease(f.lipX-20,f.lipX,x));
  return {z:center,halfWidth:Math.max(streamWidth,lakeWidth),high:true};
 }
 const along=x-f.lipX;
 return {z:f.z+Math.sin(along*.045)*9*ease(0,14,along),halfWidth:8+10*Math.sin(Math.min(1,along/32)*Math.PI)*(1-ease(24,52,along))-4*ease(30,64,along),high:false};
}
export function fallsBedLevel(x:number,z:number,water:number,step:number){
 const c=fallsChannel(x);if(!c||Math.abs(z-c.z)>=c.halfWidth)return undefined;
 const shelf=c.high&&inSilverLake(x,z,.66)?3:c.high&&inSilverLake(x,z,.96)?1:0;
 return Math.floor(water/step)+(c.high?17+fallsUpperTier(x)-shelf:-1);
}
export function fallsHeadWater(x:number,z:number,water:number,step:number){
 const c=fallsChannel(x);if(!c?.high||Math.abs(z-c.z)>=c.halfWidth)return undefined;
 return (Math.floor(water/step)+17+fallsUpperTier(x)+.62)*step;
}
export function fallsCliffX(z:number){const side=z-SILVER_FALLS.z;return SILVER_FALLS.lipX+Math.sin(side*.13)*4.5*ease(9,19,Math.abs(side));}
export function onFallsBankPath(x:number,z:number){const side=Math.abs(z-SILVER_FALLS.z);return side>=14&&side<24&&[260,292,320].some(b=>x>=b-7&&x<b+7);}
/** Six dry bank tiles alternate a one-level ramp and a landing at each terrace. */
export function fallsBankStair(gx:number,gz:number,tile:number,water:number,step:number){
 if(Math.abs(tile-2)>.001)return undefined;const x=(gx+.5)*tile,z=(gz+.5)*tile,side=Math.abs(z-SILVER_FALLS.z);if(side<14||side>=24)return undefined;
 for(const [boundary,tier]of [[260,9],[292,6],[320,3]]){const start=boundary-6;if(x<start||x>=start+12)continue;const cell=Math.floor((x-start)/2);if(cell%2!==0)return undefined;const top=Math.floor(water/step)+19+tier-Math.floor(cell/2);return {gx,gz,dir:'nx' as const,baseY:(top-1)*step,topY:top*step};}
 return undefined;
}
/** A broad upper plateau and a lower valley flank the same watercourse. */
export function fallsTerrainLevel(x:number,z:number,base:number,water:number,step:number){
 const bed=fallsBedLevel(x,z,water,step);if(bed!==undefined)return bed;
 const bankSide=Math.abs(z-SILVER_FALLS.z);
 if(bankSide>=14&&bankSide<24)for(const [boundary,tier]of [[260,9],[292,6],[320,3]]){const start=boundary-6;if(x>=start&&x<start+12)return Math.floor(water/step)+19+tier-Math.ceil((x-start)/4);}
 const f=SILVER_FALLS,side=Math.abs(z-f.z),cliff=fallsCliffX(z),upper=x<cliff;
 const left=upper?f.headX-22:cliff,right=upper?cliff:f.outletX+18;
 if(x<left||x>=right||side>=56)return undefined;
 const weight=(upper?ease(left,left+22,x):1)*(upper?1:1-ease(right-18,right,x))*(1-ease(34,56,side));
 const target=Math.floor(water/step)+(upper?19+fallsUpperTier(x):2);
 return Math.round(base*(1-weight)+target*weight);
}
/** Keep the stream open; damp banks retain room for ferns, moss and reeds. */
export function fallsVegetation(x:number,z:number){
 if(onFallsBankPath(x,z))return 0;
 const c=fallsChannel(x);if(!c)return 1;
 return ease(c.halfWidth+1,c.halfWidth+5,Math.abs(z-c.z));
}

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
