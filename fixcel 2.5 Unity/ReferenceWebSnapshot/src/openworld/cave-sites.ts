import {WOLF_CAVE_DOOR}from './chapter-cave-layout.ts';
import {sampleSite,SITE_RULES} from './site-sampler.ts';
import {storySiteConflict,handcraftedSite} from './handcrafted-sites.ts';
export function caveSites(seed:number,x:number,z:number,field:{heightAt(x:number,z:number):number;slopeAt(x:number,z:number):number;preset:{waterLevel:number;chapterOne?:boolean};foundations?:readonly {x:number;z:number;radius:number}[];towns?:{near(x:number,z:number):unknown}}){
 const result=[{x:16,z:-8}],cx=Math.floor(x/160),cz=Math.floor(z/160);
 for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){
  const site=sampleSite(seed,a,b,SITE_RULES.cave,p=>!field.towns?.near(p.x,p.z)&&field.heightAt(p.x,p.z)>=field.preset.waterLevel+.2&&field.slopeAt(p.x,p.z)<=.85);
  if(site&&(!field.preset.chapterOne||!storySiteConflict(site.x,site.z)||field.foundations?.some(f=>f.radius===4&&f.x===site.x&&f.z===site.z)))result.push({x:site.x,z:site.z});
 }
 if(field.preset.chapterOne){result.push({...WOLF_CAVE_DOOR});const crystal=handcraftedSite('L12b');result.push({x:crystal.x,z:crystal.z});}return result;
}
