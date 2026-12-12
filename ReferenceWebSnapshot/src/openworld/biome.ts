import {Noise2D,smoothstep} from './noise.ts';
export type BiomeId='temperate'|'taiga'|'dry'|'wetland'|'highland'|'coast';
export const BIOME_NAMES:Record<BiomeId,string>={temperate:'Rừng ôn đới',taiga:'Rừng thông tuyết',dry:'Thảo nguyên khô',wetland:'Đầm lầy',highland:'Cao nguyên đá',coast:'Ven sông và bờ hồ'};
const BIOME_WEIGHT_ORDER:readonly BiomeId[]=['coast','taiga','dry','wetland','highland','temperate'];
const climateQuantiles=new Map<number,{heat:Float64Array;rain:Float64Array}>();
function percentile(sorted:Float64Array,value:number){let lo=0,hi=sorted.length;while(lo<hi){const m=(lo+hi)>>>1;if(sorted[m]<value)lo=m+1;else hi=m;}return lo/sorted.length;}
export class BiomeField {
 private heat:Noise2D;private rain:Noise2D;private quantiles:{heat:Float64Array;rain:Float64Array};
 constructor(seed:number){this.heat=new Noise2D(seed^0x9e3779);this.rain=new Noise2D(seed^0x51ed27);let q=climateQuantiles.get(seed);if(!q){const temperatures=new Float64Array(20000),rainfalls=new Float64Array(20000);let count=0;// The sampling coordinates repeat after 12,000 points. Preserve the original
    // 20,000-point distribution by counting the first 8,000 points twice.
    for(let i=0;i<12000;i++){
      const x=((i*1531)%12000)-6000,z=((i*2927)%12000)-6000;
      if(Math.hypot(x,z)<220)continue;
      const wx=x+this.heat.sample(x*.004+7,z*.004)*40,wz=z+this.heat.sample(x*.004,z*.004+9)*40;
      const heat=this.heat.fbm(wx*.0022,wz*.0022,3),rain=this.rain.fbm(wx*.0026+31,wz*.0026-17,3);
      temperatures[count]=heat;rainfalls[count++]=rain;
      if(i<8000){temperatures[count]=heat;rainfalls[count++]=rain;}
    }
    q={heat:temperatures.subarray(0,count).sort(),rain:rainfalls.subarray(0,count).sort()};if(climateQuantiles.size>=8)climateQuantiles.delete(climateQuantiles.keys().next().value!);climateQuantiles.set(seed,q);}this.quantiles=q;}
 sample(x:number,z:number,elevation:number){
  const near=1-smoothstep(100,220,Math.hypot(x,z));
  if(near===1){
    const weights={coast:0,taiga:0,dry:0,wetland:0,highland:0,temperate:1};
    return {id:'temperate' as BiomeId,temp:.62,wet:.55,weights,blend:{...weights}};
  }
  const wx=x+this.heat.sample(x*.004+7,z*.004)*40,wz=z+this.heat.sample(x*.004,z*.004+9)*40;
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  const temp=clamp((percentile(this.quantiles.heat,this.heat.fbm(wx*.0022,wz*.0022,3)))*(1-near)+.62*near);
  const wet=clamp((percentile(this.quantiles.rain,this.rain.fbm(wx*.0026+31,wz*.0026-17,3)))*(1-near)+.55*near);
  const weights:Record<BiomeId,number>={coast:Math.max(0,1-Math.abs(elevation)/.85)*(1-near),taiga:smoothstep(.29,.17,temp)*(1-near),dry:smoothstep(.57,.69,temp)*smoothstep(.58,.46,wet)*(1-near),wetland:smoothstep(.715,.855,wet)*smoothstep(.2,.3,temp)*(1-near),highland:smoothstep(4.8,6.2,elevation)*(1-near),temperate:0};
  weights.temperate=Math.max(0,1-Math.max(weights.coast,weights.taiga,weights.dry,weights.wetland,weights.highland));
  let id:BiomeId='coast';
  let total=0;
  for(const key of BIOME_WEIGHT_ORDER){
    total+=weights[key];
    if(weights[key]>weights[id])id=key;
  }
  if(elevation>5.5&&near<.05)id='highland';
  const blend={...weights};
  for(const key of BIOME_WEIGHT_ORDER)blend[key]/=total||1;
  return {id,temp,wet,weights,blend};
 }
}
