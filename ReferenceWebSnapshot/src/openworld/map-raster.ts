import type {TerrainField} from './terrain.ts';
import {chapterGroundSample,MAP_GROUND_COLORS} from './chapter-ground.ts';
/** One discovery region is a 64-pixel raster, independent of the total explored world. */
export function mapRaster(mask:Uint8Array,rx:number,rz:number,field?:TerrainField){
 const rgba=new Uint8ClampedArray(64*64*4);
 for(let i=0;i<4096;i++){if(!(mask[i>>3]&(1<<(i&7))))continue;let rgb=[83,123,70];
 if(field){const x=(rx*64+i%64)*8+4,z=(rz*64+Math.floor(i/64))*8+4,h=field.roadHeightAt(x,z),level=field.waterLevelAt(x,z);
   if(h<level){const depth=level-h,t=Math.min(1,depth/5);rgb=[Math.round(86-57*t),Math.round(168-74*t),Math.round(177-46*t)];}
   else{const b=field.biomeAt(x,z,h),ground=chapterGroundSample(field,x,z,h,level),biomeBase={coast:[191,180,128],temperate:[105,154,83],taiga:[157,181,162],dry:[186,160,101],wetland:[86,125,110],highland:[155,151,144]}[b.id],familyColor=MAP_GROUND_COLORS[ground.family],base=familyColor?biomeBase.map((n,i)=>n+(familyColor[i]*(ground.tint?.[i]??1)-n)*ground.blend):biomeBase;
    const east=field.roadHeightAt(x+8,z),south=field.roadHeightAt(x,z+8),slope=(east-h+south-h)/16;
    const ledge=Math.max(h-east,h-south),contour=ledge>=field.preset.stepHeight*.9?.82:1;
    const k=(.88+Math.min(1,Math.max(0,h/12))*.22)*(1-Math.max(-.16,Math.min(.2,slope*.35)))*contour*(1-field.vegetationAt(x,z)*.09);
    rgb=base.map(n=>Math.max(0,Math.min(255,Math.round(n*k))));}
  }rgba.set([...rgb,255],i*4);
 }return rgba;
}
