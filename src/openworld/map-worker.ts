/// <reference lib="webworker" />
import {TerrainField} from './terrain.ts';
import {mapRaster} from './map-raster.ts';
import type {TerrainPreset} from './presets.ts';
let cached:{key:string;field:TerrainField}|null=null;
self.onmessage=(event:MessageEvent<{key:string;revision:number;rx:number;rz:number;mask:Uint8Array;preset:TerrainPreset;seed:number;foundations:{x:number;y:number;z:number;radius:number}[]}>)=>{
 const job=event.data;try{const signature=job.seed+':'+JSON.stringify([job.preset,job.foundations]);if(cached?.key!==signature)cached={key:signature,field:new TerrainField(job.preset,job.seed,job.foundations)};const rgba=mapRaster(job.mask,job.rx,job.rz,cached.field);self.postMessage({key:job.key,revision:job.revision,rgba},{transfer:[rgba.buffer]});}catch(error){self.postMessage({key:job.key,revision:job.revision,error:String(error)});}
};
