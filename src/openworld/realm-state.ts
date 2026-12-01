import {HomesteadState,RESOURCES,type HomesteadSnapshot,type Cost,type ResourceId}from './homestead.ts';
export type ResidentRole='woodcutter'|'miner'|'farmer'|'guard'|'artisan';
export const ROLE_NAMES:Record<ResidentRole,string>={woodcutter:'Tiều phu',miner:'Thợ mỏ',farmer:'Nông dân',guard:'Vệ binh',artisan:'Thợ thủ công'};
export interface Residence {id:string;label:string;x:number;y:number;z:number;owned:boolean;home:HomesteadState}
export interface Resident{id:string;name:string;role:ResidentRole}
export interface RealmSnapshot {townLayouts?:Record<string,number>;version:1;wallet:number;reputation:number;name:string;level:number;treasury:number;stock:Cost;residents:Resident[];houses:{id:string;label:string;x:number;y:number;z:number;owned:boolean;home:HomesteadSnapshot}[];current:string|null;returned:{x:number;z:number};lastDay:number;quests:string[];trades:Record<string,number>;nextId:number;log:string[]}
const idValid=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9:_-]{1,100}$/.test(id);
const count=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=1e8;
export class RealmState {
 townLayouts:Record<string,number>={};
 wallet=0;reputation=0;name='';level=0;treasury=0;stock:Cost={};residents:Resident[]=[];houses=new Map<string,Residence>();current:string|null=null;returned={x:0,z:0};lastDay=1;quests=new Set<string>();trades:Record<string,number>={};private nextId=2;log:string[]=[];
 get active(){return this.current?this.houses.get(this.current)??null:null;}
 get activeHome(){return this.active?.home??null;}
 get owned(){return [...this.houses.values()].filter(h=>h.owned);}
 ensureHouse(id:string,point:{x:number;y:number;z:number},tier:1|2|3,label:string,owned=false):Residence{
  let house=this.houses.get(id);if(house)return house;const home=new HomesteadState(id+':interior');home.tier=tier;home.blueprints.add('hut');if(tier>=2)home.blueprints.add('cabin');if(tier>=3)home.blueprints.add('stone_house');
  if(!owned){home.place('bed',-4,-3);home.place('chest',4,-3);home.place('workbench',-4,2);}
  house={id,label,...point,owned,home};this.houses.set(id,house);return house;
 }
 createOwned(point:{x:number;y:number;z:number}){return this.ensureHouse('owned:'+this.nextId++,point,1,'Nhà mới',true);}
 enter(id:string,from:{x:number;z:number}){const house=this.houses.get(id);if(!house)return null;this.returned={...from};this.current=id;house.home.enter();return house;}
 leave(){this.activeHome?.leave();this.current=null;return {...this.returned};}
 buyHouse(id:string):string{const h=this.houses.get(id);if(!h)return 'Không tìm thấy căn nhà.';if(h.owned)return 'Nhà này đã thuộc về bạn.';const price=h.home.tier*180;if(this.reputation<10)return 'Cần uy tín 10 với cư dân để mua nhà.';if(this.wallet<price)return 'Cần '+price+' đồng.';this.wallet-=price;h.owned=true;return 'Đã nhận quyền sở hữu '+h.label+'.';}
 establish(name:string,hasHouse:boolean,pay:(cost:Cost)=>boolean):string{if(this.level)return 'Lãnh địa đã được thành lập.';const text=name.trim().slice(0,32);if(!text)return 'Nhập tên lãnh địa.';if(!hasHouse)return 'Cần một căn nhà thuộc sở hữu trước.';if(!pay({wood:40,stone:30,plank:10,cord:6}))return 'Cần 40 gỗ, 30 đá, 10 ván, 6 dây.';this.name=text;this.level=1;return 'Đã thành lập '+text+'.';}
 upgrade(pay:(cost:Cost)=>boolean,originAwake=true):string{if(this.level===1&&!originAwake)return 'Hạt Khởi Nguyên cần thức dậy trước khi lãnh địa lên cấp 2.';if(!this.level)return 'Thành lập lãnh địa trước.';if(this.level>=5)return 'Đã đạt cấp Thành.';const next=this.level+1,people=[0,0,2,4,6,8][next];if(this.residents.length<people)return 'Cần '+people+' cư dân.';const price=next*100;if(this.treasury<price)return 'Ngân khố cần '+price+' đồng.';if(!pay({wood:next*30,stone:next*25,plank:next*8,ingot:next>2?next*3:0}))return 'Chưa đủ gỗ, đá, ván và sắt để mở rộng.';this.treasury-=price;this.level=next;return 'Lãnh địa lên cấp '+next+'.';}
 recruit(id:string,name:string,beds:number):string{if(this.residents.length>=40)return 'Lãnh địa đã có đủ 40 cư dân.';if(!this.level)return 'Cần thành lập lãnh địa.';if(this.residents.some(r=>r.id===id))return 'Người này đã gia nhập.';if(this.residents.length>=beds*2)return 'Cần thêm giường trong nhà để đón cư dân.';if(this.wallet<50)return 'Cần 50 đồng phí định cư.';this.wallet-=50;this.residents.push({id,name,role:'farmer'});return name+' đã gia nhập lãnh địa.';}
 assign(id:string,role:ResidentRole){const r=this.residents.find(r=>r.id===id);if(r&&Object.hasOwn(ROLE_NAMES,role))r.role=role;}
 transferMoney(amount:number,toTreasury:boolean):string{if(!count(amount)||!amount)return 'Số tiền không hợp lệ.';const source=toTreasury?this.wallet:this.treasury;if(source<amount)return 'Không đủ tiền.';this.wallet+=toTreasury?-amount:amount;this.treasury+=toTreasury?amount:-amount;return 'Đã chuyển '+amount+' đồng.';}
 advanceDay(day:number,hasWorkbench:boolean){if(day<=this.lastDay)return;const elapsed=Math.min(7,day-this.lastDay);this.lastDay=day;if(!this.level)return;for(let d=0;d<elapsed;d++){
  const need=Math.ceil(this.residents.length/2),food=(['cooked_mushroom','berry','food'] as ResourceId[]).find(id=>(this.stock[id]??0)>=need);if(need&&!food){this.log.unshift('Cư dân thiếu lương thực, ngừng làm việc trong ngày.');continue;}if(food)this.stock[food]=(this.stock[food]??0)-need;
  for(const r of this.residents){const add=(id:ResourceId,n:number)=>this.stock[id]=(this.stock[id]??0)+n;
   if(r.role==='woodcutter'){add('wood',5);add('branch',2);}else if(r.role==='miner'){add('stone',5);add('clay',1);}else if(r.role==='farmer'){add('berry',4);add('food',2);}else if(r.role==='guard')this.reputation=Math.min(100,this.reputation+1);else if(hasWorkbench&&(this.stock.wood??0)>=2&&(this.stock.fiber??0)>=3){this.stock.wood!-=2;this.stock.fiber!-=3;add('plank',2);add('cord',1);}
  }this.treasury+=this.residents.length*3;this.log.unshift('Ngày '+day+': cư dân đã làm việc; ngân khố +'+this.residents.length*3+'.');
 }this.log=this.log.slice(0,8);}
 snapshot():RealmSnapshot{return {townLayouts:{...this.townLayouts},version:1,wallet:this.wallet,reputation:this.reputation,name:this.name,level:this.level,treasury:this.treasury,stock:{...this.stock},residents:this.residents.map(r=>({...r})),houses:[...this.houses.values()].sort((a,b)=>Number(b.id===this.current)-Number(a.id===this.current)||Number(b.owned)-Number(a.owned)).slice(0,128).map(h=>({...h,home:{...h.home.snapshot(),extra:{}}})),current:this.current,returned:{...this.returned},lastDay:this.lastDay,quests:[...this.quests],trades:{...this.trades},nextId:this.nextId,log:[...this.log]};}
 static restore(value:unknown){const r=new RealmState(),s=value as RealmSnapshot;if(!s||s.version!==1)return r;if(s.townLayouts&&typeof s.townLayouts==='object')for(const [id,v]of Object.entries(s.townLayouts).slice(0,10000))if(/^town:(?:origin|-?\d+:-?\d+)$/.test(id)&&[1,2].includes(v))r.townLayouts[id]=v;
  if(count(s.wallet))r.wallet=s.wallet;if(count(s.treasury))r.treasury=s.treasury;if(Number.isFinite(s.reputation))r.reputation=Math.max(0,Math.min(100,s.reputation));if(typeof s.name==='string')r.name=s.name.slice(0,32);if(Number.isInteger(s.level)&&s.level>=0&&s.level<=5)r.level=s.level;if(count(s.lastDay))r.lastDay=Math.max(1,s.lastDay);if(count(s.nextId))r.nextId=Math.max(2,s.nextId);
  if(s.stock&&typeof s.stock==='object')for(const [id,n]of Object.entries(s.stock))if(Object.hasOwn(RESOURCES,id)&&count(n))r.stock[id as ResourceId]=n;
  if(Array.isArray(s.houses))for(const h of [...s.houses].sort((a,b)=>Number(b?.id===s.current)-Number(a?.id===s.current)||Number(b?.owned)-Number(a?.owned)).slice(0,128))if(h&&idValid(h.id)&&typeof h.label==='string'&&[h.x,h.y,h.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)){const home=HomesteadState.restore(h.home,true,h.id+':interior');home.space='outside';r.houses.set(h.id,{id:h.id,label:h.label.slice(0,60),x:h.x,y:h.y,z:h.z,owned:h.owned===true,home});}
  for(const id of r.houses.keys())if(/^owned:\d+$/.test(id))r.nextId=Math.max(r.nextId,Number(id.slice(6))+1);
  if(Array.isArray(s.residents))for(const n of s.residents.slice(0,40))if(n&&idValid(n.id)&&typeof n.name==='string'&&Object.hasOwn(ROLE_NAMES,n.role)&&!r.residents.some(v=>v.id===n.id))r.residents.push({id:n.id,name:n.name.slice(0,50),role:n.role});
  if(s.current&&r.houses.has(s.current)&&[s.returned?.x,s.returned?.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)){r.current=s.current;r.returned={...s.returned};r.activeHome!.space='home';}
  if(Array.isArray(s.quests))for(const id of s.quests.slice(0,10000))if(idValid(id))r.quests.add(id);if(s.trades&&typeof s.trades==='object')for(const [id,n]of Object.entries(s.trades).slice(0,10000))if(idValid(id)&&count(n))r.trades[id]=n;if(Array.isArray(s.log))r.log=s.log.filter(v=>typeof v==='string').slice(0,8).map(v=>v.slice(0,150));return r;
 }
}
