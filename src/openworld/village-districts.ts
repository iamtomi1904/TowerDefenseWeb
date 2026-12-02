/** Village activities use existing crops/stations. Decorative livestock are not wild loot spawns. */
export const VILLAGE_DISTRICTS=[
 {id:'plaza',name:'Quảng trường · giếng chung',x:0,z:0,radius:7,kind:'public'},
 {id:'market',name:'Chợ Bến Lau · sáu dãy quầy',x:0,z:82,radius:18,kind:'trade'},
 {id:'forge',name:'Xưởng rèn · mộc',x:6,z:-6,radius:5,kind:'craft'},
 {id:'grain',name:'Ruộng lúa và kho chung',x:-52,z:-18,radius:8,kind:'farm'},
 {id:'flax',name:'Vườn rau · sợi',x:-35,z:43,radius:8,kind:'farm'},
 {id:'orchard',name:'Vườn cây ăn quả',x:18,z:53,radius:8,kind:'orchard'},
 {id:'poultry',name:'Chuồng gia cầm',x:52,z:18,radius:7,kind:'pen'},
 {id:'livestock',name:'Chuồng gia súc',x:52,z:-18,radius:8,kind:'pen'},
 {id:'yard',name:'Sân sinh hoạt cộng đồng',x:-18,z:-53,radius:7,kind:'public'},
 {id:'medicine',name:'Tiệm thuốc',x:-52,z:20,radius:7,kind:'medicine'},
 {id:'warehouse',name:'Kho gửi đồ',x:-52,z:-29,radius:7,kind:'warehouse'},
] as const;
