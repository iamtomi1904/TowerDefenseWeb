import {originVillageGroundWeight,villageEastApproachHeight} from './village-ground.ts';
import {FallsRiverLinks} from './falls-river-links.ts';
import {chapterGroundSample} from './chapter-ground.ts';
import {fallsBankStair,chapterTributary,fallsBedLevel,fallsHeadWater,fallsTerrainLevel,fallsChannel,inSilverLake,SILVER_FALLS}from './chapter-waterworks.ts';
import {RoadNetwork} from './roads.ts';
import {storyFoundations,storyVegetation,storySiteConflict,nearbyStorySites,type StoryFoundation} from './handcrafted-sites.ts';
import {profiledHeight} from './height-profile.ts';
import {LruMap} from './lru.ts';
import {TownField,type TownSite}from './settlement-layout.ts';
import {terrainFocus} from './terrain-materials.ts';
import {Hydrology} from './hydrology.ts';
import {BiomeField,BIOME_NAMES} from './biome.ts';
import {LandscapeSurface} from './landscape-surface.ts';
import * as THREE from 'three';
import {ForestEcology} from './forest-ecology.ts';
import {channelDepth,waterDepth,underwaterShade} from './water.ts';
import {createRng, Noise2D, smoothstep} from './noise.ts';
import type {TerrainPreset} from './presets';

export interface StairCell {
  gx: number;
  gz: number;
  dir: 'px' | 'nx' | 'pz' | 'nz';
  baseY: number;
  topY: number;
}

/**
 * Infinite deterministic 3D stepped-terrain field (ISO-CORE style).
 * Supports chunk-based streaming at any (gx, gz) world grid coordinate.
 */
export class TerrainField {
  readonly roads=new RoadNetwork(this);
  readonly preset: TerrainPreset;
  readonly seed: number;
  readonly towns:TownField;private noise: Noise2D;
  private climate:BiomeField;private hydrology:Hydrology;private fallsLinks: FallsRiverLinks|undefined;
  private ecology: ForestEcology;
  private surface:LandscapeSurface;
  private levelCache = new LruMap<string,number>(40000);
  private eligibilityCache=new LruMap<string,boolean>(1024);private naturalCache=new LruMap<string,number>(40000);
  private rampCache=new LruMap<string,StairCell|null>(40000);
  private stairCache = new LruMap<string,StairCell|null>(40000);
  readonly foundations: readonly StoryFoundation[];private foundationCells=new Map<string,StoryFoundation[]>();private preservedFoundationSet:ReadonlySet<StoryFoundation>;

  constructor(preset: TerrainPreset, seed: number, foundations: readonly StoryFoundation[] = []) {
    this.foundations=foundations;this.preservedFoundationSet=new Set(foundations);
    this.preset = preset;
    this.seed = seed;this.towns=new TownField(seed,site=>this.townEligible(site),preset.generationVersion!==2,preset.preservedTowns??[]);this.climate=new BiomeField(seed);this.hydrology=new Hydrology(seed);if(preset.chapterOne)this.fallsLinks=new FallsRiverLinks(this.hydrology);
    this.noise = new Noise2D(seed);
    this.ecology=new ForestEcology(seed);
    this.surface=new LandscapeSurface(seed);
    const authored=preset.chapterOne?storyFoundations(new TerrainField({...preset,chapterOne:false},seed)):[];
    // Saved homes, workshops, farms and activated portals always override authored terrain.
    for(const site of [...authored,...foundations]){const r=site.radius+(site.blend??5);for(let a=Math.floor((site.x-r)/64);a<=Math.floor((site.x+r)/64);a++)for(let b=Math.floor((site.z-r)/64);b<=Math.floor((site.z+r)/64);b++){const key=a+','+b,list=this.foundationCells.get(key)??[];list.push(site);this.foundationCells.set(key,list);}}
  }

  private nearbyFoundations(x:number,z:number){return this.foundationCells.get(Math.floor(x/64)+','+Math.floor(z/64))??[];}
  private evictCache(cache:Map<string,unknown>){let count=0;for(const key of cache.keys()){cache.delete(key);if(++count>=2000)break;}}
  vegetationAt(x:number,z:number){return this.ecology.canopyAt(x,z);}
  habitatAt(x:number,z:number){
    const water=this.watercourseAt(x,z);
    const y=this.groundHeightAt(x,z);return this.ecology.sample(x,z,y,this.slopeAt(x,z),this.waterLevelAt(x,z),water.distance-water.width,this.preset.chapterOne?this.biomeAt(x,z,y):undefined);
  }
  surfaceAt(x:number,z:number,height=this.heightAt(x,z)){
    const channel=this.watercourseAt(x,z);
    const result={...this.surface.sample(x,z,height,this.preset.waterLevel,channel.distance-channel.width)};
    const town=height>this.preset.waterLevel+.1?this.towns.near(x,z):null;
    if(town&&this.townEligible(town))result.humus=Math.max(result.humus,1-smoothstep(18,34,Math.hypot(x-town.x,z-town.z)));
    return height>=this.preset.waterLevel-1&&this.roads.at(x,z)?{...result,texture:'shore' as const,shore:.85,rock:0,humus:0}:result;
  }
  biomeAt(x:number,z:number,y=this.heightAt(x,z)){
    const sample=this.climate.sample(x,z,y);if(!this.preset.chapterOne)return sample;
    let chosen:ReturnType<typeof nearbyStorySites>[number]|undefined,weight=0;
    for(const site of nearbyStorySites(x,z)){if(!site.biome||!site.biomeRadius)continue;const w=1-smoothstep(site.biomeRadius*.7,site.biomeRadius,Math.hypot(x-site.x,z-site.z));if(w>weight){weight=w;chosen=site;}}
    if(chosen?.biome&&weight>0){
      for(const id of Object.keys(sample.blend) as (keyof typeof sample.blend)[])sample.blend[id]*=1-weight;
      sample.blend[chosen.biome]+=weight;sample.weights={...sample.blend};sample.id=(Object.keys(sample.blend) as (keyof typeof sample.blend)[]).reduce((a,b)=>sample.blend[b]>sample.blend[a]?b:a);
      const climate={temperate:[.62,.55],wetland:[.6,.9],highland:[.35,.5],taiga:[.15,.6],dry:[.85,.2],coast:[.6,.7]}[chosen.biome];sample.temp=THREE.MathUtils.lerp(sample.temp,climate[0],weight);sample.wet=THREE.MathUtils.lerp(sample.wet,climate[1],weight);
    }return sample;
  }
  storyVegetationAt(x:number,z:number){return this.preset.chapterOne?storyVegetation(x,z):1;}
  waterLevelModifier:((x:number,z:number,base:number)=>number)|undefined;
  waterLevelAt(x:number,z:number){
    const base=this.preset.waterLevel;
    const head=this.preset.chapterOne?fallsHeadWater(x,z,base,this.preset.stepHeight):undefined;
    return head??this.waterLevelModifier?.(x,z,base)??base;
  }
  waterDepthAt(x:number,z:number):number{return waterDepth(this.heightAt(x,z),this.waterLevelAt(x,z));}

  /** Continuous world-space channels, shared by terrain, ecology and water interaction. */
  watercourseAt(x: number, z: number): {distance: number; width: number; kind: 'river' | 'stream'} {
    if(this.preset.generationVersion===2){
      if(Math.hypot(x,z)<80)return {distance:1e6,width:0,kind:'river'};
      let result:{distance:number;width:number;kind:'river'|'stream'}=this.hydrology.sample(x,z);
      const c=this.preset.chapterOne?fallsChannel(x):undefined;
      const source=c?{distance:Math.abs(z-c.z),width:c.halfWidth,kind:'stream' as const}:null;
      for(const stream of [this.preset.chapterOne?chapterTributary(x,z):null,this.fallsLinks?.sample(x,z),source])if(stream&&stream.width>0&&stream.distance-stream.width<result.distance-result.width)result=stream;
      return result;
    }
    const riverX=38+Math.sin(z*0.018+0.5)*10+this.noise.sample(z*0.012,1.7)*6;
    let result: {distance:number; width:number; kind:'river'|'stream'}={distance:Math.abs(x-riverX),width:4.5+Math.sin(z*0.013)*0.8,kind:'river'};
    if(x<riverX+2 && x>-150){
      for(const branch of [-1,1]){
        const center=branch*54+Math.sin(x*0.025+branch)*8;
        const distance=Math.abs(z-center);
        const width=1.8*smoothstep(-150,-115,x);
        if(width>0&&distance-width<result.distance-result.width) result={distance,width,kind:'stream'};
      }
    }
    const network=this.hydrology.sample(x,z);if(network.width>0&&network.distance-network.width<result.distance-result.width)result=network;
    return result;
  }

  townEligible(site:TownSite):boolean{
    if(Number.isFinite(site.y))return true;
    if(this.preset.chapterOne&&site.id!=='town:origin'&&storySiteConflict(site.x,site.z))return false;
    if(this.preset.generationVersion!==2){const water=this.watercourseAt(site.x,site.z);return this.naturalHeight(site.x,site.z)>this.preset.waterLevel+.8&&water.distance>water.width+site.radius+8;}
    const key=site.x+','+site.z+','+site.radius,cached=this.eligibilityCache.get(key);if(cached!==undefined)return cached;
    const water=this.watercourseAt(site.x,site.z),h=this.naturalHeight(site.x,site.z);
    const eligible=h>this.preset.waterLevel+.8&&water.distance>water.width+14&&(site.id==='town:origin'||Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return Math.abs(this.naturalHeight(site.x+Math.cos(a)*site.radius,site.z+Math.sin(a)*site.radius)-h);}).every(d=>d<=2.6));this.eligibilityCache.set(key,eligible);return eligible;
  }
  private rawHeight(x:number,z:number):number{
    const base=this.naturalHeight(x,z);
    if(this.preset.chapterOne){const weight=originVillageGroundWeight(x,z);if(weight>0){const step=this.preset.stepHeight,level=Math.round(Math.max(this.naturalHeight(-80,0),this.preset.waterLevel+1.6)/step)*step;let height=villageEastApproachHeight(x,z,level,step)??THREE.MathUtils.lerp(base,level,weight);for(const site of this.nearbyFoundations(x,z))if(this.preservedFoundationSet.has(site)){const distance=Math.hypot(x-site.x,z-site.z),blend=site.blend??5;if(distance<site.radius+blend)height=THREE.MathUtils.lerp(site.y,height,smoothstep(site.radius,site.radius+blend,distance));}return height;}}if(!this.preset.forestLandscape||this.preset.generationVersion===2&&Math.hypot(x,z)<45)return base;
    const site=this.towns.near(x,z);if(!site||!this.townEligible(site)||this.nearbyFoundations(x,z).some(f=>Math.hypot(f.x-x,f.z-z)<f.radius+5))return base;
    const y=site.y??this.naturalHeight(site.x,site.z),d=Math.hypot(x-site.x,z-site.z);const flattened=THREE.MathUtils.lerp(y,base,smoothstep(site.radius,site.radius+10,d));return this.preset.generationVersion===2?THREE.MathUtils.lerp(base,flattened,smoothstep(45,60,Math.hypot(x,z))):flattened;
  }
  private naturalHeight(x:number,z:number):number{const key=x+','+z,cached=this.naturalCache.get(key);if(cached!==undefined)return cached;const y=this.computeNaturalHeight(x,z);this.naturalCache.set(key,y);return y;}
  private computeNaturalHeight(x: number, z: number): number {
    const p = this.preset;
    if(p.forestLandscape){
      const distance=Math.hypot(x,z), blend=smoothstep(22,65,distance);
      let height:number;
      if(p.generationVersion===2)height=THREE.MathUtils.lerp(p.spawnHeight,profiledHeight(this.noise,x,z,p.stepHeight),smoothstep(45,100,distance));
      else{
        const warpX=x+this.noise.sample(x*0.006+51,z*0.006)*23;
        const warpZ=z+this.noise.sample(x*0.006,z*0.006-39)*23;
        const broad=this.noise.fbm(warpX*0.005+31,warpZ*0.005-17,3)*0.5+0.5;
        const foothills=smoothstep(0.3,0.57,broad)*3;
        const mountains=smoothstep(0.52,0.76,broad)*9+foothills+this.noise.ridge(warpX*0.012,warpZ*0.012,3)*1.8;
        const detail=this.noise.fbm(x*0.035,z*0.035,3)*1.1;
        height=THREE.MathUtils.lerp(p.spawnHeight,0.6+mountains+detail,blend);
      }
      const channel=this.watercourseAt(x,z);
      const bank=smoothstep(channel.width,channel.width+9,channel.distance);
      if(distance>24){
        let depth=channelDepth(channel.distance,channel.width,channel.kind,this.noise.sample(x*0.025,z*0.025)*0.4);if(p.generationVersion===2){const bar=smoothstep(.12,.28,this.noise.sample(x*.018+83,z*.018-57));depth=THREE.MathUtils.lerp(depth,.35,bar); }
        height=THREE.MathUtils.lerp(p.waterLevel-depth,height,bank);
      }
      for(const site of this.nearbyFoundations(x,z)){
        const d=Math.hypot(x-site.x,z-site.z);
        const blend=site.blend??5;if(d<site.radius+blend)height=THREE.MathUtils.lerp(site.y,height,smoothstep(site.radius,site.radius+blend,d));
      }
      return height;
    }
    const nx = x * p.noiseScale;
    const nz = z * p.noiseScale;

    const baseFbm = this.noise.fbm(nx, nz, p.octaves, 2.05, 0.5);
    const ridge = this.noise.ridge(nx * 0.85, nz * 0.85, 3);
    const blended = (baseFbm * 0.5 + 0.5) * (1 - p.ridgeWeight) + ridge * p.ridgeWeight;

    let h = (blended - 0.42) * p.maxHeight;

    // Flatten spawn plaza around (0, 0)
    const distCenter = Math.hypot(x, z);
    const flatBlend = 1 - smoothstep(p.spawnFlatRadius * 0.55, p.spawnFlatRadius * 1.2, distCenter);
    h = THREE.MathUtils.lerp(h, p.spawnHeight, flatBlend);

    // Winding sunken river channels
    if (p.hasRiver) {
      const riverCenterX = 20 + Math.sin(z * 0.08 + 0.5) * 6.5 + this.noise.sample(z * 0.04, 1.7) * 4.0;
      const distRiver = Math.abs(x - riverCenterX);
      if (distRiver < 3.6 && distCenter > p.spawnFlatRadius * 0.7) {
        return p.waterLevel - 0.65;
      }
    }

    return h;
  }

  worldToGrid(x: number, z: number): {gx: number; gz: number; fx: number; fz: number} {
    const ts = this.preset.tileSize;
    const gxFloat = x / ts;
    const gzFloat = z / ts;
    const gx = Math.floor(gxFloat);
    const gz = Math.floor(gzFloat);
    return {gx, gz, fx: gxFloat - gx, fz: gzFloat - gz};
  }

  levelAtGrid(gx: number, gz: number): number {
    const key = `${gx},${gz}`;
    const cached = this.levelCache.get(key);
    if (cached !== undefined) return cached;

    const ts = this.preset.tileSize;
    const wx = (gx + 0.5) * ts;
    const wz = (gz + 0.5) * ts;
    const {waterLevel,stepHeight}=this.preset;
    const rawLevel=Math.round(this.rawHeight(wx,wz)/stepHeight);
    let lvl=this.preset.chapterOne?(fallsTerrainLevel(wx,wz,rawLevel,waterLevel,stepHeight)??rawLevel):rawLevel;
    if(this.fallsLinks)lvl=this.fallsLinks.terrainLevel(wx,wz,lvl,waterLevel,stepHeight);
    this.levelCache.set(key, lvl);
    return lvl;
  }

  stairAtGrid(gx: number, gz: number): StairCell | null {
    // Constructed steps belong to the crystal plaza, never random wilderness cells.
    const px=(gx+0.5)*this.preset.tileSize,pz=(gz+0.5)*this.preset.tileSize;
    if(Math.hypot(px,pz)>this.preset.spawnFlatRadius*1.2)return null;
    // Null stair results are cached too; keep long exploration sessions bounded.

    const key = `${gx},${gz}`;
    if (this.stairCache.has(key)) return this.stairCache.get(key)!;

    const sh = this.preset.stepHeight;
    const lvl = this.levelAtGrid(gx, gz);
    if (lvl * sh < this.preset.waterLevel + 0.05) {
      this.stairCache.set(key, null);
      return null;
    }

    const wx = (gx + 0.5) * this.preset.tileSize;
    const wz = (gz + 0.5) * this.preset.tileSize;
    if (Math.hypot(wx, wz) < this.preset.spawnFlatRadius * 0.65) {
      this.stairCache.set(key, null);
      return null;
    }

    // Deterministic hash per cell
    const hash = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233 + this.seed) * 43758.5453) % 1;
    if (hash > 0.18) {
      this.stairCache.set(key, null);
      return null;
    }

    const dirs: {dx: number; dz: number; dir: StairCell['dir']}[] = [
      {dx: 1, dz: 0, dir: 'px'},
      {dx: -1, dz: 0, dir: 'nx'},
      {dx: 0, dz: 1, dir: 'pz'},
      {dx: 0, dz: -1, dir: 'nz'}
    ];

    for (const d of dirs) {
      const upLvl = this.levelAtGrid(gx + d.dx, gz + d.dz);
      const backLvl = this.levelAtGrid(gx - d.dx, gz - d.dz);
      if (upLvl === lvl + 1 && backLvl === lvl) {
        const cell: StairCell = {
          gx,
          gz,
          dir: d.dir,
          baseY: lvl * sh,
          topY: upLvl * sh
        };
        if (this.stairCache.size > 40000) this.evictCache(this.stairCache);
        this.stairCache.set(key, cell);
        return cell;
      }
    }

    this.stairCache.set(key, null);
    return null;
  }

  /** Soil ramps join a broad one-level rise; constructed stairs remain confined to the plaza. */
  naturalRampAtGrid(gx:number,gz:number):StairCell|null {
    if(this.preset.chapterOne){const bank=fallsBankStair(gx,gz,this.preset.tileSize,this.preset.waterLevel,this.preset.stepHeight);if(bank)return bank;}
    if(!this.preset.forestLandscape||this.preset.generationVersion!==2)return null;const key=gx+','+gz;if(this.rampCache.has(key))return this.rampCache.get(key)!;
    const ts=this.preset.tileSize,x=(gx+.5)*ts,z=(gz+.5)*ts,lvl=this.levelAtGrid(gx,gz),sh=this.preset.stepHeight;
    if(Math.hypot(x,z)<60||lvl*sh<=this.preset.waterLevel+.1||this.preset.chapterOne&&fallsBedLevel(x,z,this.preset.waterLevel,sh)!==undefined||this.towns.near(x,z)||this.nearbyFoundations(x,z).some(f=>Math.hypot(x-f.x,z-f.z)<f.radius+6)){this.rampCache.set(key,null);return null;}
    for(const [a,b,dir]of [[1,0,'px'],[-1,0,'nx'],[0,1,'pz'],[0,-1,'nz']] as const){
      if(this.levelAtGrid(gx+a,gz+b)!==lvl+1||this.levelAtGrid(gx-a,gz-b)!==lvl||this.levelAtGrid(gx+2*a,gz+2*b)!==lvl+1)continue;
      if([-1,1].some(side=>this.levelAtGrid(gx-b*side,gz+a*side)!==lvl||this.levelAtGrid(gx+a-b*side,gz+b+a*side)!==lvl+1))continue;
      if(Math.abs(this.naturalHeight(x+a*ts,z+b*ts)-this.naturalHeight(x,z))>sh)continue;
      const ramp={gx,gz,dir,baseY:lvl*sh,topY:(lvl+1)*sh};this.rampCache.set(key,ramp);return ramp;
    }
    this.rampCache.set(key,null);return null;
  }
  roadHeightAt(x:number,z:number){const {gx,gz}=this.worldToGrid(x,z);return this.levelAtGrid(gx,gz)*this.preset.stepHeight;}
  platformHeightAt:((x:number,z:number,base:number)=>number|undefined)|undefined;
  heightAt(x: number, z: number): number {const base=this.groundHeightAt(x,z);return this.platformHeightAt?.(x,z,base)??base;}
  groundHeightAt(x:number,z:number):number{
    const {gx, gz, fx, fz} = this.worldToGrid(x, z);
    const stair = this.stairAtGrid(gx, gz)??this.naturalRampAtGrid(gx,gz);
    if (stair) {
      let t = 0;
      if (stair.dir === 'px') t = fx;
      else if (stair.dir === 'nx') t = 1 - fx;
      else if (stair.dir === 'pz') t = fz;
      else t = 1 - fz;
      return THREE.MathUtils.lerp(stair.baseY, stair.topY, THREE.MathUtils.clamp(t, 0, 1));
    }
    return this.levelAtGrid(gx, gz) * this.preset.stepHeight;
  }

  slopeAt(x: number, z: number): number {
    const {gx, gz} = this.worldToGrid(x, z);
    if (this.stairAtGrid(gx, gz)) return 0.25;if(this.naturalRampAtGrid(gx,gz))return this.preset.stepHeight/this.preset.tileSize;
    const c = this.levelAtGrid(gx, gz);
    const maxDiff = Math.max(
      Math.abs(c - this.levelAtGrid(gx + 1, gz)),
      Math.abs(c - this.levelAtGrid(gx - 1, gz)),
      Math.abs(c - this.levelAtGrid(gx, gz + 1)),
      Math.abs(c - this.levelAtGrid(gx, gz - 1))
    );
    return maxDiff * this.preset.stepHeight / this.preset.tileSize;
  }

  biomeLabelAt(x: number, z: number): string {
    if(this.preset.chapterOne&&inSilverLake(x,z,1.2))return 'Hồ Bạc · Thượng nguồn Thác Tơ Bạc';
    const h = this.heightAt(x, z);
    if(this.preset.forestLandscape){
      if(Math.hypot(x,z)<22)return 'Trại Rừng Khởi Nguyên';
      const channel=this.watercourseAt(x,z);
      if(h<this.preset.waterLevel+0.1)return channel.kind==='river'?'Sông Nguyên Lâm':'Suối Khe Rừng';
      if(channel.distance<channel.width+8)return 'Bờ sông · rừng ẩm';
      if(h>7)return 'Dãy núi Nguyên Lâm';
      return BIOME_NAMES[this.biomeAt(x,z).id];
    }
    if (Math.hypot(x, z) < this.preset.spawnFlatRadius * 0.65) return 'Quảng Trường Pha Lê';
    if (h < this.preset.waterLevel - 0.1) return 'Sông Xanh';
    if (h > this.preset.maxHeight * 0.52) return 'Đồi Cao';
    return 'Thảo Nguyên Vô Tận';
  }
}

/** Sixteen coordinated grass tiles; atlas selection is hashed in world coordinates. */
export function createIsoGrassTopTexture(natural = false): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let tile = 0; tile < 16; tile++) {
    const ox = (tile % 4) * 32, oy = Math.floor(tile / 4) * 32;
    const rng = createRng(1481 + tile * 719);
    g.fillStyle = '#ffffff'; g.fillRect(ox, oy, 32, 32);
    g.strokeStyle = 'rgba(20,40,25,0.19)'; g.lineWidth = 1;
    if(!natural)g.strokeRect(ox + 0.5, oy + 0.5, 31, 31);
    g.fillStyle = 'rgba(34,62,30,0.07)';
    for (let i = 0; i < (natural?1:5); i++) g.fillRect(ox + 3 + Math.floor(rng() * 23), oy + 3 + Math.floor(rng() * 23), 3, 2);
    if(natural&&tile>=8){
      for(let i=0;i<7;i++){
        const x=ox+Math.floor(rng()*31),y=oy+Math.floor(rng()*31);
        g.fillStyle=i%3===0?'rgba(255,255,240,0.24)':'rgba(35,32,24,0.13)';
        g.fillRect(x,y,tile>=12?2:1,1);
      }
      if(tile>=12){g.fillStyle='rgba(40,39,33,0.18)';g.fillRect(ox+8,oy+10,5,1);g.fillRect(ox+20,oy+23,4,1);}
      continue;
    }
    const tufts = natural?tile%2:tile%5;
    for (let i = 0; i < tufts; i++) {
      const x = ox + 5 + Math.floor(rng() * 22), y = oy + 8 + Math.floor(rng() * 18);
      g.fillStyle = 'rgba(31,70,28,0.34)';
      g.fillRect(x, y - 3, 1, 4); g.fillRect(x - 2, y - 2, 1, 2); g.fillRect(x + 2, y - 2, 1, 2);
      g.fillStyle = 'rgba(241,255,179,0.48)'; g.fillRect(x + 1, y - 4, 1, 3);
    }
    if (tile === 3 || tile === 11) {
      g.fillStyle = '#e9e4a5'; g.fillRect(ox + 12, oy + 13, 2, 2);
      g.fillStyle = '#a7c781'; g.fillRect(ox + 12, oy + 15, 1, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStoneTopTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e5e6df'; g.fillRect(0, 0, 32, 32);
  for (const [x, y, w, h] of [[1, 1, 14, 14], [17, 1, 14, 14], [1, 17, 14, 14], [17, 17, 14, 14]]) {
    g.fillStyle = '#faf9ef'; g.fillRect(x, y, w, h);
    g.fillStyle = '#d3d5cc'; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x + w - 1, y, 1, h);
    g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 1, w - 3, 1);
  }
  g.fillStyle = '#c5cdbb'; g.fillRect(2, 14, 3, 1); g.fillRect(25, 30, 4, 1);
  g.fillStyle = '#b8beb3'; g.fillRect(10, 8, 2, 1); g.fillRect(22, 23, 3, 1);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createIsoCliffTexture(natural=false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = '#dedede';
  g.fillRect(0, 0, 16, 16);

  g.fillStyle = 'rgba(0, 0, 0, 0.28)';
  g.fillRect(0, 0, 16, 3);
  g.fillStyle = 'rgba(0, 0, 0, 0.14)';
  g.fillRect(2, 6, 5, 2);
  g.fillRect(9, 10, 5, 2);
  g.fillStyle = 'rgba(225, 252, 255, 0.78)';
  g.fillRect(0, 14, 16, 2);

  if(natural){
    g.fillStyle='#dedbd2';g.fillRect(0,0,16,16);
    const rng=createRng(8713);
    for(let i=0;i<9;i++){
      g.fillStyle=i%3?'rgba(40,35,29,0.10)':'rgba(255,250,224,0.17)';
      g.fillRect(Math.floor(rng()*16),Math.floor(rng()*16),2+Math.floor(rng()*3),1);
    }
    g.fillStyle='rgba(50,42,32,0.16)';g.fillRect(2,5,5,1);g.fillRect(7,6,2,1);g.fillRect(10,12,4,1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWaterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 32, 32);

  g.fillStyle = 'rgba(180, 245, 255, 0.55)';
  g.fillRect(4, 6, 8, 2);
  g.fillRect(18, 14, 9, 2);
  g.fillRect(8, 24, 7, 2);
  g.fillStyle = 'rgba(0, 80, 130, 0.18)';
  g.fillRect(14, 4, 5, 2);
  g.fillRect(2, 18, 6, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(34, 34);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Builds a single 16x16 stepped-terrain chunk at chunk coordinates (cx, cz). */
export function buildChunkTerrainMesh(
  field: TerrainField,
  cx: number,
  cz: number,
  chunkCols: number,
  topMat: THREE.Material,
  sideMat: THREE.Material,
  stairMat: THREE.Material
): THREE.Group {
  const p = field.preset;
  const ts = p.tileSize;
  const sh = p.stepHeight;
  const group = new THREE.Group();

  const cDeep = new THREE.Color(p.forestLandscape ? '#467f99' : p.palette.deepWater);
  const cSand = new THREE.Color(p.forestLandscape ? '#e4d18c' : p.palette.shallowSand);
  const cBed = new THREE.Color(p.forestLandscape ? '#91bcc9' : p.palette.shallowSand);
  const cGrassLow = new THREE.Color(p.palette.grassLow);
  const cGrassHigh = new THREE.Color(p.palette.grassHigh);
  const cCliff = new THREE.Color(p.palette.cliffRock);
  const cPeak = new THREE.Color(p.palette.peakSnow);
  const cHumus=new THREE.Color('#baa172'),cShore=new THREE.Color('#dfc781'),cWet=new THREE.Color('#9c9072'),cRock=new THREE.Color('#9b9c8c');
  const cSnow=new THREE.Color('#dfe9ee'),cDry=new THREE.Color('#bfa56a'),cBog=new THREE.Color('#7e9272');const surfaceColor=new THREE.Color();
  const landscapeColor=(x:number,z:number,y:number,out:THREE.Color)=>{
    const mask=field.surfaceAt(x,z,y);
    out.copy(cGrassLow).lerp(cGrassHigh,smoothstep(1,8,y));

    const b=field.biomeAt(x,z,y),w=b.blend;
    out.setRGB(out.r*w.temperate+cSnow.r*w.taiga+cDry.r*w.dry+cBog.r*w.wetland+cRock.r*w.highland+cSand.r*w.coast,out.g*w.temperate+cSnow.g*w.taiga+cDry.g*w.dry+cBog.g*w.wetland+cRock.g*w.highland+cSand.g*w.coast,out.b*w.temperate+cSnow.b*w.taiga+cDry.b*w.dry+cBog.b*w.wetland+cRock.b*w.highland+cSand.b*w.coast);
    out.lerp(cHumus,smoothstep(.35,.75,mask.humus)*.95*(1-w.taiga)).lerp(cShore,mask.shore*.94).lerp(cWet,mask.wet*.22).lerp(cRock,mask.rock);
    return out.offsetHSL(0,0,mask.variation);
  };
  const stoneTileA = new THREE.Color('#c9c2ae');
  const stoneTileB = new THREE.Color('#bdbba7');

  const plazaPos: number[] = [], plazaNorm: number[] = [], plazaUv: number[] = [], plazaCol: number[] = [], plazaIdx: number[] = [];
  const topPos: number[] = [];
  const topNorm: number[] = [];
  const topUv: number[] = [];
  const topCol: number[] = [];
  const topIdx: number[] = [];
  const surfaceUV:number[]=[],surfaceMix:number[]=[],surfaceTile:number[]=[],surfaceTint:number[]=[],surfaceBlend:number[]=[],cliffDepth:number[]=[];

  const sidePos: number[] = [];
  const sideNorm: number[] = [];
  const sideUv: number[] = [];
  const sideCol: number[] = [];
  const sideIdx: number[] = [];

  const pushQuad = (
    posArr: number[],
    normArr: number[],
    uvArr: number[],
    colArr: number[],
    idxArr: number[],
    v0: [number, number, number],
    v1: [number, number, number],
    v2: [number, number, number],
    v3: [number, number, number],
    n: [number, number, number],
    color: THREE.Color,
    uRepeat = 1,
    vRepeat = 1
  ) => {
    const base = posArr.length / 3;
    posArr.push(...v0, ...v1, ...v2, ...v3);
    for (let k = 0; k < 4; k++) {
      normArr.push(...n);
      colArr.push(color.r, color.g, color.b);
    }
    if(p.forestLandscape&&posArr===sidePos){
      const verts=[v0,v1,v2,v3];
      const topY=Math.max(v0[1],v1[1],v2[1],v3[1]);
      for(const vertex of verts)cliffDepth.push(topY-vertex[1]);
      for(let k=0;k<4;k++){
        const vertex=verts[k],isTop=k>=2;
        surfaceColor.copy(color).lerp(cHumus,isTop?0.30:0.04).multiplyScalar(isTop?0.97:0.72);
        if(vertex[1]<p.waterLevel)surfaceColor.lerp(cDeep,underwaterShade(p.waterLevel-vertex[1])*0.65);
        const at=colArr.length-12+k*3;colArr[at]=surfaceColor.r;colArr[at+1]=surfaceColor.g;colArr[at+2]=surfaceColor.b;
      }
    }
    uvArr.push(0, 0, uRepeat, 0, uRepeat, vRepeat, 0, vRepeat);
    idxArr.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  const tmp = new THREE.Color();
  const sideBaseCol = new THREE.Color(cCliff);
  const stairsInChunk: StairCell[] = [];

  const startGx = cx * chunkCols;
  const startGz = cz * chunkCols;

  for (let lz = 0; lz < chunkCols; lz++) {
    for (let lx = 0; lx < chunkCols; lx++) {
      const gx = startGx + lx;
      const gz = startGz + lz;
      const lvl = field.levelAtGrid(gx, gz);
      const yTop = lvl * sh;
      const x0 = gx * ts;
      const x1 = x0 + ts;
      const z0 = gz * ts;
      const z1 = z0 + ts;
      const wx = x0 + ts * 0.5;
      const wz = z0 + ts * 0.5;

      const ramp=field.naturalRampAtGrid(gx,gz);
      const rampHeight=(x:number,z:number)=>{if(!ramp)return yTop;const t=ramp.dir==='px'?(x-x0)/ts:ramp.dir==='nx'?(x1-x)/ts:ramp.dir==='pz'?(z-z0)/ts:(z1-z)/ts;return ramp.baseY+(ramp.topY-ramp.baseY)*t;};
      const stair = field.stairAtGrid(gx, gz);
      if (stair) stairsInChunk.push(stair);

      const isCrossPlaza =
        (Math.abs(wx) <= 3.2 && Math.abs(wz) <= 3.2) ||
        (Math.abs(wx) <= 1.5 && Math.abs(wz) <= 9.5) ||
        (Math.abs(wz) <= 1.5 && Math.abs(wx) <= 9.5);

      const paved = isCrossPlaza && Math.abs(yTop - p.spawnHeight) < 0.2;
      if (yTop < p.waterLevel - 0.1) {
        const depth=p.waterLevel-yTop;
        tmp.copy(cBed).lerp(cDeep,underwaterShade(depth));
      } else if(p.forestLandscape && Math.hypot(wx,wz)>24 && field.watercourseAt(wx,wz).distance<field.watercourseAt(wx,wz).width+3){
        tmp.copy(cSand).lerp(cGrassLow,0.25);
      } else if (paved) {
        tmp.copy((gx + gz) % 2 === 0 ? stoneTileA : stoneTileB);
      } else if (yTop > p.maxHeight * 0.58) {
        tmp.copy(cPeak);
      } else {
        const elevT = smoothstep(p.waterLevel, p.maxHeight * 0.55, yTop);
        tmp.copy(cGrassLow).lerp(cGrassHigh, elevT);
        const variation = ((Math.imul(gx, 73856093) ^ Math.imul(gz, 19349663) ^ field.seed) >>> 0) % 101 / 100;
        tmp.offsetHSL((variation - 0.5) * 0.012, 0, (variation - 0.5) * 0.045);

      }

      pushQuad(
        paved ? plazaPos : topPos, paved ? plazaNorm : topNorm, paved ? plazaUv : topUv,
        paved ? plazaCol : topCol, paved ? plazaIdx : topIdx,
        [x0, rampHeight(x0,z1), z1], [x1, rampHeight(x1,z1), z1], [x1, rampHeight(x1,z0), z0], [x0, rampHeight(x0,z0), z0],
        ramp?new THREE.Vector3(ramp.dir==='px'?-sh/ts:ramp.dir==='nx'?sh/ts:0,1,ramp.dir==='pz'?-sh/ts:ramp.dir==='nz'?sh/ts:0).normalize().toArray() as [number,number,number]:[0, 1, 0], tmp, paved ? 1 : 0.25, paved ? 1 : 0.25
      );
      if(p.forestLandscape&&!paved){
        const ground=chapterGroundSample(field,wx,wz,yTop,p.waterLevel),groundFamily=ground.family;
        const vertices=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],uvs=[[0,0],[1,0],[1,1],[0,1]];
        const tile=(Math.imul(gx,374761393)^Math.imul(gz,668265263)^field.seed)>>>0;
        for(let i=0;i<4;i++){
          const mask=field.surfaceAt(vertices[i][0],vertices[i][1],yTop);
          surfaceUV.push(...uvs[i]);surfaceMix.push(yTop<p.waterLevel-0.1?1:mask.shore,yTop<p.waterLevel-0.1?0:mask.rock);surfaceTile.push(tile%8+groundFamily*8);surfaceBlend.push(ground.blend);surfaceTint.push(...(ground.tint??[1,1,1]));
        }
      }
      if(p.forestLandscape&&!paved&&yTop>=p.waterLevel-0.1){
        const vertices=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];
        for(let i=0;i<4;i++){
          landscapeColor(vertices[i][0],vertices[i][1],yTop,surfaceColor);
          const vx=Math.round(vertices[i][0]/ts),vz=Math.round(vertices[i][1]/ts);let occlusion=0;for(const dx of [-1,0])for(const dz of [-1,0])if(field.levelAtGrid(vx+dx,vz+dz)>lvl)occlusion++;surfaceColor.multiplyScalar(1-occlusion*.075);
          const at=topCol.length-12+i*3;topCol[at]=surfaceColor.r;topCol[at+1]=surfaceColor.g;topCol[at+2]=surfaceColor.b;
        }
      }
      if (!paved) {
        const tileHash = (Math.imul(gx, 374761393) ^ Math.imul(gz, 668265263) ^ field.seed) >>> 0;
        let tile=tileHash%16;
        if(p.forestLandscape){
          const kind=field.surfaceAt(wx,wz,yTop).texture;
          tile=yTop<p.waterLevel-0.1||kind==='shore'?8+tileHash%4:kind==='rock'?12+tileHash%4:tileHash%8;
        }
        const u = (tile % 4) / 4, v = Math.floor(tile/4) / 4;
        for (let i = topUv.length - 8; i < topUv.length; i += 2) {topUv[i] += u; topUv[i + 1] += v;}
      }

      if(p.forestLandscape&&p.generationVersion===2){
        const own=(x:number,z:number)=>rampHeight(x,z),epsilon=.0001;
        for(const [ax,az,bx,bz,nx,nz]of [[x1,z1,x1,z0,1,0],[x0,z0,x0,z1,-1,0],[x0,z1,x1,z1,0,1],[x1,z0,x0,z0,0,-1]]){
          const aTop=own(ax,az),bTop=own(bx,bz);
          // Sample just across the edge (the tangent offset keeps corner ownership stable).
          const neighbourA=field.heightAt(ax+nx*.002+(nx===0?(x0+x1-2*ax)*epsilon:0),az+nz*.002+(nz===0?(z0+z1-2*az)*epsilon:0));
          const neighbourB=field.heightAt(bx+nx*.002+(nx===0?(x0+x1-2*bx)*epsilon:0),bz+nz*.002+(nz===0?(z0+z1-2*bz)*epsilon:0));
          const ya=Math.min(aTop,neighbourA),yb=Math.min(bTop,neighbourB);if(aTop-ya<.001&&bTop-yb<.001)continue;
          pushQuad(sidePos,sideNorm,sideUv,sideCol,sideIdx,[ax,ya,az],[bx,yb,bz],[bx,bTop,bz],[ax,aTop,az],[nx,0,nz],Math.min(ya,yb)<p.waterLevel?cBed:sideBaseCol,1,Math.max(1,(Math.max(aTop,bTop)-Math.min(ya,yb))/sh));
        }
      }else{
      const nRight = field.levelAtGrid(gx + 1, gz);
      if (nRight < lvl) {
        const yBot = nRight * sh;
        pushQuad(
          sidePos, sideNorm, sideUv, sideCol, sideIdx,
          [x1, yBot, z1], [x1, yBot, z0], [x1, yTop, z0], [x1, yTop, z1],
          [1, 0, 0], yBot < p.waterLevel ? cBed : sideBaseCol, 1, Math.max(1, lvl - nRight)
        );
      }

      const nLeft = field.levelAtGrid(gx - 1, gz);
      if (nLeft < lvl) {
        const yBot = nLeft * sh;
        pushQuad(
          sidePos, sideNorm, sideUv, sideCol, sideIdx,
          [x0, yBot, z0], [x0, yBot, z1], [x0, yTop, z1], [x0, yTop, z0],
          [-1, 0, 0], yBot < p.waterLevel ? cBed : sideBaseCol, 1, Math.max(1, lvl - nLeft)
        );
      }

      const nFront = field.levelAtGrid(gx, gz + 1);
      if (nFront < lvl) {
        const yBot = nFront * sh;
        pushQuad(
          sidePos, sideNorm, sideUv, sideCol, sideIdx,
          [x0, yBot, z1], [x1, yBot, z1], [x1, yTop, z1], [x0, yTop, z1],
          [0, 0, 1], yBot < p.waterLevel ? cBed : sideBaseCol, 1, Math.max(1, lvl - nFront)
        );
      }

      const nBack = field.levelAtGrid(gx, gz - 1);
      if (nBack < lvl) {
        const yBot = nBack * sh;
        pushQuad(
          sidePos, sideNorm, sideUv, sideCol, sideIdx,
          [x1, yBot, z0], [x0, yBot, z0], [x0, yTop, z0], [x1, yTop, z0],
          [0, 0, -1], yBot < p.waterLevel ? cBed : sideBaseCol, 1, Math.max(1, lvl - nBack)
        );
      }
      }
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
  topGeo.setAttribute('normal', new THREE.Float32BufferAttribute(topNorm, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUv, 2));
  topGeo.setAttribute('color', new THREE.Float32BufferAttribute(topCol, 3));
  if(p.forestLandscape){
    topGeo.setAttribute('surfaceUV',new THREE.Float32BufferAttribute(surfaceUV,2));
    topGeo.setAttribute('surfaceMix',new THREE.Float32BufferAttribute(surfaceMix,2));
    topGeo.setAttribute('surfaceTile',new THREE.Float32BufferAttribute(surfaceTile,1));
    topGeo.setAttribute('surfaceTint',new THREE.Float32BufferAttribute(surfaceTint,3));
    topGeo.setAttribute('surfaceBlend',new THREE.Float32BufferAttribute(surfaceBlend,1));
  }
  topGeo.setIndex(topIdx);
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.receiveShadow = true;
  if(p.forestLandscape&&!topMat.userData.focusApplied){terrainFocus(topMat);topMat.userData.focusApplied=true;}
  topMesh.castShadow = true;
  group.add(topMesh);

  if (plazaPos.length) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(plazaPos, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(plazaNorm, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(plazaUv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(plazaCol, 3));
    geometry.setIndex(plazaIdx);
    const mesh = new THREE.Mesh(geometry, stairMat);
    mesh.receiveShadow = true; mesh.castShadow = true;
    group.add(mesh);
  }

  if (sidePos.length > 0) {
    const sideGeo = new THREE.BufferGeometry();
    sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(sidePos, 3));
    sideGeo.setAttribute('normal', new THREE.Float32BufferAttribute(sideNorm, 3));
    sideGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sideUv, 2));
    sideGeo.setAttribute('color', new THREE.Float32BufferAttribute(sideCol, 3));
    if(p.forestLandscape)sideGeo.setAttribute('cliffDepth',new THREE.Float32BufferAttribute(cliffDepth,1));
    sideGeo.setIndex(sideIdx);
    if(p.forestLandscape&&!sideMat.userData.focusApplied){terrainFocus(sideMat);sideMat.userData.focusApplied=true;}
    const sideMesh = new THREE.Mesh(sideGeo, sideMat);
    sideMesh.receiveShadow = true;
    sideMesh.castShadow = true;
    group.add(sideMesh);
  }

  if (stairsInChunk.length > 0) {
    const stepCount = 4;
    const stepGeo = new THREE.BoxGeometry(ts * 0.92, sh / stepCount, ts / stepCount);
    stepGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(stepGeo.attributes.position.count * 3).fill(1), 3));
    const stairInst = new THREE.InstancedMesh(stepGeo, stairMat, stairsInChunk.length * stepCount);
    stairInst.castShadow = true;
    stairInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const st of stairsInChunk) {
      const stX = (st.gx + 0.5) * ts;
      const stZ = (st.gz + 0.5) * ts;
      for (let i = 0; i < stepCount; i++) {
        const frac = (i + 0.5) / stepCount - 0.5;
        const sy = st.baseY + ((i + 0.5) / stepCount) * sh;
        let sx = stX;
        let sz = stZ;
        let rotY = 0;
        if (st.dir === 'px') { sx += frac * ts; rotY = Math.PI / 2; }
        else if (st.dir === 'nx') { sx -= frac * ts; rotY = Math.PI / 2; }
        else if (st.dir === 'pz') { sz += frac * ts; rotY = 0; }
        else { sz -= frac * ts; rotY = 0; }
        dummy.position.set(sx, sy, sz);
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        stairInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    stairInst.instanceMatrix.needsUpdate = true;
    group.add(stairInst);
  }

  return group;
}

export interface MonumentObjects {
  group: THREE.Group;
  crystalMesh: THREE.Mesh;
  crystalCapMesh: THREE.Mesh;
  crystalLight: THREE.PointLight;
  crystalGlow: THREE.Sprite;
}

export function buildCenterMonument(field: TerrainField): MonumentObjects {
  const plazaY = field.heightAt(0, 0);
  const group = new THREE.Group();
  group.position.set(0, plazaY, 0);

  const pedMat = new THREE.MeshStandardMaterial({color: '#d9cfc7', roughness: 0.82, flatShading: true});
  const pedDarkMat = new THREE.MeshStandardMaterial({color: '#9e928a', roughness: 0.86, flatShading: true});

  const pedStep1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.35, 2.3), pedDarkMat);
  pedStep1.position.y = 0.175;
  pedStep1.castShadow = true;
  pedStep1.receiveShadow = true;
  group.add(pedStep1);

  const pedStep2 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.38, 1.55), pedMat);
  pedStep2.position.y = 0.54;
  pedStep2.castShadow = true;
  pedStep2.receiveShadow = true;
  group.add(pedStep2);

  const crystalGeo = new THREE.OctahedronGeometry(0.55, 0);
  const crystalMesh = new THREE.Mesh(
    crystalGeo,
    new THREE.MeshStandardMaterial({
      color: '#ff9d2e',
      emissive: '#ff7b00',
      emissiveIntensity: 0.85,
      roughness: 0.2,
      flatShading: true
    })
  );
  crystalMesh.scale.set(0.75, 1.45, 0.75);
  crystalMesh.position.y = 1.65;
  crystalMesh.castShadow = true;
  const crystalOutline = new THREE.Mesh(
    crystalGeo,
    new THREE.MeshBasicMaterial({color: '#291506', side: THREE.BackSide})
  );
  crystalOutline.scale.setScalar(1.1);
  crystalMesh.add(crystalOutline);
  group.add(crystalMesh);

  const capGeo = new THREE.DodecahedronGeometry(0.8, 0);
  capGeo.scale(1.05, 0.52, 1.05);
  const crystalCapMesh = new THREE.Mesh(capGeo, pedMat);
  crystalCapMesh.position.y = 3.2;
  crystalCapMesh.castShadow = true;
  const capOutline = new THREE.Mesh(
    capGeo,
    new THREE.MeshBasicMaterial({color: '#22242a', side: THREE.BackSide})
  );
  capOutline.scale.setScalar(1.06);
  crystalCapMesh.add(capOutline);
  group.add(crystalCapMesh);

  const crystalLight = new THREE.PointLight('#ff9e36', 4.2, 14, 1.5);
  crystalLight.position.set(0, 1.75, 0);
  group.add(crystalLight);

  const haloCanvas = document.createElement('canvas'); haloCanvas.width = haloCanvas.height = 32;
  const haloContext = haloCanvas.getContext('2d')!;
  const haloGradient = haloContext.createRadialGradient(16, 16, 1, 16, 16, 16);
  haloGradient.addColorStop(0, 'rgba(255,230,150,0.8)');
  haloGradient.addColorStop(0.28, 'rgba(255,160,45,0.3)');
  haloGradient.addColorStop(1, 'rgba(255,110,20,0)');
  haloContext.fillStyle = haloGradient; haloContext.fillRect(0, 0, 32, 32);
  const haloTexture = new THREE.CanvasTexture(haloCanvas);
  const crystalGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTexture, blending: THREE.AdditiveBlending, transparent: true,
    opacity: 0.55, depthWrite: false, toneMapped: false
  }));
  crystalGlow.position.set(0, 1.65, 0); crystalGlow.scale.set(4, 4, 1);
  group.add(crystalGlow);
  return {group, crystalMesh, crystalCapMesh, crystalLight, crystalGlow};
}
