import {createRng} from './noise.ts';
import {hash32} from './site-sampler.ts';
import {HANDCRAFTED_SITES,STORY_ROADS,handcraftedSite,type HandcraftedSite} from './handcrafted-sites.ts';
import {LANDMARK_OUTSKIRTS} from './landmark-outskirts.ts';
import {visualRegionAt} from './visual-regions.ts';
import {siteCanopy} from './site-environment.ts';
import {originVillageClear} from './village-clearance.ts';

export interface SceneryPoint {id:string;art:string;x:number;y:number;z:number;size:number;mirror:boolean;water:boolean}
export interface SceneryTerrain {
 heightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number;slopeAt(x:number,z:number):number;
 occupied?(x:number,z:number):boolean;
 biomeAt?(x:number,z:number):{id:string};
}
/** Spec §3.11: an immutable core surrounded by seed/site-specific, loose plant patches. */
export function landmarkScenery(site:HandcraftedSite,seed:number,world:SceneryTerrain):SceneryPoint[]{
 const layout=LANDMARK_OUTSKIRTS[site.code];if(!layout||site.kind==='circle')return [];
 const rng=createRng(hash32(seed,site.mapIcon,site.code.length,731)),result:SceneryPoint[]=[];
 const radius=site.heroRadius??layout.radius,count=Math.min(340,Math.max(layout.count??56,Math.round(Math.PI*radius*radius/4*.035))),clusters=Math.max(layout.clusters??8,Math.ceil(count/7));
 const approaches=STORY_ROADS.flatMap(([a,b])=>site.code===a?[handcraftedSite(b)]:site.code===b?[handcraftedSite(a)]:[]);
 const centers=Array.from({length:clusters},()=>{const angle=rng()*Math.PI*2,distance=radius*Math.sqrt(.18+rng()*.82);return {x:site.x+Math.cos(angle)*distance,z:site.z+Math.sin(angle)*distance,spread:3+rng()*6};});
 for(let attempt=0;attempt<count*5&&result.length<count;attempt++){
  const c=centers[attempt%clusters],angle=rng()*Math.PI*2,distance=Math.sqrt(rng())*c.spread,x=c.x+Math.cos(angle)*distance,z=c.z+Math.sin(angle)*distance;
  const radial=Math.hypot(x-site.x,z-site.z);if(radial<Math.max(site.code==='L01'?8:5,site.flatRadius*.38)||radial>radius+5)continue;
  const dominant=visualRegionAt(x,z).site;if(dominant&&dominant!==site&&Math.hypot(x-dominant.x,z-dominant.z)<(dominant.heroRadius??dominant.areaRadius)||originVillageClear(x,z,seed))continue;
  if(world.occupied?.(x,z)||world.slopeAt(x,z)>.95)continue;
  if(approaches.some(to=>{const dx=to.x-site.x,dz=to.z-site.z,len=Math.hypot(dx,dz);return ((x-site.x)*dx+(z-site.z)*dz)>0&&Math.abs((x-site.x)*dz-(z-site.z)*dx)/len<3.8;}))continue;
  if(HANDCRAFTED_SITES.some(other=>other!==site&&Math.hypot(x-other.x,z-other.z)<Math.max(6,other.flatRadius*.5)))continue;
  const y=world.heightAt(x,z),water=world.waterLevelAt(x,z),depth=water-y;
  let art=layout.art[Math.floor(rng()*layout.art.length)];
  if(depth>=-.38){
   if(!['lake','waterfall','swamp','temple','bridge','village'].includes(site.kind)||depth>1.2)continue;
   art=site.kind==='lake'&&depth>.22?'nature_moon_lotus':'nature_reed';
  }else if(art==='nature_moon_lotus'||art==='nature_reed'){
   // Reeds grow at an actual bank, not merely anywhere inside a wet biome.
   let bank=false;for(const [dx,dz]of [[4,0],[-4,0],[0,4],[0,-4]])if(world.heightAt(x+dx,z+dz)<world.waterLevelAt(x+dx,z+dz)){bank=true;break;}
   if(!bank)art='nature_fern';
  }
  if(world.biomeAt?.(x,z).id==='taiga'&&art.startsWith('nature_')&&!['nature_pine','nature_snow_pine','nature_snow_berry','nature_ice','nature_boulder','nature_granite','nature_moss'].includes(art))continue;
  const tree=art==='nature_pine'||art==='nature_snow_pine';
  if(tree&&(radial<site.flatRadius+4||attempt%5!==0))continue;
  if(art==='nature_snow_pine'&&world.biomeAt&&world.biomeAt(x,z).id!=='taiga')continue;
  if(tree&&[[.6,0],[-.6,0],[0,.6],[0,-.6]].some(([dx,dz])=>Math.abs(world.heightAt(x+dx,z+dz)-y)>.18))continue;
  const large=tree||art==='nature_giant_root_dry';
  const size=large?5.3+rng()*1.6:art.startsWith('nature_')?1.15+rng()*1.25:2.4+rng()*1.4;
  if(result.some(p=>Math.hypot(p.x-x,p.z-z)<(large?2.8:1.05)))continue;
  result.push({id:site.code+':scenery:'+result.length,art,x,y:art==='nature_moon_lotus'?water+.045:y,z,size,mirror:rng()<.5,water:depth>=0});
 }
 const canopy=siteCanopy(site),target=canopy?Math.min(canopy.max??32,Math.round(Math.PI*(radius*radius-Math.pow(Math.max(site.flatRadius+5,site.visualRadius??10),2))/4/canopy.per)):0;
 for(let attempt=0,placed=0;canopy&&attempt<Math.max(0,target)*12&&placed<target;attempt++){
  const a=rng()*Math.PI*2,r=Math.sqrt(rng())*radius,x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r,y=world.heightAt(x,z),dominant=visualRegionAt(x,z).site;
  if(r<Math.max(site.flatRadius+5,site.visualRadius??10)||world.occupied?.(x,z)||originVillageClear(x,z,seed)||world.slopeAt(x,z)>.45||y<world.waterLevelAt(x,z)+.2||dominant&&dominant!==site)continue;
  if(approaches.some(to=>{const dx=to.x-site.x,dz=to.z-site.z,len=Math.hypot(dx,dz);return ((x-site.x)*dx+(z-site.z)*dz)>0&&Math.abs((x-site.x)*dz-(z-site.z)*dx)/len<4;}))continue;
  if(result.some(p=>Math.hypot(x-p.x,z-p.z)<3.2))continue;
  const art=world.biomeAt?.(x,z).id==='taiga'?'nature_snow_pine':canopy.species[Math.floor(rng()*canopy.species.length)];if(art==='nature_snow_pine'&&world.biomeAt?.(x,z).id!=='taiga')continue;
  result.push({id:site.code+':canopy:'+placed++,art,x,y,z,size:6+rng()*2.5,mirror:rng()<.5,water:false});
 }
 return result;
}
