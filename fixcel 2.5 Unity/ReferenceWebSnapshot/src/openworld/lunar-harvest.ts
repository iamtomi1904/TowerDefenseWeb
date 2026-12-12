import {moonGateGardenPlan} from './moon-gate-garden-plan.ts';
import {silverLakeHabitatPlan} from './silver-lake-habitat.ts';
import {moonPhase,nightKey,fullMoonNight} from './magic.ts';
import type {ChapterNode} from './chapter-resources.ts';
export interface LunarHarvestContext{hasMoonVial?:boolean;balance?:number;mana?:number;hasSight?:boolean}
export const lunarPlantKey=(kind:string,x:number,z:number)=>kind+':'+x.toFixed(4)+':'+z.toFixed(4);
const plants:Record<string,{item:string;days:number;hits:number}>={
 'moonflower':{item:'moon_blossom',days:3,hits:1},'white-pear':{item:'white_pear',days:3,hits:3},
 'moon-grass':{item:'moon_grass_fiber',days:2,hits:1},'moon-willow':{item:'moon_willow_sap',days:5,hits:1},
 'silver-lotus':{item:'silver_lotus_petal',days:4,hits:1},'moon-stone':{item:'moon_stone',days:7,hits:8}
};
export function lunarResourceNodes():ChapterNode[]{
 const out:ChapterNode[]=[];
 for(const [area,plan]of [['gate',moonGateGardenPlan()],['lake',silverLakeHabitatPlan()]]as const){
  const counters=new Map<string,number>();
  for(const p of plan){const d=plants[p.kind];if(!d)continue;const i=counters.get(p.kind)??0;counters.set(p.kind,i+1);
   out.push({id:`chapter:lunar:${area}:${d.item}:${i}`,kind:p.kind,item:d.item,x:p.x,z:p.z,count:p.kind==='moon-stone'?2:1,days:d.days,hits:d.hits,tool:p.kind==='moon-stone'?'pick':'hand',tier:p.kind==='moon-stone'?2:0,space:'outside',size:p.size});
  }
 }
 for(const [i,[x,z]]of [[-218,-432],[-181,-432],[-218,-410]].entries())out.push({id:'chapter:lunar:relic:'+i,kind:'moon-relic-fragment',item:'moon_relic_dust',x,z,count:1,days:7,hits:1,tool:'hand',tier:0,space:'outside',size:1.5});
 return out;
}
/** Conditions never destroy a plant or charge stamina/mana before an actual harvest. */
export function lunarHarvestBlock(item:string,day:number,hour:number,tool:string|null,ctx:LunarHarvestContext={}){
 const night=hour>=19||hour<5;
 if(!night)return 'Nguyên liệu ánh trăng chỉ thu được lúc 19:00–05:00.';
 if(item==='moon_blossom'){
  if(!(hour>=20||hour<4))return 'Hoa Ánh Trăng chỉ mở cánh từ 20:00–04:00.';
  if(moonPhase(nightKey(day,hour))===0)return 'Đêm không trăng, hoa chưa tích đủ ánh sáng.';
 }
 if(['moon_blossom','moon_grass_fiber'].includes(item)&&tool!=='moon_sickle')return 'Cần cầm Liềm Nguyệt để cắt nhẹ, không nhổ rễ.';
 if(item==='white_pear'&&tool&&/axe|pick|sword/.test(tool))return 'Cất dụng cụ chặt/đập; rung nhẹ cây ba lần để hái Lê Trắng.';
 if(item==='moon_willow_sap'||item==='silver_lotus_petal'){
  if(!(hour>=22||hour<2)||!fullMoonNight(day,hour))return 'Chỉ thu lúc 22:00–02:00 trong đêm trăng tròn.';
  if(!ctx.hasMoonVial)return 'Cần Bình Nguyệt đã chế tạo để giữ nguyên linh tính.';
 }
 if(item==='moon_willow_sap'){
  if((ctx.balance??0)<20)return 'Cân Bằng Mạch cần đạt 20; không khoét thân cây.';
  if((ctx.mana??0)<4)return 'Cần 4 Linh Lực để hứng nhựa mà không làm tổn thương liễu.';
 }
 if(item==='moon_relic_dust'&&!ctx.hasSight)return 'Cần học Ấn Nhãn để nhận ra bụi bạc trên đá rời; không đập di tích.';
 if(item==='moon_stone'&&!['iron_pick','steel_pick'].includes(tool??''))return 'Cần cầm cuốc sắt để khai thác Đá Ánh Trăng.';
 return undefined;
}

export function lunarNodeOnSurface(node:Pick<ChapterNode,'item'>,ground:number,water:number){return node.item==='silver_lotus_petal'?ground<water-.1:ground>water+.15;}
