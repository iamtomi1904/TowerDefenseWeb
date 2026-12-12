import {TOWN_FOODS} from './town-meals.ts';
import {RESOURCES,type Cost,type ResourceId} from './homestead.ts';
/** Initial balance prices, in coins per unit. Only surplus, non-quest farm goods are traded. */
export const FARM_MARKET={deer_cheese:22,fine_linen:32,cotton_cloth:24,rough_cloth:18,carrot:4,carrot_soup:12,boiled_egg:8,warm_milk:12,wheat_grain:3,flax_stem:3,cotton:4,mint_leaf:3,berry:2,wild_apple:4,maple_sap:5,latex:5,wheat_flour:5,wheat_bread:9,cooked_mushroom:8,dry_mushroom:5,poultry_egg:5,quail_material_1:4,deer_milk:8,rabbit_wool:7,pheasant_material_2:4,duck_material_2:4,flax_fiber:8,cotton_yarn:9} as const;
/** Initial visit balance: days 1,4,7... from 08:00 to 18:00. Calendar-derived, never resets on load. */
export function marketVisit(day:number,hour:number){
 const d=Math.max(1,Math.floor(Number.isFinite(day)?day:1)),h=Number.isFinite(hour)?hour:0,visitDay=(d-1)%3===0,open=visitDay&&h>=8&&h<18;
 const nextDay=visitDay&&h<18?d:d+(3-(d-1)%3);
 return {open,nextDay,nextHour:8,notice:open?'Thương nhân đang thu mua · rời chợ lúc18:00.':'Thương nhân trở lại ngày '+nextDay+' lúc08:00 · phiên chợ mỗi3ngày.'};
}
export type MarketGood=keyof typeof FARM_MARKET;
export interface MarketEntry{day:number;item:string;amount:number;coins:number}
export class TownMarket {
 sold:Record<string,number>={};ledger:MarketEntry[]=[];
 remaining(day:number,id:MarketGood){return Math.max(0,30-(this.sold[day+':'+id]??0));}
 sell(day:number,id:string,quantity:number,stock:Cost,residents:number,credit:(coins:number)=>boolean){
  if(!Object.hasOwn(FARM_MARKET,id)||!Number.isInteger(quantity)||quantity<1||quantity>30)return 'Chọn mặt hàng và số lượng hợp lệ.';const good=id as MarketGood;
  if(quantity>this.remaining(day,good))return 'Hết hạn mức thu mua hôm nay (30 mỗi loại).';
  if((stock[good]??0)<quantity)return 'Kho làng không đủ hàng.';
  if((TOWN_FOODS as readonly string[]).includes(good)){const total=TOWN_FOODS.reduce((n,id)=>n+(stock[id]??0),0);if(total-quantity<Math.ceil(residents/2)*2)return 'Giữ lại ít nhất hai bữa tối cho cư dân.';}
  const coins=FARM_MARKET[good]*quantity;if(!credit(coins))return 'Ngân khố đã đầy, rút bớt xu trước.';
  stock[good]!-=quantity;const key=day+':'+good;this.sold[key]=(this.sold[key]??0)+quantity;
  for(const key of Object.keys(this.sold))if(Number(key.split(':')[0])<day-6)delete this.sold[key];this.record({day,item:good,amount:-quantity,coins});
  return 'Đã bán '+quantity+' '+RESOURCES[good]+' từ kho · ngân khố +'+coins+' đồng.';
 }
 record(entry:MarketEntry){this.ledger.unshift({...entry});this.ledger=this.ledger.slice(0,32);}
 snapshot(){return {sold:{...this.sold},ledger:this.ledger.map(e=>({...e}))};}
 restore(value:unknown){const s=value as ReturnType<TownMarket['snapshot']>;if(!s)return;if(s.sold&&typeof s.sold==='object')for(const [key,n]of Object.entries(s.sold).slice(0,200))if(/^\d+:[a-z_0-9]+$/.test(key)&&Object.hasOwn(FARM_MARKET,key.split(':')[1])&&Number.isInteger(n)&&n>=0&&n<=30)this.sold[key]=n;
 if(Array.isArray(s.ledger))for(const e of s.ledger.slice(0,32))if(e&&Number.isSafeInteger(e.day)&&e.day>0&&typeof e.item==='string'&&e.item.length<80&&Number.isInteger(e.amount)&&Math.abs(e.amount)<=30&&Number.isInteger(e.coins)&&Math.abs(e.coins)<=10000)this.ledger.push({...e});}
}
