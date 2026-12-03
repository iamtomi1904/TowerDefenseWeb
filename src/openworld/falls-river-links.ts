import {SILVER_FALLS} from './chapter-waterworks.ts';
import type {Hydrology} from './hydrology.ts';
interface Point{x:number;z:number}
const ease=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
/** Seed-aware confluences join the authored lower valley to the real procedural rivers. */
export class FallsRiverLinks{
 private paths:Point[][]|null=null;
 private natural:Pick<Hydrology,'sample'>;
 constructor(natural:Pick<Hydrology,'sample'>){this.natural=natural;}
 private riverPoint(cx:number,cz:number,left:boolean):Point{
  let best:Point|undefined,score=Infinity;
  for(let radius=48;radius<=144&&!best;radius+=48){
   for(let x=cx-radius;x<=cx+radius;x+=4)for(let z=cz-radius;z<=cz+radius;z+=4){
    if(left&&(x>SILVER_FALLS.lipX-32||z<SILVER_FALLS.z+52)||!left&&x<SILVER_FALLS.outletX-8)continue;
    const river=this.natural.sample(x,z);if(river.width<=0||river.distance>river.width*.45)continue;
    const cost=Math.hypot(x-cx,z-cz);if(cost<score){best={x,z};score=cost;}
   }
  }
  if(!best)throw new Error('No natural Silver Falls confluence in the local river network');
  return best;
 }
 get routes():readonly (readonly Point[])[]{
  if(!this.paths){
   const f=SILVER_FALLS,left=this.riverPoint(f.lipX-78,f.z+76,true),right=this.riverPoint(f.outletX+30,f.z+38,false);
   this.paths=[
    [{x:f.lipX+18,z:f.z+8},{x:f.lipX+18,z:f.z+29},{x:f.lipX-7,z:f.z+49},{x:(f.lipX-7+left.x)/2,z:left.z-3},left],
    [{x:f.outletX-12,z:f.z+Math.sin((f.outletX-12-f.lipX)*.045)*9},{x:f.outletX+8,z:f.z+16},{x:(f.outletX+8+right.x)/2,z:right.z},right]
   ];
  }
  return this.paths;
 }
 sample(x:number,z:number){
  const f=SILVER_FALLS;if(x<f.lipX-260||x>f.outletX+230||z<f.z-130||z>f.z+260)return null;
  let distance=Infinity;
  for(const path of this.routes)for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
   distance=Math.min(distance,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));
  }
  return distance<15?{distance,width:4.8,kind:'stream' as const}:null;
 }
 terrainLevel(x:number,z:number,base:number,water:number,step:number){
  const stream=this.sample(x,z);if(!stream)return base;
  const bed=Math.floor(water/step)-1;
  return Math.min(base,Math.round(bed+(base-bed)*ease((stream.distance-stream.width)/7)));
 }
}
