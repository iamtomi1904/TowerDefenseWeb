import type {TerrainField} from './terrain.ts';
/** One discovery region is a 64-pixel raster, independent of the total explored world. */
export function mapRaster(mask:Uint8Array,rx:number,rz:number,field?:TerrainField){
 const rgba=new Uint8ClampedArray(64*64*4),water=field?.preset.waterLevel??0;
 for(let i=0;i<4096;i++){if(!(mask[i>>3]&(1<<(i&7))))continue;let rgb=[83,123,70];
  if(field){const x=(rx*64+i%64)*8+4,z=(rz*64+Math.floor(i/64))*8+4,h=field.roadHeightAt(x,z);
   if(h<water)rgb=h<water-1?[33,107,140]:[83,176,184];else{const b=field.biomeAt(x,z,h),base={coast:[170,165,115],temperate:[90,150,80],taiga:[110,150,130],dry:[180,160,90],wetland:[70,120,100],highland:[150,140,125]}[b.id],slope=(field.roadHeightAt(x+8,z)-h)/8,k=(.85+Math.min(1,Math.max(0,h/12))*.3)*(1-Math.max(-.25,Math.min(.25,slope*.5)))*(1-field.vegetationAt(x,z)*.18);rgb=base.map(n=>Math.round(n*k));}
  }rgba.set([...rgb,255],i*4);
 }return rgba;
}
