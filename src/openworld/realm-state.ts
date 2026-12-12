import {structureCondition,type StructureCondition} from './structure-condition.ts';
import {residentCanWork,treatResident,restoreResidentCondition,type ResidentCondition} from './town-clinic.ts';
import {StockLedger} from './stock-ledger.ts';
import {FoodStorage,type FoodAgeSnapshot} from './food-storage.ts';
import {TownMarket} from './town-market.ts';
import {TownMeals} from './town-meals.ts';
import {rotationQuarter} from './construction.ts';
import {Farming} from './farming.ts';
import {GEAR,type GearItem} from './survival.ts';
import {HomesteadState,RESOURCES,type HomesteadSnapshot,type Cost,type ResourceId}from './homestead.ts';
export type ResidentRole='builder'|'processor'|'rancher'|'woodcutter'|'miner'|'farmer'|'guard'|'artisan'|'ley_keeper';
export const LEY_KEEPER_ID='npc:moc_linh_keeper';
export const ROLE_NAMES:Record<ResidentRole,string>={builder:'Thợ xây',processor:'Thợ chế biến',rancher:'Người chăn nuôi',woodcutter:'Tiều phu',miner:'Thợ mỏ',farmer:'Nông dân',guard:'Vệ binh',artisan:'Thợ thủ công',ley_keeper:'Người Chăm Mạch'};
export interface Residence extends StructureCondition {purpose?:'residents'|'cellar';rotation?:number;id:string;label:string;x:number;y:number;z:number;owned:boolean;home:HomesteadState}
export interface Resident extends ResidentCondition{id:string;name:string;role:ResidentRole;home?:string}
export interface RealmSnapshot {clinicHour?:number;stockLedger?:ReturnType<StockLedger['snapshot']>;foodAge?:FoodAgeSnapshot;cellarVisit?:{parent:string|null;x:number;z:number}|null;market?:ReturnType<TownMarket['snapshot']>;meals?:ReturnType<TownMeals['snapshot']>;farmWorkHour?:number;gearStorage?:GearItem[];livestock?:{chicken:number;pig:number};townLayouts?:Record<string,number>;version:1;wallet:number;reputation:number;name:string;level:number;treasury:number;stock:Cost;residents:Resident[];houses:{condition?:number;weatherWearDay?:number;purpose?:'residents'|'cellar';rotation?:number;id:string;label:string;x:number;y:number;z:number;owned:boolean;home:HomesteadSnapshot}[];current:string|null;returned:{x:number;z:number};lastDay:number;quests:string[];trades:Record<string,number>;nextId:number;log:string[]}
const idValid=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9:_-]{1,100}$/.test(id);
const count=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=1e8;
export class RealmState {
 readonly stockLedger=new StockLedger();
 readonly foodStorage=new FoodStorage((id,delta)=>this.stockLedger.record(id,delta));
 get stock(){return this.foodStorage.stock;}
 set stock(value:Cost){this.foodStorage.replace(value);}
 readonly market=new TownMarket();
 readonly meals=new TownMeals();
 cellarVisit:{parent:string|null;x:number;z:number}|null=null;
 clinicHour=-1;
 advanceClinic(day:number,hour:number,available:boolean){const now=(day-1)*24+Math.floor(hour);if(now<=this.clinicHour)return;this.clinicHour=now;if(hour<6||hour>=18)return;for(const r of this.residents){if((r.stamina??100)<100)r.stamina=Math.min(100,(r.stamina??100)+15);if(!r.poisoned&&(r.health??100)<100)r.health=Math.min(100,(r.health??100)+2);}if(!available)return;this.stockLedger.setDay(day);for(const r of this.residents)treatResident(r,this.stock);}
 farmWorkHour=-1;
 gearStorage:GearItem[]=[];livestock={chicken:0,pig:0};townLayouts:Record<string,number>={};
 wallet=0;reputation=0;name='';level=0;treasury=0;residents:Resident[]=[];houses=new Map<string,Residence>();current:string|null=null;returned={x:0,z:0};lastDay=1;quests=new Set<string>();trades:Record<string,number>={};private nextId=2;log:string[]=[];
 get active(){return this.current?this.houses.get(this.current)??null:null;}
 get activeHome(){return this.active?.home??null;}
 get owned(){return [...this.houses.values()].filter(h=>h.owned&&h.purpose!=='cellar');}
 ensureHouse(id:string,point:{x:number;y:number;z:number;rotation?:number},tier:1|2|3|4,label:string,owned=false):Residence{
  let house=this.houses.get(id);if(house)return house;const home=new HomesteadState(id+':interior');home.tier=tier;home.blueprints.add('hut');if(tier>=2)home.blueprints.add('cabin');if(tier>=3)home.blueprints.add('stone_house');if(tier>=4)home.blueprints.add('manor_house');
  if(!owned){home.place('bed',-4,-3);home.place('chest',4,-3);home.place('workbench',-4,2);}
  house={id,label,x:point.x,y:point.y,z:point.z,...(point.rotation!==undefined?{rotation:rotationQuarter(point.rotation)}:{}),owned,home};this.houses.set(id,house);return house;
 }
 ensureResidentHome(id:string,point:{x:number;y:number;z:number;rotation?:number}){let h=this.houses.get(id);if(!h){h=this.ensureHouse(id,point,1,'Nhà dân',false);h.home.interior.objects=[];h.home.residentDwelling=true;for(const x of [-5,5])for(const z of [-4,0])h.home.place('bed',x,z);h.home.place('chest',0,-4);h.home.place('barrel',0,1);}h.purpose='residents';h.owned=false;h.home.residentDwelling=true;h.x=point.x;h.y=point.y;h.z=point.z;h.rotation=rotationQuarter(point.rotation);return h;}
 enterCellar(parent:string|null,point:{x:number;y:number;z:number},from:{x:number;z:number}){const id='cellar:'+(parent??'home:1');let h=this.houses.get(id);if(!h){h=this.ensureHouse(id,point,4,'Hầm bảo quản',true);h.purpose='cellar';h.home.cellarRoom=true;}h.home.cellarRoom=true;this.cellarVisit={parent,x:from.x,z:from.z};this.activeHome?.leave();this.current=id;h.home.enter();return {x:h.home.local[0],z:h.home.local[1]};}
 leaveCellar(){if(this.active?.purpose!=='cellar'||!this.cellarVisit)return null;const visit=this.cellarVisit;this.activeHome?.leave();this.current=visit.parent&&this.houses.has(visit.parent)?visit.parent:null;if(this.activeHome)this.activeHome.space='home';this.cellarVisit=null;return {x:visit.x,z:visit.z};}
 createOwned(point:{x:number;y:number;z:number;rotation?:number}){return this.ensureHouse('owned:'+this.nextId++,point,1,'Nhà mới',true);}
 rememberHouseFacing(id:string,rotation:number){const h=this.houses.get(id);if(h&&(!h.owned&&this.current!==id||h.rotation===undefined))h.rotation=rotationQuarter(rotation);}
 updatePublicExterior(id:string,point:{x:number;y:number;z:number;rotation?:number},tier:1|2|3|4){const h=this.houses.get(id);if(h&&!h.owned&&this.current!==id){h.x=point.x;h.y=point.y;h.z=point.z;h.home.tier=tier;}return h;}
 enter(id:string,from:{x:number;z:number}){const house=this.houses.get(id);if(!house)return null;this.returned={...from};this.current=id;house.home.enter();return house;}
 leave(){this.activeHome?.leave();this.current=null;this.cellarVisit=null;return {...this.returned};}
 buyHouse(id:string):string{const h=this.houses.get(id);if(!h)return 'Không tìm thấy căn nhà.';if(h.purpose==='residents'||h.purpose==='cellar')return 'Nhà này dành cho cư dân, không bán làm nhà chính.';if(h.owned)return 'Nhà này đã thuộc về bạn.';const price=h.home.tier*180;if(this.reputation<10)return 'Cần uy tín 10 với cư dân để mua nhà.';if(this.wallet<price)return 'Cần '+price+' đồng.';this.wallet-=price;h.owned=true;return 'Đã nhận quyền sở hữu '+h.label+'.';}
 establish(name:string,hasHouse:boolean,pay:(cost:Cost)=>boolean):string{if(this.level)return 'Lãnh địa đã được thành lập.';const text=name.trim().slice(0,32);if(!text)return 'Nhập tên lãnh địa.';if(!hasHouse)return 'Cần một căn nhà thuộc sở hữu trước.';if(!pay({wood:40,stone:30,plank:10,cord:6}))return 'Cần 40 gỗ, 30 đá, 10 ván, 6 dây.';this.name=text;this.level=1;return 'Đã thành lập '+text+'.';}
 upgrade(pay:(cost:Cost)=>boolean,originPlanted=true):string{if(this.level===1&&!originPlanted)return 'Cần gieo Hạt Khởi Nguyên trước khi lãnh địa lên cấp 2.';if(!this.level)return 'Thành lập lãnh địa trước.';if(this.level>=5)return 'Đã đạt cấp Thành.';const next=this.level+1,people=[0,0,2,4,6,8][next];if(this.residents.length<people)return 'Cần '+people+' cư dân.';const price=next*100;if(this.treasury<price)return 'Ngân khố cần '+price+' đồng.';if(!pay({wood:next*30,stone:next*25,plank:next*8,ingot:next>2?next*3:0}))return 'Chưa đủ gỗ, đá, ván và sắt để mở rộng.';this.treasury-=price;this.level=next;return 'Lãnh địa lên cấp '+next+'.';}
 recruit(id:string,name:string,beds:number):string{if(this.residents.length>=40)return 'Lãnh địa đã có đủ 40 cư dân.';if(!this.level)return 'Cần thành lập lãnh địa.';if(this.residents.some(r=>r.id===id))return 'Người này đã gia nhập.';if(this.residents.length>=beds)return 'Cần thêm giường trong nhà để đón cư dân.';if(this.wallet<50)return 'Cần 50 đồng phí định cư.';this.wallet-=50;this.residents.push({id,name,role:id===LEY_KEEPER_ID?'ley_keeper':'farmer'});return name+' đã gia nhập lãnh địa.';}
 assign(id:string,role:ResidentRole){const r=this.residents.find(r=>r.id===id);if(r&&Object.hasOwn(ROLE_NAMES,role)&&(role!=='ley_keeper'||id===LEY_KEEPER_ID))r.role=role;}
 transferMoney(amount:number,toTreasury:boolean):string{if(!count(amount)||!amount)return 'Số tiền không hợp lệ.';const source=toTreasury?this.wallet:this.treasury;if(source<amount)return 'Không đủ tiền.';this.wallet+=toTreasury?-amount:amount;this.treasury+=toTreasury?amount:-amount;return 'Đã chuyển '+amount+' đồng.';}
 advanceDay(day:number,hasWorkbench:boolean,onLeyCare:()=>void=()=>{},managedFarmPlots=0,managedMeals=false){this.stockLedger.setDay(day);if(day<=this.lastDay)return;const elapsed=Math.min(7,day-this.lastDay);this.lastDay=day;if(!this.level)return;for(let d=0;d<elapsed;d++){
  if(managedMeals&&!this.meals.workAllowed(day)){this.farmNotice(day,'food','Thiếu bữa tối hôm trước · cư dân tạm ngừng sản xuất.');continue;}
  const need=managedMeals?0:Math.ceil(this.residents.length/2),foods=['wheat_bread','dry_mushroom','wild_apple','cooked_mushroom','berry','food'] as ResourceId[];
  if(foods.reduce((sum,id)=>sum+(this.stock[id]??0),0)<need){this.farmNotice(day,'food','Cư dân thiếu lương thực, ngừng làm việc trong ngày.');continue;}
  let remaining=need;for(const id of foods){const n=Math.min(remaining,this.stock[id]??0);if(n)this.stock[id]=(this.stock[id]??0)-n;remaining-=n;}

  for(const r of this.residents){const add=(id:ResourceId,n:number)=>this.stock[id]=(this.stock[id]??0)+n;
   if(r.role==='woodcutter'){add('wood',5);add('branch',2);}else if(r.role==='miner'){add('stone',5);add('clay',1);}else if(r.role==='farmer'&&!managedFarmPlots){this.farmNotice(day,'farm-only','Nông dân chỉ thu sản phẩm từ luống được giao; đánh dấu đất và bổ sung hạt giống vào kho.');}else if(r.role==='guard')this.reputation=Math.min(100,this.reputation+1);else if(r.role==='ley_keeper')onLeyCare();else if(r.role==='artisan'&&hasWorkbench&&(this.stock.wood??0)>=2&&(this.stock.fiber??0)>=3){this.stock.wood!-=2;this.stock.fiber!-=3;add('plank',2);add('cord',1);}
  }this.treasury+=this.residents.length*3;this.log.unshift('Ngày '+day+': cư dân đã làm việc; ngân khố +'+this.residents.length*3+'.');
 }this.log=this.log.slice(0,8);}
 farmWork(day:number,hour:number,farm:Farming,worldSeed:number,efficiency=1,villageId='player-village',canTill?:(p:import('./farming.ts').FarmPlot)=>boolean){
  const now=(day-1)*24+Math.floor(hour);if(now<=this.farmWorkHour)return;
  const start=this.farmWorkHour<0?now:Math.max(this.farmWorkHour+1,now-24*7);this.farmWorkHour=now;
  if(!this.level)return;const workers=this.residents.filter(r=>residentCanWork(r)&&r.role==='farmer');
  for(let tick=start;tick<=now;tick++){
   const h=tick%24,d=Math.floor(tick/24)+1;if(h<8||h>=17)continue;this.stockLedger.setDay(d);
   const plots=[...farm.plots.values()].filter(p=>p.owner==='village'&&p.villageId===villageId).sort((a,b)=>a.id.localeCompare(b.id));
   const take=(id:ResourceId)=>{if((this.stock[id]??0)<1)return false;this.stock[id]!--;return true;};
   const payPlant=(cost:Cost)=>{if(Object.entries(cost).some(([id,n])=>(this.stock[id as ResourceId]??0)<n!))return false;for(const [id,n]of Object.entries(cost))this.stock[id as ResourceId]=(this.stock[id as ResourceId]??0)-n!;return true;};
   for(let action=0;action<(efficiency>1&&tick%5===0?2:1);action++)for(let i=0;i<workers.length;i++){
    const managed=plots.filter((_,j)=>j%workers.length===i),ripe=managed.find(p=>p.seed&&!p.withered&&p.growth>=1);
    
    if(ripe){const seed=ripe.seed!,drops=farm.harvest(ripe,worldSeed);if(drops)for(const [id,n]of Object.entries(drops))this.stock[id as ResourceId]=(this.stock[id as ResourceId]??0)+(n??0);
      // Flowers are offerings rather than returned seed; fruit replanting requires a separate player choice.
      if(!ripe.seed&&seed!=='blue_bell')farm.plant(ripe,seed,payPlant);continue;}
    const pendingPlots=managed.filter(p=>p.pendingTill),pending=pendingPlots.find(p=>!canTill||canTill(p));if(pending){pending.pendingTill=false;continue;}if(pendingPlots.length)this.farmNotice(d,'farm-land','Ô ruộng đang chờ xới bị chặn hoặc địa hình không còn phù hợp; nông dân tiếp tục chăm các luống khác.');
    const dry=managed.filter(p=>p.seed&&!p.withered&&p.water<.5).sort((a,b)=>a.water-b.water)[0];
    if(dry){if(take('clean_water')){farm.water(dry);dry.lastVillageWaterDay=d;dry.lastVillageWaterHour=h;}else this.farmNotice(d,'water','Kho làng thiếu nước sạch để tưới ruộng.');continue;}
    const hungry=managed.find(p=>p.seed&&!p.withered&&!p.fertilized&&p.growth>=.4&&p.growth<=.7);
    if(hungry&&((this.stock.rich_compost??0)>0||(this.stock.compost??0)>0)){const rich=(this.stock.rich_compost??0)>0;take(rich?'rich_compost':'compost');farm.fertilize(hungry,rich?'rich':'normal');continue;}
    const empty=managed.find(p=>!p.seed&&p.preferredSeed&&p.preferredSeed!=='blue_bell'&&p.preferredSeed!=='apple_seed');
    if(empty&&!empty.fertilized&&((this.stock.rich_compost??0)>0||(this.stock.compost??0)>0)){const rich=(this.stock.rich_compost??0)>0;take(rich?'rich_compost':'compost');farm.fertilize(empty,rich?'rich':'normal');continue;}
    if(empty&&empty.preferredSeed&&!farm.plant(empty,empty.preferredSeed,payPlant))this.farmNotice(d,'farm-seed','Kho thiếu giống hoặc vật tư để gieo lại ruộng.');
   }
  }
  this.stockLedger.setDay(day);
 }
 farmNotice(day:number,key:string,message:string){const prefix='Ngày '+day+' ['+key+']: ';if(this.log.some(v=>v.startsWith(prefix)))return;this.log.unshift(prefix+message);this.log=this.log.slice(0,8);}
 snapshot():RealmSnapshot{return {clinicHour:this.clinicHour,stockLedger:this.stockLedger.snapshot(),foodAge:this.foodStorage.snapshot(),cellarVisit:this.cellarVisit?{...this.cellarVisit}:null,market:this.market.snapshot(),meals:this.meals.snapshot(),farmWorkHour:this.farmWorkHour,gearStorage:this.gearStorage.map(g=>({...g})),livestock:{...this.livestock},townLayouts:{...this.townLayouts},version:1,wallet:this.wallet,reputation:this.reputation,name:this.name,level:this.level,treasury:this.treasury,stock:{...this.stock},residents:this.residents.map(r=>({...r})),houses:[...this.houses.values()].sort((a,b)=>Number(b.id===this.current)-Number(a.id===this.current)||Number(b.owned)-Number(a.owned)||Number(b.purpose==='residents')-Number(a.purpose==='residents')).slice(0,512).map(h=>({...h,home:{...h.home.snapshot(),extra:{}}})),current:this.current,returned:{...this.returned},lastDay:this.lastDay,quests:[...this.quests],trades:{...this.trades},nextId:this.nextId,log:[...this.log]};}
 static restore(value:unknown){const r=new RealmState(),s=value as RealmSnapshot;if(!s||s.version!==1)return r;if(Number.isSafeInteger(s.clinicHour)&&s.clinicHour!>=0)r.clinicHour=s.clinicHour!;r.market.restore(s.market);r.meals.restore(s.meals);if(Number.isSafeInteger(s.farmWorkHour)&&s.farmWorkHour!>=0)r.farmWorkHour=s.farmWorkHour!;if(Array.isArray(s.gearStorage))for(const g of s.gearStorage.slice(0,50))if(g&&/^gear-\d+$/.test(g.uid)&&Object.hasOwn(GEAR,g.id)&&Number.isFinite(g.durability)&&g.durability>=0&&g.durability<=GEAR[g.id].durability&&!r.gearStorage.some(a=>a.uid===g.uid))r.gearStorage.push({uid:g.uid,id:g.id,durability:g.durability});if(s.livestock)for(const kind of ['chicken','pig']as const){const n=s.livestock[kind];if(Number.isSafeInteger(n)&&n>=0)r.livestock[kind]=Math.min(24-r.livestock.chicken,n); }if(s.townLayouts&&typeof s.townLayouts==='object')for(const [id,v]of Object.entries(s.townLayouts).slice(0,10000))if(/^town:(?:origin|-?\d+:-?\d+)$/.test(id)&&[1,2,3].includes(v))r.townLayouts[id]=v;
  if(count(s.wallet))r.wallet=s.wallet;if(count(s.treasury))r.treasury=s.treasury;if(Number.isFinite(s.reputation))r.reputation=Math.max(0,Math.min(100,s.reputation));if(typeof s.name==='string')r.name=s.name.slice(0,32);if(Number.isInteger(s.level)&&s.level>=0&&s.level<=5)r.level=s.level;if(count(s.lastDay))r.lastDay=Math.max(1,s.lastDay);if(count(s.nextId))r.nextId=Math.max(2,s.nextId);
  if(s.stock&&typeof s.stock==='object')for(const [id,n]of Object.entries(s.stock))if(Object.hasOwn(RESOURCES,id)&&count(n))r.stock[id as ResourceId]=n;
  r.foodStorage.restore(s.foodAge);r.stockLedger.restore(s.stockLedger);
  if(Array.isArray(s.houses))for(const h of [...s.houses].sort((a,b)=>Number(b?.id===s.current)-Number(a?.id===s.current)||Number(b?.owned)-Number(a?.owned)||Number(b?.purpose==='residents')-Number(a?.purpose==='residents')).slice(0,512))if(h&&idValid(h.id)&&typeof h.label==='string'&&[h.x,h.y,h.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)){const home=HomesteadState.restore(h.home,true,h.id+':interior');home.space='outside';home.residentDwelling=h.purpose==='residents';home.cellarRoom=h.purpose==='cellar';r.houses.set(h.id,{...(h.condition!==undefined?{condition:structureCondition(h)}:{}),...(Number.isSafeInteger(h.weatherWearDay)&&h.weatherWearDay!>=0?{weatherWearDay:h.weatherWearDay}:{}),...(h.purpose==='residents'?{purpose:'residents'}:h.purpose==='cellar'?{purpose:'cellar'}:{}),id:h.id,label:h.label.slice(0,60),x:h.x,y:h.y,z:h.z,owned:h.owned===true,home,...(h.rotation!==undefined?{rotation:rotationQuarter(h.rotation)}:{})});}
  for(const id of r.houses.keys())if(/^owned:\d+$/.test(id))r.nextId=Math.max(r.nextId,Number(id.slice(6))+1);
  if(Array.isArray(s.residents))for(const n of s.residents.slice(0,40))if(n&&idValid(n.id)&&typeof n.name==='string'&&Object.hasOwn(ROLE_NAMES,n.role)&&!r.residents.some(v=>v.id===n.id))r.residents.push({...restoreResidentCondition(n),id:n.id,name:n.name.slice(0,50),role:n.role,...(idValid(n.home)?{home:n.home}:{})});
  if(s.cellarVisit&&(s.cellarVisit.parent===null||idValid(s.cellarVisit.parent)&&r.houses.has(s.cellarVisit.parent))&&[s.cellarVisit.x,s.cellarVisit.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6))r.cellarVisit={...s.cellarVisit};
  if(s.current&&r.houses.has(s.current)&&[s.returned?.x,s.returned?.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)){r.current=s.current;r.returned={...s.returned};r.activeHome!.space='home';}
  if(Array.isArray(s.quests))for(const id of s.quests.slice(0,10000))if(idValid(id))r.quests.add(id);if(s.trades&&typeof s.trades==='object')for(const [id,n]of Object.entries(s.trades).slice(0,10000))if(idValid(id)&&count(n))r.trades[id]=n;if(Array.isArray(s.log))r.log=s.log.filter(v=>typeof v==='string').slice(0,8).map(v=>v.slice(0,150));if(r.active?.purpose==='cellar'&&!r.cellarVisit){const parent=r.active.id.slice(7),house=r.houses.get(parent);r.cellarVisit={parent:house?.id??null,x:house?house.home.layout.width/2-4:16,z:house?house.home.layout.depth/2-4:11};}
  if(!s.meals){r.meals.lastDay=Math.max(0,r.lastDay-1);r.meals.needed=r.meals.fed=Math.ceil(r.residents.length/2);}
  return r;
 }
}
