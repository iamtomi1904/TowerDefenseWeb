import {PUBLIC_BUILDING_ART} from './public-building-art.ts';
import {FARM_BUILDINGS} from './farm-buildings.ts';
/** Shared world architecture. Costs of new public buildings are initial balance values. */
export const PUBLIC_BUILDINGS={
 church:{name:'Nhà thờ Mặt Trăng',width:12,depth:12,extent:18,art:'village_church',cost:{wood:32,stone:48,plank:24,cord:12},purpose:'Thánh đường Mặt Trăng và sân nghỉ trong làng'},
 barracks:{name:'Đồn quân',width:14,depth:12,extent:18,art:'village_barracks',cost:{wood:32,stone:48,plank:24,cord:12},purpose:'Đồn trú vệ binh và sân tập của Bến Lau'},
 adventurer_guild:{name:'Hội thám hiểm',width:12,depth:10,extent:16,art:'village_adventurer_guild',cost:{wood:40,stone:24,plank:24,cord:12},purpose:'Hội quán thám hiểm với bảng nhận nhiệm vụ'},
 weapon_shop:{name:'Tiệm vũ khí',width:8,depth:6,extent:10,art:'village_weapon_shop',cost:{wood:24,stone:16,plank:12,cord:4},purpose:'Tòa tiệm vũ khí và trang bị chiến đấu'},
 tool_shop:{name:'Tiệm dụng cụ',width:8,depth:6,extent:10,art:'village_tool_shop',cost:{wood:24,stone:12,plank:12,cord:4},purpose:'Tòa tiệm bán dụng cụ khai thác và làm vườn'},
 general_shop:{name:'Tiệm tạp hóa',width:8,depth:6,extent:10,art:'village_general_shop',cost:{wood:24,stone:12,plank:12,fiber:8},purpose:'Tòa tiệm bán hàng hóa sinh hoạt'},
 seed_shop:{name:'Tiệm hạt giống',width:8,depth:6,extent:10,art:'village_seed_shop',cost:{wood:24,stone:12,plank:12,fiber:8},purpose:'Tòa tiệm bán cây và hạt giống'},
 watchtower:{name:'Chòi canh làng',width:6,depth:6,extent:12,art:'village_watchtower',cost:{wood:24,stone:12,plank:8,cord:6},purpose:'Một vệ binh trực chòi bảo vệ bán kính 24 bước vào ban đêm'},
 town_hall:{name:'Tòa thị chính',width:12,depth:10,extent:16,art:'village_council',cost:{wood:40,stone:30,plank:20,cord:12},purpose:'Quản lý cư dân và nghề nghiệp'},
 village_market:{name:'Chợ giao thương',width:20,depth:16,extent:18,art:'village_trade_market',cost:{wood:40,stone:20,plank:24,fiber:16},purpose:'Giao thương hàng trong kho làng'},
 central_warehouse:{name:'Kho trung tâm',width:8,depth:6,extent:8,art:'village_central_store',cost:{wood:24,stone:20,plank:12,cord:6},purpose:'Kho chung hạt, thức ăn và thành phẩm'},
 dining_hall:{name:'Nhà hàng Bến Lau',width:12,depth:10,extent:14,art:'village_dining_house',cost:{wood:28,stone:10,plank:16,fiber:12},purpose:'Bữa ăn và hạnh phúc cư dân'},
 herbal_clinic:{name:'Bệnh viện thảo dược',width:10,depth:10,extent:14,art:'village_herbal_clinic',cost:{wood:20,stone:12,plank:8,fiber:12},purpose:'Chữa độc và hồi sức bằng thuốc trong kho'},
 villager_home:{name:'Nhà dân',width:10,depth:8,extent:10,art:'village_resident_house',cost:{wood:20,stone:10,fiber:12,cord:4},purpose:'Bốn giường dành cho cư dân'}
} as const;
export const BUILDING_ARCHITECTURE={...FARM_BUILDINGS,...PUBLIC_BUILDINGS,
 wood_bridge:{name:'Ô cầu gỗ',width:2,depth:2,extent:2,art:'furn_wood_bridge'},stone_bridge:{name:'Ô cầu đá',width:2,depth:2,extent:2,art:'furn_stone_bridge'},
 lamp_post:{name:'Đèn đường lam',width:1,depth:1,extent:3,art:'village_lamp_post'},
 well:{name:'Giếng đá',width:4,depth:4,extent:3,art:'village_stone_well'},
 windmill:{name:'Cối xay gió',width:8,depth:8,extent:16,art:'village_windmill'},
 forge:{name:'Lò rèn',width:6,depth:4,extent:7.2,art:'village_smithy'},
 workbench:{name:'Bàn thao tác',width:4,depth:2,extent:2.8,art:'village_craft_bench'}
} as const;
export const architectureFor=(kind:string)=>Object.hasOwn(BUILDING_ARCHITECTURE,kind)?BUILDING_ARCHITECTURE[kind as keyof typeof BUILDING_ARCHITECTURE]:null;
export function architectureIcon(art:string){if(PUBLIC_BUILDING_ART[art])return PUBLIC_BUILDING_ART[art].icon;if(art==='village_watchtower')return '/openworld-art/farm-buildings/village_watchtower.png';if(art==='furn_fence'||art==='furn_barrel')return '/openworld-art/v37/'+art+'.png';return art==='house_hut'?'/openworld-art/v8/house_hut.png':art==='furn_well'?'/openworld-art/v37/furn_well.png':art==='furn_forge'||art==='furn_workbench'?'/openworld-art/v9/'+art+'.png':'/openworld-art/origin-life/'+art+'.png';}
export const houseExteriorWidth=(tier:number)=>Math.round(680*({1:1,2:1.35,3:1.7,4:2}[tier]??1))/100;
/** Interaction is one world unit outside the visible front wall. */
export const houseDoorOffset=(tier:number)=>houseExteriorWidth(tier)*.35+1;
