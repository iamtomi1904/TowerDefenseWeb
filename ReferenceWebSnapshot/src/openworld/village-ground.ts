import {ORIGIN_OUTSKIRT_ROADS} from './village-streets.ts';
import {VILLAGE_DISTRICTS} from './village-districts.ts';
import {smoothstep} from './noise.ts';
import {BEN_LAU_BUILDINGS,BEN_LAU_HOME_LOTS} from './village-layout.ts';
const villageLots=[...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS].map(({tiles:[x,z,X,Z]})=>({x:x*2,z:z*2,X:(X+1)*2,Z:(Z+1)*2}));
/** Eight-unit eastern avenue descends in single steps toward the untouched beacon core. */
export function villageEastApproachHeight(x:number,z:number,level:number,stepHeight:number){
 const length=Math.max(10,2*Math.ceil(level/stepHeight));
 if(Math.abs(z)>4||x< -24-length||x> -24)return undefined;
 return level*(-24-x)/length;
}
/** One continuous terrace for the residential rings and every public district. */
export function originVillageGroundWeight(x:number,z:number){
 const beaconDistance=Math.hypot(x,z);if(beaconDistance<=24)return 0;
 x+=80;let weight=Math.max(1-smoothstep(62,72,Math.hypot(x,z)),1-smoothstep(58,66,Math.max(Math.abs(x),Math.abs(z))));
 for(const d of VILLAGE_DISTRICTS){if(Math.hypot(d.x,d.z)<42)continue;
  const radius=d.id==='market'?25:d.radius+4;
  weight=Math.max(weight,1-smoothstep(radius,radius+8,Math.hypot(x-d.x,z-d.z)));
  const length=Math.hypot(d.x,d.z),along=(x*d.x+z*d.z)/length,across=Math.abs(x*d.z-z*d.x)/length;
  if(along>=0&&along<=length)weight=Math.max(weight,1-smoothstep(5,10,across));
 }
 for(const [a,b,c,d]of ORIGIN_OUTSKIRT_ROADS){const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))),distance=Math.hypot(x-a-t*dx,z-b-t*dz);weight=Math.max(weight,1-smoothstep(3,7,distance));}
 const beaconBlend=smoothstep(24,34,beaconDistance);
 // The beacon approach may slope, but the authored house/courtyard rectangles
 // must remain level all the way to their edges. None intersects radius 24.
 let lotWeight=0;
 for(const lot of villageLots){const distance=Math.hypot(Math.max(lot.x-x,0,x-lot.X),Math.max(lot.z-z,0,z-lot.Z));lotWeight=Math.max(lotWeight,distance===0?1:(1-smoothstep(0,4,distance))*beaconBlend);}
 return Math.max(weight*beaconBlend,lotWeight);
}
