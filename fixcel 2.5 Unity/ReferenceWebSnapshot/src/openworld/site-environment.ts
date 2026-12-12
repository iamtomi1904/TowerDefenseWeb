import {MENHIR_RUNES} from './puzzles.ts';
import type {HandcraftedSite} from './handcrafted-sites.ts';
export interface SiteProp{art:string;x:number;z:number;size:number;local?:boolean;bob?:boolean;tint?:string;support?:'surface';flat?:boolean;wind?:'banner'|'chimes'}
const ring=(art:string,count:number,radius:number,size:number,phase=.37,local=false):SiteProp[]=>Array.from({length:count},(_,i)=>{const a=phase+i*Math.PI*2/count;return {art,x:Math.cos(a)*radius,z:Math.sin(a)*radius,size,local};});
export const GATE_COLOURS:Record<string,string>={L16N:'#b49ae2',L16E:'#d7b568',L16S:'#7cbba4',L16W:'#dc966b'};
const boundary=(code:string,stone:string):SiteProp[]=>{
 const alongZ=code==='L16E'||code==='L16W',at=(v:number)=>({x:alongZ?0:v,z:alongZ?v:0});
 return [-1,1].flatMap(side=>[{art:stone,...at(side*6),size:7},...Array.from({length:6},(_,i):SiteProp=>({art:'landmark_wind_banner',...at(side*(7+i)),size:2.6,wind:'banner',tint:GATE_COLOURS[code],flat:true}))]);
};
/** Signature objects only; cosmetic and separate from quest fixtures and terrain geometry. */
export const SITE_SIGNATURE_PROPS:Record<string,readonly SiteProp[]>={
 L01:[...ring('lm_root_lantern',4,10,3.3),...ring('ruined-wall-low',8,19,3,.7,true),...ring('nature_boulder',3,25,3.5),{art:'landmark_stone_bench',x:-12,z:-9,size:3.7,flat:true},{art:'landmark_stone_bench',x:9,z:13,size:3.7,flat:true}],
 L02:[...ring('nature_glow_mushroom',3,7,2)],
 L03:[],L04:[...ring('valley-field-wall',20,27,3,.2,true),...ring('prop_hay_bale',6,23,2.8),...ring('valley-old-well',2,24,3.2,.9,true),...ring('prop_tent_torn',3,34,4.8,2,true),...ring('furn_boundary_stake',4,31,1.8)],
 L05:[...ring('nature_lam_crystal_s',6,12,2),...ring('nature_beehive',3,28,2.1)],
 L06:[...ring('rune_stone_mam',7,19,1.6).map((p,i)=>({...p,art:'rune_stone_'+MENHIR_RUNES[i]})),...ring('ruined-wall-arch',4,27,5.5,.75,true)],
 L07:[...ring('lm_menhir_b',3,15,4.4),...ring('ruined-wall-low',6,21,3.2,.4,true)],
 L08:[...ring('lm_menhir_b',12,35,2.3).map(p=>({...p,support:'surface' as const})),...ring('lm_root_lantern',6,45,2.1).map(p=>({...p,support:'surface' as const}))],
 L09:[{art:'lm_root_lantern',x:-6,z:-14,size:3},{art:'lm_root_lantern',x:6,z:14,size:3}],
 L10:[...ring('prop_tent_torn',2,18,8,.7,true),...ring('hunter-scarred-trunk',4,15,3.4,.3,true),{art:'prop_hide_rack',x:-17,z:2,size:4.5,local:true},...Array.from({length:12},(_,i)=>{const a=Math.PI*.12+i*Math.PI*.76/11;return {art:'furn_boundary_stake',x:22*Math.cos(a),z:-22*Math.sin(a),size:2.5};})],
 L11:[...ring('nature_boulder',6,22,3.8),...ring('nature_fern',12,31,2.1),{art:'nature_boulder',x:-168,z:0,size:5},{art:'nature_moss',x:-144,z:-34,size:2.8},{art:'nature_fern',x:-124,z:34,size:2.6},{art:'nature_willow',x:-108,z:34,size:7},{art:'nature_willow',x:36,z:22,size:7},{art:'nature_boulder',x:24,z:-21,size:4.5}],
 L12:[{art:'nature_granite',x:-34,z:-20,size:14},{art:'nature_granite',x:30,z:-30,size:18},{art:'nature_granite',x:42,z:14,size:12},{art:'landmark_wind_banner',x:-13,z:-7,size:5.5,flat:true,wind:'banner'},{art:'landmark_wind_banner',x:17,z:12,size:5.5,flat:true,wind:'banner'}],
 L12b:[{art:'nature_lam_crystal_l',x:-6,z:-5,size:11},{art:'nature_lam_crystal_l',x:7,z:-4,size:14},...ring('nature_lam_crystal_s',3,12,4)],
 L13:[...ring('nature_dead_tree_swamp',9,65,8),...ring('nature_black_root',12,80,3.4),...ring('lm_root_lantern',6,68,2.2)],
 L13b:[...ring('lm_menhir_c',4,22,5.2),...ring('lm_root_lantern',6,30,2.5)],
 L14:[{art:'nature_boulder',x:4,z:-13,size:10},...ring('hunter-scarred-trunk',6,24,3,.4,true)],
 L15:[...ring('nature_giant_root_arch',12,29,11),...ring('lm_menhir_a',6,49,4.5)],
 L16N:boundary('L16N','lm_menhir_a'),
 L16E:boundary('L16E','lm_menhir_b'),
 L16S:boundary('L16S','lm_menhir_c'),
 L16W:boundary('L16W','lm_menhir_a'),
 L17:[...ring('nature_glow_mushroom',8,19,2.2),...ring('lm_root_lantern',8,25,2.4),...ring('moc_linh_hut',5,28,3.8)],
 L18:[...ring('lm_root_lantern',4,11,2.5),...ring('valley-field-wall',6,16,3,.4,true),{art:'landmark_wind_chimes',x:6,z:-4,size:4.3,flat:true,wind:'chimes'}],
 L19:[...ring('nature_giant_root_arch',3,26,7),...ring('lm_root_lantern',9,34,2.2),...ring('garden-stone-bowl',9,22,2.3,.9,true)],
 L20:Array.from({length:18},(_,i)=>({...ring(['lm_floating_stone_s','lm_floating_stone_m','lm_floating_stone_l'][i%3],18,24+(i%3)*6,3.2+i%3,0)[i],bob:true})),
 L21:[...ring('lm_menhir_a',8,24,4.5),...ring('lm_crystal_mirror',3,32,3.4)]
};
const TREES:Record<string,{species:readonly string[];per:number;max?:number}>={
 L01:{species:['nature_oak'],per:90},L02:{species:['nature_oak'],per:130,max:3},L03:{species:['nature_fruit_tree'],per:200,max:8},L04:{species:['nature_oak','nature_birch'],per:120},L05:{species:['nature_birch'],per:150},
 L06:{species:['nature_oak','nature_pine'],per:200,max:0},L07:{species:['nature_pine'],per:200},L08:{species:['nature_willow'],per:80},L09:{species:['nature_willow'],per:180,max:4},
 L10:{species:['nature_deadwood','nature_pine'],per:100},L11:{species:['nature_willow','nature_birch','nature_oak'],per:110,max:22},L12:{species:['nature_pine'],per:60,max:32},L12b:{species:['nature_pine'],per:200,max:2},
 L13:{species:['nature_dead_tree_swamp'],per:40,max:90},L13b:{species:['nature_dead_tree_swamp'],per:140,max:6},L14:{species:['nature_pine'],per:160},L15:{species:['nature_oak','nature_elm'],per:100,max:25},
 L16N:{species:['nature_snow_pine'],per:60,max:20},L16E:{species:['nature_pine'],per:120,max:6},L16S:{species:['nature_willow'],per:120,max:6},L16W:{species:['nature_maple'],per:120,max:6},
 L17:{species:['nature_oak'],per:100,max:9},L18:{species:['nature_elm'],per:120,max:6},L19:{species:['nature_vine_tree'],per:100,max:12},L20:{species:['nature_pine'],per:160,max:8},L21:{species:['nature_willow'],per:120,max:6}
};
export function siteCanopy(site:HandcraftedSite){return TREES[site.code];}
