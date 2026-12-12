import {townOverview,type RealmTab} from './town-overview.ts';
import type {AdventureSession} from './adventure-session.ts';
export class TownHud {
 readonly root=document.createElement('section');private main=document.createElement('button');private warning=document.createElement('button');private timer=0;private target:RealmTab='overview';
 constructor(private session:AdventureSession,open:(tab:RealmTab)=>void){this.root.className='town-hud';this.root.hidden=true;this.root.setAttribute('aria-label','Tình hình lãnh địa');this.main.onclick=()=>open('overview');this.warning.onclick=()=>open(this.target);this.root.append(this.main,this.warning);document.body.append(this.root);}
 update(dt:number,visible:boolean){this.root.hidden=!visible||!this.session.realm.level;if(this.root.hidden)return;this.timer-=dt;if(this.timer>0)return;this.timer=1;const {status,alerts}=townOverview(this.session);this.main.textContent=(this.session.realm.name||'Lãnh địa')+' · Dân '+status.residents+'/'+status.capacity+' · Lương '+status.foodDays+' ngày · Vui '+status.happiness+'% · An '+status.safety+'%';this.main.setAttribute('aria-label','Mở sổ làng. '+this.main.textContent);this.warning.hidden=!alerts.length;if(alerts.length){this.target=alerts[0].tab;this.warning.textContent='! '+alerts[0].text+(alerts.length>1?' · +'+(alerts.length-1)+' cảnh báo':'');}}
 dispose(){this.root.remove();}
}
