import type {Point} from './adventure-session.ts';

export interface MudPatch extends Point {remaining:number}
/** Short lived footprints belong to the simulation, so pausing also pauses them. */
export class ChapterMudTrails {
 readonly patches:MudPatch[]=[];
 deposit(p:Point){
  if(this.patches.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<1.2&&Math.abs(a.y-p.y)<.4))return;
  if(this.patches.length>=96)this.patches.shift();
  this.patches.push({x:p.x,y:p.y,z:p.z,remaining:6});
 }
 tick(dt:number,p:Point){
  for(let i=this.patches.length-1;i>=0;i--){this.patches[i].remaining-=dt;if(this.patches[i].remaining<=0)this.patches.splice(i,1);}
  return this.patches.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<.9&&Math.abs(a.y-p.y)<.65);
 }
 snapshot(){return this.patches.map(p=>({...p}));}
 restore(value:unknown){
  this.patches.length=0;if(!Array.isArray(value))return;
  for(const p of value.slice(-96))if(p&&[p.x,p.y,p.z,p.remaining].every(Number.isFinite)&&Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1e6&&p.remaining>0&&p.remaining<=6)this.patches.push({x:p.x,y:p.y,z:p.z,remaining:p.remaining});
 }
}
