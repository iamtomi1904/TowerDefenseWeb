import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
export const RINGS=[
  {id:0,name:'Trại an toàn',from:0,hp:1,damage:0,loot:1,density:0},
  {id:1,name:'Bìa rừng',from:45,hp:1,damage:.6,loot:1,density:.4},
  {id:2,name:'Rừng sâu',from:140,hp:1.3,damage:1,loot:1.3,density:.8},
  {id:3,name:'Hoang dã',from:320,hp:1.7,damage:1.4,loot:1.7,density:1.2},
  {id:4,name:'Vùng nguy',from:640,hp:2.2,damage:1.9,loot:2.2,density:1.6}
] as const;
export function ringAt(x:number,z:number,anchors:readonly {x:number;z:number}[]=[]){
  let d=Math.hypot(x,z);for(const h of anchors)d=Math.min(d,Math.hypot(x-h.x,z-h.z)+60);
  let ring:typeof RINGS[number]=RINGS[0];for(const r of RINGS)if(d>=r.from)ring=r;return ring;
}
export function scaledDamage(raw:number,x:number,z:number,anchors:readonly {x:number;z:number}[]=[]){
  const r=ringAt(x,z,anchors);return r.damage===0?0:Math.max(3,Math.round(raw*r.damage));
}
/** Authored danger is a floor: nearby homes and portals cannot weaken a mythic arena. */
export function chapterRingAt(x:number,z:number,anchors:readonly {x:number;z:number}[]=[]){
 let ring=ringAt(x,z,anchors);
 for(const site of HANDCRAFTED_SITES)if(site.danger!==undefined&&Math.hypot(x-site.x,z-site.z)<=Math.max(60,site.areaRadius)&&site.danger>ring.id)ring=RINGS[site.danger];
 return ring;
}
export function chapterScaledDamage(raw:number,x:number,z:number,anchors:readonly {x:number;z:number}[]=[]){const ring=chapterRingAt(x,z,anchors);return ring.damage===0?0:Math.max(3,Math.round(raw*ring.damage));}
