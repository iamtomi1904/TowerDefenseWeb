import {CROPS,cropStage,remainingCropSeconds,type FarmPlot} from './farming.ts';
import {FARM_BUILDINGS} from './farm-buildings.ts';
import {BUILD_PHASE_NAMES,upgradeTier} from './construction.ts';
import {buildingFootprint,footprintDistance} from './building-footprint.ts';
import {CATALOG_FURNITURE} from './catalog-data.ts';
import {RESOURCES,type ResourceId} from './homestead.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
export interface WorkInspection {id:string;title:string;lines:string[];progress?:number;point:Point}
const contents=(cost:Partial<Record<ResourceId,number>>)=>Object.entries(cost).filter(([,n])=>n!>0).map(([id,n])=>n+' '+RESOURCES[id as ResourceId]).join(', ');
function inspectPlot(p:FarmPlot,publicPlot=false):WorkInspection{
 const crop=p.seed?CROPS[p.seed]:null;
 const stage=p.pendingTill?'Chờ nông dân xới':crop?['Hạt giống','Mầm non','Thân lá','Sẵn sàng thu hoạch'][cropStage(p.growth)]:'Luống trống';
 const lines=[stage+(crop?' · '+Math.round(p.growth*100)+'%':''),'Độ ẩm '+Math.round(p.water*100)+'% · '+(p.fertilized?(p.fertilizer==='rich'?'Phân giàu đạm':'Đã bón phân'):'Chưa bón phân')];
 if(p.pendingTill&&p.preferredSeed)lines.push('Dự kiến gieo '+CROPS[p.preferredSeed].name+' · lấy giống từ kho');
 if(p.seed&&p.growth<1)lines.push(p.frozen?'Đang đóng băng, cần mái che':p.shadeBlocked?'Nấm thiếu bóng cây hoặc mái che':p.water<=0?'Đất khô · cây đang dừng lớn':'Còn khoảng '+Math.ceil(remainingCropSeconds(p)/50)+' giờ đủ điều kiện');
 lines.push(publicPlot?'Ruộng công cộng Bến Lau':p.owner==='village'?'Ruộng giao cho làng':'Luống sân nhà');
 return {id:(publicPlot?'public:':'farm:')+p.id,title:crop?.name??'Ô ruộng',lines,progress:p.seed?Math.round(p.growth*100)/100:undefined,point:p};
}
/** Read-only world lookup. It never advances simulation, opens UI or spends resources. */
export function inspectWorkAt(s:AdventureSession,point:Point):WorkInspection|null{
 if(s.dead||s.indoors||s.caveActive)return null;
 for(const p of s.construction.projects.values())if(Math.abs(p.y-point.y)<1&&footprintDistance(point,{...p,...buildingFootprint(p.kind,p.rotation)})<.4){
  const needed=s.construction.needed(p),total=Object.values(p.phases[p.phase]??{}).reduce((n,v)=>n+(v??0),0),missing=Object.values(needed).reduce((n,v)=>n+(v??0),0),tier=upgradeTier(p.kind);
  return {id:p.id,title:p.kind==='house'?'Nhà mới':tier?'Nâng nhà cấp '+tier:(CATALOG_FURNITURE[p.kind as keyof typeof CATALOG_FURNITURE]?.name??'Công trình'),lines:[(BUILD_PHASE_NAMES[p.phase]??'Thi công')+' · đợt '+(p.phase+1)+'/'+p.phases.length,'Vật liệu '+(total-missing)+'/'+total,missing?'Còn thiếu: '+contents(needed):'Đủ vật liệu · xây '+p.work.toFixed(1)+'/3 giây','T · mở Sổ làng'],progress:total?(total-missing)/total:1,point:p};
 }
 for(const [herd,isPublic]of [[s.husbandry,false],[s.villageAgriculture.husbandry,true]]as const)for(const p of herd.pens.values()){const installations=isPublic?s.communityStructures:s.structures,rotation=installations.find(b=>b.id===p.id)?.rotation??0;if(Math.abs(p.y-point.y)<1&&footprintDistance(point,{...p,...buildingFootprint(p.kind,rotation)})<.3){
  const animals=herd.residents(p.id),avg=(key:'hunger'|'thirst'|'friendship')=>animals.length?Math.round(animals.reduce((n,a)=>n+a[key],0)/animals.length):0,products=contents(p.products);
  const lines=[animals.length+'/'+FARM_BUILDINGS[p.kind].capacity+' vật nuôi · '+(p.gateClosed?'Cổng đóng':'Cổng mở'),'Máng: '+p.food+' thức ăn · '+p.water+' nước'];
  if(animals.length)lines.push('Trung bình: No '+avg('hunger')+' · Nước '+avg('thirst')+' · Thân thiện '+avg('friendship'));
  lines.push(products?'Chờ thu: '+products:'Chưa có sản phẩm chờ thu');if(p.manure)lines.push(p.manure+' phân chuồng');if(isPublic)lines.push('Chuồng công cộng Bến Lau');
  return {id:(isPublic?'public:':'pen:')+p.id,title:FARM_BUILDINGS[p.kind].name,lines,point:p};
 }}
 for(const [farm,isPublic]of [[s.farm,false],[s.villageAgriculture.farm,true]]as const){const p=farm.at(point.x,point.z);if(p&&Math.abs(p.y-point.y)<1)return inspectPlot(p,isPublic);}
 return null;
}
