import {HOUSES,type Cost,type ResourceId} from './homestead.ts';
export interface BuildProject {targetHouse?:string;id:string;kind:string;x:number;y:number;z:number;rotation:number;phase:number;phases:Cost[];delivered:Cost;spent:Cost;work:number;pinned:boolean}
export const rotationQuarter=(n:number=0)=>Number.isFinite(n)?((Math.round(n)%4)+4)%4:0;
export const buildingFacing=(n:number=0)=>[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}][rotationQuarter(n)];
export const upgradeTier=(kind:string):2|3|4|null=>kind==='house_upgrade_2'?2:kind==='house_upgrade_3'?3:kind==='house_upgrade_4'?4:null;
export const houseUpgradeCost=(kind:string):Cost|undefined=>{const tier=upgradeTier(kind);return tier?HOUSES[tier].cost:undefined;};
export const BUILD_PHASE_NAMES=['Móng','Khung','Mái'];
export function constructionPhases(kind:string,cost:Cost):Cost[]{
 if(kind==='house_upgrade_2')return [{wood:8,stone:16},{wood:10,plank:6,cord:3},{wood:6,plank:6,cord:3}];
 if(kind==='house_upgrade_4')return [{stone:40,brick:24},{wood:24,plank:16,steel_ingot:8},{wood:16,plank:16,cord:12,brick:24,glass:12}];
 if(kind==='house_upgrade_3')return [{wood:20,stone:24,clay:6},{stone:24,plank:10,ingot:4,clay:6},{stone:12,plank:10,ingot:4}];
 if(kind==='house')return [{wood:4,stone:6,fiber:2},{wood:6,fiber:6},{wood:2,cord:2}];
 const total=Object.values(cost).reduce((sum,n)=>sum+(n??0),0);if(total<10)return [{...cost}];
 const phases:Cost[]=[{},{},{}];for(const [id,n]of Object.entries(cost)){const a=Math.floor(n!/3),b=Math.floor((n!-a)/2);for(const [i,count]of [a,b,n!-a-b].entries())if(count)phases[i][id as ResourceId]=count;}return phases;
}
export class ConstructionProjects {
 haulHour=-1;haulBonus=0;
 projects=new Map<string,BuildProject>();private nextId=1;
 place(kind:string,point:{x:number;y:number;z:number},cost:Cost,rotation=0){if(this.projects.size>=128)return null;const p:BuildProject={x:point.x,y:point.y,z:point.z,id:'project:'+this.nextId++,kind,rotation:rotationQuarter(rotation),phase:0,phases:constructionPhases(kind,cost),delivered:{},spent:{},work:0,pinned:false};this.projects.set(p.id,p);return p;}
 needed(p:BuildProject):Cost{return Object.fromEntries(Object.entries(p.phases[p.phase]??{}).map(([id,n])=>[id,Math.max(0,n!-(p.delivered[id as ResourceId]??0))]).filter(([,n])=>Number(n)>0)) as Cost;}
 deliver(p:BuildProject,available:Cost,pay:(cost:Cost)=>boolean,max=Infinity){let left=max,total=0;for(const [key,n]of Object.entries(this.needed(p))){const id=key as ResourceId,count=Math.min(left,n!,available[id]??0);if(count<=0)continue;if(!pay({[id]:count}))continue;p.delivered[id]=(p.delivered[id]??0)+count;p.spent[id]=(p.spent[id]??0)+count;total+=count;left-=count;if(left<=0)break;}return total;}
 work(p:BuildProject,seconds:number){if(Object.keys(this.needed(p)).length||!Number.isFinite(seconds)||seconds<=0)return false;p.work=Math.min(3,p.work+seconds);if(p.work<3)return false;p.phase++;p.work=0;p.delivered={};return p.phase>=p.phases.length;}
 cancel(id:string){const p=this.projects.get(id);if(!p)return null;this.projects.delete(id);return Object.fromEntries(Object.entries(p.spent).map(([id,n])=>[id,Math.floor(n!/2)]).filter(([,n])=>Number(n)>0)) as Cost;}
 haul(day:number,hour:number,workers:number,stock:Cost,eligible:(p:BuildProject)=>boolean=()=>true,efficiency=1){const now=(day-1)*24+Math.floor(hour);if(now<=this.haulHour)return;const start=this.haulHour<0?now:Math.max(this.haulHour+1,now-168);this.haulHour=now;for(let t=start;t<=now;t++){if(t%24<6||t%24>=8)continue;for(let worker=0;worker<Math.min(40,workers);worker++){const projects=[...this.projects.values()].filter(eligible).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||a.id.localeCompare(b.id));let hauled=false;for(const p of projects){for(const key of Object.keys(this.needed(p))){const id=key as ResourceId;if((stock[id]??0)<=0)continue;const bonus=this.haulBonus+4*((Number.isFinite(efficiency)?Math.max(1,Math.min(1.2,efficiency)):1)-1),extra=Math.floor(bonus+1e-9);this.haulBonus=Math.max(0,bonus-extra);this.deliver(p,{[id]:stock[id]},c=>{const n=c[id]??0;if((stock[id]??0)<n)return false;stock[id]=(stock[id]??0)-n;return true;},4+extra);hauled=true;break;}if(hauled)break;}}}}
 snapshot(){return {haulHour:this.haulHour,haulBonus:this.haulBonus,nextId:this.nextId,projects:[...this.projects.values()].map(p=>({...p,phases:p.phases.map(c=>({...c})),delivered:{...p.delivered},spent:{...p.spent}}))};}
 restore(value:unknown,costFor:(kind:string)=>Cost|undefined){const s=value as ReturnType<ConstructionProjects['snapshot']>;if(!Array.isArray(s?.projects))return;if(Number.isSafeInteger(s.haulHour)&&s.haulHour>=0)this.haulHour=s.haulHour;if(Number.isFinite(s.haulBonus)&&s.haulBonus>=0&&s.haulBonus<1)this.haulBonus=s.haulBonus;const validCost=(v:Cost,limit:Cost)=>Object.fromEntries(Object.entries(limit).map(([id,n])=>[id,Math.min(n!,Math.max(0,Math.floor(Number(v?.[id as ResourceId])||0)))])) as Cost;
 for(const p of s.projects.slice(0,128)){const cost=costFor(p?.kind);if(!cost||!/^project:\d+$/.test(p.id)||![p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6))continue;const phases=constructionPhases(p.kind,cost);if(!Number.isInteger(p.phase)||p.phase<0||p.phase>=phases.length)continue;this.projects.set(p.id,{id:p.id,kind:p.kind,x:p.x,y:p.y,z:p.z,rotation:Number.isInteger(p.rotation)?((p.rotation%4)+4)%4:0,phase:p.phase,phases,delivered:validCost(p.delivered,phases[p.phase]),spent:validCost(p.spent,cost),work:Math.max(0,Math.min(3,Number(p.work)||0)),...(upgradeTier(p.kind)&&typeof p.targetHouse==='string'&&/^[a-z0-9:_-]{1,100}$/.test(p.targetHouse)?{targetHouse:p.targetHouse}:{}),pinned:p.pinned===true});this.nextId=Math.max(this.nextId,Number(p.id.slice(8))+1);}
 }
}
