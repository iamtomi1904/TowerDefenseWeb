import type {Cost} from './homestead.ts';
export interface StructureCondition {condition?:number;weatherWearDay?:number}
export function structureCondition(s:StructureCondition){return Number.isFinite(s.condition)?Math.max(10,Math.min(100,Number(s.condition))):100;}
export function damageStructure(s:StructureCondition,amount:number){if(!Number.isFinite(amount)||amount<=0)return false;const before=structureCondition(s);s.condition=Math.max(10,before-amount);return s.condition<before;}
export function weatherStructure(s:StructureCondition,day:number,hour:number,wet:boolean){if(!wet||hour<6||day<1||(s.weatherWearDay??0)>=day)return false;s.weatherWearDay=day;return damageStructure(s,2);}
export function wornStructureRefund(cost:Cost,condition:number):Cost{return Object.fromEntries(Object.entries(cost).map(([id,n])=>[id,Math.floor((n??0)*.5*Math.max(0,Math.min(100,condition))/100)]).filter(([,n])=>Number(n)>0)) as Cost;}
