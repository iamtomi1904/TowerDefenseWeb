import {sampleSite,SITE_RULES} from './site-sampler.ts';
import {storySiteConflict} from './handcrafted-sites.ts';
import {LruMap} from './lru.ts';
import {createRng} from './noise.ts';
export interface WorldSite{id:string;kind:'ruin'|'camp';x:number;y:number;z:number}
function legacyWorldSites(seed:number,x:number,z:number,field:{heightAt(x:number,z:number):number;preset:{waterLevel:number}}):WorldSite[]{
 const cx=Math.floor(x/160),cz=Math.floor(z/160),sites:WorldSite[]=[];
 for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){
  const rng=createRng(seed^Math.imul(a,81397)^Math.imul(b,21961)^0x9273);if(rng()>.6)continue;
  const kind=rng()<.6?'ruin':'camp';
  for(let i=0;i<12;i++){const px=Math.round((a+.15+rng()*.7)*160),pz=Math.round((b+.15+rng()*.7)*160),y=field.heightAt(px,pz);if(Math.hypot(px,pz)<55||y<field.preset.waterLevel+.5)continue;
   if([[-3,-3],[3,-3],[-3,3],[3,3]].some(([dx,dz])=>Math.abs(field.heightAt(px+dx,pz+dz)-y)>.85))continue;
   sites.push({id:'site:'+a+':'+b,kind,x:px,y,z:pz});break;
  }
 }
 return sites;
}

const siteCaches=new WeakMap<object,LruMap<string,WorldSite|null>>();
export function worldSites(seed:number,x:number,z:number,field:{heightAt(x:number,z:number):number;preset:{waterLevel:number;generationVersion?:number;chapterOne?:boolean};habitatAt?(x:number,z:number):{canopy:number};towns?:{near(x:number,z:number):unknown}}):WorldSite[]{
 if(field.preset.generationVersion!==2)return legacyWorldSites(seed,x,z,field).filter(s=>!field.preset.chapterOne||!storySiteConflict(s.x,s.z));
 let cache=siteCaches.get(field);if(!cache){cache=new LruMap(512);siteCaches.set(field,cache);}const sites:WorldSite[]=[],cx=Math.floor(x/160),cz=Math.floor(z/160);
 for(const kind of ['ruin','camp'] as const)for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){
  const id='site:'+kind+':'+a+':'+b;let site=cache.get(id);if(site===undefined){const p=sampleSite(seed,a,b,SITE_RULES[kind],p=>{const y=field.heightAt(p.x,p.z);return y>=field.preset.waterLevel+.5&&!field.towns?.near(p.x,p.z)&&(kind!=='camp'||(field.habitatAt?.(p.x,p.z).canopy??.5)>.25)&&[[-3,-3],[3,-3],[-3,3],[3,3]].every(([dx,dz])=>Math.abs(field.heightAt(p.x+dx,p.z+dz)-y)<=.85);});site=p?{id,kind,x:p.x,z:p.z,y:field.heightAt(p.x,p.z)}:null;cache.set(id,site);}if(site)sites.push(site);
 }return sites.filter(s=>!field.preset.chapterOne||!storySiteConflict(s.x,s.z));
}
