import {LruMap} from './lru.ts';
import {NATURE_RULES} from './catalog-data.ts';
import {hasNaturalFooting} from './forest-placement.ts';
import {forestResource} from './forest-data.ts';
import {allowsHabitat, type HabitatSample} from './forest-ecology.ts';
import {createRng, Noise2D, smoothstep} from './noise.ts';
import type {PropKind, PropRule} from './presets';

export interface PropTerrain {
  storyVegetationAt?(x:number,z:number):number;
  biomeAt?(x:number,z:number,y?:number):{blend:Record<string,number>};
  roads?:{at(x:number,z:number):boolean};heightAt(x: number, z: number): number;
  slopeAt(x: number, z: number): number;
  habitatAt?(x:number,z:number):HabitatSample;
  watercourseAt?(x: number, z: number): {distance: number; width: number; kind: 'river' | 'stream'};
}

export interface GeneratedProp {
  id: string;
  kind: PropKind;
  x: number; y: number; z: number;
  scale: number; rotY: number; priority: number; spacing: number;
}

function hashText(text: string): number {
  let hash = 2166136261;
  for (const ch of text) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  return hash;
}

/** Independent smooth world-coordinate fields: no chunk-local reseeding or edge seams. */
export class WorldDistribution {
  private vegetation: Noise2D;
  private minerals: Noise2D;
  constructor(seed: number) {
    this.vegetation = new Noise2D(seed ^ 0x35a71f);
    this.minerals = new Noise2D(seed ^ 0x76d249);
  }
  sample(x: number, z: number): {forest: number; stone: number} {
    return {
      forest: smoothstep(0.3, 0.67, 0.5 + this.vegetation.fbm(x * 0.018 + 13.7, z * 0.018 - 9.3, 3) * 0.7),
      stone: smoothstep(0.32, 0.68, 0.5 + this.minerals.fbm(x * 0.03 - 7.9, z * 0.03 + 19.2, 3) * 0.7)
    };
  }
  labelAt(x: number, z: number): string {
    const {forest, stone} = this.sample(x, z);
    return forest > 0.62 ? 'Rừng rậm' : stone > 0.65 ? 'Vùng khoáng thạch' : 'Đồng cỏ thưa';
  }
  probability(kind: PropKind, x: number, z: number): number {
    const {forest, stone} = this.sample(x, z);
    const nature=forestResource(kind);
    if(nature){
      const species=0.5+this.vegetation.fbm(x*0.009+hashText(kind)%997,z*0.009,2)*0.8;
      const patch=smoothstep(0.32,0.62,species);
      return ((NATURE_RULES as Record<string,{rarity:string}>)[kind]?.rarity==='Hiếm'?.35:1)*(nature.mineral?0.12+stone*0.85:nature.tree?0.07+smoothstep(0.22,0.7,forest)*0.93:0.25+forest*0.5)*(0.12+patch*0.88);
    }
    if (['boulder', 'ruin_pillar', 'iron_ore', 'clay', 'pebble'].includes(kind)) return 0.12 + stone * 0.85;
    if (kind === 'mushroom' || kind === 'fallen_log' || kind === 'stump') return 0.1 + forest * 0.8;
    if (kind === 'flower_patch') return 0.75 - forest * 0.55;
    if (kind === 'blue_slime') return 0.3 + forest * 0.25;
    return 0.07 + smoothstep(0.22,0.7,forest) * 0.93;
  }
}

/** Deterministic global candidate cells, with spacing resolved across chunk borders. */
export class WorldPropGenerator {
  readonly distribution: WorldDistribution;
  private cache = new LruMap<string,GeneratedProp|null>(20000);
  private seed: number;
  private terrain: PropTerrain;
  private rules: readonly PropRule[];
  constructor(seed: number, terrain: PropTerrain, rules: readonly PropRule[]) {
    this.seed = seed;
    this.terrain = terrain;
    this.rules = rules;
    this.distribution = new WorldDistribution(seed);
  }
  private cellSize(rule: PropRule): number {
    return Math.max(rule.minSpacing, Math.sqrt(0.65 / Math.max(rule.density, 1e-8)));
  }
  private candidate(rule: PropRule, gx: number, gz: number): GeneratedProp | null {
    const id = `${rule.kind}:${gx}:${gz}`;
    const cached=this.cache.get(id);
    if(cached!==undefined)return cached;
    const rng = createRng(this.seed ^ hashText(id));
    const size = this.cellSize(rule);
    const x = (gx + 0.15 + rng() * 0.7) * size;
    const z = (gz + 0.15 + rng() * 0.7) * size;
    const chance = rng();
    const scale = rule.scaleRange[0] + (rule.scaleRange[1] - rule.scaleRange[0]) * rng();
    const rotY = rng() * Math.PI * 2;
    const nature=forestResource(rule.kind);const priority = rng()*.5+(nature?.tree?0:.5);
    let result: GeneratedProp | null = null;
    if (rule.density > 0 && Math.hypot(x, z) >= 5.5 &&
        !((Math.abs(x) < 2.2 && Math.abs(z) < 10.5) || (Math.abs(z) < 2.2 && Math.abs(x) < 10.5)) &&
        chance < this.distribution.probability(rule.kind, x, z)) {
      const y = this.terrain.heightAt(x, z);
      if(y >= rule.minHeight && y <= rule.maxHeight){
      const sample=nature?this.terrain.habitatAt?.(x,z):undefined;
      if(!nature || (sample && allowsHabitat(rule.kind,sample))){
      const blend=this.terrain.biomeAt?.(x,z,y).blend,affinity=nature?.tree?(rule.kind.includes('pine')||rule.kind.includes('cedar')?['taiga','temperate']:['temperate','wetland']):nature?.mineral?['highland','dry']:['temperate','wetland','coast'];
      const density=(blend?.temperate===undefined?1:.5+.5*Math.min(1,affinity.reduce((n,id)=>n+(blend[id]??0),0)))*(this.terrain.storyVegetationAt?.(x,z)??1);
      if (chance<density&&!this.terrain.roads?.at(x,z)&& this.terrain.slopeAt(x, z) <= rule.maxSlope) {
        result = {id, kind: rule.kind, x, y: y - 0.04, z, scale, rotY, priority,
          spacing: Math.max(rule.minSpacing, rule.colliderRadius * scale * 2)};
      }
    }
    }
    }
    if(this.cache.size>=40000){let count=0;for(const key of this.cache.keys()){this.cache.delete(key);if(++count>=2000)break;}}
    this.cache.set(id, result);
    return result;
  }
  private neighbors(rule: PropRule, x: number, z: number, radius: number): GeneratedProp[] {
    if (rule.density <= 0) return [];
    const size = this.cellSize(rule);
    const out: GeneratedProp[] = [];
    for (let gz = Math.floor((z - radius) / size); gz <= Math.floor((z + radius) / size); gz++) {
      for (let gx = Math.floor((x - radius) / size); gx <= Math.floor((x + radius) / size); gx++) {
        const candidate = this.candidate(rule, gx, gz);
        if (candidate) out.push(candidate);
      }
    }
    return out;
  }
  /** Supplementary scenery must yield to every original candidate, without changing its layout. */
  hasCandidateNear(x:number,z:number,spacing:number):boolean{
    return this.rules.some(rule=>{
      const radius=Math.max(spacing,rule.minSpacing,rule.colliderRadius*rule.scaleRange[1]*2);
      return this.neighbors(rule,x,z,radius).some(item=>Math.hypot(item.x-x,item.z-z)<Math.max(spacing,item.spacing));
    });
  }
  generateChunk(cx: number, cz: number, chunkSize: number): GeneratedProp[] {
    const minX = cx * chunkSize, minZ = cz * chunkSize;
    const out: GeneratedProp[] = [];
    for (const rule of this.rules) {
      const candidates = this.neighbors(rule, minX + chunkSize / 2, minZ + chunkSize / 2, chunkSize / 2);
      for (const item of candidates) {
        if (item.x < minX || item.x >= minX + chunkSize || item.z < minZ || item.z >= minZ + chunkSize) continue;
        let blocked = false;
        for (const otherRule of this.rules) {
          const radius = Math.max(item.spacing, otherRule.minSpacing, otherRule.colliderRadius * otherRule.scaleRange[1] * 2);
          for (const other of this.neighbors(otherRule, item.x, item.z, radius)) {
            if (other.id === item.id) continue;
            const wins = other.priority < item.priority || (other.priority === item.priority && other.id < item.id);
            if (wins && Math.hypot(other.x - item.x, other.z - item.z) < Math.max(item.spacing, other.spacing)) {
              blocked = true; break;
            }
          }
          if (blocked) break;
        }
        if (!blocked&&hasNaturalFooting(item.kind,item.x,item.z,item.scale,rule.colliderRadius,this.terrain)) out.push(item);
      }
    }
    return out;
  }
}

export function planChunkWindow(x: number, z: number, chunkSize: number, radius: number): {cx: number; cz: number; key: string}[] {
  const cx = Math.floor(x / chunkSize), cz = Math.floor(z / chunkSize);
  const chunks: {cx: number; cz: number; key: string}[] = [];
  for (let dz = -radius; dz <= radius; dz++) for (let dx = -radius; dx <= radius; dx++) {
    chunks.push({cx: cx + dx, cz: cz + dz, key: `${cx + dx},${cz + dz}`});
  }
  return chunks.sort((a, b) => {
    const distance = (c: typeof a) => (c.cx - cx) ** 2 + (c.cz - cz) ** 2;
    return distance(a) - distance(b) || a.cz - b.cz || a.cx - b.cx;
  });
}
