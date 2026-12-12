export interface Arrow {kind:'arrow'|'bolt';id:number;x:number;y:number;z:number;vx:number;vy:number;vz:number;life:number;damage:number}
export class Projectiles {
 readonly arrows:Arrow[]=[];private next=1;
 shoot(from:{x:number;y:number;z:number},to:{x:number;y:number;z:number},damage:number,kind:Arrow['kind']='arrow'){const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,d=Math.hypot(dx,dy,dz);if(d<.01||this.arrows.length>=32)return false;this.arrows.push({...from,kind,id:this.next++,vx:dx/d*22,vy:dy/d*22,vz:dz/d*22,life:.8,damage});return true;}
 update(dt:number,targets:readonly {id:string;x:number;y:number;z:number}[],world:{heightAt(x:number,z:number):number;blocked(x:number,z:number,r:number):boolean},hit:(id:string,damage:number,projectile:Arrow)=>void){
  for(const a of [...this.arrows]){let done=false;const steps=Math.max(1,Math.ceil(22*dt/.2));for(let i=0;i<steps&&!done;i++){a.x+=a.vx*dt/steps;a.y+=a.vy*dt/steps;a.z+=a.vz*dt/steps;a.life-=dt/steps;const target=targets.find(t=>Math.hypot(t.x-a.x,t.y+1.1-a.y,t.z-a.z)<.7);if(target){hit(target.id,a.damage,a);done=true;}else if(a.life<=0||world.heightAt(a.x,a.z)+.08>a.y||world.blocked(a.x,a.z,.06))done=true;}if(done)this.arrows.splice(this.arrows.indexOf(a),1);}
 }
 clear(){this.arrows.length=0;}
}
