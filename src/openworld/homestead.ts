import {interiorFootprint,snapInterior,interiorOverlap,interiorCells} from './interior-grid.ts';
import {CATALOG_MATERIALS,CATALOG_PROCESSING,CATALOG_FURNITURE} from './catalog-data.ts';
import {RAW_RESOURCES} from './forest-data.ts';
export type PackedFurnitureId=`furn_${keyof typeof CATALOG_FURNITURE}`;
const PACKED_FURNITURE=Object.fromEntries(Object.entries(CATALOG_FURNITURE).map(([id,v])=>['furn_'+id,v.name]))as Record<PackedFurnitureId,string>;
export type ResourceId = PackedFurnitureId | keyof typeof CATALOG_MATERIALS | keyof typeof RAW_RESOURCES | 'cooked_mushroom' | 'wood' | 'stone' | 'gel' | 'food' | 'branch' | 'fiber' | 'cord' | 'plank' | 'clay' | 'ore' | 'ingot' | 'charcoal' | 'compost';
export type Cost = Partial<Record<ResourceId, number>>;
export type Stock = Record<ResourceId, number>;
export const RESOURCES: Record<ResourceId, string> = {...PACKED_FURNITURE,...CATALOG_MATERIALS,...RAW_RESOURCES,cooked_mushroom:'Nấm chín', wood: 'Gỗ thô', stone: 'Đá', gel: 'Lõi slime', food: 'Nấm sống', branch: 'Cành khô', fiber: 'Sợi thực vật', cord: 'Dây bện', plank: 'Ván gỗ', clay: 'Đất sét', ore: 'Quặng sắt', ingot: 'Thỏi sắt', charcoal: 'Than củi'};
export type HouseTier = 1 | 2 | 3 | 4;
export const HOUSES = {
  1: {beds:2,name: 'Chòi lá', width: 18, depth: 14, scale: 1, blueprint: 'hut', cost: {wood: 12, stone: 6, fiber: 8, cord: 2}},
  2: {beds:4,name: 'Nhà gỗ', width: 26, depth: 20, scale: 1.35, blueprint: 'cabin', cost: {wood: 24, stone: 16, plank: 12, cord: 6}},
  3: {beds:6,name: 'Nhà đá', width: 34, depth: 26, scale: 1.7, blueprint: 'stone_house', cost: {wood: 20, stone: 60, plank: 20, ingot: 8, clay: 12}},
  4: {beds:8,name:'Nhà Lãnh địa',width:40,depth:30,scale:2,blueprint:'manor_house',cost:{wood:40,stone:40,plank:32,cord:12,brick:48,glass:12,steel_ingot:8}}
} as const;
export const PROCESSING = {...CATALOG_PROCESSING,
  cooked_mushroom:{name:'Nấu nấm',station:'campfire',cost:{food:2},output:{cooked_mushroom:1}},
  cord: {name: 'Bện dây', station: 'workbench', cost: {fiber: 3}, output: {cord: 1}},
  plank: {name: 'Xẻ ván', station: 'workbench', cost: {wood: 2}, output: {plank: 2}},
  charcoal: {name: 'Đốt than', station: 'campfire', cost: {wood: 2}, output: {charcoal: 2}},
  ingot: {name: 'Luyện sắt', station: 'forge', cost: {ore: 2, charcoal: 1}, output: {ingot: 1}}
} as const;
export const BLUEPRINTS = {
  manor_house:{name:'Bản vẽ Nhà Lãnh địa',station:'forge',cost:{plank:6,brick:4,glass:2,steel_ingot:1}},
  rune_bench:{name:'Bản thiết kế Bàn Khắc Ấn',station:'moc_linh',cost:{}},
  fence:{name:'Bản vẽ hàng rào',station:'workbench',cost:{branch:1,charcoal:1}},
  lamp_post:{name:'Bản vẽ cột đèn',station:'workbench',cost:{plank:1,charcoal:1}},
  hut: {name: 'Bản vẽ chòi lá', station: 'workbench', cost: {plank: 1, charcoal: 1, cord: 1}},
  cabin: {name: 'Bản vẽ nhà gỗ', station: 'workbench', cost: {plank: 3, charcoal: 2, cord: 2}},
  stone_house: {name: 'Bản vẽ nhà đá', station: 'forge', cost: {plank: 3, charcoal: 2, ingot: 1}},
  forge: {name: 'Bản vẽ lò rèn thô sơ', station: 'workbench', cost: {stone: 4, cord: 2}}
} as const;
export type BlueprintId = keyof typeof BLUEPRINTS;
export type FurnitureKind = keyof typeof CATALOG_FURNITURE;
export interface Furnishing {rotation?:number;id: string; kind: FurnitureKind; x: number; z: number; storage?: Cost}
export interface InteriorState {id: string; version: 1; objects: Furnishing[]}
export interface HomesteadSnapshot {profile?:'residents'|'cellar';version: 1; extra: Cost; blueprints: BlueprintId[]; tier: HouseTier; interior: InteriorState; space: 'outside' | 'home'; local: [number, number]; nextId: number}
const baseKeys = ['wood', 'stone', 'gel', 'food'] as const;
const validCount = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= 100000000;
export function costText(cost: Cost): string {return Object.entries(cost).filter(([,amount])=>amount>0).map(([id, amount]) => `${amount} ${RESOURCES[id as ResourceId].toLowerCase()}`).join(' + ');}

/** Persistent data outlives exterior/interior scene objects; IDs are world-space qualified. */
export class HomesteadState {
  extra: Cost = {};
  blueprints = new Set<BlueprintId>();
  tier: HouseTier = 1;
  interior: InteriorState = {id: 'home:1:interior', version: 1, objects: []};
  space: 'outside' | 'home' = 'outside';
  local: [number, number] = [0, 4];
  private nextId = 1;constructor(id='home:1:interior'){this.interior.id=id;}
  private restoring=false;
  residentDwelling=false;cellarRoom=false;
  partitionAt(x:number,z:number){return this.tier===4&&!this.residentDwelling&&!this.cellarRoom&&((Math.abs(Math.abs(x)-2)<1&&Math.abs(Math.abs(z)-7)>1.8)||Math.abs(z)<1&&Math.abs(x)>3);}

  get layout() {return this.cellarRoom?{...HOUSES[4],name:'Hầm bảo quản',width:16,depth:12}:this.residentDwelling?{...HOUSES[1],width:20,depth:16}:HOUSES[this.tier];}
  stock(base: {wood: number; stone: number; gel: number; food: number}): Stock {
    return Object.fromEntries(Object.keys(RESOURCES).map(id => [id, baseKeys.includes(id as typeof baseKeys[number]) ? base[id as typeof baseKeys[number]] : this.extra[id as ResourceId] ?? 0])) as Stock;
  }
  assign(base: {wood: number; stone: number; gel: number; food: number}, stock: Stock): void {
    for (const key of baseKeys) base[key] = stock[key];
    for (const key of Object.keys(RESOURCES) as ResourceId[]) if (!baseKeys.includes(key as typeof baseKeys[number])) this.extra[key] = stock[key];
  }
  canPay(base: {wood: number; stone: number; gel: number; food: number}, cost: Cost): boolean {
    const stock = this.stock(base); return Object.entries(cost).every(([key, count]) => stock[key as ResourceId] >= count);
  }
  pay(base: {wood: number; stone: number; gel: number; food: number}, cost: Cost): boolean {
    if (!this.canPay(base, cost)) return false;
    const stock = this.stock(base); for (const [key, count] of Object.entries(cost)) stock[key as ResourceId] -= count;
    this.assign(base, stock); return true;
  }
  add(base: {wood: number; stone: number; gel: number; food: number}, id: ResourceId, count: number): void {
    const stock = this.stock(base); stock[id] += count; this.assign(base, stock);
  }
  process(id: keyof typeof PROCESSING, base: {wood: number; stone: number; gel: number; food: number}, stations: ReadonlySet<string>): string {
    const recipe = PROCESSING[id];
    if (!stations.has(recipe.station)) return 'Cần đứng gần đúng trạm gia công.';
    if (!this.pay(base, recipe.cost)) return `Cần ${costText(recipe.cost)}.`;
    for (const [key, count] of Object.entries(recipe.output)) this.add(base, key as ResourceId, count);
    return `Đã ${recipe.name.toLowerCase()}.`;
  }
  makeBlueprint(id: BlueprintId, base: {wood: number; stone: number; gel: number; food: number}, stations: ReadonlySet<string>): string {
    const recipe = BLUEPRINTS[id];
    if (this.blueprints.has(id)) return 'Bản vẽ đã được học; không cần chế lại.';
    if(id==='rune_bench')return 'Mộc Linh trao bản thiết kế khi bạn đáp lại Tiếng Chuông.';
    if (!stations.has(recipe.station)) return 'Cần đúng trạm để làm bản vẽ.';
    if (id === 'cabin' && !this.blueprints.has('hut') || id === 'stone_house' && !this.blueprints.has('cabin') || id === 'manor_house' && !this.blueprints.has('stone_house')) return 'Hãy học bản vẽ nhà ở cấp trước.';
    if (!this.pay(base, recipe.cost)) return `Cần ${costText(recipe.cost)}.`;
    this.blueprints.add(id); return `Đã học ${recipe.name.toLowerCase()}.`;
  }
  upgrade(base: {wood: number; stone: number; gel: number; food: number}): string {
    if (this.tier >= 4) return 'Nhà đã ở cấp cao nhất của bản này.';
    const next = (this.tier + 1) as HouseTier, def = HOUSES[next];
    if (!this.blueprints.has(def.blueprint)) return 'Cần học bản vẽ của cấp nhà tiếp theo.';
    if (!this.pay(base, def.cost)) return `Nâng cấp cần ${costText(def.cost)}.`;
    this.tier = next; return `Đã nâng lên ${def.name}; nội thất được mở rộng, đồ cũ giữ nguyên.`;
  }
  enter(): [number, number] {this.space = 'home'; this.local = [0, this.layout.depth / 2 - 2.2]; return [...this.local];}
  leave(): void {this.space = 'outside';}
  canPlace(x: number, z: number,ignoreId?:string): boolean {
    return (this.restoring||!this.partitionAt(x,z)&&!(this.tier===4&&!this.cellarRoom&&!this.residentDwelling&&Math.hypot(x-(this.layout.width/2-4),z-(this.layout.depth/2-4))<2.8))&&Number.isFinite(x) && Number.isFinite(z) && Math.abs(x) < this.layout.width / 2 - 1.5 && Math.abs(z) < this.layout.depth / 2 - 1.5 &&
      !(Math.abs(x) < 2 && z > this.layout.depth / 2 - 4) && (this.interior.objects.length < 100||!!ignoreId) &&
      !this.interior.objects.some(obj => obj.id!==ignoreId&&Math.hypot(obj.x - x, obj.z - z) < 2.8);
  }
  get bedCapacity(){return this.residentDwelling?4:HOUSES[this.tier].beds;}
  canPlaceKind(kind:FurnitureKind,x:number,z:number,ignoreId?:string,rotation=0){
    if(!Number.isFinite(x)||!Number.isFinite(z)||this.interior.objects.length>=100&&!ignoreId)return false;
    const p=snapInterior(kind,x,z,rotation),box={...p,...interiorFootprint(kind,rotation)};
    if(Math.abs(p.x)+box.width/2>this.layout.width/2-1||Math.abs(p.z)+box.depth/2>this.layout.depth/2-1)return false;
    if(interiorOverlap(box,{x:0,z:this.layout.depth/2-2,width:4,depth:4}))return false;
    if(interiorCells({kind,...p,rotation}).some(c=>this.partitionAt(c.x,c.z)||this.tier===4&&!this.cellarRoom&&!this.residentDwelling&&Math.hypot(c.x-(this.layout.width/2-4),c.z-(this.layout.depth/2-4))<2.8))return false;
    if(this.interior.objects.some(o=>o.id!==ignoreId&&interiorOverlap(box,{...o,...interiorFootprint(o.kind,o.rotation)})))return false;
    return kind!=='bed'||this.interior.objects.filter(o=>o.kind==='bed'&&o.id!==ignoreId).length<this.bedCapacity;
  }
  place(kind: FurnitureKind, x: number, z: number,rotation=0): Furnishing | null {
    if (!this.canPlaceKind(kind,x,z,undefined,rotation)) return null;
    ({x,z}=snapInterior(kind,x,z,rotation));
    const object: Furnishing = {id: `${this.interior.id}:object:${this.nextId++}`, kind, x, z,rotation:Number.isFinite(rotation)?((Math.round(rotation)%4)+4)%4:0};
    if (kind === 'chest') object.storage = {};
    this.interior.objects.push(object); return object;
  }
  transferChest(id: string, base: {wood: number; stone: number; gel: number; food: number}, deposit: boolean): string {
    const chest = this.interior.objects.find(obj => obj.id === id && obj.kind === 'chest');
    if (!chest) return 'Không tìm thấy rương.';
    const stock = this.stock(base); chest.storage ??= {};
    for (const key of Object.keys(RESOURCES) as ResourceId[]) {
      if (deposit) {chest.storage[key] = (chest.storage[key] ?? 0) + stock[key]; stock[key] = 0;}
      else {stock[key] += chest.storage[key] ?? 0; chest.storage[key] = 0;}
    }
    this.assign(base, stock); return deposit ? 'Đã gửi nguyên liệu vào rương.' : 'Đã lấy nguyên liệu từ rương.';
  }
  snapshot(): HomesteadSnapshot {return {...(this.cellarRoom?{profile:'cellar' as const}:this.residentDwelling?{profile:'residents' as const}:{}),version: 1, extra: {...this.extra}, blueprints: [...this.blueprints], tier: this.tier,
    interior: {id: this.interior.id, version: 1, objects: this.interior.objects.map(obj => ({...obj, ...(obj.storage ? {storage: {...obj.storage}} : {})}))}, space: this.space, local: [...this.local], nextId: this.nextId};}
  static restore(value: unknown, hasLegacyHouse = false,interiorId='home:1:interior'): HomesteadState {
    const home = new HomesteadState(interiorId); if (hasLegacyHouse) home.blueprints.add('hut');
    if (!value || typeof value !== 'object') return home;
    const s = value as HomesteadSnapshot;
    const cost = (c: unknown): c is Cost => !!c && typeof c === 'object' && Object.entries(c).every(([id, n]) => Object.hasOwn(RESOURCES, id) && validCount(n));
    if (s.version !== 1 || ![1, 2, 3, 4].includes(s.tier) || !cost(s.extra) || !Array.isArray(s.blueprints) || s.blueprints.length>256 || !s.blueprints.every(id => typeof id==='string'&&id.length<=60) ||
      !s.interior || s.interior.id !== home.interior.id || s.interior.version !== 1 || !Array.isArray(s.interior.objects) || s.interior.objects.length > 100 ||
      !Array.isArray(s.local) || s.local.length !== 2 || !s.local.every(n => typeof n === 'number' && Number.isFinite(n)) || !validCount(s.nextId)) return home;
    home.extra = {...s.extra}; home.blueprints = new Set(s.blueprints.filter(id=>Object.hasOwn(BLUEPRINTS,id))); home.tier = s.tier;home.cellarRoom=s.profile==='cellar'&&s.tier===4;home.residentDwelling=s.profile==='residents'; if(hasLegacyHouse) home.blueprints.add('hut');
    home.restoring=true;const ids = new Set<string>();
    for (const obj of s.interior.objects) if (obj && obj.id.startsWith(interiorId+':object:')&&/^\d+$/.test(obj.id.slice((interiorId+':object:').length)) && !ids.has(obj.id) && Object.hasOwn(CATALOG_FURNITURE,obj.kind) && Number.isFinite(obj.x)&&Number.isFinite(obj.z)&&Math.abs(obj.x)<home.layout.width/2-1&&Math.abs(obj.z)<home.layout.depth/2-1 && (!obj.storage || cost(obj.storage))) {
      ids.add(obj.id); home.interior.objects.push({...obj,rotation:Number.isFinite(obj.rotation)?((Math.round(obj.rotation!)%4)+4)%4:0, ...(obj.storage ? {storage: {...obj.storage}} : {})});
    }
    home.restoring=false;home.nextId = Math.max(s.nextId, 1, ...home.interior.objects.map(obj => Number(obj.id.split(':').at(-1)) + 1));
    home.space = s.space === 'home' && hasLegacyHouse ? 'home' : 'outside';
    home.local = Math.abs(s.local[0]) < home.layout.width / 2 - 1 && Math.abs(s.local[1]) < home.layout.depth / 2 - 1 ? [...s.local] : [0, home.layout.depth / 2 - 2.2];
    return home;
  }
}
