export class Dodge {
 remaining=0;cooldown=0;
 start(stamina:number,moving:boolean){if(this.cooldown>0||this.remaining>0||stamina<20||!moving)return false;this.remaining=.22;this.cooldown=3;return true;}
 tick(dt:number){if(!Number.isFinite(dt)||dt<=0)return;this.remaining=Math.max(0,this.remaining-dt);this.cooldown=Math.max(0,this.cooldown-dt);}
 get multiplier(){return this.remaining>0?2.6:1;}
}
