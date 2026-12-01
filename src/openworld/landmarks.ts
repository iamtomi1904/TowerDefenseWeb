import {sampleSite,SITE_RULES} from './site-sampler.ts';
import {storySiteConflict} from './handcrafted-sites.ts';
import {LruMap} from './lru.ts';
export interface Landmark {id:string;kind:'waystone'|'well';x:number;y:number;z:number}
interface Field{seed:number;heightAt(x:number,z:number):number;watercourseAt(x:number,z:number):{distance:number;width:number};preset:{waterLevel:number;chapterOne?:boolean};foundations?:readonly {x:number;z:number;radius:number}[];towns:{near(x:number,z:number):unknown}}
export class LandmarkField {
 private cache=new LruMap<string,Landmark|null>(512);private field:Field;
 constructor(field:Field){this.field=field;}
 around(x:number,z:number){const result:Landmark[]=[],f=this.field;
  for(const kind of ['waystone','well'] as const){const rule=SITE_RULES[kind],cx=Math.floor(x/rule.sector),cz=Math.floor(z/rule.sector);
   for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){const id=kind+':'+a+':'+b;let site=this.cache.get(id);
    if(site===undefined){const p=sampleSite(f.seed,a,b,rule,p=>{const y=f.heightAt(p.x,p.z),water=f.watercourseAt(p.x,p.z);return y>f.preset.waterLevel+.4&&!f.towns.near(p.x,p.z)&&[[3,3],[-3,3],[3,-3],[-3,-3]].every(([dx,dz])=>Math.abs(f.heightAt(p.x+dx,p.z+dz)-y)<.85)&&(kind==='waystone'||water.distance-water.width<18);});site=p?{id,kind,x:p.x,z:p.z,y:f.heightAt(p.x,p.z)}:null;this.cache.set(id,site);}
    if(site&&(!f.preset.chapterOne||!storySiteConflict(site.x,site.z)||f.foundations?.some(p=>p.radius===4&&p.x===site!.x&&p.z===site!.z)))result.push(site);
   }
  }return result;
 }
}
export class Waystones {
 readonly activated=new Map<string,Landmark>();respawnId:string|null=null;cooldown=0;
 activate(site:Landmark){if(site.kind!=='waystone')return false;const fresh=!this.activated.has(site.id);this.activated.set(site.id,{...site});this.respawnId=site.id;return fresh;}
 get respawn(){return this.respawnId?this.activated.get(this.respawnId):undefined;}
 tick(dt:number){if(Number.isFinite(dt)&&dt>0)this.cooldown=Math.max(0,this.cooldown-dt);}
 travel(origin:Landmark,targetId:string){if(this.cooldown>0||!this.activated.has(origin.id)||origin.id===targetId)return null;const target=this.activated.get(targetId);if(!target)return null;this.cooldown=180;this.respawnId=targetId;return target;}
 snapshot(){return {activated:[...this.activated.values()].map(s=>({...s})),respawnId:this.respawnId,cooldown:this.cooldown};}
 restore(v:unknown){const s=v as ReturnType<Waystones['snapshot']>;if(!s||!Array.isArray(s.activated))return;for(const p of s.activated.slice(0,1024))if(p&&(p.id==='waystone:silver-falls'||/^waystone:-?\d+:-?\d+$/.test(p.id))&&p.kind==='waystone'&&[p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6))this.activated.set(p.id,{...p});this.respawnId=typeof s.respawnId==='string'&&this.activated.has(s.respawnId)?s.respawnId:null;if(Number.isFinite(s.cooldown))this.cooldown=Math.max(0,Math.min(180,s.cooldown));}
}
