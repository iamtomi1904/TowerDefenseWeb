import type {Resident} from './realm-state.ts';
export interface TownHome{id:string;label:string;x:number;y:number;z:number;beds:number}
/** Keep valid assignments first; demolition frees a slot, never deletes a resident. */
export function allocateHousing(residents:Resident[],homes:readonly TownHome[]){
 const usage=new Map<string,number>();for(const r of residents){const h=homes.find(h=>h.id===r.home);if(!h||(usage.get(h.id)??0)>=h.beds)delete r.home;else usage.set(h.id,(usage.get(h.id)??0)+1);}
 for(const r of residents)if(!r.home){const h=homes.find(h=>(usage.get(h.id)??0)<h.beds);if(h){r.home=h.id;usage.set(h.id,(usage.get(h.id)??0)+1);}}
 return usage;
}
export function assignHousing(residents:Resident[],homes:readonly TownHome[],residentId:string,homeId:string){const r=residents.find(r=>r.id===residentId),h=homes.find(h=>h.id===homeId);if(!r||!h)return 'Không tìm thấy cư dân hoặc nhà ở.';if(r.home===homeId)return 'Cư dân đang ở nhà này.';if(residents.filter(r=>r.home===homeId).length>=h.beds)return 'Nhà đã hết giường trống.';r.home=homeId;return 'Đã chuyển '+r.name+' về '+h.label+'.';}
