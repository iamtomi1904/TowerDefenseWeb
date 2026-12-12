import {RESOURCES,type ResourceId} from './homestead.ts';
export interface StockFlow {received:number;spent:number}
export interface StockDay {day:number;items:Partial<Record<ResourceId,StockFlow>>}
export class StockLedger {
 day=1;
 private records=new Map<number,StockDay>();
 setDay(day:number){if(!Number.isSafeInteger(day)||day<1)return;this.day=day;const latest=Math.max(day,...this.records.keys());for(const d of this.records.keys())if(d<latest-6)this.records.delete(d);}
 record(id:string,delta:number){
  if(!Object.hasOwn(RESOURCES,id)||!Number.isSafeInteger(delta)||!delta)return;
  let row=this.records.get(this.day);if(!row){row={day:this.day,items:{}};this.records.set(this.day,row);}
  const flow=row.items[id as ResourceId]??={received:0,spent:0};
  if(delta>0)flow.received=Math.min(1e8,flow.received+delta);else flow.spent=Math.min(1e8,flow.spent-delta);
 }
 snapshot(){return {day:this.day,days:[...this.records.values()].sort((a,b)=>b.day-a.day).slice(0,7).map(row=>({day:row.day,items:Object.fromEntries(Object.entries(row.items).map(([id,v])=>[id,{...v}]))}))};}
 restore(value:unknown){
  this.records.clear();const s=value as ReturnType<StockLedger['snapshot']>;if(!s||!Number.isSafeInteger(s.day)||s.day<1||!Array.isArray(s.days))return;this.day=s.day;
  for(const row of s.days.slice(0,7)){if(!row||!Number.isSafeInteger(row.day)||row.day>this.day||row.day<this.day-6||!row.items||typeof row.items!=='object'||this.records.has(row.day))continue;
   const items:StockDay['items']={};for(const [id,v]of Object.entries(row.items).slice(0,1024))if(Object.hasOwn(RESOURCES,id)&&v&&[v.received,v.spent].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e8))items[id as ResourceId]={received:v.received,spent:v.spent};
   this.records.set(row.day,{day:row.day,items});
  }
 }
}
