import type {Cost,ResourceId} from './homestead.ts';
/** Initial shelf-life balance in game days; seed, fibre and mineral stock never spoils. */
export const FOOD_SHELF_DAYS:Partial<Record<ResourceId,number>>={deer_cheese:14,carrot:6,carrot_soup:4,food:3,berry:4,wild_apple:6,deer_milk:2,poultry_egg:6,quail_material_1:6,maple_sap:4,wheat_grain:20,wheat_flour:14,wheat_bread:5,warm_milk:3,boiled_egg:4,cooked_mushroom:4,cooked_meat:4,mushroom_stew:4,berry_jam:14,fruit_jerky:14,dry_mushroom:14};
interface Lot{amount:number;age:number}
export type FoodAgeSnapshot=Partial<Record<ResourceId,Lot[]>>;
export class FoodStorage{
 private data:Cost={};private lots:FoodAgeSnapshot={};private replacing=false;
 private onChange?: (id:string,delta:number)=>void;
 constructor(onChange?:(id:string,delta:number)=>void){this.onChange=onChange;}
 readonly stock:Cost=new Proxy(this.data,{
  set:(target,key,value)=>{const old=typeof key==='string'?Number(target[key as ResourceId])||0:0;if(typeof key==='string'&&Object.hasOwn(FOOD_SHELF_DAYS,key)){const id=key as ResourceId,old=target[id]??0,next=Number(value)||0;this.change(id,next-old);}const result=Reflect.set(target,key,value);if(!this.replacing&&typeof key==='string')this.onChange?.(key,(Number(value)||0)-old);return result;},
  deleteProperty:(target,key)=>{if(typeof key==='string'){if(!this.replacing)this.onChange?.(key,-(Number(target[key as ResourceId])||0));delete this.lots[key as ResourceId];}return Reflect.deleteProperty(target,key);}
 });
 private change(id:ResourceId,delta:number){const lots=this.lots[id]??=[];if(delta>0){const tail=lots.at(-1);if(tail?.age===0)tail.amount+=delta;else lots.push({amount:delta,age:0});}else{let left=-delta;while(left>0&&lots.length){const n=Math.min(left,lots[0].amount);lots[0].amount-=n;left-=n;if(lots[0].amount<=0)lots.shift();}}if(!lots.length)delete this.lots[id];}
 replace(value:Cost){if(value===this.stock)return;this.replacing=true;for(const key of Object.keys(this.data))delete this.stock[key as ResourceId];for(const [key,n]of Object.entries(value))this.stock[key as ResourceId]=n;this.replacing=false;}
 advance(seconds:number,factor=1){const lost:Cost={};if(!Number.isFinite(seconds)||seconds<=0)return lost;const step=seconds*Math.max(.1,Math.min(1,Number.isFinite(factor)?factor:1));
  for(const [key,lots]of Object.entries(this.lots)){const id=key as ResourceId,limit=FOOD_SHELF_DAYS[id]!*1200;let expired=0;for(const lot of lots!){lot.age+=step;if(lot.age>=limit)expired+=lot.amount;}this.lots[id]=lots!.filter(l=>l.age<limit);if(expired){const n=Math.min(this.data[id]??0,expired);this.data[id]=(this.data[id]??0)-n;lost[id]=n;this.onChange?.(id,-n);}if(!this.lots[id]!.length)delete this.lots[id];}return lost;
 }
 remainingDays(id:ResourceId,factor=1){const lots=this.lots[id];return lots?.length?Math.max(0,(FOOD_SHELF_DAYS[id]!*1200-Math.max(...lots.map(l=>l.age)))/(1200*Math.max(.1,factor))):null;}
 snapshot():FoodAgeSnapshot{return Object.fromEntries(Object.entries(this.lots).map(([id,lots])=>[id,lots!.map(l=>({...l}))]));}
 restore(value:unknown){const saved=value as FoodAgeSnapshot;if(!saved||typeof saved!=='object')return;
  for(const id of Object.keys(FOOD_SHELF_DAYS)as ResourceId[]){const input=saved[id];if(!Array.isArray(input))continue;let left=this.data[id]??0;const lots:Lot[]=[];for(const l of input.slice(0,512).filter(l=>l&&Number.isSafeInteger(l.amount)&&l.amount>0&&Number.isFinite(l.age)&&l.age>=0&&l.age<=1e8).sort((a,b)=>b.age-a.age)){const n=Math.min(left,l.amount);if(n>0)lots.push({amount:n,age:l.age});left-=n;}if(left>0)lots.push({amount:left,age:0});if(lots.length)this.lots[id]=lots;else delete this.lots[id];}
 }
}
