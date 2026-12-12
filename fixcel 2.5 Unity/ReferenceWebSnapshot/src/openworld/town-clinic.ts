import type {Cost} from './homestead.ts';
export interface ResidentCondition {health?:number;stamina?:number;poisoned?:boolean}
export function residentNeedsCare(r:ResidentCondition){return (r.health??100)<100||(r.stamina??100)<100||r.poisoned===true;}
export function residentCanWork(r:ResidentCondition){return (r.health??100)>25&&(r.stamina??100)>=10;}
/** One game-hour visit; only actual medicine in this town's stock is consumed. */
export function treatResident(r:ResidentCondition,stock:Cost){
 let treated=false;
 if(r.poisoned&&(stock.antidote??0)>0){stock.antidote!--;r.poisoned=false;treated=true;}
 if(((r.health??100)<100||(r.stamina??100)<100)&&(stock.bandage??0)>0){stock.bandage!--;r.health=Math.min(100,(r.health??100)+25);r.stamina=Math.min(100,(r.stamina??100)+30);treated=true;}
 return treated;
}
export function restoreResidentCondition(r:ResidentCondition):ResidentCondition{
 const n=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(100,v)):100;
 return {health:n(r.health),stamina:n(r.stamina),poisoned:r.poisoned===true};
}
