import {villageBuilding} from './village-layout.ts';
/** Corner civic lots leave the central plaza, market and residential frontage intact. */
export const ORIGIN_CIVIC_PLAN=[
 {id:'moon_church',kind:'church',name:'Nhà thờ Mặt Trăng',...villageBuilding('church'),radius:9},
 {id:'garrison',kind:'barracks',name:'Đồn quân Bến Lau',...villageBuilding('barracks'),radius:9},
 {id:'explorers',kind:'adventurer_guild',name:'Hội thám hiểm Bến Lau',...villageBuilding('adventurer_guild'),radius:9}
] as const;
