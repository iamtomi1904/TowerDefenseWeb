import {originVillageGroundWeight} from './village-ground.ts';
import {originVillagePlan} from './origin-village-design.ts';
import {VILLAGE_DISTRICTS} from './village-districts.ts';
/** World coordinates, preserving harvestable nature outside actual structures, roads and fields. */
export function originVillageClear(x:number,z:number,seed:number){
 if(Math.hypot(x,z)<24)return false;
 if(Math.abs(x+80)>110||Math.abs(z)>115)return false;
 if(originVillageGroundWeight(x,z)===1)return true;
 x+=80;if(Math.abs(x)<3&&z>=-44&&z<=100||Math.abs(z)<3&&Math.abs(x)<46||Math.hypot(x,z)<8||Math.abs(Math.hypot(x,z)-18)<1.6)return true;
 if(originVillagePlan(seed^0x9173).some(p=>Math.hypot(p.x-x,p.z-z)<p.width*.55+1.5))return true;
 if(VILLAGE_DISTRICTS.some(d=>Math.hypot(d.x-x,d.z-z)<d.radius+1))return true;
 return Math.abs(x)<18&&z>68&&z<98||Math.hypot(x+52,z-20)<8||Math.hypot(x+52,z+29)<7;
}
