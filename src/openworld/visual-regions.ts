import {HANDCRAFTED_SITES,type HandcraftedSite} from './handcrafted-sites.ts';
import {smoothstep} from './noise.ts';

const cells=new Map<string,HandcraftedSite[]>();
for(const site of HANDCRAFTED_SITES){const radius=site.fadeRadius??site.areaRadius;for(let x=Math.floor((site.x-radius)/64);x<=Math.floor((site.x+radius)/64);x++)for(let z=Math.floor((site.z-radius)/64);z<=Math.floor((site.z+radius)/64);z++){const key=x+','+z,list=cells.get(key)??[];list.push(site);cells.set(key,list);}}
export function nearbyVisualSites(x:number,z:number){return cells.get(Math.floor(x/64)+','+Math.floor(z/64))??[];}
export function visualCoverage(site:HandcraftedSite,x:number,z:number){const d=Math.hypot(x-site.x,z-site.z);return 1-smoothstep(site.heroRadius??site.areaRadius,site.fadeRadius??site.areaRadius+12,d);}
/** Overlap uses the strongest region, never sums two vegetation densities. */
export function visualRegionAt(x:number,z:number){
 let dominant:HandcraftedSite|undefined,weight=0,score=0;
 for(const site of nearbyVisualSites(x,z)){
  const coverage=visualCoverage(site,x,z);if(coverage<=0)continue;
  const core=site.visualRadius??site.flatRadius,hero=site.heroRadius??site.areaRadius,distance=Math.hypot(x-site.x,z-site.z);
  const tier=site.visualTier==='S'?1.3:site.visualTier==='A'?1.12:1;
  const priority=coverage*tier*(.65+.35*(1-smoothstep(core,hero,distance)));
  weight=Math.max(weight,coverage);if(priority>score){score=priority;dominant=site;}
 }
 return {site:dominant,weight};
}
