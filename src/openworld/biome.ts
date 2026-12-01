import {Noise2D,smoothstep} from './noise.ts';
export type BiomeId='temperate'|'taiga'|'dry'|'wetland'|'highland'|'coast';
export const BIOME_NAMES:Record<BiomeId,string>={temperate:'Rừng ôn đới',taiga:'Rừng thông tuyết',dry:'Thảo nguyên khô',wetland:'Đầm lầy',highland:'Cao nguyên đá',coast:'Ven sông và bờ hồ'};
const climateQuantiles=new Map<number,{heat:number[];rain:number[]}>();
function percentile(sorted:number[],value:number){let lo=0,hi=sorted.length;while(lo<hi){const m=(lo+hi)>>>1;if(sorted[m]<value)lo=m+1;else hi=m;}return lo/sorted.length;}
export class BiomeField {
 private heat:Noise2D;private rain:Noise2D;private quantiles:{heat:number[];rain:number[]};
 constructor(seed:number){this.heat=new Noise2D(seed^0x9e3779);this.rain=new Noise2D(seed^0x51ed27);let q=climateQuantiles.get(seed);if(!q){q={heat:[],rain:[]};for(let i=0;i<20000;i++){const x=((i*1531)%12000)-6000,z=((i*2927)%12000)-6000;if(Math.hypot(x,z)<220)continue;const wx=x+this.heat.sample(x*.004+7,z*.004)*40,wz=z+this.heat.sample(x*.004,z*.004+9)*40;q.heat.push(this.heat.fbm(wx*.0022,wz*.0022,3));q.rain.push(this.rain.fbm(wx*.0026+31,wz*.0026-17,3));}q.heat.sort((a,b)=>a-b);q.rain.sort((a,b)=>a-b);if(climateQuantiles.size>=8)climateQuantiles.delete(climateQuantiles.keys().next().value!);climateQuantiles.set(seed,q);}this.quantiles=q;}
 sample(x:number,z:number,elevation:number){
  const near=1-smoothstep(100,220,Math.hypot(x,z));
  const wx=x+this.heat.sample(x*.004+7,z*.004)*40,wz=z+this.heat.sample(x*.004,z*.004+9)*40;
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  const temp=clamp((percentile(this.quantiles.heat,this.heat.fbm(wx*.0022,wz*.0022,3)))*(1-near)+.62*near);
  const wet=clamp((percentile(this.quantiles.rain,this.rain.fbm(wx*.0026+31,wz*.0026-17,3)))*(1-near)+.55*near);
  const weights:Record<BiomeId,number>={coast:Math.max(0,1-Math.abs(elevation)/.85)*(1-near),taiga:smoothstep(.29,.17,temp)*(1-near),dry:smoothstep(.57,.69,temp)*smoothstep(.58,.46,wet)*(1-near),wetland:smoothstep(.715,.855,wet)*smoothstep(.2,.3,temp)*(1-near),highland:smoothstep(4.8,6.2,elevation)*(1-near),temperate:0};
  weights.temperate=Math.max(0,1-Math.max(weights.coast,weights.taiga,weights.dry,weights.wetland,weights.highland));
  const id:BiomeId=elevation>5.5&&near<.05?'highland':(Object.keys(weights) as BiomeId[]).reduce((a,b)=>weights[b]>weights[a]?b:a);
  const total=Object.values(weights).reduce((n,w)=>n+w,0)||1,blend=Object.fromEntries(Object.entries(weights).map(([key,w])=>[key,w/total])) as Record<BiomeId,number>;
  return {id,temp,wet,weights,blend};
 }
}
