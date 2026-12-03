import {handcraftedSite} from './handcrafted-sites.ts';
import {Noise2D,smoothstep} from './noise.ts';
import {hash32} from './site-sampler.ts';

export interface FlowerSpecies {id:string;weight:number;edgeWeight:number;size:readonly [number,number];sparkle:number;tint?:string}
export interface FlowerFieldSpec {code:string;category?:'flowers'|'understory'|'aquatic'|'submerged';cx:number;cz:number;core:number;hero:number;edge:number;corePerTile:number;heroPerTile:number;edgePerTile:number;clusterScale:number;clusterContrast:number;species:readonly FlowerSpecies[]}
export interface FlowerInstance {x:number;z:number;scale:number;species:number;sparkle:boolean;phase:number;key:number}
export type FlowerNoise=(x:number,z:number)=>number;
const bell=(weight:number,edgeWeight:number,tint?:string):FlowerSpecies=>({id:'nature_blue_bell',weight,edgeWeight,size:[1.1,1.6],sparkle:.22,tint});
export const LAM_MEADOW_SPECIES:readonly FlowerSpecies[]=[
 {id:'nature_blue_bell_carpet',weight:70,edgeWeight:38,size:[2.8,3.4],sparkle:.12},{id:'lam_star',weight:10,edgeWeight:4,size:[1,1.5],sparkle:.18},
 {id:'nature_flax',weight:10,edgeWeight:22,size:[1.3,1.8],sparkle:.05},
 {id:'nature_rose',weight:8,edgeWeight:14,size:[1.2,1.7],sparkle:.1},
 {id:'nature_mint',weight:6,edgeWeight:16,size:[1.2,1.5],sparkle:0},
 {id:'nature_cotton',weight:4,edgeWeight:14,size:[1.3,1.8],sparkle:.1}
];
const field=(code:string,density:readonly [number,number,number],species:readonly FlowerSpecies[],radii?:readonly [number,number,number]):FlowerFieldSpec=>{
 const s=handcraftedSite(code);return {code,cx:s.x,cz:s.z,core:radii?.[0]??s.visualRadius??s.flatRadius,hero:radii?.[1]??s.heroRadius??s.areaRadius,edge:radii?.[2]??s.fadeRadius??s.areaRadius+12,corePerTile:density[0],heroPerTile:density[1],edgePerTile:density[2],clusterScale:9,clusterContrast:.45,species};
};
const BASE_FLOWER_FIELDS:readonly FlowerFieldSpec[]=[
 field('L05',[.95,.7,.2],LAM_MEADOW_SPECIES,[22,50,75]),
 field('L04',[1.4,.9,.25],[{id:'nature_flax',weight:50,edgeWeight:40,size:[1.3,1.8],sparkle:.08},{id:'nature_cotton',weight:30,edgeWeight:30,size:[1.3,1.8],sparkle:.05},{id:'nature_rose',weight:20,edgeWeight:30,size:[1.2,1.6],sparkle:.04}]),
 field('L01',[.9,.5,.15],[bell(80,55,'#d4eee6'),{id:'nature_fern',weight:20,edgeWeight:45,size:[1.2,1.7],sparkle:0}]),
 field('L06',[.6,.4,.1],[{id:'nature_moss',weight:55,edgeWeight:35,size:[1.2,1.7],sparkle:.03},bell(30,30),{id:'nature_fern',weight:15,edgeWeight:35,size:[1.1,1.6],sparkle:0}]),
 field('L15',[.7,.4,.1],[bell(55,45,'#c8ffcf'),{id:'nature_cap_mushroom',weight:45,edgeWeight:55,size:[1.2,1.7],sparkle:.18}]),
 field('L17',[.9,.5,.1],[bell(55,40),{id:'nature_cap_mushroom',weight:30,edgeWeight:40,size:[1.2,1.7],sparkle:.1},{id:'nature_fern',weight:15,edgeWeight:20,size:[1.1,1.6],sparkle:0}]),
 field('L18',[.5,.4,.1],[bell(50,40),{id:'nature_fern',weight:50,edgeWeight:60,size:[1.1,1.6],sparkle:.03}]),
 field('L19',[1,.6,.1],[bell(65,45,'#d3ded0'),{id:'nature_fern',weight:35,edgeWeight:55,size:[1.2,1.7],sparkle:.15,tint:'#c9d9c2'}]),
 field('L21',[.6,.3,.05],[bell(70,40,'#e9f4ff'),{id:'nature_fern',weight:30,edgeWeight:60,size:[1.1,1.6],sparkle:.05,tint:'#bfcfda'}])
];
const plant=(id:string,weight:number,size=1.2,tint?:string):FlowerSpecies=>({id,weight,edgeWeight:weight,size:[size*.8,size*1.2],sparkle:id.includes('glow')?.2:0,tint});
const under=(code:string,density:readonly[number,number,number],species:readonly FlowerSpecies[],category:FlowerFieldSpec['category']='understory')=>({...field(code,density,species),code:code+':'+category,category});
export const FLOWER_FIELDS:readonly FlowerFieldSpec[]=[...BASE_FLOWER_FIELDS,
 field('L03',[.6,.35,.1],[plant('nature_rose',50),plant('nature_mint',50)]),
 under('L01',[.25,1,.2],[plant('nature_fern',65,1.3),plant('nature_moss',35)]),
 under('L02',[1.2,.6,.2],[plant('nature_black_root',70,1.5),plant('nature_cap_mushroom',30)]),
 under('L04',[.4,.5,.12],[plant('nature_grass',65),plant('nature_flax',35)]),
 under('L05',[.15,.2,.08],[plant('nature_grass',75),plant('nature_mint',25)]),
 under('L06',[2,.8,.4],[plant('nature_moss',75,1),plant('nature_fern',25,1.3)]),
 under('L07',[.5,.4,.15],[plant('nature_grass',75,1.1,'#b9b196'),plant('nature_moss',25)]),
 under('L08',[1.2,.8,.25],[plant('nature_moon_lotus',40,1.7),plant('nature_reed',40,1.7),plant('nature_water_grass',20)],'aquatic'),
 under('L08',[.18,.12,.04],[plant('nature_moon_kelp',100,2.6)],'submerged'),
 under('L09',[1,.6,.15],[plant('nature_reed',40,1.6),plant('nature_moss',60)]),
 under('L10',[.4,.3,.1],[plant('nature_grass',70,1.1,'#9d977a'),plant('nature_moss',30,1,'#a19a83')]),
 {...under('L11',[.65,.3,.06],[plant('nature_moss',55,1.4),plant('nature_fern',40,1.7),plant('nature_mint',5,1.2)]),cx:306,hero:104,edge:130},
 {...under('L11',[.4,.25,.06],[plant('nature_reed',65,1.9),plant('nature_water_grass',35,1.5)],'aquatic'),cx:306,hero:110,edge:136},
 under('L12',[.8,.45,.15],[plant('nature_moss',70,1,'#c8cdbb'),plant('nature_snow_berry',30)]),
 under('L12b',[.5,.35,.1],[plant('nature_moss',70,1,'#93cad0'),plant('nature_lam_crystal_s',30)]),
 under('L13',[.8,.6,.2],[plant('nature_rot_mushroom',62),plant('nature_black_root',38,1.6)]),
 under('L13b',[1.5,.7,.2],[plant('nature_moss',80,1.1,'#acc795'),plant('nature_rot_mushroom',20)]),
 under('L14',[.8,.5,.15],[plant('nature_grass',70,1.6,'#b8b794'),plant('nature_berry',30)]),
 under('L15',[.9,.7,.2],[plant('nature_black_root',33,1.6,'#a7ba87'),plant('nature_glow_mushroom',67,1.4)]),
 ...['L16N','L16E','L16S','L16W'].map(code=>under(code,[.4,.3,.1],[plant(code==='L16N'?'nature_snow_berry':code==='L16S'?'nature_fern':code==='L16W'?'nature_grass':'nature_moss',100)])),
 under('L17',[.5,.4,.1],[plant('nature_glow_mushroom',65,1.3),plant('nature_fern',35)]),
 under('L18',[.6,.4,.1],[plant('nature_fern',60),plant('nature_mint',40)]),
 under('L19',[.7,.4,.1],[plant('nature_moss',60,1.1,'#c8cfc2'),plant('nature_fern',40,1.3,'#b2c2b5')]),
 under('L20',[.4,.25,.1],[plant('nature_moss',75),plant('nature_grass',25)]),
 under('L21',[.6,.3,.1],[plant('nature_moss',65,1,'#bdc7cf'),plant('nature_fern',35,1.2,'#a1b7c6')])
];

/** Density is per 2×2 world tile. Nothing here creates harvestable items or save data. */
export function flowersPerTile(spec:FlowerFieldSpec,x:number,z:number,noise:FlowerNoise){
 const r=Math.hypot(x-spec.cx,z-spec.cz);if(r>=spec.edge)return 0;
 const base=r<=spec.core?spec.corePerTile:r<=spec.hero?spec.corePerTile+(spec.heroPerTile-spec.corePerTile)*smoothstep(spec.core,spec.hero,r):spec.heroPerTile+(spec.edgePerTile-spec.heroPerTile)*smoothstep(spec.hero,spec.edge,r);
 const patch=smoothstep(.3,.7,noise(x/spec.clusterScale,z/spec.clusterScale));
 return Math.max(0,base*((1-spec.clusterContrast)+spec.clusterContrast*patch*2.4)*(1-smoothstep(spec.edge*.82,spec.edge,r)));
}
export function pickFlowerSpecies(spec:FlowerFieldSpec,r:number,value:number){
 const t=smoothstep(spec.core,spec.edge,r),weights=spec.species.map(s=>s.weight*(1-t)+s.edgeWeight*t),sum=weights.reduce((a,b)=>a+b,0);
 let roll=Math.min(1,Math.max(0,(value-.25)/.5))*sum;for(let i=0;i<weights.length;i++){roll-=weights[i];if(roll<=0)return i;}return weights.length-1;
}
export function flowerNoise(seed:number){const n=new Noise2D(seed^0x6fa7);return (x:number,z:number)=>Math.max(0,Math.min(1,.5+n.sample(x,z)*.68));}
export const FLOWER_CHUNK_TILES=14;
/** Global tile coordinates keep samples identical when chunk boundaries or loading order change. */
export function* flowerChunks(spec:FlowerFieldSpec,seed:number,accept?:(x:number,z:number)=>boolean):Generator<FlowerInstance[]>{
 const noise=flowerNoise(seed),hash=(x:number,z:number,k:number)=>hash32(seed,x,z,k+197)/4294967296;
 const minX=Math.floor((spec.cx-spec.edge)/2),minZ=Math.floor((spec.cz-spec.edge)/2),maxX=Math.ceil((spec.cx+spec.edge)/2),maxZ=Math.ceil((spec.cz+spec.edge)/2),size=FLOWER_CHUNK_TILES;
 for(let cz=Math.floor(minZ/size);cz<Math.ceil(maxZ/size);cz++)for(let cx=Math.floor(minX/size);cx<Math.ceil(maxX/size);cx++){
 const out:FlowerInstance[]=[];
 for(let gz=Math.max(minZ,cz*size);gz<Math.min(maxZ,(cz+1)*size);gz++)for(let gx=Math.max(minX,cx*size);gx<Math.min(maxX,(cx+1)*size);gx++){
  const density=flowersPerTile(spec,gx*2+1,gz*2+1,noise);if(density<=0)continue;
  const count=Math.floor(density)+(hash(gx,gz,0)<density%1?1:0);
  for(let k=0;k<count;k++){const x=(gx+hash(gx,gz,1+k*6))*2,z=(gz+hash(gx,gz,2+k*6))*2,r=Math.hypot(x-spec.cx,z-spec.cz);if(r>=spec.edge||accept&&!accept(x,z))continue;
   const species=pickFlowerSpecies(spec,r,noise(x/(spec.clusterScale*1.7)+91,z/(spec.clusterScale*1.7)-37)),sp=spec.species[species];
   out.push({x,z,species,scale:sp.size[0]+(sp.size[1]-sp.size[0])*hash(gx,gz,3+k*6),sparkle:hash(gx,gz,4+k*6)<sp.sparkle,phase:hash(gx,gz,5+k*6)*Math.PI*2,key:hash32(seed,gx,gz,k+791)});
  }
 }yield out;
 }
}
export function limitFlowerSamples(out:FlowerInstance[]){return out.length>6000?out.sort((a,b)=>a.key-b.key).slice(0,6000):out;}
export function scatterFlowers(spec:FlowerFieldSpec,seed:number,accept?:(x:number,z:number)=>boolean):FlowerInstance[]{
 const out:FlowerInstance[]=[];for(const chunk of flowerChunks(spec,seed,accept))out.push(...chunk);return limitFlowerSamples(out);
}
