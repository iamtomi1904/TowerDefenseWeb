import {TerrainField} from './terrain.ts';
import {mapRaster} from './map-raster.ts';
import {damWaterLevel,type DamChoice} from './chapter-waterworks.ts';
import type {TerrainPreset} from './presets.ts';
export interface MapRasterJob {key:string;revision:number;epoch:number;rx:number;rz:number;mask:Uint8Array;preset:TerrainPreset;seed:number;foundations:{x:number;y:number;z:number;radius:number}[];damChoice:DamChoice|null;generation:1|2}
export class MapRasterJobs {
 private cached:{key:string;field:TerrainField}|null=null;
 run(job:MapRasterJob){
  const signature=job.seed+':'+JSON.stringify([job.preset,job.foundations,job.damChoice,job.generation]);
  if(this.cached?.key!==signature){const field=new TerrainField(job.preset,job.seed,job.foundations);field.waterLevelModifier=(x,z,base)=>damWaterLevel(x,z,base,job.damChoice,job.generation);this.cached={key:signature,field};}
  return {key:job.key,revision:job.revision,epoch:job.epoch,rgba:mapRaster(job.mask,job.rx,job.rz,this.cached.field)};
 }
}
