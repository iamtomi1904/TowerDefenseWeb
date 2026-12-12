import {villageBuilding} from './village-layout.ts';
import {ORIGIN_CIVIC_PLAN} from './village-civic.ts';
import {VILLAGE_EXTRA_DISTRICTS} from './village-outskirts.ts';
/** Village activities use existing crops/stations. Decorative livestock are not wild loot spawns. */
export const VILLAGE_DISTRICTS=[
 ...VILLAGE_EXTRA_DISTRICTS,
 ...ORIGIN_CIVIC_PLAN.map(d=>({...d,kind:'civic' as const})),
 {id:'plaza',name:'Quảng trường trước tòa thị chính',x:0,z:0,radius:7,kind:'plaza'},
 {id:'market',name:'Chợ Bến Lau',...villageBuilding('village_market'),radius:12,kind:'trade'},
 {id:'forge',name:'Xưởng rèn · mộc',...villageBuilding('forge'),radius:5,kind:'craft'},
 {id:'grain',name:'Ruộng lúa và kho chung',x:-68,z:-20,radius:8,kind:'farm'},
 {id:'flax',name:'Vườn rau · sợi',x:-30,z:68,radius:8,kind:'farm'},
 {id:'orchard',name:'Vườn cây ăn quả',x:22,z:68,radius:8,kind:'orchard'},
 {id:'poultry',name:'Chuồng gia cầm',x:68,z:60,radius:7,kind:'pen'},
 {id:'small_animals',name:'Vườn thỏ và sóc đỏ',x:48,z:90,radius:7,kind:'pen'},
 {id:'livestock',name:'Chuồng gia súc',x:68,z:-60,radius:8,kind:'pen'},
 {id:'livestock_trade',name:'Quầy con giống cạnh khu chăn nuôi',x:68,z:-49,radius:4,kind:'trade'},
 {id:'yard',name:'Nhà hàng · sân sinh hoạt cộng đồng',...villageBuilding('dining_hall'),radius:8,kind:'public'},
 {id:'medicine',name:'Bệnh viện thảo dược',...villageBuilding('herbal_clinic'),radius:8,kind:'medicine'},
 {id:'mill',name:'Cối xay và kho lúa',x:-68,z:-5,radius:9,kind:'craft'},
 {id:'warehouse',name:'Kho gửi đồ',...villageBuilding('central_warehouse'),radius:7,kind:'warehouse'},
] as const;
