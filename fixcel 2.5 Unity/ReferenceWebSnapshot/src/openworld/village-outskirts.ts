import type {CropSeed} from './farming.ts';
/** Additional working parcels, all beyond the +/-58 town wall. */
export const VILLAGE_EXTRA_DISTRICTS=[
 {id:'grain_west',name:'Cánh đồng lúa phía Tây',x:-90,z:-22,radius:8,kind:'farm'},
 {id:'carrot_south',name:'Ruộng rau củ phía Nam',x:-30,z:90,radius:8,kind:'farm'},
 {id:'mint_south',name:'Vườn dược liệu ngoài thành',x:-8,z:68,radius:8,kind:'farm'},
 {id:'cotton_south',name:'Ruộng bông ngoài thành',x:-8,z:90,radius:8,kind:'farm'},
 {id:'poultry_east',name:'Trại gia cầm phía Đông',x:88,z:60,radius:7,kind:'pen'},
 {id:'small_south',name:'Trại thỏ sóc phía Nam',x:70,z:90,radius:7,kind:'pen'},
 {id:'livestock_north',name:'Trại gia súc phía Bắc',x:35,z:-72,radius:8,kind:'pen'}
] as const;
export const VILLAGE_EXTRA_ROADS:readonly (readonly [number,number,number,number])[]=[[-68,-11,-100,-11],[-30,79,-30,101],[-8,79,-8,101],[-30,101,-8,101],[68,69,98,69],[48,98,80,98],[0,-62,0,-61],[0,-61,35,-61]];
export function villageFieldSeed(id:string):CropSeed{return id.startsWith('grain')?'wheat_seed':id==='flax'?'flax_seed':id.startsWith('carrot')?'carrot_seed':id.startsWith('mint')?'mint_seed':id.startsWith('cotton')?'cotton_seed':'berry_seed';}
export function villagePenKind(id:string){return id.startsWith('poultry')?'poultry_coop' as const:id.startsWith('small')?'small_hutch' as const:'large_barn' as const;}

/** Fill fenced terrain cells, leaving the southmost row open as the entrance aisle. */
export function villageFieldOffsets(radius:number){const cells:{x:number;z:number}[]=[];for(let x=-radius+1;x<radius;x+=2)for(let z=-radius+1;z<radius-2;z+=2)cells.push({x,z});return cells;}
