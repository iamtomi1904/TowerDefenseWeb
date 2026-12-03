import {TerrainField} from './terrain.ts';
import type {TerrainPreset} from './presets.ts';
import type {StoryFoundation} from './handcrafted-sites.ts';
import {damWaterLevel,type DamChoice} from './chapter-waterworks.ts';
import {FLOWER_FIELDS,scatterFlowers,flowerNoise,type FlowerInstance} from './flower-density.ts';
import {flowerPlacementAllowed} from './flower-placement.ts';

export interface FlowerWorldState{damChoice:DamChoice|null;generation:1|2}
export interface FlowerJob extends FlowerWorldState{id:number;epoch:number;code:string;seed:number;preset:TerrainPreset;foundations:readonly StoryFoundation[]}
export interface EncodedFlowers{data:Float64Array;meta:Uint32Array}
export type FlowerReply={id:number;epoch:number;code:string}&(EncodedFlowers|{error:string});
/** Transfer buffers preserve exact sampled coordinates, phase and seeds across the worker boundary. */
export function encodeFlowers(samples:readonly FlowerInstance[]):EncodedFlowers{
 const data=new Float64Array(samples.length*4),meta=new Uint32Array(samples.length*2);
 for(const [i,s]of samples.entries()){data.set([s.x,s.z,s.scale,s.phase],i*4);meta.set([s.key,s.species|(s.sparkle?256:0)],i*2);}return {data,meta};
}
export function decodeFlowers(packed:EncodedFlowers):FlowerInstance[]{
 if(packed.data.length%4||packed.meta.length!==packed.data.length/2)throw Error('Invalid flower buffers');
 const out:FlowerInstance[]=[];for(let i=0;i<packed.data.length/4;i++)out.push({x:packed.data[i*4],z:packed.data[i*4+1],scale:packed.data[i*4+2],phase:packed.data[i*4+3],key:packed.meta[i*2],species:packed.meta[i*2+1]&255,sparkle:!!(packed.meta[i*2+1]&256)});return out;
}
export function currentFlowerReply(reply:{id:number;epoch:number;code:string},pending:{id:number;epoch:number;code:string}|null,epoch:number){return !!pending&&pending.id===reply.id&&pending.code===reply.code&&pending.epoch===reply.epoch&&reply.epoch===epoch;}
export class FlowerJobs{
 private cached:{key:string;field:TerrainField}|null=null;
 run(job:FlowerJob){
  const spec=FLOWER_FIELDS.find(s=>s.code===job.code);if(!spec)throw Error('Unknown flower field '+job.code);
  const key=JSON.stringify([job.seed,job.preset,job.foundations,job.damChoice,job.generation]);
  if(this.cached?.key!==key){const field=new TerrainField(job.preset,job.seed,job.foundations);field.waterLevelModifier=(x,z,base)=>damWaterLevel(x,z,base,job.damChoice,job.generation);this.cached={key,field};}
  const field=this.cached.field,noise=flowerNoise(job.seed),packed=encodeFlowers(scatterFlowers(spec,job.seed,(x,z)=>flowerPlacementAllowed(spec,field,noise,x,z)));
  return {id:job.id,epoch:job.epoch,code:job.code,...packed};
 }
}
