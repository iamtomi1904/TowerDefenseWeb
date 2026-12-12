import {ITEM_METADATA}from './catalog-data.ts';
export const BAG_CAPACITY=32;
export function stackLimit(id:string):number{return Math.max(1,(ITEM_METADATA as Record<string,{stack:number}>)[id]?.stack??50);}
export function usedSlots(stock:Record<string,number>,gearCount:number):number{return gearCount+Object.entries(stock).reduce((n,[id,count])=>n+Math.ceil(Math.max(0,count)/stackLimit(id)),0);}
export function roomFor(stock:Record<string,number>,gearCount:number,id:string,capacity=BAG_CAPACITY):number{const size=stackLimit(id),count=stock[id]??0,remainder=count%size;return (remainder?size-remainder:0)+Math.max(0,capacity-usedSlots(stock,gearCount))*size;}
