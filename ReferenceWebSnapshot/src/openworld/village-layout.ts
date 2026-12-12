/** GAM-7 · Thiet-ke-cau-truc-lang-Ben-Lau.docx, 04/12/2026.
 * Tile rectangles include both end tiles; all positions are village-local. */
export const VILLAGE_TILE=2;
export const tileToUnit=(tile:number)=>tile*VILLAGE_TILE;
export const unitToTile=(unit:number)=>Math.floor(unit/VILLAGE_TILE);
export type TileRect=readonly [number,number,number,number];
export function tileRectCenter([x0,z0,x1,z1]:TileRect){return {x:x0+x1+1,z:z0+z1+1};}
export function tileRectSize([x0,z0,x1,z1]:TileRect){return {width:(x1-x0+1)*2,depth:(z1-z0+1)*2};}
const building=(kind:string,tiles:TileRect,rotation:number,door:readonly [number,number])=>({kind,tiles,rotation,...tileRectCenter(tiles),door:{x:door[0],z:door[1]}});
export const BEN_LAU_BUILDINGS=[
 building('town_hall',[-3,-15,2,-11],0,[0,-19]),
 building('herbal_clinic',[-13,-14,-9,-10],0,[-21,-17]),
 building('dining_hall',[8,-14,13,-10],0,[22,-17]),
 building('weapon_shop',[9,-7,11,-4],3,[17,-10]),
 building('tool_shop',[9,3,11,6],3,[17,10]),
 building('general_shop',[9,9,12,11],2,[22,17]),
 building('central_warehouse',[-12,-7,-10,-4],1,[-17,-10]),
 building('seed_shop',[-12,3,-10,6],1,[-17,10]),
 building('forge',[-12,9,-10,10],1,[-19,20]),
 building('church',[-9,9,-4,14],2,[-12,17]),
 building('adventurer_guild',[3,9,8,13],2,[12,17]),
 building('village_market',[20,18,27,27],3,[39,46]),
 building('barracks',[21,-27,27,-22],0,[49,-41]),
 building('watchtower',[-27,-27,-25,-25],0,[-51,-47])
] as const;
export function villageBuilding(kind:string){const b=BEN_LAU_BUILDINGS.find(b=>b.kind===kind);if(!b)throw new Error('Unknown village building: '+kind);const {kind:_,...layout}=b;return layout;}
export const BEN_LAU_HOME_LOTS=( [
 [-20,-27,-13,-21,0,2],[-12,-27,-5,-21,0,2],[3,-28,12,-21,0,3],[13,-26,19,-21,0,1],
 [20,-20,26,-13,3,2],[20,-12,26,-5,3,2],[20,3,27,12,3,3],
 [-20,20,-11,27,2,3],[-10,20,-4,25,2,1],[3,20,10,26,2,2],
 [-27,-20,-21,-13,1,2],[-27,-12,-21,-5,1,2],[-28,3,-21,12,1,3],[-26,13,-21,19,1,1]
] as const).map(([x0,z0,x1,z1,rotation,tier],index)=>({index,tiles:[x0,z0,x1,z1] as TileRect,rotation,tier,...tileRectCenter([x0,z0,x1,z1])}));
export const BEN_LAU_FOUNTAIN={x:0,z:0};
export const BEN_LAU_GATES=[{x:0,z:-57,rotation:2},{x:57,z:0,rotation:1},{x:0,z:57,rotation:0},{x:-57,z:0,rotation:3}] as const;
export const BEN_LAU_PLAZA:TileRect=[-8,-8,7,7];
export const BEN_LAU_COUNCIL_YARD:TileRect=[-5,-17,4,-9];
export const BEN_LAU_WELLS=[{x:-45,z:-51},{x:-54,z:42},{x:36,z:51}] as const;
export const BEN_LAU_BENCHES=[{x:-48,z:47,rotation:0},{x:-43,z:52,rotation:1},{x:-50,z:55,rotation:2}] as const;
export const BEN_LAU_STATUES=[
 {kind:'deer',x:-4,z:-4,rotation:1},{kind:'deer',x:4,z:-4,rotation:3},
 {kind:'deer',x:-4,z:4,rotation:1},{kind:'deer',x:4,z:4,rotation:3},
 {kind:'seeder',x:-5,z:-19,rotation:0},{kind:'seeder',x:5,z:-19,rotation:0},
 {kind:'child',x:-49,z:51,rotation:0},{kind:'elder',x:-47,z:51,rotation:0}
] as const;
export const BEN_LAU_PLANTERS=[{x:-14,z:-14,size:4},{x:14,z:-14,size:4},{x:-14,z:14,size:4},{x:14,z:14,size:4},{x:-54,z:50,size:4},{x:-48,z:42,size:4},{x:-7,z:-19,size:2},{x:7,z:-19,size:2}];
export function villageDecorFootprints(){return [
 ...BEN_LAU_PLANTERS.map((p,i)=>({...p,id:'planter:'+i,width:p.size,depth:p.size})),
 ...BEN_LAU_WELLS.map((p,i)=>({...p,id:'well:'+i,width:4,depth:4})),
 ...BEN_LAU_BENCHES.map((p,i)=>({...p,id:'bench:'+i,width:p.rotation%2?2:4,depth:p.rotation%2?4:2})),
 ...BEN_LAU_STATUES.map((p,i)=>({...p,id:'statue:'+i,width:1.5,depth:1.5})),
 ...BEN_LAU_LAMPS.map((p,i)=>({...p,id:'lamp:'+i,width:.6,depth:.6})),
 ...BEN_LAU_DIRECTION_SIGNS.map((p,i)=>({...p,id:'sign:'+i,width:.3,depth:.3}))
];}
/** Authored tiles, before runtime driveway routing for legacy occupied houses. */
export function villageRoadTiles(){
 const cells=new Map<string,{x:number;z:number}>();
 const rect=(x0:number,z0:number,x1:number,z1:number)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)cells.set(x+','+z,{x,z});};
 rect(...BEN_LAU_PLAZA);rect(-2,-28,1,-19);rect(-2,8,1,27);rect(8,-2,27,1);rect(-28,-2,-9,1);
 rect(-20,-20,19,-19);rect(-20,18,19,19);rect(-20,-18,-19,17);rect(18,-18,19,17);
 rect(-8,-18,-6,-9);rect(5,-18,7,-9);rect(-8,-18,7,-18);rect(17,17,19,27);
 return [...cells.values()];
}

export const BEN_LAU_DIRECTION_SIGNS=[
 {x:-5,z:-51,label:'Rừng Bắc · Gia súc'},{x:51,z:-5,label:'Gia cầm · Vườn cây'},
 {x:5,z:51,label:'Ruộng rau · Thỏ sóc'},{x:-51,z:5,label:'Cối xay · Ruộng lúa'},
 {x:-5,z:-35,label:'Tòa thị chính'},{x:35,z:-5,label:'Quảng trường'},
 {x:5,z:35,label:'Chợ'},{x:-35,z:5,label:'Quảng trường'},
 {x:-17,z:-17,label:'Tòa thị chính'},{x:17,z:-17,label:'Quảng trường'},
 {x:17,z:17,label:'Chợ'},{x:-17,z:17,label:'Quảng trường'},
 {x:5,z:-63,label:'Rừng Bắc · Gia súc'},{x:63,z:5,label:'Gia cầm · Vườn cây'},
 {x:-5,z:63,label:'Ruộng rau · Thỏ sóc'},{x:-63,z:-5,label:'Cối xay · Ruộng lúa'}
];
export const BEN_LAU_LAMPS=[
 [-12,3],[12,3],[-6,12],[6,12],
 [-9,-15],[9,-15],[-15,-9],[15,-9],[-15,9],[15,9],[-9,15],[9,15],
 [-7,-23],[7,-23],[39,37],[39,43],[39,53],
 [-35,-35],[-23,-35],[17,-35],[29,-35],[35,-23],[35,-11],[35,13],[35,25],
 [29,35],[17,35],[-13,35],[-25,35],[-35,23],[-35,-13],
 [-5,-53],[5,-47],[-5,-41],[-5,23],[5,29],[-5,47],[5,53],
 [-53,-5],[-47,5],[-41,-5],[-29,5],[-23,-5],[23,-5],[29,5],[41,-5],[47,5],[53,-5]
].map(([x,z])=>({x,z}));
