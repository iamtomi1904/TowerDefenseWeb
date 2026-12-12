import {ruinPlantFits} from './ruin-ground.ts';
export const MOON_GATE_GARDEN={x:-200,z:-420,radiusX:38,radiusZ:31} as const;
export function inMoonGateGarden(x:number,z:number,margin=1){const g=MOON_GATE_GARDEN;return Math.hypot((x-g.x)/g.radiusX,(z-g.z)/g.radiusZ)<=margin;}
export type MoonGardenKind='white-pear'|'moon-willow'|'moon-grass'|'moonflower'|'moon-lamp'|'silver-lake-ruin'|'moon-beast'|'moon-wall'|'moon-stone';
export interface MoonGardenPlant{x:number;z:number;size:number;kind:MoonGardenKind;phase:number;flip?:boolean}
export function moonGateGardenPlan(){
 const g=MOON_GATE_GARDEN,out:MoonGardenPlant[]=[];
 const place=(kind:MoonGardenKind,dx:number,dz:number,size:number,phase=0,flip=false)=>{if(Math.abs(dx)<4&&dz>-3)return;out.push({kind,x:g.x+dx,z:g.z+dz,size,phase,flip});};
 // Broken enclosing wall: broad southern entrance and deliberate collapsed stretches.
 for(let i=0;i<20;i++){const a=i*Math.PI*2/20,x=Math.cos(a)*26,z=Math.sin(a)*23;if(Math.abs(x)<6&&z>0||i===12||i===18)continue;place('moon-wall',x,z,8.2+(i%3)*.45,i,i%4>1);}
 for(const [i,[x,z]]of [[-10,7],[10,7],[-14,-10],[14,-10]].entries())place('moon-beast',x,z,5.6+(i%2)*.3,i,x>0);
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;place('moon-lamp',Math.cos(a)*18,Math.sin(a)*17,4.0,i);}
 for(const [i,[x,z]]of [[-20,1],[20,-2],[-17,-17],[17,17]].entries())place('moon-stone',x,z,3.6,i);
 const fixtures=[...out];
 const add=(kind:MoonGardenKind,count:number,r0:number,r1:number,size:number)=>{
  for(let i=0;i<count;i++){
   const a=i*2.399963+kind.length*.19,r=r0+(r1-r0)*((i%7)/6),x=g.x+Math.cos(a)*g.radiusX*r,z=g.z+Math.sin(a)*g.radiusZ*r;
   if(Math.abs(x-g.x)<4&&z>g.z-3)continue;
   const tree=kind==='white-pear'||kind==='moon-willow',small=kind==='moon-grass'||kind==='moonflower';
   if((tree||small)&&!ruinPlantFits(x,z,tree?1.1:.35,small))continue;
   if(fixtures.some(p=>Math.hypot(x-p.x,z-p.z)<(p.kind==='moon-wall'?2.8:2.1)))continue;
   out.push({x,z,size:size*(.9+(i%3)*.1),kind,phase:i});
  }
 };
 add('white-pear',20,.85,1.1,7.8);add('moon-willow',8,.97,1.13,10);
 add('moon-grass',220,.32,1.1,1.7);add('moonflower',150,.3,1.05,1.6);
 add('silver-lake-ruin',3,1.0,1.1,6.5);
 return out;
}
