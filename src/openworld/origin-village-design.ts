import {createRng} from './noise.ts';

export type VillageStyleId='A'|'B'|'C'|'D'|'E'|'F'|'G'|'H';
export const ORIGIN_WINDMILL_HEIGHT=16;
export const VILLAGE_STYLES={
 A:{tier:1,width:6.8,roof:'#dca953',label:'Chòi rơm'},B:{tier:1,width:6.8,roof:'#71914d',label:'Chòi mái rêu'},
 C:{tier:2,width:9.2,roof:'#ce714f',label:'Nhà gỗ ngói đỏ'},D:{tier:2,width:9.2,roof:'#6c9ebb',label:'Nhà gỗ ngói lam'},E:{tier:2,width:9.2,roof:'#79945b',label:'Nhà gỗ ngói lục'},
 F:{tier:3,width:11.6,roof:'#c77352',label:'Nhà đá ngói đỏ'},G:{tier:3,width:11.6,roof:'#8b849d',label:'Nhà đá ngói phiến'},H:{tier:3,width:17,roof:'#d68851',label:'Nhà hội quán'}
} as const;
export interface VillageYard{id:string;style:VillageStyleId;x:number;z:number;width:number;yard:number;mirror:boolean;smoke:boolean;dx:number;dz:number}
const cache=new Map<number,VillageYard[]>();
/** Visual layout only. House tiers, inventories and owned residences remain independent. */
export function originVillagePlan(seed:number){
 if(cache.has(seed))return cache.get(seed)!;
 const rng=createRng(seed^0x51ab),inner:VillageStyleId[]=['A','B','A','C','A','B','A','C','A','B','C'],outer:VillageStyleId[]=['F','D','E','G','C','D','F','E','H','D','G','E','F','C'];
 const ring=(styles:VillageStyleId[],radius:number,phase:number,offset:number):VillageYard[]=>{
  const widths=styles.map(s=>VILLAGE_STYLES[s].width),steps=styles.map((s,i)=>2*Math.asin(((widths[i]+widths[(i+1)%styles.length])/2+5.12)/(2*radius))),spare=(Math.PI*2-steps.reduce((a,b)=>a+b,0))/styles.length;
  let angle=phase;return styles.map((style,i)=>{const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;angle+=steps[i]+spare;const width=widths[i]*(.97+rng()*.06),len=Math.hypot(x,z);return {id:'yard:'+String(offset+i).padStart(2,'0'),style,x,z,width,yard:Math.max(9,width+1.6),mirror:rng()<.5,smoke:offset+i<14,dx:-x/len,dz:-z/len};});
 };
 const a=ring(inner,23.4,.12,0);let best:VillageYard[]=[],gap=-Infinity;
 // Fit large yards by actual chord distance, not fixed angular increments.
 for(let n=0;n<180;n++){const b=ring(outer,42,n*Math.PI/90,11),score=Math.min(...a.flatMap(p=>b.map(q=>Math.hypot(p.x-q.x,p.z-q.z)-(p.width+q.width)/2)));if(score>gap){gap=score;best=b;}}
 const plan=[...a,...best];if(cache.size>=32)cache.delete(cache.keys().next().value!);cache.set(seed,plan);return plan;
}
export function villageMinimumGap(yards:readonly VillageYard[]){let min=Infinity;for(let i=0;i<yards.length;i++)for(let j=i+1;j<yards.length;j++)min=Math.min(min,Math.hypot(yards[i].x-yards[j].x,yards[i].z-yards[j].z)-(yards[i].width+yards[j].width)/2);return min;}
export const ORIGIN_VILLAGE_LAMPS=Array.from({length:18},(_,i)=>{const radius=i<6?6:18,angle=(i<6?i/6:(i-6)/12)*Math.PI*2;return {x:Math.cos(angle)*radius,z:Math.sin(angle)*radius};});
export interface VillageFootprint{id:string;x:number;z:number;width:number}
/** Existing owned homes are immovable obstacles; public yards move around them on migration. */
export function fitPublicVillage(plan:readonly VillageFootprint[],locked:readonly VillageFootprint[]){
 if(!locked.length)return plan.map(p=>({...p}));const fixed=new Map(locked.map(p=>[p.id,p])),placed=[...locked],out:VillageFootprint[]=[];
 for(const original of plan){const own=fixed.get(original.id);if(own){out.push({...own});continue;}
  const free=(x:number,z:number)=>placed.every(p=>Math.hypot(x-p.x,z-p.z)>=(p.width+original.width)/2+5.05)&&Math.hypot(x,z)<58;
  let candidate={...original};if(!free(candidate.x,candidate.z)){
   let found=false;for(let radius=2;radius<=60&&!found;radius+=2)for(let i=0;i<40;i++){const a=i*Math.PI/20,x=original.x+Math.cos(a)*radius,z=original.z+Math.sin(a)*radius;if(free(x,z)){candidate={...original,x,z};found=true;break;}}
   // A crowded legacy save may require an exterior beyond the original residential ring.
   if(!found){let x=64;while(!placed.every(p=>Math.hypot(x-p.x,original.z-p.z)>=(p.width+original.width)/2+5.05))x+=4;candidate={...original,x,z:original.z};}
  }placed.push(candidate);out.push(candidate);
 }return out;
}
