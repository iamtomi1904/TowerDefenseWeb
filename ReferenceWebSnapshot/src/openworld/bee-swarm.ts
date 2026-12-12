import type {AdventureSession,AdventureWorld,Point} from './adventure-session.ts';
export interface BeeSwarmSave{x:number;z:number;remaining:number;stingWait:number}
/** A short environmental reaction, not a persistent hostile creature population. */
export class BeeSwarm{
 state:BeeSwarmSave|null=null;
 disturb(x:number,z:number){this.state={x,z,remaining:5,stingWait:.8};}
 update(dt:number,g:AdventureSession,p:Point,world:AdventureWorld){
  const state=this.state;if(!state||!Number.isFinite(dt)||dt<=0)return;state.remaining-=dt;if(state.remaining<=0){this.state=null;return;}
  if(g.dead||g.indoors||g.caveActive||g.itemSpace!=='outside')return;
  const dx=p.x-state.x,dz=p.z-state.z,distance=Math.hypot(dx,dz);state.stingWait=Math.max(0,state.stingWait-dt);
  if(distance<12&&distance>.3){const step=Math.min(distance-.3,dt*5.8),x=state.x+dx/distance*step,z=state.z+dz/distance*step;if(!world.blocked(x,z,.1)){state.x=x;state.z=z;}}
  if(Math.hypot(p.x-state.x,p.z-state.z)<1.1&&state.stingWait<=0&&Math.abs(p.y-world.heightAt(p.x,p.z))<2){g.hurtInCave(2,p,'Ong Rừng');state.stingWait=1;}
 }
 snapshot(){return this.state?{...this.state}:null;}
 restore(value:unknown){this.state=null;const s=value as BeeSwarmSave;if(s&&[s.x,s.z,s.remaining,s.stingWait].every(Number.isFinite)&&Math.abs(s.x)<1e6&&Math.abs(s.z)<1e6&&s.remaining>0&&s.remaining<=5&&s.stingWait>=0&&s.stingWait<=1)this.state={...s};}
}
