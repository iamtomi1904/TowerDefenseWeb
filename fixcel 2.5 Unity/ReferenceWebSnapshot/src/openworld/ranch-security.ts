import type {RanchPen} from './husbandry.ts';
export interface FarmBarrier {id?:string;kind:string;x:number;y:number;z:number;gateOpen?:boolean;rotation?:number}
/** Flood the walkable space around actual oriented panels, not occupied fence cells. */
export function closedEnclosure(p:Pick<RanchPen,'x'|'y'|'z'>,objects:readonly FarmBarrier[],radius=12){
 const panels=objects.filter(o=>(o.kind==='fence'||o.kind==='pen_gate'&&!o.gateOpen)&&Math.abs(o.y-p.y)<.7&&Math.hypot(o.x-p.x,o.z-p.z)<=radius*2+3);
 if(panels.length<4)return false;
 const step=.5,limit=Math.ceil(radius*2/step),width=limit*2+1,blocked=new Uint8Array(width*width),seen=new Uint8Array(width*width),key=(x:number,z:number)=>(z+limit)*width+x+limit;
 // Include the animal's walking radius, matching the physical panel collision envelope.
 for(const o of panels){const vertical=Math.abs(Math.round(o.rotation??0)%2)===1,half=o.kind==='pen_gate'?1.2:1;
  const reach=half+.65,minX=Math.max(-limit,Math.floor((o.x-p.x-reach)/step)),maxX=Math.min(limit,Math.ceil((o.x-p.x+reach)/step)),minZ=Math.max(-limit,Math.floor((o.z-p.z-reach)/step)),maxZ=Math.min(limit,Math.ceil((o.z-p.z+reach)/step));
  for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){const dx=p.x+x*step-o.x,dz=p.z+z*step-o.z,along=vertical?dz:dx,across=vertical?dx:dz;if(Math.hypot(Math.max(0,Math.abs(along)-half),across)<=.62)blocked[key(x,z)]=1;}
 }
 if(blocked[key(0,0)])return false;const queue=[[0,0]];seen[key(0,0)]=1;
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i];if(Math.abs(x)>=limit||Math.abs(z)>=limit)return false;for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,nz=z+b,k=key(nx,nz);if(!seen[k]&&!blocked[k]){seen[k]=1;queue.push([nx,nz]);}}}return true;
}
export function penLighting(p:Pick<RanchPen,'x'|'y'|'z'>,objects:readonly FarmBarrier[]){return objects.some(o=>['lamp_post','firefly_jar'].includes(o.kind)&&Math.abs(o.y-p.y)<1.5&&Math.hypot(o.x-p.x,o.z-p.z)<=12);}
export function linkedPenGate(p:RanchPen,objects:readonly FarmBarrier[]){return objects.filter(o=>o.kind==='pen_gate'&&Math.hypot(o.x-p.x,o.z-p.z)<=12&&Math.abs(o.y-p.y)<.7).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];}

/** Food cannot be offered through a cliff or a closed barrier. */
export function baitReachable(a:{x:number;y:number;z:number},p:{x:number;y:number;z:number},world:{blocked(x:number,z:number,r:number):boolean}){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d>=6||Math.abs(a.y-p.y)>1.5)return false;const steps=Math.max(1,Math.ceil(d/.6));for(let i=1;i<steps;i++){const t=i/steps;if(world.blocked(p.x+(a.x-p.x)*t,p.z+(a.z-p.z)*t,.15))return false;}return true;}

/** Local lakes can be above sea level; water must also be on the pen's terrace. */
export function penNearWater(p:{x:number;y:number;z:number},world:{heightAt(x:number,z:number):number;waterLevel:number;waterLevelAt?(x:number,z:number):number}){return [[8,0],[-8,0],[0,8],[0,-8]].some(([dx,dz])=>{const x=p.x+dx,z=p.z+dz,water=world.waterLevelAt?.(x,z)??world.waterLevel;return world.heightAt(x,z)<=water+.05&&Math.abs(p.y-water)<=2;});}
