import {createRng} from './noise.ts';
import {Noise2D} from './noise.ts';
export const CAVE_DOOR={x:16,z:-8};
export function caveSeed(master:number,x:number,z:number):number{return (master^Math.imul(Math.round(x),73856093)^Math.imul(Math.round(z),19349663)^0xcab31)>>>0;}
const floorNoises=new Map<number,Noise2D>();
/** Half-height natural shelves remain traversable without constructed stairs. */
export function caveFloorHeight(seed:number,x:number,z:number,entry:{x:number;z:number}):number{
 if(Math.hypot(x-entry.x,z-entry.z)<8)return 0;
 let noise=floorNoises.get(seed);if(!noise){noise=new Noise2D(seed^0x7183);if(floorNoises.size>=8)floorNoises.delete(floorNoises.keys().next().value!);floorNoises.set(seed,noise);}
 return noise.fbm(x*.045,z*.045,2)>.03?.425:0;
}
/** Noise-band tunnels, then retain one connected component and carve a safe entry. */
export function generateCaveLegacy(seed:number){
 const size=40,noise=new Noise2D(seed),raw=new Set<number>();
 for(let z=2;z<size-2;z++)for(let x=2;x<size-2;x++){const n=noise.fbm(x*.095,z*.095,3)*.5+.5;if(n>.45&&n<.55)raw.add(z*size+x);}
 let best=new Set<number>();
 while(raw.size){const first=raw.values().next().value!,queue=[first],component=new Set<number>([first]);raw.delete(first);for(let i=0;i<queue.length;i++)for(const d of [-1,1,-size,size]){const n=queue[i]+d;if(raw.delete(n)){queue.push(n);component.add(n);}}if(component.size>best.size)best=component;}
 const entry={x:20,z:36};let nearest=20*size+20,dist=Infinity;
 for(const k of best){const d=Math.abs(k%size-entry.x)+Math.abs(Math.floor(k/size)-entry.z);if(d<dist){dist=d;nearest=k;}}
 let x=entry.x,z=entry.z;const carve=()=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(x+a>0&&x+a<size-1&&z+b>0&&z+b<size-1)best.add((z+b)*size+x+a);};
 carve();while(x!==nearest%size){x+=Math.sign(nearest%size-x);carve();}while(z!==Math.floor(nearest/size)){z+=Math.sign(Math.floor(nearest/size)-z);carve();}
 return {version:1 as const,tier:'medium' as const,richness:1,size,cells:best,entry:{x:(entry.x-20)*2+1,z:(entry.z-20)*2+1}};
}

export type CaveTier='small'|'medium'|'large'|'tutorial';
/** Chambers widen the coherent noise tunnels; only the largest connected network survives. */
export function generateCave(seed:number,tutorial=false){
 const rng=createRng(seed^0x91617),roll=rng(),tier:CaveTier=tutorial?'tutorial':roll<.55?'small':roll<.85?'medium':'large';
 const size=tier==='tutorial'?24:tier==='small'?32:tier==='medium'?40:56,half=size/2;
 let best=new Set<number>();
 for(let attempt=0;attempt<8;attempt++){
  const noise=new Noise2D(seed+attempt*9173),chambers=new Noise2D(seed^0x59a17),raw=new Set<number>();
  for(let z=2;z<size-2;z++)for(let x=2;x<size-2;x++){const n=noise.fbm(x*.095,z*.095,3)*.5+.5,c=chambers.sample(x*.12,z*.12);if(n>.45&&n<.55||c>.28&&n>.38&&n<.62)raw.add(z*size+x);}
  let componentBest=new Set<number>();while(raw.size){const first=raw.values().next().value!,q=[first],component=new Set<number>([first]);raw.delete(first);for(let i=0;i<q.length;i++){const x=q[i]%size,z=Math.floor(q[i]/size);for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz;if(a<1||a>=size-1||b<1||b>=size-1)continue;const k=b*size+a;if(raw.delete(k)){q.push(k);component.add(k);}}}if(component.size>componentBest.size)componentBest=component;}
  if(componentBest.size>best.size)best=componentBest;if(best.size>=size*size*.15)break;
 }
 const entry={x:half,z:size-4};let nearest=half*size+half,dist=Infinity;
 for(const k of best){const d=Math.abs(k%size-entry.x)+Math.abs(Math.floor(k/size)-entry.z);if(d<dist){dist=d;nearest=k;}}
 let x=entry.x,z=entry.z;const carve=()=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(x+a>0&&x+a<size-1&&z+b>0&&z+b<size-1)best.add((z+b)*size+x+a);};
 carve();while(x!==nearest%size){x+=Math.sign(nearest%size-x);carve();}while(z!==Math.floor(nearest/size)){z+=Math.sign(Math.floor(nearest/size)-z);carve();}
 return {version:2 as const,tier,richness:tier==='tutorial'?.15:tier==='small'?.5:tier==='medium'?1:1.6,size,cells:best,entry:{x:(entry.x-half)*2+1,z:(entry.z-half)*2+1}};
}
