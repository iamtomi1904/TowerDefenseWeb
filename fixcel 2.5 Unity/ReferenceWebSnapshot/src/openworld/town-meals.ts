import type {Cost,ResourceId} from './homestead.ts';
export const TOWN_FOODS=['deer_cheese','carrot_soup','carrot','mushroom_stew','wheat_bread','boiled_egg','warm_milk','cooked_mushroom','cooked_meat','berry_jam','fruit_jerky','dry_mushroom','wild_apple','berry'] as const;
const cooked=new Set<string>(['deer_cheese','carrot_soup','boiled_egg','warm_milk','mushroom_stew','wheat_bread','cooked_mushroom','cooked_meat','berry_jam']);
export class TownMeals {
 lastDay=0;fed=0;needed=0;variety=0;cooked=0;servedInHall=false;happiness=50;
 serve(day:number,hour:number,residents:number,stock:Cost,hall:boolean){if(residents<=0||hour<18||day<=this.lastDay)return false;this.lastDay=day;this.fed=0;this.needed=Math.ceil(residents/2);this.variety=0;this.cooked=0;this.servedInHall=hall;
  const used=new Set<string>();let remaining=this.needed;
  // Round-robin serves a varied meal rather than draining one ingredient first.
  while(remaining>0){let took=false;for(const id of TOWN_FOODS){if(remaining<=0)break;if((stock[id]??0)<1)continue;stock[id]!--;this.fed++;remaining--;used.add(id);if(cooked.has(id))this.cooked++;took=true;}if(!took)break;}
  this.variety=used.size;const enough=this.fed>=this.needed;this.happiness=Math.max(0,Math.min(100,this.happiness+(enough?2:-15)+(hall&&enough?5:0)+(hall?Math.min(12,this.cooked*4)+Math.min(8,Math.max(0,this.variety-1)*4):0)));return true;
 }
 workAllowed(day:number){return day<=1||this.lastDay>=day-1&&this.fed>=this.needed;}
 get efficiency(){return this.happiness>=70?1.2:1;}
 snapshot(){return {lastDay:this.lastDay,fed:this.fed,needed:this.needed,variety:this.variety,cooked:this.cooked,servedInHall:this.servedInHall,happiness:this.happiness};}
 restore(value:unknown){const s=value as ReturnType<TownMeals['snapshot']>;if(!s)return;for(const id of ['lastDay','fed','needed','variety','cooked','happiness'] as const)if(Number.isFinite(s[id]))this[id]=Math.max(0,Math.min(id==='lastDay'?1e8:id==='happiness'?100:40,Math.floor(s[id])));this.servedInHall=s.servedInHall===true;}
}
