import {inspectWorkAt} from './work-inspection.ts';
import {WorkInspectionView} from './work-inspection-view.ts';
import {pickTerrainSurface} from './terrain-picking.ts';
import {harvestAnimation} from './harvesting.ts';
import {GamePointer,type GamePointerState} from './game-pointer.ts';
import {MapVisualReview,mapReviewEnabled,mapReviewPoint} from './map-review.ts';
import {logicalPixels} from './logical-pixels.ts';
import {forestPerformance} from './forest-performance.ts';
import {SceneColorReview} from './scene-color-review.ts';
import {savedCaveDoors} from './cave-registry.ts';
import {preservedTownSites} from './settlement-layout.ts';
import {streamingWindow} from './streaming.ts';
import {GamepadInput} from './gamepad.ts';
import {gameSettings} from './game-settings.ts';
import {SaveCoordinator}from './save-coordinator.ts';
import {PixelPost}from './pixel-post.ts';
import {cloudTime,cloudCoverage}from './cloud-shadows.ts';
import {GEAR,DAY_SECONDS} from './survival.ts';
import {skyAt} from './sky-palette.ts';
import {AmbientLife,createStarField,createPixelMoon} from './ambient-life.ts';
import {updateCoverFocus,forestWind} from './forest-motion.ts';
import {animateRiverMaterial,updateRiverSurface} from './river-surface.ts';
import {originForestRules} from './forest.ts';
import * as THREE from 'three';
import {WorldCameraController} from './camera';
import {PixelRain} from './weather';
import {applySpriteNormalMapping, setSimpleSpriteStyle, SPRITE_LIGHT_LAYER, updateSpriteFocus, updateSpriteMotion, updateSpriteWater,updateSpriteHover} from './sprite-lighting';
import {ExplorerCharacter} from './character';
import {WorldSaveStore} from './world-save';
import {ActionEffects} from './effects';
import {avatarId, type AvatarId} from './avatar.ts';
import {loadSpriteAssets} from './sprite-assets';
import {ADVENTURE_SAVE_KEY, ADVENTURE_SLOT_KEYS, ADVENTURE_SEED, AdventureSession} from './adventure-session';
import {AdventureController} from './adventure-controller';
import {ChunkManager} from './chunks';
import {WORLD_PRESETS, type WorldPreset, type PropRule} from './presets';
import {buildPropTemplate} from './props';
import {buildCenterMonument, createWaterTexture, TerrainField, type MonumentObjects} from './terrain';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const isAdventure = document.body.dataset.mode === 'adventure';const qaParams=new URLSearchParams(location.search);const isolatedPreview=qaParams.get('preview')==='1';
const account=isAdventure?await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'}).then(async r=>r.ok?(await r.json()).user:null).catch(()=>null):null;
const accountId=account?.id!=null&&qaParams.get('saves')!=='local'?String(account.id):null;
const slotKeys=ADVENTURE_SLOT_KEYS.map(key=>accountId?key+':user:'+accountId:key);
const selectionKey='the-world-adventure-active-slot'+(accountId?':user:'+accountId:'');
const adminTest=account?.adventureAdmin===true&&qaParams.get('test')==='1';
const transient=isolatedPreview||adminTest;
const storedActiveSlot=(()=>{try{return Number(window.localStorage.getItem(selectionKey))||1;}catch{return 1;}})();
const activeSlot = Math.min(3,Math.max(1,Math.trunc(Number(qaParams.get('slot'))||storedActiveSlot)));
const activeAdventureKey = slotKeys[activeSlot-1];
function migrateLegacyAdventureSave(): void {
  if (!isAdventure || transient) return;
  try {
    const hasSlot = ADVENTURE_SLOT_KEYS.some(key => window.localStorage.getItem(key));
    const legacy = window.localStorage.getItem(ADVENTURE_SAVE_KEY);
    if (!accountId && !hasSlot && legacy) window.localStorage.setItem(ADVENTURE_SLOT_KEYS[0], legacy);
    window.localStorage.setItem(selectionKey,String(activeSlot));
  } catch { /* Storage is optional; the session still runs in memory. */ }
}
migrateLegacyAdventureSave();
setSimpleSpriteStyle(true);
let unreadableSlot=false;
let adventureSaveRaw:string|null=null;let adventureSession: AdventureSession | null = null;
if (isAdventure) {
  try {adventureSession = transient?new AdventureSession():AdventureSession.restore(adventureSaveRaw=window.localStorage.getItem(activeAdventureKey),()=>{unreadableSlot=true;});}
  catch {adventureSession = new AdventureSession();}
}
// Isolated QA fixtures exercise real UI without touching the player's journey.
if(isolatedPreview&&qaParams.get('debug')==='1'&&adventureSession){const scenario=qaParams.get('scenario');if(scenario==='death'){adventureSession.hp=0;adventureSession.deathReason='Kiểm tra hồi sinh';}if(scenario==='character'){const state=adventureSession.survival;state.gainXp(2200);for(const id of ['rough_axe','wood_sword','stone_pick','wood_bow','fishing_rod','cloth_coat','cloth_hat','cloth_pants','cloth_boots','bark_vest','field_pack','wood_shield','copper_ring','bone_pendant','reed_charm'] as const)state.grantCrafted(id);state.equip(state.gear.find(i=>i.id==='bark_vest')!.uid);state.selectHand('weapon');adventureSession.supplies.wood=21;adventureSession.homestead.add(adventureSession.supplies,'wheat_seed',6);adventureSession.homestead.add(adventureSession.supplies,'stone_arrow',30);adventureSession.homestead.add(adventureSession.supplies,'wood_grub',12);}if(scenario==='base'){adventureSession.survival.setTimeOfDay(19);for(const [i,kind]of (['lamp_post','lamp_post','lamp_post','forge','anvil','barrel','well','windmill'] as const).entries())adventureSession.structures.push({id:'qa-base-'+i,kind,x:8+(i%4)*3,y:0,z:8+Math.floor(i/4)*5});for(let i=0;i<3;i++){const plot=adventureSession.farm.prepare(-7+i*2,0,8)!;plot.seed='wheat_seed';plot.growth=i*.5;}adventureSession.stationFuel['qa-base-3']=180;adventureSession.craftJobs.push({id:'ingot',kind:'process',remaining:10,origin:{x:17,y:0,z:8},stationId:'qa-base-3',space:'outside'});}if(scenario==='map100k')adventureSession.exploration.restore(Array.from({length:100000},(_,i)=>(i%500-250)+','+(Math.floor(i/500)-100)));}
const saveCoordinator=(()=>{try{return isAdventure&&!transient?new SaveCoordinator(window.localStorage,activeAdventureKey,crypto.randomUUID(),adventureSaveRaw):null;}catch{return null;}})();
let adventure: AdventureController | null = null;

const canvasWrap = $('viewport');
const presetSelect = $<HTMLSelectElement>('preset-select');
const avatarSelect = $<HTMLSelectElement>('avatar-select');
let activeAvatar: AvatarId = 'lam';
try {activeAvatar=avatarId(window.localStorage.getItem('openworld-avatar-v2'));} catch { /* Storage is optional for appearance. */ }
if (adventureSession) activeAvatar = adventureSession.avatar;
avatarSelect.value = activeAvatar;
const seedInput = $<HTMLInputElement>('seed-input');
const randomSeedBtn = $<HTMLButtonElement>('random-seed');
const respawnBtn = $<HTMLButtonElement>('respawn-btn');
const camToggleBtn = $<HTMLButtonElement>('cam-toggle-btn');
const weatherBtn = $<HTMLButtonElement>('weather-btn');
const normalBtn = $<HTMLButtonElement>('normal-btn');
const sunBtn = $<HTMLButtonElement>('sun-btn');
const saveBtn = $<HTMLButtonElement>('save-btn');
const saveStatus = $('save-status');
const saves = new WorldSaveStore({
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value)
});
let normalMapsEnabled = true;
let sunAngle = 0;
normalBtn.addEventListener('click', () => {
  normalMapsEnabled = !normalMapsEnabled;
  normalBtn.textContent = normalMapsEnabled ? 'Ánh sáng: Normal map' : 'Ánh sáng: Sprite phẳng';
  normalBtn.setAttribute('aria-pressed', String(normalMapsEnabled));
});
sunBtn.addEventListener('click', () => {sunAngle += Math.PI / 4;});
const statusEl = $('telemetry');
const presetDescEl = $('preset-desc');
const resourceFeedEl = $('resource-feed');

for (const preset of Object.values(WORLD_PRESETS)) {
  const opt = document.createElement('option');
  opt.value = preset.id;
  opt.textContent = preset.name;
  presetSelect.appendChild(opt);
}

// Render at logical pixels, then enlarge without interpolation. HUD remains native resolution.
const renderer = new THREE.WebGLRenderer({antialias: false, powerPreference: 'high-performance'});
renderer.setPixelRatio(1);
let renderScale = 1;
function resizeRenderer(): void {
  const pixels=logicalPixels(window.innerWidth,window.innerHeight);
  renderer.setSize(Math.max(1,Math.round(pixels.width*renderScale)),Math.max(1,Math.round(pixels.height*renderScale)),false);
}
resizeRenderer();
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
renderer.domElement.style.imageRendering = 'pixelated';
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.info.autoReset=false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
canvasWrap.appendChild(renderer.domElement);const pixelPost=new PixelPost();pixelPost.enabled=true;

// Scene & Isometric Camera Controller
const scene = new THREE.Scene();
const effects = new ActionEffects();
scene.add(effects.root);
const camCtrl = new WorldCameraController(renderer.domElement);
{camCtrl.maxIsoZoom=20;camCtrl.isoZoom = 11; camCtrl.resize();}
camCtrl.isoCamera.layers.enable(SPRITE_LIGHT_LAYER);
camCtrl.perspCamera.layers.enable(SPRITE_LIGHT_LAYER);
const rain = new PixelRain();
scene.add(rain.root);
rain.root.layers.set(SPRITE_LIGHT_LAYER);
let weatherMode = 0;
let nightBlend = adventureSession ? 1 - THREE.MathUtils.smoothstep(adventureSession.survival.sunlight, -0.15, 0.22) : 0;
let cloudBlend = adventureSession && adventureSession.survival.weather !== 'clear' ? 1 : 0;
let rainBlend = ['rain','snow'].includes(adventureSession?.survival.weather??'') ? 1 : 0;
const nightColor = new THREE.Color('#101921');
const weatherColor = new THREE.Color();
function cycleWeather(): void {
  weatherMode = (weatherMode + 1) % 3;
  rain.root.visible = weatherMode === 2;
  weatherBtn.textContent = ['Trời: Ban ngày', 'Trời: Ban đêm', 'Trời: Đêm mưa'][weatherMode];
  weatherBtn.setAttribute('aria-label', weatherBtn.textContent + '. Bấm để đổi thời tiết');
}
weatherBtn.addEventListener('click', cycleWeather);

// Lighting
const hemiLight = new THREE.HemisphereLight('#b7dcff', '#596e45', 0.85);
hemiLight.layers.enable(SPRITE_LIGHT_LAYER);
scene.add(hemiLight);
// The object-only light is isolated in a second render pass, with the ground depth retained.
const spriteFill = new THREE.DirectionalLight('#e3f0ff', 0.8);
spriteFill.layers.set(SPRITE_LIGHT_LAYER);
scene.add(spriteFill, spriteFill.target);

const sunLight = new THREE.DirectionalLight('#fff2d6', 2.1);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 220;
const shadowRange = 55;
sunLight.shadow.camera.left = -shadowRange;
sunLight.shadow.camera.right = shadowRange;
sunLight.shadow.camera.top = shadowRange;
sunLight.shadow.camera.bottom = -shadowRange;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
scene.add(sunLight.target);

// Sky Dome
const skyGeo = new THREE.SphereGeometry(260, 24, 16);
const skyColors = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new THREE.BufferAttribute(skyColors, 3));
const skyMat = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false});
const skyDome = new THREE.Mesh(skyGeo, skyMat);
skyDome.renderOrder = -1000;
scene.add(skyDome);
const stars=createStarField();skyDome.add(stars);
const moon=createPixelMoon();skyDome.add(moon);
const ambient=new AmbientLife();scene.add(ambient.root);

function updateSkyDome(topHex: string, bottomHex: string): void {
  const pos = skyGeo.attributes.position;
  const col = skyGeo.attributes.color as THREE.BufferAttribute;
  const top = new THREE.Color(topHex);
  const bottom = new THREE.Color(bottomHex);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) + 20) / 220, 0, 1);
    tmp.copy(bottom).lerp(top, t);
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  col.needsUpdate = true;
}

const workTooltip=new WorkInspectionView(),pointerClient={x:0,y:0};
const gamePointer=new GamePointer(renderer.domElement);scene.add(gamePointer.root);let pointerInWorld=false;
renderer.domElement.addEventListener('pointerenter',e=>{pointerInWorld=e.pointerType!=='touch';});
renderer.domElement.addEventListener('pointerleave',()=>{pointerInWorld=false;gamePointer.hide();workTooltip.show(null,0,0);});

// Infinite water plane following player
const waterGeo = new THREE.PlaneGeometry(240, 240, 4, 4);
waterGeo.rotateX(-Math.PI / 2);
const waterMat = new THREE.MeshStandardMaterial({
  color: '#2baee0',
  map: createWaterTexture(),
  transparent: true,
  opacity: 0.38,
  depthWrite: false,
  roughness: 0.2,
  metalness: 0.1
});
animateRiverMaterial(waterMat);
const waterMesh = new THREE.Mesh(waterGeo, waterMat);
waterMesh.receiveShadow = true;
scene.add(waterMesh);

// Active world state
let activePreset: WorldPreset = WORLD_PRESETS['video-grove'];
let activeSeed = ADVENTURE_SEED;
let terrainField: TerrainField;
let chunkManager: ChunkManager | null = null;
let monument: MonumentObjects | null = null;
let player: ExplorerCharacter | null = null;
let entryPending=isAdventure;
let saveErrorShown = false;

function showResourceToast(text: string): void {
  const item = document.createElement('div');
  item.className = 'toast';
  item.textContent = text;
  resourceFeedEl.appendChild(item);
  setTimeout(() => item.remove(), 1800);
}

function saveCurrentWorld(manual = false): void {
  if (!player || !chunkManager) return;if(transient){saveStatus.textContent='Xem thử riêng · không ghi bản lưu';return;}
  if (adventureSession) {
    if(adventure?.isTestMode){saveStatus.textContent='Mode Test · không ghi bản lưu';return;}
    if(!adventure?.hasStarted)return;
    if(saveCoordinator&&!saveCoordinator.isCurrent()){const recovered=saveCoordinator.write(JSON.stringify(adventureSession.snapshot()));if(recovered==='error'){saveStatus.textContent='Không thể ghi bộ nhớ trình duyệt · tiến trình đang giữ trong phiên này';return;}adventure?.pauseForSaveConflict();saveStatus.textContent='Tab khác đã cập nhật hành trình · phiên này giữ trong bản phục hồi';return;}
    if(adventure?.cave.active)adventure.cave.save(player);
    else if(adventureSession.story.dream.active)adventureSession.story.dream.local=[player.root.position.x,player.root.position.z];
    else if (adventureSession.indoors) adventureSession.activeHomestead.local = [player.root.position.x, player.root.position.z];
    else adventureSession.position = [player.root.position.x, player.root.position.z];
    adventureSession.avatar = activeAvatar;
    for (const id of chunkManager.removed) adventureSession.removed.add(id);
    try {
      const result=saveCoordinator?.write(JSON.stringify(adventureSession.snapshot()))??'error';if(result==='error')throw Error('Storage unavailable');if(result==='conflict'){adventure?.pauseForSaveConflict();return;}
      saveStatus.textContent = 'Hành trình đã lưu trên trình duyệt';
      if (manual) showResourceToast('Đã lưu hành trình');
    } catch {
      saveStatus.textContent = 'Chưa ghi được bản lưu; tiến trình đang giữ trong phiên chơi';
      if (manual || !saveErrorShown) showResourceToast('Không ghi được bản lưu trên trình duyệt');
      saveErrorShown = true;
    }
    return;
  }
  const ok = saves.save({presetId: activePreset.id, seed: activeSeed,
    removed: [...chunkManager.removed], position: [player.root.position.x, player.root.position.z], savedAt: Date.now()});
  saveStatus.textContent = ok ? 'Đã lưu trên trình duyệt' : 'Chưa lưu được';
  if (manual) showResourceToast(ok ? 'Đã lưu thế giới và vị trí' : saves.error!);
  else if (!ok && !saveErrorShown) showResourceToast(saves.error!);
  saveErrorShown = !ok;
}
saveBtn.addEventListener('click', () => saveCurrentWorld(true));
window.setInterval(() => saveCurrentWorld(), 5000);
window.addEventListener('pagehide', () => saveCurrentWorld());
window.addEventListener('storage',event=>{if(event.key!==activeAdventureKey||!saveCoordinator||saveCoordinator.isCurrent())return;if(adventure?.hasStarted)saveCurrentWorld();else location.reload();});
document.addEventListener('visibilitychange', () => {if (document.hidden) saveCurrentWorld();});

function buildWorld(presetId: string, seed: number): void {
  entryPending=isAdventure;
  saveCurrentWorld();
  adventure?.dispose(); adventure = null;
  effects.reset();
  camCtrl.impact.reset();
  activePreset = WORLD_PRESETS[presetId] ?? WORLD_PRESETS['meadow-isle'];
  const originForest = activePreset.id === 'video-grove';
  if (originForest) activePreset = {...activePreset, terrain: {...activePreset.terrain, forestLandscape: true,generationVersion:adventureSession?.worldGeneration??2, maxHeight: 16, hasRiver: true,palette:{...activePreset.terrain.palette,grassLow:'#78c94e',grassHigh:'#64b544',cliffRock:'#805b47'}},atmosphere:{...activePreset.atmosphere,hemiSky:'#e3f1d5',hemiGround:'#66834b',hemiIntensity:1.22}};
  activeSeed = seed;
  presetSelect.value = activePreset.id;
  seedInput.value = String(activeSeed);
  presetDescEl.textContent = activePreset.subtitle;

  if (chunkManager) {
    scene.remove(chunkManager.root);
    chunkManager.dispose();
  }
  if (monument) {
    scene.remove(monument.group);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    monument.group.traverse(obj => {
      if (obj instanceof THREE.Mesh) geometries.add(obj.geometry);
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
        for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) materials.add(material);
      }
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) {
      (material as THREE.MeshStandardMaterial).map?.dispose();
      material.dispose();
    }
  }
  if (player) {
    scene.remove(player.root);
    player.dispose();
  }

  const atm = activePreset.atmosphere;
  updateSkyDome(atm.skyTop, atm.skyBottom);
  scene.fog = new THREE.Fog(atm.fogColor, atm.fogNear, atm.fogFar);
  scene.background = new THREE.Color(atm.fogColor);

  hemiLight.color.set(atm.hemiSky);
  hemiLight.groundColor.set(atm.hemiGround);
  hemiLight.intensity = atm.hemiIntensity;

  sunLight.color.set(atm.sunColor);
  sunLight.intensity = atm.sunIntensity;

  waterMat.color.set(originForest ? '#6ba9c0' : activePreset.terrain.palette.waterSurface);
  waterMesh.position.y = activePreset.terrain.waterLevel;

  if(adventureSession){activePreset.terrain.chapterOne=true;activePreset.terrain.preservedTowns=preservedTownSites(activeSeed,adventureSession.realm.houses.values(),adventureSession.realm.townLayouts);}
  const foundations = adventureSession ? [
    ...(adventureSession.house ? [{...adventureSession.house,radius:8}] : []),
    ...adventureSession.realm.owned.map(site=>({...site,radius:8})),
    ...adventureSession.structures.map(site=>({...site,radius:3})),...Array.from(adventureSession.farm.plots.values(),site=>({x:site.x,y:site.y,z:site.z,radius:1.6})),...Array.from(adventureSession.waystones.activated.values(),site=>({x:site.x,y:site.y,z:site.z,radius:4}))
  ] : [];
  if(adventureSession&&!isolatedPreview){try{const doors=savedCaveDoors(localStorage,activeSeed),legacy=doors.some(d=>d.y===undefined)?new TerrainField({...activePreset.terrain,generationVersion:1},activeSeed,foundations):null;for(const d of doors)foundations.push({x:d.x,z:d.z,y:d.y??legacy!.heightAt(d.x,d.z),radius:4});}catch{}}
  terrainField = new TerrainField(activePreset.terrain, activeSeed, foundations);
  if(adventureSession?.pendingTerrainMigration){for(const item of adventureSession.loot.items)if(item.space==='outside')item.y=Math.max(terrainField.heightAt(item.x,item.z),activePreset.terrain.waterLevel-.4);adventureSession.pendingTerrainMigration=false;}
  chunkManager = new ChunkManager(terrainField, originForest ? originForestRules() : activePreset.props,
    buildPropTemplate, originForest ? (x, z) => Math.hypot(x, z) < 14 || !!adventureSession?.farm.at(x,z) || !!adventureSession?.structures.some(o=>Math.hypot(x-o.x,z-o.z)<3) || !!adventureSession?.house&&Math.hypot(x-adventureSession.house.x,z-adventureSession.house.z)<6 || !!adventure?.realmWorld.clearAt(x,z) || !!adventure?.landmarks.clearAt(x,z) || !!adventure?.sites.clearAt(x,z) || !!adventure?.cave.clearAt(x,z) || Math.hypot(x-16,z+8)<5 || foundations.some(site=>Math.hypot(x-site.x,z-site.z)<site.radius) || !!adventureSession?.nodes.some(node=>!node.removed&&Math.hypot(x-node.x,z-node.z)<3) : undefined);
  const saved = isAdventure ? null : saves.get(activePreset.id, activeSeed);
  for (const id of adventureSession?.removed ?? saved?.removed ?? []) chunkManager.removed.add(id);
  scene.add(chunkManager.root);
  const [startX, startZ] = adventureSession?.position ?? saved?.position ?? [2.4, 2.4];
  chunkManager.update(startX, startZ);

  monument = buildCenterMonument(terrainField);
  if(isAdventure){monument.group.traverse(o=>{if(o instanceof THREE.Mesh)o.visible=false;});monument.crystalLight.color.set('#9ff3ec');}
  monument.crystalLight.layers.enable(SPRITE_LIGHT_LAYER);
  scene.add(monument.group);

  player = new ExplorerCharacter(activePreset.character, activeAvatar);
  player.placeAt(startX, startZ, terrainField);
  scene.add(player.root);
  if (adventureSession) {
    adventure = new AdventureController(adventureSession, terrainField, {
      admin:account?.adventureAdmin===true,slotKey:activeAdventureKey,
      player: () => player!, colliders: () => chunkManager!.getActiveColliders(),
      nearbyColliders: (x,z,r) => chunkManager!.getNearbyColliders(x,z,r),
      save: () => saveCurrentWorld(), toast: showResourceToast,
      harvest: point => chunkManager!.beginHarvestAt(point.x, point.z, player!.root.position.x, player!.root.position.z, player!.root.position.y)
    });
    scene.add(adventure.root);
    scene.add(adventure.interior.root,adventure.realmWorld.roomRoot,adventure.cave.root,adventure.cave.portal);
    if(!adventureSession.indoors){adventure.cave.restore(player);adventureSession.caveActive=adventure.cave.active;}
    if(adventureSession.story.dream.active)player.placeAt(adventureSession.story.dream.local[0],adventureSession.story.dream.local[1],adventure.movementTerrain);
    else if (adventureSession.indoors) player.placeAt(adventureSession.activeHomestead.local[0], adventureSession.activeHomestead.local[1], adventure.movementTerrain);
  }
  saveStatus.textContent = saved ? 'Đã khôi phục tiến trình của seed này' : 'Tự động lưu mỗi 5 giây';
}

const previousWorld = saves.active;
statusEl.textContent = 'Đang tải cây và nhân vật mới...';
try {await loadSpriteAssets(true);}
catch (error) {console.error('Sprite asset loading failed', error); showResourceToast('Chưa tải được bộ asset mới; đang dùng hình dự phòng');}
buildWorld(isAdventure ? 'video-grove' : previousWorld && WORLD_PRESETS[previousWorld.presetId] ? previousWorld.presetId : activePreset.id,
  isAdventure ? ADVENTURE_SEED : previousWorld && WORLD_PRESETS[previousWorld.presetId] ? previousWorld.seed : activeSeed);

let newWorldRequested=false;
function readAdventureSlot(slot:number):string|null{try{return window.localStorage.getItem(slotKeys[slot-1]);}catch{return null;}}
function saveSlotLabel(raw:string|null):string{
  if(!raw)return 'Ô trống · sẵn sàng tạo thế giới';
  try{const s=JSON.parse(raw) as {savedAt?:number;survival?:{elapsed?:number};worldGeneration?:number};const elapsed=Math.max(0,Number(s.survival?.elapsed)||0);const hours=8+elapsed*24/DAY_SECONDS;const day=1+Math.floor(hours/24),hour=Math.floor(hours%24);const when=Number.isFinite(s.savedAt)?new Date(s.savedAt!).toLocaleDateString('vi-VN'):'đã lưu';return `Ngày ${day} · ${String(hour).padStart(2,'0')}:00 · ${when}`;}catch{return 'Bản lưu cần kiểm tra';}
}
function renderAdventureSlots():void{
  if(!isAdventure)return;const root=document.getElementById('save-slots');if(!root)return;root.replaceChildren();
  const current=readAdventureSlot(activeSlot),play=$<HTMLButtonElement>('play-adventure'),fresh=$<HTMLButtonElement>('new-adventure'),drop=$<HTMLButtonElement>('delete-adventure-slot'),message=$('save-slot-message');
  for(let i=1;i<=3;i++){const raw=readAdventureSlot(i),button=document.createElement('button');button.type='button';button.className='save-slot'+(i===activeSlot?' active':'')+(!raw?' empty':'');button.innerHTML=`<strong>Ô lưu ${i}${i===activeSlot?' · đang chọn':''}</strong><small>${saveSlotLabel(raw)}</small>`;button.disabled=i===activeSlot;button.onclick=()=>{const url=new URL(location.href);url.searchParams.set('slot',String(i));location.assign(url.toString());};root.append(button);}
  const has=current!==null;play.disabled=!has||unreadableSlot||entryPending;play.textContent=has?'Chơi tiếp':'Chưa có bản lưu';fresh.disabled=has||entryPending;drop.hidden=!has;drop.disabled=!has;
  message.textContent=unreadableSlot?'Ô này có dữ liệu không đọc được. Bạn có thể chọn ô khác hoặc xóa bản lưu này.':has?`Ô ${activeSlot} đã có thế giới. Muốn tạo thế giới mới, hãy xóa bản lưu ô này trước.`:`Ô ${activeSlot} đang trống. Chọn Chơi mới để tạo và lưu thế giới đầu tiên.`;
}
if(isAdventure&&transient){
  $('save-slot-panel').hidden=true;$('new-adventure').hidden=true;
  const back=document.createElement('a');back.href='/adventure.html';back.textContent='Trở về chọn thế giới';document.querySelector('.menu-links')?.append(back);
}
if(isAdventure&&!transient){
  $('save-slot-help').textContent=accountId?'Ba ô lưu của '+account.displayName:'Ba ô lưu trên trình duyệt này';
  if(account?.id!=null){
    const link=document.createElement('a'),url=new URL(location.href);
    if(accountId)url.searchParams.set('saves','local');else url.searchParams.delete('saves');
    link.href=url.href;link.textContent=accountId?'Mở bản lưu cũ trên máy':'Mở bản lưu tài khoản';document.querySelector('.menu-links')?.append(link);
  }
  renderAdventureSlots();
  $('new-adventure').addEventListener('click',()=>{if(readAdventureSlot(activeSlot)||!adventureSession)return;try{const result=saveCoordinator?.write(JSON.stringify(adventureSession.snapshot()));if(result!=='saved'){ $('save-slot-message').textContent=result==='conflict'?'Ô lưu đã thay đổi ở tab khác. Tải lại trang để tiếp tục.':'Không ghi được ô lưu.';return;}newWorldRequested=true;renderAdventureSlots();const button=$<HTMLButtonElement>('play-adventure');button.disabled=false;button.textContent='Bắt đầu thế giới mới';button.click();}catch{ $('save-slot-message').textContent='Không tạo được bản lưu trong trình duyệt này.'; }});
  $('delete-adventure-slot').addEventListener('click',()=>{if(!readAdventureSlot(activeSlot))return;if(!window.confirm(`Xóa toàn bộ thế giới trong ô ${activeSlot}? Hành động này không thể hoàn tác.`))return;try{if(!saveCoordinator?.isCurrent()){location.reload();return;}window.localStorage.removeItem(activeAdventureKey);if(!accountId&&activeSlot===1)window.localStorage.removeItem(ADVENTURE_SAVE_KEY);location.reload();}catch{$('save-slot-message').textContent='Không xóa được bản lưu.';}});
}

avatarSelect.addEventListener('change', () => {
  activeAvatar = avatarId(avatarSelect.value);
  if (player) {
    const old = player;
    player = new ExplorerCharacter(activePreset.character, activeAvatar);
    player.root.position.copy(old.root.position);
    player.velocityY = old.velocityY; player.grounded = old.grounded;
    scene.remove(old.root); old.dispose(); scene.add(player.root); effects.reset();
  }
  if (adventureSession) {adventureSession.avatar = activeAvatar; saveCurrentWorld();}
  else try {window.localStorage.setItem('openworld-avatar-v2', activeAvatar);} catch { /* Keep the choice for this session. */ }
});

// Raycast / Mouse tile cursor & harvesting
const pointerNdc = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const hitPoint = new THREE.Vector3();
let downPos={x:0,y:0},lineStart:THREE.Vector3|null=null,nextPointerSample=0;
const draggingBuildLine=()=>!!adventure?.building&&['fence','stone_path','irrigation_canal','wood_bridge','stone_bridge'].includes(adventure.buildKind);
camCtrl.allowPrimaryDrag=()=>!draggingBuildLine();

function setPointerCoordinates(e:PointerEvent){
  pointerClient.x=e.clientX;pointerClient.y=e.clientY;
  pointerNdc.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
}

function pickPointer(target:THREE.Vector3){
  raycaster.setFromCamera(pointerNdc,camCtrl.activeCamera);
  const field=adventure?.movementTerrain??terrainField;
  return pickTerrainSurface(raycaster.ray,field,!adventure?.indoors,target);
}

renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  gamePointer.click(performance.now()/1000);
  downPos={x:e.clientX,y:e.clientY};
  lineStart=null;
  setPointerCoordinates(e);
  if(draggingBuildLine()&&player&&pickPointer(hitPoint))lineStart=hitPoint.clone();
});

renderer.domElement.addEventListener('pointermove',setPointerCoordinates);
renderer.domElement.addEventListener('pointerenter',setPointerCoordinates);
renderer.domElement.addEventListener('pointercancel',()=>{lineStart=null;});

renderer.domElement.addEventListener('pointerup',e=>{
  if(e.button!==0)return;
  const start=lineStart;
  lineStart=null;
  if(!player||!chunkManager||player.isActing)return;
  setPointerCoordinates(e);
  if(Math.hypot(e.clientX-downPos.x,e.clientY-downPos.y)>6){
    if(start&&draggingBuildLine()&&pickPointer(hitPoint))adventure?.placeLine(start,hitPoint);
    return;
  }

  if(pickPointer(hitPoint)){
    if (adventure?.click(hitPoint, effects)) return;
    const res = chunkManager.beginHarvestAt(hitPoint.x, hitPoint.z, player.root.position.x, player.root.position.z, player.root.position.y);
    const target = res ? new THREE.Vector3(res.x, res.y, res.z) : hitPoint;
    const direction = target.clone().sub(player.root.position).setY(0).normalize();
    player.beginAction(target, res ? harvestAnimation(res.kind) : 'attack');
    if (res) effects.swing(res.x, res.y, res.z, direction);
    else {
      effects.swing(player.root.position.x + direction.x * 1.3, player.root.position.y, player.root.position.z + direction.z * 1.3, direction);
    }
  }
});

// Input handling
const keys = new Set<string>();
const gamepad=new GamepadInput();let dodgeQueued=false;
let jumpQueued = false;

window.addEventListener('keydown', (e) => {
  if(adventure?.storyInput(e)){keys.clear();jumpQueued=false;return;}
  if (e.code === 'Escape' && adventure && !e.repeat) {adventure.togglePause(); keys.clear(); jumpQueued = false; return;}
  if (document.activeElement instanceof HTMLInputElement||document.activeElement instanceof HTMLSelectElement||document.activeElement instanceof HTMLTextAreaElement||document.activeElement?.getAttribute('contenteditable')==='true') return;
  const code = e.code;
  if(code==='KeyK'&&adventure&&!e.repeat){adventure.toggleJournal();keys.clear();jumpQueued=false;return;}
  if (code === 'KeyM' && adventure && !e.repeat) {adventure.toggleMap(); keys.clear(); jumpQueued = false; return;}
  if (code === 'KeyI' && adventure && !e.repeat) {adventure.toggleInventory(); keys.clear(); jumpQueued = false; return;}
  if (adventure?.paused) return;
  if(code==='KeyX'&&!e.repeat&&adventure&&!adventure.paused)dodgeQueued=true;
  if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
  if (adventure && !e.repeat) {
    if (code === 'KeyC') adventure.toggleInventory();
    if (code === 'KeyB') adventure.toggleBuild();
    if (code === 'KeyH') adventure.heal();
    if (code === 'KeyF' && !e.repeat) adventure.drinkAtWater();
    if (/^Digit[1-9]$/.test(code)) adventure.useSlot(Number(code.slice(-1)));
    if (code === 'KeyG') {adventure.interact(); effects.reset();}
    if (code === 'KeyR' && !e.repeat) {if(adventure.building)adventure.rotateBuild();else adventure.pickup();}
  }
  if (code === 'Space' && !e.repeat) jumpQueued = true;
  if (code === 'KeyQ' && !e.repeat) {if(adventure)adventure.switchHand();else camCtrl.rotateStep(Math.PI * 0.25);}
  if (code === 'KeyE' && !e.repeat) camCtrl.rotateStep(-Math.PI * 0.25);
  if (code === 'KeyN' && !e.repeat && !isAdventure) cycleWeather();
  if (code === 'KeyL' && !e.repeat && !isAdventure) sunAngle += Math.PI / 4;
  keys.add(code);
});

window.addEventListener('keyup', (e) => {keys.delete(e.code);adventure?.storyRelease(e);});
window.addEventListener('blur', () => {keys.clear(); jumpQueued = false; if (adventure && !adventure.paused) adventure.togglePause();});

presetSelect.addEventListener('change', () => {
  const next = WORLD_PRESETS[presetSelect.value];
  if (next) buildWorld(next.id, next.defaultSeed);
});

randomSeedBtn.addEventListener('click', () => {
  const nextSeed = Math.floor(1000 + Math.random() * 89999);
  buildWorld(activePreset.id, nextSeed);
});

document.getElementById('preview-origin')?.addEventListener('click', () => buildWorld('video-grove', ADVENTURE_SEED));
seedInput.addEventListener('change', () => {
  const parsed = Number.parseInt(seedInput.value, 10);
  if (Number.isInteger(parsed) && parsed > 0 && parsed <= 2147483647) buildWorld(activePreset.id, parsed);
});

respawnBtn.addEventListener('click', () => {
  if (player) player.placeAt(2.4, 2.4, terrainField);
});

camToggleBtn.hidden=camCtrl.fixedAngle;
camToggleBtn.addEventListener('click', () => {
  const mode = camCtrl.toggleMode();
  const label = mode === 'isometric' ? 'Góc nhìn: ô vuông' : 'Góc nhìn: sau nhân vật';
  camToggleBtn.textContent = label;
  const menuButton=document.getElementById('adventure-camera-mode');
  if(menuButton)menuButton.textContent=label;
});
if(isAdventure&&!camCtrl.fixedAngle){
  const button=document.createElement('button');
  button.id='adventure-camera-mode';
  button.type='button';
  button.textContent='Góc nhìn: ô vuông';
  button.onclick=()=>camToggleBtn.click();
  document.querySelector('#adventure-menu .menu-card')?.append(button);
}

window.addEventListener('resize', () => {
  camCtrl.resize();
  resizeRenderer();
});

const colorReview=isAdventure&&qaParams.get('debug')==='1'?new SceneColorReview(renderer,()=>({seed:terrainField.seed,position:player?.root.position.toArray(),hour:adventureSession?.survival.hour,weather:adventureSession?.survival.weather,biome:player?terrainField.biomeLabelAt(player.root.position.x,player.root.position.z):'',quality:gameSettings.quality,bloom:gameSettings.bloom,activeChunks:chunkManager?.activeChunkCount,pendingChunks:chunkManager?.pendingChunkCount}),()=>!!chunkManager&&chunkManager.pendingChunkCount===0):null;
const reviewDefaultZoom=camCtrl.isoZoom;
const mapReview=isAdventure&&mapReviewEnabled(qaParams)&&adventureSession?new MapVisualReview(qaParams,{
 canvas:renderer.domElement,
 apply:pose=>{const p=mapReviewPoint(pose);adventure!.reviewMapAt({...p,y:0});const max=streamingWindow(32,innerWidth/innerHeight,Math.PI/6,gameSettings.quality==='low').maxZoom;camCtrl.resetIsometric(pose.zoom==='far'?max:Math.min(reviewDefaultZoom,max),player!.root.position);camCtrl.update(player!.root.position,1,terrainField);effects.reset();forestPerformance.suspend();},
 pinClock:pose=>{adventureSession!.survival.elapsed=((pose.day-1)*24+pose.hour-8)/24*DAY_SECONDS;adventureSession!.survival.weather='clear';adventureSession!.survival.weatherRemaining=600;},
 ready:()=>!!chunkManager&&chunkManager.activeChunkCount>=9&&chunkManager.pendingChunkCount===0&&!adventure?.mapReviewStats.flowers.pending,
 metadata:()=>({build:document.querySelector('script[src*="/openworld/openworld.js"]')?.getAttribute('src'),seed:terrainField.seed,generation:adventureSession!.worldGeneration,position:player?.root.position.toArray(),hour:adventureSession!.survival.hour,day:adventureSession!.survival.day,weather:adventureSession!.survival.weather,zoom:camCtrl.isoZoom,yaw:camCtrl.yaw,viewport:[innerWidth,innerHeight],logicalPixels:[renderer.domElement.width,renderer.domElement.height],settings:{...gameSettings},chunks:{active:chunkManager?.activeChunkCount,pending:chunkManager?.pendingChunkCount},visuals:adventure?.mapReviewStats})
}):null;
if(mapReview)renderer.debug.onShaderError=(gl,program,vs,fs)=>{const error={program:gl.getProgramInfoLog(program),vertex:gl.getShaderInfoLog(vs),fragment:gl.getShaderInfoLog(fs)};console.error('Map review shader error',error);mapReview.shaderError(error);};
// Main loop
const moveVec = new THREE.Vector2();
const renderBufferSize = new THREE.Vector2();
const spriteLightDirection = new THREE.Vector3();
const crystalEffectPosition = new THREE.Vector3();
document.addEventListener('visibilitychange',()=>forestPerformance.suspend());
let previousRender=0;let shadowClock=0,lastCpu=0,lastRender=0,lastCalls=0,lastTriangles=0;let prevTime = performance.now();const trip={frames:0,ms:0,maxMs:0,over33:0,maxCpu:0,maxRender:0,waitSpikes:0,regions:new Set<string>()};const tripOutput=document.createElement("output");tripOutput.id="performance-trip";tripOutput.hidden=qaParams.get("debug")!=="1";document.querySelector("#adventure-menu .menu-card")?.append(tripOutput);const frameSamples:number[]=[];let frameCounter=0;const performanceOutput=document.createElement('output');performanceOutput.id='performance-readout';performanceOutput.hidden=new URLSearchParams(location.search).get('debug')!=='1';document.querySelector('#adventure-menu .menu-card')?.append(performanceOutput);const captureOutput=document.createElement('output');captureOutput.id='forest-performance-capture';captureOutput.hidden=qaParams.get('debug')!=='1';document.querySelector('#adventure-menu .menu-card')?.append(captureOutput);if(qaParams.get('debug')==='1'){const scenario=document.createElement('select');scenario.setAttribute('aria-label','Cảnh đo hiệu năng');for(const label of ['Rừng dày','Bến Lau','Đầm Lầy','Boss VFX','Đồng Hoa Lam Tinh','Cổng Nguyệt','Cây Mẹ','Hồ Gương Trăng','Hang']){const option=document.createElement('option');option.value=option.textContent=label;scenario.append(option);}document.querySelector('#adventure-menu .menu-card')?.append(scenario);const reset=document.createElement('button');reset.id='reset-performance';reset.textContent='Đo lại hiệu năng';reset.onclick=()=>{forestPerformance.start(scenario.value,{build:document.querySelector('script[src*="/openworld/openworld.js"]')?.getAttribute('src'),canvasPixels:[renderer.domElement.width,renderer.domElement.height],browser:navigator.userAgent,cpuThreads:navigator.hardwareConcurrency,seed:terrainField.seed,generation:adventureSession?.worldGeneration,viewport:[innerWidth,innerHeight],pixelRatio:devicePixelRatio,settings:{...gameSettings}});frameSamples.length=0;frameCounter=0;trip.frames=trip.ms=trip.maxMs=trip.over33=trip.maxCpu=trip.maxRender=trip.waitSpikes=0;trip.regions.clear();tripOutput.textContent='';performanceOutput.textContent='Đang chờ lượt đo mới';};document.querySelector('#adventure-menu .menu-card')?.append(reset);}
let fpsAcc = 0;
let fpsFrames = 0;
let fpsDisplay = 60;
let previousIndoor = adventureSession?.indoors ?? false;
let nextNormalScan = 0, lastNormalSetting = normalMapsEnabled;
let renderWindowMs = 0, renderWindowFrames = 0, healthyWindows = 0;
let shadowWasEnabled = true;

function tick(now: number): void {
  requestAnimationFrame(tick);mapReview?.beforeFrame();const cpuStart=performance.now();renderer.info.reset();if(!isAdventure||!adventure?.hasStarted||adventure.paused||document.hidden)forestPerformance.suspend();if(captureOutput.textContent!==forestPerformance.status)captureOutput.textContent=forestPerformance.status;
  performanceOutput.hidden=qaParams.get("debug")!=="1"&&!gameSettings.showFps;
  if(document.hidden){prevTime=now;return;}
  if(adventure?.paused&&chunkManager?.pendingChunkCount===0&&now-previousRender<100){prevTime=now;return;}previousRender=now;
  const frameMs=now-prevTime;if(isAdventure&&adventure?.hasStarted&&!adventure.paused&&!document.hidden){forestPerformance.frame({ms:frameMs,cpu:lastCpu,render:lastRender,calls:lastCalls,triangles:lastTriangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures});trip.frames++;trip.ms+=frameMs;trip.maxMs=Math.max(trip.maxMs,frameMs);trip.maxCpu=Math.max(trip.maxCpu,lastCpu);trip.maxRender=Math.max(trip.maxRender,lastRender);if(frameMs>33){trip.over33++;if(lastCpu+lastRender<16)trip.waitSpikes++;}if(player&&!adventure.indoors)trip.regions.add(Math.floor(player.root.position.x/28)+","+Math.floor(player.root.position.z/28));frameSamples.push(frameMs);if(frameSamples.length>600)frameSamples.shift();if(++frameCounter%60===0){tripOutput.textContent='Toàn lượt đo: '+trip.frames+' khung · '+trip.regions.size+' vùng đã đi qua · '+Math.round(trip.frames*1000/trip.ms)+' FPS TB · lớn nhất '+trip.maxMs.toFixed(1)+' ms · '+trip.over33+' khung >33 ms · CPU max '+trip.maxCpu.toFixed(1)+' ms · render max '+trip.maxRender.toFixed(1)+' ms · '+trip.waitSpikes+' khoảng chờ dài với công việc <16 ms';const sorted=[...frameSamples].sort((a,b)=>a-b);performanceOutput.textContent='Khung hình thực: '+Math.round(1000*frameSamples.length/frameSamples.reduce((n,v)=>n+v,0))+' FPS TB · trung vị '+Math.round(1000/(sorted[Math.floor(sorted.length*.5)]||16.7))+' FPS · p95 '+sorted[Math.floor(sorted.length*.95)].toFixed(1)+' ms · lớn nhất '+sorted.at(-1)!.toFixed(1)+' ms · '+frameSamples.length+' mẫu · CPU '+lastCpu.toFixed(1)+' ms · render '+lastRender.toFixed(1)+' ms · '+lastCalls+' lệnh vẽ';}}
  const realDt = Math.min(0.05, frameMs / 1000);
  if(gameSettings.quality==='low' && renderScale!==.75){
    renderScale=.75;
    resizeRenderer();
  }else if(gameSettings.quality==='high' && !adventure?.paused && !mapReview){
    renderWindowMs+=Math.min(100,frameMs);
    renderWindowFrames++;
    if(renderWindowMs>=2400){
      const average=renderWindowMs/renderWindowFrames;
      healthyWindows=average<20?healthyWindows+1:0;
      const next=average>30?Math.max(.75,renderScale-.125):healthyWindows>=3?Math.min(1,renderScale+.125):renderScale;
      if(next!==renderScale){renderScale=next;resizeRenderer();healthyWindows=0;}
      renderWindowMs=renderWindowFrames=0;
    }
  }
  const dt = adventure ? adventure.simulationDelta(realDt) : realDt;
  prevTime = now;

  fpsAcc += Math.max(0,frameMs) / 1000;
  fpsFrames++;
  if (fpsAcc >= 0.4) {
    fpsDisplay = Math.round(fpsFrames / fpsAcc);
    fpsAcc = 0;
    fpsFrames = 0;
  }

  let mx = 0;
  let mz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx += 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx -= 1;
  const pad=gamepad.sample(isAdventure?navigator.getGamepads?.().find(p=>p?.connected)??null:null);mx+=pad.x;mz+=pad.z;
  const choosingRunes=adventure?.magicPad(pad);
  if(!choosingRunes)for(const button of pad.pressed){if(adventure?.inventoryPad(button))continue;if(button===9)adventure?.togglePause();if(button===8)adventure?.toggleInventory();if(button===5)adventure?.toggleMap();if(!adventure?.paused){if(button===0)jumpQueued=true;if(button===1)dodgeQueued=true;if(button===2)adventure?.interact();if(button===3)adventure?.pickup();if(button===7)adventure?.gamepadAction(effects);}}
  if(pad.look&&adventure&&!adventure.paused)camCtrl.rotateStep(-pad.look*dt);
  moveVec.set(mx, mz);
  if (moveVec.lengthSq() > 1) moveVec.normalize();

  const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight')||pad.sprint;

  if (player && chunkManager && monument) {
    const indoors = adventure?.indoors ?? false;
    const movementTerrain = adventure?.movementTerrain ?? terrainField;
    if(!indoors){const view=streamingWindow(camCtrl.isoZoom,innerWidth/innerHeight,camCtrl.pitch,gameSettings.quality==='low');if(isAdventure){camCtrl.maxIsoZoom=view.maxZoom;if(camCtrl.isoZoom>view.maxZoom){camCtrl.isoZoom=view.maxZoom;camCtrl.resize();}}chunkManager.viewRadius=isAdventure?view.radius:Math.min(4,Math.max(2,Math.ceil(Math.max(camCtrl.isoZoom/Math.sin(camCtrl.pitch),camCtrl.isoZoom*innerWidth/innerHeight)*1.15/28)+1));chunkManager.update(player.root.position.x,player.root.position.z);}
    if(entryPending&&adventure){const ready=indoors||chunkManager.activeChunkCount>=9,button=$<HTMLButtonElement>('play-adventure'),fresh=$<HTMLButtonElement>('new-adventure');const hasSlot=transient||!!readAdventureSlot(activeSlot);button.disabled=unreadableSlot||!ready||(!hasSlot&&!newWorldRequested);fresh.disabled=!ready||hasSlot;if(ready){entryPending=false;if(!adventureSession!.dead){button.textContent=unreadableSlot?'Bản lưu không đọc được':hasSlot?'Chơi tiếp':newWorldRequested?'Bắt đầu thế giới mới':'Chưa có bản lưu';fresh.textContent=hasSlot?'Xóa ô để tạo mới':'Chơi mới';}}else if(!adventureSession!.dead){button.textContent='Đang vào khu rừng…';fresh.textContent='Đang chuẩn bị…';}}
    chunkManager.root.visible = !indoors; monument.group.visible = !indoors; waterMesh.visible = !indoors; skyDome.visible = !indoors;
    if (indoors !== previousIndoor) {effects.reset(); camCtrl.impact.reset(); camCtrl.update(player.root.position, 1, movementTerrain); previousIndoor = indoors;}
    const colliders = [...indoors ? [] : chunkManager.getNearbyColliders(player.root.position.x,player.root.position.z,6), ...adventure?.getColliders() ?? []];

    if(adventure?.steer(moveVec, camCtrl.yaw, dt, effects))jumpQueued=true;
    if(dodgeQueued&&adventureSession&&!adventure?.paused&&!player.isSwimming)adventureSession.tryDodge(moveVec.lengthSq()>.01);dodgeQueued=false;
    if (adventureSession) {player.equippedWeapon = adventureSession.survival.weaponVisual; player.movementFactor = adventureSession.survival.moveFactor*adventureSession.dodge.multiplier; player.bodyArmor = !!adventureSession.survival.bodyItem;player.armorVisual=Object.fromEntries(adventureSession.survival.armorItems.map(i=>[GEAR[i.id].slot,i.id]));}
    if(dt>0)player.update(dt, moveVec, camCtrl.yaw, sprint && (!adventureSession || adventureSession.survival.canSprint), jumpQueued && !adventure?.paused, movementTerrain, colliders, adventureSession?.chapter.inFloatingGrove(player.root.position.x,player.root.position.z)?1.5:1);
    jumpQueued = false;

    // Keep water & shadow frustum centered on player for infinite chunks
    const px = player.root.position.x;
    const pz = player.root.position.z;
    const t = now * 0.001;
    updateSpriteMotion(t);
    updateCoverFocus(px,pz);
    updateRiverSurface(t);
    updateSpriteWater(activePreset.terrain.waterLevel,!indoors);
    effects.trackPlayer(player.root.position, player.grounded || player.isSwimming, player.isWading, activePreset.terrain.waterLevel);
    waterMesh.position.set(px, activePreset.terrain.waterLevel + Math.sin(t * 1.4) * 0.03, pz);

    const sunOffset = activePreset.atmosphere.sunPosition;
    const sunlight = adventureSession?.survival.sunlight ?? 1;
    const lightYaw = adventureSession ? (adventureSession.survival.hour - 6) / 24 * Math.PI * 2 : camCtrl.yaw + Math.PI + sunAngle - Math.PI / 3;
    const lightRadius = Math.hypot(sunOffset[0], sunOffset[2]);
    sunLight.position.set(px + (adventureSession ? Math.cos(lightYaw) : Math.sin(lightYaw)) * lightRadius, player.root.position.y + (adventureSession ? Math.max(0.08, sunlight) * lightRadius : sunOffset[1]), pz + (adventureSession ? Math.sin(lightYaw) : Math.cos(lightYaw)) * lightRadius);
    sunLight.target.position.copy(player.root.position);
    sunLight.target.updateMatrixWorld();

    // Animate center crystal monument
    monument.crystalMesh.position.y = 1.65 + Math.sin(t * 2.2) * 0.14;
    monument.crystalMesh.rotation.y = t * 0.9;
    monument.crystalCapMesh.position.y = 3.2 + Math.sin(t * 2.2 + 0.8) * 0.1;
    monument.crystalCapMesh.rotation.y = -t * 0.35;
    monument.crystalLight.intensity = 4.0 + Math.sin(t * 3.5) * 0.6;
    monument.crystalGlow.position.y = monument.crystalMesh.position.y;
    monument.crystalGlow.material.opacity = 0.4 + Math.sin(t * 2.2) * 0.08 + nightBlend * 0.2;

    nightBlend = THREE.MathUtils.damp(nightBlend, adventureSession ? 1 - THREE.MathUtils.smoothstep(sunlight, -0.15, 0.22) : weatherMode === 0 ? 0 : 1, adventureSession ? 0.6 : 3, dt);
    cloudBlend = THREE.MathUtils.damp(cloudBlend, adventureSession && adventureSession.survival.weather !== 'clear' ? 1 : 0, 0.25, dt);
    rainBlend = THREE.MathUtils.damp(rainBlend, ['rain','snow'].includes(adventureSession?.survival.weather??'') ? 1 : 0, 0.4, dt);
    if (adventureSession) {rain.root.visible = rainBlend > 0.01; (rain.root.material as THREE.LineBasicMaterial).opacity = 0.32 * rainBlend;}
    const atm = activePreset.atmosphere;
    sunLight.intensity = THREE.MathUtils.lerp(atm.sunIntensity, 0.24, nightBlend) * (1 - cloudBlend * 0.55);
    if (indoors) sunLight.intensity = 0;
    sunLight.color.set(atm.sunColor).lerp(weatherColor.set('#ffc18a'), adventureSession ? Math.max(0, 1 - Math.abs(sunlight) * 3) * (1 - nightBlend) : 0);
    hemiLight.intensity = THREE.MathUtils.lerp(atm.hemiIntensity, 0.38, nightBlend);
    if (indoors) hemiLight.intensity = 1.1;
    hemiLight.color.set(atm.hemiSky).lerp(weatherColor.set('#617dac'), nightBlend);
    skyMat.color.setRGB(1, 1, 1).lerp(weatherColor.set('#172432'), nightBlend);
    skyMat.color.multiplyScalar(1 - cloudBlend * 0.22);
    weatherColor.set(atm.fogColor).lerp(nightColor, nightBlend);
    if (indoors) weatherColor.set('#0c1113');
    (scene.background as THREE.Color).copy(weatherColor);
    (scene.fog as THREE.Fog).color.copy(weatherColor);
    monument.crystalLight.intensity *= 1 + nightBlend * 2;
    cloudTime.value+=dt;cloudCoverage.value=indoors||gameSettings.quality==='low'?0:cloudBlend;forestWind.value=adventureSession?.survival.weather==='rain'?1.8:adventureSession?.survival.weather==='snow'?1.3:.8;
    rain.snow=adventureSession?.survival.weather==='snow';(rain.root.material as THREE.LineBasicMaterial).color.set(rain.snow?'#f2f5ff':'#a1c4dc');rain.update(dt,player.root.position);
    if (indoors) rain.root.visible = false;
    if(adventureSession){const sky=skyAt(adventureSession.survival.hour);updateSkyDome('#'+sky.top.getHexString(),'#'+sky.bottom.getHexString());sunLight.color.copy(sky.sun);sunLight.intensity=indoors?0:sky.sunI*(1-cloudBlend*.45);hemiLight.intensity=adventure?.cave.active ? .28+gameSettings.caveBrightness*.7 : indoors ? 1.1 : sky.hemiI*1.18;weatherColor.copy(indoors?new THREE.Color('#0c1113'):sky.fog);(scene.background as THREE.Color).copy(weatherColor);(scene.fog as THREE.Fog).color.copy(weatherColor);const fog=scene.fog as THREE.Fog;fog.near=indoors?120:60+(chunkManager.viewRadius-.8)*14;fog.far=indoors?260:60+chunkManager.viewRadius*21;if(!indoors&&adventureSession.survival.weather==='fog'){fog.near=Math.min(50,fog.near);fog.far=Math.min(85,fog.far);}(stars.material as THREE.PointsMaterial).opacity=nightBlend*.8;moon.visible=nightBlend>.5;moon.position.set(-Math.cos(lightYaw)*170,90,-Math.sin(lightYaw)*170);moon.lookAt(0,0,0);ambient.update(dt,player.root.position,nightBlend,indoors,adventureSession.structures);}


    camCtrl.update(player.root.position, realDt, movementTerrain);
    spriteFill.position.copy(sunLight.position);
    spriteFill.target.position.copy(player.root.position);
    spriteFill.target.updateMatrixWorld();
    spriteFill.intensity = THREE.MathUtils.lerp(1.35, 0.30, nightBlend);
    if (indoors) spriteFill.intensity = 1.2;
    player.faceCamera(camCtrl.activeCamera);
    updateSpriteFocus(camCtrl.activeCamera, player.root.position, renderer.getDrawingBufferSize(renderBufferSize));
    if(!indoors)chunkManager.faceCamera(camCtrl.activeCamera);
    for (const impact of chunkManager.updateActions(indoors ? 0 : dt, feedback => {
      if (!adventureSession) return true;
      const result = adventureSession.harvestHit(feedback.id, feedback.kind, feedback); showResourceToast(result.text);
      if (!result.completed) {effects.impact(feedback.x, feedback.y, feedback.z, feedback.kind); camCtrl.impact.trigger(0.06); player!.pauseOnImpact(); saveCurrentWorld();}
      return result.completed;
    })) {
      effects.impact(impact.x, impact.y, impact.z, impact.kind);
      camCtrl.impact.trigger(impact.kind === 'boulder' || impact.kind === 'ruin_pillar' ? 0.10 : 0.065);
      player.pauseOnImpact();
      if (!adventureSession) showResourceToast(impact.rewardText);
      saveCurrentWorld();
    }
    adventure?.update(dt, player, camCtrl.activeCamera, effects, camCtrl, realDt);
    if(adventureSession?.regrown.length){for(const r of adventureSession.regrown.splice(0)){chunkManager.regrow(r.id,r.x,r.z);adventureSession.removed.delete(r.id);}saveCurrentWorld();}
    crystalEffectPosition.copy(monument.group.position); crystalEffectPosition.y += monument.crystalMesh.position.y;
    effects.update(adventure?.paused?0:realDt, camCtrl.activeCamera, crystalEffectPosition);
    if(now >= nextNormalScan || normalMapsEnabled !== lastNormalSetting){
      nextNormalScan=now+250;
      lastNormalSetting=normalMapsEnabled;
      if(!indoors) applySpriteNormalMapping(chunkManager.root, normalMapsEnabled);
      if(adventure) applySpriteNormalMapping(adventure.root, normalMapsEnabled);
      if(adventure&&indoors) applySpriteNormalMapping(adventure.interior.root, normalMapsEnabled);
    }
    applySpriteNormalMapping(player.root, normalMapsEnabled);
    spriteLightDirection.copy(spriteFill.position).sub(spriteFill.target.position).normalize();
    const shadowOpacity = THREE.MathUtils.lerp(0.26, 0, nightBlend);
    if(!indoors)chunkManager.updateSpriteShadows(spriteLightDirection, shadowOpacity);
    player.updateSpriteShadow(spriteLightDirection, shadowOpacity);

    if(!pointerInWorld||adventure?.paused||adventureSession?.dead){
      adventure?.updateBuildPreview(null);
      updateSpriteHover(null);
      gamePointer.hide();workTooltip.show(null,0,0);
      nextPointerSample=0;
    }else if(now>=nextPointerSample){
      nextPointerSample=now+1000/30;
      adventure?.updateBuildPreview(null);
      if(pickPointer(hitPoint)){
        const {gx, gz} = movementTerrain.worldToGrid(hitPoint.x, hitPoint.z);
        const ts = movementTerrain.preset.tileSize;
        const cx = (gx + 0.5) * ts;
        const cz = (gz + 0.5) * ts;
        const cy = movementTerrain.heightAt(cx, cz);
        workTooltip.show(adventureSession&&!adventure?.building?inspectWorkAt(adventureSession,hitPoint):null,pointerClient.x,pointerClient.y);
        const hover=adventure?.pointerAt(hitPoint),natural=!indoors?chunkManager.hoverAt(hitPoint.x,hitPoint.z):null;
        updateSpriteHover(hover?.target??natural);
        let state:GamePointerState=hover?.state??(natural?'harvest':'move');
        const cursorPoint={x:cx,y:cy,z:cz};
        if(adventure?.building||adventure?.arrangingInterior){if(indoors){cursorPoint.x=hitPoint.x;cursorPoint.z=hitPoint.z;}state=adventure.updateBuildPreview(cursorPoint)?'build':'blocked';}
        else if(hover?.target){cursorPoint.x=hover.target.x;cursorPoint.z=hover.target.z;cursorPoint.y=movementTerrain.heightAt(cursorPoint.x,cursorPoint.z);}
        else if(natural){cursorPoint.x=natural.x;cursorPoint.z=natural.z;cursorPoint.y=movementTerrain.heightAt(natural.x,natural.z);}
        if(!indoors&&cursorPoint.y<movementTerrain.waterLevelAt(cursorPoint.x,cursorPoint.z)){cursorPoint.y=movementTerrain.waterLevelAt(cursorPoint.x,cursorPoint.z);if(state==='move')state='water';}
        gamePointer.update(cursorPoint,state,true,now/1000,renderer.domElement.height*Math.abs(camCtrl.activeCamera.projectionMatrix.elements[5])*.5);
      }else{updateSpriteHover(null);gamePointer.hide();workTooltip.show(null,0,0);}
    }

    const p = player.root.position;
    document.documentElement.style.setProperty('--health-vignette',String(adventureSession?Math.max(0,(40-adventureSession.hp)/70):0));
    document.documentElement.style.setProperty('--rot-vignette',String(adventureSession?.chapter.fogWarning(player.root.position)??0));
    const biome = terrainField.biomeLabelAt(p.x, p.z);
    const region = chunkManager.generator.distribution.labelAt(p.x, p.z);
    const state = !player.grounded ? 'Nhảy' : player.isSwimming ? 'Bơi' : player.isWading ? 'Lội nước' : player.speed > 0.4 ? (player.isSprinting ? 'Chạy nhanh' : 'Đi bộ') : 'Đứng yên';
    statusEl.textContent = `FPS: ${fpsDisplay} · Chunks: ${chunkManager.activeChunkCount}${chunkManager.pendingChunkCount ? ` (+${chunkManager.pendingChunkCount} đang tải)` : ''} · ${biome} / ${region} · ${state} · (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})`;
  }

  const camera = camCtrl.activeCamera;
  // Three.js layers filter lights by camera, not by individual mesh. Separate passes
  // are required to keep the sprite sunlight off the ground and vice versa.
  const shadowEnabled=gameSettings.quality!=='low'&&!adventure?.indoors;
  if(shadowEnabled!==shadowWasEnabled){renderer.shadowMap.enabled=shadowEnabled;shadowWasEnabled=shadowEnabled;renderer.shadowMap.needsUpdate=shadowEnabled;}
  shadowClock+=realDt;
  if(shadowEnabled&&shadowClock>=.2){renderer.shadowMap.needsUpdate=true;shadowClock=0;}
  const renderStart=performance.now();lastCpu=renderStart-cpuStart;
  pixelPost.setEffects(gameSettings.bloom&&gameSettings.quality!=='low',!!adventureSession?.story.dream.active,renderStart);
  pixelPost.begin(renderer);
  const background = scene.background;
  const originalMask = camera.layers.mask;
  const sceneAutoUpdate=scene.matrixWorldAutoUpdate,cameraAutoUpdate=camera.matrixWorldAutoUpdate;
  try{
    camera.layers.set(0);
    renderer.autoClear = true;
    renderer.render(scene, camera);
    camera.layers.set(SPRITE_LIGHT_LAYER);
    renderer.autoClear = false;
    scene.background = null;
    // Both passes use the same transforms and only differ by their light/object layers.
    scene.matrixWorldAutoUpdate=false;
    camera.matrixWorldAutoUpdate=false;
    renderer.render(scene, camera);
  }finally{
    scene.background = background;
    camera.layers.mask = originalMask;
    scene.matrixWorldAutoUpdate=sceneAutoUpdate;
    camera.matrixWorldAutoUpdate=cameraAutoUpdate;
  }
  pixelPost.present(renderer);lastRender=performance.now()-renderStart;lastCalls=renderer.info.render.calls;lastTriangles=renderer.info.render.triangles;colorReview?.afterRender();mapReview?.afterRender();
}

requestAnimationFrame(tick);
