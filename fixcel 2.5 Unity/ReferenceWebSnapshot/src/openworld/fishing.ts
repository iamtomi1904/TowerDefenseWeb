import {createRng}from './noise.ts';
export interface FishingCast{target:string;weapon:string;origin:{x:number;y:number;z:number};point:{x:number;y:number;z:number};phase:'wait'|'bite';remaining:number}
export class Fishing{
 cast:FishingCast|null=null;counter=0;
 start(seed:number,target:string,weapon:string,origin:FishingCast['origin'],point:FishingCast['point'],quality=1){if(this.cast)return false;const rng=createRng(seed^Math.imul(++this.counter,91573));this.cast={target,weapon,origin:{...origin},point:{...point},phase:'wait',remaining:(3+rng()*5)/Math.max(1,Math.min(1.5,quality))};return true;}
 step(dt:number,valid:boolean):'bite'|'escaped'|null{if(!this.cast||!Number.isFinite(dt)||dt<=0)return null;if(!valid){this.cast=null;return 'escaped';}this.cast.remaining-=dt;if(this.cast.remaining>0)return null;if(this.cast.phase==='wait'){this.cast.phase='bite';this.cast.remaining=2.2;return 'bite';}this.cast=null;return 'escaped';}
 reel(){if(this.cast?.phase!=='bite')return null;const id=this.cast.target;this.cast=null;return id;}
 cancel(){this.cast=null;}
 snapshot(){return {counter:this.counter,cast:this.cast?{...this.cast,origin:{...this.cast.origin},point:{...this.cast.point}}:null};}
 restore(v:unknown){const s=v as ReturnType<Fishing['snapshot']>;if(!s)return;if(Number.isSafeInteger(s.counter)&&s.counter>=0&&s.counter<1e8)this.counter=s.counter;const c=s.cast;if(c&&/^animal:-?\d+:-?\d+$/.test(c.target)&&/^gear-\d+$/.test(c.weapon)&&['wait','bite'].includes(c.phase)&&Number.isFinite(c.remaining)&&c.remaining>0&&c.remaining<=8&&[c.origin?.x,c.origin?.y,c.origin?.z,c.point?.x,c.point?.y,c.point?.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&Math.hypot(c.origin.x-c.point.x,c.origin.z-c.point.z)<=12)this.cast={target:c.target,weapon:c.weapon,phase:c.phase,remaining:c.remaining,origin:{...c.origin},point:{...c.point}};}
}
