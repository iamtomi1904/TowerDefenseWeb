import type {HeroAction} from './hero-poses.ts';
import type {HeroOutfit} from './hero-doll.ts';
export const FITTING_PRESETS:Record<string,{name:string;outfit:HeroOutfit}>={
 basic:{name:'Đồ cơ bản',outfit:{}},
 ...Object.fromEntries([['leaf','Lá đan'],['bark','Vỏ cây'],['cloth','Vải thô'],['padded','Vải đệm']].map(([id,name])=>[id,{name,outfit:{head:id+'_hat',body:id+'_coat',legs:id+'_pants',feet:id+'_boots'}}])),
 linen:{name:'Áo lanh và váy',outfit:{body:'linen_blouse',legs:'linen_skirt',feet:'basic_boots'}},
 moon_skirt:{name:'Lụa Nguyệt · váy',outfit:{head:'moonweave_circlet',body:'moonweave_coat',legs:'moonweave_skirt',feet:'moonweave_boots'}},
 moon_pants:{name:'Lụa Nguyệt · quần',outfit:{head:'moonweave_circlet',body:'moonweave_coat',legs:'moonweave_pants',feet:'moonweave_boots'}},
 wolf:{name:'Áo Bạch Mao',outfit:{body:'white_wolf_coat',legs:'cloth_pants',feet:'cloth_boots'}}
};
export const FITTING_ACTION_NAMES:Record<HeroAction,string>={idle:'Đứng / thở',walk:'Đi bộ',run:'Chạy',jump:'Nhảy',fall:'Rơi',land:'Tiếp đất',attack:'Đánh',hit:'Trúng đòn',gather:'Thu gom',cast:'Niệm phép',chop:'Chặt cây',mine:'Khai thác',pick:'Hái trái',swim:'Bơi',bow:'Kéo cung',fish:'Giữ cần câu',fish_cast:'Thả câu',sow:'Gieo hạt',water:'Tưới cây',till:'Cuốc đất',feed:'Cho ăn',build:'Xây / sửa'};
export function fittingWeaponAction(id:string):HeroAction{return /bow/.test(id)?'bow':/fishing/.test(id)?'fish_cast':/axe/.test(id)?'chop':/pick|hammer/.test(id)?'mine':/sickle|knife/.test(id)?'pick':'attack';}
