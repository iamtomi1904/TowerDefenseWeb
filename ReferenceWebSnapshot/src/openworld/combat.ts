/** Only confirmed contacts count; simulation time stops with the inventory/menu. */
export class CombatChain {
  private target = '';
  private weapon = '';
  private count = 0;
  private remaining = 0;
  reset(): void {this.target = ''; this.weapon = ''; this.count = 0; this.remaining = 0;}
  update(dt:number):void {this.remaining=Math.max(0,this.remaining-dt);if(!this.remaining)this.reset();}
  hit(target:string,weapon:string):{step:number;multiplier:number;finisher:boolean}{
    if(this.target!==target||this.weapon!==weapon||!this.remaining)this.count=0;
    this.target=target;this.weapon=weapon;this.remaining=1.1;
    const step=++this.count,finisher=step===3;
    if(finisher)this.reset();
    return {step,multiplier:finisher?1.5:1,finisher};
  }
}

/** Sweep in small increments and stop before the first obstacle, ledge or water cell. */
export function pushCreature(
  mob:{x:number;y:number;z:number},source:{x:number;z:number},
  world:{heightAt(x:number,z:number):number;blocked(x:number,z:number,radius:number):boolean;waterLevel:number},
  protectedAt:(x:number,z:number)=>boolean
):number{
  const dx=mob.x-source.x,dz=mob.z-source.z,length=Math.hypot(dx,dz);
  if(!Number.isFinite(length)||length<0.001)return 0;
  const start={x:mob.x,y:mob.y,z:mob.z};
  let moved=0;
  for(let i=1;i<=14;i++){
    const x=start.x+dx/length*i*0.1,z=start.z+dz/length*i*0.1,y=world.heightAt(x,z);
    if(!Number.isFinite(y)||Math.abs(y-mob.y)>0.45||y<=world.waterLevel+0.1||world.blocked(x,z,0.45)||protectedAt(x,z))break;
    mob.x=x;mob.y=y;mob.z=z;moved=i*0.1;
  }
  return moved;
}
