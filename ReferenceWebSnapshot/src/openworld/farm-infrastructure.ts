import type {Farming} from './farming.ts';
import type {Cost} from './homestead.ts';
export interface FarmInstallation {id:string;kind:string;x:number;y:number;z:number;storage?:Cost;irrigationDay?:number;wellWaterDay?:number;wellWaterRemaining?:number}
export function applyFarmInfrastructure(farm:Farming,installations:readonly FarmInstallation[],day:number,hour:number,autoStock?:Cost){
 const covers=installations.filter(s=>s.kind==='frost_canopy');
 for(const p of farm.plots.values())p.covered=covers.some(c=>Math.abs(c.x-p.x)<=3&&Math.abs(c.z-p.z)<=3&&Math.abs(c.y-p.y)<.5);
 for(const c of installations){if(c.kind!=='irrigation_canal')continue;c.storage??={};c.storage.clean_water=Math.max(0,Math.min(8,Math.floor(Number(c.storage.clean_water)||0)));
  if(autoStock&&hour>=6&&hour<8&&c.irrigationDay!==day){const n=Math.min(8-c.storage.clean_water,autoStock.clean_water??0);if(n>0){autoStock.clean_water=(autoStock.clean_water??0)-n;c.storage.clean_water+=n;}c.irrigationDay=day;}
  for(const [dx,dz]of [[-2,-2],[0,-2],[2,-2],[-2,0],[2,0],[-2,2],[0,2],[2,2]]){const p=farm.at(c.x+dx,c.z+dz);if(!p?.seed||p.water>=.5||Math.abs(p.y-c.y)>.25||(c.storage.clean_water??0)<1)continue;farm.water(p);c.storage.clean_water!--;}
 }
}

/** Physical well budgets are shared by irrigation and workers; a reload cannot refill them. */
export interface WellSupplyBudget {day:number;produced:number}
export function supplyWellWater(installations:readonly FarmInstallation[],day:number,hour:number,stock?:Cost,legacyWaterDay=0,budget?:WellSupplyBudget){
 if(hour<6)return;
 const canals=installations.filter(c=>c.kind==='irrigation_canal').sort((a,b)=>a.id.localeCompare(b.id));
 const wells=installations.filter(c=>c.kind==='well').sort((a,b)=>a.id.localeCompare(b.id));
 if(budget&&budget.day<day){budget.day=day;budget.produced=legacyWaterDay>=day?wells.length*12:0;}
 for(const well of wells){
  if(well.wellWaterDay===undefined){well.wellWaterDay=legacyWaterDay;well.wellWaterRemaining=0;}
  if(well.wellWaterDay<day){well.wellWaterDay=day;well.wellWaterRemaining=budget?Math.min(12,Math.max(0,wells.length*12-budget.produced)):12;if(budget)budget.produced+=well.wellWaterRemaining;}
  let available=Math.max(0,Math.min(12,Math.floor(Number(well.wellWaterRemaining)||0)));
  if(!available){well.wellWaterRemaining=0;continue;}
  const connected=new Set(canals.filter(c=>Math.hypot(c.x-well.x,c.z-well.z)<=6&&Math.abs(c.y-well.y)<=.25));
  const queue=[...connected];
  for(let i=0;i<queue.length;i++)for(const c of canals)if(!connected.has(c)&&Math.abs(c.y-queue[i].y)<=.25&&Math.abs(c.y-well.y)<=.25&&Math.abs(Math.hypot(c.x-queue[i].x,c.z-queue[i].z)-2)<.01){connected.add(c);queue.push(c);}
  for(const c of queue){c.storage??={};const stored=Math.max(0,Math.min(8,Math.floor(Number(c.storage.clean_water)||0))),n=Math.min(8-stored,available);c.storage.clean_water=stored+n;available-=n;if(!available)break;}
  if(stock&&available){stock.clean_water=(stock.clean_water??0)+available;available=0;}
  well.wellWaterRemaining=available;
 }
}
