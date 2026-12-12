import {structureCondition} from './structure-condition.ts';
import type {ResourceId} from './homestead.ts';
import type {AdventureSession} from './adventure-session.ts';
import {CATALOG_PROCESSING} from './catalog-data.ts';
import {HEAT_STATIONS} from './station-fuel.ts';
export const REALM_TABS={overview:'Tổng quan',people:'Cư dân',build:'Xây dựng',farm:'Trồng trọt',ranch:'Chăn nuôi',stock:'Kho & xưởng',market:'Giao thương'} as const;
export type RealmTab=keyof typeof REALM_TABS;
export function townOverview(s:AdventureSession){const status=s.townStatus,alerts:{id:string;tab:RealmTab;text:string}[]=[],r=s.realm;
 const worn=s.repairTargets.filter(b=>structureCondition(b.point)<70).length;if(worn)alerts.push({id:'repairs',tab:'build',text:worn+' công trình cần sửa · cầm búa và mang gỗ/đá'});
 const homeless=r.residents.filter(r=>!r.home).length;if(homeless||status.residents>status.capacity)alerts.push({id:'housing',tab:'people',text:Math.max(homeless,status.residents-status.capacity)+' cư dân cần giường'});
 if(status.residents&&status.foodDays<2)alerts.push({id:'food',tab:'stock',text:'Kho chỉ còn '+status.foodDays+' ngày thức ăn'});
 const expiring=Object.entries(r.stock).filter(([id,n])=>{const days=r.foodStorage.remainingDays(id as ResourceId,s.foodPreservation);return n!>0&&days!==null&&days<1;}).length;if(expiring)alerts.push({id:'freshness',tab:'stock',text:expiring+' loại thực phẩm có lô sắp hết hạn'});
 const dry=[...s.farm.plots.values()].filter(p=>p.owner==='village'&&p.seed&&p.growth<1&&p.water<.15).length;if(dry)alerts.push({id:'water',tab:'farm',text:dry+' luống giao làng khô, đang ngừng lớn'});
 const thirsty=[...s.husbandry.animals.values()].filter(a=>a.thirst<60||a.hunger<60).length;if(thirsty)alerts.push({id:'animals',tab:'ranch',text:thirsty+' vật nuôi thiếu ăn hoặc nước'});
 const idleTowers=s.structures.filter(b=>b.kind==='watchtower').length-s.staffedTowers.length;if(idleTowers)alerts.push({id:'guards',tab:'people',text:idleTowers+' chòi canh chưa có vệ binh'});
 if(s.townIndustry.jobs.some(j=>HEAT_STATIONS.has(CATALOG_PROCESSING[j.recipe].station)&&!(s.townIndustry.fuel[CATALOG_PROCESSING[j.recipe].station]>0))&&!['wood','charcoal','coal','peat'].some(id=>(r.stock[id as keyof typeof r.stock]??0)>0))alerts.push({id:'fuel',tab:'stock',text:'Bếp đang chờ nhiên liệu'});
 return {status,alerts,projects:s.construction.projects.size,plots:s.farm.plots.size,animals:s.husbandry.animals.size};}
