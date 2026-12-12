import {VILLAGE_DISTRICTS} from './village-districts.ts';
/** Public construction pads required by the expanded village. Existing owned foundations override these. */
export function villageCourtyards(field:{heightAt(x:number,z:number):number;preset:{waterLevel:number;stepHeight:number}}){
 const step=field.preset.stepHeight,y=Math.round(Math.max(field.heightAt(-80,0),field.preset.waterLevel+.8)/step)*step;
 const pads:{x:number;y:number;z:number;radius:number;blend:number}[]=[];
 for(const district of VILLAGE_DISTRICTS){
  const distance=Math.hypot(district.x,district.z);if(distance<=42)continue;
  pads.push({x:district.x-80,z:district.z,y,radius:district.id==='market'?22:district.radius+1,blend:6});
  // A four-unit approach joins the existing street network; no new steps in wild terrain.
  for(let d=40;d<distance-3;d+=6){const x=-80+district.x/distance*d,z=district.z/distance*d;if(Math.hypot(x,z)<50)continue;pads.push({x,z,y,radius:3,blend:5});}
 }
 return pads;
}
