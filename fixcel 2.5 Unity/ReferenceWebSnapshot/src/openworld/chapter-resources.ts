import {lunarResourceNodes,lunarHarvestBlock,lunarPlantKey,type LunarHarvestContext} from './lunar-harvest.ts';
import {nightKey} from './magic.ts';
import {createRng} from './noise.ts';
export interface ChapterNode {id:string;kind:string;item:string;x:number;z:number;count:number;days:number;hits:number;tool:'hand'|'pick'|'axe'|'vessel';tier:number;space:'outside'|'root_cave'|'crystal_cave'|'beaver_cave';size:number}
export const moonLotusBlooming=(hour:number)=>hour>=22||hour<2;
export function chapterResourceArt(node:Pick<ChapterNode,'kind'|'item'>,hour:number){return node.item==='moon_lotus'&&!moonLotusBlooming(hour)?'nature_moon_lotus_bud':node.kind;}
/** Rooted resources follow the bed, floating lotus follows the local surface, never a bridge deck. */
export function chapterResourceHeight(node:Pick<ChapterNode,'item'|'x'|'z'>,field:{groundHeightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number}){
 const ground=field.groundHeightAt(node.x,node.z);
 return node.item==='moon_lotus'||node.item==='silver_lotus_petal'?Math.max(ground,field.waterLevelAt(node.x,node.z)+.04):ground;
}
export const CHAPTER_RESOURCE_SOURCES=[
 {site:'valley',x:70,z:50,kind:'nature_lam_crystal_s',item:'lam_crystal_shard',number:4,rMin:7,rMax:17,count:2,days:3,hits:5,tool:'pick',tier:1,size:1.5},
 {site:'flowers',x:116,z:80,kind:'nature_blue_bell',item:'blue_bell',number:14,rMin:3,rMax:22,count:1,days:2,hits:1,tool:'hand',tier:0,size:1.2},
 {site:'swamp',x:-470,z:450,kind:'nature_rot_mushroom',item:'rot_mushroom',number:10,rMin:25,rMax:65,count:2,days:2,hits:1,tool:'hand',tier:0,size:1.4},
 {site:'black_roots',x:-470,z:450,kind:'nature_black_root',item:'black_sap',number:8,rMin:28,rMax:65,count:2,days:3,hits:5,tool:'axe',tier:0,size:2.3},
 {site:'lake',x:-220,z:80,kind:'nature_moon_lotus',item:'moon_lotus',number:8,rMin:8,rMax:32,count:1,days:1,hits:1,tool:'hand',tier:0,size:1.4},
 {site:'floating',x:232,z:-314,kind:'nature_lam_crystal_l',item:'lam_crystal',number:3,rMin:17,rMax:25,count:1,days:7,hits:5,tool:'pick',tier:2,size:2.7},
 {site:'dried_roots',x:0,z:-566,kind:'nature_giant_root_dry',item:'ancient_wood',number:5,rMin:48,rMax:60,count:2,days:7,hits:5,tool:'axe',tier:1,size:3},
 {site:'waterfall',x:348,z:-232,kind:'spirit_water_source',item:'spirit_water',number:1,rMin:3,rMax:3,count:1,days:0,hits:1,tool:'vessel',tier:0,size:1.5}
 ,{site:'tower_granite',x:-268,z:-260,kind:'nature_granite',item:'granite',number:4,rMin:9,rMax:14,count:2,days:4,hits:5,tool:'pick',tier:1,size:2}
 ,{site:'tower_iron',x:-268,z:-260,kind:'nature_iron',item:'ore',number:3,rMin:9,rMax:12,count:1,days:4,hits:5,tool:'pick',tier:1,size:1.8}
 ,{site:'tower_vines',x:-268,z:-260,kind:'nature_vine_tree',item:'vine',number:4,rMin:10,rMax:16,count:2,days:3,hits:1,tool:'hand',tier:0,size:2.8}
 ,{site:'swamp_clay',x:-470,z:450,kind:'nature_clay_bank',item:'clay',number:5,rMin:26,rMax:55,count:2,days:3,hits:1,tool:'hand',tier:0,size:1.45}
 ,{site:'swamp_moss',x:-470,z:450,kind:'nature_moss',item:'moss',number:5,rMin:26,rMax:55,count:1,days:3,hits:1,tool:'hand',tier:0,size:1.5}
 ,{site:'falls_quartz',x:348,z:-232,kind:'nature_quartz',item:'quartz',number:4,rMin:8,rMax:15,count:2,days:4,hits:5,tool:'pick',tier:1,size:1.6}
 ,{site:'falls_limestone',x:348,z:-232,kind:'nature_limestone',item:'limestone',number:4,rMin:9,rMax:17,count:2,days:4,hits:5,tool:'pick',tier:1,size:1.8}
 ,{site:'falls_moss',x:348,z:-232,kind:'nature_moss',item:'moss',number:5,rMin:5,rMax:11,count:1,days:3,hits:1,tool:'hand',tier:0,size:1.35}
 ,...([['mint','mint_leaf'],['rose','rosehip'],['cotton','cotton'],['flax','flax_stem']] as const).map(([plant,item])=>({
    site:'flowers_'+plant,x:116,z:80,kind:'nature_'+plant,item,number:4,rMin:6,rMax:20,count:2,days:2,hits:1,tool:'hand' as const,tier:0,size:1.8
 }))
 ,{site:'beehives',x:116,z:80,kind:'nature_beehive',item:'honey',number:3,rMin:8,rMax:10,count:2,days:4,hits:5,tool:'hand',tier:0,size:2.9}
 ,{site:'swamp_dead_trees',x:-470,z:450,kind:'nature_dead_tree_swamp',item:'wood',number:6,rMin:34,rMax:60,count:3,days:7,hits:5,tool:'axe',tier:0,size:6.5}
] as const;
export function chapterNodes(seed:number):ChapterNode[]{const nodes:ChapterNode[]=[];for(const [index,d]of CHAPTER_RESOURCE_SOURCES.entries()){const rng=createRng(seed^Math.imul(index+1,841927));for(let i=0;i<d.number;i++){const a=rng()*Math.PI*2,r=d.rMin+(d.rMax-d.rMin)*Math.sqrt(rng());nodes.push({id:'chapter:'+d.site+':'+i,kind:d.kind,item:d.item,x:d.x+Math.cos(a)*r,z:d.z+Math.sin(a)*r,count:d.count,days:d.days,hits:d.hits,tool:d.tool,tier:d.tier,space:'outside',size:d.size});}}return [...nodes,...lunarResourceNodes()];}
export interface ResourceSave{version:1;harvested:[string,number][];damage:[string,number][];grove:{x:number;z:number;day:number}[]}
export class ChapterResources {
 readonly nodes:ChapterNode[];readonly harvested=new Map<string,number>();readonly damage=new Map<string,number>();readonly grove:{x:number;z:number;day:number}[]=[];
 private lunarPlants=new Map<string,ChapterNode>();
 constructor(seed:number){this.nodes=chapterNodes(seed);for(const n of this.nodes)if(n.id.startsWith('chapter:lunar:'))this.lunarPlants.set(lunarPlantKey(n.kind,n.x,n.z),n);}
 plantReady(kind:string,x:number,z:number,day:number,hour:number){const n=this.lunarPlants.get(lunarPlantKey(kind,x,z));return !n||this.visible(n,day,hour);}
 visible(node:ChapterNode,day:number,hour:number){return (node.item==='moon_lotus'||node.id.startsWith('chapter:lunar:')?nightKey(day,hour):day)>=(this.harvested.get(node.id)??0);}
 available(node:ChapterNode,day:number,hour:number){return this.visible(node,day,hour)&&(node.item!=='moon_lotus'||moonLotusBlooming(hour));}
 hit(node:ChapterNode,day:number,hour:number,tool:string|null,hasVessel:boolean,lunarContext:LunarHarvestContext={}){
   if(!this.available(node,day,hour))return {done:false,text:node.item==='moon_lotus'?'Sen chỉ nở lúc 22:00–02:00.':'Nguồn đang hồi phục.'};
   if(node.id.startsWith('chapter:lunar:')){const block=lunarHarvestBlock(node.item,day,hour,tool,lunarContext);if(block)return {done:false,text:block};}
   const pick=tool==='steel_pick'?3:tool==='iron_pick'||tool==='copper_pick'?2:tool==='stone_pick'?1:0,axe=tool==='steel_axe'?4:tool==='good_axe'?3:tool==='rough_axe'?2:tool==='wood_axe'?1:0;
   if(node.tool==='pick'&&pick<node.tier)return {done:false,text:node.tier>=2?'Cần cuốc sắt để khai thác Lam Tinh lớn.':'Cần cuốc đá để khai thác Vụn Lam Tinh.'};if(node.tool==='axe'&&axe<node.tier)return {done:false,text:'Cần rìu để lấy phần rễ khô.'};if(node.tool==='vessel'&&!hasVessel)return {done:false,text:'Cần bình thủy tinh đã chế tạo để mang nước.'};
   const wear=node.tool==='pick'?pick>0:node.tool==='axe'&&axe>0||tool==='moon_sickle';
   const power=node.tool==='pick'?(pick>=2?5:3):node.tool==='axe'?(axe>=3?5:axe>=2?3:axe?2:1):1,n=(this.damage.get(node.id)??0)+power;
   if(n<node.hits){this.damage.set(node.id,n);return {done:false,text:node.item==='white_pear'?'Rung nhẹ cây · '+n+'/3 lần.':'Nguồn rung lên · '+Math.min(node.hits,n)+'/'+node.hits+' lực khai thác.',wear};}
   this.damage.delete(node.id);this.harvested.set(node.id,node.days?(node.item==='moon_lotus'||node.id.startsWith('chapter:lunar:')?nightKey(day,hour):day)+node.days:day);return {done:true,text:node.item==='white_pear'?'Lê Trắng rụng xuống; cây vẫn nguyên vẹn.':node.id.startsWith('chapter:lunar:')?'Đã thu nguyên liệu ánh trăng · nhặt vật phẩm rơi.':node.kind==='nature_beehive'?'Tổ rơi! Mật và sáp ở dưới đất · ong đuổi trong 5 giây.':'Nguyên liệu rơi xuống đất · đến gần hoặc R để nhặt.',drops:node.kind==='nature_beehive'?{honey:node.count,beeswax:1}:{[node.item]:node.count},wear};
 }
 snapshot():ResourceSave{return {version:1,harvested:[...this.harvested],damage:[...this.damage],grove:this.grove.map(p=>({...p}))};}
 restore(v:unknown){const s=v as ResourceSave;if(s?.version!==1)return;this.harvested.clear();this.damage.clear();this.grove.length=0;for(const key of ['harvested','damage'] as const)if(Array.isArray(s[key]))for(const [id,n]of s[key].slice(0,10000))if(typeof id==='string'&&/^chapter:[a-z0-9:_-]{1,100}$/.test(id)&&Number.isInteger(n)&&n>=0&&n<1e8)this[key].set(id,n);if(Array.isArray(s.grove))for(const p of s.grove.slice(0,256))if(p&&[p.x,p.z,p.day].every(Number.isFinite)&&Math.abs(p.x)<1e6&&Math.abs(p.z)<1e6&&p.day>=1)this.grove.push({...p});}
}
