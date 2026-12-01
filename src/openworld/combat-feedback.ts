/** Real-time impact pause; never accumulates debt or advances while a menu is open. */
export class ImpactClock {
  private remaining = 0;
  get active():boolean {return this.remaining>0;}
  trigger(finisher=false):void {this.remaining=Math.max(this.remaining,finisher?0.075:0.045);}
  reset():void {this.remaining=0;}
  step(realDt:number,paused=false):number {
    if(paused){this.reset();return 0;}
    if(!Number.isFinite(realDt)||realDt<=0)return 0;
    const held=Math.min(realDt,this.remaining);
    this.remaining=Math.max(0,this.remaining-held);
    return realDt-held;
  }
}

/** Render-only offset: simulation already swept and validated the destination. */
export class PushOffset {
  private elapsed=0;
  private x:number;
  private y:number;
  private z:number;
  constructor(x:number,y:number,z:number){this.x=x;this.y=y;this.z=z;}
  get done():boolean {return this.elapsed>=0.16;}
  step(dt:number):{x:number;y:number;z:number}{
    this.elapsed=Math.min(0.16,this.elapsed+Math.max(0,Number.isFinite(dt)?dt:0));
    if(this.done)return {x:0,y:0,z:0};
    const weight=(1-this.elapsed/0.16)**2;
    return {x:this.x*weight,y:this.y*weight,z:this.z*weight};
  }
}
