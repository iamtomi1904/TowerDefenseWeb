import {lunarNodeOnSurface} from './lunar-harvest.ts';
import {moonRelicAt,MOON_RELIC_TEXT} from './moon-relics.ts';
import {ChapterMudTrails} from './chapter-mud-trails.ts';
import {chapterCreatureActive} from './chapter-creatures.ts';
import {MEADOW_RUNE,meadowRuneVisible} from './meadow-runes.ts';
import {BEAVER_DAM,beaverDamPoint,damCaveDoor,type DamChoice}from './chapter-waterworks.ts';
import type {AdventureSession,AdventureWorld,Point} from './adventure-session.ts';
import {Puzzles,type PuzzleResult,MENHIR_ORDER,floatingStoneActive} from './puzzles.ts';
import {ChapterResources,type ChapterNode} from './chapter-resources.ts';
import {SPELLS,RUNES,CHAPTER_CONSUMABLES,CONSUMABLE_BUFFS,moonPhase,moonPower,fullMoonNight,MOON_CONSTELLATIONS,nightKey,type SpellId,type RuneId} from './magic.ts';
import {handcraftedSite,LEYLINE_ROUTE} from './handcrafted-sites.ts';
import type {QuestId,SideQuestId} from './story-chapter.ts';
import type {ResourceId,Cost} from './homestead.ts';
import {GEAR,type GearId} from './survival.ts';
import {ChapterEncounters,type ChapterBossId} from './chapter-encounters.ts';
import {moonLakeDockHeight} from './moon-lake.ts';
import {onTowerSummit,towerHeightAt,TOWER_CHEST,TOWER_DIARY_CHEST,TOWER_SUMMIT} from './watchtower.ts';
import {nearOldBridgeEnd,oldBridgeHeight} from './chapter-crossings.ts';
import {insideCrystalVault} from './chapter-cave-layout.ts';
import {BeeSwarm,type BeeSwarmSave} from './bee-swarm.ts';
import {nearbyPointClue} from './chapter-clues.ts';

const pointSegment=(x:number,z:number,a:{x:number;z:number},b:{x:number;z:number})=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a.x-dx*t,z-a.z-dz*t);};
export const SPIRIT_DEER={x:-18,z:-548} as const;
export const FIREFLY_POINTS=Array.from({length:12},(_,i)=>({id:'firefly:'+i,x:116+Math.sin(i*2.399)*(5+Math.sqrt(i)*3),z:80+Math.cos(i*2.399)*(5+Math.sqrt(i)*3)}));
export const WISP_POINTS=[{x:24,z:-68},{x:52,z:-78},{x:40,z:-90}] as const;
export const LAKE_SHORE_STONES=[{x:-218,z:86},{x:-214,z:89}] as const;
export const MIRROR_POINTS=[{x:-228,z:76},{x:-236,z:76},{x:-244,z:80},{x:-252,z:84}] as const;
export const SUMMIT_SIGHTINGS=['L15','L13b','L21'] as const;
export const ROOT_LAMPS=[{x:-12,z:-556},{x:12,z:-556},{x:0,z:-580}] as const;
export const PURIFY_PILLARS=[{x:-470,z:466},{x:-446,z:466},{x:-458,z:486}] as const;
import {inFallsPocket,onFallsLanding,reverseFalls,silverFallsFloor,SILVER_FALLS} from './chapter-waterworks.ts';
export const FLOATING_POINTS=Array.from({length:7},(_,i)=>({x:220+i*3,z:-314+(i%2?1.5:-1.5)}));
export const RESONANCE_POINT={x:219,z:-311};
const NPC_CLEARINGS=['L03','L04','L17'].map(handcraftedSite);
export const MENHIR_POINTS=Array.from({length:7},(_,i)=>({x:-18+Math.sin(i*Math.PI*2/7)*8,z:-172+Math.cos(i*Math.PI*2/7)*8}));
import {GARDEN_MEMORIES,MEMORY_POINTS as PETRIFIED_POINTS} from './petrified-garden.ts';
export {PETRIFIED_POINTS};
export interface ChapterSave{version:1;mudTrails?:ReturnType<ChapterMudTrails['snapshot']>;beeSwarm?:BeeSwarmSave|null;puzzles:ReturnType<Puzzles['snapshot']>;resources:ReturnType<ChapterResources['snapshot']>;grownPlots:[string,number][];nightDeerDay:number;researchSeconds:number;meadowInsight?:boolean;encounters?:ReturnType<ChapterEncounters['snapshot']>;mudRemaining?:number;catches?:{carp:number;catfish:number};caughtFireflies?:[string,number][];hunterTrail?:boolean;damChoice?:DamChoice|null;fogExposure?:number;fallsChest?:boolean;treasureClaimed?:boolean;bridge?:{from:Point;to:Point;remaining:number}|null;ambushSerial?:number}
export class ChapterGameplay {
 private crystalCropNodes:ChapterNode[]|null=null;
 readonly mudTrails=new ChapterMudTrails();
 readonly bees=new BeeSwarm();
 readonly puzzles=new Puzzles();readonly resources:ChapterResources;readonly grownPlots=new Map<string,number>();notices:string[]=[];
 readonly effects:{id:'purify'|'pillar-light'|'crystal-shatter'|'puzzle-success'|'bolt-impact'|'root-eruption';at:Point}[]=[];
 readonly encounters:ChapterEncounters;readonly bound=new Map<string,number>();private bossSwing:{kind:ChapterBossId;remaining:number;weapon:string|undefined}|null=null;
 relocate:{x:number;z:number;exitSpace:boolean}|null=null;readonly spellEvents:{id:SpellId;from:Point;target:Point;strength:number}[]=[];
 readonly caughtFireflies=new Map<string,number>();catches={carp:0,catfish:0};hunterTrail=false;damChoice:DamChoice|null=null;fallsChest=false;treasureClaimed=false;nightDeerDay=0;researchSeconds=0;mudRemaining=0;private ambushSerial=0;private deerLast:{x:number;z:number}|null=null;private gateTouched=false;private distanceCheck=0;private harvestWait=0;
 crystalDrop:Point|null=null;crystalVaultDoor:{x:number;z:number}|null=null;bridge:{from:Point;to:Point;remaining:number}|null=null;
 canReachCrystalReward(player:Point,item:Point){
   const door=this.crystalVaultDoor;
   return !door||!this.g.caveActive||!this.g.caveSpace.endsWith(':420:-380')||
     !insideCrystalVault(door,item)||
     this.puzzles.solved.has('crystal')&&insideCrystalVault(door,player);
 }
 fogExposure=0;
 marshFooting=false;
 summitSeconds=0;
 rootLampSeconds=0;
 private rootLampIndex=-1;
 get rootLampStatus(){
   const lit=this.puzzles.rootLit.filter(Boolean).length;
   const remaining=this.rootLampIndex<0?null:Math.max(0,3-this.rootLampSeconds);
   return {lit,index:this.rootLampIndex,remaining};
 }
 get forestAwakening(){
   const {day,hour}=this.g.survival;
   return (hour>=19||hour<5)&&this.g.realm.quests.has('forest:awakening:'+nightKey(day,hour));
 }
 meadowInsight=false;
 get runeLearningRate(){return this.meadowInsight?1.1:1;}
 private summitAnchor:Point|null=null;
 private g:AdventureSession;
 listenAtSummit(dt:number,p:Point){
   const g=this.g,site=handcraftedSite('L12');
   if(g.indoors||g.caveActive||g.story.dream.active||g.dead||g.acting||g.magic.runes.has('phong')||Math.hypot(p.x-site.x,p.z-site.z)>5){
     this.summitAnchor=null;this.summitSeconds=0;return;
   }
   const anchor=this.summitAnchor;
   if(!anchor||Math.hypot(p.x-anchor.x,p.y-anchor.y,p.z-anchor.z)>.12){
     this.summitAnchor={x:p.x,y:p.y,z:p.z};this.summitSeconds=0;return;
   }
   this.summitSeconds+=dt*this.runeLearningRate;
   if(this.summitSeconds>=5){
     g.magic.runes.add('phong');
     this.notices.push('Gió ngân qua ống kính đồng. Bạn nghe được ấn Phong.');
   }
 }
 get summitSurveyed(){return this.g.realm.quests.has('summit:surveyed');}
 surveySummit(p:Point,ground:number){
   const g=this.g,summit=handcraftedSite('L12');
   if(g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-summit.x,p.z-summit.z)>5||Math.abs(p.y-ground)>.65)
     return 'Đứng cạnh kính ngắm trên đỉnh Vọng Phong.';
   g.realm.quests.add('summit:surveyed');
   for(const code of SUMMIT_SIGHTINGS)g.story.hints.add(handcraftedSite(code).id);
   return 'Đã đánh dấu Cây Mẹ, Đền Chìm và Cổng Nguyệt. Mở bản đồ (M) để xem.';
 }
 constructor(g:AdventureSession,seed:number){this.g=g;this.resources=new ChapterResources(seed);this.encounters=new ChapterEncounters(g);}
 private give(id:string,n:number){const g=this.g,accepted=Math.min(n,g.inventoryRoom(id));if(accepted)g.activeHomestead.add(g.supplies,id as ResourceId,accepted);if(accepted<n)this.g.loot.spawn({[id]:n-accepted} as Cost,{x:g.position[0],y:0,z:g.position[1]},'outside');}
 claimMotherReward(p:Point){
   const g=this.g,tree=handcraftedSite('L15');
   if(g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-tree.x,p.z-tree.z)>=10)
     return 'Đến gặp Già Lau dưới gốc Cây Mẹ.';
   if(!this.encounters.defeated.has('roots')||!g.story.completed.has('main:09_dream'))
     return 'Hãy giải phóng Thủ Hộ Rễ trước khi nhận Hạt Khởi Nguyên.';
   if(g.story.completed.has('main:10_heart'))return 'Già Lau đã trao Hạt Khởi Nguyên và Gậy Rễ.';
   g.story.mark('heart');
   this.progressStory(p);
   if(!g.story.completed.has('main:10_heart'))return 'Hoàn tất nhiệm vụ đang ghi trong nhật ký để nhận Hạt.';
   return g.survival.gear.some(item=>item.id==='root_staff')?
     'Hạt nằm trong túi truyện. Gậy Rễ dẫn phép bằng Nguyên khí từ bậc 2.':
     'Hạt nằm trong túi truyện. Túi đồ đã đầy nên Gậy Rễ nằm cạnh bạn, bấm R để nhặt.';
 }
 progressStory(rewardPoint?:Point){const g=this.g;
   if(this.puzzles.solved.has('bells'))g.story.mark('spirits');if(this.puzzles.solved.has('circle'))g.story.mark('circle');
   if(g.realm.level>=1&&g.realm.residents.length>=2&&g.structures.some(s=>String(s.kind)==='rune_pillar')&&g.magic.runes.has('mam')&&g.magic.runes.size>=2)g.story.mark('charter');
   const completed=g.story.reconcile(!g.tutorial.current,!!g.house||g.realm.owned.length>0,id=>{if(g.realm.quests.has(id))return;g.realm.quests.add(id);if(id==='main:02_village'){g.realm.reputation=Math.min(100,g.realm.reputation+5);for(const code of ['L04','L06','L17'])g.story.hints.add(handcraftedSite(code).id);}if(id==='main:03_roof'){g.realm.wallet+=20;g.homestead.blueprints.add('fence');}if(id==='main:04_spirits'){this.give('seal_light',3);this.give('seal_grow',3);}if(id==='main:10_heart'&&!g.survival.gear.some(i=>String(i.id)==='root_staff')){const gear=g.survival.grantCrafted('root_staff' as GearId,g.inventorySlotsUsed()<g.survival.bagCapacity);if(gear&&!g.survival.gear.includes(gear))g.loot.spawnGear(gear,rewardPoint??{x:g.position[0],y:0,z:g.position[1]},'outside');}if(id==='main:11_second_light')g.realm.level=Math.max(2,g.realm.level);});
   this.syncProgress();if(g.story.sideDone.has('side:hunter_lost')&&g.realm.level>=1&&!g.realm.residents.some(r=>r.id==='npc:hunter_khai')){if(g.realm.residents.length<g.townBeds){g.realm.residents.push({id:'npc:hunter_khai',name:'Khải · Thợ săn',role:'guard'});this.notices.push('Khải đã đến làng và nhận việc vệ binh.');}}for(const id of completed)this.notices.push('Nhật ký cập nhật · '+id.replace('main:',''));return completed;
 }
 syncProgress(){const {story,magic,homestead}=this.g;
   if(story.hasEmber)magic.runes.add('hoa');if(story.completed.has('main:03_roof'))homestead.blueprints.add('fence');
   if(story.completed.has('main:04_spirits')){magic.promote(1);magic.runes.add('mam');magic.known.add('light');magic.known.add('grow');homestead.blueprints.add('rune_bench');for(const id of ['rune_bench','seal_light','seal_grow','rot_antidote'])story.recipes.add(id);}
   if(story.completed.has('main:04_spirits')&&this.puzzles.solved.has('mural'))magic.runes.add('re');if(story.completed.has('main:05_circle'))magic.runes.add('mon');
   for(const [n,rune]of [[1,'thach'],[2,'thuy'],[3,'phong']] as const)if(story.shards.has(n))magic.runes.add(rune);
   if(magic.runes.has('mam')&&magic.runes.has('thach'))magic.known.add('shield');if(magic.runes.has('re')&&magic.runes.has('thach'))magic.known.add('bind');if(story.completed.has('main:08_rot')||magic.runes.has('hoa')&&magic.runes.has('phong'))magic.known.add('bolt');
   if(story.completed.has('main:09_dream')||story.sideDone.has('side:whisper')){magic.runes.add('nhan');magic.known.add('sight');}
   if(story.completed.has('main:10_heart')){magic.promote(2);story.recipes.add('root_staff');}if(story.completed.has('main:11_second_light'))magic.known.add('gate');
   if(story.sideDone.has('side:floating'))magic.runes.add('phong');if(story.sideDone.has('side:bridge'))magic.known.add('root_bridge');if(story.sideDone.has('side:herbs'))story.recipes.add('mana_potion');if(story.sideDone.has('side:moon_lotus'))story.recipes.add('lotus_soup');if(story.sideDone.has('side:alpha_wolf'))story.recipes.add('white_wolf_coat');if(story.sideDone.has('side:fireflies'))story.recipes.add('furn_firefly_jar');
 }
 recipeAllowed(id:string){if(this.g.debugInventory)return true;if(id==='moon_silk'||id.startsWith('moonweave_'))return this.g.story.sideDone.has('side:moongate');if(id==='refine_black_sap')return this.g.story.completed.has('main:04_spirits');if(id==='fishing_rod_good')return this.g.story.sideDone.has('side:fisher');if(id==='hunter_bow_good')return this.g.story.sideDone.has('side:hunter_lost');if(id==='lotus_soup')return this.g.story.sideDone.has('side:moon_lotus');if(id==='white_wolf_coat')return this.g.story.sideDone.has('side:alpha_wolf');if(id==='furn_firefly_jar'||id==='firefly_jar')return this.g.story.sideDone.has('side:fireflies');if(id==='furn_rune_bench'||id==='rune_bench')return this.g.story.recipes.has('rune_bench');if(id==='furn_rune_pillar'||id==='rune_pillar')return this.g.magic.runes.has('mam')&&this.g.magic.runes.size>=2;const rune=id.match(/^rune_stone_(.+)$/)?.[1];if(rune)return this.g.magic.runes.has(rune);if(id.startsWith('seal_'))return this.g.magic.known.has(id.slice(5) as SpellId);if(['mana_potion','rot_antidote','root_staff'].includes(id))return this.g.story.recipes.has(id);return true;}
 applyPuzzle(result:PuzzleResult,p:Point){
   if(result.solved){
     this.effects.push({id:'puzzle-success',at:{...p}});
     if(result.solved==='crystal')this.effects.push({id:'crystal-shatter',at:{...(this.crystalDrop??p)}});
   }
   if(result.solved==='bells')this.g.story.mark('spirits');if(result.solved==='circle'){this.g.story.mark('circle');for(const code of ['L07','L08','L12b'])this.g.story.hints.add(handcraftedSite(code).id);}if(result.solved==='crystal'){
     const drop=this.crystalDrop??p;
     this.g.loot.spawnQuest('seal_shard_3',drop,this.g.itemSpace);
     this.placeCrystalFigurine(drop);
   }if(result.solved==='floating'){this.finishSide('side:floating');}if(result.ambush)this.ambush(p,result.ambush,result.solved==='purify'||this.puzzles.purifyLit.some(Boolean));this.progressStory();return result.message;}
 private ambush(p:Point,count:number,bog:boolean){if([...this.g.creatures.values()].filter(m=>m.hp>0&&m.id.startsWith('slime:chapter:ambush:')).length>=8)return;const serial=++this.ambushSerial;for(let i=0;i<count;i++){const id='slime:chapter:ambush:'+serial+':'+i;if(this.g.creatures.has(id)||this.g.killed.has(id))continue;const x=p.x+Math.cos(i*Math.PI)*10,z=p.z+Math.sin(i*Math.PI)*10;this.g.creatures.set(id,{id,variant:bog?'bog':'moss',x,y:p.y,z,homeX:x,homeZ:z,hp:bog?45:30,maxHp:bog?45:30,state:'roam',timer:.5,flash:0,aimX:0,aimZ:0});}}
 interactPurifyPillar(index:number,p:Point,ground:number,action:'burn'|'offer'):PuzzleResult{
   const g=this.g,pillar=PURIFY_PILLARS[index];
   if(!pillar||g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-pillar.x,p.z-pillar.z)>=4)
     return {accepted:false,message:'Đến gần Cột Thanh Tẩy.'};
   const result=action==='burn'?this.puzzles.burnPillar(index,g.torchRemaining>0||g.magic.hasBuff('light')):
     this.puzzles.offerPillar(index,()=>g.activeHomestead.pay(g.supplies,{lam_sap:1}));
   if(result.accepted)this.effects.push({id:action==='burn'?'purify':'pillar-light',at:{...pillar,y:ground}});
   return result;
 }
 cleanCaveMirror(at:Point):PuzzleResult{
   const g=this.g;
   if(g.dead||!g.caveActive||!g.caveSpace.endsWith(':420:-380'))return {accepted:false,message:'Gương nằm trong Hang Tinh Thạch.'};
   const result=this.puzzles.cleanCrystal(g.magic.hasBuff('light'));
   if(result.accepted)this.effects.push({id:'purify',at:{...at}});
   return result;
 }
 lookLakeMirror(p:Point,ground:number):PuzzleResult{
   const g=this.g,altar=handcraftedSite('L08');
   if(g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-altar.x,p.z-altar.z)>4.5||Math.abs(p.y-ground)>.65)
     return {accepted:false,message:'Lên đảo và đứng sát bàn thờ để nhìn Gương Hồ.'};
   return this.puzzles.lookMirror(g.survival.hour>=19||g.survival.hour<5,g.magic.hasBuff('sight'));
 }
 atWhisperWell(p:Point){
   const g=this.g,well=handcraftedSite('L18');
   return !g.dead&&g.itemSpace==='outside'&&Math.hypot(p.x-well.x,p.z-well.z)<5;
 }
 hearWell(p:Point){
   const g=this.g;
   if(!this.atWhisperWell(p))return {voice:-1,message:'Đến gần Giếng Thì Thầm.'};
   const {day,hour}=g.survival;
   if(hour>=4&&hour<20)return {voice:-1,message:'Giếng chỉ vọng tiếng từ 20:00 đến trước 04:00.'};
   const voice=g.story.hearWhisper(nightKey(day,hour));
   if(voice<0)return {voice,message:g.story.whispers.size>=7?'Bạn đã ghi đủ bảy lời thì thầm.':'Giếng đang im tiếng. Hãy trở lại vào đêm khác.'};
   if(g.story.whispers.size===7)this.finishSide('side:whisper');
   return {voice,message:''};
 }
 takeShard(n:number){if(!this.g.story.addShard(n))return false;this.notices.push('Đã nhận Mảnh Ấn '+n+' · ghi trong ngăn vật phẩm truyện.');this.progressStory();return true;}
 repairOldBridge(p:Point){
   const g=this.g;
   if(g.dead||g.itemSpace!=='outside'||!nearOldBridgeEnd(p.x,p.z))return 'Đến gần đầu Cầu Đá Cổ.';
   if(g.story.sideDone.has('side:bridge'))return 'Cầu đã được gia cố.';
   if(!g.activeHomestead.pay(g.supplies,{stone:20,plank:10}))return 'Chưa đủ 20 đá và 10 ván.';
   this.finishSide('side:bridge');
   return 'Hai Thú Giữ Cầu cúi chào. Cầu đã an toàn · học Cầu Rễ · +10 danh vọng.';
 }
 finishSide(id:SideQuestId){return this.g.story.finishSide(id,()=>{this.g.realm.quests.add(id);if(id==='side:bridge'){this.g.realm.reputation=Math.min(100,this.g.realm.reputation+10);this.g.magic.known.add('root_bridge');}if(id==='side:herbs')this.g.story.recipes.add('mana_potion');if(id==='side:floating'){this.g.magic.runes.add('phong');this.give('lam_crystal',3);}if(id==='side:whisper'){this.g.magic.runes.add('nhan');this.g.magic.known.add('sight');}if(id==='side:petrified')this.give('ancient_wood',5);if(id==='side:alpha_wolf')this.give('alpha_wolf_pelt',1);if(id==='side:moon_lotus')this.g.story.recipes.add('lotus_soup');if(id==='side:moongate')this.give('golden_feather',1);if(id==='side:fireflies')this.g.story.recipes.add('furn_firefly_jar');if(id==='side:fisher')this.giveGear('fishing_rod_good');if(id==='side:hunter_lost')this.giveGear('hunter_bow_good');this.notices.push('Đã hoàn tất nhiệm vụ phụ.');});}
 private giveGear(id:string){const g=this.g,room=g.debugInventory||g.inventorySlotsUsed()<g.survival.bagCapacity,gear=g.survival.grantCrafted(id as GearId,room);if(gear&&!room)g.loot.spawnGear(gear,{x:g.position[0],y:0,z:g.position[1]},g.itemSpace);}
 recordCatch(species:string){if(species==='animal_carp')this.catches.carp++;if(species==='animal_catfish')this.catches.catfish++;}
 deliverFish(p:Point){const g=this.g;if(g.dead||g.indoors||g.caveActive||Math.hypot(p.x+80,p.z)>40)return 'Đến gặp Lão Chài ở Bến Lau.';if(g.story.sideDone.has('side:fisher'))return 'Đã trao cá và nhận cần câu tốt.';if(this.catches.carp<5||this.catches.catfish<1)return 'Cần tự câu đủ 5 cá chép và 1 cá trê · '+this.catches.carp+'/5, '+this.catches.catfish+'/1.';if(!g.activeHomestead.pay(g.supplies,{carp_material_1:5,catfish_material_1:1}))return 'Nhặt và giữ ít nhất 5 phần thịt cá chép + 1 phần thịt cá trê trong túi.';this.finishSide('side:fisher');return 'Lão Chài trao cần câu tốt · cá cắn câu nhanh hơn.';}
 observeMoon(p:Point){const g=this.g;if(g.dead||g.indoors||g.caveActive||Math.hypot(p.x-handcraftedSite('L21').x,p.z-handcraftedSite('L21').z)>7)return 'Đến Cổng Nguyệt.';if(!fullMoonNight(g.survival.day,g.survival.hour))return 'Chòm sao chỉ hiện trong đêm trăng tròn.';const key=nightKey(g.survival.day,g.survival.hour);if(g.story.constellationDays.has(key))return 'Bạn đã ghi chòm sao của đêm này.';if(g.story.sideDone.has('side:moongate'))return 'Ba chòm sao đã nằm trong nhật ký. Chưa đến lúc đi qua cổng…';g.story.constellationDays.add(key);if(g.story.constellationDays.size>=3)this.finishSide('side:moongate');return MOON_CONSTELLATIONS[Math.min(2,g.story.constellationDays.size-1)]+' · '+g.story.constellationDays.size+'/3 đêm. Chưa đến lúc đi qua cổng…';}
 fireflyAvailable(id:string){const g=this.g;return (g.survival.hour>=19||g.survival.hour<5)&&g.survival.weather==='clear'&&(this.caughtFireflies.get(id)??-1)<nightKey(g.survival.day,g.survival.hour);}
 catchFirefly(p:Point){const g=this.g;if(g.dead||g.indoors||g.caveActive)return null;const fly=FIREFLY_POINTS.find(n=>Math.hypot(n.x-p.x,n.z-p.z)<2.8&&this.fireflyAvailable(n.id));if(!fly)return null;const stock=g.activeHomestead.stock(g.supplies);if(!stock.glass_bottle)return 'Cần chế tạo lọ thủy tinh để bắt đom đóm.';this.caughtFireflies.set(fly.id,nightKey(g.survival.day,g.survival.hour));g.loot.spawn({firefly:1} as Cost,p,'outside');g.story.fireflies=Math.min(10,g.story.fireflies+1);if(g.story.fireflies>=10)this.finishSide('side:fireflies');return 'Đã bắt đom đóm · '+g.story.fireflies+'/10 · R để nhặt. Đủ mười con mở bản vẽ đèn lọ.';}
 chooseDam(choice:DamChoice,p:Point){const g=this.g;if(g.dead||g.indoors||g.caveActive||Math.hypot(p.x-beaverDamPoint(this.g.worldGeneration).x,p.z-beaverDamPoint(this.g.worldGeneration).z)>7)return 'Đến cạnh đập hải ly.';if(this.damChoice)return 'Bạn đã chọn '+(this.damChoice==='keep'?'giữ đập.':'khơi đập.');this.damChoice=choice;const door=damCaveDoor(choice,g.worldGeneration)!;return (choice==='keep'?'Giữ đập, để dòng hạ lưu rút bớt.':'Khơi một khe qua đập, cho nước thượng lưu thoát xuống.')+' Cửa hang lộ ra ở ('+door.x+', '+door.z+').';}
 openFallsChest(p:Point){
   const g=this.g;
   if(g.dead||g.indoors||g.caveActive||g.story.dream.active||!inFallsPocket(p.x,p.z)||!reverseFalls(g.survival.hour))return 'Chỉ tới được hốc đá khi nước chảy ngược.';
   if(this.fallsChest)return 'Rương đã mở.';
   this.fallsChest=true;
   g.loot.spawn({lam_crystal:2,lam_sap:1},{...p},'outside');
   g.waystones.activate({id:SILVER_FALLS.waystoneId,kind:'waystone',x:SILVER_FALLS.x,y:p.y,z:SILVER_FALLS.pocketZ});
   g.exploration.reveal(SILVER_FALLS.x,SILVER_FALLS.pocketZ,140);
   return 'Đã đánh thức Trụ Lam. Lam Tinh và Nhựa Lam rơi xuống cạnh rương.';
 }
 placeCrystalFigurine(drop:Point){
   const g=this.g;
   if(!this.puzzles.solved.has('crystal')||g.realm.quests.has('loot:amber_figurine')||g.loot.items.some(item=>item.quest==='amber_figurine'))return;
   g.loot.spawnQuest('amber_figurine',{...drop,x:drop.x+.65},g.itemSpace);
 }
 inviteMocLinh(p:Point){
   const g=this.g,hollow=handcraftedSite('L17');
   if(g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-hollow.x,p.z-hollow.z)>=7||!g.story.completed.has('main:04_spirits'))return 'Hoàn thành Tiếng Chuông và gặp Mộc Linh tại hốc cây.';
   const beds=[g.homestead,...g.realm.owned.map(h=>h.home)].reduce((n,h)=>n+h.interior.objects.filter(o=>o.kind==='bed').length,0);
   return g.recruitResident('npc:moc_linh_keeper','Mộc Linh');
 }
 readHunterCamp(p:Point){
   const g=this.g,site=handcraftedSite('L10');
   if(g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-site.x,p.z-site.z)>=7)return 'Đến gần lều để đọc nhật ký.';
   this.hunterTrail=true;
   g.story.hints.add(handcraftedSite('L14').id);
   return g.story.sideDone.has('side:hunter_lost')
     ?'Đã tìm lại di vật của Khải.'
     :'“Chúng đã thấy ta. Hãy lần sang sườn đông Đồi Sói.” · Đã cất Bùa Xương và Túi Cát Đỏ. Mở bản đồ (M) để xem Dấu vết Khải.';
 }
 atTowerSummit(p:Point,ground:number){
   return this.g.itemSpace==='outside'&&onTowerSummit(p,ground);
 }
 openTowerCache(p:Point){
   const g=this.g;
   if(g.dead||g.itemSpace!=='outside'||Math.hypot(p.x-TOWER_CHEST.x,p.z-TOWER_CHEST.z)>3||!this.puzzles.solved.has('armillary'))return 'Chùm sáng từ Thiên Cầu sẽ chỉ đường tới rương.';
   if(g.realm.quests.has('tower:cache'))return 'Rương Mảnh Ấn đã được mở.';
   g.realm.quests.add('tower:cache');
   if(!g.story.shards.has(1)&&!g.loot.items.some(item=>item.quest==='seal_shard_1'))g.loot.spawnQuest('seal_shard_1',{...TOWER_CHEST,y:p.y},'outside');
   if(g.story.journalPages.size<4){
     g.story.journalPages.add('lm:l07');
     if(g.story.journalPages.size===4)this.finishSide('side:tower_diary');
   }
   return 'Đã ghi trang nhật ký Tháp Canh. Nhấn R để nhặt Mảnh Ấn.';
 }
 lightTowerSignal(p:Point,ground:number){
   const g=this.g;
   if(g.dead||!this.atTowerSummit(p,ground))return 'Lên tới đỉnh tháp để đốt lửa hiệu.';
   if(g.realm.quests.has('tower:signal'))return 'Lửa hiệu đã được thắp.';
   g.realm.quests.add('tower:signal');
   g.exploration.reveal(TOWER_SUMMIT.x,TOWER_SUMMIT.z,200);
   return 'Lửa hiệu bùng sáng · bản đồ mở trong bán kính 200 bước.';
 }
 claimDiaryChest(p:Point,ground:number){const g=this.g;if(g.dead||g.indoors||g.caveActive||Math.hypot(p.x-TOWER_DIARY_CHEST.x,p.z-TOWER_DIARY_CHEST.z)>3.2)return 'Đến dấu rương cạnh Tháp Canh.';if(g.story.journalPages.size<4)return 'Cần ghép đủ bốn trang nhật ký từ bốn tàn tích khác nhau.';if(this.treasureClaimed)return 'Rương đã được tìm kiếm.';this.treasureClaimed=true;g.loot.spawn({lam_crystal:2,lam_crystal_shard:6,lam_sap:2},{...TOWER_DIARY_CHEST,y:ground},'outside');return 'Rương Lam Ấn mở · nguyên liệu rơi xuống đất · R để nhặt.';}
 smithRepair(p:Point){const g=this.g;if(g.dead||g.indoors||g.caveActive||Math.hypot(p.x+80,p.z)>40)return 'Đến gặp Đồng ở Bến Lau.';if(!g.story.sideDone.has('side:smith'))return 'Hoàn tất Lò Rèn Nguội để mở sửa đồ.';const items=g.survival.gear.filter(i=>i.durability<GEAR[i.id].durability),cost=items.reduce((n,i)=>n+Math.max(1,Math.ceil((GEAR[i.id].durability-i.durability)/10)),0);if(!items.length)return 'Trang bị còn nguyên vẹn.';if(g.realm.wallet<cost)return 'Sửa đồ cần '+cost+' đồng.';g.realm.wallet-=cost;for(const i of items)i.durability=GEAR[i.id].durability;return 'Đã sửa '+items.length+' món · '+cost+' đồng.';}
 waterPetrified(i:number,p:Point){const pt=PETRIFIED_POINTS[i];if(!pt||this.g.dead||this.g.itemSpace!=='outside'||Math.hypot(p.x-pt.x,p.z-pt.z)>4)return 'Đến gần người hóa mộc.';if(this.g.story.petrified.has(i))return 'Ký ức này đã được nghe.';if(!this.g.activeHomestead.pay(this.g.supplies,{lam_sap:1}))return 'Cần 1 Nhựa Lam để tưới rễ.';this.g.story.petrified.add(i);if(this.g.story.petrified.size===5)this.finishSide('side:petrified');return GARDEN_MEMORIES[i].text;}
 nearLey(x:number,z:number){if(Math.hypot(x,z)<25)return true;for(let i=1;i<LEYLINE_ROUTE.length;i++)if(pointSegment(x,z,handcraftedSite(LEYLINE_ROUTE[i-1]),handcraftedSite(LEYLINE_ROUTE[i]))<25)return true;return false;}
 safeAt(x:number,z:number){
  if(NPC_CLEARINGS.some(s=>Math.hypot(x-s.x,z-s.z)<(s.flatRadius||s.areaRadius)))return true;
  const p=this.g.story.plant,mother=handcraftedSite('L15'),guardian=this.encounters.bosses.get('roots');
  return !!p?.awake&&Math.hypot(x-p.x,z-p.z)<45||Math.hypot(x-mother.x,z-mother.z)<45&&(!guardian||guardian.hp<=0);
 }
 enterDream(p:Point){const g=this.g;if(Math.hypot(p.x+18,p.z+172)>5)return 'Cần đứng cạnh Bàn Hội Đồng.';if(g.indoors||g.caveActive||g.dead)return 'Chỉ đặt Mảnh Ấn tại bàn đá ngoài rừng.';if(!g.story.completed.has('main:05_circle')||g.story.shards.size<3)return 'Bàn đá cần thức dậy và đủ ba Mảnh Ấn.';if(g.story.completed.has('main:09_dream'))return 'Đường Rễ Sáng đã hiện về phía Cây Mẹ.';if(!fullMoonNight(g.survival.day,g.survival.hour))return 'Đặt các mảnh vào một đêm trăng tròn (ngày 7–8 của chu kỳ).';g.story.dream={active:true,remaining:120,visited:[],local:[0,12],returned:[p.x,p.z]};return 'Bạn bước vào ký ức Lam Ấn · tìm ba dấu tích trong hai phút.';}
 leaveDream(completed:boolean){const d=this.g.story.dream;if(!d.active)return;d.active=false;if(completed){this.g.story.mark('dream');this.notices.push('Đường Rễ Sáng mở về phía bắc. Bạn đã hiểu Ấn Nhãn.');this.progressStory();}else this.notices.push('Bạn tỉnh lại bên bàn đá. Ba Mảnh Ấn vẫn được giữ an toàn.');this.relocate={x:d.returned[0],z:d.returned[1],exitSpace:true};}
 cropGrowthFactor(x:number,z:number){
   const valley=handcraftedSite('L04');
   const crystal=Math.hypot(x-valley.x,z-valley.z)<=12||(this.crystalCropNodes??=this.resources.nodes.filter(n=>n.space==='outside'&&(n.item==='lam_crystal'||n.item==='lam_crystal_shard'))).some(n=>Math.hypot(n.x-x,n.z-z)<=12&&this.resources.available(n,this.g.survival.day,this.g.survival.hour));
   const soil=crystal?1.2:1;
   const balance=this.g.story.leyBalance;
   const village=this.villageAt(x,z)?(balance>70?1.2:balance<30?.8:1):1;
   return soil*village;
 }
 villageAt(x:number,z:number){return this.g.structures.some(p=>p.kind==='rune_pillar'&&Math.hypot(x-p.x,z-p.z)<35);}
 towerPrompt(p:Point,ground:number){
   if(Math.hypot(p.x-TOWER_CHEST.x,p.z-TOWER_CHEST.z)<3&&this.puzzles.solved.has('armillary')&&!this.g.realm.quests.has('tower:cache'))return 'G · Rương Mảnh Ấn';
   if(this.g.story.journalPages.size>=4&&!this.treasureClaimed&&Math.hypot(p.x-TOWER_DIARY_CHEST.x,p.z-TOWER_DIARY_CHEST.z)<3.2)return 'G · Rương Lam Ấn';
   if(this.atTowerSummit(p,ground))return this.g.survival.hour>=19||this.g.survival.hour<5?'G · Hồn Lính Gác':'G · Thiên Cầu';
   if(Math.hypot(p.x-TOWER_SUMMIT.x,p.z-TOWER_SUMMIT.z)<8)return 'Space · Nhảy theo bậc xoắn từ phía đông nam lên đỉnh';
   return null;
 }
 prompt(p:Point,ground:number){if(this.g.story.dream.active)return 'G · Dấu tích / Lối về';if(this.g.indoors||this.g.caveActive)return null;const relic=moonRelicAt(p);if(relic)return 'G · '+MOON_RELIC_TEXT[relic.kind].name;const clue=nearbyPointClue(p);if(clue)return 'G · Quan sát dấu vết';if(nearOldBridgeEnd(p.x,p.z))return 'G · Cầu Đá Cổ';const tower=this.towerPrompt(p,ground);if(tower)return tower;const lake=handcraftedSite('L08');if(this.puzzles.mirrorSeen>0&&!this.puzzles.solved.has('mirror')&&Math.hypot(p.x-lake.x,p.z-lake.z)<40)return 'Đá ảo '+(this.puzzles.mirrorStep+1)+'/4 · '+Math.ceil(this.puzzles.mirrorSeen)+' giây';if(this.nearbyMenhir(p)>=0)return 'G · Chạm phiến đá';if(this.inFloatingGrove(p.x,p.z)&&!this.puzzles.solved.has('floating')){const left=this.puzzles.resonanceLeft;return left>0?'Đá cộng hưởng · '+Math.ceil(left)+' giây · '+this.puzzles.floatingStep+'/7':'Đánh đá cộng hưởng · Space để nhảy';}if(Math.hypot(p.x-beaverDamPoint(this.g.worldGeneration).x,p.z-beaverDamPoint(this.g.worldGeneration).z)<7)return 'G · Đập Hải Ly';if(FIREFLY_POINTS.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<2.8&&this.fireflyAvailable(n.id)))return 'G · Bắt đom đóm';if(this.g.structures.some(s=>String(s.kind)==='rune_pillar'&&Math.hypot(p.x-s.x,p.z-s.z)<5))return 'G · Trụ Ấn / Hạt Khởi Nguyên';if(PURIFY_PILLARS.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<4))return 'G · Cột Thanh Tẩy';if(Math.hypot(p.x+284,p.z-168)<3.5)return 'G · Chén đá ký ức';if(PETRIFIED_POINTS.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<3))return 'G · Người Hóa Mộc';if(!this.fallsChest&&Math.hypot(p.x-348,p.z+232)<8)return 'G · Thác Tơ Bạc';if(this.encounters.defeated.has('roots')&&Math.hypot(p.x,p.z+566)<10)return 'G · Già Lau dưới Cây Mẹ';for(const [code,r,label]of [['L05',3,'Trụ Lam gãy'],['L12',5,'Đài quan sát Vọng Phong'],['L10',7,'Dấu chân thợ săn'],['L21',7,'Cổng Nguyệt'],['L17',7,'Chuông Mộc Linh'],['L06',5,'Bàn Hội Đồng'],['L08',7,'Gương Hồ'],['L18',5,'Giếng Thì Thầm']]as const){const s=handcraftedSite(code);if(Math.hypot(p.x-s.x,p.z-s.z)<r)return 'G · '+label;}return null;}
 fogAt(x:number,z:number){const swamp=handcraftedSite('L13');return !this.g.story.events.has('rot')&&Math.hypot(x-swamp.x,z-swamp.z)<swamp.areaRadius;}
 private protectedFog(){return this.g.magic.hasBuff('light')||this.g.magic.hasBuff('rot_antidote');}
 get fogPoisonIn(){return Math.max(0,20-this.fogExposure);}
 fogWarning(p:Point){
   return this.g.itemSpace==='outside'&&!this.g.dead&&this.fogAt(p.x,p.z)&&!this.protectedFog()?
     .24+.33*this.fogExposure/20:0;
 }
 environment(dt:number,beforeStamina:number,p:Point){const g=this.g;if(g.itemSpace!=='outside'||!this.fogAt(p.x,p.z)||this.protectedFog()){this.fogExposure=0;return;}
   this.fogExposure+=dt;
   if(this.fogExposure>=20){g.poisonRemaining=Math.max(g.poisonRemaining,8);this.fogExposure=0;}
   const energy=Math.min(beforeStamina,g.survival.stamina),spent=Math.min(energy,4*dt);g.survival.stamina=Math.max(0,energy-spent);const healthSeconds=Math.max(0,dt-spent/4);if(healthSeconds>0){g.hp=Math.max(0,g.hp-healthSeconds*2);if(g.dead)g.deathReason='Sương Mục';}}
 inFloatingGrove(x:number,z:number){return !this.g.indoors&&!this.g.caveActive&&!this.g.story.dream.active&&Math.hypot(x-232,z+314)<28;}
 floatingHeight(i:number){
   const locked=i===2||i===4||i===6;
   if(locked&&!this.puzzles.solved.has('floating'))return this.puzzles.resonanceLeft>0?1+i*.16:undefined;
   return floatingStoneActive(i,this.g.survival.elapsed)?1+i*.16:undefined;
 }
 platformAt(x:number,z:number,base:number,water:number,groundAt?:(x:number,z:number)=>number){const g=this.g;if(g.indoors||g.caveActive)return undefined;const oldBridge=oldBridgeHeight(x,z,base,g.story.sideDone.has('side:bridge'),groundAt);if(oldBridge!==undefined)return oldBridge;if(g.waystones.activated.has(SILVER_FALLS.waystoneId)&&onFallsLanding(x,z))return Math.max(base,water+.15);const fallsFloor=silverFallsFloor(x,z,base,water,g.survival.hour);if(fallsFloor!==undefined)return fallsFloor;const tower=towerHeightAt(x,z,base,groundAt);if(tower!==undefined)return tower;const lakeDock=moonLakeDockHeight(x,z,base);if(lakeDock!==undefined)return lakeDock;if(LAKE_SHORE_STONES.some(p=>Math.hypot(p.x-x,p.z-z)<2.7))return Math.max(base,water+.15);if(this.puzzles.mirrorSeen>0&&MIRROR_POINTS.some(p=>Math.hypot(p.x-x,p.z-z)<2.7))return Math.max(base,water+.15);const i=FLOATING_POINTS.findIndex(p=>Math.abs(p.x-x)<1.25&&Math.abs(p.z-z)<1.25);if(i>=0){const rise=this.floatingHeight(i);if(rise!==undefined)return base+rise;}if(this.bridge&&pointSegment(x,z,this.bridge.from,this.bridge.to)<1.1)return Math.max(base,this.bridge.from.y);return undefined;}
 tick(dt:number,p:Point,world:AdventureWorld){this.listenAtSummit(dt,p);const g=this.g;
   this.bees.update(dt,g,p,world);
   const honey=g.magic.buffs.get('honey');if(honey&&!g.story.dream.active)g.survival.stamina=Math.min(100,g.survival.stamina+Math.min(.1,dt,honey.remaining)*honey.strength);
   const soup=g.magic.buffs.get('lotus_soup');if(soup&&!g.story.dream.active&&g.survival.bodyTemperature<37)g.survival.bodyTemperature=Math.min(37,g.survival.bodyTemperature+Math.min(.1,dt,soup.remaining)/CONSUMABLE_BUFFS.lotus_soup.duration);
   if(g.itemSpace==='outside'&&!g.story.dream.active&&!reverseFalls(g.survival.hour)&&inFallsPocket(p.x,p.z)){
     this.relocate={x:SILVER_FALLS.x,z:SILVER_FALLS.z,exitSpace:false};
     this.notices.push('Màn nước khép lại. Bạn lùi ra trước thác.');
   }
   const swamp=handcraftedSite('L13');
   this.marshFooting=g.itemSpace==='outside'&&Math.hypot(p.x-swamp.x,p.z-swamp.z)<swamp.areaRadius&&world.habitatAt?.(p.x,p.z)?.soil==='marsh';
   if(g.itemSpace!=='outside')this.fogExposure=0;
   if(g.story.dream.active){g.story.dream.local=[p.x,p.z];g.story.dream.remaining=Math.max(0,g.story.dream.remaining-dt);if(g.story.dream.remaining===0)this.leaveDream(false);return;}this.mudRemaining=Math.max(0,this.mudRemaining-dt);if(this.mudTrails.tick(dt,p)&&g.itemSpace==='outside')this.mudRemaining=3;this.harvestWait=Math.max(0,this.harvestWait-dt);this.puzzles.tick(dt);this.encounters.update(dt,p,world);if(g.itemSpace==='outside'&&this.encounters.rotFloodAt(p,world.heightAt(p.x,p.z))){this.mudRemaining=Math.max(.3,this.mudRemaining);g.survival.stamina=Math.max(0,g.survival.stamina-3*dt);}for(const [id,n]of this.bound){if(n<=dt)this.bound.delete(id);else this.bound.set(id,n-dt);}if(this.bossSwing){this.bossSwing.remaining-=dt;if(this.bossSwing.remaining<=0){const b=this.encounters.bosses.get(this.bossSwing.kind);if(!g.indoors&&!g.caveActive&&b&&Math.hypot(p.x-b.x,p.z-b.z)<4.5&&this.bossSwing.weapon===g.survival.weaponItem?.uid){this.encounters.hit(b.kind,g.survival.attack);g.survival.wearWeapon(0);}this.bossSwing=null;}}const fog=!g.indoors&&!g.caveActive&&this.fogAt(p.x,p.z)&&!this.protectedFog();g.magic.tick(dt,g.story.hasEmber,!g.indoors&&!g.caveActive&&this.nearLey(p.x,p.z),moonPhase(g.survival.day)===3,fog,this.villageAt(p.x,p.z)&&g.story.leyBalance>70);
   const roles=g.realm.residents.map(r=>r.role);g.story.advanceDays(g.survival.day,roles.filter(r=>r==='woodcutter').length,roles.filter(r=>r==='miner').length,roles.filter(r=>r==='farmer').length,(g.realm.stock as Record<string,number>).black_sap??0);
   if(!this.meadowInsight&&!g.dead&&!g.indoors&&!g.caveActive&&meadowRuneVisible(g.survival.hour)&&Math.hypot(p.x-MEADOW_RUNE.x,p.z-MEADOW_RUNE.z)<=2.5){
     this.meadowInsight=true;
     this.notices.push('Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn tăng 10%.');
   }
   const night=g.survival.hour>=19||g.survival.hour<5,still=this.deerLast?Math.hypot(p.x-this.deerLast.x,p.z-this.deerLast.z)<.015:false;this.deerLast={x:p.x,z:p.z};if(!g.indoors&&!g.caveActive&&night&&Math.hypot(p.x-SPIRIT_DEER.x,p.z-SPIRIT_DEER.z)<6&&still&&!g.acting)this.researchSeconds=Math.min(3,this.researchSeconds+dt);else this.researchSeconds=0;if(this.researchSeconds>=3&&this.nightDeerDay!==nightKey(g.survival.day,g.survival.hour)&&g.magic.mana<g.magic.maxMana){g.magic.mana=g.magic.maxMana;this.nightDeerDay=nightKey(g.survival.day,g.survival.hour);this.notices.push('Linh Lộc cúi đầu · Nguyên khí hồi đầy. Mỗi đêm chỉ một lần.');}
   this.progressStory();if(g.story.completed.has('main:03_roof')&&!g.story.events.has('knock')&&(g.survival.hour>=20||g.survival.hour<4)&&(g.indoors||!!g.house&&Math.hypot(p.x-g.house.x,p.z-g.house.z)<10)){g.story.mark('knock');g.story.knockDay=g.survival.day;this.notices.push('Cốc… cốc… ♩ ♪ ♩ · Ba đốm sáng hướng về Hốc Mộc Linh (40, −90).');}
   const plant=g.story.plant;if(plant&&!plant.awake&&plant.wateredDays.length>=3&&g.survival.day>=plant.plantedDay+2&&(g.survival.hour>=19||g.survival.hour<5)){plant.awake=true;g.story.mark('second_light');this.notices.push('Đêm Rừng Thức · Đèn Hiệu thứ hai bừng sáng.');this.progressStory();}
   const lamp=g.itemSpace==='outside'&&g.magic.hasBuff('light')&&g.story.completed.has('main:09_dream')
     ?ROOT_LAMPS.findIndex((l,i)=>!this.puzzles.rootLit[i]&&Math.hypot(p.x-l.x,p.z-l.z)<4):-1;
   if(lamp!==this.rootLampIndex||lamp<0){this.rootLampSeconds=0;this.rootLampIndex=lamp;}
   if(lamp>=0){
     this.rootLampSeconds+=dt;
     if(this.rootLampSeconds>=3-1e-6){
       this.notices.push(this.applyPuzzle(this.puzzles.lightRoot(lamp,true),p));
       this.rootLampSeconds=0;this.rootLampIndex=-1;
     }
   }
   if(this.bridge){this.bridge.remaining-=dt;if(this.bridge.remaining<=0)this.bridge=null;}if(g.indoors||g.caveActive)return;
   if(this.puzzles.mirrorSeen>0&&!this.puzzles.solved.has('mirror')){const i=MIRROR_POINTS.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<2);if(i===this.puzzles.mirrorStep&&p.y>=world.waterLevel-.1&&Math.abs(p.y-world.heightAt(p.x,p.z))<=.13)this.notices.push(this.applyPuzzle(this.puzzles.stepMirror(i),p));}
   if(this.puzzles.floatingStep>0&&!this.puzzles.solved.has('floating')&&Math.hypot(p.x-232,p.z+314)<28){const first=FLOATING_POINTS[0],top=world.heightAt(p.x,p.z);if(Math.abs(p.y-top)<.15&&!FLOATING_POINTS.some((n,i)=>this.floatingHeight(i)!==undefined&&Math.abs(p.x-n.x)<1.25&&Math.abs(p.z-n.z)<1.25)){this.puzzles.floatingStep=0;this.relocate={x:first.x,z:first.z,exitSpace:true};this.notices.push('Đá tan vào gió. Bạn trở lại điểm đầu, không mất máu.');}}
   if(!this.puzzles.solved.has('floating')){const i=FLOATING_POINTS.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<1.1);if(i===this.puzzles.floatingStep&&this.floatingHeight(i)!==undefined&&Math.abs(p.y-world.heightAt(p.x,p.z))<.2)this.notices.push(this.applyPuzzle(this.puzzles.stepFloating(i),p));}
   this.distanceCheck-=dt;if(this.distanceCheck>0)return;this.distanceCheck=.2;
   const gate=handcraftedSite('L21'),dx=p.x-gate.x,dz=p.z-gate.z;
   const atMembrane=fullMoonNight(g.survival.day,g.survival.hour)&&Math.abs(dx)<1.8&&Math.abs(dz)<.9;
   if(atMembrane){
     if(!this.gateTouched)this.notices.push('Chưa đến lúc…');
     this.gateTouched=true;
     this.relocate={x:p.x,z:gate.z+(dz<0?-2:2),exitSpace:false};
   }else if(Math.abs(dx)>2.8||Math.abs(dz)>3||!fullMoonNight(g.survival.day,g.survival.hour))this.gateTouched=false;

   if(g.story.events.has('knock')&&(g.survival.hour>=19||g.survival.hour<5)&&this.puzzles.guide<3){const w=WISP_POINTS[this.puzzles.guide];if(Math.hypot(p.x-w.x,p.z-w.z)<3.5){this.puzzles.followWisp(this.puzzles.guide);this.notices.push('♩ · Ma trơi '+this.puzzles.guide+'/3 dẫn đường.');}}
   for(const [id,code]of [['bells','L17'],['circle','L06'],['armillary','L07'],['purify','L13b'],['roots','L15'],['floating','L20']] as const){const s=handcraftedSite(code);if(Math.hypot(p.x-s.x,p.z-s.z)>40)this.puzzles.reset(id);}

 }
 resourceAt(point:Point,world?:AdventureWorld){const g=this.g;if(g.indoors||g.caveActive)return undefined;let best:ChapterNode|undefined,range=1.4;for(const n of this.resources.nodes){if(world&&n.id.startsWith('chapter:lunar:')&&!lunarNodeOnSurface(n,world.heightAt(n.x,n.z),world.waterLevelAt?.(n.x,n.z)??world.waterLevel))continue;const d=Math.hypot(n.x-point.x,n.z-point.z);if(d<range&&this.resources.available(n,g.survival.day,g.survival.hour)){best=n;range=d;}}return best;}
 nearbyMenhir(p:Point){
   if(this.g.itemSpace!=='outside'||this.g.story.dream.active)return -1;
   return MENHIR_POINTS.findIndex(stone=>Math.hypot(p.x-stone.x,p.z-stone.z)<2.6);
 }
 hitMenhir(target:Point,p:Point){if(this.g.indoors||this.g.caveActive)return null;const i=MENHIR_POINTS.findIndex(n=>Math.hypot(n.x-target.x,n.z-target.z)<1.6);if(i<0)return null;if(Math.hypot(p.x-MENHIR_POINTS[i].x,p.z-MENHIR_POINTS[i].z)>4)return 'Đến gần phiến đá để đánh thường.';if(!this.g.story.completed.has('main:04_spirits'))return 'Cần nghe hiểu tiếng chuông của Mộc Linh trước.';if(this.harvestWait>0)return 'Chờ đòn kết thúc.';if(this.g.survival.stamina<3)return 'Chưa đủ thể lực.';this.harvestWait=.35;this.g.survival.stamina-=3;return this.applyPuzzle(this.puzzles.menhir(i),p);}
 strikeBoss(kind:ChapterBossId,p:Point){const g=this.g,b=this.encounters.bosses.get(kind);if(!b||g.dead||g.indoors||g.caveActive)return 'Không có mục tiêu.';if(this.bossSwing||this.harvestWait>0||g.acting)return 'Chờ đòn kết thúc.';if(Math.hypot(b.x-p.x,b.z-p.z)>4)return 'Đến gần mục tiêu.';if(g.survival.stamina<4)return 'Chưa đủ thể lực.';g.survival.stamina-=4;this.harvestWait=.4;this.bossSwing={kind,remaining:.18,weapon:g.survival.weaponItem?.uid};return 'Đã vung đòn.';}
 harvest(node:ChapterNode,p:Point,world:AdventureWorld){const g=this.g;if(g.dead||g.indoors||node.space==='outside'&&g.caveActive||node.space==='crystal_cave'&&(!g.caveActive||!g.caveSpace.endsWith(':420:-380'))||node.space==='beaver_cave'&&(!g.caveActive||!this.damChoice||!g.caveSpace.endsWith(':'+damCaveDoor(this.damChoice,g.worldGeneration)!.x+':'+damCaveDoor(this.damChoice,g.worldGeneration)!.z)))return 'Không thể khai thác lúc này.';if(this.harvestWait>0)return 'Chờ đòn khai thác kết thúc.';const bed=world.heightAt(node.x,node.z),water=world.waterLevelAt?.(node.x,node.z)??world.waterLevel;if(node.id.startsWith('chapter:lunar:')&&!lunarNodeOnSurface(node,bed,water))return 'Nguồn tài nguyên không nằm trên bề mặt phù hợp.';const y=node.item==='silver_lotus_petal'?Math.max(bed,water+.04):bed;if(Math.hypot(node.x-p.x,node.z-p.z)>3.8||Math.abs(y-p.y)>(node.item==='silver_lotus_petal'?1.6:.85))return 'Đến gần nguồn tài nguyên.';if(g.survival.stamina<3)return 'Chưa đủ thể lực.';const stock=g.activeHomestead.stock(g.supplies),vessel=stock.glass_bottle>0;if(node.item==='spirit_water'&&vessel&&(stock as Record<string,number>).spirit_water>=stock.glass_bottle*3)return 'Bình đã đầy; mỗi bình mang tối đa ba phần nước.';const tool=g.survival.selected===1?g.survival.weaponItem:null,result=this.resources.hit(node,g.survival.day,g.survival.hour,tool&&tool.durability>0?tool.id:null,vessel,{hasMoonVial:(stock.moon_vial??0)>0,balance:g.story.leyBalance,mana:g.magic.mana,hasSight:g.magic.runes.has('nhan')});if(!result.done&&result.wear===undefined)return result.text;this.harvestWait=.35;g.survival.stamina-=3;if(result.wear)g.survival.wearWeapon(0);if(result.done&&result.drops){if(node.item==='moon_willow_sap')g.magic.mana=Math.max(0,g.magic.mana-4);if(node.item==='lam_crystal'||node.item==='lam_crystal_shard')this.effects.push({id:'crystal-shatter',at:{x:node.x,y,z:node.z}});g.loot.spawn(result.drops as Cost,{x:node.x,y:Math.max(y,world.waterLevel-.4),z:node.z},g.itemSpace);if(node.tool==='pick')g.story.changeBalance(-.3);if(node.tool==='axe')g.story.changeBalance(-.2);if(node.kind==='nature_beehive')this.bees.disturb(node.x,node.z);if(node.item==='moon_lotus')this.finishSide('side:moon_lotus');if(node.space==='beaver_cave')this.finishSide('side:beaver_dam');}return result.text;}
 cast(id:SpellId,p:Point,target:Point,source:'seal'|'staff'|[RuneId,RuneId]='seal'){
   const g=this.g;if(g.dead)return 'Cần hồi sinh trước.';const error=g.magic.canCast(id);if(error)return error;const def=SPELLS[id];let plot=g.farm.at(target.x,target.z);const plant=g.story.plant,origin=g.itemSpace==='outside'&&plant&&Math.hypot(p.x-plant.x,p.z-plant.z)<6&&Math.hypot(target.x-plant.x,target.z-plant.z)<6;
   if(id==='grow'){if(origin){if(plant!.wateredDays.includes(g.survival.day)||plant!.awake)return 'Hạt đã nhận Gọi Mầm hôm nay.';}else{if(!plot?.seed||plot.growth>=1||Math.hypot(p.x-plot.x,p.z-plot.z)>6)return 'Chọn cây trồng đang lớn trong sáu bước.';if(this.grownPlots.get(plot.id)===g.survival.day)return 'Ô này đã nhận Gọi Mầm hôm nay.';}}
   const stock=g.activeHomestead.stock(g.supplies),staff=g.survival.selected===1&&g.survival.weaponItem&&String(g.survival.weaponItem.id)==='root_staff'&&g.survival.weaponItem.durability>0;
   if(Array.isArray(source)&&[...def.runes].sort().join(':')!==[...source].sort().join(':'))return 'Hai rune này không tạo phép đã chọn.';
   const conductor=()=>{if(source==='staff'){if(g.magic.rank<2||!staff)return false;g.survival.wearWeapon(0);return true;}const cost:Record<string,number>={};for(const key of Array.isArray(source)?source.map(r=>'rune_stone_'+r):['seal_'+id])cost[key]=(cost[key]??0)+1;return g.activeHomestead.pay(g.supplies,cost as Cost);};
   const power=moonPower(g.survival.day),result=Array.isArray(source)?g.magic.pair(source[0],source[1],conductor,power):g.magic.cast(id,conductor,power);if(!result.ok)return result.message;
   if(id==='grow'){if(origin)g.story.waterOrigin(g.survival.day);else{g.farm.boost(plot!);g.story.changeBalance(1);this.grownPlots.set(plot!.id,g.survival.day);}}
   if(id==='root_bridge'){const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz)||1;this.bridge={from:{...p},to:{x:p.x+dx/d*12,y:p.y,z:p.z+dz/d*12},remaining:20};}
   if(id==='bind'&&!g.caveActive&&!g.indoors){this.encounters.bind(target,3);for(const m of g.creatures.values())if(m.hp>0&&chapterCreatureActive(m.variant,g.newMoonNight)&&Math.hypot(m.x-target.x,m.z-target.z)<3)this.bound.set(m.id,2);}
   if(id==='bolt'&&!g.caveActive&&!g.indoors){const b=this.encounters.target(target);if(b&&Math.hypot(b.x-p.x,b.z-p.z)<=def.range){this.encounters.hit(b.kind,18*power,true);this.effects.push({id:'bolt-impact',at:{x:b.x,y:b.y+1,z:b.z}});}else{const mob=[...g.creatures.values()].find(m=>m.hp>0&&chapterCreatureActive(m.variant,g.newMoonNight)&&Math.hypot(m.x-target.x,m.z-target.z)<2&&Math.hypot(m.x-p.x,m.z-p.z)<=def.range);if(mob)g.projectiles.shoot({x:p.x,y:p.y+1.1,z:p.z},{x:mob.x,y:mob.y+1.1,z:mob.z},Math.round(18*power),'bolt');}}
   if(id==='gate'){const outside=g.caveActive||g.indoors?{x:g.position[0],z:g.position[1]}:p,targets=[{x:0,z:3.5},...g.waystones.activated.values()].sort((a,b)=>Math.hypot(a.x-outside.x,a.z-outside.z)-Math.hypot(b.x-outside.x,b.z-outside.z));const t=targets[0];this.relocate={x:t.x,z:t.z+3,exitSpace:true};}
   this.spellEvents.push({id,from:{...p},target:{...target},strength:power});return result.message;
 }
 use(id:string){
   const g=this.g;if(!CHAPTER_CONSUMABLES.some(item=>item===id))return null;if(g.dead)return 'Cần hồi sinh trước.';
   if(id==='mana_potion'&&g.magic.mana>=g.magic.maxMana)return 'Nguyên khí đã đầy.';
   if(id==='honey'&&g.survival.stamina>=100&&g.survival.hunger>=100)return 'Độ no và thể lực đã đầy.';
   if(id==='lotus_soup'&&g.magic.mana>=g.magic.maxMana&&g.survival.hunger>=100&&g.survival.bodyTemperature>=37)return 'Bạn đã ấm, no và đầy Nguyên khí.';
   if(Object.hasOwn(CONSUMABLE_BUFFS,id)&&g.magic.hasBuff(id as keyof typeof CONSUMABLE_BUFFS))return 'Hiệu ứng này vẫn còn · không dùng thêm vật phẩm.';
   if(!g.activeHomestead.pay(g.supplies,{[id]:1} as Cost))return 'Không còn vật phẩm này.';
   if(id==='lotus_soup'){g.magic.addBuff(id,20,1.25);g.survival.hunger=Math.min(100,g.survival.hunger+30);return 'Canh Sen · +30 no, hồi 25 Nguyên khí và làm ấm 1°C trong 20 giây.';}
   if(id==='mana_potion'){g.magic.addBuff(id,10,2);return 'Linh Lực · hồi 20 Nguyên khí trong 10 giây.';}
   if(id==='honey'){g.magic.addBuff(id,30,1);g.survival.hunger=Math.min(100,g.survival.hunger+10);return 'Mật ong · +10 no và hồi 30 thể lực trong 30 giây.';}
   if(id==='rot_antidote'){g.magic.addBuff(id,180);g.poisonRemaining=0;return 'Đã chống Sương Mục trong 180 giây.';}
   if(id==='spirit_water'){g.magic.mana=Math.min(g.magic.maxMana,g.magic.mana+10);g.survival.thirst=Math.min(100,g.survival.thirst+25);return 'Đã uống Nước Thác Linh · +10 Nguyên khí, +25 nước.';}
   g.poisonRemaining=Math.max(30,g.poisonRemaining);return 'Nấm Mục gây độc. Hãy dùng thuốc giải.';
 }
 plantOrigin(p:Point,world:AdventureWorld){const g=this.g;if(!g.story.completed.has('main:10_heart'))return 'Chưa có Hạt Khởi Nguyên.';if(g.story.plant)return 'Hạt đã được gieo.';if(g.indoors||g.caveActive||g.realm.level<1||!this.villageAt(p.x,p.z)||world.heightAt(p.x,p.z)<=world.waterLevel+.1||world.blocked(p.x,p.z,.6))return 'Gieo trên đất trống cạnh Trụ Ấn Làng.';g.story.plant={x:p.x,z:p.z,plantedDay:g.survival.day,wateredDays:[],awake:false};return 'Đã gieo Hạt Khởi Nguyên. Gọi Mầm vào ba ngày khác nhau.';}
 snapshot():ChapterSave{return {version:1,mudTrails:this.mudTrails.snapshot(),puzzles:this.puzzles.snapshot(),resources:this.resources.snapshot(),beeSwarm:this.bees.snapshot(),encounters:this.encounters.snapshot(),grownPlots:[...this.grownPlots],nightDeerDay:this.nightDeerDay,researchSeconds:this.researchSeconds,meadowInsight:this.meadowInsight,mudRemaining:this.mudRemaining,catches:{...this.catches},caughtFireflies:[...this.caughtFireflies],hunterTrail:this.hunterTrail,damChoice:this.damChoice,fogExposure:this.fogExposure,fallsChest:this.fallsChest,treasureClaimed:this.treasureClaimed,bridge:this.bridge?{from:{...this.bridge.from},to:{...this.bridge.to},remaining:this.bridge.remaining}:null,ambushSerial:this.ambushSerial};}
 restore(v:unknown){const s=v as ChapterSave;if(s?.version!==1)return;this.mudTrails.restore(s.mudTrails);this.bees.restore(s.beeSwarm);this.meadowInsight=s.meadowInsight===true;this.gateTouched=false;this.grownPlots.clear();this.bound.clear();this.bossSwing=null;this.harvestWait=0;this.bridge=null;this.ambushSerial=Number.isSafeInteger(s.ambushSerial)&&s.ambushSerial!>=0?Math.min(1e7,s.ambushSerial!):0;const bridge=s.bridge;if(bridge&&[bridge.from,bridge.to].every(p=>p&&[p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6))&&Number.isFinite(bridge.remaining)&&bridge.remaining>0&&bridge.remaining<=20&&Math.hypot(bridge.to.x-bridge.from.x,bridge.to.z-bridge.from.z)<=12.1)this.bridge={from:{...bridge.from},to:{...bridge.to},remaining:bridge.remaining};this.caughtFireflies.clear();this.hunterTrail=s.hunterTrail===true;this.damChoice=s.damChoice==='keep'||s.damChoice==='break'?s.damChoice:null;this.fogExposure=Number.isFinite(s.fogExposure)?Math.max(0,Math.min(20,s.fogExposure!)):0;this.marshFooting=false;this.fallsChest=s.fallsChest===true;this.treasureClaimed=s.treasureClaimed===true;this.catches={carp:0,catfish:0};for(const key of ['carp','catfish']as const)if(Number.isSafeInteger(s.catches?.[key])&&s.catches![key]>=0&&s.catches![key]<1e6)this.catches[key]=s.catches![key];if(Array.isArray(s.caughtFireflies))for(const [id,day]of s.caughtFireflies.slice(0,12))if(FIREFLY_POINTS.some(n=>n.id===id)&&Number.isSafeInteger(day)&&day>=0)this.caughtFireflies.set(id,day);this.mudRemaining=Number.isFinite(s.mudRemaining)?Math.max(0,Math.min(3,s.mudRemaining!)):0;this.puzzles.restore(s.puzzles);this.resources.restore(s.resources);this.encounters.restore(s.encounters);if(Array.isArray(s.grownPlots))for(const [id,day]of s.grownPlots.slice(0,256))if(typeof id==='string'&&/^-?\d+:-?\d+$/.test(id)&&Number.isSafeInteger(day)&&day>=1)this.grownPlots.set(id,day);if(Number.isInteger(s.nightDeerDay)&&s.nightDeerDay>=0)this.nightDeerDay=s.nightDeerDay;if(Number.isFinite(s.researchSeconds))this.researchSeconds=Math.max(0,Math.min(5,s.researchSeconds));this.syncProgress();}
}
