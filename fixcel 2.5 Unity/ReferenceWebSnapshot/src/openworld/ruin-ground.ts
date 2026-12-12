import {smoothstep} from './noise.ts';
/** Visual paving footprints only: preserve terrain, stairs, bridge collision and water. */
export const RUIN_COURTS=[{code:'L07',x:-268,z:-260,rx:24,rz:22},{code:'L12',x:380,z:-360,rx:18,rz:16},{code:'L09',x:142,z:-19,rx:9,rz:23},{code:'L21',x:-200,z:-420,rx:28,rz:25}] as const;
export function ruinGroundBlend(x:number,z:number){let blend=0;for(const p of RUIN_COURTS){const r=Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz);blend=Math.max(blend,1-smoothstep(.78,1.12,r));}return blend;}

const fract=(n:number)=>n-Math.floor(n),mod=(n:number,d:number)=>n-d*Math.floor(n/d);
/** Integer-sized arithmetic agrees with the GPU; placement uses the visible slab pattern. */
export const RUIN_STONE_SEED_GLSL='mod(mod(stoneCell.x,251.)*37.+mod(stoneCell.y,251.)*101.+mod(stoneCell.x*stoneCell.y,251.)*13.,251.)/251.';
export function ruinStoneSample(x:number,z:number){
 let court=RUIN_COURTS[0] as typeof RUIN_COURTS[number],radius=Infinity;
 for(const c of RUIN_COURTS){const r=Math.hypot((x-c.x)/c.rx,(z-c.z)/c.rz);if(r<radius){radius=r;court=c;}}
 if(radius>=1.12)return {inside:false,stone:false,portion:0};
 const cx=(x-court.x)/4.2,cz=(z-court.z)/4.2,ix=Math.floor(cx),iz=Math.floor(cz);
 const seed=mod(mod(ix,251)*37+mod(iz,251)*101+mod(ix*iz,251)*13,251)/251,turn=Math.floor(seed*13);
 let px=fract(cx),py=fract(cz);if(turn%2>.5)[px,py]=[py,px];if(turn%4>1.5)px=1-px;
 if(radius>=.65){px+=Math.sin(seed*43)*.075;py+=Math.cos(seed*31)*.075;}
 px=Math.floor(px*64)/64;py=Math.floor(py*64)/64;
 let portion=seed<.57?1:seed<.81?.5:seed<.97?1/3:0;if(radius<.36)portion=seed<.86?1:.5;
 const chip=Math.sin(Math.floor(py*13)*2.17+seed*19)*.024;
 const edge=Math.min(px-.035,py-.035,portion-.035-px-chip,.965-py);
 return {inside:true,stone:edge>=0,portion};
}
/** Large roots stay outside courts; small plants may use missing half/third slabs. */
export function ruinPlantFits(x:number,z:number,radius:number,small=false){
 const center=ruinStoneSample(x,z);
 if(center.inside&&(!small||center.portion===1))return false;
 for(const [dx,dz]of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius],[radius*.7,radius*.7],[-radius*.7,-radius*.7],[radius*.7,-radius*.7],[-radius*.7,radius*.7]]){
  const p=ruinStoneSample(x+dx,z+dz);
  if(p.inside&&(!small||p.stone||p.portion===1))return false;
 }
 return true;
}
