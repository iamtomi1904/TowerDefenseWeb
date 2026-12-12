export const WELL_VOICES=[
  '…triều lên rồi, bạc phủ đá…',
  '…người khổng lồ trở mình trong giấc ngủ…',
  '…lửa không tắt dưới cát đỏ…',
  '…băng nhớ mọi thứ…',
  '…rễ đang mục, chúng ta không giữ được lâu…',
  '…sao rơi lần nữa khi trăng tròn…',
  '…trả lại tên cho ta…'
] as const;
import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
export {MagicState,moonPhase,MOON_NAMES} from './magic.ts';
export const OPENING_QUESTS=[
 {id:'main:01_ember',title:'Tàn Lửa Cuối Cùng',text:'G cạnh Đèn Hiệu: đọc bia Ấn Văn rồi chạm Tàn Lửa.',target:'L01',deps:[]},
 {id:'main:02_village',title:'Khói Bếp Bên Sông',text:'Đến Bến Lau phía tây; G cạnh Già Lau để hỏi chuyện.',target:'L03',deps:['main:01_ember']},
 {id:'main:03_roof',title:'Mái Nhà Đầu Tiên',text:'Dựng hoặc sở hữu một căn nhà. Bạn được tự chọn nơi ở.',target:'L04',deps:['main:02_village']},
 {id:'main:04_spirits',title:'Tiếng Chuông Mộc Linh',text:'Theo ba ma trơi ở Hốc Mộc Linh; nhớ màu và đáp lại ba giai điệu.',target:'L17',deps:['main:03_roof']},
 {id:'main:05_circle',title:'Vòng Đá Câm Lặng',text:'Đánh nhẹ bảy menhir theo bích họa Hang Rễ Cổ.',target:'L06',deps:['main:04_spirits']},
 {id:'main:06_shards',title:'Ba Mảnh Ấn',text:'Tìm mảnh ở Tháp Canh, Hồ Gương Trăng, Hang Tinh Thạch; tự chọn thứ tự.',target:'L07',deps:['main:04_spirits']},
 {id:'main:07_charter',title:'Hiến Chương Làng',text:'Lập lãnh địa, có hai cư dân, dựng Trụ Ấn; hiểu Mầm cùng một ấn khác.',target:'L04',deps:['main:04_spirits']},
 {id:'main:08_rot',title:'Nhựa Đen Dưới Đầm',text:'Thanh tẩy ba cột ở Đền Chìm, hạ Vua Slime Mục, nhận mặt nạ trắng.',target:'L13b',deps:['main:04_spirits']},
 {id:'main:09_dream',title:'Giấc Mơ Rễ',text:'Đặt ba Mảnh Ấn vào bàn đá trong đêm trăng tròn; bước qua ký ức.',target:'L06',deps:['main:05_circle','main:06_shards']},
 {id:'main:10_heart',title:'Trái Tim Rừng',text:'Thắp ba Đèn Rễ bằng Ánh Lam để gỡ khiên Thủ Hộ Rễ; đánh thức Cây Mẹ.',target:'L15',deps:['main:09_dream']},
 {id:'main:11_second_light',title:'Đèn Hiệu Thứ Hai',text:'Trồng Hạt Khởi Nguyên ở làng, Gọi Mầm ba ngày khác nhau; chờ đêm.',target:'L04',deps:['main:10_heart','main:07_charter']}
] as const;
export type QuestId=typeof OPENING_QUESTS[number]['id'];
export const SIDE_QUESTS=[
 {id:'side:hunter_lost',title:'Dấu Chân Không Về',target:'L10',text:'Theo dấu vết đến Đồi Sói, cứu Khải.'},
 {id:'side:alpha_wolf',title:'Tiếng Hú Bạch Mao',target:'L14',text:'Hạ Sói Bạch Mao trong đêm trăng tròn.'},
 {id:'side:herbs',title:'Thuốc Cho Bà Mơ',target:'L03',text:'Giao 5 Hoa Lam Tinh và 3 bạc hà cho Bà Mơ.'},
 {id:'side:moon_lotus',title:'Sen Nở Lúc Trăng Lên',target:'L08',text:'Hái Sen Trăng lúc 22:00–02:00.'},
 {id:'side:fisher',title:'Ông Lão Và Con Lươn',target:'L03',text:'Giao 5 cá chép và 1 cá trê cho Lão Chài.'},
 {id:'side:beaver_dam',title:'Đập Hải Ly',target:'L09',text:'Tìm đập nhánh sông; chọn giữ dòng tự nhiên hoặc khơi lối vào hang.'},
 {id:'side:tower_diary',title:'Nhật Ký Lính Gác',target:'L07',text:'Ghép bốn trang nhật ký từ những tàn tích khác nhau.'},
 {id:'side:fireflies',title:'Đom Đóm Thắp Đường',target:'L05',text:'Bắt 10 đom đóm trong đêm trời quang.'},
 {id:'side:bridge',title:'Nối Lại Hai Bờ',target:'L09',text:'Góp 20 đá và 10 ván sửa Cầu Đá Cổ.'},
 {id:'side:smith',title:'Lò Rèn Nguội',target:'L03',text:'Giao 10 quặng sắt và 5 than cho Đồng.'},
 {id:'side:whisper',title:'Lời Thì Thầm',target:'L18',text:'Nghe bảy lời thì thầm, mỗi đêm một câu.'},
 {id:'side:petrified',title:'Những Người Hóa Mộc',target:'L19',text:'Tưới Nhựa Lam cho năm cây người.'},
 {id:'side:floating',title:'Đá Biết Bay',target:'L20',text:'Đánh đá cộng hưởng ở đầu lối để hạ ba bậc đá trong 10 giây. Nhảy qua bảy bậc theo nhịp gió.'},
 {id:'side:moongate',title:'Cổng Của Trăng',target:'L21',text:'Ghi ba chòm sao trong ba đêm khác nhau.'}
] as const;
export type SideQuestId=typeof SIDE_QUESTS[number]['id'];
const EVENTS=['stele','ember','elder','roof','knock','spirits','circle','charter','rot','dream','heart','second_light','mural','hunter','alpha_wolf','herbs','moon_lotus','fisher','beaver_dam','fireflies','bridge','smith','floating'] as const;
export type StoryEvent=typeof EVENTS[number];
export interface OriginPlant{x:number;z:number;plantedDay:number;wateredDays:number[];awake:boolean}
export interface DreamState{active:boolean;remaining:number;visited:number[];local:[number,number];returned:[number,number]}
export interface StorySave{version:1;events:StoryEvent[];completed:QuestId[];discovered:string[];migrated:boolean;sideDone?:SideQuestId[];shards?:number[];hints?:string[];journalPages?:string[];whispers?:number[];whisperDay?:number;petrified?:number[];constellationDays?:number[];fireflies?:number;recipes?:string[];leyBalance?:number;balanceDay?:number;offeringDay?:number;offerings?:number;plant?:OriginPlant|null;dream?:DreamState;knockDay?:number;ghostSeen?:boolean}
const integer=(n:unknown,max=1e8)=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max;
export class StoryQuests{
 readonly events=new Set<StoryEvent>();readonly completed=new Set<QuestId>();readonly sideDone=new Set<SideQuestId>();readonly discovered=new Set<string>();readonly shards=new Set<number>();readonly hints=new Set<string>();readonly recipes=new Set<string>();readonly journalPages=new Set<string>();readonly whispers=new Set<number>();readonly petrified=new Set<number>();readonly constellationDays=new Set<number>();
 migrated=false;fireflies=0;ghostSeen=false;leyBalance=50;balanceDay=1;offeringDay=0;offerings=0;whisperDay=0;knockDay=0;plant:OriginPlant|null=null;
 dream:DreamState={active:false,remaining:0,visited:[],local:[0,0],returned:[0,0]};
 get hasEmber(){return this.completed.has('main:01_ember');}
 get available(){return OPENING_QUESTS.filter(q=>!this.completed.has(q.id)&&q.deps.every(id=>this.completed.has(id as QuestId)));}
 get current(){return this.available[0];}
 mark(event:StoryEvent){const fresh=!this.events.has(event);this.events.add(event);return fresh;}
 discover(x:number,z:number){const found=HANDCRAFTED_SITES.filter(s=>!this.discovered.has(s.id)&&Math.hypot(s.x-x,s.z-z)<=s.areaRadius);for(const s of found)this.discovered.add(s.id);return found;}
 private condition(id:QuestId){if(id==='main:01_ember')return this.events.has('stele')&&this.events.has('ember');if(id==='main:06_shards')return this.shards.size===3;return this.events.has(({'main:02_village':'elder','main:03_roof':'roof','main:04_spirits':'spirits','main:05_circle':'circle','main:07_charter':'charter','main:08_rot':'rot','main:09_dream':'dream','main:10_heart':'heart','main:11_second_light':'second_light'} as const)[id]);}
 reconcile(tutorialDone:boolean,ownsHouse:boolean,reward:(id:QuestId)=>void){if(ownsHouse)this.mark('roof');if(!tutorialDone)return [];const added:QuestId[]=[];let changed=true;while(changed){changed=false;for(const q of this.available)if(this.condition(q.id)){this.completed.add(q.id);reward(q.id);added.push(q.id);changed=true;}}return added;}
 finishSide(id:SideQuestId,reward:()=>void){if(this.sideDone.has(id))return false;this.sideDone.add(id);reward();return true;}
 changeBalance(amount:number){if(Number.isFinite(amount))this.leyBalance=Math.max(0,Math.min(100,this.leyBalance+amount));}
 advanceDays(day:number,woodcutters:number,miners:number,farmers:number,blackSap:number){if(!integer(day)||day<=this.balanceDay)return;const days=day-this.balanceDay;this.balanceDay=day;this.changeBalance(days*(farmers-woodcutters-miners-(blackSap>10?1:0)));}
 offerCrystal(day:number,pay:()=>boolean){if(this.offeringDay!==day){this.offeringDay=day;this.offerings=0;}if(this.offerings>=3||!pay())return false;this.offerings++;this.changeBalance(2);return true;}
 addShard(n:number){if(![1,2,3].includes(n)||this.shards.has(n))return false;this.shards.add(n);return true;}
 nextWhisper(){
   return WELL_VOICES.findIndex((_,i)=>!this.whispers.has(i)&&(i<6||this.completed.has('main:09_dream')));
 }
 hearWhisper(day:number){
   const i=this.nextWhisper();
   if(day===this.whisperDay||i<0)return -1;
   this.whisperDay=day;this.whispers.add(i);return i;
 }
 waterOrigin(day:number){if(!this.plant||this.plant.awake||this.plant.wateredDays.includes(day))return false;this.plant.wateredDays.push(day);return true;}
 snapshot():StorySave{return {version:1,events:[...this.events],completed:[...this.completed],discovered:[...this.discovered],migrated:this.migrated,sideDone:[...this.sideDone],shards:[...this.shards],hints:[...this.hints],journalPages:[...this.journalPages],whispers:[...this.whispers],whisperDay:this.whisperDay,petrified:[...this.petrified],constellationDays:[...this.constellationDays],fireflies:this.fireflies,ghostSeen:this.ghostSeen,recipes:[...this.recipes],leyBalance:this.leyBalance,balanceDay:this.balanceDay,offeringDay:this.offeringDay,offerings:this.offerings,plant:this.plant?{...this.plant,wateredDays:[...this.plant.wateredDays]}:null,dream:{...this.dream,visited:[...this.dream.visited],local:[...this.dream.local],returned:[...this.dream.returned]},knockDay:this.knockDay};}
 restore(value:unknown){const s=value as StorySave;if(s?.version!==1)return;for(const set of [this.events,this.completed,this.sideDone,this.discovered,this.shards,this.hints,this.recipes,this.journalPages,this.whispers,this.petrified,this.constellationDays])set.clear();this.plant=null;this.dream={active:false,remaining:0,visited:[],local:[0,0],returned:[0,0]};this.migrated=s.migrated===true;
   if(Array.isArray(s.events))for(const e of s.events)if(EVENTS.includes(e))this.events.add(e);
   for(const [key,max]of [['shards',3],['whispers',6],['petrified',4],['constellationDays',1e8]] as const)if(Array.isArray(s[key]))for(const n of s[key]!)if(integer(n,max)&&(key!=='shards'||n>0))this[key].add(n);
   if(Array.isArray(s.completed)){let changed=true;while(changed){changed=false;for(const q of this.available)if(s.completed.includes(q.id)&&this.condition(q.id)){this.completed.add(q.id);changed=true;}}}
   if(Array.isArray(s.sideDone))for(const id of s.sideDone)if(SIDE_QUESTS.some(q=>q.id===id))this.sideDone.add(id);
   for(const key of ['discovered','hints'] as const)if(Array.isArray(s[key]))for(const id of s[key]!)if(HANDCRAFTED_SITES.some(s=>s.id===id))this[key].add(id);
   if(Array.isArray(s.journalPages))for(const id of s.journalPages.slice(0,4))if(typeof id==='string'&&/^[a-z0-9:_-]{1,100}$/.test(id))this.journalPages.add(id);
   if(Array.isArray(s.recipes))for(const id of s.recipes.slice(0,128))if(typeof id==='string'&&/^[a-z0-9_]{1,60}$/.test(id))this.recipes.add(id);
   this.ghostSeen=s.ghostSeen===true;if(Number.isFinite(s.leyBalance))this.leyBalance=Math.max(0,Math.min(100,s.leyBalance!));for(const key of ['balanceDay','whisperDay','offeringDay','knockDay'] as const)if(integer(s[key]))this[key]=s[key]!;if(integer(s.offerings,3))this.offerings=s.offerings!;if(integer(s.fireflies,10))this.fireflies=s.fireflies!;
   const p=s.plant;if(p&&[p.x,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&integer(p.plantedDay)&&Array.isArray(p.wateredDays))this.plant={x:p.x,z:p.z,plantedDay:p.plantedDay,wateredDays:[...new Set(p.wateredDays.filter(n=>integer(n)&&n>=p.plantedDay))].slice(0,3),awake:p.awake===true};
   const d=s.dream;if(d&&[d.local,d.returned].every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)))this.dream={active:d.active===true,remaining:Number.isFinite(d.remaining)?Math.max(0,Math.min(120,d.remaining)):0,visited:Array.isArray(d.visited)?[...new Set(d.visited.filter(n=>integer(n,2)))]:[],local:[...d.local],returned:[...d.returned]};
 }
}
