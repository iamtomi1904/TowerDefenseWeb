import {SILVER_FALLS} from './chapter-waterworks.ts';
import type {Hydrology} from './hydrology.ts';
interface Point{x:number;z:number}
/** Trim sharp joins and replace them with tangent-continuous quadratic bends. */
export function roundedStreamRoute(anchors:readonly Point[],radius=13):Point[]{
 if(anchors.length<3)return anchors.map(p=>({...p}));const out:Point[]=[{...anchors[0]}];
 for(let i=1;i<anchors.length-1;i++){
  const a=anchors[i-1],b=anchors[i],c=anchors[i+1],before=Math.hypot(b.x-a.x,b.z-a.z),after=Math.hypot(c.x-b.x,c.z-b.z);if(before<.01||after<.01)continue;
  const trim=Math.min(radius,before*.35,after*.35),entry={x:b.x+(a.x-b.x)*trim/before,z:b.z+(a.z-b.z)*trim/before},exit={x:b.x+(c.x-b.x)*trim/after,z:b.z+(c.z-b.z)*trim/after};out.push(entry);
  for(let k=1;k<=8;k++){const t=k/8,u=1-t;out.push({x:u*u*entry.x+2*u*t*b.x+t*t*exit.x,z:u*u*entry.z+2*u*t*b.z+t*t*exit.z});}
 }
 out.push({...anchors[anchors.length-1]});return out;
}
const ease=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
/** Seed-aware confluences join the authored lower valley to the real procedural rivers. */
export class FallsRiverLinks{
 private paths:Point[][]|null=null;
 private segments=new Map<string,{a:Point;b:Point}[]>();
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
   ].map(path=>roundedStreamRoute(path));
   for(const path of this.paths)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];for(let gx=Math.floor((Math.min(a.x,b.x)-15)/32);gx<=Math.floor((Math.max(a.x,b.x)+15)/32);gx++)for(let gz=Math.floor((Math.min(a.z,b.z)-15)/32);gz<=Math.floor((Math.max(a.z,b.z)+15)/32);gz++){const key=gx+','+gz,list=this.segments.get(key)??[];list.push({a,b});this.segments.set(key,list);}}
  }
  return this.paths;
 }
 sample(x:number,z:number){
  const f=SILVER_FALLS;if(x<f.lipX-260||x>f.outletX+230||z<f.z-130||z>f.z+260)return null;
  let distance=Infinity;
  if(!this.paths)void this.routes;
  for(const {a,b} of this.segments.get(Math.floor(x/32)+','+Math.floor(z/32))??[]){
   const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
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
