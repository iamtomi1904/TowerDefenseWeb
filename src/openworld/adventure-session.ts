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
import {Farming,type CropSeed}from './farming.ts';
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
export interface AdventureWorld {visibleAt?(x:number,z:number):boolean;heightAt(x: number, z: number): number; blocked(x: number, z: number, radius: number): boolean;spawnAllowed?(x:number,z:number):boolean; waterLevel: number;watercourseAt?(x:number,z:number):{kind:'river'|'stream'}; habitatAt?(x:number,z:number):HabitatSample;biomeAt?(x:number,z:number):{temp:number}}
export interface ResourceNode extends Point {id: string; kind: PropKind; removed: boolean}
export interface Creature extends Point {variant?:ChapterCreature;id: string; homeX: number; homeZ: number; hp: number; maxHp?:number; state: 'roam' | 'chase' | 'windup' | 'recover' | 'return' | 'dead'; timer: number; flash: number; aimX: number; aimZ: number}
export interface House extends Point {}
export type StructureKind = 'house' | keyof typeof CATALOG_FURNITURE;
export interface Structure extends Point {storage?:Cost;id: string; kind: Exclude<StructureKind, 'house'>}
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
export interface AdventureSnapshot {pendingTerrainMigration?:boolean;dodgeCooldown?:number;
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
  readonly farm=new Farming();private farmClimate=(x:number,z:number)=>({temperature:.6,moisture:.5});
  farmAction(point:Point,player:Point,world:AdventureWorld,seed?:CropSeed):string{
    if(this.dead||this.indoors||this.caveActive)return 'Trồng cây trên đất ngoài trời.';
    const x=Math.floor(point.x/2)*2+1,z=Math.floor(point.z/2)*2+1,y=world.heightAt(x,z);if(Math.hypot(x-player.x,z-player.z)>4.5||Math.abs(y-player.y)>.9)return 'Đến gần luống đất.';let plot=this.farm.at(x,z);
    if(plot?.seed){if(plot.growth<1)return 'Cây đang lớn · '+Math.floor(plot.growth*100)+'% · độ ẩm '+Math.round(plot.water*100)+'%. Dùng nước sạch để tưới.';const drops=this.farm.harvest(plot,ADVENTURE_SEED);if(drops)this.loot.spawn(drops,{x,y,z},'outside');return 'Đã thu hoạch · vật phẩm rơi trên luống · R để nhặt.';}
    if(seed){if(!plot)return 'Dùng xẻng tạo luống trước · V rồi bấm đất.';const planted=this.farm.plant(plot,seed,cost=>this.activeHomestead.pay(this.supplies,cost));if(planted&&['apple_seed','blue_bell'].includes(seed))this.story.changeBalance(.5);return planted?'Đã gieo '+RESOURCES[seed]+'. Cây cần thời gian, đất ẩm hoặc mưa.':'Không còn hạt trong túi.';}
    if(plot)return 'Luống trống · chọn hạt từ túi hoặc ô nhanh để gieo.';
    const tool=this.survival.selected===1?this.survival.weaponItem:null;if(!tool||!['wood_shovel','iron_shovel'].includes(tool.id)||tool.durability<=0)return 'Cần chế tạo và cầm xẻng để tạo luống.';
    if(this.survival.stamina<4)return 'Chưa đủ thể lực.';const env=world.habitatAt?.(x,z);if(y<=world.waterLevel+.1||env&&!['loam','humus','alluvium'].includes(env.soil)||world.blocked(x,z,1.25)||[[-.8,-.8],[.8,.8],[-.8,.8],[.8,-.8]].some(([a,b])=>Math.abs(world.heightAt(x+a,z+b)-y)>.1)||this.structures.some(b=>Math.hypot(b.x-x,b.z-z)<3))return 'Chọn ô đất thịt bằng phẳng, trống và khô ráo.';
    if(!this.farm.prepare(x,y,z))return 'Đã đạt giới hạn 256 luống.';this.survival.stamina-=4;this.survival.wearWeapon();return 'Đã xới một luống · chọn hạt giống từ túi để gieo.';
  }
  waterFarm(player:Point):string{if(this.indoors||this.caveActive)return 'Tưới luống ngoài trời.';const plot=[...this.farm.plots.values()].filter(p=>Math.hypot(p.x-player.x,p.z-player.z)<4.5).sort((a,b)=>a.water-b.water)[0];if(!plot)return 'Đến gần luống cần tưới.';if(plot.water>.95)return 'Luống đã đủ ẩm.';if(!this.activeHomestead.pay(this.supplies,{clean_water:1})){if(!this.survival.flask||this.survival.water<1)return 'Cần 1 nước sạch hoặc một phần nước trong bình đã chế tạo.';this.survival.water--;}this.farm.water(plot);return 'Đã tưới luống · cây tiếp tục lớn.';}
  realm=new RealmState();
  readonly projectiles=new Projectiles();private bowCooldown=0;
  debugInventory=false;
  inventorySlotsUsed(){return usedSlots(this.activeHomestead.stock(this.supplies),this.survival.gear.length);}
  equipGear(uid:string){const delta=this.survival.preview(uid),capacity=delta?.find(d=>d.key==='bagSlots');if(!this.debugInventory&&capacity&&capacity.after<this.inventorySlotsUsed())return 'Túi đang vượt sức chứa sau khi tháo hoặc đổi túi đeo; hãy gửi bớt đồ.';return this.survival.equip(uid);}
  inventoryRoom(id:string){return this.debugInventory?1e8:roomFor(this.activeHomestead.stock(this.supplies),this.survival.gear.length,id,this.survival.bagCapacity);}
  stationWater:Record<string,number>={};stationFuel:Record<string,number>={};torchRemaining=0;poisonRemaining=0;
  private nearbyVats(player:Point){return this.caveActive?[]:this.indoors?this.activeHomestead.interior.objects.filter(s=>s.kind==='soaking_vat'&&Math.hypot(s.x-player.x,s.z-player.z)<5):this.structures.filter(s=>s.kind==='soaking_vat'&&Math.hypot(s.x-player.x,s.z-player.z)<5&&Math.abs(s.y-player.y)<.85);}
  craftStock(player:Point):Stock{const stock=this.activeHomestead.stock(this.supplies);for(const vat of this.nearbyVats(player)){const type=(this.stationWaterType[vat.id]??'stream_water')as ResourceId;stock[type]+=this.stationWater[vat.id]??0;}return stock;}
  fillWaterStation(player:Point,world:AdventureWorld):string{
    if(this.dead||this.indoors||this.caveActive)return 'Cần bể ngâm đặt gần bờ nước ngoài trời.';const vat=this.nearbyVats(player)[0];if(!vat)return 'Cần đứng gần bể ngâm sợi đã xây.';
    const source=Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return world.heightAt(vat.x+Math.cos(a)*4.5,vat.z+Math.sin(a)*4.5)<=world.waterLevel+.05;}).some(Boolean);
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
    const a=[...this.wildlife.animals.values()].find(a=>Math.hypot(a.x-point.x,a.z-point.z)<1.5&&Math.hypot(a.x-player.x,a.z-player.z)<=3.6&&(Math.abs(a.y-player.y)<1.2||ANIMALS[a.species].group==='Dưới nước'&&!!weapon&&['wood_spear','stone_spear'].includes(weapon.id)));if(!a)return null;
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
  useConsumable(id:string):string{if(id==='compost'){const p=this.farm.at(...this.position);if(!p||!p.seed)return 'Đứng cạnh ô đã trồng cây để bón phân.';if(p.growth>=1)return 'Cây đã chín, hãy thu hoạch.';if(!this.activeHomestead.pay(this.supplies,{compost:1}))return 'Không còn phân ủ.';p.growth=Math.min(1,p.growth+.15);p.water=Math.max(.4,p.water);return 'Đã bón phân ủ · cây phát triển thêm 15%.';}const chapter=this.chapter.use(id);if(chapter!==null)return chapter;if(this.dead)return 'Cần hồi sinh trước.';if(foodInfo(id))return this.eat(id);if(id==='glass_bottle')return this.survival.water>0?this.survival.drink():'Bình rỗng · nạp nước sạch từ túi.';if(id==='bandage'&&this.hp>=this.survival.maxHp)return 'Máu đã đầy.';if(id==='antidote'&&this.poisonRemaining<=0)return 'Bạn không bị nhiễm độc.';if(id==='torch'&&this.torchRemaining>30)return 'Đuốc vẫn đang cháy.';if(!['bandage','antidote','torch','clean_water'].includes(id))return 'Nguyên liệu dùng tại trạm chế tạo.';if(!this.activeHomestead.pay(this.supplies,{[id]:1}))return 'Không còn vật phẩm này.';if(id==='bandage'){this.hp=Math.min(this.survival.maxHp,this.hp+25);return 'Đã băng bó · +25 máu.';}if(id==='antidote'){this.poisonRemaining=0;return 'Đã giải độc.';}if(id==='torch'){this.torchRemaining=300;return 'Đuốc sáng trong 5 phút.';}this.survival.thirst=Math.min(100,this.survival.thirst+35);return 'Đã uống nước sạch · +35 nước.';}
  sleep(player:Point):string{if(this.dead||!this.indoors||this.realm.active&&!this.realm.active.owned)return 'Chỉ nghỉ tại nhà thuộc sở hữu.';if(!this.activeHomestead.interior.objects.some(o=>o.kind==='bed'&&Math.hypot(o.x-player.x,o.z-player.z)<4))return 'Đứng gần giường để ngủ.';const hours=(30-this.survival.hour)%24||24,seconds=hours/24*1200;this.survival.elapsed+=seconds;this.survival.hunger=Math.max(0,this.survival.hunger-seconds*.025);this.survival.thirst=Math.max(0,this.survival.thirst-seconds*.04);this.survival.stamina=100;this.hp=Math.min(this.survival.maxHp,this.hp+20);this.updateCraft(seconds,player);this.farm.update(seconds,this.survival.weather==='rain',this.farmClimate,(x,z)=>this.chapter.cropGrowthFactor(x,z));this.realm.advanceDay(this.survival.day,true,()=>this.story.changeBalance(1));return 'Đã nghỉ đến 06:00 · +20 máu. Hãy ăn uống sau khi thức dậy.';}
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
  moveFurniture(id:string,to:Point,player:Point,world:AdventureWorld):string{
    if(this.dead||this.caveActive||this.realm.active&&!this.realm.active.owned)return 'Chỉ sắp xếp nội thất thuộc sở hữu.';const items=this.indoors?this.activeHomestead.interior.objects:this.structures,item=items.find(o=>o.id===id);if(!item||Math.hypot(item.x-player.x,item.z-player.z)>8)return 'Đến gần món đồ cần di chuyển.';
    if(this.indoors){if(!this.activeHomestead.canPlace(to.x,to.z,id)||Math.hypot(to.x-player.x,to.z-player.z)<1.8||Math.hypot(to.x-player.x,to.z-player.z)>9)return 'Vị trí mới cần trống, trong phòng và chừa lối cửa.';}
    else if(!this.canBuild(to,player,world,item.kind,id))return 'Chọn nền bằng phẳng trống cách 3–9 bước.';
    item.x=to.x;item.z=to.z;if('y'in item)item.y=to.y;for(const j of this.craftJobs)if(j.stationId===id)j.origin={x:to.x,y:this.indoors?0:to.y,z:to.z};return 'Đã di chuyển '+BUILDINGS[item.kind].name+' · giữ nguyên rương và tiến độ trạm.';
  }
  packFurniture(id:string,player:Point):string{
    if(this.dead||this.caveActive||this.realm.active&&!this.realm.active.owned)return 'Chỉ thu dọn nội thất thuộc sở hữu.';const items=this.indoors?this.activeHomestead.interior.objects:this.structures,i=items.findIndex(o=>o.id===id);if(i<0||Math.hypot(items[i].x-player.x,items[i].z-player.z)>5)return 'Đến gần món đồ cần thu dọn.';const item=items[i];
    if('storage'in item&&item.storage&&Object.values(item.storage).some(n=>!!n))return 'Rương còn đồ · lấy hết đồ hoặc dùng Di chuyển để giữ nguyên rương.';
    if(this.craftJobs.some(j=>j.stationId===id))return 'Trạm còn đơn chế tạo · chờ xong hoặc dùng Di chuyển.';if((this.stationFuel[id]??0)>0||(this.stationWater[id]??0)>0)return 'Trạm còn nhiên liệu hoặc nước · dùng Di chuyển để giữ nguyên.';
    const resource=('furn_'+item.kind)as ResourceId;if(this.inventoryRoom(resource)<1)return 'Túi đầy · dọn chỗ trước khi thu nội thất.';this.activeHomestead.add(this.supplies,resource,1);items.splice(i,1);delete this.stationFuel[id];delete this.stationWater[id];delete this.stationWaterType[id];return 'Đã thu '+BUILDINGS[item.kind].name+' vào túi · Sử dụng để đặt lại.';
  }
  canBuild(point: Point, player: Point, world: AdventureWorld, kind: StructureKind = 'house',ignoreId?:string): boolean {
    if(this.story.dream.active)return false;
    if(!this.indoors&&[...this.farm.plots.values()].some(p=>Math.hypot(p.x-point.x,p.z-point.z)<(["fence","stone_path"].includes(kind)?1.1:3)))return false;
    if(this.realm.active&&!this.realm.active.owned)return false;
    if (this.indoors&&kind!=='house'&&(CATALOG_FURNITURE[kind].placement??'').includes('Ngoài nhà'))return false;
    if (this.indoors) return kind !== 'house' && this.activeHomestead.canPlace(point.x, point.z) && Math.hypot(point.x - player.x, point.z - player.z) > 2 && Math.hypot(point.x - player.x, point.z - player.z) < 9;
    if (['bed', 'chest'].includes(kind)) return false;
    if (this.dead || this.structures.length >= 256 || Math.hypot(point.x - player.x, point.z - player.z) > 9 || Math.hypot(point.x, point.z) < 5) return false;
    if (point.y < world.waterLevel + 0.2 || world.blocked(point.x, point.z, kind === 'house' ? 2.4 : 1)) return false;
    if (this.structures.some(item => item.id!==ignoreId&&Math.hypot(item.x - point.x, item.z - point.z) < (["fence","stone_path"].includes(kind)?1.8:3))) return false;
    if (Math.hypot(point.x - player.x, point.z - player.z) < 2.8) return false;
    for (const node of this.nodes) if (!node.removed && Math.hypot(node.x - point.x, node.z - point.z) < 3.2) return false;
    for (const mob of this.creatures.values()) if (mob.hp > 0 && Math.hypot(mob.x - point.x, mob.z - point.z) < 4) return false;
    for (const dx of [-2, 0, 2]) for (const dz of [-1.8, 0, 1.8]) if (Math.abs(world.heightAt(point.x + dx, point.z + dz) - point.y) > 0.25) return false;
    return true;
  }
  build(point: Point, player: Point, world: AdventureWorld, kind: StructureKind = 'house'): string {
    if(this.story.dream.active)return 'Không xây trong ký ức.';
    if(!this.indoors&&[...this.farm.plots.values()].some(p=>Math.hypot(p.x-point.x,p.z-point.z)<3))return 'Ô đất đã có luống; chọn nền khác để xây.';
    if (this.dead) return 'Bạn cần hồi sinh trước.';
    if(kind==='house'&&this.realm.owned.length>=120)return 'Đã đạt 120 căn nhà trong lãnh địa.';
    if(!this.chapter.recipeAllowed(String(kind)))return 'Cần học bản thiết kế hoặc đủ rune trước khi xây.';
    if (kind === 'house' && !this.activeHomestead.blueprints.has('hut')) return 'Cần tự làm bản vẽ chòi lá tại bàn thao tác.';
    if((kind==='fence'||kind==='lamp_post')&&!this.activeHomestead.blueprints.has(kind))return 'Cần học bản vẽ '+BUILDINGS[kind].name+' tại bàn thao tác.';
    if (kind === 'forge' && !this.activeHomestead.blueprints.has('forge')) return 'Cần bản vẽ lò rèn.';
    const recipe = BUILDINGS[kind];if(!recipe)return 'Không có bản thiết kế này.';const packed=('furn_'+kind)as ResourceId,hasPacked=kind!=='house'&&(this.activeHomestead.stock(this.supplies)[packed]??0)>0;
    if(!hasPacked&&kind!=='house'&&!['workbench','campfire','forge','bed','chest'].includes(kind)){const station=CATALOG_FURNITURE[kind].station;if(station!=='construction'&&!this.nearStation(station,player))return 'Cần đứng gần '+station+' để chuẩn bị công trình.';}
    if (!hasPacked&&!this.activeHomestead.canPay(this.supplies, recipe.cost)) return `Chưa đủ nguyên liệu để xây ${recipe.name}.`;
    if (!this.canBuild(point, player, world, kind)) return 'Chọn đất bằng, trống, cách bạn 3–9 bước và cách đèn hiệu ít nhất 5 bước.';
    this.activeHomestead.pay(this.supplies, hasPacked?{[packed]:1}:recipe.cost);
    if (this.indoors) {this.activeHomestead.place(kind as Exclude<StructureKind, 'house'>, point.x, point.z); return `Đã đặt ${recipe.name} trong nhà.`;}
    if(kind==='house'){if(!this.house)this.house={...point};else this.realm.createOwned(point);}
    else this.structures.push({...point, kind, id: `structure-${Math.max(0,...this.structures.map(o=>Number(o.id.slice(10))||0),...Object.keys(this.stationFuel).map(id=>Number(id.slice(10))||0))+1}`});
    return `Đã dựng ${recipe.name}.`;
  }
  nearStations(player:Point):Set<string>{return new Set(Object.keys(CATALOG_FURNITURE).filter(k=>this.nearStation(k,player)));}
  nearStation(kind: string, player: Point): boolean {if(this.story.dream.active||this.caveActive)return false;return this.indoors ? this.activeHomestead.interior.objects.some(item => (item.kind === kind||kind==="grinding_stone"&&item.kind==="windmill") && Math.hypot(item.x - player.x, item.z - player.z) < 4) : this.structures.some(item => (item.kind === kind||kind==="grinding_stone"&&item.kind==="windmill") && Math.hypot(item.x - player.x, item.z - player.z) < 5 && Math.abs(item.y - player.y) < 0.65);}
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
    return 'Đã ăn '+food.name.toLowerCase()+': +'+food.hunger+' độ no, +'+food.stamina+' thể lực'+(food.hp?', +'+food.hp+' máu.':'.');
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
    const stone=this.waystones.respawn;this.position=stone?[stone.x,stone.z+3.4]:this.house?[this.house.x,this.house.z+3.4]:[2.4,2.4];
    return [...this.position];
  }
  private protectedAt(x: number, z: number): boolean {
    if(this.chapter.safeAt(x,z)||this.story.sideDone.has('side:bridge')&&onOldBridge(x,z))return true;
    return [...this.realm.houses.values()].some(h=>Math.hypot(x-h.x,z-h.z)<5*HOUSES[h.home.tier].scale)||[...this.waystones.activated.values()].some(h=>Math.hypot(x-h.x,z-h.z)<8)||this.realm.owned.some(h=>Math.hypot(x-h.x,z-h.z)<(this.realm.level?8+this.realm.residents.filter(r=>r.role==='guard').length*2:6))||Math.hypot(x, z) < 12 || beaconNight(this.survival.hour) && Math.hypot(x,z)<=BEACON_RADIUS || !!this.house && Math.hypot(x - this.house.x, z - this.house.z) < 6;
  }
  update(dt: number, player: Point, world: AdventureWorld, sprinting = false, swimming = false): void {
    if (this.dead) return;
    if(!Number.isFinite(dt)||dt<=0)return;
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
    this.realm.advanceDay(this.survival.day,this.structures.some(s=>s.kind==='workbench')||this.activeHomestead.interior.objects.some(s=>s.kind==='workbench')||this.realm.owned.some(h=>h.home.interior.objects.some(s=>s.kind==='workbench')),()=>this.story.changeBalance(1));
    this.farmClimate=(x,z)=>world.habitatAt?.(x,z)??{temperature:.6,moisture:.5};this.farm.update(dt,this.survival.weather==='rain',this.farmClimate,(x,z)=>this.chapter.cropGrowthFactor(x,z));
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
    this.projectiles.update(dt,[...[...this.creatures.values()].filter(m=>m.hp>0&&chapterCreatureActive(m.variant,this.newMoonNight)),...this.wildlife.animals.values(),...[...this.chapter.encounters.bosses.values()].filter(b=>b.hp>0&&b.state!=='dive')],world,(id,damage,shot)=>{
      if(shot.kind==='bolt')this.chapter.effects.push({id:'bolt-impact',at:{x:shot.x,y:shot.y,z:shot.z}});
      if(id.startsWith('chapter-boss:')){this.chapter.encounters.hit(id.slice(13) as import('./chapter-encounters.ts').ChapterBossId,damage);return;}
      const mob=this.creatures.get(id);if(mob){mob.hp=Math.max(0,mob.hp-damage);mob.flash=.15;if(!mob.hp){this.recordSlimeKill(id);if(!id.startsWith('slime:chapter:'))this.loot.spawn(isChapterCreature(mob.variant)?chapterCreatureDrops(mob.variant,(hash32(ADVENTURE_SEED,Math.floor(mob.x),this.survival.day)%100)/100):{gel:Math.max(1,Math.floor(ringAt(mob.x,mob.z).loot))},mob,'outside');}this.events.push({...mob,type:mob.hp?'hit':'kill',kind:'blue_slime',text:mob.hp?(shot.kind==='bolt'?'Tia Lửa Lam':'Tên trúng')+' · '+damage+' sát thương':'Lõi slime rơi · R để nhặt'});}
      else{const hit=this.wildlife.hit(id,damage,this.survival.day);if(hit){if(hit.dead){this.survival.gainXp(Math.round(12*ringAt(hit.animal.homeX,hit.animal.homeZ).hp));}if(hit.dead)this.loot.spawn(hit.drops,hit.animal,'outside');this.events.push({...hit.animal,type:hit.dead?'kill':'hit',kind:hit.animal.species,text:hit.dead?'Vật liệu rơi · R để nhặt':(shot.kind==='bolt'?'Tia Lửa Lam':'Tên trúng')+' · '+damage+' sát thương'});}}
    });
    this.wildlife.update(dt,player,world,this.protectedAt(player.x,player.z),(raw,source)=>{if(this.invulnerable>0)return;const amount=scaledDamage(raw,source?.homeX??player.x,source?.homeZ??player.z,this.difficultyAnchors);if(amount<=0)return;const n=this.magic.absorb(this.survival.receiveDamage(amount));this.hp=Math.max(0,this.hp-n);this.invulnerable=.85;this.combatQuiet=0;if(this.dead)this.deathReason=source?ANIMALS[source.species].name:'Động vật hoang dã';this.events.push({...player,type:this.dead?'death':'hurt',kind:source?.species??'wildlife',text:(source?ANIMALS[source.species].name+' · ':'')+'-'+n+' máu'});},this.survival.hour);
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
    for (const mob of this.creatures.values()) {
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
    return {chapter:this.chapter.snapshot(),storyVersion:1,story:this.story.snapshot(),magic:this.magic.snapshot(),pendingTerrainMigration:this.pendingTerrainMigration,dodgeCooldown:this.dodge.cooldown,waystones:this.waystones.snapshot(),worldGeneration:this.worldGeneration,tutorial:this.tutorial.snapshot(),slimeRespawns:[...this.slimeRespawns],slimeDefeated:this.slimeDefeated,deathReason:this.deathReason,terrainForaging:this.terrainForaging.snapshot(),stationWaterType:{...this.stationWaterType},fishing:this.fishing.snapshot(),farm:this.farm.snapshot(),stationFuel:{...this.stationFuel},torchRemaining:this.torchRemaining,poisonRemaining:this.poisonRemaining,realm:this.realm.snapshot(),debugInventory:this.debugInventory,stationWater:{...this.stationWater},lootedSites:[...this.lootedSites],regrowth:this.regrowth.map(r=>({...r})),harvestCycles:Object.fromEntries(this.harvestCycles),wildlife:this.wildlife.snapshot(),version: 3, explored:this.exploration.snapshot(), groundItems:this.loot.snapshot(), homestead: this.homestead.snapshot(), resourceDamage: Object.fromEntries(this.resourceDamage), quickbar: [...this.quickbar], survival: this.survival.snapshot(), structures: this.structures.map(item => ({...item,...(item.storage?{storage:{...item.storage}}:{})})), seed: ADVENTURE_SEED, hp: this.hp, supplies: {...this.supplies}, axe: this.axe,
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
      if(Number.isFinite(s.dodgeCooldown))game.dodge.cooldown=Math.max(0,Math.min(3,s.dodgeCooldown!));game.waystones.restore(s.waystones);game.pendingTerrainMigration=s.pendingTerrainMigration===true;game.worldGeneration=s.worldGeneration===2?2:1;game.tutorial.restore(s.tutorial);game.deathReason=typeof s.deathReason==='string'?s.deathReason.slice(0,120):'';if(Array.isArray(s.slimeRespawns))for(const [id,day]of s.slimeRespawns.slice(0,50000))if(typeof id==='string'&&isPopulationSlimeId(id)&&Number.isSafeInteger(day)&&day>0)game.slimeRespawns.set(id,day);game.slimeDefeated=Number.isSafeInteger(s.slimeDefeated)&&s.slimeDefeated!>=0?s.slimeDefeated!:s.killed.length;game.terrainForaging.restore(s.terrainForaging);if(s.stationWaterType&&typeof s.stationWaterType==='object')for(const [id,kind]of Object.entries(s.stationWaterType).slice(0,164))if(id.length<100&&['stream_water','spring_water','rain_water'].includes(kind))game.stationWaterType[id]=kind;game.fishing.restore(s.fishing);game.farm.restore(s.farm);game.wildlife.restore(s.wildlife);game.exploration.restore(s.explored);
      game.realm=RealmState.restore(s.realm);game.debugInventory=s.debugInventory===true;game.hp = s.hp; game.supplies = {...s.supplies}; game.axe = s.axe; game.house = s.house; game.position = [...s.position];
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
      if (Array.isArray(s.structures) && s.structures.length <= 256) game.structures = s.structures.filter(item => item && Object.hasOwn(CATALOG_FURNITURE,item.kind) && (!item.storage||typeof item.storage==='object'&&Object.entries(item.storage).every(([id,n])=>Object.hasOwn(RESOURCES,id)&&Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=1e8)) && typeof item.id === 'string' && [item.x, item.y, item.z].every(finite)).map(item => ({...item}));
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
