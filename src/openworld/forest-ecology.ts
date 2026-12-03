import {BiomeField} from './biome.ts';
import {Noise2D, smoothstep} from './noise.ts';
import {forestResource} from './forest-data.ts';
export interface HabitatSample {
  biome?:import('./biome.ts').BiomeId;soil:string; elevation:number; moisture:number; canopy:number; temperature:number; bank:number; slope:number;
}
export class ForestEcology {
  private climate:BiomeField;
  private humidity:Noise2D;
  private cover:Noise2D;
  private geology:Noise2D;
  constructor(seed:number){this.climate=new BiomeField(seed);this.humidity=new Noise2D(seed^0x4e71);this.cover=new Noise2D(seed^0x35a71f);this.geology=new Noise2D(seed^0x76d249);}
  canopyAt(x:number,z:number){return smoothstep(0.3,0.67,0.5+this.cover.fbm(x*0.018+13.7,z*0.018-9.3,3)*0.7);}
  sample(x:number,z:number,elevation:number,slope:number,waterLevel:number,bank:number,climateOverride?:ReturnType<BiomeField['sample']>):HabitatSample{
    bank=Math.min(99999,bank);
    const nearWater=1-smoothstep(2,22,Math.max(0,bank));
    const biome=climateOverride??this.climate.sample(x,z,elevation);const humidity=biome.wet;
    let moisture=Math.min(1,Math.max(0,humidity*0.65+nearWater*0.55-elevation*0.012));
    const canopy=this.canopyAt(x,z);
    const temperature=biome.temp;
    const rock=0.5+this.geology.fbm(x*0.03-7.9,z*0.03+19.2,3)*0.7;
    let soil='loam';
    if(elevation<waterLevel)soil=waterLevel-elevation<=1?'shallow_water':'deep_water';
    else if(bank<6&&elevation<3){soil=moisture>0.82?'marsh':rock>0.48?'sand':'alluvium';}
    else if(elevation>2&&(rock>0.57||slope>0.6))soil=this.geology.sample(x*0.007+48,z*0.007)>0?'granite':'limestone';
    else if(rock>0.55)soil=bank<12?'gravel':'rocky';
    else if(canopy>0.5&&moisture>0.55)soil='humus';
    if(climateOverride&&biome.blend.wetland>.5&&elevation>=waterLevel&&slope<.3){soil='marsh';moisture=Math.max(moisture,.85*biome.blend.wetland);}
    return {biome:biome.id,soil,elevation,moisture,canopy,temperature,bank,slope};
  }
}
export function allowsHabitat(kind:string,sample:HabitatSample):boolean{
  const resource=forestResource(kind);if(!resource)return true;
  if(sample.biome==='taiga'&&!resource.mineral&&!['nature_pine','nature_cedar','nature_snow_berry','nature_ice','nature_moss','nature_deadwood','nature_fallen_log'].includes(kind))return false;
  if(['nature_palm','nature_rubber'].includes(kind)&&sample.temperature<.7)return false;
  const homes:Record<string,readonly string[]>={nature_cedar:['taiga','highland'],nature_snow_berry:['taiga'],nature_ice:['taiga','highland'],nature_cotton:['dry'],nature_salt:['dry','coast'],nature_palm:['dry','coast'],nature_peat:['wetland'],nature_willow:['wetland','coast'],nature_reed:['wetland','coast'],nature_granite:['highland'],nature_flint:['highland','temperate'],nature_obsidian:['highland']};
  if(sample.biome&&homes[kind]&&!homes[kind].includes(sample.biome))return false;
  if(kind==='nature_palm'&&sample.bank>20)return false;
  const rule=resource.ecology;
  const biomes=(rule as {biomes?:readonly string[]}).biomes;if(sample.biome&&biomes&&!biomes.includes(sample.biome))return false;
  const between=(n:number,range:readonly number[])=>n>=range[0]&&n<=range[1];
  return rule.enabled&&(rule.soils as readonly string[]).includes(sample.soil)&&sample.slope<=rule.maxSlope&&
    between(sample.elevation,rule.elevation)&&between(sample.moisture,rule.moisture)&&between(sample.canopy,rule.canopy)&&between(sample.temperature,rule.temperature)&&between(sample.bank,rule.bank);
}
