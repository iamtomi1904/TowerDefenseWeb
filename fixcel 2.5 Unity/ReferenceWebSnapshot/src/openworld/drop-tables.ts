import {createRng} from './noise.ts';
export interface Drop {id:string;min:number;max:number;chance?:number}
export function rollDrops(seed:number,nodeId:string,drops:readonly Drop[],strike=0):Record<string,number>{
 let h=2166136261^seed;for(const c of nodeId+':'+strike)h=Math.imul(h^c.charCodeAt(0),16777619);
 const rng=createRng(h>>>0),out:Record<string,number>={};
 for(const d of drops){if(rng()>(d.chance??1))continue;const n=d.min+Math.floor(rng()*(d.max-d.min+1));if(n>0)out[d.id]=(out[d.id]??0)+n;}
 return out;
}
