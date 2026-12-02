import {linkInstancedShadow,syncInstancedShadowBounds,updateInstancedShadowLight} from './instanced-shadows.ts';
import {changedInstance} from './instance-upload.ts';
import {buildPavers} from './base-dressing-view.ts';
import {FrameJobs} from './frame-jobs.ts';
import {PropBatch} from './prop-batch.ts';
import {applyCloudShadows}from './cloud-shadows.ts';
import {terrainFocus} from './terrain-materials.ts';
import {unpackTerrain,type TerrainResult} from './terrain-job.ts';
import {waterLeaves,buildWaterGarden} from './water-garden.ts';
import {blendForestGround,shadeForestCliffs} from './terrain-materials.ts';
import {createGroundCoverMaterial} from './forest-motion.ts';
import {ShorePlantGenerator} from './shore-plants.ts';
import {shoreSegments,buildShoreRipples,createShoreMaterial} from './river-surface.ts';
import {forestAppearance} from './forest-placement.ts';
import {groundCoverForChunk,buildGroundCover} from './ground-cover.ts';
import * as THREE from 'three';
import {faceInstancesToCamera} from './billboard';
import {ActionClock} from './actions';
import {withinHarvestReach} from './impact-feedback';
import {SPRITE_LIGHT_LAYER} from './sprite-lighting';
import {WorldPropGenerator, planChunkWindow} from './world-generation';
import type {PropKind, PropRule} from './presets';
import {buildChunkTerrainMesh, createIsoCliffTexture, createIsoGrassTopTexture, createStoneTopTexture, type TerrainField} from './terrain';

export interface Collider {
  x: number;
  z: number;
  radius: number;
}

export interface HarvestableProp {
  id: string;
  kind: PropKind;
  x: number;
  z: number;
  radius: number;
  instMesh: THREE.InstancedMesh[];
  instanceIndex: number;
  harvested: boolean;
}

export interface HarvestFeedback {id: string; kind: PropKind; x: number; y: number; z: number; rewardText: string}
interface HarvestAction {prop: HarvestableProp; bases: THREE.Matrix4[]}
interface ChunkData {
  key: string;
  cx: number;
  cz: number;
  group: THREE.Group;
  colliders: Collider[];
  harvestables: HarvestableProp[];
  allocations:{batch:PropBatch;slots:number[]}[];
}

export class ChunkManager {
  readonly chunkCols = 14;
  viewRadius = 2; // 5x5 chunks = 70x70 tiles active around player
  readonly root = new THREE.Group();

  private field: TerrainField;
  private rules: PropRule[];
  private buildTemplate: (kind: PropKind, rule: PropRule, visualKind?:string) => {parts: {geometry: THREE.BufferGeometry; material: THREE.Material; isOutline?: boolean; billboard?: boolean; groundShadow?: boolean}[]};
  private billboardRotation = new THREE.Quaternion();
  readonly removed = new Set<string>();
  readonly generator: WorldPropGenerator;
  private shorePlants:ShorePlantGenerator;
  private worker:Worker|null=null;private inFlight=new Set<string>();private ready=new Map<string,TerrainResult>();private wanted=new Set<string>();readonly generationTimes:number[]=[];private frameIndex=0;
  private installs=new FrameJobs();
  private windowOrigin="";private windowPlan:ReturnType<typeof planChunkWindow>=[];
  private pending = 0;private batches=new Map<string,PropBatch>();private colliderCache:Collider[]|null=null;private playerX=0;private playerZ=0;
  private actions = new ActionClock<HarvestAction>(0.22);
  private chunks = new Map<string, ChunkData>();
  private chapterGroundAtlas?:THREE.Texture;
  private exclude: (x: number, z: number) => boolean;

  private shoreMat=createShoreMaterial();
  private coverMat=createGroundCoverMaterial();
  private topMat: THREE.MeshStandardMaterial;
  private sideMat: THREE.MeshStandardMaterial;
  private stairMat: THREE.MeshStandardMaterial;

  constructor(
    field: TerrainField,
    rules: PropRule[],
    buildTemplate: (kind: PropKind, rule: PropRule, visualKind?:string) => {parts: {geometry: THREE.BufferGeometry; material: THREE.Material; isOutline?: boolean; billboard?: boolean; groundShadow?: boolean}[]},
    exclude: (x: number, z: number) => boolean = () => false
  ) {
    this.field = field;
    this.rules = rules;
    this.generator = new WorldPropGenerator(field.seed, field, rules);
    this.shorePlants=new ShorePlantGenerator(field);
    this.buildTemplate = buildTemplate;
    this.exclude = exclude;
    this.root.name = 'chunk-world-root';
    if(typeof Worker!=='undefined'&&field.preset.forestLandscape){try{this.worker=new Worker(new URL('./terrain-worker.ts',import.meta.url),{type:'module'});this.worker.onmessage=e=>{const result=e.data as TerrainResult&{error?:string};this.inFlight.delete(result.key);if(result.error){console.warn('Terrain worker failed',result.error);this.worker?.terminate();this.worker=null;this.inFlight.clear();return;}if(this.wanted.has(result.key))this.ready.set(result.key,result);this.generationTimes.push(result.milliseconds);if(this.generationTimes.length>120)this.generationTimes.shift();};this.worker.onerror=()=>{this.worker?.terminate();this.worker=null;this.inFlight.clear();};}catch{this.worker=null;}}

    this.topMat = new THREE.MeshStandardMaterial({
      map: createIsoGrassTopTexture(!!field.preset.forestLandscape),
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02
    });
    this.sideMat = new THREE.MeshStandardMaterial({
      map: createIsoCliffTexture(!!field.preset.forestLandscape),
      emissive: field.preset.forestLandscape ? '#88765e' : '#000000',
      emissiveIntensity: field.preset.forestLandscape ? 0.42 : 0,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.02
    });
    if(field.preset.forestLandscape){const atlas=new THREE.TextureLoader().load('/openworld-art/v39/chapter-ground-atlas.png');atlas.colorSpace=THREE.SRGBColorSpace;atlas.magFilter=atlas.minFilter=THREE.NearestFilter;this.chapterGroundAtlas=atlas;blendForestGround(this.topMat,atlas);shadeForestCliffs(this.sideMat);applyCloudShadows(this.topMat);applyCloudShadows(this.sideMat);}
    this.stairMat = new THREE.MeshStandardMaterial({
      map: createStoneTopTexture(), vertexColors: true,
      roughness: 0.88,
      flatShading: true
    });
  }

  get activeChunkCount(): number {
    return [...this.chunks.keys()].filter(key=>!this.installs.has(key)).length;
  }

  faceCamera(camera: THREE.Camera): void {
    camera.getWorldQuaternion(this.billboardRotation);
    {
      this.root.traverse(obj => {
        if (!(obj instanceof THREE.InstancedMesh) || !obj.userData.billboard) return;
        faceInstancesToCamera(obj, this.billboardRotation);
      });
    }
  }

  updateSpriteShadows(toLight:THREE.Vector3,opacity:number):void{
    updateInstancedShadowLight(toLight,this.playerX,this.playerZ);
    this.root.traverse(obj=>{if(!(obj instanceof THREE.InstancedMesh))return;const source=obj.userData.shadowSource as THREE.InstancedMesh|undefined;if(!source)return;
      linkInstancedShadow(obj,source);(obj.material as THREE.MeshBasicMaterial).opacity=opacity;obj.visible=opacity>.005&&!obj.userData.farShadow;
      if(obj.userData.shadowVersion!==source.instanceMatrix.version){syncInstancedShadowBounds(obj,source);obj.userData.shadowVersion=source.instanceMatrix.version;}
    });
  }

  regrow(id:string,x:number,z:number):void{this.removed.delete(id);const size=this.chunkCols*this.field.preset.tileSize,key=Math.floor(x/size)+','+Math.floor(z/size),chunk=this.chunks.get(key);if(chunk){this.installs.cancel(key);this.releaseChunk(chunk);this.chunks.delete(key);}}
  get pendingChunkCount(): number {return this.pending;}

  update(playerX: number, playerZ: number): void {
    this.playerX=playerX;this.playerZ=playerZ;
    const chunkWorldSize = this.chunkCols * this.field.preset.tileSize;
    const origin=Math.floor(playerX/chunkWorldSize)+','+Math.floor(playerZ/chunkWorldSize)+':'+this.viewRadius;
    if(origin!==this.windowOrigin){this.windowOrigin=origin;this.windowPlan=planChunkWindow(playerX,playerZ,chunkWorldSize,this.viewRadius);this.wanted=new Set(this.windowPlan.map(c=>c.key));}
    const window=this.windowPlan,needed=this.wanted;for(const key of this.ready.keys())if(!needed.has(key))this.ready.delete(key);
    for (const [key, chunk] of this.chunks.entries()) {
      if (!needed.has(key)) {
        this.installs.cancel(key);this.releaseChunk(chunk);
        this.chunks.delete(key);
      }
    }
    this.installs.retain(needed);
    const missing = window.filter(chunk => !this.chunks.has(chunk.key)&&!this.installs.has(chunk.key));
    // Near worker results enter the cooperative upload queue; stale work is discarded.
    const next = missing[0];
    if(this.worker){for(const job of missing){if(this.inFlight.size>=2)break;if(this.inFlight.has(job.key)||this.ready.has(job.key))continue;this.inFlight.add(job.key);this.worker.postMessage({key:job.key,cx:job.cx,cz:job.cz,cols:this.chunkCols,preset:this.field.preset,seed:this.field.seed,foundations:this.field.foundations,rules:this.rules});}const available=missing.find(c=>this.ready.has(c.key));if(available){const result=this.ready.get(available.key)!;this.ready.delete(available.key);this.installs.add(available.key,this.loadChunkSteps(available.cx,available.cz,available.key,result));}}
    else if (next) this.installs.add(next.key,this.loadChunkSteps(next.cx,next.cz,next.key));
    this.installs.run(2);
    if(++this.frameIndex%20===0){const maxShadow=chunkWorldSize*1.7;for(const chunk of this.chunks.values()){const distance=Math.hypot((chunk.cx+.5)*chunkWorldSize-playerX,(chunk.cz+.5)*chunkWorldSize-playerZ);chunk.group.traverse(o=>{if(o instanceof THREE.Mesh){if(o.userData.shadowSource)o.userData.farShadow=distance>maxShadow;if(o.userData.groundCover)o.visible=distance<chunkWorldSize*2.4;}});}}
    this.pending = missing.length+this.installs.size;
  }

  getActiveColliders(): Collider[] {
    if(this.colliderCache)return this.colliderCache;
    const out: Collider[] = [{x: 0, z: 0, radius: 1.35}];
    for (const c of this.chunks.values()) {
      for (const col of c.colliders) out.push(col);
    }
    return this.colliderCache=out;
  }

  hoverAt(x:number,z:number):{x:number;z:number}|null{const size=this.chunkCols*this.field.preset.tileSize,cx=Math.floor(x/size),cz=Math.floor(z/size);let best:HarvestableProp|null=null,distance=2;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const p of this.chunks.get((cx+dx)+','+(cz+dz))?.harvestables??[]){const d=Math.hypot(p.x-x,p.z-z);if(!p.harvested&&d<distance){best=p;distance=d;}}return best;}
  beginHarvestAt(wx: number, wz: number, playerX: number, playerZ: number, playerY: number): HarvestFeedback | null {
    if (Math.hypot(wx - playerX, wz - playerZ) > 6.5) return null;

    let best: HarvestableProp | null = null;
    let bestDist = Infinity;

    for (const chunk of this.chunks.values()) {
      for (const h of chunk.harvestables) {
        if (h.harvested) continue;
        if (!withinHarvestReach(playerX, playerY, playerZ, h.x, this.field.heightAt(h.x, h.z), h.z)) continue;
        const d = Math.hypot(wx - h.x, wz - h.z);
        if (d < Math.max(2.2, h.radius + 0.9) && d < bestDist) {
          bestDist = d;
          best = h;
        }
      }
    }

    if (!best) return null;
    const bases = best.instMesh.map(mesh => {
      const matrix = new THREE.Matrix4(); mesh.getMatrixAt(best!.instanceIndex, matrix); return matrix;
    });
    if (!this.actions.start(best.id, {prop: best, bases})) return null;
    return this.feedback(best);
  }

  private feedback(prop: HarvestableProp): HarvestFeedback {
    const rewardText = prop.kind === 'boulder' || prop.kind === 'ruin_pillar' ? '+2 STONE'
      : prop.kind === 'blue_slime' ? '+3 SLIME' : prop.kind === 'mushroom' ? '+1 MUSHROOM' : '+2 WOOD';
    return {id: prop.id, kind: prop.kind, x: prop.x, y: this.field.heightAt(prop.x, prop.z), z: prop.z, rewardText};
  }

  updateActions(dt: number, complete: (feedback: HarvestFeedback) => boolean = () => true): HarvestFeedback[] {
    const {active, completed} = this.actions.advance(dt);
    const matrix = new THREE.Matrix4(), position = new THREE.Vector3(), scale = new THREE.Vector3(), rotation = new THREE.Quaternion();
    const color = new THREE.Color();
    for (const {value, progress} of active) {
      const flash = Math.sin(progress * Math.PI);
      for (let i = 0; i < value.prop.instMesh.length; i++) {
        const mesh = value.prop.instMesh[i];
        if (mesh.userData.shadowSource) continue;
        value.bases[i].decompose(position, rotation, scale);
        if (mesh.userData.billboard) rotation.copy(this.billboardRotation);
        position.x += Math.sin(progress * Math.PI * 6) * 0.08 * flash;
        scale.y *= 1 + flash * 0.055;
        matrix.compose(position, rotation, scale); mesh.setMatrixAt(value.prop.instanceIndex, matrix);
        const tint=(mesh.userData.baseTints as THREE.Color[]|undefined)?.[value.prop.instanceIndex];
        color.copy(tint??new THREE.Color(1,1,1));color.r+=flash*2.5;color.g+=flash*1.7;color.b+=flash;
        mesh.setColorAt(value.prop.instanceIndex,color);
        changedInstance(mesh,value.prop.instanceIndex,true);
      }
    }
    const results: HarvestFeedback[] = [];
    for (const action of completed) {
      if (complete(this.feedback(action.prop))) {results.push(this.commitHarvest(action.prop)); continue;}
      for (let i = 0; i < action.prop.instMesh.length; i++) {
        const mesh = action.prop.instMesh[i];
        if (mesh.userData.shadowSource) continue;
        action.bases[i].decompose(position, rotation, scale);
        if (mesh.userData.billboard) rotation.copy(this.billboardRotation);
        matrix.compose(position, rotation, scale); mesh.setMatrixAt(action.prop.instanceIndex, matrix);
        const tint=(mesh.userData.baseTints as THREE.Color[]|undefined)?.[action.prop.instanceIndex];
        mesh.setColorAt(action.prop.instanceIndex,color.copy(tint??new THREE.Color(1,1,1))); changedInstance(mesh,action.prop.instanceIndex,true);
      }
    }
    return results;
  }

  private commitHarvest(best: HarvestableProp): HarvestFeedback {
    this.colliderCache=null;best.harvested = true;
    this.removed.add(best.id);

    // Hide prop instance by scaling to 0
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const m of best.instMesh) {
      m.setMatrixAt(best.instanceIndex, zero);
      changedInstance(m,best.instanceIndex);
    }

    // Remove its collider
    for (const chunk of this.chunks.values()) {
      const idx = chunk.colliders.findIndex((c) => Math.abs(c.x - best!.x) < 0.01 && Math.abs(c.z - best!.z) < 0.01);
      if (idx >= 0) chunk.colliders.splice(idx, 1);
    }

    return this.feedback(best);
  }

  private *loadChunkSteps(cx: number, cz: number, key: string,result?:TerrainResult): Generator<void,void> {
    const chunkGroup = new THREE.Group(),colliders:Collider[]=[],harvestables:HarvestableProp[]=[],allocations:ChunkData['allocations']=[];
    this.root.add(chunkGroup);this.chunks.set(key,{key,cx,cz,group:chunkGroup,colliders,harvestables,allocations});this.colliderCache=null;
    const terrainGroup = result?unpackTerrain(result,[this.topMat,this.sideMat,this.stairMat]):buildChunkTerrainMesh(
      this.field,
      cx,
      cz,
      this.chunkCols,
      this.topMat,
      this.sideMat,
      this.stairMat
    );
    if(this.field.preset.forestLandscape){if(!this.topMat.userData.focusApplied){terrainFocus(this.topMat);this.topMat.userData.focusApplied=true;}if(!this.sideMat.userData.focusApplied){terrainFocus(this.sideMat);this.sideMat.userData.focusApplied=true;}}
    chunkGroup.add(terrainGroup);yield;
    const shores=result?.shores??shoreSegments(this.field,cx,cz,this.chunkCols);
    if(shores.length)chunkGroup.add(buildShoreRipples(shores,this.field.preset.waterLevel,this.shoreMat));
    const leaves=result?.leaves??waterLeaves(this.field,cx,cz,this.chunkCols);
    if(leaves.length)chunkGroup.add(buildWaterGarden(leaves,this.field.preset.waterLevel));if(result?.pavers?.length)chunkGroup.add(buildPavers(result.pavers,this.field.seed,2));yield;

    const chunkWorldSize = this.chunkCols * this.field.preset.tileSize;
    const generated = [
      ...(result?.props??this.generator.generateChunk(cx, cz, chunkWorldSize)),
      ...(result?.shorePlants??this.shorePlants.generateChunk(cx,cz,chunkWorldSize,(x,z,r)=>this.exclude(x,z)||this.generator.hasCandidateNear(x,z,r)))
    ];
    if(this.field.preset.forestLandscape){
      const cover=result?.cover?.filter(item=>!this.exclude(item.x,item.z))??groundCoverForChunk(this.field,cx,cz,this.chunkCols,(x,z)=>
        this.exclude(x,z)||generated.some(item=>Math.hypot(item.x-x,item.z-z)<Math.max(.75,item.spacing*.3)));
      if(cover.length){const mesh=buildGroundCover(cover,this.coverMat);mesh.userData.groundCover=true;chunkGroup.add(mesh);}
    }
    yield;const dummy = new THREE.Object3D();

    for (const rule of this.rules) {
      const items = generated.filter(item => item.kind === rule.kind && !this.removed.has(item.id) && !this.exclude(item.x, item.z));
      for (const item of items) {
        if (rule.colliderRadius > 0) colliders.push({x: item.x, z: item.z, radius: rule.colliderRadius * item.scale});
      }

      if (items.length === 0) continue;

      const visualKind=rule.kind==='nature_pine'&&this.field.biomeAt((cx+.5)*chunkWorldSize,(cz+.5)*chunkWorldSize).weights.taiga>.55?'nature_snow_pine':rule.kind;
      let batch=this.field.preset.forestLandscape?this.batches.get(visualKind):undefined;
      if(this.field.preset.forestLandscape&&!batch){batch=new PropBatch(this.buildTemplate(rule.kind,rule,visualKind).parts);this.batches.set(visualKind,batch);this.root.add(batch.root);}
      const slots=batch?batch.reserve(items.length):items.map((_,i)=>i);if(batch)allocations.push({batch,slots});
      const instMeshes:THREE.InstancedMesh[]=batch?.meshes??[];
      if(!batch){let spriteSource:THREE.InstancedMesh|undefined;for(const part of this.buildTemplate(rule.kind,rule,visualKind).parts){const inst=new THREE.InstancedMesh(part.geometry,part.material,items.length);inst.userData.billboard=!!part.billboard;if(part.billboard){inst.layers.set(SPRITE_LIGHT_LAYER);spriteSource=inst;}if(part.groundShadow&&spriteSource){inst.userData.shadowSource=spriteSource;linkInstancedShadow(inst,spriteSource);}inst.castShadow=!part.isOutline&&!part.billboard&&!part.groundShadow&&rule.kind!=='mushroom';inst.receiveShadow=!part.isOutline&&!part.groundShadow;chunkGroup.add(inst);instMeshes.push(inst);}}
      for(const inst of instMeshes){
        if(inst.userData.shadowSource)continue;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          dummy.position.set(it.x, it.y, it.z);
          if (inst.userData.billboard) dummy.quaternion.copy(this.billboardRotation);
          else dummy.rotation.set(0, it.rotY, 0);
          const appearance=forestAppearance(it.id,it.kind);
          dummy.scale.set(it.scale*appearance.width,it.scale*appearance.height,it.scale);
          if(inst.userData.billboard){
            const tint=new THREE.Color().setRGB(...appearance.tint);const biome=this.field.biomeAt(it.x,it.z,it.y);tint.lerp(new THREE.Color('#dbe6f0'),biome.weights.taiga*.45).lerp(new THREE.Color('#dbc28a'),biome.weights.dry*.24);
            inst.setColorAt(slots[i],tint);
            const bases=(inst.userData.baseTints??=[]) as THREE.Color[];bases[slots[i]]=tint;
          }
          dummy.updateMatrix();
          inst.setMatrixAt(slots[i], dummy.matrix);changedInstance(inst,slots[i],true);
        }
        inst.instanceMatrix.needsUpdate = true;
        if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
      }

      batch?.refreshBounds();
      for (let i = 0; i < items.length; i++) {
        harvestables.push({
          id: items[i].id,
          kind: rule.kind,
          x: items[i].x,
          z: items[i].z,
          radius: rule.colliderRadius * items[i].scale,
          instMesh: instMeshes,
          instanceIndex: slots[i],
          harvested: false
        });
      }this.colliderCache=null;yield;
    }

    this.colliderCache=null;
  }

  dispose(): void {
    this.worker?.terminate();this.worker=null;this.inFlight.clear();this.ready.clear();this.installs.clear();
    for (const chunk of this.chunks.values()) {
      this.releaseChunk(chunk);
    }
    this.chunks.clear();for(const batch of this.batches.values())batch.dispose();this.batches.clear();
    this.topMat.map?.dispose();
    this.sideMat.map?.dispose();
    this.stairMat.map?.dispose();
    this.shoreMat.dispose();
    this.coverMat.dispose();
    this.chapterGroundAtlas?.dispose();this.topMat.dispose();
    this.sideMat.dispose();
    this.stairMat.dispose();
  }

  private releaseChunk(chunk: ChunkData): void {
    this.colliderCache=null;for(const allocation of chunk.allocations)allocation.batch.release(allocation.slots);
    this.root.remove(chunk.group);
    for (const prop of chunk.harvestables) this.actions.cancel(prop.id);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    chunk.group.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      geometries.add(obj.geometry);
      for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) {
        if (material !== this.shoreMat && material !== this.coverMat && material !== this.topMat && material !== this.sideMat && material !== this.stairMat && !material.userData.shared) materials.add(material);
      }
      if (obj instanceof THREE.InstancedMesh) obj.dispose();
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    // Pixel albedo/normal textures are shared caches; chunks do not own them.
  }
}
