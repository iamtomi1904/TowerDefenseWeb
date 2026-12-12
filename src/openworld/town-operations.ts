import {FUEL_SECONDS,HEAT_STATIONS,consumeFuel} from './station-fuel.ts';
import {TOWN_FOODS} from './town-meals.ts';
import {CATALOG_PROCESSING} from './catalog-data.ts';
import type {Cost,ResourceId} from './homestead.ts';
export const TOWN_PROCESSES=['carrot_soup','wheat_flour','wheat_bread','boiled_egg','warm_milk','wool_bandage','dry_mushroom','compost_from_manure','compost_leaf_litter','plank','flax_fiber','linen_yarn','cotton_yarn','rough_cloth','cotton_cloth','fine_linen','deer_cheese'] as const;
export type TownProcess=typeof TOWN_PROCESSES[number];
interface Job{worker:number;recipe:TownProcess;remaining:number}
export class TownIndustry {
 fuel:Record<string,number>={};
 wellSupply={day:0,produced:0};
 hour=-1;waterDay=0;grainDay=0;grainBatches=0;jobs:Job[]=[];enabled=new Set<TownProcess>(['wheat_flour','compost_from_manure','compost_leaf_litter','plank']);
 update(dt:number,day:number,hour:number,workers:number,stations:Set<string>,stock:Cost,waterCarriers=workers,efficiency=1){
  const inputs=(r:{cost:Cost;alternatives?:readonly Cost[]})=>(r.alternatives??[r.cost]).find(cost=>Object.entries(cost).every(([id,n])=>(stock[id as ResourceId]??0)>=n!));
  const has=(station:string)=>stations.has(station)||station==='grinding_stone'&&stations.has('windmill');
  const now=(day-1)*24+Math.floor(hour);
  if(now>this.hour){this.hour=now;if(day!==this.grainDay){this.grainDay=day;this.grainBatches=0;}
   if(hour>=6&&day>this.waterDay&&stations.has('well')&&waterCarriers>0){stock.clean_water=(stock.clean_water??0)+12;this.waterDay=day;}
   if(hour>=8&&hour<17)for(let worker=0;worker<Math.min(40,workers);worker++){
    if(this.jobs.some(j=>j.worker===worker))continue;
    const recipe=TOWN_PROCESSES.find(id=>this.enabled.has(id)&&has(CATALOG_PROCESSING[id].station)&&(id!=='wheat_flour'||this.grainBatches<3)&&!!inputs(CATALOG_PROCESSING[id]));
    if(!recipe)continue;const r=CATALOG_PROCESSING[recipe],cost=inputs(r);if(!cost)continue;for(const [id,n]of Object.entries(cost))stock[id as ResourceId]=(stock[id as ResourceId]??0)-n!;
    this.jobs.push({worker,recipe,remaining:r.seconds});if(recipe==='wheat_flour')this.grainBatches++;
   }
  }
  if(hour<8||hour>=17)return;
  for(const job of [...this.jobs]){if(job.worker>=workers)continue;const recipe=CATALOG_PROCESSING[job.recipe];if(!has(recipe.station))continue;let elapsed=Math.max(0,dt)*(Number.isFinite(efficiency)?Math.max(1,Math.min(1.2,efficiency)):1);if(HEAT_STATIONS.has(recipe.station)){let left=this.fuel[recipe.station]??0;if(left<=0){const id=['wood','charcoal','coal','peat'].find(id=>(stock[id as ResourceId]??0)>0)as ResourceId|undefined;if(id){stock[id]!--;left=FUEL_SECONDS[id];}}const burn=consumeFuel(left,Math.min(elapsed,job.remaining));this.fuel[recipe.station]=burn.remaining;elapsed=burn.elapsed;}job.remaining-=elapsed;if(job.remaining>0)continue;for(const [id,n]of Object.entries(recipe.output))stock[id as ResourceId]=(stock[id as ResourceId]??0)+n;this.jobs.splice(this.jobs.indexOf(job),1);}
 }
 snapshot(){return {wellSupply:{...this.wellSupply},fuel:{...this.fuel},hour:this.hour,waterDay:this.waterDay,grainDay:this.grainDay,grainBatches:this.grainBatches,enabled:[...this.enabled],jobs:this.jobs.map(j=>({...j}))};}
 restore(value:unknown){const s=value as ReturnType<TownIndustry['snapshot']>;if(!s||!Array.isArray(s.jobs))return;if(s.wellSupply&&Number.isSafeInteger(s.wellSupply.day)&&s.wellSupply.day>=0&&Number.isSafeInteger(s.wellSupply.produced)&&s.wellSupply.produced>=0)this.wellSupply={day:s.wellSupply.day,produced:Math.min(3072,s.wellSupply.produced)};if(s.fuel&&typeof s.fuel==='object')for(const [id,n]of Object.entries(s.fuel))if(HEAT_STATIONS.has(id)&&Number.isFinite(n)&&n>=0&&n<=180)this.fuel[id]=n;this.hour=Number.isSafeInteger(s.hour)?Math.max(-1,s.hour):-1;this.waterDay=Number.isSafeInteger(s.waterDay)?Math.max(0,s.waterDay):0;this.grainDay=Number.isSafeInteger(s.grainDay)?Math.max(0,s.grainDay):0;this.grainBatches=Number.isInteger(s.grainBatches)?Math.max(0,Math.min(3,s.grainBatches)):0;
 if(Array.isArray(s.enabled))this.enabled=new Set(s.enabled.filter(id=>TOWN_PROCESSES.includes(id)));for(const j of s.jobs.slice(0,40))if(j&&TOWN_PROCESSES.includes(j.recipe)&&Number.isInteger(j.worker)&&j.worker>=0&&j.worker<40&&Number.isFinite(j.remaining)&&j.remaining>0&&!this.jobs.some(a=>a.worker===j.worker))this.jobs.push({worker:j.worker,recipe:j.recipe,remaining:Math.min(CATALOG_PROCESSING[j.recipe].seconds,j.remaining)});
 }
}
export function townDashboard(stock:Cost,residents:number,beds:number,buildings:readonly {kind:string}[],guards:number,houseTiers:readonly number[]=[]){
 const foodIds=TOWN_FOODS,food=foodIds.reduce((n,id)=>n+(stock[id]??0),0),daily=Math.ceil(residents/2),kind=(name:string)=>buildings.filter(b=>b.kind===name).length;
 const variety=foodIds.filter(id=>(stock[id]??0)>0).length,lamps=kind('lamp_post')+kind('firefly_jar'),fences=kind('fence');
 const happiness=Math.max(0,Math.min(100,35+variety*6+(kind('dining_hall')?15:0)+Math.min(10,lamps*2)+(houseTiers.length?houseTiers.reduce((a,b)=>a+b,0)/houseTiers.length*4:0)-(food<daily?25:0)));
 const safety=Math.min(100,lamps*6+guards*12+Math.min(35,fences*1.5));return {residents,capacity:beds,food,foodDays:daily?Math.floor(food/daily):0,happiness:Math.round(happiness),safety:Math.round(safety)};
}
