import {GEAR,type GearId} from './survival.ts';
import {RESOURCES,type ResourceId} from './homestead.ts';
import type {AdventureSession} from './adventure-session.ts';
export type VillageService='livestock'|'seeds'|'fertilizer'|'tools'|'goods'|'weapons'|'materials'|'medicine'|'warehouse'|'bounty';
export const VILLAGE_SHOPS:readonly {service:VillageService;name:string;x:number;z:number}[]=[
 {service:'livestock',name:'Trại giống Bến Lau',x:50,z:18},
 {service:'seeds',name:'Quầy cây và hạt giống',x:-10,z:74},{service:'fertilizer',name:'Quầy phân ủ',x:-10,z:82},
 {service:'tools',name:'Quầy dụng cụ',x:-10,z:90},{service:'goods',name:'Tiệm tạp hóa',x:10,z:74},
 {service:'weapons',name:'Quầy vũ khí',x:10,z:82},{service:'materials',name:'Quầy nguyên liệu',x:10,z:90},
 {service:'medicine',name:'Tiệm thuốc Bến Lau',x:-50,z:20},{service:'warehouse',name:'Kho gửi đồ Bến Lau',x:-52,z:-28},
 {service:'bounty',name:'Bảng nhiệm vụ thưởng',x:-5,z:8}
];
export interface ShopOffer{id:string;kind:'resource'|'gear'|'livestock';amount:number;price:number;limit:number}
const resource=(id:ResourceId,price:number,amount=5):ShopOffer=>({id,kind:'resource',amount,price,limit:50});
const gear=(id:GearId,price:number):ShopOffer=>({id,kind:'gear',amount:1,price,limit:1});
export const SHOP_OFFERS:Partial<Record<VillageService,readonly ShopOffer[]>>={
 livestock:[{id:'chicken',kind:'livestock',amount:1,price:30,limit:4},{id:'pig',kind:'livestock',amount:1,price:90,limit:2}],
 seeds:[resource('wheat_seed',12),resource('berry_seed',15),resource('flax_seed',15),resource('cotton_seed',20),resource('mint_seed',15),resource('apple_seed',35,1)],
 fertilizer:[resource('compost',12,3)],tools:[gear('wood_axe',35),gear('stone_pick',60),gear('stone_sickle',55),gear('wood_shovel',30)],
 goods:[resource('cooked_mushroom',35),resource('cord',20),resource('fiber',10),resource('furn_barrel',60,1)],
 weapons:[gear('wood_sword',45),gear('stone_spear',90),gear('stone_knife',65)],
 materials:[resource('wood',10),resource('stone',10),resource('plank',30),resource('clay',20),resource('charcoal',30)],
 medicine:[resource('bandage',30,2),resource('antidote',45,1),resource('mint_leaf',15)]
};
export const BOUNTIES=[{id:'timber',name:'Sửa hàng rào làng',cost:{wood:15,cord:3},coins:45,rep:3},{id:'grain',name:'Lương thực cho cư dân',cost:{wheat_grain:10},coins:35,rep:3},{id:'herbs',name:'Lá thuốc cho tiệm',cost:{mint_leaf:8},coins:30,rep:3},{id:'ore',name:'Đơn hàng xưởng rèn',cost:{ore:8,charcoal:4},coins:60,rep:4}] as const;
export function shopLabel(offer:ShopOffer){return offer.kind==='gear'?GEAR[offer.id as GearId].name:offer.kind==='livestock'?offer.id==='chicken'?'Gà giống':'Lợn giống':RESOURCES[offer.id as ResourceId];}
/** Validate the whole purchase before deducting money or consuming capacity. */
export function buyVillageOffer(s:AdventureSession,service:VillageService,id:string){
 const o=SHOP_OFFERS[service]?.find(o=>o.id===id);if(!o)return 'Mặt hàng không thuộc quầy này.';
 const r=s.realm,key='village:'+s.survival.day+':'+service+':'+id;
 if((r.trades[key]??0)+o.amount>o.limit)return 'Quầy đã hết hạn mức hôm nay.';
 if(r.wallet<o.price)return 'Không đủ tiền.';
 if(o.kind==='resource'&&s.inventoryRoom(o.id)<o.amount)return 'Túi không đủ chỗ.';
 if(o.kind==='gear'&&(s.survival.gear.some(g=>g.id===o.id)||s.inventorySlotsUsed()>=s.survival.bagCapacity))return 'Đã có trang bị này hoặc túi đầy.';
 if(o.kind==='livestock'&&r.livestock.chicken+r.livestock.pig>=24)return 'Trại đã đủ 24 con giống.';
 if(o.kind==='resource')s.activeHomestead.add(s.supplies,o.id as ResourceId,o.amount);
 else if(o.kind==='gear'){const item=s.survival.grantCrafted(o.id as GearId,false)!;s.survival.gear.push(item);}
 else r.livestock[o.id as 'chicken'|'pig']+=o.amount;
 r.wallet-=o.price;r.trades[key]=(r.trades[key]??0)+o.amount;
 return o.kind==='livestock'?'Đã nhận con giống · nuôi tại trại Bến Lau, được giữ trong bản lưu.':'Đã mua '+o.amount+' '+shopLabel(o)+'.';
}
export function turnInBounty(s:AdventureSession,id:string){const b=BOUNTIES.find(b=>b.id===id);if(!b)return 'Không tìm thấy đơn hàng.';const key='village:bounty:'+s.survival.day+':'+id;if(s.realm.quests.has(key))return 'Đã nhận thưởng đơn này hôm nay.';if(!s.activeHomestead.pay(s.supplies,b.cost))return 'Chưa đủ vật phẩm giao đơn.';s.realm.quests.add(key);s.realm.wallet+=b.coins;s.realm.reputation=Math.min(100,s.realm.reputation+b.rep);return 'Đã nhận '+b.coins+' đồng và '+b.rep+' uy tín.';}
