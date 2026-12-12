import {buildingFacing} from './construction.ts';
import {villageBuilding} from './village-layout.ts';
import {GEAR,type GearId} from './survival.ts';
import {RESOURCES,type ResourceId} from './homestead.ts';
import type {AdventureSession} from './adventure-session.ts';
export type VillageService='livestock'|'seeds'|'fertilizer'|'tools'|'goods'|'weapons'|'materials'|'medicine'|'warehouse'|'bounty';
const SERVICE_BUILDING:Partial<Record<VillageService,string>>={seeds:'seed_shop',tools:'tool_shop',goods:'general_shop',weapons:'weapon_shop',materials:'village_market',medicine:'herbal_clinic',warehouse:'central_warehouse',bounty:'town_hall'};
/** Merchant and street endpoint follow their building when adapting a legacy save. */
export function villageServicePosition(shop:{service:VillageService;x:number;z:number},offsets:ReadonlyMap<string,{x:number;z:number}>){const kind=SERVICE_BUILDING[shop.service],d=kind?offsets.get(kind):undefined;const f=kind?buildingFacing(villageBuilding(kind).rotation):{x:0,z:0};return kind==='general_shop'?{x:shop.x+(d?.x??0)+5,z:shop.z+(d?.z??0)+9}:{x:shop.x+(d?.x??0)+f.x*2.5-f.z*1.2,z:shop.z+(d?.z??0)+f.z*2.5+f.x*1.2};}
export const VILLAGE_SHOPS:readonly {service:VillageService;name:string;x:number;z:number}[]=[
 {service:'livestock',name:'Trại giống Bến Lau',x:68,z:-49},
 {service:'seeds',name:'Tiệm cây và hạt giống',...villageBuilding('seed_shop').door},{service:'fertilizer',name:'Quầy phân ủ',x:-66,z:0},
 {service:'tools',name:'Tiệm dụng cụ',...villageBuilding('tool_shop').door},{service:'goods',name:'Tiệm tạp hóa',...villageBuilding('general_shop').door},
 {service:'weapons',name:'Tiệm vũ khí',...villageBuilding('weapon_shop').door},{service:'materials',name:'Quầy nguyên liệu',...villageBuilding('village_market').door},
 {service:'medicine',name:'Bệnh viện thảo dược',...villageBuilding('herbal_clinic').door},{service:'warehouse',name:'Kho gửi đồ Bến Lau',...villageBuilding('central_warehouse').door},
 {service:'bounty',name:'Bảng nhiệm vụ thưởng',...villageBuilding('town_hall').door}
];
/** Exterior counters follow their merchant; indoor shops use their building art. */
export const VILLAGE_SERVICE_STALLS=([
 {service:'livestock',dx:4,dz:-2},
 {service:'fertilizer',dx:-2,dz:-3}
] as const).map(({service,dx,dz})=>{const merchant=VILLAGE_SHOPS.find(shop=>shop.service===service)!;return {service,x:merchant.x+dx,z:merchant.z+dz};});
export interface ShopOffer{id:string;kind:'resource'|'gear'|'livestock';amount:number;price:number;limit:number}
const resource=(id:ResourceId,price:number,amount=5):ShopOffer=>({id,kind:'resource',amount,price,limit:50});
const gear=(id:GearId,price:number):ShopOffer=>({id,kind:'gear',amount:1,price,limit:1});
export const SHOP_OFFERS:Partial<Record<VillageService,readonly ShopOffer[]>>={
 livestock:[{id:'chicken',kind:'livestock',amount:1,price:30,limit:4},{id:'pig',kind:'livestock',amount:1,price:90,limit:2}],
 seeds:[resource('carrot_seed',15),resource('mushroom_spawn',25,2),resource('wheat_seed',12),resource('berry_seed',15),resource('flax_seed',15),resource('cotton_seed',20),resource('mint_seed',15),resource('apple_seed',35,1),resource('maple_seed',30,1),resource('rubber_seed',30,1)],
 fertilizer:[resource('compost',12,3),resource('rich_compost',20,3)],tools:[gear('wood_axe',35),gear('stone_pick',60),gear('stone_sickle',55),gear('wood_shovel',30)],
 goods:[resource('cooked_mushroom',35),resource('cord',20),resource('fiber',10),resource('furn_barrel',60,1)],
 weapons:[gear('wood_sword',45),gear('stone_spear',90),gear('stone_knife',65)],
 materials:[resource('wood',10),resource('stone',10),resource('plank',30),resource('clay',20),resource('charcoal',30)],
 medicine:[resource('bandage',30,2),resource('antidote',45,1),resource('mint_leaf',15)]
};
export const BOUNTIES=[{id:'farm_goods',name:'Đơn thành phẩm nông trại',cost:{deer_cheese:2,fine_linen:2},coins:140,rep:5},{id:'timber',name:'Sửa hàng rào làng',cost:{wood:15,cord:3},coins:45,rep:3},{id:'grain',name:'Lương thực cho cư dân',cost:{wheat_grain:10},coins:35,rep:3},{id:'herbs',name:'Lá thuốc cho tiệm',cost:{mint_leaf:8},coins:30,rep:3},{id:'ore',name:'Đơn hàng xưởng rèn',cost:{ore:8,charcoal:4},coins:60,rep:4}] as const;
export function shopLabel(offer:ShopOffer){return offer.kind==='gear'?GEAR[offer.id as GearId].name:offer.kind==='livestock'?offer.id==='chicken'?'Gà giống':'Lợn giống':RESOURCES[offer.id as ResourceId];}
/** Validate the whole purchase before deducting money or consuming capacity. */
export function buyVillageOffer(s:AdventureSession,service:VillageService,id:string){
 const o=SHOP_OFFERS[service]?.find(o=>o.id===id);if(!o)return 'Mặt hàng không thuộc quầy này.';
 const r=s.realm,key='village:'+s.survival.day+':'+service+':'+id;
 if((r.trades[key]??0)+o.amount>o.limit)return 'Quầy đã hết hạn mức hôm nay.';
 if(r.wallet<o.price)return 'Không đủ tiền.';
 if(o.kind==='resource'&&s.inventoryRoom(o.id)<o.amount)return 'Túi không đủ chỗ.';
 if(o.kind==='gear'&&(s.survival.gear.some(g=>g.id===o.id)||s.inventorySlotsUsed()>=s.survival.bagCapacity))return 'Đã có trang bị này hoặc túi đầy.';
 if(o.kind==='livestock'&&!s.husbandry.available(o.id==='chicken'?'animal_pheasant':'animal_boar'))return 'Xây chuồng phù hợp còn chỗ trước khi mua con giống.';
 if(o.kind==='resource')s.activeHomestead.add(s.supplies,o.id as ResourceId,o.amount);
 else if(o.kind==='gear'){const item=s.survival.grantCrafted(o.id as GearId,false)!;s.survival.gear.push(item);}
 else if(!s.husbandry.add(o.id==='chicken'?'animal_pheasant':'animal_boar',s.survival.day,true))return 'Chuồng không còn chỗ.';
 r.wallet-=o.price;r.trades[key]=(r.trades[key]??0)+o.amount;
 return o.kind==='livestock'?'Đã nhận con giống vào chuồng của bạn · nhớ nạp thức ăn và nước.':'Đã mua '+o.amount+' '+shopLabel(o)+'.';
}
export function turnInBounty(s:AdventureSession,id:string){const b=BOUNTIES.find(b=>b.id===id);if(!b)return 'Không tìm thấy đơn hàng.';const key='village:bounty:'+s.survival.day+':'+id;if(s.realm.quests.has(key))return 'Đã nhận thưởng đơn này hôm nay.';if(!s.activeHomestead.pay(s.supplies,b.cost))return 'Chưa đủ vật phẩm giao đơn.';s.realm.quests.add(key);s.realm.wallet+=b.coins;s.realm.reputation=Math.min(100,s.realm.reputation+b.rep);return 'Đã nhận '+b.coins+' đồng và '+b.rep+' uy tín.';}
