/** Shared architecture for player farms and Bến Lau; dimensions are world steps. */
export const FARM_BUILDINGS={
 pen_gate:{name:'Cổng chuồng',width:2,depth:.4,extent:2,capacity:0,art:'furn_fence',cost:{wood:2,cord:1}},
 irrigation_canal:{name:'Kênh tưới',width:2,depth:2,extent:2,capacity:0,art:'farm_irrigation_canal',cost:{stone:4,clay:2}},
 frost_canopy:{name:'Mái che sương giá',width:6,depth:6,extent:6,capacity:0,art:'farm_frost_canopy',cost:{wood:6,fiber:4}},
 poultry_coop:{name:'Chuồng gia cầm',width:8,depth:6,extent:8,capacity:6,art:'farm_poultry_coop',cost:{wood:12,fiber:6,plank:2}},
 small_hutch:{name:'Chuồng thú nhỏ',width:8,depth:8,extent:8,capacity:4,art:'farm_small_hutch',cost:{wood:14,stone:8,plank:4}},
 large_barn:{name:'Chuồng lớn',width:12,depth:12,extent:12,capacity:4,art:'farm_large_barn',cost:{wood:24,stone:12,plank:8,cord:4}},
 feed_trough:{name:'Máng ăn và nước',width:4,depth:2,extent:4.2,capacity:0,art:'farm_feed_trough',cost:{wood:4,stone:2}},
 compost_bin:{name:'Thùng ủ phân',width:2,depth:2,extent:2.5,capacity:0,art:'farm_compost_bin',cost:{wood:6,cord:2}}
} as const;
export type FarmBuildingKind=keyof typeof FARM_BUILDINGS;
export const farmBuilding=(kind:string)=>Object.hasOwn(FARM_BUILDINGS,kind)?FARM_BUILDINGS[kind as FarmBuildingKind]:null;
