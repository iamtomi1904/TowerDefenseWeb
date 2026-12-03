import {handcraftedSite,type HandcraftedSite} from './handcrafted-sites.ts';
import {SITE_SIGNATURE_PROPS,type SiteProp} from './site-environment.ts';

export interface SignatureTerrain{heightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}
export interface SignaturePlacement extends SiteProp{index:number;y:number}
const offsets=Array.from({length:25},(_,i)=>({x:(i%5-2)*2,z:(Math.floor(i/5)-2)*2})).filter(p=>Math.hypot(p.x,p.z)<=4.5).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
const beaconRoutes=['L03','L04','L09','L17'].map(handcraftedSite);
function routeDistance(x:number,z:number,site:HandcraftedSite,to:HandcraftedSite){const dx=to.x-site.x,dz=to.z-site.z,t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz)));return Math.hypot(x-dx*t,z-dz*t);}
/** Cosmetic placements only. Quest fixtures, terrain, navigation and saved IDs are untouched. */
export function signatureScenery(site:HandcraftedSite,field:SignatureTerrain,occupied:(x:number,z:number)=>boolean=()=>false):SignaturePlacement[]{
 const out:SignaturePlacement[]=[];
 for(const [index,prop]of (SITE_SIGNATURE_PROPS[site.code]??[]).entries()){
  for(const offset of offsets){
   const x=prop.x+offset.x,z=prop.z+offset.z,wx=site.x+x,wz=site.z+z,y=field.heightAt(wx,wz),water=field.waterLevelAt(wx,wz),foot=Math.min(2.5,Math.max(.45,prop.size*.13));
   if(!Number.isFinite(y)||!Number.isFinite(water)||occupied(wx,wz))continue;
   if(site.code==='L01'&&beaconRoutes.some(to=>routeDistance(x,z,site,to)<3.8+foot))continue;
   if(!prop.support&&y<water-.7&&site.kind!=='lake'&&site.kind!=='temple')continue;
   if(prop.flat&&[[0,0],[foot,foot],[foot,-foot],[-foot,foot],[-foot,-foot]].some(([dx,dz])=>field.heightAt(wx+dx,wz+dz)<field.waterLevelAt(wx+dx,wz+dz)+.1||Math.abs(field.heightAt(wx+dx,wz+dz)-y)>.18||occupied(wx+dx,wz+dz)))continue;
   if(out.some(p=>Math.hypot(x-p.x,z-p.z)<.7))continue;
   out.push({...prop,index,x,z,y:prop.support==='surface'?Math.max(y,water-.2):y});break;
  }
 }
 return out;
}
