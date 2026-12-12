import {rollDrops,type Drop}from './drop-tables.ts';
import type {Cost,ResourceId}from './homestead.ts';
export const FARM_DAY_SECONDS=1200;
export interface CropDefinition{name:string;art:string;seconds:number;drops:readonly Drop[];perennial?:boolean;regrowSeconds?:number;tree?:boolean;needsShade?:boolean;plantCost?:Cost}
export const CROPS={
 carrot_seed:{name:'Cà rốt rừng',art:'crop_carrot',seconds:1800,drops:[{id:'carrot',min:2,max:3},{id:'carrot_seed',min:1,max:2}]},
 mushroom_spawn:{name:'Nấm gỗ mục',art:'crop_wood_mushroom',seconds:2400,perennial:true,regrowSeconds:2400,needsShade:true,plantCost:{mushroom_spawn:1,wood:2},drops:[{id:'food',min:2,max:3}]},
 blue_bell:{name:'Hoa Lam Tinh',art:'nature_blue_bell',seconds:600,drops:[{id:'blue_bell',min:2,max:3}]},
 wheat_seed:{name:'Lúa mì',art:'crop_wheat',seconds:2400,drops:[{id:'wheat_grain',min:2,max:3},{id:'wheat_seed',min:1,max:2}]},
 flax_seed:{name:'Lanh',art:'nature_flax',seconds:2400,drops:[{id:'flax_stem',min:2,max:3},{id:'flax_seed',min:1,max:2}]},
 cotton_seed:{name:'Bông',art:'nature_cotton',seconds:2400,drops:[{id:'cotton',min:2,max:3},{id:'cotton_seed',min:1,max:2}]},
 berry_seed:{name:'Quả mọng',art:'nature_berry',seconds:3600,perennial:true,regrowSeconds:2400,drops:[{id:'berry',min:3,max:4}]},
 mint_seed:{name:'Bạc hà',art:'nature_mint',seconds:1800,drops:[{id:'mint_leaf',min:2,max:2},{id:'mint_seed',min:1,max:1}]},
 grass_seed:{name:'Cỏ sợi',art:'nature_grass',seconds:1200,drops:[{id:'fiber',min:2,max:3},{id:'grass_seed',min:1,max:1}]},
 apple_seed:{name:'Táo rừng',art:'nature_fruit_tree',seconds:4800,perennial:true,regrowSeconds:2400,tree:true,drops:[{id:'wild_apple',min:2,max:3}]},
 maple_seed:{name:'Phong',art:'nature_maple',seconds:4800,perennial:true,regrowSeconds:2400,tree:true,drops:[{id:'maple_sap',min:2,max:3}]},
 rubber_seed:{name:'Cây mủ',art:'nature_rubber',seconds:4800,perennial:true,regrowSeconds:2400,tree:true,drops:[{id:'latex',min:2,max:3}]}
} as const satisfies Record<string,CropDefinition>;
export type CropSeed=keyof typeof CROPS;
export const cropDefinition=(seed:CropSeed):CropDefinition=>CROPS[seed];
export type FarmOwner='home'|'village';
export type Fertilizer='normal'|'rich';
export interface FarmPlot{lastGrazeDay?:number;pendingTill?:boolean;id:string;x:number;y:number;z:number;seed:CropSeed|null;growth:number;water:number;cycle:number;owner?:FarmOwner;homeId?:string;villageId?:string;preferredSeed?:CropSeed|null;fertilized?:boolean;fertilizer?:Fertilizer|null;established?:boolean;raised?:boolean;covered?:boolean;frozen?:boolean;shadeBlocked?:boolean;drySeconds?:number;withered?:boolean;lastVillageWaterDay?:number;lastVillageWaterHour?:number}
export const farmPlotLimit=(tier:number)=>tier>=3?32:tier>=2?16:8;
export const villagePlotLimit=(level:number)=>level>=2?32:16;
const unit=(n:number)=>Math.max(0,Math.min(1,n));
export const cropStage=(growth:number)=>!(growth>=.1)?0:growth>=1?3:growth>=.5?2:1;
export const fertilizerFactor=(p:FarmPlot)=>p.fertilizer==='rich'||p.fertilizer==='normal'||p.fertilized?1/.65:1;
export const cropCycleSeconds=(p:FarmPlot)=>!p.seed?0:p.established?(cropDefinition(p.seed).regrowSeconds??cropDefinition(p.seed).seconds):cropDefinition(p.seed).seconds;
export const remainingCropSeconds=(p:FarmPlot)=>Math.ceil((1-p.growth)*cropCycleSeconds(p)/fertilizerFactor(p)-1e-9);
export class Farming {
 private readonly maxPlots:number;
 constructor(maxPlots=256){this.maxPlots=maxPlots;}
 plots=new Map<string,FarmPlot>();
 at(x:number,z:number){return this.plots.get(Math.floor(x/2)+':'+Math.floor(z/2));}
 prepare(x:number,y:number,z:number,homeId='home:1'){
  const id=Math.floor(x/2)+':'+Math.floor(z/2);if(this.plots.has(id)||this.plots.size>=this.maxPlots)return null;
  const p:FarmPlot={id,x:Math.floor(x/2)*2+1,y,z:Math.floor(z/2)*2+1,seed:null,growth:0,water:.6,cycle:0,owner:'home',homeId,fertilized:false,fertilizer:null,established:false,raised:false,drySeconds:0,withered:false};this.plots.set(id,p);return p;
 }
 plant(plot:FarmPlot,seed:CropSeed,pay:(cost:Cost)=>boolean){if(plot.pendingTill||plot.seed||!Object.hasOwn(CROPS,seed)||!pay(cropDefinition(seed).plantCost??{[seed]:1}))return false;plot.seed=seed;plot.preferredSeed=seed;plot.growth=0;plot.established=false;plot.drySeconds=0;plot.withered=false;return true;}
 water(plot:FarmPlot){plot.water=1;plot.drySeconds=0;}
 fertilize(plot:FarmPlot,kind:Fertilizer='normal'){if(plot.withered||plot.seed&&plot.growth>=1||plot.fertilized)return false;plot.water=Math.max(.4,plot.water);plot.fertilized=true;plot.fertilizer=kind;plot.drySeconds=0;return true;}
 boost(plot:FarmPlot){if(!plot.seed||plot.growth>=1)return false;plot.growth=plot.growth<.1?.1:plot.growth<.5?.5:1;if(plot.growth>=1&&cropDefinition(plot.seed).perennial)plot.established=true;return true;}
 clearWithered(plot:FarmPlot){if(!plot.withered)return false;plot.withered=false;return true;}
 update(dt:number,rain:boolean,environment:(x:number,z:number)=>{temperature:number;moisture:number;canopy?:number},growthFactor:(x:number,z:number)=>number=()=>1,_legacyProtection?:(plot:FarmPlot)=>boolean){
  if(!Number.isFinite(dt)||dt<=0)return [] as string[];
  for(const p of this.plots.values()){
   const e=environment(p.x,p.z),rate=rain?.003:-.00035*(1.2-unit(e.moisture))/(p.raised?2:1),before=p.water;
   const above=(threshold:number)=>rate>0?Math.max(0,dt-Math.max(0,(threshold-before)/rate)):rate<0?Math.max(0,Math.min(dt,(before-threshold)/-rate)):before>threshold?dt:0;
   const full=above(.5),wet=above(.15),dry=Math.max(0,dt-wet),previous=p.drySeconds??0;p.water=unit(before+rate*dt);p.withered=false;p.frozen=e.temperature<.25&&!p.covered;
   if(!p.seed||p.growth>=1)continue;
   const shaded=p.covered||(e.canopy??0)>=.45;p.shadeBlocked=!!cropDefinition(p.seed).needsShade&&!shaded;const climate=p.frozen||cropDefinition(p.seed).needsShade&&!shaded?0:e.temperature>.9?.5:1,cycle=cropCycleSeconds(p);
   p.growth=Math.min(1,p.growth+(full+(wet-full)*.5)/cycle*climate*Math.max(0,Math.min(3,growthFactor(p.x,p.z)))*fertilizerFactor(p));
   if(p.growth>=1&&cropDefinition(p.seed).perennial)p.established=true;
   p.drySeconds=Math.min(1e8,p.growth>=1?0:rate>0&&wet>0?0:dry>0?(wet>0?dry:previous+dry):0);
  }
  return [] as string[];
 }
 harvest(plot:FarmPlot,seed:number):Cost|null{
  if(!plot.seed||plot.growth<1)return null;const def=cropDefinition(plot.seed),drops=rollDrops(seed,'farm:'+plot.id,def.drops,plot.cycle++);
  if(plot.fertilized||plot.fertilizer==='normal'||plot.fertilizer==='rich'){const product=def.drops[0]?.id;if(product)drops[product]=(drops[product]??0)+1;}
  if(def.perennial)plot.established=true;else{plot.seed=null;plot.established=false;}
  plot.growth=0;plot.drySeconds=0;plot.fertilized=false;plot.fertilizer=null;return drops as Cost;
 }
 snapshot(){return [...this.plots.values()].map(p=>({...p}));}
 restore(value:unknown){
  if(!Array.isArray(value))return;
  for(const p of value.slice(0,this.maxPlots)){
   if(!p||![p.x,p.y,p.z,p.growth,p.water,p.cycle].every(Number.isFinite)||[p.x,p.y,p.z].some(n=>Math.abs(n)>1e6)||!Number.isSafeInteger(p.cycle)||p.cycle<0||p.seed!==null&&!Object.hasOwn(CROPS,p.seed))continue;
   const id=Math.floor(p.x/2)+':'+Math.floor(p.z/2),validId=(v:unknown)=>typeof v==='string'&&/^[a-z0-9:_-]{1,100}$/.test(v);
   this.plots.set(id,{lastGrazeDay:Number.isSafeInteger(p.lastGrazeDay)&&p.lastGrazeDay>=0?p.lastGrazeDay:0,id,x:Math.floor(p.x/2)*2+1,y:p.y,z:Math.floor(p.z/2)*2+1,seed:p.seed,growth:unit(p.growth),water:unit(p.water),cycle:p.cycle,owner:p.owner==='village'?'village':'home',pendingTill:p.pendingTill===true&&!p.seed&&p.owner==='village',homeId:validId(p.homeId)?p.homeId:'home:1',...(validId(p.villageId)?{villageId:p.villageId}:{}),preferredSeed:typeof p.preferredSeed==='string'&&Object.hasOwn(CROPS,p.preferredSeed)?p.preferredSeed:p.seed,fertilized:p.fertilized===true,fertilizer:p.fertilizer==='rich'?'rich':p.fertilizer==='normal'||p.fertilized?'normal':null,established:p.seed&&cropDefinition(p.seed).perennial&&(p.established===true||p.growth>=1)||false,raised:p.raised===true,covered:false,frozen:false,drySeconds:Number.isFinite(p.drySeconds)?Math.max(0,Math.min(1e8,p.drySeconds)):0,withered:false,lastVillageWaterDay:Number.isSafeInteger(p.lastVillageWaterDay)&&p.lastVillageWaterDay>=0?p.lastVillageWaterDay:0,lastVillageWaterHour:Number.isFinite(p.lastVillageWaterHour)?Math.max(0,Math.min(24,p.lastVillageWaterHour)):0});
  }
 }
}
export const isCropSeed=(id:string):id is CropSeed=>Object.hasOwn(CROPS,id);
