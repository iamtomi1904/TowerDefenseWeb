import {CATALOG_GEAR} from './catalog-data.ts';
import {SLOT_ORDER,computeStats,previewEquip,restoreProgress,addXp,spendSkill,slotUnlockLevel,type EquipSlot,type GearStats,type Equipment,type EquippedItem} from './character-sheet.ts';
export type GearId = keyof typeof CATALOG_GEAR | 'stone_pick' | 'iron_pick' | 'wood_axe' | 'wood_sword' | 'rough_axe' | 'good_axe' | 'sword' | 'bark_vest';
export type WeatherId = 'clear' | 'cloudy' | 'rain' | 'fog' | 'snow';
export interface GearItem {uid: string; id: GearId; durability: number}
export interface Materials {wood: number; stone: number; gel: number; food: number; branch?: number; fiber?: number; cord?: number; ingot?: number; charcoal?: number}
export interface GearDefinition {name:string;slot:EquipSlot;attack:number;defense:number;durability:number;icon:string;cost:Record<string,number>;station:boolean|string;stats?:GearStats;set?:string;requires?:readonly string[]}
export const GEAR:Record<GearId,GearDefinition> = {...CATALOG_GEAR,
  stone_pick: {name:'Cuốc đá',slot:'weapon',attack:7,defense:0,durability:90,icon:'stone_pick',cost:{wood:2,stone:6,cord:2},station:true},
  iron_pick: {name:'Cuốc sắt',slot:'weapon',attack:12,defense:0,durability:180,icon:'iron_pick',cost:{ingot:3,wood:2,charcoal:1,cord:1},station:'forge'},
  wood_axe: {name: 'Rìu gỗ', slot: 'weapon', attack: 6, defense: 0, durability: 40, icon: 'wood_axe', cost: {branch: 3, fiber: 2}, station: true},
  wood_sword: {name: 'Kiếm gỗ', slot: 'weapon', attack: 9, defense: 0, durability: 55, icon: 'wood_sword', cost: {branch: 4, cord: 1}, station: true},
  rough_axe: {name: 'Rìu đá', slot: 'weapon', attack: 10, defense: 0, durability: 100, icon: 'rough_axe', cost: {wood: 2, stone: 3, cord: 1}, station: true},
  good_axe: {name: 'Rìu sắt', slot: 'weapon', attack: 20, defense: 0, durability: 160, icon: 'good_axe', cost: {wood: 3, ingot: 2, cord: 1}, station: 'forge'},
  sword: {name: 'Kiếm đá', slot: 'weapon', attack: 26, defense: 0, durability: 120, icon: 'sword', cost: {wood: 3, stone: 5, resin_glue: 1}, station: true},
  bark_vest: {name: 'Giáp vỏ cây', slot: 'body', attack: 0, defense: 4, durability: 120, icon: 'stump', cost: {wood: 6, stone: 0, gel: 3}, station: true}
} as const;
export const DAY_SECONDS = 1200;
const TOOL_IDS=new Set(['stone_pick','iron_pick','wood_axe','rough_axe','good_axe','wood_pick','wood_shovel','stone_axe','stone_shovel','stone_hoe','stone_hammer','copper_axe','copper_pick','iron_axe','fishing_rod','bone_knife','stone_knife','wood_hammer']);
export function gearSlot(id:GearId):EquipSlot {return TOOL_IDS.has(id)||/(pick|shovel|hoe|hammer|fishing|axe)/.test(id)&&!id.includes('battle')?'tool':GEAR[id].slot;}
export function gearItemStats(item:GearItem):EquippedItem {const d=GEAR[item.id],slot=gearSlot(item.id),warmth=d.stats?.warmth??(item.id.startsWith('padded')?.6:item.id.startsWith('cloth')?.3:item.id.startsWith('bark')?.15:.05);return {...item,slot,set:d.set??(['head','body','legs','feet'].includes(slot)?item.id.split('_')[0]:undefined),stats:{attack:slot==='weapon'?d.attack-4:0,defense:d.defense,warmth:['head','body','legs','feet'].includes(slot)?warmth:0,...d.stats}};}
export interface SurvivalSnapshot {
  bodyTemperature?:number;version: 1|2; equipment?:Partial<Record<EquipSlot,string|null>>;progress?:ReturnType<typeof restoreProgress>;activeHand?:'weapon'|'tool'; hunger: number; thirst: number; stamina: number; water: number; cooked: number;
  elapsed: number; weather: WeatherId; weatherRemaining: number; rng: number;
  gear: GearItem[]; weapon: string | null; body: string | null; selected: number; nextId: number; exhausted?: boolean; flask?: boolean; slots?:Partial<Record<'head'|'legs'|'feet',string|null>>;
}
const clamp = (n: number, max = 100) => Math.max(0, Math.min(max, n));
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** Data-driven single-player equipment, needs and world clock; no renderer or wall-clock dependence. */
export class SurvivalState {
  bodyTemperature=37;clockRate=1;
  hunger = 100; thirst = 100; stamina = 100; water = 0; cooked = 0; flask = false;
  elapsed = 0; weather: WeatherId = 'clear'; weatherRemaining = 180;
  private rng = 20261125; private nextId = 2;
  gear: GearItem[] = [];
  weapon: string | null = null; body: string | null = null;
  selected = 1;
  slots:Partial<Record<'head'|'legs'|'feet',string|null>>={};
  tool:string|null=null;accessories:Partial<Record<EquipSlot,string|null>>={};activeHand:'weapon'|'tool'='weapon';progress=restoreProgress(null);
  get equipment():Equipment {const ids={...this.accessories,...this.slots,body:this.body,weapon:this.weapon,tool:this.tool},eq:Equipment={};for(const [slot,uid]of Object.entries(ids)){const item=this.gear.find(i=>i.uid===uid);if(item){const definition=gearItemStats(item);eq[definition.slot]=definition;}}return eq;}
  get stats(){return computeStats(this.equipment,this.progress);}
  get maxHp(){return this.stats.maxHp;}
  get bagCapacity(){return this.stats.bagSlots;}
  get toolItem(){return this.gear.find(i=>i.uid===this.tool&&i.durability>0)??null;}
  isEquipped(uid:string){return Object.values(this.equipment).some(i=>i?.uid===uid);}
  preview(uid:string){const item=this.gear.find(i=>i.uid===uid);if(!item)return null;const eq=this.equipment,candidate=gearItemStats(item),removing=eq[candidate.slot]?.uid===uid,changes=previewEquip(eq,removing?null:candidate,candidate.slot,this.progress),attack=changes.find(d=>d.key==='attack')!,hand=removing?this.activeHand:['weapon','tool'].includes(candidate.slot)?candidate.slot:this.activeHand,selected=!removing&&['weapon','tool'].includes(candidate.slot)?1:this.selected;attack.before=this.attack;if(hand!=='weapon'||selected!==1)attack.after=Math.round(4*(1+.03*this.progress.skills.combat));attack.delta=attack.after-attack.before;return changes;}
  gainXp(amount:number){this.progress=addXp(this.progress,amount);}
  learnSkill(skill:keyof SurvivalState['progress']['skills']){const before=this.progress;this.progress=spendSkill(before,skill);return this.progress!==before;}
  unequip(uid:string){if(this.weapon===uid)this.weapon=null;if(this.body===uid)this.body=null;if(this.tool===uid)this.tool=null;for(const slots of [this.slots,this.accessories])for(const key of Object.keys(slots))if(slots[key as keyof typeof slots]===uid)delete slots[key as keyof typeof slots];}
  selectHand(hand:'weapon'|'tool'){this.activeHand=hand;this.selected=1;}
  private exhausted = false;
  get canSprint(): boolean {return !this.exhausted && this.stamina > 1;}
  get hour(): number {return (8 + this.elapsed / DAY_SECONDS * 24) % 24;}
  get day(): number {return 1 + Math.floor((8 / 24 * DAY_SECONDS + this.elapsed) / DAY_SECONDS);}
  get sunlight(): number {return Math.sin((this.hour - 6) / 24 * Math.PI * 2);}
  get weaponItem(): GearItem | null {return this.activeHand==='tool'?this.toolItem:this.gear.find(item => item.uid === this.weapon && item.durability > 0 && ['weapon','tool'].includes(gearSlot(item.id))) ?? null;}
  get bodyItem(): GearItem | null {return this.gear.find(item => item.uid === this.body && item.durability > 0 && GEAR[item.id].slot === 'body') ?? null;}
  get attack(): number {return this.selected===1&&this.weaponItem&&gearSlot(this.weaponItem.id)==='weapon'?this.stats.attack:Math.round(4*(1+.03*this.progress.skills.combat));}
  get defense(): number {return this.stats.defense;}
  get armorItems():GearItem[]{return this.gear.filter(i=>i.durability>0&&(i.uid===this.body||Object.values(this.slots).includes(i.uid)));}
  get weaponVisual(): string | null {return this.selected===1&&this.weaponItem?GEAR[this.weaponItem.id].icon:null;}
  get armorWarmth():number{return this.stats.warmth;}
  get moveFactor(): number {return this.stats.moveFactor*(this.hunger < 15 || this.thirst < 15 ? 0.75 : 1);}
  get clockText(): string {const minutes = Math.floor(this.hour * 60); return `Ngày ${this.day} · ${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;}
  setWeather(weather: WeatherId, duration = 600): void {
    this.weather = weather;
    this.weatherRemaining = Math.max(1,Math.min(3600,Number.isFinite(duration)?duration:600));
  }
  setTimeOfDay(targetHour: number): void {
    const h = ((targetHour % 24) + 24) % 24;
    const baseDayStart = (this.day - 1) * DAY_SECONDS - (8 / 24) * DAY_SECONDS;
    let nextElapsed = baseDayStart + (h / 24) * DAY_SECONDS;
    if (nextElapsed < 0) nextElapsed += DAY_SECONDS;
    this.elapsed = nextElapsed;
  }
  private random(): number {let x = this.rng; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.rng = x >>> 0 || 1; return this.rng / 4294967296;}
  update(dt: number, sprinting: boolean, swimming = false,environment:{temperature:number;sheltered:boolean;nearFire:boolean;marsh?:boolean}={temperature:.62,sheltered:false,nearFire:false}): number {
    dt = Math.max(0, dt); this.elapsed += dt*this.clockRate;
    this.hunger = clamp(this.hunger - dt * (sprinting ? 0.055 : 0.025));
    this.thirst = clamp(this.thirst - dt * (sprinting ? 0.085 : 0.04));
    const cold=this.bodyTemperature<35,hot=this.bodyTemperature>39.5;
    this.stamina = clamp(this.stamina + dt * (swimming ? -6 : sprinting ? -14 : cold?-2:8));if(hot)this.thirst=clamp(this.thirst-dt*.04);
    if (this.stamina <= 1) this.exhausted = true;
    if (this.stamina >= 25) this.exhausted = false;
    const ambient=environment.sheltered?37:environment.nearFire?38:33.5+environment.temperature*6+(environment.temperature>.75&&this.hour>=10&&this.hour<=17&&this.weather!=='rain'?2:0)+this.armorWarmth*(environment.temperature<.6?1:.2)-(swimming?1.5:environment.marsh?1:0)-(this.weather==='rain'?.8:0);this.bodyTemperature+=(ambient-this.bodyTemperature)*Math.min(1,dt*.008);
    this.weatherRemaining -= dt;
    while (this.weatherRemaining <= 0) {
      const precipitation:WeatherId=environment.temperature<.3?'snow':'rain';const choices:WeatherId[]=this.weather==='rain'||this.weather==='snow'?['clear','cloudy']:['clear','cloudy',precipitation,'fog'];
      this.weather = choices[Math.floor(this.random() * choices.length)];
      this.weatherRemaining += 150 + this.random() * 180;
    }
    // Progressive pressure, without an instant death threshold. No offline ticking.
    return (this.hunger<=0||this.thirst<=0?dt*.4:0)+(cold&&this.stamina<=0||hot?dt*.15:0);
  }
  equip(uid: string): string {
    const item = this.gear.find(item => item.uid === uid);
    if (!item || item.durability <= 0) return 'Trang bị không dùng được; hãy sửa tại trại.';
    const slot=gearSlot(item.id);if(this.progress.level<slotUnlockLevel(slot))return 'Ô '+slot+' mở ở cấp '+slotUnlockLevel(slot)+'.';
    if(slot==='bag'&&this.isEquipped(uid)&&this.gear.length>32)return 'Dọn túi trước khi tháo túi đeo.';
    if(this.isEquipped(uid)){this.unequip(uid);return `Đã tháo ${GEAR[item.id].name}.`;}
    if(slot==='weapon'||slot==='tool'){this[slot]=uid;this.activeHand=slot;this.selected=1;}
    else if(slot==='body')this.body=uid;else if(['head','legs','feet'].includes(slot))this.slots[slot as 'head'|'legs'|'feet']=uid;else this.accessories[slot]=uid;
    return `Đã cập nhật ${GEAR[item.id].name}.`;
  }
  craft(id: GearId, materials: Materials, nearWorkbench: boolean, nearForge = false,stations:ReadonlySet<string>=new Set([...(nearWorkbench?['workbench']:[]),...(nearForge?['forge']:[])])): string {
    const recipe = GEAR[id];
    if(recipe.requires?.some(id=>!stations.has(id)))return 'Cần đe đặt gần lò rèn.';
    if (recipe.station && !stations.has(recipe.station===true?'workbench':String(recipe.station))) return recipe.station === 'forge' ? 'Cần đứng gần lò rèn.' : 'Cần đứng gần bàn chế tạo.';
    if (this.gear.some(item => item.id === id)) return 'Đã có món này trong túi; có thể sửa để dùng lại.';
    if (Object.entries(recipe.cost).some(([key, amount]) => (materials[key as keyof Materials] ?? 0) < amount)) return 'Chưa đủ nguyên liệu cho công thức này.';
    for (const [key, amount] of Object.entries(recipe.cost)) materials[key as keyof Materials] = (materials[key as keyof Materials] ?? 0) - amount;
    const item: GearItem = {uid: `gear-${this.nextId++}`, id, durability: recipe.durability}; this.gear.push(item);
    this.equip(item.uid);
    return `Đã chế và trang bị ${recipe.name}.`;
  }
  grantCrafted(id:GearId,store=true):GearItem|undefined{if(store&&this.gear.some(i=>i.id===id))return;const i={uid:'gear-'+this.nextId++,id,durability:GEAR[id].durability};if(store){this.gear.push(i);this.equip(i.uid);}return i;}
  wearWeapon(staminaCost=4): void {const item = this.weaponItem; if (this.selected === 1 && item) item.durability = Math.max(0, item.durability - 1); this.stamina = clamp(this.stamina - Math.max(0,staminaCost));}
  receiveDamage(raw: number): number {const damage = Math.max(1, raw - this.defense); for(const armor of [...this.armorItems,...this.gear.filter(i=>this.accessories.offhand===i.uid&&i.durability>0)])armor.durability=Math.max(0,armor.durability-1); return damage;}
  repair(materials: Materials, nearHome: boolean): string {
    if (!nearHome) return 'Về gần đèn hiệu hoặc nhà để sửa trang bị.';
    const damaged = this.gear.filter(item => item.durability < GEAR[item.id].durability);
    if (!damaged.length) return 'Trang bị còn nguyên vẹn.';
    if (materials.wood < 2 || materials.stone < 1) return 'Sửa đồ cần 2 gỗ và 1 đá.';
    materials.wood -= 2; materials.stone--;
    for (const item of damaged) item.durability = GEAR[item.id].durability;
    return 'Đã sửa đầy độ bền của trang bị.';
  }
  repairAtStation(materials:Record<string,number>,stations:ReadonlySet<string>):string{
    const items=this.gear.filter(i=>i.durability<GEAR[i.id].durability);if(!items.length)return 'Trang bị còn nguyên vẹn.';
    const eligible=items.filter(i=>stations.has(GEAR[i.id].station===true?'workbench':String(GEAR[i.id].station)));if(!eligible.length)return 'Đến đúng trạm đã chế món đồ để sửa.';
    const cost:Record<string,number>={};for(const i of eligible){const def=GEAR[i.id],ratio=(def.durability-i.durability)/def.durability;for(const [id,n]of Object.entries(def.cost))if(n>0)cost[id]=(cost[id]??0)+Math.max(1,Math.ceil(n*ratio*.35));}
    if(Object.entries(cost).some(([id,n])=>(materials[id]??0)<n))return 'Sửa đồ cần: '+Object.entries(cost).map(([id,n])=>n+' '+id).join(', ');
    for(const [id,n]of Object.entries(cost))materials[id]-=n;for(const i of eligible)i.durability=GEAR[i.id].durability;return 'Đã sửa '+eligible.length+' món tại đúng trạm.';
  }
  drink(): string {
    if (!this.flask) return 'Chưa có bình chứa. Bình thủy tinh cần chuỗi gia công thủy tinh.';
    if (this.thirst >= 100) return 'Bạn chưa khát.';
    if (this.water <= 0) return 'Bình đã cạn. Về gần đèn hiệu hoặc nhà và bấm F để lấy nước.';
    this.water--; this.thirst = clamp(this.thirst + 40); return 'Đã uống nước, hồi 40 độ no nước.';
  }
  snapshot(): SurvivalSnapshot {return {equipment:Object.fromEntries(SLOT_ORDER.map(slot=>[slot,this.equipment[slot]?.uid??null])),progress:structuredClone(this.progress),activeHand:this.activeHand,bodyTemperature:this.bodyTemperature,version: 2, hunger: this.hunger, thirst: this.thirst, stamina: this.stamina, water: this.water, cooked: this.cooked,
    elapsed: this.elapsed, weather: this.weather, weatherRemaining: this.weatherRemaining, rng: this.rng,
    gear: this.gear.map(item => ({...item})), weapon: this.weapon, body: this.body, selected: this.selected, nextId: this.nextId,slots:{...this.slots}, exhausted: this.exhausted, flask: this.flask};}
  static restore(value: unknown, legacyAxe = false): SurvivalState {
    const state = new SurvivalState();
    if (!value || typeof value !== 'object') {if (legacyAxe) {state.gear = [{uid: 'gear-1', id: 'good_axe', durability: 160}];state.tool='gear-1';state.activeHand='tool';} return state;}
    const s = value as SurvivalSnapshot;
    if (![1,2].includes(s.version) || ![s.hunger, s.thirst, s.stamina, s.elapsed, s.weatherRemaining, s.rng, s.nextId, s.water, s.cooked].every(finite) ||
      s.elapsed < 0 || s.elapsed > 1e10 || s.weatherRemaining <= 0 || s.weatherRemaining > 3600 || !['clear','cloudy','rain','fog','snow'].includes(s.weather) ||
      !Number.isInteger(s.water) || s.water < 0 || s.water > 3 || !Number.isInteger(s.cooked) || s.cooked < 0 ||
      !Array.isArray(s.gear) || s.gear.length > Object.keys(GEAR).length || !s.gear.every(item => item && /^gear-\d+$/.test(item.uid) && Object.hasOwn(GEAR, item.id) && finite(item.durability) && item.durability >= 0 && item.durability <= GEAR[item.id].durability) ||
      new Set(s.gear.map(item => item.uid)).size !== s.gear.length || new Set(s.gear.map(item => item.id)).size !== s.gear.length) return state;
    if(finite(s.bodyTemperature)&&s.bodyTemperature>=30&&s.bodyTemperature<=43)state.bodyTemperature=s.bodyTemperature;
    state.hunger = clamp(s.hunger); state.thirst = clamp(s.thirst); state.stamina = clamp(s.stamina);
    state.exhausted = typeof s.exhausted === 'boolean' ? s.exhausted : state.stamina < 25;
    state.elapsed = s.elapsed; state.weather = s.weather; state.weatherRemaining = s.weatherRemaining; state.rng = s.rng >>> 0 || 1;
    state.gear = s.gear.map(item => ({...item})); state.water = 0; state.cooked = s.cooked;
    // Retire prototype wooden flasks; glass vessel production is not implemented yet.
    state.flask = false;
    state.nextId = Math.max(2, Math.floor(s.nextId), ...s.gear.map(item => Number(item.uid.slice(5)) + 1));
    state.weapon = state.gear.some(item => item.uid === s.weapon && GEAR[item.id].slot === 'weapon') ? s.weapon : null;
    state.body = state.gear.some(item => item.uid === s.body && GEAR[item.id].slot === 'body') ? s.body : null;
    if(s.slots&&typeof s.slots==='object')for(const slot of ['head','legs','feet'] as const){const uid=s.slots[slot];if(state.gear.some(i=>i.uid===uid&&GEAR[i.id].slot===slot))state.slots[slot]=uid;}
    state.selected = [1, 2, 3, 4, 5].includes(s.selected) ? s.selected : 1;
    state.progress=restoreProgress(s.progress);
    const equipped=s.version===2?s.equipment:{weapon:s.weapon,body:s.body,...s.slots};state.weapon=null;state.body=null;state.slots={};
    if(equipped&&typeof equipped==='object')for(const slot of SLOT_ORDER){const item=state.gear.find(i=>i.uid===equipped[slot]);if(!item)continue;const target=gearSlot(item.id);if(s.version===2&&target!==slot)continue;if(target==='weapon'||target==='tool'||target==='body')state[target]=item.uid;else if(['head','legs','feet'].includes(target))state.slots[target as 'head'|'legs'|'feet']=item.uid;else if(state.progress.level>=slotUnlockLevel(target))state.accessories[target]=item.uid;}
    state.activeHand=s.activeHand==='tool'||s.version===1&&state.tool&&!state.weapon?'tool':'weapon';
    return state;
  }
}
