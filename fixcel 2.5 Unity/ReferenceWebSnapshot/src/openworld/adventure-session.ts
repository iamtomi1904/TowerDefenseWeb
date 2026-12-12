import {snapInterior} from './interior-grid.ts';
import {isPlayerBridge,bridgeDeckPoint,bridgePlacement,playerBridgeHeight} from './player-bridge.ts';
import {structureCondition,damageStructure,weatherStructure,wornStructureRefund,type StructureCondition} from './structure-condition.ts';
import {residentCanWork} from './town-clinic.ts';
import {PUBLIC_BUILDING_ART} from './public-building-art.ts';
import {marketVisit} from './town-market.ts';
import {VillageAgriculture,VILLAGE_DONATIONS} from './village-agriculture.ts';
import {buildingBodyFootprint,buildingFootprint,footprintDistance,footprintsOverlap,footprintSamples,type Footprint} from './building-footprint.ts';
import {RoadGrid,civicWardAt,onBuiltRoad,activeWatchtowers} from './town-infrastructure.ts';
import {allocateHousing,assignHousing,type TownHome} from './town-housing.ts';
import {closedEnclosure,penLighting,linkedPenGate,baitReachable,penNearWater} from './ranch-security.ts';
import {nightKey} from './magic.ts';
import {applyFarmInfrastructure,supplyWellWater} from './farm-infrastructure.ts';
import {TownIndustry,townDashboard} from './town-operations.ts';
import {PUBLIC_BUILDINGS,architectureFor,houseDoorOffset} from './building-architecture.ts';
import {Husbandry,RANCH_SPECIES,isRanchSpecies,isRanchFood,cageSpecies,type RanchSpecies,type RanchPen} from './husbandry.ts';
import {farmBuilding} from './farm-buildings.ts';
import {ConstructionProjects,houseUpgradeCost,upgradeTier,rotationQuarter,buildingFacing} from './construction.ts';
import {newMoonNight} from './magic.ts';
import {onOldBridge} from './chapter-crossings.ts';
import {BEACON_RADIUS,beaconNight} from './handcrafted-sites.ts';
import {CHAPTER_CREATURES,mossPhotosynthesizing,chapterCreatureActive,chapterCreatureDrops,isChapterCreature,type ChapterCreature} from './chapter-creatures.ts';
import {QUEST_ITEMS} from './chapter-items.ts';
import {Dodge} from './dodge.ts';
import {Waystones} from './landmarks.ts';
import {Tutorial} from './tutorial.ts';
import {StoryQuests,MagicState} from './story-quests.ts';
import {ChapterGameplay} from './chapter-gameplay.ts';
import {chapterRingAt as ringAt,chapterScaledDamage as scaledDamage} from './difficulty.ts';
import {hash32} from './site-sampler.ts';
import {TerrainForaging}from './terrain-foraging.ts';
import {Fishing}from './fishing.ts';
import {Farming,CROPS,cropDefinition,farmPlotLimit,villagePlotLimit,type CropSeed}from './farming.ts';
import {ANIMALS}from './catalog-data.ts';
import {FUEL_SECONDS,HEAT_STATIONS,consumeFuel} from './station-fuel.ts';
import {RealmState}from './realm-state.ts';
import {validSpace}from './ground-items.ts';
import {BAG_CAPACITY,usedSlots,roomFor} from './inventory-rules.ts';
import {Projectiles} from './projectiles.ts';
import {Wildlife,isPopulationSlimeId} from './wildlife.ts';
import type {SpaceId} from './ground-items.ts';
import {CATALOG_RECIPES,CATALOG_FURNITURE,NATURE_RULES} from './catalog-data.ts';
import {rollDrops} from './drop-tables.ts';
import {PROCESSING} from './homestead.ts';
import {hasNaturalFooting} from './forest-placement.ts';
import {CombatChain,pushCreature} from './combat.ts';
import {harvestTool} from './harvesting.ts';
import {foodInfo,foodNote} from './food.ts';
import {Exploration} from './exploration.ts';
import {forestResource} from './forest-data.ts';
import {allowsHabitat,type HabitatSample} from './forest-ecology.ts';
import {GroundItems, type GroundItem} from './ground-items.ts';
import type {PropKind} from './presets';
import {SurvivalState, GEAR, type GearId, type SurvivalSnapshot} from './survival.ts';
import {avatarId, type AvatarId} from './avatar.ts';
import {HomesteadState, BLUEPRINTS, HOUSES, RESOURCES, type BlueprintId, type HomesteadSnapshot, type ResourceId, type Cost, type Stock} from './homestead.ts';

export const ADVENTURE_SAVE_KEY = 'the-world-adventure-v1';
/** Three player-owned world slots. The legacy key is migrated into slot 1 once. */
export const ADVENTURE_SLOT_KEYS = [
  `${ADVENTURE_SAVE_KEY}:slot-1`,
  `${ADVENTURE_SAVE_KEY}:slot-2`,
  `${ADVENTURE_SAVE_KEY}:slot-3`,
] as const;
export const ADVENTURE_SEED = 20261125;
export type Supplies = {wood: number; stone: number; gel: number; food: number};
export interface Point {x: number; y: number; z: number}
export interface AdventureWorld {visibleAt?(x:number,z:number):boolean;heightAt(x: number, z: number): number; blocked(x: number, z: number, radius: number): boolean;spawnAllowed?(x:number,z:number):boolean; waterLevel: number;waterLevelAt?(x:number,z:number):number;watercourseAt?(x:number,z:number):{kind:'river'|'stream'}; habitatAt?(x:number,z:number):HabitatSample;biomeAt?(x:number,z:number):{temp:number}}
export interface ResourceNode extends Point {id: string; kind: PropKind; removed: boolean}
export interface Creature extends Point {variant?:ChapterCreature;id: string; homeX: number; homeZ: number; hp: number; maxHp?:number; state: 'roam' | 'chase' | 'windup' | 'recover' | 'return' | 'dead'; timer: number; flash: number; aimX: number; aimZ: number}
export interface House extends Point,StructureCondition {rotation?:number}
export type StructureKind = 'house' | keyof typeof CATALOG_FURNITURE;
export interface Structure extends Point,StructureCondition {gateOpen?:boolean;rotation?:number;irrigationDay?:number;wellWaterDay?:number;wellWaterRemaining?:number;storage?:Cost;id: string; kind: Exclude<StructureKind, 'house'>}
export const BUILDINGS: Record<StructureKind, {name: string; wood: number; stone: number; cost: Cost}> = {...CATALOG_FURNITURE,
  house: {name: 'Chòi lá', wood: 12, stone: 6, cost: HOUSES[1].cost},
  workbench: {name: 'Bàn thao tác', wood: 6, stone: 2, cost: {wood: 6, stone: 2}},
  campfire: {name: 'Lửa trại', wood: 4, stone: 2, cost: {wood: 4, stone: 2}},
  forge: {name: 'Lò rèn thô sơ', wood: 8, stone: 16, cost: {wood: 8, stone: 16, clay: 8}},
  bed: {name: 'Giường rơm', wood: 4, stone: 0, cost: {wood: 4, fiber: 6, cord: 1}},
  chest: {name: 'Rương gỗ', wood: 4, stone: 0, cost: {wood: 4, plank: 2, cord: 1}}
};
export interface AdventureEvent extends Point {type: 'harvest' | 'hit' | 'kill' | 'hurt' | 'death'; kind: PropKind|string; text: string; combo?: number; targetId?: string; pushed?: boolean}
interface Swing {target: string; elapsed: number; committed: boolean}
export interface AdventureSnapshot {villageAgriculture?:ReturnType<VillageAgriculture['snapshot']>;townIndustry?:ReturnType<TownIndustry['snapshot']>;husbandry?:ReturnType<Husbandry['snapshot']>;construction?:ReturnType<ConstructionProjects['snapshot']>;pendingTerrainMigration?:boolean;dodgeCooldown?:number;
  chapter?:ReturnType<ChapterGameplay['snapshot']>;
  storyVersion?:1;story?:ReturnType<StoryQuests['snapshot']>;magic?:ReturnType<MagicState['snapshot']>;
  waystones?:ReturnType<Waystones['snapshot']>;
  worldGeneration?:1|2;
  tutorial?:string[];slimeRespawns?:[string,number][];slimeDefeated?:number;deathReason?:string;
  terrainForaging?:ReturnType<TerrainForaging['snapshot']>;stationWaterType?:Record<string,string>;
  fishing?:ReturnType<Fishing['snapshot']>;
  farm?:ReturnType<Farming['snapshot']>;
  stationFuel?:Record<string,number>;torchRemaining?:number;poisonRemaining?:number;
  realm?:ReturnType<RealmState['snapshot']>;
  debugInventory?:boolean;stationWater?:Record<string,number>;
  lootedSites?:string[];regrowth?:{id:string;day:number;x:number;z:number}[];harvestCycles?:Record<string,number>;
  wildlife?:ReturnType<Wildlife['snapshot']>;
  craftJobs?: {id:string;kind:'gear'|'process';remaining:number;origin?:Point;space?:SpaceId;stationId?:string}[];
  version: 1 | 2 | 3; explored?: ReturnType<Exploration['snapshot']>|string[]; seed: number; hp: number; supplies: Supplies; axe: boolean; house: House | null;
  position: [number, number]; avatar: AvatarId; removed: string[];
  nodes: string[]; killed: string[]; creatures: Creature[]; savedAt: number;
  survival?: SurvivalSnapshot; structures?: Structure[];
  homestead?: HomesteadSnapshot; resourceDamage?: Record<string, number>; quickbar?: (string | null)[]; groundItems?: GroundItem[];
}
const START_NODES: [PropKind, number, number][] = [
  ['pine_tree', -8, 4], ['pine_tree', 8, 4], ['pine_tree', -10, -4], ['pine_tree', 10, -4],
  ['pine_tree', -4, 11], ['pine_tree', 4, 11], ['boulder', -8, -8], ['boulder', 8, -8],
  ['boulder', -13, 4], ['boulder', 13, 4], ['mushroom', -4, -6], ['mushroom', 4, -6]
  ,['loose_branch', 5, 0], ['loose_branch', -5, 0], ['pebble', 0, 6], ['pebble', 0, -6],
  ['fiber_patch', -6, -3], ['fiber_patch', 6, -3], ['clay', -12, -13], ['boulder', 12, -13], ['oak_tree', 52, 62]
];
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** Single-player rules. Renderer, DOM, storage and design-preview state are deliberately outside. */
export class AdventureSession {
  get newMoonNight(){return newMoonNight(this.survival.day,this.survival.hour);}
  readonly terrainForaging=new TerrainForaging();readonly stationWaterType:Record<string,string>={};
  readonly fishing=new Fishing();private fishingNotice='';
  takeFishingNotice(){const text=this.fishingNotice;this.fishingNotice='';return text;}
  tryFishing(point:Point,player:Point,world:AdventureWorld):string|null{
    const rod=this.survival.selected===1?this.survival.weaponItem:null;if(!rod||!['fishing_rod','fishing_rod_good'].includes(rod.id))return null;if(this.dead||this.indoors||this.caveActive)return 'Chỉ câu từ bờ hoặc chỗ nước cạn ngoài trời.';
    if(this.fishing.cast)return this.fishing.cast.phase==='bite'?this.reelFishing(player,world):'Đợi phao chìm rồi bấm R hoặc Kéo cần.';
    if(world.waterLevel-world.heightAt(player.x,player.z)>.95)return 'Đứng trên bờ hoặc nước cạn để thả câu.';const target=[...this.wildlife.animals.values()].filter(a=>['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(a.species)&&Math.hypot(a.x-point.x,a.z-point.z)<4&&Math.hypot(a.x-player.x,a.z-player.z)>=2&&Math.hypot(a.x-player.x,a.z-player.z)<=12).sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];if(!target)return 'Bấm vùng nước gần cá đang bơi, cách bạn 2–12 bước.';
    if(this.survival.stamina<3)return 'Chưa đủ thể lực để thả câu.';for(let i=1;i<10;i++){const t=i/10,x=player.x+(target.x-player.x)*t,z=player.z+(target.z-player.z)*t;if(world.heightAt(x,z)>player.y+1.4||world.blocked(x,z,.12))return 'Dây câu bị chắn bởi cây hoặc vách; chọn chỗ thoáng.';}
    const stock=this.activeHomestead.stock(this.supplies),bait=stock.wood_grub>0?'wood_grub':'grass_seed';if(!this.activeHomestead.pay(this.supplies,{[bait]:1}))return 'Cần mồi: 1 ấu trùng gỗ hoặc 1 hạt cỏ.';this.survival.stamina-=3;this.fishing.start(ADVENTURE_SEED,target.id,rod.uid,player,{x:target.x,y:world.waterLevel+.05,z:target.z},rod.id==='fishing_rod_good'?1.25:1);return 'Đã thả câu · giữ yên, chờ phao chìm rồi R để kéo trong 2 giây.';
  }
  private wearFishing(uid:string){const item=this.survival.gear.find(g=>g.uid===uid&&['fishing_rod','fishing_rod_good'].includes(g.id));if(item)item.durability=Math.max(0,item.durability-1);}
  cancelFishing():string{const c=this.fishing.cast;if(c)this.wearFishing(c.weapon);this.fishing.cancel();return 'Đã thu dây · mồi đã dùng.';}
  reelFishing(player:Point,world:AdventureWorld):string{const cast=this.fishing.cast;if(!cast)return 'Chưa thả câu.';if(cast.phase!=='bite')return 'Cá chưa cắn câu · chờ phao chìm.';if(Math.hypot(player.x-cast.origin.x,player.z-cast.origin.z)>1.2||this.survival.weaponItem?.uid!==cast.weapon){this.wearFishing(cast.weapon);this.fishing.cancel();return 'Đã rời chỗ hoặc đổi cần · cá thoát.';}this.wearFishing(cast.weapon);const id=this.fishing.reel()!,hit=this.wildlife.hit(id,999,this.survival.day);if(!hit)return 'Cá đã bơi đi.';this.chapter.recordCatch(hit.animal.species);this.loot.spawn(hit.drops,{...player,y:Math.max(player.y,world.waterLevel-.4)},'outside');return 'Đã kéo được '+ANIMALS[hit.animal.species].name+' · vật phẩm rơi cạnh bạn · R để nhặt.';}
  readonly townIndustry=new TownIndustry();
  readonly villageAgriculture=new VillageAgriculture();
  readonly communityStructures:Structure[]=[];
  readonly communityRoads=new RoadGrid();
  bridgeHeightAt(x:number,z:number,base:number){return playerBridgeHeight(x,z,base,this.structures);}
  roadMoveFactor(p:Point){return !this.indoors&&!this.caveActive&&!this.story.dream.active&&(this.communityRoads.contains(p)||onBuiltRoad(p,this.structures)||Math.abs((playerBridgeHeight(p.x,p.z,-Infinity,this.structures)??Infinity)-p.y)<.4)?1.2:1;}
  private guardStrikes=new Map<string,number>();
  guardDefend(id:string,position:Point,world:AdventureWorld){
    if(this.dead||this.indoors||this.caveActive||this.survival.hour>=6&&this.survival.hour<18)return false;
    const resident=this.realm.residents.find(r=>r.id===id)??this.villageAgriculture.realm.residents.find(r=>r.id===id);
    if(resident?.role!=='guard'||!residentCanWork(resident)||(this.guardStrikes.get(id)??-Infinity)>this.survival.elapsed)return false;
    const reachable=(a:Point)=>Math.abs(a.y-position.y)<1&&Math.hypot(a.x-position.x,a.z-position.z)<3.2&&!world.blocked((a.x+position.x)/2,(a.z+position.z)/2,.15);
    const target=[...this.creatures.values()].filter(a=>a.hp>0&&chapterCreatureActive(a.variant,this.newMoonNight)&&reachable(a)).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0];
    const predator=target?null:[...this.wildlife.animals.values()].filter(a=>a.hp>0&&['animal_wolf','animal_fox'].includes(a.species)&&reachable(a)).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0];
    if(!target&&!predator)return false;this.guardStrikes.set(id,this.survival.elapsed+1.2);
    if(target){target.hp=Math.max(0,target.hp-8);target.flash=.2;target.state='recover';target.timer=.6;if(!target.hp){this.killed.add(target.id);this.slimeRespawns.set(target.id,this.survival.day+3);}}
    else if(predator){this.wildlife.hit(predator.id,8,this.survival.day);if(predator.hp>0){predator.state='flee';predator.timer=3;}}
    const hit=target??predator!;if(hit.hp>0){resident.health=Math.max(25,(resident.health??100)-2);resident.stamina=Math.max(0,(resident.stamina??100)-3);if(target)resident.poisoned=true;}this.events.push({...hit,type:hit.hp>0?'hit':'kill',kind:'village_guard',text:resident.name+' đánh chặn',targetId:hit.id});return true;
  }
  get publicStaffedTowers(){return activeWatchtowers(this.communityStructures,this.villageAgriculture.realm.residents.filter(r=>residentCanWork(r)&&r.role==='guard').length);}
  get staffedTowers(){return activeWatchtowers(this.structures,this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='guard').length);}

  readonly husbandry=new Husbandry();
  readonly construction=new ConstructionProjects();
  readonly farm=new Farming();private farmWorld?:AdventureWorld;private farmClimate:(x:number,z:number)=>{temperature:number;moisture:number;canopy?:number}=(x,z)=>({temperature:.6,moisture:.5,canopy:0});
  private playerY:number|null=null;
  private ranchSecurityKey='';private ranchSecurity=new Map<string,{enclosed:boolean;lit:boolean}>();
  toggleRanchLure(){this.husbandry.lureEnabled=!this.husbandry.lureEnabled;return this.husbandry.lureEnabled?'Đã bật nhử thú · chọn thức ăn ưa thích từ ô nhanh.':'Đã cất mồi nhử.';}
  setRanchBait(food:string):string|null{if(!isRanchFood(food))return null;if((this.activeHomestead.stock(this.supplies)[food as ResourceId]??0)<1)return 'Không còn thức ăn này để nhử.';this.husbandry.lureFood=food as ResourceId;return 'Đang cầm '+RESOURCES[food as ResourceId]+' để nhử · mỗi thú nhận một phần, sẽ theo bạn một lúc.';}
  togglePenGate(id:string){const p=this.nearPen(id);if(!p)return 'Đến gần chuồng ngoài trời.';p.gateClosed=!p.gateClosed;const gate=linkedPenGate(p,this.structures);if(gate)gate.gateOpen=!p.gateClosed;this.ranchSecurityKey='';return p.gateClosed?'Đã đóng cổng chuồng.':'Đã mở cổng chuồng.';}
  waterRanchAnimal(id:string){const a=this.husbandry.animals.get(id);if(!a||!this.nearPen(a.pen))return 'Đến gần vật nuôi.';return this.husbandry.waterAnimal(id,c=>this.activeHomestead.pay(this.supplies,c));}
  catchInCage(id:string){const a=this.wildlife.animals.get(id);if(!a||!isRanchSpecies(a.species)||!cageSpecies(a.species)||this.dead||this.indoors||this.caveActive||Math.hypot(a.x-this.position[0],a.z-this.position[1])>4.5||this.playerY!==null&&Math.abs(a.y-this.playerY)>1.5||this.farmWorld&&!baitReachable(a,{x:this.position[0],y:this.playerY??a.y,z:this.position[1]},this.farmWorld))return 'Đến gần gà lôi, cút, vịt, thỏ hoặc sóc để dùng lồng.';if(this.husbandry.carried.length>=3)return 'Bạn chỉ mang tối đa ba lồng có thú.';if(this.husbandry.captured.has(id))return 'Thú này đã được đưa vào trại.';if(!this.activeHomestead.pay(this.supplies,{animal_cage:1}))return 'Cần một lồng bắt thú nhỏ.';this.husbandry.carry(a.species,id,(a.luredUntil??0)>this.survival.elapsed?34:0);this.wildlife.animals.delete(id);return 'Đã bắt vào lồng · mang đến chuồng phù hợp rồi thả.';}
  releaseCage(id:string,penId:string){const cage=this.husbandry.carried.find(c=>c.id===id),pen=this.nearPen(penId);if(!cage||!pen)return 'Đến gần chuồng để thả thú.';const a=this.husbandry.add(cage.species,this.survival.day,false,pen.id);if(!a)return 'Chuồng không phù hợp, thiếu bờ nước hoặc đã đầy.';a.taming=cage.taming;a.friendship=cage.taming?26:10;this.husbandry.carried.splice(this.husbandry.carried.indexOf(cage),1);if(this.inventoryRoom('animal_cage')>0)this.activeHomestead.add(this.supplies,'animal_cage',1);else this.loot.spawn({animal_cage:1},{x:this.position[0],y:pen.y,z:this.position[1]},'outside');return 'Đã thả thú vào chuồng; lồng trống dùng lại được.';}
  private raidPen(id:string,predator:string){if(this.husbandry.raid(id,nightKey(this.survival.day,this.survival.hour))){const building=this.structures.find(b=>b.id===id);if(building)damageStructure(building,12);this.realm.farmNotice(this.survival.day,'ranch-raid','Thú bị '+(predator.startsWith('slime:')?'slime':'thú săn mồi')+' làm hoảng · kiểm tra cổng, hàng rào và đèn. Vật nuôi vẫn an toàn.');}}
  private grazingCacheTime=-Infinity;private grazingCache:{id:string;x:number;y:number;z:number}[]=[];
  private get grazingTargets(){if(this.survival.elapsed-this.grazingCacheTime>=0&&this.survival.elapsed-this.grazingCacheTime<1)return this.grazingCache;this.grazingCacheTime=this.survival.elapsed;return this.grazingCache=[['player',this.farm],['village',this.villageAgriculture.farm]].flatMap(([owner,farm])=>[...(farm as Farming).plots.values()].filter(p=>p.seed&&['carrot_seed','wheat_seed','berry_seed','grass_seed'].includes(p.seed)&&p.growth>=.5&&(p.lastGrazeDay??0)<this.survival.day).map(p=>({id:owner+':'+p.id,x:p.x,y:p.y,z:p.z})));}
  grazeCrop(id:string,animalId:string,world:AdventureWorld){
    const split=id.indexOf(':'),publicFarm=id.slice(0,split)==='village',farm=publicFarm?this.villageAgriculture.farm:this.farm,p=farm.plots.get(id.slice(split+1)),a=this.wildlife.animals.get(animalId),day=this.survival.day;
    if(!p?.seed||!a||a.hp<=0||!['animal_rabbit','animal_boar'].includes(a.species)||!['carrot_seed','wheat_seed','berry_seed','grass_seed'].includes(p.seed)||p.growth<.5||(p.lastGrazeDay??0)>=day||(a.lastCropDay??0)>=day||Math.hypot(p.x-a.x,p.z-a.z)>2.6||!baitReachable(a,p,world))return false;
    p.lastGrazeDay=a.lastCropDay=day;p.cycle++;p.growth=0;p.fertilized=false;p.fertilizer=null;p.drySeconds=0;if(!cropDefinition(p.seed).perennial)p.seed=null;else p.established=true;
    (publicFarm?this.villageAgriculture.realm:this.realm).farmNotice(day,'crop-grazing','Thỏ hoặc lợn rừng đã ăn một luống không được chắn. Dựng hàng rào và đóng cổng để bảo vệ ruộng.');return true;
  }
  private raidTargets(){if(this.survival.hour>=6&&this.survival.hour<18)return [];return [...this.husbandry.pens.values()].filter(p=>this.husbandry.residents(p.id).length&&!(this.ranchSecurity.get(p.id)?.enclosed&&p.gateClosed)&&!this.ranchSecurity.get(p.id)?.lit&&!this.protectedAt(p.x,p.z)&&!(this.torchRemaining>0&&Math.hypot(this.position[0]-p.x,this.position[1]-p.z)<12));}
  private nearPen(id:string){const p=this.husbandry.pens.get(id);return p&&!this.dead&&!this.indoors&&!this.caveActive&&Math.hypot(p.x-this.position[0],p.z-this.position[1])<10&&(this.playerY===null||Math.abs(p.y-this.playerY)<1.5)?p:null;}
  private penHasTrough(p:RanchPen){return this.structures.some(s=>s.kind==='feed_trough'&&Math.hypot(s.x-p.x,s.z-p.z)<12&&Math.abs(s.y-p.y)<.9);}
  fillPen(id:string){if(!this.nearPen(id))return 'Đến gần chuồng ngoài trời.';if(!this.penHasTrough(this.husbandry.pens.get(id)!))return 'Xây máng ăn và nước cạnh chuồng trước.';return this.husbandry.fill(id,this.activeHomestead.stock(this.supplies),c=>this.activeHomestead.pay(this.supplies,c));}
  drainPenTrough(id:string){const p=this.nearPen(id);if(!p)return 'Đến gần chuồng ngoài trời.';let count=0;for(const [key,n]of Object.entries(p.foodStocks??{})){const food=key as ResourceId,amount=Math.min(n??0,this.inventoryRoom(food));if(amount<=0)continue;this.activeHomestead.add(this.supplies,food,amount);p.foodStocks![food]!-=amount;p.food=Math.max(0,p.food-amount);count+=amount;}const water=Math.min(p.water,this.inventoryRoom('clean_water'));if(water>0){this.activeHomestead.add(this.supplies,'clean_water',water);p.water-=water;count+=water;}return count?'Đã rút '+count+' phần thức ăn/nước còn lại về túi.':'Máng trống hoặc túi đã đầy; khẩu phần bản lưu cũ không hoàn thành vật phẩm khác.';}
  feedRanchAnimal(id:string){const a=this.husbandry.animals.get(id);if(!a||!this.nearPen(a.pen))return 'Đến gần vật nuôi.';return this.husbandry.feed(id,this.activeHomestead.stock(this.supplies),c=>this.activeHomestead.pay(this.supplies,c));}
  moveRanchAnimal(id:string,destination:string){const a=this.husbandry.animals.get(id);if(!a||!this.nearPen(a.pen)||!this.nearPen(destination))return 'Đứng gần cả hai chuồng ngoài trời để chuyển vật nuôi.';return this.husbandry.move(id,destination);}
  breedRanchAnimal(id:string){const a=this.husbandry.animals.get(id);if(!a||!this.nearPen(a.pen))return 'Đến gần chuồng.';return this.husbandry.breed(id,this.survival.day,this.activeHomestead.stock(this.supplies),c=>this.activeHomestead.pay(this.supplies,c));}
  collectPen(id:string,manure=false){const p=this.nearPen(id);if(!p)return 'Đến gần chuồng ngoài trời.';const source:Cost=manure?{manure:p.manure}:p.products;let count=0;for(const [key,n]of Object.entries(source)){const id=key as ResourceId,amount=Math.min(n??0,this.inventoryRoom(id));if(!amount)continue;this.activeHomestead.add(this.supplies,id,amount);if(manure)p.manure-=amount;else p.products[id]=(p.products[id]??0)-amount;count+=amount;}return count?'Đã thu '+count+' sản phẩm.':'Chưa có sản phẩm hoặc túi đã đầy.';}
  captureRanchAnimal(id:string){const a=this.wildlife.animals.get(id);if(!a||!isRanchSpecies(a.species)||this.dead||this.indoors||this.caveActive||Math.hypot(a.x-this.position[0],a.z-this.position[1])>4.5||this.playerY!==null&&Math.abs(a.y-this.playerY)>1.5||this.farmWorld&&!baitReachable(a,{x:this.position[0],y:this.playerY??a.y,z:this.position[1]},this.farmWorld))return 'Đến gần loài có thể thuần hóa.';const species=a.species,p=[...this.husbandry.pens.values()].find(p=>!p.gateClosed&&p.kind===RANCH_SPECIES[species].pen&&Math.abs(p.y-a.y)<1&&Math.abs(p.x-a.x)<=buildingFootprint(p.kind,p.rotation).width/2&&Math.abs(p.z-a.z)<=buildingFootprint(p.kind,p.rotation).depth/2&&this.husbandry.residents(p.id).length<farmBuilding(p.kind)!.capacity);
    if(!p)return 'Dẫn thú vào trong chuồng phù hợp còn chỗ, mở cổng trước.';if((a.luredUntil??0)<=this.survival.elapsed)return 'Cầm thức ăn nhử thú đi theo trước, hoặc dùng lồng bắt thú nhỏ.';const animal=this.husbandry.add(species,this.survival.day,false,p.id);if(!animal)return 'Chuồng không phù hợp hoặc đã đầy.';animal.taming=34;animal.friendship=26;animal.hunger=100;this.husbandry.captured.add(id);this.wildlife.animals.delete(id);return 'Đã dẫn vào chuồng · cho ăn thêm để thuần hóa.';}
  private updateRanch(world:AdventureWorld){for(const [id,p]of this.husbandry.pens)if(!this.structures.some(s=>s.id===id)&&!this.husbandry.residents(id).length)this.husbandry.pens.delete(id);for(const b of this.structures){if(!['poultry_coop','small_hutch','large_barn'].includes(b.kind))continue;const nearWater=penNearWater(b,world);this.husbandry.ensurePen(b.id,b.kind as RanchPen['kind'],b,nearWater);}
    const migrated=this.husbandry.migrateLegacy(this.realm.livestock,this.survival.day);if(migrated)this.realm.farmNotice(this.survival.day,'legacy-stock','Đã đưa '+migrated+' con giống mua trước đây về chuồng còn chỗ.');
    const key=this.structures.filter(s=>['fence','pen_gate','lamp_post','firefly_jar'].includes(s.kind)).map(s=>[s.id,s.x,s.y,s.z,s.rotation,s.gateOpen].join(':')).join('|')+';'+[...this.husbandry.pens.values()].map(p=>[p.id,p.x,p.y,p.z,p.gateClosed].join(':')).join('|');
    if(key!==this.ranchSecurityKey){this.ranchSecurityKey=key;this.ranchSecurity.clear();for(const p of this.husbandry.pens.values()){const gate=linkedPenGate(p,this.structures);if(gate)p.gateClosed=!gate.gateOpen;this.ranchSecurity.set(p.id,{enclosed:closedEnclosure(p,this.structures),lit:penLighting(p,this.structures)});}}
    const workers=this.realm.meals.workAllowed(this.survival.day)?this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='rancher').length:0;let cared=0,careDay=0;const visited=new Set<string>();
    const collect=(p:RanchPen,day:number)=>{this.realm.stockLedger.setDay(day);const stock=this.realm.stock;for(const [id,n]of Object.entries(p.products))stock[id as ResourceId]=(stock[id as ResourceId]??0)+n!;p.products={};if(p.manure){stock.manure=(stock.manure??0)+p.manure;p.manure=0;}};
    this.husbandry.advanceDay(this.survival.day,p=>this.penHasTrough(p),(p,day)=>{if(careDay!==day){careDay=day;cared=0;}if(cared++>=Math.floor(workers*4*this.townWorkEfficiency)+(this.townWorkEfficiency>1&&day%5<Math.round((workers*4*.2%1)*5)?1:0))return;if(!this.penHasTrough(p))return;const stock=this.realm.stock;
      visited.add(day+':'+p.id);this.husbandry.fill(p.id,stock,c=>{for(const [id,n]of Object.entries(c))if((stock[id as ResourceId]??0)<n!)return false;for(const [id,n]of Object.entries(c))stock[id as ResourceId]=(stock[id as ResourceId]??0)-n!;return true;});collect(p,day);
    },(p,day)=>{if(visited.has(day+':'+p.id))collect(p,day);});this.realm.stockLedger.setDay(this.survival.day);
  }
  syncResidentHomes(){const ids=new Set(this.structures.filter(s=>s.kind==='villager_home').map(s=>s.id));for(const h of this.realm.houses.values())if(h.purpose==='residents'&&!ids.has(h.id)&&this.realm.current!==h.id)this.realm.houses.delete(h.id);for(const b of this.structures)if(b.kind==='villager_home')this.realm.ensureResidentHome(b.id,b);}
  get townHomes():TownHome[]{this.syncResidentHomes();return [...(this.house?[{id:'home:1',label:'Nhà chính',...this.house,beds:this.homestead.interior.objects.filter(o=>o.kind==='bed').length}]:[]),...this.realm.owned.map(h=>({id:h.id,label:h.label,x:h.x,y:h.y,z:h.z,beds:h.home.interior.objects.filter(o=>o.kind==='bed').length})),...this.structures.filter(s=>s.kind==='villager_home').map(s=>({id:s.id,label:'Nhà dân '+s.id.split(':').at(-1),x:s.x,y:s.y,z:s.z,beds:this.realm.houses.get(s.id)?.home.interior.objects.filter(o=>o.kind==='bed').length??0}))];}
  get townBeds(){return this.townHomes.reduce((n,h)=>n+h.beds,0);}
  syncTownHousing(){return allocateHousing(this.realm.residents,this.townHomes);}
  assignResidentHome(id:string,home:string){return assignHousing(this.realm.residents,this.townHomes,id,home);}
  residentHome(id:string){const r=this.realm.residents.find(r=>r.id===id);return this.townHomes.find(h=>h.id===r?.home);}
  private workEntrance(b:{x:number;y:number;z:number;kind:string;rotation?:number},padding=1){const f=buildingFacing(b.rotation),box=buildingFootprint(b.kind,b.rotation);return {x:b.x+f.x*(box.width/2+padding),y:b.y,z:b.z+f.z*(box.depth/2+padding)};}
  residentWork(id:string){const r=this.realm.residents.find(r=>r.id===id),h=this.residentHome(id);if(!r)return null;const index=this.realm.residents.filter(v=>v.role===r.role).findIndex(v=>v.id===id);let targets:{x:number;z:number}[]=[];
    if(r.role==='farmer')targets=[...this.farm.plots.values()].filter(p=>p.owner==='village').map(p=>({x:p.x+1.4,z:p.z}));
    else if(r.role==='builder')targets=[...this.construction.projects.values()].filter(p=>Object.keys(this.construction.needed(p)).length>0).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||a.id.localeCompare(b.id)).map(p=>{const box=buildingFootprint(p.kind,p.rotation),f=buildingFacing(p.rotation);return {x:p.x+f.x*(box.width/2+1.2),z:p.z+f.z*(box.depth/2+1.2)};});
    else if(r.role==='rancher')targets=[...this.husbandry.pens.values()].map(p=>({x:p.x+buildingFootprint(p.kind,p.rotation).width/2+1,z:p.z}));
    else if(r.role==='guard'&&this.staffedTowers.length)targets=this.staffedTowers.map(b=>({x:b.x,z:b.z+4}));
    else {const kinds=r.role==='processor'?['windmill','workbench','compost_bin','dining_hall','clay_stove','soaking_vat','weaving_rack']:r.role==='artisan'?['workbench','forge']:r.role==='guard'?['watchtower','town_hall','central_warehouse']:[];targets=this.structures.filter(b=>kinds.includes(b.kind)).map(b=>{const p=this.workEntrance(b);return {x:p.x,z:p.z};});}
    return targets.length?targets[index%targets.length]:h?{x:h.x+4,z:h.z+5}:null;}
  publicResidentWork(id:string):Point|null{const residents=this.villageAgriculture.realm.residents,r=residents.find(r=>r.id===id);if(!r)return null;const index=residents.filter(v=>v.role===r.role).findIndex(v=>v.id===id);
    if(r.role==='farmer'){const plots=[...this.villageAgriculture.farm.plots.values()],p=plots[Math.floor(index*plots.length/Math.max(1,residents.filter(r=>residentCanWork(r)&&r.role==='farmer').length))];return p?{x:p.x+1.4,y:p.y,z:p.z}:null;}
    if(r.role==='rancher'){const pens=[...this.villageAgriculture.husbandry.pens.values()],p=pens[index%Math.max(1,pens.length)];return p?{x:p.x+farmBuilding(p.kind)!.width/2+1,y:p.y,z:p.z}:null;}
    if(r.role==='processor'){const stations=this.communityStructures.filter(b=>['windmill','workbench','clay_stove','compost_bin','dining_hall'].includes(b.kind));const p=stations[index%Math.max(1,stations.length)];return p?this.workEntrance(p,2):null;}
    if(r.role==='guard'){const towers=this.publicStaffedTowers,objects=towers.length?towers:this.communityStructures.filter(b=>['town_hall','central_warehouse','well'].includes(b.kind));const p=objects[index%Math.max(1,objects.length)];return p?{x:p.x+(index%2?4:-4),y:p.y,z:p.z+(architectureFor(p.kind)?.depth??4)/2+2}:null;}
    return null;
  }
  recruitResident(id:string,name:string){this.syncTownHousing();const publicWorker=this.villageAgriculture.realm.residents.find(r=>r.id===id),already=this.realm.residents.some(r=>r.id===id),text=this.realm.recruit(id,name,this.townBeds);if(!already&&this.realm.residents.some(r=>r.id===id)){if(publicWorker)Object.assign(this.realm.residents.find(r=>r.id===id)!,{role:publicWorker.role,health:publicWorker.health,stamina:publicWorker.stamina,poisoned:publicWorker.poisoned});this.villageAgriculture.realm.residents=this.villageAgriculture.realm.residents.filter(r=>r.id!==id);}this.syncTownHousing();return text;}
  get merchantVisit(){return marketVisit(this.survival.day,this.survival.hour);}
  get nearbyMarket(){if(this.dead||this.indoors||this.caveActive)return null;return [...this.structures,...this.communityStructures].find(b=>b.kind==='village_market'&&Math.abs(b.x-this.position[0])<=PUBLIC_BUILDINGS.village_market.width/2+5&&Math.abs(b.z-this.position[1])<=PUBLIC_BUILDINGS.village_market.depth/2+5)??null;}
  donateVillageStock(id:string,amount:number){if(this.dead||this.indoors||this.caveActive||!this.communityStructures.some(b=>b.kind==='central_warehouse'&&Math.hypot(b.x-this.position[0],b.z-this.position[1])<8&&(this.playerY===null||Math.abs(b.y-this.playerY)<1.5)))return 'Đến kho công cộng Bến Lau để tiếp tế.';if(!(VILLAGE_DONATIONS as readonly string[]).includes(id)||!Number.isInteger(amount)||amount<1||amount>20)return 'Chọn vật tư và số lượng hợp lệ.';const key=id as ResourceId,stock=this.villageAgriculture.realm.stock;if((stock[key]??0)+amount>1e8)return 'Kho công cộng đã đầy loại này.';if(!this.activeHomestead.pay(this.supplies,{[key]:amount}))return 'Túi không đủ vật tư.';stock[key]=(stock[key]??0)+amount;return 'Đã tiếp tế '+amount+' '+RESOURCES[key]+' vào kho công cộng.';}
  transferTownStock(id:string,amount:number,deposit:boolean):string{
    if(!Object.hasOwn(RESOURCES,id)||!Number.isSafeInteger(amount)||amount<1||amount>10000)return 'Chọn vật phẩm và số lượng hợp lệ.';
    if(this.dead||this.indoors||this.caveActive)return 'Đến kho trung tâm ngoài trời để chuyển vật phẩm.';
    const warehouse=[...this.structures,...this.communityStructures].find(b=>b.kind==='central_warehouse'&&Math.hypot(b.x-this.position[0],b.z-this.position[1])<=8&&Math.abs(b.y-(this.playerY??b.y))<1.5);
    if(!warehouse)return 'Đến gần kho trung tâm, cùng bậc đất để gửi/rút.';
    const key=id as ResourceId,carried=this.activeHomestead.stock(this.supplies)[key]??0,stored=this.realm.stock[key]??0,n=deposit?Math.min(amount,carried):Math.min(amount,stored,this.inventoryRoom(key));
    if(n<=0)return deposit?'Túi không có vật phẩm này.':'Kho trống hoặc túi đã đầy.';
    if(deposit){if(stored+n>1e8)return 'Kho đã đầy loại vật phẩm này.';if(!this.activeHomestead.pay(this.supplies,{[key]:n}))return 'Túi không đủ vật phẩm.';this.realm.stockLedger.setDay(this.survival.day);this.realm.stock[key]=stored+n;}
    else{this.realm.stockLedger.setDay(this.survival.day);this.realm.stock[key]=stored-n;this.activeHomestead.add(this.supplies,key,n);}
    return 'Đã '+(deposit?'gửi ':'rút ')+n+' '+RESOURCES[key]+'.';
  }
  sellFarmSurplus(id:string,amount:number){if(!this.nearbyMarket)return 'Đến chợ giao thương ngoài trời để bán hàng kho.';if(!this.merchantVisit.open)return this.merchantVisit.notice;return this.realm.market.sell(this.survival.day,id,amount,this.realm.stock,this.realm.residents.length,coins=>{if(this.realm.treasury+coins>1e8)return false;this.realm.treasury+=coins;return true;});}
  buyMarketBlueprint(id:string){if(!this.nearbyMarket)return 'Đến chợ giao thương ngoài trời.';if(!this.merchantVisit.open)return this.merchantVisit.notice;if(id!=='cabin'&&id!=='stone_house'&&id!=='manor_house')return 'Chợ không có bản vẽ này.';const home=this.activeHomestead,previous=id==='cabin'?'hut':id==='stone_house'?'cabin':'stone_house',price=id==='cabin'?200:id==='stone_house'?450:800;if(home.blueprints.has(id))return 'Đã học bản vẽ này.';if(!home.blueprints.has(previous))return 'Học bản vẽ nhà cấp trước trước khi mua.';if(this.realm.reputation<(id==='manor_house'?40:20))return 'Cần uy tín '+(id==='manor_house'?40:20)+' để thương nhân trao bản vẽ nâng cấp.';if(this.realm.treasury<price)return 'Ngân khố cần '+price+' đồng.';this.realm.treasury-=price;home.blueprints.add(id);this.realm.market.record({day:this.survival.day,item:'blueprint:'+id,amount:1,coins:-price});return 'Đã học '+BLUEPRINTS[id].name+' · giữ nguyên nội thất khi nâng nhà.';}
  get townWorkEfficiency(){return this.townStatus.happiness>=70?1.2:1;}
  get townStatus(){const status=townDashboard(this.realm.stock,this.realm.residents.length,this.townBeds,this.structures,this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='guard').length,[...(this.house?[this.homestead.tier]:[]),...this.realm.owned.map(h=>h.home.tier)]);return {...status,safety:Math.min(100,status.safety+this.staffedTowers.length*18),happiness:Math.round(Math.min(100,this.realm.meals.happiness+Math.min(10,this.structures.filter(s=>s.kind==='lamp_post').length*2)))};}
  useClinic(id:string,player:Point):string{const clinic=[...this.structures,...this.communityStructures].find(s=>s.id===id&&s.kind==='herbal_clinic');if(!clinic||this.dead||this.indoors||this.caveActive||Math.hypot(clinic.x-player.x,clinic.z-player.z)>7||Math.abs(clinic.y-(this.playerY??player.y))>1.5)return 'Đến gần trạm xá ngoài trời, cùng bậc đất.';
    const publicClinic=this.communityStructures.includes(clinic),realm=publicClinic?this.villageAgriculture.realm:this.realm,stock=realm.stock,label=publicClinic?'kho công cộng Bến Lau':'kho lãnh địa';realm.stockLedger.setDay(this.survival.day);
    if(this.poisonRemaining>0){if((stock.antidote??0)<1)return 'Cần 1 thuốc giải độc trong '+label+'.';stock.antidote!--;this.poisonRemaining=0;return 'Đã dùng thuốc từ '+label+' để giải độc.';}
    if(this.hp>=this.survival.maxHp&&this.survival.stamina>=100)return 'Bạn đã khỏe mạnh.';if((stock.bandage??0)<1)return 'Cần 1 băng gạc trong '+label+'.';stock.bandage!--;this.hp=Math.min(this.survival.maxHp,this.hp+25);this.survival.stamina=Math.min(100,this.survival.stamina+30);return 'Đã chăm sóc tại trạm xá · dùng 1 băng gạc từ '+label+'.';
  }
  private get managedFarmPlots(){return [...this.farm.plots.values()].filter(p=>p.owner==='village'&&p.villageId==='player-village').length;}
  get foodPreservation(){if((this.house&&this.homestead.tier===4)||this.realm.owned.some(h=>h.home.tier===4))return .25;if(this.structures.some(s=>s.kind==='central_warehouse'))return .5;return 1;}
  get townStations(){return new Set([...this.structures.map(b=>b.kind),...(this.house?this.homestead.interior.objects.map(b=>b.kind):[]),...this.realm.owned.flatMap(h=>h.home.interior.objects.map(b=>b.kind))]);}
  private advanceFarm(dt:number,sleeping=false){
    const end=400+this.survival.elapsed,start=end-dt,rain=this.survival.weather==='rain';
    let time=start;
    while(time<end){const next=Math.min(end,(Math.floor(time/50)+1)*50),step=next-time,day=1+Math.floor(time/1200),hour=(time%1200)/50;
      for(const b of [...this.structures.filter(b=>b.kind!=='stone_path'),...(this.house?[this.house]:[]),...[...this.realm.houses.values()].filter(h=>h.purpose!=='cellar'&&!this.structures.some(b=>b.id===h.id))])weatherStructure(b,day,hour,this.survival.weather==='rain'||this.survival.weather==='snow');
      this.realm.stockLedger.setDay(day);
      this.realm.advanceClinic(day,hour,this.structures.some(b=>b.kind==='herbal_clinic'));
      if(this.realm.level&&this.realm.meals.serve(day,hour,this.realm.residents.length,this.realm.stock,this.structures.some(s=>s.kind==='dining_hall')))this.realm.farmNotice(day,'dinner',this.realm.meals.fed>=this.realm.meals.needed?'Bữa tối: '+this.realm.meals.fed+' phần · '+this.realm.meals.variety+' món · hạnh phúc '+this.realm.meals.happiness+'%.':'Bữa tối thiếu '+(this.realm.meals.needed-this.realm.meals.fed)+' phần; bổ sung đồ ăn chín vào kho.');
      this.villageAgriculture.update(step,day,hour,rain,this.farmClimate,ADVENTURE_SEED,this.survival.weather==='snow');
      const canWork=this.realm.meals.workAllowed(day);
      const spoiled=this.realm.foodStorage.advance(step,this.foodPreservation);if(Object.values(spoiled).some(n=>n!>0))this.realm.farmNotice(day,'food-spoilage','Thực phẩm hết hạn trong kho: '+Object.entries(spoiled).map(([id,n])=>n+' '+RESOURCES[id as ResourceId]).join(', ')+'. Bổ sung kho/hầm và dùng hàng sớm.');
      this.construction.haul(day,hour,this.realm.level&&canWork?this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='builder').length:0,this.realm.stock,p=>!!this.constructionWarehouse(p),this.townWorkEfficiency);
      if(this.realm.level&&canWork)this.townIndustry.update(step,day,hour,this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='processor').length,this.townStations,this.realm.stock,0,this.townWorkEfficiency);
      const waterCarriers=this.realm.level&&canWork&&this.realm.residents.some(r=>residentCanWork(r)&&['farmer','rancher','processor'].includes(r.role));
      supplyWellWater(this.structures,day,hour,waterCarriers?this.realm.stock:undefined,this.townIndustry.waterDay,this.townIndustry.wellSupply);
      applyFarmInfrastructure(this.farm,this.structures,day,hour,waterCarriers?this.realm.stock:undefined);
      if(canWork)this.realm.farmWork(day,hour,this.farm,ADVENTURE_SEED,this.townWorkEfficiency,'player-village',p=>!!this.farmWorld&&!this.farmSoilProblem(p,this.farmWorld));
      const lost=this.farm.update(step,rain,this.farmClimate,(x,z)=>this.chapter.cropGrowthFactor(x,z),p=>sleeping&&(rain||p.lastVillageWaterDay===day&&(p.lastVillageWaterHour??24)<19));
      if(lost.length)this.realm.farmNotice(day,'wither','Có cây héo vì khô hạn · dọn cây rồi gieo lại.');
      time=next;
    }
  }
  private farmReach(p:Point,player?:Point,range=4.5){return Math.hypot(p.x-(player?.x??this.position[0]),p.z-(player?.z??this.position[1]))<range&&Math.abs(p.y-(this.playerY??player?.y??p.y))<.9;}
  upgradeFarmPlot(id:string){const p=this.farm.plots.get(id);if(!p||this.dead||this.indoors||this.caveActive||!this.farmReach(p))return 'Đến gần luống ngoài trời.';if(p.owner==='village')return 'Ô này đã giao cho làng';if(p.raised)return 'Luống đã có khung gỗ.';if(!this.activeHomestead.pay(this.supplies,{wood:4,garden_soil:2}))return 'Cần 4 gỗ và 2 đất trồng.';p.raised=true;return 'Đã nâng luống gỗ · giữ ẩm lâu gấp đôi.';}
  fillIrrigation(id:string,player:Point){const c=this.structures.find(s=>s.id===id&&s.kind==='irrigation_canal');if(!c||this.dead||this.indoors||this.caveActive||!this.farmReach(c,player,5))return 'Đến gần kênh tưới cùng bậc đất.';c.storage??={};const n=Math.min(8-(c.storage.clean_water??0),this.activeHomestead.stock(this.supplies).clean_water);if(n<=0)return 'Bể đã đầy hoặc túi không có nước sạch.';if(!this.activeHomestead.pay(this.supplies,{clean_water:n}))return 'Không đủ nước sạch.';c.storage.clean_water=(c.storage.clean_water??0)+n;return 'Đã nạp '+n+' phần nước vào kênh tưới.';}
  drainIrrigation(id:string,player:Point){const c=this.structures.find(s=>s.id===id&&s.kind==='irrigation_canal');if(!c||this.dead||this.indoors||this.caveActive||!this.farmReach(c,player,5))return 'Đến gần kênh tưới cùng bậc đất.';const n=Math.min(c.storage?.clean_water??0,this.inventoryRoom('clean_water'));if(n<=0)return 'Bể trống hoặc túi đã đầy.';this.activeHomestead.add(this.supplies,'clean_water',n);c.storage!.clean_water!-=n;return 'Đã rút '+n+' nước sạch về túi.';}
  gatherGardenSoil(player:Point,world:AdventureWorld){if(this.dead||this.indoors||this.caveActive)return 'Lấy đất trồng ngoài trời.';const tool=this.survival.selected===1?this.survival.weaponItem:null;if(!tool||!['wood_shovel','iron_shovel'].includes(tool.id)||tool.durability<=0)return 'Cầm xẻng còn độ bền để lấy đất.';if(this.survival.stamina<4)return 'Chưa đủ thể lực.';const drops=this.terrainForaging.soil(player,world,this.survival.day);if(!drops)return 'Chọn đất thịt, đất mùn hoặc đất bồi khô; mỗi khoảnh lấy một lần/ngày.';this.survival.stamina-=4;this.survival.wearWeapon();this.loot.spawn(drops,player,'outside');return 'Đã lấy đất trồng · R để nhặt.';}
  private farmHome(x:number,z:number){
    const homes=[...(this.house?[{id:'home:1',x:this.house.x,z:this.house.z,tier:this.homestead.tier}]:[]),...this.realm.owned.map(h=>({id:h.id,x:h.x,z:h.z,tier:h.home.tier}))];
    return homes.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]??{id:'home:1',x:0,z:0,tier:this.homestead.tier};
  }
  private farmSoilProblem(p:Point,world:AdventureWorld):string|null{
    const env=world.habitatAt?.(p.x,p.z);if(p.y<=(world.waterLevelAt?.(p.x,p.z)??world.waterLevel)+.1||env&&!['loam','humus','alluvium'].includes(env.soil)||world.blocked(p.x,p.z,1.25)||[[-.8,-.8],[.8,.8],[-.8,.8],[.8,-.8]].some(([x,z])=>Math.abs(world.heightAt(p.x+x,p.z+z)-p.y)>.1))return 'Chọn ô đất thịt bằng phẳng, trống và khô ráo.';
    const box={...p,width:1.8,depth:1.8},buildings=[...this.structures,...this.communityStructures].filter(b=>b.kind!=='frost_canopy').map(b=>({...b,...buildingFootprint(b.kind,b.rotation)})),projects=[...this.construction.projects.values()].map(b=>({...b,...buildingFootprint(b.kind,b.rotation)}));
    if([...buildings,...projects].some(b=>footprintsOverlap(box,b,.1)))return 'Ô đất bị công trình hoặc nền móng chiếm chỗ.';
    if([...(this.house?[{...this.house,tier:this.homestead.tier}]:[]),...[...this.realm.houses.values()].filter(h=>h.purpose!=='cellar').map(h=>({...h,tier:h.home.tier}))].some(h=>footprintsOverlap(box,{...h,...buildingFootprint(h.tier===1?'house':'house_upgrade_'+h.tier,h.rotation)},.5)))return 'Ô đất phải nằm ngoài nền nhà.';
    return null;
  }
  orderVillagePlot(point:Point,world:AdventureWorld,seed:CropSeed):string{
    if(this.dead||this.indoors||this.caveActive||!this.realm.level||!this.realm.name)return 'Thành lập làng và đánh dấu ruộng ngoài trời.';
    if(!Object.hasOwn(CROPS,seed)||cropDefinition(seed).tree||seed==='blue_bell')return 'Chọn giống cây nông nghiệp thấp cho ruộng làng.';
    if(!this.realm.residents.some(r=>r.role==='farmer'))return 'Phân công ít nhất một nông dân trước.';
    const x=Math.floor(point.x/2)*2+1,z=Math.floor(point.z/2)*2+1,y=world.heightAt(x,z),p={x,y,z};
    if(Math.hypot(x-this.position[0],z-this.position[1])>4.5||Math.abs(y-(this.playerY??point.y))>.9)return 'Đến gần ô đất cần giao.';
    if(this.farm.at(x,z)||this.villageAgriculture.farm.at(x,z))return 'Ô này đã có ruộng hoặc dấu giao việc.';
    if(!this.structures.some(b=>b.kind==='central_warehouse'&&Math.hypot(b.x-x,b.z-z)<=32&&Math.abs(b.y-y)<1))return 'Đánh dấu ruộng trong32bước quanh kho trung tâm của làng, cùng bậc đất.';
    const bases=[...(this.house?[this.house]:[]),...this.realm.owned];if(!bases.some(h=>Math.hypot(h.x-x,h.z-z)<=60))return 'Ruộng phải nằm trong vùng60bước quanh nhà sở hữu.';
    if([...this.farm.plots.values()].filter(p=>p.owner==='village').length>=villagePlotLimit(this.realm.level))return 'Làng đã đủ số luống được giao của cấp này.';
    const problem=this.farmSoilProblem(p,world);if(problem)return problem;
    const plot=this.farm.prepare(x,y,z,this.farmHome(x,z).id);if(!plot)return 'Đã đạt giới hạn256luống.';
    plot.owner='village';plot.villageId='player-village';plot.preferredSeed=seed;plot.pendingTill=true;plot.water=0;return 'Đã đánh dấu ruộng · nông dân xới rồi gieo bằng giống và vật tư trong kho.';
  }
  assignFarmPlot(id:string,assign:boolean):string{
    const p=this.farm.plots.get(id);if(!p||this.dead||this.indoors||this.caveActive||!this.farmReach(p))return 'Đến gần luống ngoài trời để quản lý.';
    if(assign){if(!this.realm.level||!this.realm.name)return 'Hãy thành lập và đặt tên làng trước.';
      if(p.owner==='village')return 'Ô này đã giao cho làng';
      const bases=[...(this.house?[this.house]:[]),...this.realm.owned];if(!bases.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<=60))return 'Luống phải nằm trong bán kính làng, cách nhà thuộc sở hữu tối đa 60 bước.';
      if([...this.farm.plots.values()].filter(v=>v.owner==='village').length>=villagePlotLimit(this.realm.level))return 'Làng đã đủ số luống của cấp này.';
      p.owner='village';p.villageId='player-village';return 'Đã giao luống cho '+this.realm.name+'.';
    }
    if(p.owner!=='village')return 'Đây là luống sân nhà.';if(p.pendingTill){this.farm.plots.delete(p.id);return 'Đã hủy dấu ruộng chưa xới, không mất vật tư.';}if(p.growth>=1&&!p.withered)return 'Cây đã chín · đợi làng thu hoạch trước khi nhận lại.';
    p.owner='home';delete p.villageId;return 'Đã nhận lại luống sân nhà.';
  }
  farmAction(point:Point,player:Point,world:AdventureWorld,seed?:CropSeed):string{
    if(this.villageAgriculture.farm.at(point.x,point.z))return 'Ruộng này thuộc kho công cộng Bến Lau; hãy làm luống riêng ngoài vườn làng.';
    if(this.dead||this.indoors||this.caveActive)return 'Trồng cây trên đất ngoài trời.';
    const x=Math.floor(point.x/2)*2+1,z=Math.floor(point.z/2)*2+1,y=world.heightAt(x,z);if(Math.hypot(x-player.x,z-player.z)>4.5||Math.abs(y-player.y)>.9)return 'Đến gần luống đất.';let plot=this.farm.at(x,z);
    if(plot?.owner==='village')return 'Ô này đã giao cho làng';
    if(plot?.withered){this.farm.clearWithered(plot);return 'Đã dọn cây héo · luống có thể gieo lại.';}
    if(plot?.seed){if(plot.growth<1)return 'Cây đang lớn · '+Math.floor(plot.growth*100)+'% · độ ẩm '+Math.round(plot.water*100)+'%. Dùng nước sạch để tưới.'+(plot.shadeBlocked?' Nấm cần bóng cây hoặc mái che.':'');const drops=this.farm.harvest(plot,ADVENTURE_SEED);if(drops)this.loot.spawn(drops,{x,y,z},'outside');return 'Đã thu hoạch · vật phẩm rơi trên luống · R để nhặt.';}
    if(seed&&cropDefinition(seed).tree&&[...this.farm.plots.values()].some(p=>p.id!==plot?.id&&p.seed&&cropDefinition(p.seed).tree&&Math.hypot(p.x-x,p.z-z)<4))return 'Cây lâu năm cần cách cây khác ít nhất 4 bước.';
    if(seed){if(!plot)return 'Dùng xẻng tạo luống trước · V rồi bấm đất.';const planted=this.farm.plant(plot,seed,cost=>this.activeHomestead.pay(this.supplies,cost));if(planted&&['apple_seed','blue_bell'].includes(seed))this.story.changeBalance(.5);return planted?'Đã gieo '+RESOURCES[seed]+'. Cây cần thời gian, đất ẩm hoặc mưa.':'Thiếu giống hoặc vật tư trồng (phôi nấm cần2gỗ).';}
    if(plot)return 'Luống trống · chọn hạt từ túi hoặc ô nhanh để gieo.';
    const tool=this.survival.selected===1?this.survival.weaponItem:null;if(!tool||!['wood_shovel','iron_shovel'].includes(tool.id)||tool.durability<=0)return 'Cần chế tạo và cầm xẻng để tạo luống.';
    if(this.survival.stamina<4)return 'Chưa đủ thể lực.';const soilProblem=this.farmSoilProblem({x,y,z},world);if(soilProblem)return soilProblem;
    const home=this.farmHome(x,z);if([...this.farm.plots.values()].filter(p=>p.owner!=='village'&&(p.homeId??'home:1')===home.id).length>=farmPlotLimit(home.tier))return 'Sân nhà đã đủ số luống của cấp này';
    if([...(this.house?[this.house]:[]),...this.realm.owned].some(h=>Math.hypot(h.x-x,h.z-z)<3))return 'Luống phải cách nhà ít nhất 3 bước.';
    if(!this.farm.prepare(x,y,z,home.id))return 'Đã đạt giới hạn 256 luống.';this.survival.stamina-=4;this.survival.wearWeapon();return 'Đã xới một luống · chọn hạt giống từ túi để gieo.';
  }
  waterFarm(player:Point):string{if(this.dead||this.indoors||this.caveActive)return 'Tưới luống ngoài trời.';const plot=[...this.farm.plots.values()].filter(p=>p.owner!=='village'&&this.farmReach(p,player)).sort((a,b)=>a.water-b.water)[0];if(!plot)return 'Đến gần luống cần tưới.';if(plot.water>.95)return 'Luống đã đủ ẩm.';if(!this.activeHomestead.pay(this.supplies,{clean_water:1})){if(!this.survival.flask||this.survival.water<1)return 'Cần 1 nước sạch hoặc một phần nước trong bình đã chế tạo.';this.survival.water--;}this.farm.water(plot);return 'Đã tưới luống · cây tiếp tục lớn.';}
  realm=new RealmState();
  readonly projectiles=new Projectiles();private bowCooldown=0;
  debugInventory=false;
  inventorySlotsUsed(){return usedSlots(this.activeHomestead.stock(this.supplies),this.survival.gear.length+this.husbandry.carried.length);}
  equipGear(uid:string){const delta=this.survival.preview(uid),capacity=delta?.find(d=>d.key==='bagSlots');if(!this.debugInventory&&capacity&&capacity.after<this.inventorySlotsUsed())return 'Túi đang vượt sức chứa sau khi tháo hoặc đổi túi đeo; hãy gửi bớt đồ.';return this.survival.equip(uid);}
  inventoryRoom(id:string){return this.debugInventory?1e8:roomFor(this.activeHomestead.stock(this.supplies),this.survival.gear.length+this.husbandry.carried.length,id,this.survival.bagCapacity);}
  stationWater:Record<string,number>={};stationFuel:Record<string,number>={};torchRemaining=0;poisonRemaining=0;
  private nearbyVats(player:Point){return this.caveActive?[]:this.indoors?this.activeHomestead.interior.objects.filter(s=>s.kind==='soaking_vat'&&Math.hypot(s.x-player.x,s.z-player.z)<5):this.structures.filter(s=>s.kind==='soaking_vat'&&Math.hypot(s.x-player.x,s.z-player.z)<5&&Math.abs(s.y-player.y)<.85);}
  craftStock(player:Point):Stock{const stock=this.activeHomestead.stock(this.supplies);for(const vat of this.nearbyVats(player)){const type=(this.stationWaterType[vat.id]??'stream_water')as ResourceId;stock[type]+=this.stationWater[vat.id]??0;}return stock;}
  fillWaterStation(player:Point,world:AdventureWorld):string{
    if(this.dead||this.indoors||this.caveActive)return 'Cần bể ngâm đặt gần bờ nước ngoài trời.';const vat=this.nearbyVats(player)[0];if(!vat)return 'Cần đứng gần bể ngâm sợi đã xây.';
    const source=Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,x=vat.x+Math.cos(a)*4.5,z=vat.z+Math.sin(a)*4.5,water=world.waterLevelAt?.(x,z)??world.waterLevel;return world.heightAt(x,z)<=water+.05&&Math.abs(('y'in vat?Number(vat.y):player.y)-water)<=1.5;}).some(Boolean);
    if(!source&&this.survival.weather!=='rain')return 'Bể phải đặt cách bờ nước tối đa 4–5 bước, hoặc hứng khi trời mưa.';const type=this.survival.weather==='rain'?'rain_water':world.watercourseAt?.(vat.x,vat.z).kind==='stream'&&vat.x< -110?'spring_water':'stream_water';if((this.stationWater[vat.id]??0)>0&&(this.stationWaterType[vat.id]??'stream_water')!==type)return 'Bể còn nước khác · dùng hết trước khi đổi nguồn.';this.stationWaterType[vat.id]=type;this.stationWater[vat.id]=20;return 'Đã lấy '+RESOURCES[type]+' vào bể · 20 phần nguyên liệu, dùng tại các trạm gần bể.';
  }
  lootedSites=new Set<string>();
  regrowth:{id:string;day:number;x:number;z:number}[]=[];harvestCycles=new Map<string,number>();regrown:{id:string;x:number;z:number}[]=[];
  readonly wildlife=new Wildlife(ADVENTURE_SEED);private wildlifeSwing:{id:string;remaining:number;weapon?:string;fishing?:boolean}|null=null;
  craftJobs:{id:string;kind:'gear'|'process';remaining:number;origin?:Point;space?:SpaceId;stationId?:string}[]=[];
  caveSpace:SpaceId='outside';
  get itemSpace():SpaceId{return this.story.dream.active?'memory:roots':this.caveActive?this.caveSpace:this.realm.active?('room:'+this.realm.current) as SpaceId:this.indoors?'home':'outside';}
  caveActive = false;
  readonly dodge=new Dodge();
  tryDodge(moving:boolean){if(this.dead||!this.dodge.start(this.survival.stamina,moving))return false;this.survival.stamina-=20;this.invulnerable=Math.max(this.invulnerable,.22);return true;}
  readonly waystones=new Waystones();
  pendingTerrainMigration=false;worldGeneration:1|2=2;
  readonly tutorial=new Tutorial();
  readonly story=new StoryQuests();readonly magic=new MagicState();
  readonly chapter=new ChapterGameplay(this,ADVENTURE_SEED);
  progressStory(){return this.chapter.progressStory();}
  readonly slimeRespawns=this.wildlife.slimeRespawns;slimeDefeated=0;deathReason='';private combatQuiet=5;
  hp = 100;
  supplies: Supplies = {wood: 0, stone: 0, gel: 0, food: 0};
  axe = false;
  house: House | null = null;
  survival = new SurvivalState();
  structures: Structure[] = [];
  homestead = new HomesteadState();
  get activeHomestead(){const home=this.realm.activeHome??this.homestead;if(home!==this.homestead){home.extra=this.homestead.extra;home.blueprints=this.homestead.blueprints;}return home;}
  resourceDamage = new Map<string, number>();
  quickbar: (string | null)[] = Array(9).fill(null);
  readonly loot = new GroundItems();
  readonly exploration = new Exploration();
  get indoors(): boolean {return this.story.dream.active||!!this.realm.active || this.homestead.space === 'home' && !!this.house;}
  readonly nodes: ResourceNode[] = START_NODES.map(([kind, x, z], i) => ({kind, x, z, y: 0, id: `camp-resource-${i}`, removed: false}));
  readonly creatures = this.wildlife.slimes;
  readonly killed = new Set<string>();
  readonly removed = new Set<string>();
  position: [number, number] = [2.4, 2.4];
  avatar: AvatarId = 'lam';
  private swing: Swing | null = null;
  private readonly combat = new CombatChain();
  private invulnerable = 0;
  private events: AdventureEvent[] = [];
  emitCombat(event:AdventureEvent){this.events.push(event);}
  private region = '';

  get dead(): boolean {return this.hp <= 0;}
  get acting(): boolean {return this.swing !== null||this.wildlifeSwing!==null;}
  get kills(): number {return Math.max(this.slimeDefeated,this.killed.size);}
  grantTestResources(amount = 9999): string {
    this.debugInventory=true;
    const full = Object.fromEntries(Object.keys(RESOURCES).map(id => [id, id.startsWith('furn_')?0:amount])) as Stock;
    this.activeHomestead.assign(this.supplies, full);
    for (const bp of Object.keys(BLUEPRINTS) as BlueprintId[]) this.activeHomestead.blueprints.add(bp);
    this.hp = this.survival.maxHp;
    this.survival.hunger = 100;
    this.survival.thirst = 100;
    this.survival.stamina = 100;
    this.survival.flask=false;this.survival.water=0;
    return `Đã bật Mode Test: Full ${amount} mọi tài nguyên & mở khóa toàn bộ bản vẽ.`;
  }
  get objective(): string {
    if (!this.structures.some(item => item.kind === 'workbench') && !this.indoors) return 'Thu thập gỗ và đá, dựng bàn thao tác đầu tiên (6 gỗ + 2 đá).';
    if (!this.survival.gear.length) return 'Nhặt cành khô, sợi thực vật; đến bàn thao tác để chế rìu gỗ.';
    if (!this.activeHomestead.blueprints.has('hut')) return 'Xẻ ván tại bàn, đốt than ở lửa trại; tự làm bản vẽ chòi lá.';
    if (!this.house) return 'Học bản vẽ rồi dựng chòi lá. Chuẩn bị 12 gỗ, 6 đá, 8 sợi, 2 dây.';
    if (this.kills < 3) return `Khám phá bìa rừng và hạ 3 slime (${this.kills}/3). Về gần nhà rồi bấm H để hồi máu.`;
    return 'Trại đã vững vàng. Tiếp tục khám phá, thu thập và săn quái trong thế giới mở.';
  }
  initialize(world: AdventureWorld): void {
    if(this.worldGeneration===2)for(const node of this.nodes.slice(0,4))if(node.kind==='pine_tree')node.kind='oak_tree';
    const mapped:Partial<Record<PropKind,string>>={pine_tree:'nature_pine',oak_tree:'nature_oak',boulder:'nature_boulder',mushroom:'nature_cap_mushroom',fiber_patch:'nature_grass',clay:'nature_clay_bank',iron_ore:'nature_iron'};
    for (const node of this.nodes){
      const kind=mapped[node.kind];
      if(!node.removed&&kind&&world.habitatAt){
        const valid=(x:number,z:number)=>(this.worldGeneration!==2||Math.hypot(x,z)>=6.5)&&allowsHabitat(kind,world.habitatAt!(x,z))&&!world.blocked(x,z,0.7)&&hasNaturalFooting(kind,x,z,1,.55,world);
        if(!valid(node.x,node.z)){
          let found=false;
          for(let radius=4;radius<=96&&!found;radius+=4)for(let a=0;a<24;a++){
            const x=node.x+Math.cos(a*Math.PI/12)*radius,z=node.z+Math.sin(a*Math.PI/12)*radius;
            if(valid(x,z)&&!this.nodes.some(other=>other!==node&&!other.removed&&Math.hypot(other.x-x,other.z-z)<3)){
              node.x=x;node.z=z;found=true;break;
            }
          }
          if(!found)node.removed=true;
        }
      }
      node.y = world.heightAt(node.x, node.z);
    }
    // Populate the initial scene before play; subsequent simulation frames service one cell.
    for(let cell=0;cell<9;cell++)this.ensureRegion(this.position[0], this.position[1], world);
  }
  get difficultyAnchors(){return [...this.realm.owned,...this.waystones.activated.values(),...(this.story.plant?.awake?[this.story.plant]:[])];}
  upgradeRealm(pay:(cost:Cost)=>boolean){return this.realm.upgrade(pay,!!this.story.plant);}
  private ensureRegion(x:number,z:number,world:AdventureWorld){this.wildlife.streamSlimes({x,z},world,this.survival.day,this.killed,(a,b)=>this.protectedAt(a,b),this.difficultyAnchors,this.worldGeneration===2?{newMoonNight:this.newMoonNight,balance:this.story.leyBalance,village:this.structures.find(o=>String(o.kind)==='rune_pillar')}:undefined);}
  tryShoot(point:Point,player:Point):{target:Point|null;text:string}|null{
    if(!this.survival.weaponItem||!['wood_bow','hunter_bow_good'].includes(this.survival.weaponItem.id)||this.survival.selected!==1)return null;
    const target=[...this.creatures.values(),...this.wildlife.animals.values(),...[...this.chapter.encounters.bosses.values()].filter(b=>b.state!=='dive')].find(a=>a.hp>0&&Math.hypot(a.x-point.x,a.z-point.z)<2&&Math.hypot(a.x-player.x,a.z-player.z)<=15);
    if(!target)return null;if(this.bowCooldown>0)return {target:null,text:''};if(this.survival.stamina<4)return {target:null,text:'Chưa đủ thể lực để giương cung.'};if(!this.activeHomestead.pay(this.supplies,{stone_arrow:1}))return {target:null,text:'Hết mũi tên đá. Chế tạo tại bàn thao tác.'};
    this.projectiles.shoot({...player,y:player.y+1.3},{...target,y:target.y+1.1},this.survival.attack);this.bowCooldown=.65;this.survival.wearWeapon();return {target,text:''};
  }
  beginWildlifeAction(point:Point,player:Point):Point|null{
    if(this.dead||this.acting||this.survival.stamina<4)return null;const weapon=this.survival.selected===1?this.survival.weaponItem:null;
    const a=[...this.wildlife.animals.values()].find(a=>Math.hypot(a.x-point.x,a.z-point.z)<(a.variant==='silver-stag'?2.3:1.5)&&Math.hypot(a.x-player.x,a.z-player.z)<=3.6&&(Math.abs(a.y-player.y)<1.2||ANIMALS[a.species].group==='Dưới nước'&&!!weapon&&['wood_spear','stone_spear'].includes(weapon.id)));if(!a)return null;
    const fishing=ANIMALS[a.species].group==='Dưới nước';if(fishing&&(!weapon||!['wood_spear','stone_spear'].includes(weapon.id)||weapon.durability<=0))return null;
    this.survival.stamina-=4;this.wildlifeSwing={id:a.id,remaining:fishing?.45:.16,weapon:weapon?.uid,fishing};return a;
  }
  beginAction(point: Point, player: Point): Point | null {
    if (this.dead || this.swing) return null;
    let target: ResourceNode | Creature | null = null, best = Infinity;
    for (const candidate of [...this.creatures.values(), ...this.nodes]) {
      if ('removed' in candidate ? candidate.removed : candidate.hp <= 0||!chapterCreatureActive(candidate.variant,this.newMoonNight)) continue;
      const reach = Math.hypot(candidate.x - player.x, candidate.z - player.z);
      const select = Math.hypot(candidate.x - point.x, candidate.z - point.z);
      if (reach <= 3.6 && Math.abs(candidate.y - player.y) <= 0.65 && select < 2.1 && select < best) {target = candidate; best = select;}
    }
    if (!target) return null;
    this.swing = {target: target.id, elapsed: 0, committed: false};
    return target;
  }
  reward(kind: PropKind, point: Point = {x:this.position[0],y:0,z:this.position[1]}): string {
    const door=this.caveActive?/^cave:\d+:(-?\d+):(-?\d+)$/.exec(this.caveSpace):null;
    const multiplier=this.indoors?1:ringAt(door?Number(door[1]):point.x,door?Number(door[2]):point.z,this.difficultyAnchors).loot;
    const yieldFactor=1+this.survival.progress.skills.mining*.05;
    const scale=(drops:Cost):Cost=>Object.fromEntries(Object.entries(drops).map(([id,n])=>[id,Math.max(1,Math.round(n!*multiplier*yieldFactor))]));
    const designed=forestResource(kind);
    if(designed){
      const drops:Cost=rollDrops(ADVENTURE_SEED,kind+':'+point.x.toFixed(4)+':'+point.z.toFixed(4),designed.drops,this.harvestCycles.get(kind+':'+point.x.toFixed(4)+':'+point.z.toFixed(4))??0);
      this.loot.spawn(scale(drops),point,this.itemSpace);
      return designed.name+' · nguyên liệu rơi xuống đất · R để nhặt';
    }
    const nature: Partial<Record<PropKind, [ResourceId, number]>> = {loose_branch:['branch',3],pebble:['stone',2],fiber_patch:['fiber',4],clay:['clay',4],iron_ore:['ore',3],bush:['fiber',2],hedge_block:['fiber',2],flower_patch:['fiber',2]};
    if(kind==='blue_slime')return '';
    const pair: [ResourceId,number] = nature[kind] ?? (kind==='boulder'||kind==='ruin_pillar'?['stone',3]:kind==='mushroom'?['food',2]:['wood',3]);
    const amount=Math.max(1,Math.round(pair[1]*multiplier));this.loot.spawn({[pair[0]]:amount},point,this.itemSpace);
    return amount+' '+RESOURCES[pair[0]].toLowerCase()+' rơi xuống đất · R để nhặt';
  }
  gatherTerrain(player:Point,world:AdventureWorld):string{if(this.dead||this.indoors||this.caveActive)return 'Tìm nguyên liệu ngoài trời.';const found=this.terrainForaging.gather(ADVENTURE_SEED,player,world,this.survival.day);if(!found)return 'Chưa có nguyên liệu mới để nhặt ở đây.';this.loot.spawn(found.drops,player,'outside');return found.name+' · vật phẩm rơi · R để nhặt.';}
  forage(player:Point):string{if(this.dead||this.indoors||this.caveActive)return 'Tìm tổ và lông rụng ngoài rừng.';const found=this.wildlife.forage(player,this.survival.day);if(!found)return 'Chưa thấy nguồn để nhặt.';this.loot.spawn(found.drops,found.point,'outside');return found.name+' · vật liệu rơi · R để nhặt. Không làm hại con vật.';}
  /** Magnet pickup uses the same capacity, height and room checks as R. */
  autoPickup(player:Point){
    if(this.dead)return [];
    const collected:{id:string;name:string;amount:number}[]=[];
    for(const item of [...this.loot.items]){
      if((item.autoDelay??0)>0)continue;const d=Math.hypot(item.x-player.x,item.z-player.z);
      if(item.playerDropped){if(item.space===this.itemSpace&&d>3.5)item.playerDropped=false;continue;}
      if(item.space!==this.itemSpace||d>2.2||Math.abs(item.y-player.y)>=.8)continue;
      const before=item.amount;this.pickup(player,item.id);
      const amount=this.loot.items.includes(item)?before-item.amount:before;
      if(amount>0)collected.push({id:item.id,name:item.quest?QUEST_ITEMS[item.quest]:item.gear?GEAR[item.gear.id].name:RESOURCES[item.resource!],amount});
    }
    return collected;
  }
  pickup(player: Point, id?: string): string {
    if(this.dead)return 'Cần hồi sinh trước khi nhặt.';
    const space=this.itemSpace;
    const item=id?this.loot.items.find(item=>item.id===id&&item.space===space&&Math.hypot(item.x-player.x,item.z-player.z)<=2.8&&Math.abs(item.y-player.y)<0.8):this.loot.nearest(player,space);
    if(!item)return 'Tới gần vật phẩm rơi để nhặt.';
    if((item.quest==='seal_shard_3'||item.quest==='amber_figurine')&&!this.chapter.canReachCrystalReward(player,item))
      return 'Đi qua cửa rune để nhặt vật phẩm trong hốc.';
    if(item.quest){this.loot.remove(item.id);const n=Number(item.quest.slice(-1));if(item.quest.startsWith('seal_shard_'))this.chapter.takeShard(n);if(item.quest==='amber_figurine')this.realm.quests.add('loot:amber_figurine');if(item.quest==='rot_core_purified')this.realm.quests.add('loot:rot_core_purified');if(item.quest==='item_white_mask'){this.story.mark('rot');this.preserveLegacyRotCore();this.chapter.progressStory();}return 'Đã nhặt '+QUEST_ITEMS[item.quest]+' · ngăn vật phẩm truyện.';}
    if(item.gear&&this.survival.gear.some(gear=>gear.id===item.gear!.id||gear.uid===item.gear!.uid))return 'Đã có trang bị loại này trong túi.';
    if(item.gear&&!this.debugInventory&&this.inventorySlotsUsed()>=this.survival.bagCapacity)return 'Túi đã đầy · gửi đồ vào rương hoặc vứt bớt.';
    if(item.resource){const accepted=Math.min(item.amount,this.inventoryRoom(item.resource));if(accepted<=0)return 'Túi đã đầy · vật phẩm vẫn ở dưới đất.';this.tutorial.mark('gather');this.activeHomestead.add(this.supplies,item.resource,accepted);item.amount-=accepted;if(item.amount<=0)this.loot.remove(item.id);return 'Đã nhặt '+accepted+' '+RESOURCES[item.resource].toLowerCase()+(item.amount>0?' · túi đầy, phần còn lại vẫn ở đất':'');}
    this.loot.remove(item.id);
    if(item.gear){this.survival.gear.push({...item.gear});return 'Đã nhặt '+GEAR[item.gear.id].name+' · bền '+item.gear.durability;}
    this.activeHomestead.add(this.supplies,item.resource!,item.amount);return 'Đã nhặt '+item.amount+' '+RESOURCES[item.resource!].toLowerCase();
  }
  private preserveLegacyRotCore(){
    if(this.story.events.has('rot')&&!this.loot.items.some(item=>item.quest==='rot_core_purified'))
      this.realm.quests.add('loot:rot_core_purified');
  }
  discard(ref: string, amount: number, point: Point): string {
    if(this.dead||!Number.isSafeInteger(amount)||amount<1)return 'Số lượng không hợp lệ.';
    const space=this.itemSpace,drop={...point,x:point.x+0.7,z:point.z+0.7};
    if(ref.startsWith('gear:')){
      const capacity=this.survival.preview(ref.slice(5))?.find(d=>d.key==='bagSlots');if(capacity&&capacity.after<this.inventorySlotsUsed()-1)return 'Gửi bớt đồ trước khi vứt túi đeo đang sử dụng.';
      const i=this.survival.gear.findIndex(item=>'gear:'+item.uid===ref);if(i<0)return 'Không còn món này.';
      const item=this.survival.gear.splice(i,1)[0];this.survival.unequip(item.uid);
      this.loot.spawnGear(item,drop,space);const dropped=this.loot.items.at(-1)!;dropped.playerDropped=true;if(this.chapter.inFloatingGrove(drop.x,drop.z))dropped.floatRemaining=2;return 'Đã vứt '+GEAR[item.id].name+' xuống đất, có thể nhặt lại.';
    }
    if(!Object.hasOwn(RESOURCES,ref)||!this.activeHomestead.pay(this.supplies,{[ref]:amount}))return 'Không đủ vật phẩm để vứt.';
    this.loot.spawn({[ref]:amount},drop,space);for(const item of this.loot.items)if(item.space===space&&item.resource===ref&&Math.hypot(item.x-drop.x,item.z-drop.z)<2){item.playerDropped=true;if(this.chapter.inFloatingGrove(item.x,item.z))item.floatRemaining=2;}return 'Đã vứt '+amount+' '+RESOURCES[ref as ResourceId].toLowerCase()+' xuống đất.';
  }
  transferChest(id:string,deposit:boolean):string{if(this.realm.active&&!this.realm.active.owned)return 'Rương thuộc về cư dân.';const home=this.activeHomestead,chest=(this.indoors?home.interior.objects:this.structures).find(o=>o.id===id&&['chest','barrel'].includes(o.kind));if(!chest)return 'Không tìm thấy rương.';chest.storage??={};const stock=home.stock(this.supplies);for(const id of Object.keys(RESOURCES) as ResourceId[]){if(deposit){chest.storage[id]=(chest.storage[id]??0)+stock[id];stock[id]=0;}else{const n=Math.min(chest.storage[id]??0,this.debugInventory?1e8:roomFor(stock,this.survival.gear.length,id,this.survival.bagCapacity));stock[id]+=n;chest.storage[id]=(chest.storage[id]??0)-n;}}home.assign(this.supplies,stock);return deposit?'Đã gửi vật phẩm vào rương.':'Đã lấy trong sức chứa túi; phần còn lại giữ trong rương.';}
  craftAxe(): string {
    return 'Đến gần bàn thao tác và mở túi để chế công cụ.';
  }
  craftGear(id: GearId, player: Point): string {
    if(!this.chapter.recipeAllowed(id))return 'Chưa học công thức này trong hành trình Khởi Nguyên.';
    if (this.dead) return 'Bạn cần hồi sinh trước.';
    const stock = this.activeHomestead.stock(this.supplies);
    const result = this.survival.craft(id, stock, this.nearStation('workbench', player), this.nearStation('forge', player),this.nearStations(player));
    this.activeHomestead.assign(this.supplies, stock); this.axe = this.survival.gear.some(item => ['wood_axe', 'rough_axe', 'good_axe'].includes(item.id));
    return result;
  }
  craftRate(job:AdventureSession['craftJobs'][number]){const recipe=job.kind==='gear'?GEAR[job.id as GearId]:PROCESSING[job.id as keyof typeof PROCESSING];if(this.structures.some(s=>s.id===job.stationId&&s.kind==='windmill'))return 1.5;return job.space==='outside'&&recipe.station==='campfire'&&this.survival.weather==='rain'?.5:1;}
  craftBlocked(job:AdventureSession['craftJobs'][number]){const recipe=job.kind==='gear'?GEAR[job.id as GearId]:PROCESSING[job.id as keyof typeof PROCESSING];return !!job.stationId&&HEAT_STATIONS.has(String(recipe.station))&&(this.stationFuel[job.stationId]??0)<=0;}
  fuelStatus(player:Point){const stations=this.indoors?this.activeHomestead.interior.objects:this.structures;return stations.filter(o=>HEAT_STATIONS.has(o.kind)&&Math.hypot(o.x-player.x,o.z-player.z)<5).map(o=>BUILDINGS[o.kind].name+': '+Math.ceil(this.stationFuel[o.id]??0)+'s').join(' · ');}
  recipeCost(id:string,kind:'gear'|'process',available?:Stock):Cost{const recipe=kind==='gear'?GEAR[id as GearId]:PROCESSING[id as keyof typeof PROCESSING];if(!recipe)return {};const alternatives=(recipe as {alternatives?:readonly Cost[]}).alternatives;if(alternatives){const stock=available??this.activeHomestead.stock(this.supplies);return alternatives.find(cost=>Object.entries(cost).every(([key,n])=>stock[key as ResourceId]>=n))??recipe.cost;}return recipe.cost;}
  loadFuel(player:Point,id:ResourceId='wood'):string{if(this.caveActive)return 'Ra ngoài để tiếp nhiên liệu cho lò.';if(this.dead||!FUEL_SECONDS[id])return 'Không có nhiên liệu phù hợp.';const stations=this.indoors?this.activeHomestead.interior.objects:this.structures;const near=stations.filter(o=>HEAT_STATIONS.has(o.kind)&&Math.hypot(o.x-player.x,o.z-player.z)<5).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z));const station=near[0];if(!station)return 'Đến gần bếp hoặc lò để tiếp nhiên liệu.';if((this.stationFuel[station.id]??0)>=1800)return 'Lò đã đủ nhiên liệu.';if(!this.activeHomestead.pay(this.supplies,{[id]:1}))return 'Không còn '+RESOURCES[id]+'.';this.stationFuel[station.id]=(this.stationFuel[station.id]??0)+FUEL_SECONDS[id];return 'Đã thêm nhiên liệu · '+Math.ceil(this.stationFuel[station.id])+' giây đốt.';}
  useConsumable(id:string):string{if(id==='compost'||id==='rich_compost'){if(this.dead||this.indoors||this.caveActive)return 'Bón phân trên luống ngoài trời.';const p=this.farm.at(...this.position);if(!p||!this.farmReach(p))return 'Đứng trên luống đã xới cùng bậc đất để bón phân.';if(p.owner==='village')return 'Ô này đã giao cho làng';if(p.withered)return 'Dọn cây héo cũ trước khi bón phân.';if(p.fertilized)return 'Luống đã bón phân cho vụ này.';if(p.seed&&p.growth>=1)return 'Cây đã chín, hãy thu hoạch.';if(!this.activeHomestead.pay(this.supplies,{[id]:1}))return 'Không còn phân bón.';this.farm.fertilize(p,id==='rich_compost'?'rich':'normal');return 'Đã bón '+(id==='rich_compost'?'phân giàu đạm':'phân ủ')+' · giảm 35% thời gian lớn và thêm 1 sản phẩm cho vụ này.';}const chapter=this.chapter.use(id);if(chapter!==null)return chapter;if(this.dead)return 'Cần hồi sinh trước.';if(foodInfo(id))return this.eat(id);if(id==='glass_bottle')return this.survival.water>0?this.survival.drink():'Bình rỗng · nạp nước sạch từ túi.';if(id==='bandage'&&this.hp>=this.survival.maxHp)return 'Máu đã đầy.';if(id==='antidote'&&this.poisonRemaining<=0)return 'Bạn không bị nhiễm độc.';if(id==='torch'&&this.torchRemaining>30)return 'Đuốc vẫn đang cháy.';if(!['bandage','antidote','torch','clean_water'].includes(id))return 'Nguyên liệu dùng tại trạm chế tạo.';if(!this.activeHomestead.pay(this.supplies,{[id]:1}))return 'Không còn vật phẩm này.';if(id==='bandage'){this.hp=Math.min(this.survival.maxHp,this.hp+25);return 'Đã băng bó · +25 máu.';}if(id==='antidote'){this.poisonRemaining=0;return 'Đã giải độc.';}if(id==='torch'){this.torchRemaining=300;return 'Đuốc sáng trong 5 phút.';}this.survival.thirst=Math.min(100,this.survival.thirst+35);return 'Đã uống nước sạch · +35 nước.';}
  sleep(player:Point):string{if(this.dead||!this.indoors||this.realm.active&&!this.realm.active.owned)return 'Chỉ nghỉ tại nhà thuộc sở hữu.';if(!this.activeHomestead.interior.objects.some(o=>o.kind==='bed'&&Math.hypot(o.x-player.x,o.z-player.z)<4))return 'Đứng gần giường để ngủ.';const hours=(30-this.survival.hour)%24||24,seconds=hours/24*1200;this.survival.elapsed+=seconds;this.survival.hunger=Math.max(0,this.survival.hunger-seconds*.025);this.survival.thirst=Math.max(0,this.survival.thirst-seconds*.04);this.survival.stamina=100;this.hp=Math.min(this.survival.maxHp,this.hp+20);this.updateCraft(seconds,player);this.advanceFarm(seconds,true);this.realm.advanceDay(this.survival.day,true,()=>this.story.changeBalance(1),this.managedFarmPlots,true);return 'Đã nghỉ đến 06:00 · +20 máu. Hãy ăn uống sau khi thức dậy.';}
  startCraft(id:string,kind:'gear'|'process',player:Point):string{
    if(this.dead)return 'Cần hồi sinh trước.';if(!this.chapter.recipeAllowed(id))return 'Chưa học công thức này trong hành trình Khởi Nguyên.';if(this.craftJobs.length>=32)return 'Hàng đợi đã đầy.';
    const recipe=kind==='gear'?GEAR[id as GearId]:PROCESSING[id as keyof typeof PROCESSING];if(!recipe||!(kind==='gear'?Object.hasOwn(GEAR,id):Object.hasOwn(PROCESSING,id)))return 'Không có công thức.';
    const station=recipe.station===true?'workbench':String(recipe.station);
    if(!this.nearStation(station,player))return 'Cần đứng gần đúng trạm chế tạo.';if(kind==='gear'&&GEAR[id as GearId].requires?.some(required=>!this.nearStation(required,player)))return 'Cần đe đặt cạnh lò rèn để chế món này.';
    if(kind==='gear'&&id!=='stone_arrow'&&(this.survival.gear.some(i=>i.id===id)||this.craftJobs.some(j=>j.kind==='gear'&&j.id===id)))return 'Đã có hoặc đang chế món này.';
    const available=this.craftStock(player);const cost=this.recipeCost(id,kind,available);if(Object.entries(cost).some(([id,n])=>(available[id as ResourceId]??0)<n))return 'Chưa đủ nguyên liệu.';
    const solid:Cost={...cost};const withdrawals:{id:string;n:number}[]=[];for(const type of ['stream_water','spring_water','rain_water']as ResourceId[]){let needed=solid[type]??0;for(const vat of this.nearbyVats(player))if((this.stationWaterType[vat.id]??'stream_water')===type){const n=Math.min(needed,this.stationWater[vat.id]??0);if(n){withdrawals.push({id:vat.id,n});needed-=n;}}if(solid[type]!==undefined)solid[type]=needed;}if(!this.activeHomestead.pay(this.supplies,solid))return 'Chưa đủ nguyên liệu.';for(const {id,n}of withdrawals)this.stationWater[id]-=n;

    const alias=id==='bark_vest'?'bark_coat':id;
    const seconds=(CATALOG_RECIPES as Record<string,{seconds:number}>)[alias]?.seconds??15;
    const candidates=this.indoors?this.activeHomestead.interior.objects.filter(s=>(s.kind===station||station==="grinding_stone"&&s.kind==="windmill")&&Math.hypot(s.x-player.x,s.z-player.z)<4).map(s=>({...s,y:0})):this.structures.filter(s=>(s.kind===station||station==="grinding_stone"&&s.kind==="windmill")&&Math.hypot(s.x-player.x,s.z-player.z)<5&&Math.abs(s.y-player.y)<.65);const load=(key:string)=>this.craftJobs.filter(j=>j.stationId===key).reduce((n,j)=>n+j.remaining,0);candidates.sort((a,b)=>load(a.id)-load(b.id)||a.id.localeCompare(b.id));const selected=candidates[0];
    this.craftJobs.push({id,kind,remaining:seconds,origin:selected?{x:selected.x,y:selected.y,z:selected.z}:{...player},stationId:selected?.id,space:this.itemSpace});return 'Đã xếp '+recipe.name+' · '+seconds+' giây tại '+station+'.';
  }
  private updateCraft(dt:number,player:Point):void{
    const budget=new Map<string,number>();
    for(const job of [...this.craftJobs]){const recipe=job.kind==='gear'?GEAR[job.id as GearId]:PROCESSING[job.id as keyof typeof PROCESSING];const station=recipe.station===true?'workbench':String(recipe.station);const stationKey=job.stationId??station;const available=budget.get(stationKey)??dt;if(available<=0)continue;const rate=this.craftRate(job),requested=Math.min(available,job.remaining/rate),fuel=HEAT_STATIONS.has(station)&&job.stationId?consumeFuel(this.stationFuel[stationKey]??0,requested):null;const elapsed=fuel?fuel.elapsed:requested;if(fuel)this.stationFuel[stationKey]=fuel.remaining;job.remaining-=elapsed*rate;budget.set(stationKey,available-elapsed);
      if(job.remaining<=0){const drop=job.origin??player,space=job.space??this.itemSpace;const deliver=(id:ResourceId,n:number)=>{const accepted=Math.min(n,this.inventoryRoom(id));if(accepted)this.activeHomestead.add(this.supplies,id,accepted);if(accepted<n)this.loot.spawn({[id]:n-accepted},drop,space);};if(job.kind==='gear'){if(job.id==='stone_arrow')deliver('stone_arrow',CATALOG_RECIPES.stone_arrow.count);else{const room=(this.debugInventory||this.inventorySlotsUsed()<this.survival.bagCapacity)&&!this.survival.gear.some(i=>i.id===job.id),gear=this.survival.grantCrafted(job.id as GearId,room);if(gear&&!room)this.loot.spawnGear(gear,drop,space);}}else{const r=PROCESSING[job.id as keyof typeof PROCESSING];for(const [id,n]of Object.entries(r.output))deliver(id as ResourceId,n);}this.axe=this.survival.gear.some(i=>['wood_axe','rough_axe','good_axe'].includes(i.id));this.craftJobs.splice(this.craftJobs.indexOf(job),1);}
    }
  }
  harvestHit(id: string, kind: PropKind, point?: Point): {completed: boolean; text: string} {
    const designed=forestResource(kind);
    const easy = designed?.hits===1 || ['loose_branch', 'pebble', 'fiber_patch', 'mushroom', 'flower_patch'].includes(kind);
    const weapon = this.survival.selected === 1 ? this.survival.weaponItem : null;
    const use=harvestTool(kind,weapon?.id??null);
    if(!use.allowed)return {completed:false,text:'Cần '+use.required+' để khai thác nguồn này.'};
    const power=use.power;
    const damage = (this.resourceDamage.get(id) ?? 0) + power;
    this.survival.wearWeapon();
    if(easy||damage>=5){this.resourceDamage.delete(id);const at=point??this.nodes.find(n=>n.id===id)??{x:this.position[0],y:0,z:this.position[1]};const text=this.reward(kind,at);const natural=forestResource(kind)??forestResource(({pine_tree:'nature_pine',oak_tree:'nature_oak',boulder:'nature_boulder',iron_ore:'nature_iron'}as Record<string,string>)[kind]);if(natural?.tree)this.story.changeBalance(-.2);else if(natural?.mineral)this.story.changeBalance(-.3);const rule=(NATURE_RULES as Record<string,{respawnDays:readonly number[]|null}>)[kind]??(NATURE_RULES as Record<string,{respawnDays:readonly number[]|null}>)[({pine_tree:'nature_pine',oak_tree:'nature_oak',mushroom:'nature_cap_mushroom',fiber_patch:'nature_grass'} as Record<string,string>)[kind]];if(rule?.respawnDays&&!id.startsWith('cave:')){const [min,max]=rule.respawnDays;this.regrowth.push({id,x:at.x,z:at.z,day:this.survival.day+min+(Math.abs(Math.imul(Math.round(at.x+at.z),9173))%(max-min+1))});}const key=kind+':'+at.x.toFixed(4)+':'+at.z.toFixed(4);if(!this.harvestCycles.has(key))this.survival.gainXp(easy?3:8);this.harvestCycles.set(key,(this.harvestCycles.get(key)??0)+1);return {completed:true,text};}
    this.resourceDamage.set(id, damage); return {completed: false, text: `Khai thác ${Math.min(5, damage)}/5`};
  }
  furnitureNear(player:Point){return (this.indoors?this.activeHomestead.interior.objects.map(o=>({...o,y:0})):this.structures).filter(o=>Math.hypot(o.x-player.x,o.z-player.z)<8);}
  interiorMovePreview(id:string,to:Point,player:Point){
    if(!this.indoors)return null;const item=this.activeHomestead.interior.objects.find(o=>o.id===id);if(!item)return null;
    const point={...snapInterior(item.kind,to.x,to.z,item.rotation),y:0},distance=Math.hypot(point.x-player.x,point.z-player.z);
    const valid=!this.dead&&!this.caveActive&&(!this.realm.active||this.realm.active.owned)&&Math.hypot(item.x-player.x,item.z-player.z)<=8&&distance>=1.8&&distance<=9&&this.activeHomestead.canPlaceKind(item.kind,point.x,point.z,id,item.rotation);
    return {point,valid:!!valid,kind:item.kind,rotation:item.rotation??0};
  }
  rotateFurniture(id:string,player:Point,world:AdventureWorld):string{
    if(this.dead||this.caveActive||this.realm.active&&!this.realm.active.owned)return 'Chỉ xoay nội thất và công trình thuộc sở hữu.';
    const item=(this.indoors?this.activeHomestead.interior.objects:this.structures).find(o=>o.id===id);if(!item||Math.hypot(item.x-player.x,item.z-player.z)>8)return 'Đến gần công trình cần xoay.';
    const def=architectureFor(item.kind);if(!def||!PUBLIC_BUILDING_ART[def.art+'_r1'])return 'Vật thể này chưa có bộ hình bốn hướng để xoay.';
    const rotation=rotationQuarter((item.rotation??0)+1);
    if(this.indoors){if(!this.activeHomestead.canPlaceKind(item.kind,item.x,item.z,id,rotation))return 'Không đủ khoảng trống để xoay trong phòng.';}
    else {const at=item as Structure;if(Math.abs(at.y-(this.playerY??player.y))>1.5||!this.canBuild(at,player,world,at.kind,id,rotation))return 'Hướng mới vướng nền, vật thể hoặc ngoài tầm với.';}
    if(this.indoors)Object.assign(item,snapInterior(item.kind,item.x,item.z,rotation));item.rotation=rotation;const pen=this.indoors?undefined:this.husbandry.pens.get(id);if(pen)pen.rotation=rotation;if(!this.indoors&&item.kind==='villager_home')this.syncResidentHomes();return 'Đã xoay '+BUILDINGS[item.kind].name+' · giữ nguyên nội dung và tiến độ.';
  }
  moveFurniture(id:string,to:Point,player:Point,world:AdventureWorld):string{
    if(this.dead||this.caveActive||this.realm.active&&!this.realm.active.owned)return 'Chỉ sắp xếp nội thất thuộc sở hữu.';const items=this.indoors?this.activeHomestead.interior.objects:this.structures,item=items.find(o=>o.id===id);if(!item||Math.hypot(item.x-player.x,item.z-player.z)>8)return 'Đến gần món đồ cần di chuyển.';
    if(!this.indoors&&isPlayerBridge(item.kind))to=bridgeDeckPoint(to,world,this.structures.filter(b=>b.id!==id));
    if(this.indoors){const preview=this.interiorMovePreview(id,to,player);if(!preview?.valid)return 'Vị trí mới cần trống, trong phòng và chừa lối cửa.';Object.assign(to,preview.point);}
    else if(!this.canBuild(to,player,world,item.kind,id,(item as Structure).rotation??0))return 'Chọn nền bằng phẳng trống cách 3–9 bước.';
    const pen=this.indoors?undefined:this.husbandry.pens.get(id),nearWater=penNearWater(to,world);if(pen&&this.husbandry.residents(id).some(a=>'water'in RANCH_SPECIES[a.species])&&!nearWater)return 'Chuồng có loài sống ven nước; chọn nơi cạnh bờ nước.';
    item.x=to.x;item.z=to.z;if('y'in item)item.y=to.y;if(pen){pen.x=to.x;pen.y=to.y;pen.z=to.z;pen.nearWater=nearWater;}if(!this.indoors&&item.kind==='villager_home')this.syncResidentHomes();for(const j of this.craftJobs)if(j.stationId===id)j.origin={x:to.x,y:this.indoors?0:to.y,z:to.z};return 'Đã di chuyển '+BUILDINGS[item.kind].name+' · giữ nguyên rương và tiến độ trạm.';
  }
  packFurniture(id:string,player:Point):string{if(this.realm.residents.some(r=>r.home===id)||this.realm.current===id)return 'Nhà đang có cư dân hoặc có người ở bên trong; chuyển họ sang nhà khác trước khi thu.';if(this.husbandry.pens.has(id)&&this.husbandry.residents(id).length)return 'Chuồng còn vật nuôi, chưa thể thu vào túi.';
    if(this.dead||this.caveActive||this.realm.active&&!this.realm.active.owned)return 'Chỉ thu dọn nội thất thuộc sở hữu.';const items=this.indoors?this.activeHomestead.interior.objects:this.structures,i=items.findIndex(o=>o.id===id);if(i<0||Math.hypot(items[i].x-player.x,items[i].z-player.z)>5)return 'Đến gần món đồ cần thu dọn.';const item=items[i];
    if(!this.indoors&&isPlayerBridge(item.kind)&&Math.abs(player.x-item.x)<1.4&&Math.abs(player.z-item.z)<1.4)return 'Rời mặt cầu trước khi thu hoặc dỡ ô đang đứng.';
    if('storage'in item&&item.storage&&Object.values(item.storage).some(n=>!!n))return 'Rương còn đồ · lấy hết đồ hoặc dùng Di chuyển để giữ nguyên rương.';
    if(this.craftJobs.some(j=>j.stationId===id))return 'Trạm còn đơn chế tạo · chờ xong hoặc dùng Di chuyển.';if((this.stationFuel[id]??0)>0||(this.stationWater[id]??0)>0)return 'Trạm còn nhiên liệu hoặc nước · dùng Di chuyển để giữ nguyên.';
    if(!this.indoors&&structureCondition(item as Structure)<100){const refund=wornStructureRefund(BUILDINGS[item.kind].cost,structureCondition(item as Structure));this.loot.spawn(refund,player,'outside');items.splice(i,1);delete this.stationFuel[id];delete this.stationWater[id];delete this.stationWaterType[id];return 'Đã dỡ công trình hao mòn · vật liệu thu hồi theo độ bền rơi tại chỗ.';}
    const resource=('furn_'+item.kind)as ResourceId;if(this.inventoryRoom(resource)<1)return 'Túi đầy · dọn chỗ trước khi thu nội thất.';this.activeHomestead.add(this.supplies,resource,1);items.splice(i,1);delete this.stationFuel[id];delete this.stationWater[id];delete this.stationWaterType[id];return 'Đã thu '+BUILDINGS[item.kind].name+' vào túi · Sử dụng để đặt lại.';
  }
  get repairTargets(){
    const targets=[...this.structures.map(b=>({id:b.id,label:BUILDINGS[b.kind].name,kind:b.kind as string,point:b as Point&StructureCondition})),...(this.house?[{id:'home:1',label:'Nhà chính',kind:this.homestead.tier===1?'house':'house_upgrade_'+this.homestead.tier,point:this.house as Point&StructureCondition}]:[]),...[...this.realm.houses.values()].filter(h=>h.purpose!=='cellar'&&!this.structures.some(b=>b.id===h.id)).map(h=>({id:h.id,label:h.label,kind:h.home.tier===1?'house':'house_upgrade_'+h.home.tier,point:h as Point&StructureCondition})),...this.communityStructures.map(b=>({id:b.id,label:BUILDINGS[b.kind].name,kind:b.kind as string,point:b as Point&StructureCondition}))];return targets;
  }
  repairStructure(id:string,player:Point):string{
    const target=this.repairTargets.find(o=>o.id===id),b=target?.point;if(!target||!b||this.dead||this.indoors||this.caveActive||Math.abs(b.y-(this.playerY??player.y))>1.5||footprintDistance(player,{...b,...buildingFootprint(target.kind,'rotation'in b?Number(b.rotation):0)})>5)return 'Đến gần công trình ngoài trời, cùng bậc đất để sửa.';
    const health=structureCondition(b);if(health>=100)return 'Công trình còn nguyên vẹn.';const tool=this.survival.selected===1?this.survival.weaponItem:null;if(!tool||tool.id!=='stone_hammer'||tool.durability<=0)return 'Cầm búa đá còn độ bền để sửa.';
    if(this.survival.stamina<3)return 'Chưa đủ thể lực.';if(!this.activeHomestead.pay(this.supplies,{wood:2,stone:1}))return 'Cần 2 gỗ và 1 đá cho một lượt sửa.';b.condition=Math.min(100,health+25);this.survival.stamina-=3;this.survival.wearWeapon(0);return 'Đã sửa '+target.label+' · độ bền '+Math.round(b.condition)+'%.';
  }
  private occupiedFootprints(ignoreId?:string):Footprint[]{return [
    ...this.structures.filter(b=>b.id!==ignoreId&&!['stone_path','frost_canopy'].includes(b.kind)).map(b=>({...b,...buildingFootprint(b.kind,b.rotation)})),
    ...this.communityStructures.filter(b=>b.id!==ignoreId&&!['stone_path','frost_canopy'].includes(b.kind)).map(b=>({...b,...buildingFootprint(b.kind,b.rotation)})),
    ...[...this.construction.projects.values()].filter(p=>p.id!==ignoreId&&p.targetHouse!==ignoreId&&p.kind!=='stone_path'&&p.kind!=='frost_canopy').map(p=>({...p,...buildingFootprint(p.kind,p.rotation)})),
    ...(this.house&&ignoreId!=='home:1'?[{...this.house,id:'home:1',...buildingFootprint(this.homestead.tier===1?'house':'house_upgrade_'+this.homestead.tier,this.house.rotation)}]:[]),
    ...[...this.realm.houses.values()].filter(h=>h.id!==ignoreId&&h.purpose!=='residents'&&h.purpose!=='cellar').map(h=>({...h,...buildingFootprint(h.home.tier===1?'house':'house_upgrade_'+h.home.tier,h.rotation)}))];}
  private footprintAvailable(box:Footprint,world?:AdventureWorld,ignoreId?:string,old?:Footprint){
    if(isPlayerBridge(box.kind??'')&&world)return !this.occupiedFootprints(ignoreId).some(b=>footprintsOverlap(box,b))&&bridgePlacement(box,world,[...this.structures,...this.construction.projects.values()].filter(b=>b.id!==ignoreId));
    const overlay=box.kind==='stone_path'||box.kind==='frost_canopy';
    if(!overlay&&this.occupiedFootprints(ignoreId).some(other=>footprintsOverlap(box,other)))return false;
    if(!['frost_canopy','irrigation_canal','stone_path'].includes(box.kind??'')&&[...this.farm.plots.values(),...this.villageAgriculture.farm.plots.values()].some(p=>footprintsOverlap(box,{...p,width:1.8,depth:1.8})))return false;
    if(this.nodes.some(n=>!n.removed&&footprintDistance(n,box)<1))return false;
    if(world)for(const p of footprintSamples(box)){const y=world.heightAt(p.x,p.z);if(!Number.isFinite(y)||Math.abs(y-box.y)>.25||y<(world.waterLevelAt?.(p.x,p.z)??world.waterLevel)+.2||(!old||footprintDistance(p,old)>.1)&&world.blocked(p.x,p.z,.3))return false;}
    return true;
  }
  buildPlacementHint(point:Point,player:Point,world:AdventureWorld,kind:StructureKind,rotation=0){
    if(this.canBuild(point,player,world,kind,undefined,rotation))return 'Vị trí hợp lệ';
    if(this.dead)return 'Không thể xây khi đã gục';
    if(this.caveActive)return 'Không xây công trình trong hang';
    if(this.indoors)return 'Cần chừa lối đi và khoảng trống trong phòng';
    if(this.structures.length+[...this.construction.projects.values()].filter(p=>p.kind!=='house'&&!upgradeTier(p.kind)).length>=256)return 'Đã đủ 256 công trình và móng hạ tầng';
    if(Math.hypot(point.x,point.z)<5)return 'Quá gần Đèn Hiệu';
    const box={...point,...buildingFootprint(kind,rotation)},body={...point,...buildingBodyFootprint(kind,rotation)};
    if(footprintDistance(player,body)>9)return 'Quá xa · đến trong 9 bước từ mép';
    if(footprintDistance(player,body)<.6)return 'Rời khỏi ô chân công trình';
    if(this.occupiedFootprints().some(b=>footprintsOverlap(box,b)))return 'Vướng công trình hoặc lô đất đã giữ';
    if(isPlayerBridge(kind))return 'Cầu cần nối bờ hoặc cầu có điểm tựa';
    if(footprintSamples(box).some(p=>world.heightAt(p.x,p.z)<(world.waterLevelAt?.(p.x,p.z)??world.waterLevel)+.2))return 'Nền nằm dưới mặt nước';
    if(footprintSamples(box).some(p=>Math.abs(world.heightAt(p.x,p.z)-point.y)>.25))return 'Nền không phẳng · chọn cùng bậc đất';
    if(footprintSamples(box).some(p=>world.blocked(p.x,p.z,.3)))return 'Vướng cây, đá hoặc vật cản';
    return 'Chừa khoảng cách với nhà, luống và sinh vật';
  }
  canBuild(point: Point, player: Point, world: AdventureWorld, kind: StructureKind = 'house',ignoreId?:string,rotation=0): boolean {
    if(this.story.dream.active)return false;
    if(!this.indoors&&kind!=='frost_canopy'&&[...this.farm.plots.values()].some(p=>Math.hypot(p.x-point.x,p.z-point.z)<(['fence','pen_gate','stone_path','irrigation_canal','wood_bridge','stone_bridge'].includes(kind)?1.1:3)))return false;
    if(this.realm.active&&!this.realm.active.owned)return false;
    if (this.indoors&&kind!=='house'&&(CATALOG_FURNITURE[kind].placement??'').includes('Ngoài nhà'))return false;
    if (this.indoors) return kind !== 'house' && this.activeHomestead.canPlaceKind(kind as Exclude<StructureKind,'house'>,point.x, point.z) && Math.hypot(point.x - player.x, point.z - player.z) > 2 && Math.hypot(point.x - player.x, point.z - player.z) < 9;
    if (['bed', 'chest'].includes(kind)) return false;
    if (this.dead || (this.structures.length+[...this.construction.projects.values()].filter(p=>p.kind!=='house'&&!upgradeTier(p.kind)).length >= 256&&!ignoreId) || Math.hypot(point.x, point.z) < 5) return false;
    if(isPlayerBridge(kind)){const decks=[...this.structures,...this.construction.projects.values()].filter(b=>b.id!==ignoreId),p=bridgeDeckPoint(point,world,decks),box={...p,width:2,depth:2};return Math.abs(player.y-p.y)<=1.5&&footprintDistance(player,box)>=.6&&footprintDistance(player,box)<=9&&!this.occupiedFootprints(ignoreId).some(b=>footprintsOverlap(box,b))&&![...this.creatures.values()].some(m=>m.hp>0&&Math.hypot(m.x-p.x,m.z-p.z)<2)&&bridgePlacement(p,world,decks);}
    const box={...point,kind,...buildingFootprint(kind,rotation)},body={...point,...buildingBodyFootprint(kind,rotation)};if(footprintDistance(player,body)>9||footprintDistance(player,body)<.6||!this.footprintAvailable(box,world,ignoreId))return false;
    if (point.y < (world.waterLevelAt?.(point.x,point.z)??world.waterLevel) + 0.2 || world.blocked(point.x, point.z, kind === 'house' ? 2.4 : 1)) return false;
    if([...this.construction.projects.values()].some(p=>Math.hypot(p.x-point.x,p.z-point.z)<(['fence','pen_gate','stone_path','irrigation_canal'].includes(kind)?1.8:3)))return false;
    if([...(this.house?[this.house]:[]),...this.realm.owned].some(h=>Math.hypot(h.x-point.x,h.z-point.z)<5))return false;
    if(kind==='frost_canopy'&&this.structures.some(item=>item.kind==='frost_canopy'&&item.id!==ignoreId&&Math.hypot(item.x-point.x,item.z-point.z)<3))return false;
    if (this.structures.some(item => item.kind!=='frost_canopy'&&kind!=='frost_canopy'&&item.id!==ignoreId&&Math.hypot(item.x - point.x, item.z - point.z) < (['fence','pen_gate','stone_path','irrigation_canal'].includes(kind)?1.8:3))) return false;
    if (Math.hypot(point.x - player.x, point.z - player.z) < 2.8) return false;
    for (const node of this.nodes) if (!node.removed && Math.hypot(node.x - point.x, node.z - point.z) < 3.2) return false;
    for (const mob of this.creatures.values()) if (mob.hp > 0 && Math.hypot(mob.x - point.x, mob.z - point.z) < 4) return false;
    for (const dx of [-2, 0, 2]) for (const dz of [-1.8, 0, 1.8]) if (Math.abs(world.heightAt(point.x + dx, point.z + dz) - point.y) > 0.25) return false;
    return true;
  }
  build(point: Point, player: Point, world: AdventureWorld, kind: StructureKind = 'house',rotation=0): string {
    if(isPlayerBridge(kind))point=bridgeDeckPoint(point,world,[...this.structures,...this.construction.projects.values()]);
    if(this.story.dream.active)return 'Không xây trong ký ức.';if(this.indoors&&kind!=='house'&&(CATALOG_FURNITURE[kind]?.placement??'').includes('Ngoài nhà'))return 'Công trình này cần đặt ngoài trời theo bản thiết kế.';
    if(!this.indoors&&kind!=='frost_canopy'&&[...this.farm.plots.values()].some(p=>Math.hypot(p.x-point.x,p.z-point.z)<(isPlayerBridge(kind)?1.1:kind==='irrigation_canal'?1.8:3)))return 'Ô đất đã có luống; chọn nền khác để xây.';
    if (this.dead) return 'Bạn cần hồi sinh trước.';
    if(this.indoors&&kind==='bed'&&this.activeHomestead.interior.objects.filter(o=>o.kind==='bed').length>=this.activeHomestead.bedCapacity)return 'Nhà đã đủ '+this.activeHomestead.bedCapacity+' giường; nâng nhà trước khi đặt thêm.';
    if(kind==='house'&&this.realm.owned.length>=120)return 'Đã đạt 120 căn nhà trong lãnh địa.';
    if(Object.hasOwn(PUBLIC_BUILDINGS,kind)&&!this.realm.level)return 'Thành lập làng trước khi xây công trình công cộng.';
    if(!this.chapter.recipeAllowed(String(kind)))return 'Cần học bản thiết kế hoặc đủ rune trước khi xây.';
    if (kind === 'house' && !this.activeHomestead.blueprints.has('hut')) return 'Cần tự làm bản vẽ chòi lá tại bàn thao tác.';
    if((kind==='fence'||kind==='pen_gate'||kind==='lamp_post')&&!this.activeHomestead.blueprints.has(kind==='pen_gate'?'fence':kind))return 'Cần học bản vẽ '+BUILDINGS[kind].name+' tại bàn thao tác.';
    if (kind === 'forge' && !this.activeHomestead.blueprints.has('forge')) return 'Cần bản vẽ lò rèn.';
    const recipe = BUILDINGS[kind];if(!recipe)return 'Không có bản thiết kế này.';const packed=('furn_'+kind)as ResourceId,hasPacked=kind!=='house'&&(this.activeHomestead.stock(this.supplies)[packed]??0)>0;
    if(!hasPacked&&kind!=='house'&&!['workbench','campfire','forge','bed','chest'].includes(kind)){const station=CATALOG_FURNITURE[kind].station;if(station!=='construction'&&!this.nearStation(station,player))return 'Cần đứng gần '+station+' để chuẩn bị công trình.';}
    if (this.indoors&&!hasPacked&&!this.activeHomestead.canPay(this.supplies, recipe.cost)) return `Chưa đủ nguyên liệu để xây ${recipe.name}.`;
    if (!this.canBuild(point, player, world, kind,undefined,rotation)) return 'Chọn nền bằng, đủ diện tích và không vướng công trình/luống. Đứng ngoài ô chân, trong 9 bước từ mép và cách đèn hiệu ít nhất 5 bước.';
    if(!this.indoors&&!hasPacked){if(!this.construction.place(kind,point,recipe.cost,rotation))return 'Đã đủ 128 công trình đang xây.';return 'Đã đặt móng '+recipe.name+' · đến gần và mở sổ làng để góp vật liệu.';}
    const payment=hasPacked?{[packed]:1}:recipe.cost;if(!this.activeHomestead.pay(this.supplies,payment))return 'Vật tư không còn đủ để đặt công trình.';
    if (this.indoors) {const placed=this.activeHomestead.place(kind as Exclude<StructureKind, 'house'>,point.x,point.z,rotation);if(!placed){for(const [id,n]of Object.entries(payment))this.activeHomestead.add(this.supplies,id as ResourceId,n!);return 'Không thể đặt nội thất tại đây; vật tư đã được giữ lại.';}return `Đã đặt ${recipe.name} trong nhà.`;}
    if(kind==='house'){if(!this.house)this.house={...point,rotation:rotationQuarter(rotation)};else this.realm.createOwned({...point,rotation:rotationQuarter(rotation)});}
    else this.structures.push({...point,rotation:rotationQuarter(rotation), kind, id: `structure-${Math.max(0,...this.structures.map(o=>Number(o.id.slice(10))||0),...Object.keys(this.stationFuel).map(id=>Number(id.slice(10))||0))+1}`});
    return `Đã dựng ${recipe.name}.`;
  }
  startHouseUpgrade(player:Point,world?:AdventureWorld):string{if(this.dead||this.caveActive)return 'Cần ở căn nhà thuộc sở hữu.';const residence=this.realm.active,home=residence?.home??this.homestead,target=residence?.id??'home:1',point=residence??this.house;
    if(!point||residence&&(!residence.owned||residence.purpose==='residents')||!this.indoors&&Math.hypot(point.x-player.x,point.z-player.z)>6)return 'Vào đúng căn nhà thuộc sở hữu để nâng cấp.';
    if(home.tier>=4)return 'Nhà đã ở cấp cao nhất của bản này.';const tier=(home.tier+1)as 2|3|4;if(!home.blueprints.has(HOUSES[tier].blueprint))return 'Cần học bản vẽ của cấp nhà tiếp theo.';
    if([...this.construction.projects.values()].some(p=>p.targetHouse===target))return 'Căn nhà đã có kế hoạch nâng cấp.';
    const old={...point,...buildingFootprint(home.tier===1?'house':'house_upgrade_'+home.tier,point.rotation)},box={...point,kind:'house_upgrade_'+tier,...buildingFootprint('house_upgrade_'+tier,point.rotation)};if(!this.footprintAvailable(box,world,target,old))return 'Chưa đủ nền trống quanh nhà để nới rộng · dọn vật cản, luống hoặc công trình sát bên trước.';
    const p=this.construction.place('house_upgrade_'+tier,point,HOUSES[tier].cost,point.rotation??0);if(!p)return 'Đã đủ số công trình đang xây.';p.targetHouse=target;return 'Đã lập kế hoạch nâng '+HOUSES[tier].name+' · ra ngoài góp vật liệu và xây từng giai đoạn. Nội thất được giữ nguyên.';
  }
  useCellarStairs(player:Point):Point|null{if(!this.indoors||this.dead||this.caveActive)return null;const home=this.activeHomestead;
    if(this.realm.active?.purpose==='cellar'){if(Math.hypot(player.x,player.z-(home.layout.depth/2-2.2))>3)return null;const back=this.realm.leaveCellar();if(!back)return null;if(!this.realm.active)this.homestead.space='home';return {...back,y:0};}
    if(home.tier!==4||this.realm.active&&!this.realm.active.owned)return null;const stair={x:home.layout.width/2-4,z:home.layout.depth/2-4};if(Math.hypot(player.x-stair.x,player.z-stair.z)>3)return null;const parent=this.realm.active,point=parent??this.house;if(!point)return null;if(!parent)this.homestead.leave();const down=this.realm.enterCellar(parent?.id??null,point,player);return {...down,y:0};}
  get homeRespawn(){
    const owned=this.realm.owned[0],home=this.house??owned;
    if(!home)return null;
    const tier=this.house?this.homestead.tier:owned.home.tier,f=buildingFacing(home.rotation),distance=3.7*HOUSES[tier].scale;
    return {x:home.x+f.x*distance,y:home.y,z:home.z+f.z*distance};
  }
  get mainDoor(){if(!this.house)return null;const f=buildingFacing(this.house.rotation),distance=houseDoorOffset(this.homestead.tier);return {x:this.house.x+f.x*distance,z:this.house.z+f.z*distance};}
  constructionWarehouse(point:{x:number;z:number}){if(!this.realm.level)return null;const homes=[...(this.house?[this.house]:[]),...this.realm.owned];return this.structures.find(b=>b.kind==='central_warehouse'&&homes.some(h=>Math.hypot(point.x-h.x,point.z-h.z)<=60&&Math.hypot(b.x-h.x,b.z-h.z)<=60))??null;}
  contributeConstruction(id:string,player:Point,source:'bag'|'town'='bag'):string{const p=this.construction.projects.get(id);if(!p||this.dead||this.indoors||this.caveActive||footprintDistance(player,{...p,...buildingFootprint(p.kind,p.rotation)})>5||Math.abs(p.y-(this.playerY??player.y))>1)return 'Đến gần công trình ngoài trời.';if(source==='town'){if(!this.constructionWarehouse(p)||!this.constructionWarehouse(player))return 'Cần kho trung tâm và đứng trong vùng60bước quanh nhà sở hữu của lãnh địa.';const stock=this.realm.stock,n=this.construction.deliver(p,stock,c=>{for(const [id,count]of Object.entries(c))if((stock[id as ResourceId]??0)<count!)return false;for(const [id,count]of Object.entries(c))stock[id as ResourceId]=(stock[id as ResourceId]??0)-count!;return true;});return n?'Đã góp '+n+' vật liệu từ kho trung tâm.':'Kho chưa có vật liệu còn thiếu của giai đoạn này.';}const n=this.construction.deliver(p,this.activeHomestead.stock(this.supplies),c=>this.activeHomestead.pay(this.supplies,c));return n?'Đã góp '+n+' vật liệu.':'Chưa có vật liệu còn thiếu trong túi.';}
  workConstruction(id:string,player:Point,dt:number,world?:AdventureWorld):string{const p=this.construction.projects.get(id);if(!p||this.dead||this.indoors||this.caveActive||footprintDistance(player,{...p,...buildingFootprint(p.kind,p.rotation)})>5||Math.abs(p.y-(this.playerY??player.y))>1)return 'Đến gần công trình ngoài trời.';
    if(Object.keys(this.construction.needed(p)).length)return 'Góp đủ vật liệu cho giai đoạn này trước.';
    if(p.kind!=='house'&&!upgradeTier(p.kind)&&this.structures.length>=256)return 'Đã đủ 256 công trình ngoài trời · thu dọn một công trình trước; móng và vật liệu đã góp được giữ nguyên.';
    const targetTier=upgradeTier(p.kind),home=targetTier?(p.targetHouse==='home:1'?this.homestead:this.realm.houses.get(p.targetHouse??'')?.home):null;
    if(targetTier&&(!home||home.tier!==targetTier-1))return 'Cấp nhà đã thay đổi hoặc nhà không còn; hãy hủy kế hoạch cũ.';
    if(p.work>=2.9){const old=home?{...p,...buildingFootprint(home.tier===1?'house':'house_upgrade_'+home.tier,p.rotation)}:undefined;if(!this.footprintAvailable({...p,...buildingFootprint(p.kind,p.rotation)},world,p.targetHouse??p.id,old))return 'Diện tích công trình đang bị lấn · dọn vật cản trước khi hoàn tất.';}
    if(this.construction.work(p,Math.min(.1,dt))){
      if(targetTier)home!.tier=targetTier;
      else if(p.kind==='house'){if(!this.house)this.house={x:p.x,y:p.y,z:p.z,rotation:p.rotation};else this.realm.createOwned({x:p.x,y:p.y,z:p.z,rotation:p.rotation});}
      else this.structures.push({id:'structure-project-'+p.id.slice(8),kind:p.kind as Exclude<StructureKind,'house'>,x:p.x,y:p.y,z:p.z,rotation:p.rotation});
      this.construction.projects.delete(id);return targetTier?'Đã nâng nhà · nội thất và rương được giữ nguyên.':'Công trình đã hoàn thành.';
    }return '';
  }
  demolishConstruction(id:string,player:Point):string{const p=this.construction.projects.get(id);if(!p||this.dead||this.indoors||this.caveActive||footprintDistance(player,{...p,...buildingFootprint(p.kind,p.rotation)})>5)return 'Đến gần móng cần dỡ.';const refund=this.construction.cancel(id)!;for(const [id,n]of Object.entries(refund))this.realm.stock[id as ResourceId]=(this.realm.stock[id as ResourceId]??0)+n!;return 'Đã dỡ móng · hoàn nửa vật liệu đã góp vào kho làng.';}
  nearStations(player:Point):Set<string>{return new Set(Object.keys(CATALOG_FURNITURE).filter(k=>this.nearStation(k,player)));}
  nearStation(kind: string, player: Point): boolean {if(this.story.dream.active||this.caveActive)return false;return this.indoors ? this.activeHomestead.interior.objects.some(item => (item.kind === kind||kind==="grinding_stone"&&item.kind==="windmill") && Math.hypot(item.x - player.x, item.z - player.z) < 4) : [...this.structures,...this.communityStructures].some(item => (item.kind === kind||kind==="grinding_stone"&&item.kind==="windmill") && Math.hypot(item.x - player.x, item.z - player.z) < 5 && Math.abs(item.y - player.y) < 0.65);}
  nearHome(player: Point): boolean {if(this.realm.active)return this.realm.active.owned;return this.indoors ||this.realm.owned.some(h=>Math.hypot(h.x-player.x,h.z-player.z)<6)|| Math.hypot(player.x, player.z) < 5 || !!this.house && Math.hypot(player.x - this.house.x, player.z - this.house.z) < 6 && Math.abs(player.y - this.house.y) < 0.65;}
  craftFlask(player:Point):string{if(!this.nearStation('glass_bench',player))return 'Cần bàn tạo hình thủy tinh và thủy tinh đã nung.';return this.startCraft('glass_bottle','process',player);}
  refill(_player:Point):string{if(this.dead)return 'Cần hồi sinh trước.';if(this.activeHomestead.stock(this.supplies).glass_bottle<1)return 'Cần chế bình thủy tinh trước.';if(this.survival.water>=3)return 'Bình đã đầy.';const n=Math.min(3-this.survival.water,this.activeHomestead.stock(this.supplies).clean_water);if(n<=0)return 'Cần lọc và đun nước tại bếp để nạp bình.';this.activeHomestead.pay(this.supplies,{clean_water:n});this.survival.flask=true;this.survival.water+=n;return 'Đã nạp '+n+' phần nước sạch vào bình.';}
  drinkFromSource(player: Point, world: AdventureWorld): string {
    if(this.dead || this.indoors)return 'Cần ra ngoài và tới gần nguồn nước.';
    if(this.survival.thirst>=99)return 'Bạn chưa khát.';
    const nearby=Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return world.heightAt(player.x+Math.cos(a)*2.5,player.z+Math.sin(a)*2.5)<=world.waterLevel+0.05;}).some(Boolean);
    if(!nearby || Math.abs(player.y-world.waterLevel)>1.5)return 'Tới sát bờ nước để uống bằng tay. Bạn chưa có bình chứa.';
    this.survival.thirst=Math.min(100,this.survival.thirst+25);this.hp=Math.max(1,this.hp-2);this.poisonRemaining=Math.min(120,this.poisonRemaining+30);
    return 'Uống nước thô: +25 nước, -2 máu; nhiễm độc 30 giây. Cần lọc và đun tại bếp.';
  }
  cook(player: Point): string {
    if(this.dead)return 'Bạn cần hồi sinh trước.';
    if (!this.nearStation('campfire', player)) return 'Cần đứng gần lửa trại để nấu.';
    if (this.supplies.food < 2) return 'Cần 2 nấm để nấu một phần thức ăn.';
    return this.activeHomestead.process('cooked_mushroom',this.supplies,new Set(['campfire']));
  }
  eat(id:string):string{
    if(this.dead)return 'Bạn cần hồi sinh trước.';
    const food=foodInfo(id);if(!food)return foodNote(id);
    const s=this.survival;
    if(s.hunger>=100&&s.stamina>=100&&(!food.hp||this.hp>=this.survival.maxHp))return 'Các chỉ số món này phục hồi đã đầy; chưa dùng vật phẩm.';
    if(!this.activeHomestead.pay(this.supplies,{[id]:1}))return 'Không còn '+food.name.toLowerCase()+' trong túi.';
    s.hunger=Math.min(100,s.hunger+food.hunger);s.stamina=Math.min(100,s.stamina+food.stamina);this.hp=Math.min(this.survival.maxHp,this.hp+food.hp);
    return (id==='warm_milk'?'Đã uống ':'Đã ăn ')+food.name.toLowerCase()+': +'+food.hunger+' độ no, +'+food.stamina+' thể lực'+(food.hp?', +'+food.hp+' máu.':'.');
  }
  heal(player: Point, allowRest = true): string {
    if (this.dead) return 'Bạn cần hồi sinh trước.';
    if (this.hp >= this.survival.maxHp && this.survival.hunger >= 99) return 'Máu và độ no đã đầy.';
    if (allowRest && this.hp < this.survival.maxHp && (this.house||this.realm.active?.owned) && this.nearHome(player)) {
      this.hp = this.survival.maxHp; return 'Đã nghỉ ngơi tại nhà. Máu được hồi đầy.';
    }
    if(this.activeHomestead.stock(this.supplies).cooked_mushroom>0)return this.eat('cooked_mushroom');
    return 'Cần nấm chín để hồi sức. Nấu 2 nấm sống tại lửa trại hoặc trở về nhà.';
  }
  respawn(): [number, number] {
    this.cancelFishing();this.realm.leave();this.projectiles.clear();this.wildlifeSwing=null;this.hp = this.survival.maxHp; this.invulnerable = 2; this.swing = null; this.combat.reset();this.poisonRemaining=0;this.deathReason='';this.combatQuiet=5;
    this.survival.hunger = Math.max(50, this.survival.hunger); this.survival.thirst = Math.max(50, this.survival.thirst); this.survival.stamina = 100;
    this.activeHomestead.leave();
    const stone=this.waystones.respawn,home=this.homeRespawn;this.position=stone?[stone.x,stone.z+3.4]:home?[home.x,home.z]:[2.4,2.4];
    return [...this.position];
  }
  private protectedAt(x: number, z: number): boolean {
    if(civicWardAt(x,z,this.survival.hour,this.structures,this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='guard').length)||civicWardAt(x,z,this.survival.hour,this.communityStructures,this.villageAgriculture.realm.residents.filter(r=>residentCanWork(r)&&r.role==='guard').length))return true;
    if(this.chapter.safeAt(x,z)||this.story.sideDone.has('side:bridge')&&onOldBridge(x,z))return true;
    return [...this.realm.houses.values()].some(h=>Math.hypot(x-h.x,z-h.z)<5*HOUSES[h.home.tier].scale)||[...this.waystones.activated.values()].some(h=>Math.hypot(x-h.x,z-h.z)<8)||this.realm.owned.some(h=>Math.hypot(x-h.x,z-h.z)<(this.realm.level?8+this.realm.residents.filter(r=>residentCanWork(r)&&r.role==='guard').length*2:6))||Math.hypot(x, z) < 12 || beaconNight(this.survival.hour) && Math.hypot(x,z)<=BEACON_RADIUS || !!this.house && Math.hypot(x - this.house.x, z - this.house.z) < 6;
  }
  update(dt: number, player: Point, world: AdventureWorld, sprinting = false, swimming = false): void {
    if (this.dead) return;
    if(!Number.isFinite(dt)||dt<=0)return;this.playerY=player.y;
    const beforeStamina=this.survival.stamina,wasDream=this.story.dream.active;this.chapter.tick(Math.min(dt,.1),player,world);if(wasDream)return;
    dt = Math.min(0.1, dt);this.loot.step(dt);this.waystones.tick(dt);this.dodge.tick(dt);this.combatQuiet+=dt;this.torchRemaining=Math.max(0,this.torchRemaining-dt);if(this.poisonRemaining>0){this.poisonRemaining=Math.max(0,this.poisonRemaining-dt);this.hp=Math.max(0,this.hp-dt*.15);}this.survival.flask=this.activeHomestead.stock(this.supplies).glass_bottle>0;if(!this.survival.flask)this.survival.water=0;
    this.hp = Math.max(0, this.hp - this.survival.update(dt,sprinting,swimming,{marsh:this.chapter.marshFooting,temperature:world.biomeAt?.(player.x,player.z).temp??.62,sheltered:this.indoors||this.caveActive,nearFire:this.nearStation('campfire',player)||this.nearStation('clay_stove',player)}));
    this.chapter.environment(dt,beforeStamina,player);
    if(this.dead){this.deathReason=this.deathReason==='Sương Mục'?'Sương Mục':this.poisonRemaining>0?'Nhiễm độc':this.survival.hunger<=0?'Kiệt sức vì đói':this.survival.thirst<=0?'Kiệt sức vì khát':this.survival.bodyTemperature<35?'Hạ thân nhiệt':'Sốc nhiệt';this.events.push({...player,type:'death',kind:'survival',text:this.deathReason});return;}
    const fighting=[...this.creatures.values()].some(m=>m.hp>0&&['chase','windup'].includes(m.state)&&Math.hypot(m.x-player.x,m.z-player.z)<12)||[...this.wildlife.animals.values()].some(m=>['chase','windup'].includes(m.state)&&Math.hypot(m.x-player.x,m.z-player.z)<10);if(fighting||[...this.chapter.encounters.bosses.values()].some(b=>b.hp>0&&b.state!=='idle'&&Math.hypot(b.x-player.x,b.z-player.z)<30)||this.acting)this.combatQuiet=0;
    const inWard=!this.indoors&&!this.caveActive&&beaconNight(this.survival.hour)&&Math.hypot(player.x,player.z)<=BEACON_RADIUS;
    let healingRate=inWard?1:0;
    if(this.combatQuiet>=5&&!fighting&&!swimming&&this.poisonRemaining<=0&&this.survival.bodyTemperature>=35&&this.survival.bodyTemperature<=39.5&&this.survival.hunger>=60&&this.survival.thirst>=60)healingRate=Math.max(healingRate,this.nearHome(player)||this.nearStation('campfire',player)||this.nearStation('clay_stove',player)?1.6:.8);
    if(healingRate)this.hp=Math.min(this.survival.maxHp,this.hp+dt*healingRate);
    if(Math.hypot(player.x-2.4,player.z-2.4)>5)this.tutorial.mark('move');if(this.structures.some(s=>s.kind==='workbench'))this.tutorial.mark('bench');if(this.survival.gear.length)this.tutorial.mark('tool');
    this.realm.advanceDay(this.survival.day,this.structures.some(s=>s.kind==='workbench')||this.activeHomestead.interior.objects.some(s=>s.kind==='workbench')||this.realm.owned.some(h=>h.home.interior.objects.some(s=>s.kind==='workbench')),()=>this.story.changeBalance(1),this.managedFarmPlots,true);
    this.syncTownHousing();
    this.updateRanch(world);
    this.farmWorld=world;this.farmClimate=(x,z)=>world.habitatAt?.(x,z)??{temperature:.6,moisture:.5};this.advanceFarm(dt*this.survival.clockRate);
    if(this.fishing.cast){const c=this.fishing.cast,a=this.wildlife.animals.get(c.target),notice=this.fishing.step(dt,!this.indoors&&!this.caveActive&&!swimming&&Math.hypot(player.x-c.origin.x,player.z-c.origin.z)<=1.2&&this.survival.weaponItem?.uid===c.weapon&&this.survival.selected===1&&!!a&&Math.hypot(a.x-c.point.x,a.z-c.point.z)<6);if(notice==='escaped')this.wearFishing(c.weapon);if(notice)this.fishingNotice=notice==='bite'?'Cá cắn câu! R hoặc Kéo cần ngay.':'Cá đã thoát · mồi đã dùng.';}
    this.updateCraft(dt,player);for(const r of [...this.regrowth])if(this.survival.day>=r.day&&Math.hypot(this.position[0]-r.x,this.position[1]-r.z)>30){const n=this.nodes.find(n=>n.id===r.id);if(n)n.removed=false;this.removed.delete(r.id);this.regrown.push(r);this.regrowth.splice(this.regrowth.indexOf(r),1);}
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.bowCooldown=Math.max(0,this.bowCooldown-dt);if(this.caveActive||this.indoors)this.projectiles.clear();
    if(this.caveActive){this.combat.reset();return;}
    this.combat.update(dt);
    if (this.indoors) {this.combat.reset();this.activeHomestead.local = [player.x, player.z]; return;}
    this.position = [player.x, player.z];
    this.ensureRegion(player.x, player.z, world);
    this.wildlife.stream(player,world,this.survival.day,(x,z)=>this.protectedAt(x,z),this.difficultyAnchors,this.survival.hour,true);
    for(const id of this.husbandry.captured)this.wildlife.animals.delete(id);
    this.projectiles.update(dt,[...[...this.creatures.values()].filter(m=>m.hp>0&&chapterCreatureActive(m.variant,this.newMoonNight)),...this.wildlife.animals.values(),...[...this.chapter.encounters.bosses.values()].filter(b=>b.hp>0&&b.state!=='dive')],world,(id,damage,shot)=>{
      if(shot.kind==='bolt')this.chapter.effects.push({id:'bolt-impact',at:{x:shot.x,y:shot.y,z:shot.z}});
      if(id.startsWith('chapter-boss:')){this.chapter.encounters.hit(id.slice(13) as import('./chapter-encounters.ts').ChapterBossId,damage);return;}
      const mob=this.creatures.get(id);if(mob){mob.hp=Math.max(0,mob.hp-damage);mob.flash=.15;if(!mob.hp){this.recordSlimeKill(id);if(!id.startsWith('slime:chapter:'))this.loot.spawn(isChapterCreature(mob.variant)?chapterCreatureDrops(mob.variant,(hash32(ADVENTURE_SEED,Math.floor(mob.x),this.survival.day)%100)/100):{gel:Math.max(1,Math.floor(ringAt(mob.x,mob.z).loot))},mob,'outside');}this.events.push({...mob,type:mob.hp?'hit':'kill',kind:'blue_slime',text:mob.hp?(shot.kind==='bolt'?'Tia Lửa Lam':'Tên trúng')+' · '+damage+' sát thương':'Lõi slime rơi · R để nhặt'});}
      else{const hit=this.wildlife.hit(id,damage,this.survival.day);if(hit){if(hit.dead){this.survival.gainXp(Math.round(12*ringAt(hit.animal.homeX,hit.animal.homeZ).hp));}if(hit.dead)this.loot.spawn(hit.drops,hit.animal,'outside');this.events.push({...hit.animal,type:hit.dead?'kill':'hit',kind:hit.animal.species,text:hit.dead?'Vật liệu rơi · R để nhặt':(shot.kind==='bolt'?'Tia Lửa Lam':'Tên trúng')+' · '+damage+' sát thương'});}}
    });
    const lureFood=this.husbandry.lureEnabled?this.husbandry.lureFood:null;if(lureFood&&!this.indoors&&!this.caveActive)for(const a of this.wildlife.animals.values())if(isRanchSpecies(a.species)&&(RANCH_SPECIES[a.species].food as readonly string[]).includes(lureFood)&&(a.luredUntil??0)<=this.survival.elapsed&&baitReachable(a,player,world)&&this.activeHomestead.pay(this.supplies,{[lureFood]:1})){a.luredUntil=this.survival.elapsed+180;a.luredFood=lureFood;}
    this.wildlife.update(dt,player,world,this.protectedAt(player.x,player.z),(raw,source)=>{if(this.invulnerable>0)return;const amount=scaledDamage(raw,source?.homeX??player.x,source?.homeZ??player.z,this.difficultyAnchors);if(amount<=0)return;const n=this.magic.absorb(this.survival.receiveDamage(amount));this.hp=Math.max(0,this.hp-n);this.invulnerable=.85;this.combatQuiet=0;if(this.dead)this.deathReason=source?ANIMALS[source.species].name:'Động vật hoang dã';this.events.push({...player,type:this.dead?'death':'hurt',kind:source?.species??'wildlife',text:(source?ANIMALS[source.species].name+' · ':'')+'-'+n+' máu'});},this.survival.hour,{day:this.survival.day,crops:this.grazingTargets,graze:(plot,animal)=>this.grazeCrop(plot,animal,world),time:this.survival.elapsed,bait:lureFood,targets:this.raidTargets(),raid:(id,predator)=>this.raidPen(id,predator)});
    if(this.wildlifeSwing){this.wildlifeSwing.remaining-=dt;if(this.wildlifeSwing.remaining<=0){const a=this.wildlife.animals.get(this.wildlifeSwing.id);if(a&&Math.hypot(a.x-player.x,a.z-player.z)<4&&this.wildlifeSwing.weapon===(this.survival.selected===1?this.survival.weaponItem?.uid:undefined)){const hit=this.wildlife.hit(a.id,this.survival.attack,this.survival.day);if(hit){if(hit.dead){this.survival.gainXp(Math.round(12*ringAt(hit.animal.homeX,hit.animal.homeZ).hp));}if(hit.dead)this.loot.spawn(hit.drops,{...a,y:this.wildlifeSwing.fishing?Math.max(a.y,world.waterLevel-.4):a.y},'outside');this.events.push({...a,type:hit.dead?'kill':'hit',kind:hit.animal.species,text:hit.dead?'Vật liệu rơi · R để nhặt':'Đã đánh trúng động vật'});this.survival.wearWeapon(0);}}this.wildlifeSwing=null;}}


    if (this.swing) {
      this.swing.elapsed += dt;
      if (!this.swing.committed && this.swing.elapsed >= 0.2) {
        this.swing.committed = true;
        const target = this.creatures.get(this.swing.target) ?? this.nodes.find(node => node.id === this.swing!.target);
        if (target && Math.hypot(target.x - player.x, target.z - player.z) <= 3.8 && Math.abs(target.y - player.y) <= 0.65) {
          if ('removed' in target && !target.removed) {
            this.combat.reset();
            const result = this.harvestHit(target.id, target.kind, target); target.removed = result.completed;
            this.events.push({...target, type: 'harvest', text: result.text});
          } else if ('hp' in target && target.hp > 0) {
            const chain=this.combat.hit(target.id,this.survival.selected===1?this.survival.weaponItem?.uid??'hands':'hands');
            const damage = Math.round(this.survival.attack*chain.multiplier);
            target.hp = Math.max(0, target.hp - damage); target.flash = 0.18;
            target.timer = chain.finisher?0.55:0.3; target.state = target.hp ? 'recover' : 'dead';
            const contact={x:target.x,y:target.y,z:target.z};
            const pushed=chain.finisher&&target.hp>0&&pushCreature(target,player,world,(x,z)=>this.protectedAt(x,z))>0;
            if (!target.hp) {this.recordSlimeKill(target.id); if(!target.id.startsWith('slime:chapter:'))this.loot.spawn(isChapterCreature(target.variant)?chapterCreatureDrops(target.variant,(hash32(ADVENTURE_SEED,Math.floor(target.x),this.survival.day)%100)/100):{gel:Math.max(1,Math.floor(ringAt(target.x,target.z).loot))},target,'outside');}
            this.events.push({...contact, type: target.hp ? 'hit' : 'kill', kind: 'blue_slime', combo:chain.step, targetId:target.id, pushed, text: target.hp ? `Đòn ${chain.step}/3 · ${damage} sát thương${chain.finisher?' · Đẩy lùi!':''}` : 'Lõi slime rơi xuống đất · R để nhặt'});
            if(!target.hp)this.combat.reset();
            this.survival.wearWeapon();
          } else this.combat.reset();
        } else this.combat.reset();
      }
      if (this.swing.elapsed >= 0.36) this.swing = null;
    }
    const slimeRaidTargets=(this.newMoonNight||this.story.leyBalance<30)?this.raidTargets():[];
    for (const mob of this.creatures.values()) {
      if(mob.hp>0&&mob.state!=='windup'&&Math.hypot(mob.x-player.x,mob.z-player.z)>4){const p=slimeRaidTargets.find(p=>Math.hypot(p.x-mob.x,p.z-mob.z)<14&&Math.abs(p.y-mob.y)<1);if(p){const d=Math.hypot(mob.x-p.x,mob.z-p.z);if(d<4.2)this.raidPen(p.id,mob.id);else{const step=Math.min(d,dt*1.2),x=mob.x+(p.x-mob.x)/d*step,z=mob.z+(p.z-mob.z)/d*step;if(!world.blocked(x,z,.4)&&!this.protectedAt(x,z)&&Math.abs(world.heightAt(x,z)-mob.y)<.7){mob.x=x;mob.z=z;mob.y=world.heightAt(x,z);}}continue;}}
      if(mob.hp>0&&(this.protectedAt(mob.x,mob.z)||world.spawnAllowed?.(mob.x,mob.z)===false)){this.creatures.delete(mob.id);continue;}
      if (mob.hp <= 0 || Math.hypot(mob.x - player.x, mob.z - player.z) > 45) continue;
      const def=mob.variant?CHAPTER_CREATURES[mob.variant]:undefined;if(!chapterCreatureActive(mob.variant,this.newMoonNight))continue;mob.flash = Math.max(0, mob.flash - dt);if(this.chapter.bound.has(mob.id)||this.chapter.encounters.advanceRotFeed(mob,dt,world))continue; mob.timer -= dt;
      const distance = Math.hypot(mob.x - player.x, mob.z - player.z);
      const sameLevel = Math.abs(mob.y - player.y) < 0.65;
      const safe = this.protectedAt(player.x, player.z);
      if (mob.state === 'windup') {
        if (mob.timer <= 0) {
          if (!safe && sameLevel && distance < 1.9 && Math.hypot(player.x - mob.aimX, player.z - mob.aimZ) < 1.7 && this.invulnerable <= 0) {
            const damage = this.magic.absorb(this.survival.receiveDamage(def?def.damage:scaledDamage(14,mob.homeX,mob.homeZ,this.difficultyAnchors)));
            this.hp = Math.max(0, this.hp - damage); this.invulnerable = 0.85;this.combatQuiet=0;if(this.dead)this.deathReason=def?.name??'Slime xanh';if(mob.variant==='bog')this.chapter.mudRemaining=3;if(mob.variant==='shade')this.poisonRemaining=Math.max(this.poisonRemaining,8);if(mob.variant==='toad'){const r=Math.hypot(mob.x-player.x,mob.z-player.z)||1,d=Math.min(2,Math.max(0,r-.7)),x=player.x+(mob.x-player.x)/r*d,z=player.z+(mob.z-player.z)/r*d;if(!world.blocked(x,z,.4)&&Math.abs(world.heightAt(x,z)-player.y)<.65)this.chapter.relocate={x,z,exitSpace:false};}
            this.events.push({...player, type: this.dead ? 'death' : 'hurt', kind: 'blue_slime', text: `-${damage} máu`});
          }
          mob.state = 'recover'; mob.timer = 0.8;
        }
        continue;
      }
      if (mob.state === 'recover' && mob.timer > 0) continue;
      const leash = Math.hypot(mob.x - mob.homeX, mob.z - mob.homeZ) > 14;
      if(mob.variant==='shade'&&distance<=6&&this.magic.hasBuff('light')){const d=distance||1,x=mob.x+(mob.x-player.x)/d*dt*3,z=mob.z+(mob.z-player.z)/d*dt*3;if(!world.blocked(x,z,.45)&&Math.abs(world.heightAt(x,z)-mob.y)<.65){mob.x=x;mob.z=z;}mob.state='return';continue;}if (safe || leash || distance > 12) mob.state = 'return';
      else if (distance < 9 && sameLevel) mob.state = 'chase';
      else if (mob.state !== 'return') mob.state = 'roam';
      if (mob.state === 'chase' && distance < 1.65) {
        mob.state = 'windup'; mob.timer = 0.6; mob.aimX = player.x; mob.aimZ = player.z; continue;
      }
      let tx = mob.state === 'chase' ? player.x : mob.homeX, tz = mob.state === 'chase' ? player.z : mob.homeZ;
      if (mob.state === 'return' && Math.hypot(mob.x - tx, mob.z - tz) < 0.3) mob.state = 'roam';
      if(mob.variant==='moss'&&mob.state==='roam'&&mossPhotosynthesizing(this.survival.elapsed,mob.homeX,mob.homeZ,this.survival.hour))continue;
      if (mob.state === 'roam') {tx += Math.sin(mob.timer * 0.6 + mob.homeX) * 1.6; tz += Math.cos(mob.timer * 0.5 + mob.homeZ) * 1.6;}
      const d = Math.hypot(tx - mob.x, tz - mob.z);
      if (d > 0.1) {
        const step = Math.min(d, (mob.state === 'chase' ? 3.2 : 1.3) * (def?.speed??1) * dt);
        const nx = mob.x + (tx - mob.x) / d * step, nz = mob.z + (tz - mob.z) / d * step;
        const canMove = (x: number, z: number) => Math.abs(world.heightAt(x, z) - mob.y) <= 0.45 && world.heightAt(x, z) > world.waterLevel + 0.1 && !world.blocked(x, z, 0.45) && !this.protectedAt(x, z);
        if(mob.variant==='bog'&&d>.1)this.chapter.mudTrails.deposit(mob);
        if (canMove(nx, nz)) {mob.x = nx; mob.z = nz;}
        else if (canMove(nx, mob.z)) mob.x = nx;
        else if (canMove(mob.x, nz)) mob.z = nz;
        mob.y = world.heightAt(mob.x, mob.z);
      }
      if (this.dead) break;
    }
  }
  private recordSlimeKill(id:string){if(this.killed.has(id))return;if(id.startsWith('slime:chapter:')){this.killed.add(id);return;}this.survival.gainXp(Math.round(20*ringAt(this.creatures.get(id)?.x??0,this.creatures.get(id)?.z??0).hp));this.killed.add(id);this.slimeDefeated++;this.slimeRespawns.set(id,this.survival.day+2+hash32(ADVENTURE_SEED,id.length,this.slimeDefeated)%3);this.tutorial.mark('explore');}
  hurtInCave(raw:number,player:Point,species:string='animal_bat'){if(this.dead||this.invulnerable>0||!Number.isFinite(raw)||raw<=0)return;const n=this.magic.absorb(this.survival.receiveDamage(raw));this.hp=Math.max(0,this.hp-n);this.invulnerable=.85;this.combatQuiet=0;if(this.dead)this.deathReason=(ANIMALS as Record<string,{name:string}>)[species]?.name??species;this.events.push({...player,type:this.dead?'death':'hurt',kind:species,text:((ANIMALS as Record<string,{name:string}>)[species]?.name??species)+' · -'+n+' máu'});}
  drainEvents(): AdventureEvent[] {const events = this.events; this.events = []; return events;}
  snapshot(): AdventureSnapshot {
    return {villageAgriculture:this.villageAgriculture.snapshot(),townIndustry:this.townIndustry.snapshot(),husbandry:this.husbandry.snapshot(),construction:this.construction.snapshot(),chapter:this.chapter.snapshot(),storyVersion:1,story:this.story.snapshot(),magic:this.magic.snapshot(),pendingTerrainMigration:this.pendingTerrainMigration,dodgeCooldown:this.dodge.cooldown,waystones:this.waystones.snapshot(),worldGeneration:this.worldGeneration,tutorial:this.tutorial.snapshot(),slimeRespawns:[...this.slimeRespawns],slimeDefeated:this.slimeDefeated,deathReason:this.deathReason,terrainForaging:this.terrainForaging.snapshot(),stationWaterType:{...this.stationWaterType},fishing:this.fishing.snapshot(),farm:this.farm.snapshot(),stationFuel:{...this.stationFuel},torchRemaining:this.torchRemaining,poisonRemaining:this.poisonRemaining,realm:this.realm.snapshot(),debugInventory:this.debugInventory,stationWater:{...this.stationWater},lootedSites:[...this.lootedSites],regrowth:this.regrowth.map(r=>({...r})),harvestCycles:Object.fromEntries(this.harvestCycles),wildlife:this.wildlife.snapshot(),version: 3, explored:this.exploration.snapshot(), groundItems:this.loot.snapshot(), homestead: this.homestead.snapshot(), resourceDamage: Object.fromEntries(this.resourceDamage), quickbar: [...this.quickbar], survival: this.survival.snapshot(), structures: this.structures.map(item => ({...item,...(item.storage?{storage:{...item.storage}}:{})})), seed: ADVENTURE_SEED, hp: this.hp, supplies: {...this.supplies}, axe: this.axe,
      house: this.house && {...this.house}, position: [...this.position], avatar: this.avatar,
      nodes: this.nodes.filter(node => node.removed).map(node => node.id), removed: [...this.removed],
      killed: [...this.killed], creatures: [...this.creatures.values()].filter(mob => mob.hp > 0).map(mob => ({...mob})), craftJobs:this.craftJobs.map(j=>({...j,origin:j.origin?{...j.origin}:undefined})),savedAt: Date.now()};
  }
  static restore(raw: string | null,onInvalid?:()=>void): AdventureSession {
    const game = new AdventureSession();
    if (!raw) return game;
    try {
      const s = JSON.parse(raw) as AdventureSnapshot & {craftJobs?:AdventureSession['craftJobs']};
      const strings = (items: unknown): items is string[] => Array.isArray(items) && items.length <= 50000 && items.every(item => typeof item === 'string' && item.length < 100);
      if (![1, 2, 3].includes(s.version) || s.seed !== ADVENTURE_SEED || !finite(s.hp) || s.hp < 0 || s.hp > 200 || !s.supplies ||
        !['wood', 'stone', 'gel', 'food'].every(key => Number.isSafeInteger(s.supplies[key as keyof Supplies]) && s.supplies[key as keyof Supplies] >= 0) ||
        !Array.isArray(s.position) || s.position.length !== 2 || !s.position.every(n => finite(n) && Math.abs(n) < 1000000) ||
        !strings(s.nodes) || !strings(s.removed) || !strings(s.killed) || typeof s.axe !== 'boolean' ||
        s.house !== null && (!s.house || ![s.house.x, s.house.y, s.house.z].every(finite)) || !Array.isArray(s.creatures) || s.creatures.length > 100){onInvalid?.();return game;}
      if(Array.isArray(s.craftJobs))game.craftJobs=s.craftJobs.slice(0,32).filter(j=>j&&['gear','process'].includes(j.kind)&&Number.isFinite(j.remaining)&&(!j.stationId||typeof j.stationId==='string'&&j.stationId.length<100)&&(!j.origin||[j.origin.x,j.origin.y,j.origin.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e7))&&(!j.space||validSpace(j.space))&&j.remaining>0&&j.remaining<=((CATALOG_RECIPES as Record<string,{seconds:number}>)[j.id==='bark_vest'?'bark_coat':j.id]?.seconds??15)&&(j.kind==='gear'?Object.hasOwn(GEAR,j.id):Object.hasOwn(PROCESSING,j.id))).map(j=>({...j}));
      if(Array.isArray(s.regrowth))game.regrowth=s.regrowth.slice(0,10000).filter(r=>r&&typeof r.id==='string'&&r.id.length<100&&[r.x,r.z,r.day].every(Number.isFinite)&&r.day>0).map(r=>({...r}));if(s.harvestCycles&&typeof s.harvestCycles==='object')for(const [id,n]of Object.entries(s.harvestCycles).slice(0,10000))if(id.length<100&&Number.isSafeInteger(n)&&n>=0)game.harvestCycles.set(id,n);
      if(Array.isArray(s.lootedSites))for(const id of s.lootedSites.slice(0,10000))if(typeof id==='string'&&/^site:(?:(?:ruin|camp):)?-?\d+:-?\d+$/.test(id))game.lootedSites.add(id);
      if(Number.isFinite(s.dodgeCooldown))game.dodge.cooldown=Math.max(0,Math.min(3,s.dodgeCooldown!));game.waystones.restore(s.waystones);game.pendingTerrainMigration=s.pendingTerrainMigration===true;game.worldGeneration=s.worldGeneration===2?2:1;game.tutorial.restore(s.tutorial);game.deathReason=typeof s.deathReason==='string'?s.deathReason.slice(0,120):'';if(Array.isArray(s.slimeRespawns))for(const [id,day]of s.slimeRespawns.slice(0,50000))if(typeof id==='string'&&isPopulationSlimeId(id)&&Number.isSafeInteger(day)&&day>0)game.slimeRespawns.set(id,day);game.slimeDefeated=Number.isSafeInteger(s.slimeDefeated)&&s.slimeDefeated!>=0?s.slimeDefeated!:s.killed.length;game.terrainForaging.restore(s.terrainForaging);if(s.stationWaterType&&typeof s.stationWaterType==='object')for(const [id,kind]of Object.entries(s.stationWaterType).slice(0,164))if(id.length<100&&['stream_water','spring_water','rain_water'].includes(kind))game.stationWaterType[id]=kind;game.fishing.restore(s.fishing);game.farm.restore(s.farm);game.villageAgriculture.restore(s.villageAgriculture);game.husbandry.restore(s.husbandry);game.townIndustry.restore(s.townIndustry);game.construction.restore(s.construction,k=>houseUpgradeCost(k)??(Object.hasOwn(BUILDINGS,k)?BUILDINGS[k as StructureKind].cost:undefined));game.wildlife.restore(s.wildlife);game.exploration.restore(s.explored);
      game.realm=RealmState.restore(s.realm);game.villageAgriculture.realm.residents=game.villageAgriculture.realm.residents.filter(r=>!game.realm.residents.some(owned=>owned.id===r.id));game.debugInventory=s.debugInventory===true;game.hp = s.hp; game.supplies = {...s.supplies}; game.axe = s.axe; game.house = s.house?{...s.house,...(s.house.condition!==undefined?{condition:structureCondition(s.house)}:{}),...(Number.isSafeInteger(s.house.weatherWearDay)&&s.house.weatherWearDay!>=0?{weatherWearDay:s.house.weatherWearDay}:{})}:null; game.position = [...s.position];
      game.avatar = avatarId(s.avatar);
      game.survival = SurvivalState.restore(s.survival, s.axe);game.hp=Math.min(game.hp,game.survival.maxHp);const queued=new Set<string>();game.craftJobs=game.craftJobs.filter(j=>{if(j.kind!=='gear'||j.id==='stone_arrow')return true;if(queued.has(j.id)||game.survival.gear.some(i=>i.id===j.id))return false;queued.add(j.id);return true;});
      if(s.stationFuel&&typeof s.stationFuel==='object')for(const [id,n]of Object.entries(s.stationFuel).slice(0,13000))if(id.length<140&&Number.isFinite(n)&&n>=0&&n<=1980)game.stationFuel[id]=n;
      if(Number.isFinite(s.torchRemaining))game.torchRemaining=Math.max(0,Math.min(300,s.torchRemaining!));if(Number.isFinite(s.poisonRemaining))game.poisonRemaining=Math.max(0,Math.min(120,s.poisonRemaining!));
      game.homestead = HomesteadState.restore(s.homestead, !!s.house);if(s.stationWater&&typeof s.stationWater==='object')for(const [id,n]of Object.entries(s.stationWater).slice(0,164))if(id.length<100&&Number.isSafeInteger(n)&&n>=0&&n<=20)game.stationWater[id]=n;
      game.survival.flask=game.homestead.stock(game.supplies).glass_bottle>0;if(game.survival.flask&&s.survival)game.survival.water=Math.max(0,Math.min(3,s.survival.water));
      if(game.survival.cooked>0){game.homestead.add(game.supplies,'cooked_mushroom',game.survival.cooked);game.survival.cooked=0;}
      game.loot.restore(s.groundItems,game.survival.gear);
      if (Array.isArray(s.quickbar) && s.quickbar.length === 9) game.quickbar = s.quickbar.map(id => typeof id === 'string' && (game.survival.gear.some(item => `gear:${item.uid}` === id) || Object.hasOwn(RESOURCES, id)) ? id : null);
      if (s.resourceDamage && typeof s.resourceDamage === 'object') for (const [id, damage] of Object.entries(s.resourceDamage)) if (id.length < 120 && Number.isFinite(damage) && damage > 0 && damage < 5) game.resourceDamage.set(id, damage);
      if (Array.isArray(s.structures)) game.structures = s.structures.slice(0,4096).filter(item => item && Object.hasOwn(CATALOG_FURNITURE,item.kind) && (!item.storage||typeof item.storage==='object'&&Object.entries(item.storage).every(([id,n])=>Object.hasOwn(RESOURCES,id)&&Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=1e8)) && typeof item.id === 'string' && [item.x, item.y, item.z].every(finite)).map(item => ({...item,condition:structureCondition(item),weatherWearDay:Number.isSafeInteger(item.weatherWearDay)&&item.weatherWearDay!>=0?item.weatherWearDay:0,...(item.rotation!==undefined?{rotation:rotationQuarter(item.rotation)}:{})}));
      for (const node of game.nodes) node.removed = s.nodes.includes(node.id);
      for (const id of s.removed) game.removed.add(id);
      for(const id of s.killed){if(id.startsWith('slime:camp:'))continue;game.killed.add(id);if(!game.slimeRespawns.has(id))game.slimeRespawns.set(id,game.survival.day+2);}
      for (const mob of s.creatures) {
        if (!mob || typeof mob.id !== 'string' || game.killed.has(mob.id) || ![mob.x, mob.y, mob.z, mob.homeX, mob.homeZ, mob.hp].every(finite) || mob.hp <= 0 || mob.hp > 100||mob.id.startsWith('slime:')&&Math.hypot(mob.homeX,mob.homeZ)<45) continue;
        game.creatures.set(mob.id, {...mob,variant:isChapterCreature(mob.variant)?mob.variant:undefined, state: 'roam', timer: 0, flash: 0, aimX: 0, aimZ: 0});
      }
      game.story.restore(s.story);game.preserveLegacyRotCore();game.story.migrated=s.storyVersion!==1||game.story.migrated;game.magic.restore(s.magic);game.chapter.restore(s.chapter);game.chapter.syncProgress();if(game.story.hasEmber)game.magic.runes.add('hoa');
      return game;
    } catch {onInvalid?.();return new AdventureSession();}
  }
}
