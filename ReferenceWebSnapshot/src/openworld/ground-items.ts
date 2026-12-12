export type SpaceId='outside'|'home'|'memory:roots'|`cave:${string}`|`room:${string}`;
export const validSpace=(id:unknown):id is SpaceId=>id==='outside'||id==='home'||id==='memory:roots'||typeof id==='string'&&(/^(?:cave:[0-9:-]{1,80}|room:[a-z0-9:_-]{1,110})$/).test(id);
import {GEAR, type GearItem} from './survival.ts';
import {RESOURCES, type ResourceId, type Cost} from './homestead.ts';
import {QUEST_ITEMS,type QuestItemId} from './chapter-items.ts';

export interface LootPoint {x: number; y: number; z: number}
export interface GroundItem extends LootPoint {id: string; floatRemaining?:number; autoDelay?:number; playerDropped?:boolean; space: SpaceId; resource?: ResourceId; gear?: GearItem;quest?:QuestItemId; amount: number}
/** Persisted item instances. Moving between ground and bag is an atomic state operation. */
export class GroundItems {
  items: GroundItem[] = [];
  private next = 1;
  spawnQuest(quest:QuestItemId,point:LootPoint,space:SpaceId){if(this.items.some(i=>i.quest===quest))return;this.items.push({...point,id:`loot-${this.next++}`,quest,amount:1,space,autoDelay:.35});}
  spawn(cost: Cost, point: LootPoint, space: SpaceId): void {
    let i = 0;
    for (const [resource, amount] of Object.entries(cost)) {
      if (!amount) continue;
      const merge=this.items.find(it=>it.resource===resource&&it.space===space&&Math.hypot(it.x-point.x,it.z-point.z)<1.8&&Math.abs(it.y-point.y)<.8);if(merge){merge.amount+=amount;merge.autoDelay=Math.max(.35,merge.autoDelay??0);continue;}
      const angle = this.next * 2.39996;
      const radius = 0.65 + (i++ % 3) * 0.25;
      this.items.push({id: `loot-${this.next++}`, resource: resource as ResourceId, amount, space, autoDelay:.35,
        x: point.x + Math.cos(angle) * radius, y: point.y, z: point.z + Math.sin(angle) * radius});
    }
  }
  spawnGear(gear: GearItem, point: LootPoint, space: SpaceId): void {
    this.items.push({...point, id: `loot-${this.next++}`, gear: {...gear}, amount: 1, space, autoDelay:.35});
  }
  step(dt:number){if(!Number.isFinite(dt)||dt<=0)return;for(const item of this.items){if(item.floatRemaining){item.floatRemaining=Math.max(0,item.floatRemaining-dt);if(!item.floatRemaining)delete item.floatRemaining;}if(item.autoDelay){item.autoDelay=Math.max(0,item.autoDelay-dt);if(!item.autoDelay)delete item.autoDelay;}}}
  nearest(point: LootPoint, space: SpaceId, reach = 2.8): GroundItem | undefined {
    let best: GroundItem | undefined, distance = reach;
    for (const item of this.items) {
      const d = Math.hypot(item.x - point.x, item.z - point.z);
      if (item.space === space && Math.abs(item.y - point.y) < 0.8 && d <= distance) {best = item; distance = d;}
    }
    return best;
  }
  remove(id: string): GroundItem | undefined {const i = this.items.findIndex(item => item.id === id); return i < 0 ? undefined : this.items.splice(i, 1)[0];}
  snapshot(): GroundItem[] {return this.items.map(item => ({...item, gear: item.gear ? {...item.gear} : undefined}));}
  restore(value: unknown, owned: readonly GearItem[]): void {
    if (!Array.isArray(value)) return;
    const ids = new Set<string>(), gearIds = new Set(owned.map(item => item.uid));
    for (const item of value.slice(0, 50000)) {
      if (!item || !/^loot-[1-9]\d*$/.test(item.id) || ids.has(item.id) || !validSpace(item.space) ||
        ![item.x, item.y, item.z].every(n => Number.isFinite(n) && Math.abs(n) <= 1e7) || !Number.isSafeInteger(item.amount) || item.amount < 1 || item.amount > 1e8) continue;
      if(item.quest&&Object.hasOwn(QUEST_ITEMS,item.quest)&&!item.resource&&!item.gear&&item.amount===1){if(this.items.some(i=>i.quest===item.quest))continue;this.items.push({id:item.id,x:item.x,y:item.y,z:item.z,space:item.space,quest:item.quest,amount:1});}
      else if (item.resource && Object.hasOwn(RESOURCES, item.resource) && !item.gear&&!item.quest) {
        this.items.push({id:item.id, x:item.x, y:item.y, z:item.z, space:item.space, ...(Number.isFinite(item.floatRemaining)&&item.floatRemaining>0?{floatRemaining:Math.min(2,item.floatRemaining)}:{}),...(item.playerDropped===true?{playerDropped:true}:{}),...(Number.isFinite(item.autoDelay)&&item.autoDelay>0?{autoDelay:Math.min(.35,item.autoDelay)}:{}), resource:item.resource, amount:item.amount});
      } else if (item.gear && !item.resource && !item.quest && item.amount === 1 && /^gear-\d+$/.test(item.gear.uid) && !gearIds.has(item.gear.uid) && Object.hasOwn(GEAR, item.gear.id) &&
        Number.isFinite(item.gear.durability) && item.gear.durability >= 0 && item.gear.durability <= GEAR[item.gear.id as keyof typeof GEAR].durability) {
        this.items.push({id:item.id, x:item.x, y:item.y, z:item.z, space:item.space, ...(Number.isFinite(item.floatRemaining)&&item.floatRemaining>0?{floatRemaining:Math.min(2,item.floatRemaining)}:{}),...(item.playerDropped===true?{playerDropped:true}:{}),...(Number.isFinite(item.autoDelay)&&item.autoDelay>0?{autoDelay:Math.min(.35,item.autoDelay)}:{}), gear:{...item.gear}, amount:1}); gearIds.add(item.gear.uid);
      } else continue;
      ids.add(item.id); this.next = Math.max(this.next, Number(item.id.slice(5)) + 1);
    }
  }
}
