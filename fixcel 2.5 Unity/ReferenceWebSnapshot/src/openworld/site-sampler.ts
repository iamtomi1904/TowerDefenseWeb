import {createRng} from './noise.ts';

/** Stable hash of world coordinates: generating neighbouring chunks in any order is safe. */
export function hash32(seed:number,a:number,b:number,salt=0):number {
  let h=(seed^Math.imul(salt|0,0x9e3779b1))>>>0;
  h=Math.imul(h^Math.imul(a|0,0x85ebca6b),0xc2b2ae35);h^=h>>>15;
  h=Math.imul(h^Math.imul(b|0,0x27d4eb2f),0x165667b1);h^=h>>>13;
  h=Math.imul(h,0x9e3779b1);return (h^(h>>>16))>>>0;
}
export interface SiteRule {sector:number;chance:number;deadZone:number;tries:number;minOrigin:number;salt:number}
export interface SampledSite {x:number;z:number;seed:number}
export const SITE_RULES={
  town:{sector:512,chance:.5,deadZone:.2,tries:12,minOrigin:240,salt:1},
  cave:{sector:160,chance:.4,deadZone:.15,tries:8,minOrigin:150,salt:2},
  ruin:{sector:160,chance:.35,deadZone:.15,tries:12,minOrigin:90,salt:3},
  camp:{sector:160,chance:.25,deadZone:.2,tries:12,minOrigin:140,salt:4},
  waystone:{sector:256,chance:.6,deadZone:.25,tries:8,minOrigin:120,salt:5},
  well:{sector:192,chance:.5,deadZone:.2,tries:6,minOrigin:60,salt:6}
} satisfies Record<string,SiteRule>;
export function sampleSite(seed:number,a:number,b:number,rule:SiteRule,accept:(site:SampledSite)=>boolean):SampledSite|null {
  const sectorSeed=hash32(seed,a,b,rule.salt),rng=createRng(sectorSeed);
  if(rng()>rule.chance)return null;
  for(let i=0;i<rule.tries;i++){
    const x=Math.round((a+rule.deadZone+rng()*(1-2*rule.deadZone))*rule.sector/2)*2;
    const z=Math.round((b+rule.deadZone+rng()*(1-2*rule.deadZone))*rule.sector/2)*2;
    const site={x,z,seed:sectorSeed};
    if(Math.hypot(x,z)>=rule.minOrigin&&accept(site))return site;
  }
  return null;
}
