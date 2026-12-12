import {LruMap} from './lru.ts';
import {Noise2D,createRng,smoothstep} from './noise.ts';
/** World-coordinate sampling, independent of chunk creation order. */
export class Hydrology {
 private noise:Noise2D;private lakes=new Map<string,{x:number;z:number;r:number}|null>();
 private readonly samples=new LruMap<string,{distance:number;width:number;kind:'river'}>(4096);
 private cellX=NaN;private cellZ=NaN;
 private nearbyLakes:{x:number;z:number;r:number}[]=[];
 private seed:number;constructor(seed:number){this.seed=seed;this.noise=new Noise2D(seed^0x7c914);}
 sample(x:number,z:number){
  const blend=smoothstep(100,180,Math.hypot(x,z));if(!blend)return {distance:1e6,width:0,kind:'river' as const};
  const point=x+','+z;
  const cached=this.samples.get(point);
  if(cached)return cached;
  const field=(a:number,b:number)=>this.noise.fbm((a+this.noise.sample(a*.004,b*.004)*32)*.006,(b+this.noise.sample(a*.004+39,b*.004)*32)*.006,3);
  const v=field(x,z),dx=(field(x+3,z)-field(x-3,z))/6,dz=(field(x,z+3)-field(x,z-3))/6;
  let distance=Math.abs(v-.04)/Math.max(.0015,Math.hypot(dx,dz)),width=(2.8+(this.noise.sample(x*.009,z*.009)+1)*1.5)*blend;
  const cx=Math.floor(x/160),cz=Math.floor(z/160);
  if(cx!==this.cellX||cz!==this.cellZ){
   this.cellX=cx;this.cellZ=cz;this.nearbyLakes.length=0;
   for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){
   const key=a+','+b;let lake=this.lakes.get(key);
   if(lake===undefined){const rng=createRng(this.seed^Math.imul(a,73856093)^Math.imul(b,19349663));lake=rng()<.35?{x:(a+.2+rng()*.6)*160,z:(b+.2+rng()*.6)*160,r:8+rng()*14}:null;if(this.lakes.size>=512)this.lakes.delete(this.lakes.keys().next().value!);this.lakes.set(key,lake);}
   if(lake&&Math.hypot(lake.x,lake.z)>150)this.nearbyLakes.push(lake);
   }
  }
  for(const lake of this.nearbyLakes){const d=Math.hypot(x-lake.x,z-lake.z),w=lake.r;if(d-w<distance-width){distance=d;width=w;}
  }
  const result={distance,width,kind:'river' as const};

  this.samples.set(point,result);
  return result;
 }
}
