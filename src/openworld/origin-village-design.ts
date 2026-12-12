import {BEN_LAU_LAMPS as VILLAGE_LAMP_PLAN,BEN_LAU_WELLS} from './village-layout.ts';
import {BEN_LAU_FOUNTAIN,BEN_LAU_HOME_LOTS,villageBuilding,tileRectSize} from './village-layout.ts';

import {architectureFor} from './building-architecture.ts';
export type VillageStyleId='A'|'B'|'C'|'D'|'E'|'F'|'G'|'H';
export const ORIGIN_VILLAGE_FOUNTAIN=BEN_LAU_FOUNTAIN;
export const ORIGIN_WINDMILL_HEIGHT=16;
export const VILLAGE_STYLES={
 A:{tier:1,width:6.8,roof:'#dca953',label:'Chòi rơm'},B:{tier:1,width:6.8,roof:'#71914d',label:'Chòi mái rêu'},
 C:{tier:2,width:9.18,roof:'#ce714f',label:'Nhà gỗ ngói đỏ'},D:{tier:2,width:9.18,roof:'#6c9ebb',label:'Nhà gỗ ngói lam'},E:{tier:2,width:9.18,roof:'#79945b',label:'Nhà gỗ ngói lục'},
 F:{tier:3,width:11.56,roof:'#c77352',label:'Nhà đá ngói đỏ'},G:{tier:3,width:11.56,roof:'#8b849d',label:'Nhà đá ngói phiến'},H:{tier:3,width:14,roof:'#d68851',label:'Nhà hội quán'}
} as const;
export interface VillageYard{zone:'shops'|'homes';id:string;style:VillageStyleId;x:number;z:number;width:number;yard:number;yardDepth?:number;mirror:boolean;smoke:boolean;dx:number;dz:number}
export const ORIGIN_SHOP_PLAN=[
 {kind:'village_market',name:'Chợ giao thương',...villageBuilding('village_market')},
 {kind:'town_hall',name:'Tòa thị chính',...villageBuilding('town_hall')},
 {kind:'weapon_shop',name:'Tiệm vũ khí',...villageBuilding('weapon_shop')},
 {kind:'tool_shop',name:'Tiệm dụng cụ',...villageBuilding('tool_shop')},
 {kind:'general_shop',name:'Tiệm tạp hóa',...villageBuilding('general_shop')},
 {kind:'adventurer_guild',name:'Hội thám hiểm',...villageBuilding('adventurer_guild')},
 {kind:'church',name:'Nhà thờ Mặt Trăng',...villageBuilding('church')},
 {kind:'seed_shop',name:'Tiệm cây và hạt',...villageBuilding('seed_shop')},
 {kind:'forge',name:'Xưởng rèn',...villageBuilding('forge')},
 {kind:'central_warehouse',name:'Kho gửi đồ',...villageBuilding('central_warehouse')},
 {kind:'herbal_clinic',name:'Bệnh viện thảo dược',...villageBuilding('herbal_clinic')}
] as const;
const cache=new Map<number,VillageYard[]>();
/** Public service identities are independent of protected legacy residence identities. */
export function originVillageServiceIds(site:string,plan:readonly VillageYard[],legacy:readonly {id:string}[],protectedIds:ReadonlySet<string>){
 return plan.map((yard,i)=>{const original=site+':'+(legacy[i]?.id??yard.id);return yard.zone==='shops'&&protectedIds.has(original)?site+':service-site:'+ORIGIN_SHOP_PLAN[i].kind:original;});
}
/** Visual layout only. House tiers, inventories and owned residences remain independent. */
export function originVillagePlan(seed:number){
 if(cache.has(seed))return cache.get(seed)!;
 const inner:VillageStyleId[]=['C','H','A','B','C','A','B','C','A','D','E'];
 const outer:VillageStyleId[]=['C','D','F','A','C','D','G','F','B','E','C','D','G','A'];
 // Bring adjacent private lots together along each street, keeping the north
 // frontage beyond the market's rear wall and the outer ring road unobstructed.
 const housing=BEN_LAU_HOME_LOTS.map(l=>[l.x,l.z]);
 const plan:VillageYard[]=[...ORIGIN_SHOP_PLAN.map((shop,i)=>{const style=inner[i],width=architectureFor(shop.kind)!.extent,f=[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}][shop.rotation];return {id:'yard:'+String(i).padStart(2,'0'),zone:'shops' as const,style,x:shop.x,z:shop.z,width,yard:width+2,mirror:false,smoke:false,dx:f.x,dz:f.z};}),...housing.map(([x,z],i)=>{const style=outer[i],width=VILLAGE_STYLES[style].width,lot=BEN_LAU_HOME_LOTS[i],size=tileRectSize(lot.tiles),f=[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}][lot.rotation];return {id:'yard:'+String(i+11).padStart(2,'0'),zone:'homes' as const,style,x,z,width,yard:lot.rotation%2?size.depth:size.width,yardDepth:lot.rotation%2?size.width:size.depth,mirror:false,smoke:true,dx:f.x,dz:f.z};})];
 if(cache.size>=32)cache.delete(cache.keys().next().value!);cache.set(seed,plan);return plan;
}
export function villageMinimumGap(yards:readonly VillageYard[]){let min=Infinity;for(let i=0;i<yards.length;i++)for(let j=i+1;j<yards.length;j++)min=Math.min(min,Math.hypot(yards[i].x-yards[j].x,yards[i].z-yards[j].z)-(yards[i].width+yards[j].width)/2);return min;}
export const ORIGIN_VILLAGE_LAMPS=VILLAGE_LAMP_PLAN;
export interface VillageFootprint{id:string;x:number;z:number;width:number}
/** Existing owned homes are immovable obstacles; public yards move around them on migration. */
export function fitPublicVillage(plan:readonly VillageFootprint[],locked:readonly VillageFootprint[]){
 if(!locked.length)return plan.map(p=>({...p}));const fixed=new Map(locked.map(p=>[p.id,p]));
 const clearOwned=(p:VillageFootprint)=>locked.every(h=>Math.hypot(p.x-h.x,p.z-h.z)>=(p.width+h.width)/2+5.05);
 // Reserve every unaffected authored lot before relocating anything. One legacy
 // residence must not cause a chain reaction across the entire commercial ring.
 const settled=new Map(plan.filter(p=>!fixed.has(p.id)&&clearOwned(p)).map(p=>[p.id,{...p}])),placed=[...locked,...settled.values()],out:VillageFootprint[]=[];
 for(const original of plan){const own=fixed.get(original.id)??settled.get(original.id);if(own){out.push({...own});continue;}
  const free=(x:number,z:number)=>placed.every(p=>Math.hypot(x-p.x,z-p.z)>=(p.width+original.width)/2+(fixed.has(p.id)?5.05:1))&&Math.hypot(x,z)<58;
  let candidate={...original};if(!free(candidate.x,candidate.z)){
   let found=false;for(let radius=2;radius<=60&&!found;radius+=2){const ring:{x:number;z:number;distance:number}[]=[];for(let dx=-radius;dx<=radius;dx+=2)for(let dz=-radius;dz<=radius;dz+=2)if(Math.max(Math.abs(dx),Math.abs(dz))===radius)ring.push({x:original.x+dx,z:original.z+dz,distance:dx*dx+dz*dz});ring.sort((a,b)=>a.distance-b.distance||a.z-b.z||a.x-b.x);for(const p of ring)if(free(p.x,p.z)){candidate={...original,x:p.x,z:p.z};found=true;break;}}
   // A crowded legacy save may require an exterior beyond the original residential ring.
   if(!found){let x=64+Math.abs(original.x%2);while(!placed.every(p=>Math.hypot(x-p.x,original.z-p.z)>=(p.width+original.width)/2+(fixed.has(p.id)?5.05:1)))x+=2;candidate={...original,x,z:original.z};}
  }placed.push(candidate);out.push(candidate);
 }return out;
}

/** Well alcoves are beside the road, never centered on a crossing. */
export const ORIGIN_VILLAGE_WELLS=BEN_LAU_WELLS;
