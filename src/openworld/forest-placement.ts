import {forestResource} from './forest-data.ts';
import {createRng} from './noise.ts';

/** Support the trunk/root or mineral base, rather than the whole canopy. */
export function hasNaturalFooting(kind:string,x:number,z:number,scale:number,radius:number,
  terrain:{heightAt(x:number,z:number):number}):boolean{
  const nature=forestResource(kind);
  if(!nature||!nature.tree&&!nature.mineral)return true;
  const y=terrain.heightAt(x,z),r=Math.max(.25,radius*scale+.12);
  if(!Number.isFinite(y))return false;
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4,h=terrain.heightAt(x+Math.cos(angle)*r,z+Math.sin(angle)*r);
    if(!Number.isFinite(h)||Math.abs(h-y)>.18)return false;
  }
  return true;
}

/** Render-only variation: ownership, yield, collider and world coordinates stay stable. */
export function forestAppearance(id:string,kind:string):{width:number;height:number;tint:[number,number,number]}{
  const nature=forestResource(kind);
  if(!nature?.tree)return {width:1,height:1,tint:[1,1,1]};
  let hash=2166136261;for(const ch of id)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  const rng=createRng(hash),warm=rng(),brightness=.96+rng()*.08;
  const deciduous=['nature_oak','nature_birch','nature_maple','nature_chestnut','nature_elm'].includes(kind),amber=deciduous&&warm>.78;
  return {width:.92+rng()*.16,height:.94+rng()*.12,
    tint:amber?[brightness*1.85,brightness*.98,brightness*.65]:[brightness*(.96+warm*.04),brightness,brightness*(.94+(1-warm)*.06)]};
}
