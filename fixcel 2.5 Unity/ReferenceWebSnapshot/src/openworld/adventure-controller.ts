import {snapInterior} from './interior-grid.ts';
import {isPlayerBridge,bridgeDeckPoint,buildPlayerBridge} from './player-bridge.ts';
import {structureCondition} from './structure-condition.ts';
import {architectureBodyColliders,rectangularBodyColliders} from './architecture-colliders.ts';
import {villageSafePosition} from './village-safe-position.ts';
import {houseLotSize} from './building-footprint.ts';
import {setupCivicLamp,updateCivicLamp} from './civic-lamp.ts';
import {orientedBuildingArt} from './public-building-art.ts';
import {TownHud} from './town-hud.ts';
import {ConstructionView} from './construction-view.ts';
import {buildingFacing,rotationQuarter} from './construction.ts';
import {FARM_BUILDING_ART} from './farm-building-art.ts';
import {attachGroundedBuilding,updateGroundedBuilding} from './building-ground-projection.ts';
import {buildIrrigationChannel,updateIrrigationChannel} from './irrigation-view.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {houseExteriorWidth,houseDoorOffset,architectureFor} from './building-architecture.ts';
import {colliderGrid} from './collider-grid.ts';
import {landmarkSprite} from './landmark-25d.ts';
import {harvestAnimation} from './harvesting.ts';
import type {GamePointerState} from './game-pointer.ts';
import {forestPerformance} from './forest-performance.ts';
import {mapReviewEnabled} from './map-review.ts';
import {nightKey as whisperNight} from './magic.ts';
import {RESONANCE_POINT} from './chapter-gameplay.ts';
import {handcraftedSite,nearbyStorySites} from './handcrafted-sites.ts';
import {WELL_VOICES} from './story-chapter.ts';
import {deepCavePoints,crystalWorldCell,crystalCaveNodes}from './chapter-cave-layout.ts';
import {damWaterLevel,damCaveDoor}from './chapter-waterworks.ts';
import {CHAPTER_CREATURES,chapterCreatureVisible} from './chapter-creatures.ts';
import {chapterActorFrame} from './sprite-assets.ts';
import {QUEST_ITEMS} from './chapter-items.ts';
import {ChapterMemory} from './chapter-memory.ts';
import {chapterTestPanel} from './chapter-test-panel.ts';
import {ChapterMagicView} from './chapter-magic-view.ts';
import {ChapterCave} from './chapter-cave.ts';
import {ChapterEncounterView} from './chapter-encounter-view.ts';
import {ChapterInterface} from './chapter-interface.ts';
import {SPELLS,fullMoonNight,moonPower,type SpellId,type RuneId} from './magic.ts';
import {waterViewPoint} from './water-view.ts';
import {StoryInterface} from './story-interface.ts';
import {StoryWorld} from './story-world.ts';
import {HEAT_STATIONS} from './station-fuel.ts';
import {OutdoorLamps,buildPenGate,fenceForStructures,buildPavers} from './base-dressing-view.ts';
import {buildLine,buildLineRotation} from './base-dressing.ts';
import {CATALOG_RECIPES} from './catalog-data.ts';
import {LandmarkView} from './landmark-view.ts';
import {CaveHazardView} from './cave-hazard-view.ts';
import {gameSettings,settingsPanel} from './game-settings.ts';
import {caveSites} from './cave-sites.ts';
import {worldSites} from './world-sites.ts';
import {chapterRingAt as ringAt} from './difficulty.ts';
import {FishingView}from './fishing-view.ts';
import {NavigationJobs,type NavPoint}from './navigation.ts';
import {FarmView}from './farm-view.ts';
import {isCropSeed,type CropSeed}from './farming.ts';
import {RealmWorld} from './realm-world.ts';
import {RealmPanel} from './realm-panel.ts';
import {furnitureExtent} from './art-style.ts';
import {ProjectileView} from './projectile-view.ts';
import {AdventureAudio,type ChapterScore} from './adventure-audio.ts';
import type {PadInput} from './gamepad.ts';
import {MeadowBees} from './meadow-bees.ts';
import {WorldSitesView} from './world-sites-view.ts';
import {WildlifeView} from './wildlife-view.ts';
import {ANIMALS,STATION_NAMES} from './catalog-data.ts';
import {redrawnProp} from './sprite-assets.ts';
import {CaveSystem} from './cave-system.ts';
import {ImpactClock,PushOffset} from './combat-feedback.ts';
import {foodInfo} from './food.ts';
import {ExpeditionMap} from './expedition-map';
import * as THREE from 'three';
import {AdventureSession, BUILDINGS, type StructureKind, type AdventureWorld, type Point} from './adventure-session';
import {GEAR, type GearId} from './survival';
import {InventoryView} from './inventory-view';
import {InteriorWorld} from './interior';
import {GroundItemView} from './ground-item-view';
import {HOUSES, PROCESSING, BLUEPRINTS, RESOURCES, type BlueprintId} from './homestead';
import type {PropKind} from './presets';
import {getPixelSpriteTexture, getPixelSpriteNormalTexture} from './pixel-sprites';
import {createLitSpriteMaterial, SPRITE_LIGHT_LAYER} from './sprite-lighting';
import {animateStationSprite} from './station-visual.ts';
import {buildPropTemplate, type Collider} from './props';
import type {TerrainField} from './terrain';
import type {ExplorerCharacter} from './character';
import type {ActionEffects} from './effects';
import type {WorldCameraController} from './camera';

interface Context {admin:boolean;slotKey:string;player(): ExplorerCharacter; colliders(): Collider[]; nearbyColliders(x:number,z:number,r:number):Collider[]; save(): void; toast(text: string): void; harvest(point: Point): Point | null}
interface MobView {root: THREE.Group; sprite: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>; bar: THREE.Group; fill: THREE.Mesh; ring: THREE.Mesh}
const $ = (id: string) => document.getElementById(id)!;
const put = (id: string, value: string) => {const el = $(id); if (el&&el.textContent !== value) el.textContent = value;};

/** The playable mode uses the same art/world engine while keeping the preview's tools intact. */
export class AdventureController {
  readonly root = new THREE.Group();
  paused = true;private saveConflict=false;private villageSpawnChecked=false;
  private readonly impactClock=new ImpactClock();
  private readonly pushOffsets=new Map<string,PushOffset>();
  simulationDelta(realDt:number):number {return this.impactClock.step(realDt,this.paused||this.saveConflict);}
  private arranging=false;private selectedFurniture:string|null=null;private furnitureSpace='';
  private constructionView=new ConstructionView();
  building = false;
  buildKind: StructureKind = 'house';buildRotation=0;
  private panelOpen = false;
  private gearSignature = '';
  private lamps=new OutdoorLamps();private fenceSignature="";private structureViews = new Map<string, THREE.Group>();private stationArtTime=0;
  readonly interior: InteriorWorld;readonly realmWorld:RealmWorld;private realmPanel:RealmPanel;
  private projectileView=new ProjectileView();readonly sites:WorldSitesView;readonly cave:CaveSystem;private ranchView=new WildlifeView();private wildlifeView=new WildlifeView();private caveFaunaView=new WildlifeView();private caveHazards=new CaveHazardView();private batSwing:{id:string;remaining:number;weapon?:string}|null=null;private caveNoise=0;private lastCavePoint:Point|null=null;
  private inventory: InventoryView;
  readonly landmarks:LandmarkView;private travelHeld=false;private travelProgress=0;private travelOrigin='';private travelPosition={x:0,z:0};
  private map: ExpeditionMap;
  readonly memory:ChapterMemory;private memoryShown=false;private removeChapterTest=()=>{};private magicView=new ChapterMagicView();private chapterCave:ChapterCave;private encounterView=new ChapterEncounterView();private storyUI:StoryInterface;private storyWorld:StoryWorld;private chapterUI:ChapterInterface;private spellHeld=0;private spellTimer:number|undefined;private spellTarget:Point|null=null;
  private groundView = new GroundItemView();
  private townHud:TownHud;
  private houseTier = 0;private houseRenderKey='';private torchSprite:THREE.Mesh|null=null;
  get indoors(): boolean {return this.session.indoors||this.cave.active;}
  get movementTerrain(): TerrainField {return this.session.story.dream.active?this.memory.terrain:this.cave.active?this.cave.terrain:this.session.realm.active?this.realmWorld.terrain:this.indoors?this.interior.terrain:this.field;}
  private readonly debug=new URLSearchParams(location.search).get('debug')==='1';
  private get adminMode(){return this.context.admin;}
  isTestMode=false;
  private pickupBatch=new Map<string,number>();private pickupWait=0;private pickupShow=0;private stationEffectWait=0;private deathShown=false;private tutorialStage:string|null=null;private discoveryWait=0;
  private started = false;get hasStarted(){return this.started;}
  get mapReviewStats(){return this.storyWorld.reviewStats;}
  reviewMapAt(point:Point){
    if(!mapReviewEnabled(new URLSearchParams(location.search)))return false;
    if(this.cave.active)this.cave.forceExit(this.context.player(),this.field);
    this.session.realm.leave();this.session.homestead.leave();
    if(this.session.story.dream.active){this.session.chapter.leaveDream(false);this.session.chapter.relocate=null;}
    this.session.caveActive=false;this.context.player().placeAt(point.x,point.z,this.field);this.session.position=[point.x,point.z];this.session.hp=this.session.survival.maxHp;
    this.destination=null;this.deathShown=false;this.started=true;this.paused=false;$('adventure-menu').hidden=true;return true;
  }
  pauseForSaveConflict(){this.saveConflict=true;this.storyUI.close();if(this.panelOpen)this.toggleInventory();if(this.realmPanel.open)this.realmPanel.hide();if(this.map.open)this.map.close();for(const id of ['play-adventure','play-test-mode']){const b=document.getElementById(id) as HTMLButtonElement|null;if(b)b.disabled=true;}if(this.paused&&document.getElementById('reload-adventure-save'))return;this.paused=true;this.destination=null;this.building=false;$('adventure-menu').hidden=false;put('menu-title','Hành trình đã mở ở tab khác');put('menu-description','Phiên này đã dừng để giữ an toàn bản lưu mới. Đồ và công trình của phiên này được giữ trong bản phục hồi riêng.');let b=document.getElementById('reload-adventure-save');if(!b){b=document.createElement('button');b.id='reload-adventure-save';b.textContent='Tải hành trình mới nhất';b.onclick=()=>location.reload();document.querySelector('#adventure-menu .menu-card')!.appendChild(b);}}
  private fishingView=new FishingView();private farmView=new FarmView();private farming=false;private planting:CropSeed|undefined;private route:NavPoint[]=[];private routeKey='';private jumpWait=0;
  private playerNavigation=new NavigationJobs();
  private destination: Point | null = null;
  private travelTime = 0;
  private summitBeat=-1;private compassTime=0;
  private compassBearing=new THREE.Vector3();
  private compassCamera=new THREE.Quaternion();
  private compass=document.createElement('div');
  private compassNeedle=document.createElement('img');
  private compassText=document.createElement('span');
  private rotWhisperDelay=0;private gardenAudible=false;private wellAudible=false;private audio=new AdventureAudio();private waterWarning = 0;private caveSwing:{id:string;remaining:number}|null=null;
  private nodeViews = new Map<string, THREE.Group>();
  private mobViews = new Map<string, MobView>();
  private houseView: THREE.Group | null = null;
  private homeMarker: THREE.Mesh;
  private buttons: AbortController = new AbortController();
  readonly world: AdventureWorld;
  private spawnCamera:THREE.Camera|null=null;
  private spawnProjection=new THREE.Vector3();
  private reflectionRequested=false;

  constructor(readonly session: AdventureSession, private field: TerrainField, private context: Context) {
    const audioToggle={checked:gameSettings.sound};const settings=settingsPanel(()=>{audioToggle.checked=gameSettings.sound;this.audio.setVolume(gameSettings.volume);this.audio.music=gameSettings.music;if(this.started)void this.audio.setEnabled(gameSettings.sound).catch(()=>{});});document.querySelector('#adventure-menu .menu-card')!.append(settings);this.audio.setVolume(gameSettings.volume);this.audio.music=gameSettings.music;
    this.root.add(this.lamps.root);this.landmarks=new LandmarkView(field);this.root.add(this.landmarks.root);
    this.beesView=new MeadowBees(session,field);this.root.add(this.beesView.root);this.storyWorld=new StoryWorld(field,session);this.root.add(this.storyWorld.root,this.encounterView.root,this.magicView.root);
    this.sites=new WorldSitesView(field,session);this.root.add(this.sites.root,this.farmView.root,this.fishingView.root,this.constructionView.root);this.cave=new CaveSystem(field);this.root.add(this.ranchView.root,this.wildlifeView.root,this.projectileView.root,this.caveFaunaView.root,this.caveHazards.root);
    this.memory=new ChapterMemory(field,session);this.root.add(this.memory.root);
    this.interior = new InteriorWorld(field.preset, session.homestead); this.interior.sync();
    this.realmWorld=new RealmWorld(field,session,()=>context.colliders());this.root.add(this.realmWorld.root);this.realmPanel=new RealmPanel(session,context.save,()=>{this.paused=false;},context.toast,()=>{const p=context.player().root.position;return this.realmWorld.npcs.filter(n=>Math.hypot(n.x-p.x,n.z-p.z)<8);},()=>({...this.world,heightAt:(x,z)=>field.heightAt(x,z),blocked:(x,z,r)=>context.nearbyColliders(x,z,r).some(c=>Math.hypot(x-c.x,z-c.z)<r+c.radius)}),(action,target)=>{const actor=context.player();if(!actor.isActing)actor.beginAction(new THREE.Vector3(target.x,target.y,target.z),action);},(mode,kind)=>this.startRealmWork(mode,kind));
    this.townHud=new TownHud(session,tab=>{if(!this.started||this.paused||session.dead)return;this.paused=true;this.destination=null;this.building=false;this.realmPanel.show(null,tab);});
    const realmButton=document.createElement('button');realmButton.id='realm-toggle';realmButton.textContent='♜ Lãnh địa · T';realmButton.onclick=()=>this.toggleRealm();document.body.appendChild(realmButton);
    window.addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLSelectElement)){const site=this.landmarks.nearby(context.player().root.position);if(site?.kind==='waystone'&&!this.paused){this.travelHeld=true;e.preventDefault();}else this.toggleRealm();}} ,{signal:this.buttons.signal});
    const spawnSites=new Map<string,ReturnType<typeof field.towns.around>>();const spawnAllowed=(x:number,z:number)=>{const key=Math.floor(x/128)+':'+Math.floor(z/128);let towns=spawnSites.get(key);if(!towns){towns=field.towns.around(x,z).filter(t=>field.townEligible(t));if(spawnSites.size>=256)spawnSites.delete(spawnSites.keys().next().value!);spawnSites.set(key,towns);}return !towns.some(t=>Math.hypot(x-t.x,z-t.z)<t.radius+3)&&![...session.realm.houses.values()].some(h=>Math.hypot(x-h.x,z-h.z)<5*HOUSES[h.home.tier].scale)&&!session.structures.some(o=>Math.hypot(x-o.x,z-o.z)<2.5);};
    field.waterLevelModifier=(x,z,base)=>damWaterLevel(x,z,base,session.chapter.damChoice,session.worldGeneration);
    const outdoorGroundAt=(x:number,z:number)=>field.groundHeightAt(x,z);
    field.platformHeightAt=(x,z,base)=>session.bridgeHeightAt(x,z,base)??this.realmWorld.dockHeight(x,z,base)??session.chapter.platformAt(x,z,base,field.preset.waterLevel,outdoorGroundAt);
    this.world = {spawnAllowed,visibleAt:(x,z)=>{if(!this.spawnCamera)return true;this.spawnProjection.set(x,field.heightAt(x,z)+1,z).project(this.spawnCamera);return Math.abs(this.spawnProjection.x)<1.15&&Math.abs(this.spawnProjection.y)<1.15&&Math.abs(this.spawnProjection.z)<1;},heightAt: (x, z) => this.movementTerrain.heightAt(x, z), waterLevel: field.preset.waterLevel,waterLevelAt:(x,z)=>field.waterLevelAt(x,z),watercourseAt:(x,z)=>field.watercourseAt(x,z),biomeAt:(x,z)=>field.biomeAt(x,z),habitatAt:(x,z)=>field.habitatAt(x,z),
      blocked: (x, z, r) => [...this.indoors ? [] : context.nearbyColliders(x,z,r), ...this.getColliders()].some(c => Math.hypot(x - c.x, z - c.z) < r + c.radius)};
    session.initialize({...this.world,spawnAllowed, heightAt:(x,z)=>field.heightAt(x,z)});
    this.inventory = new InventoryView(session, {arrange:()=>arrangeToggle.click(),fuel:id=>this.transact(()=>session.loadFuel(context.player().root.position,id)),sleep:()=>this.transact(()=>session.sleep(context.player().root.position)),craftStock:()=>session.craftStock(context.player().root.position),fillWater:()=>this.transact(()=>session.fillWaterStation(context.player().root.position,this.world)),
      craft: (id, type) => this.transact(() => {
        const player = context.player().root.position;
        if (id === 'flask') return session.craftFlask(player);
        const stations = session.nearStations(player);
        return type === 'gear' ? session.startCraft(id,'gear',player) : type === 'process' ? session.startCraft(id,'process',player) : session.activeHomestead.makeBlueprint(id as BlueprintId, session.supplies, stations);
      }),
      build: kind => {if (this.panelOpen) this.toggleInventory(); this.buildKind = kind; this.building = false; this.toggleBuild();},
      use: ref => this.useItem(ref), quick: slot => this.useSlot(slot), save: () => context.save(), interact: () => this.interact(),
      station: kind=>session.nearStation(kind,context.player().root.position),
      discard: (ref, amount) => {this.transact(() => session.discard(ref, amount, context.player().root.position));},
      upgrade: () => this.transact(() => {
        const point=context.player().root.position;if(session.realm.active?!session.realm.active.owned:!session.house||!session.indoors&&Math.hypot(point.x-session.house.x,point.z-session.house.z)>6)return 'Vào đúng căn nhà thuộc sở hữu để nâng cấp.';
        const result = session.startHouseUpgrade(point,{...this.world,heightAt:(x,z)=>field.heightAt(x,z),blocked:(x,z,r)=>context.nearbyColliders(x,z,r).some(c=>Math.hypot(x-c.x,z-c.z)<r+c.radius)}); this.interior.sync(); return result;
      }),
      chest: deposit => this.transact(() => {
        const p = context.player().root.position;
        if(session.realm.active&&!session.realm.active.owned)return 'Rương thuộc về cư dân. Mua căn nhà để sử dụng.';
        const chest = (session.indoors?session.activeHomestead.interior.objects:session.structures).find(obj => ['chest','barrel'].includes(obj.kind) && Math.hypot(obj.x - p.x, obj.z - p.z) < 4);
        return chest ? session.transferChest(chest.id,deposit) : 'Đứng gần rương trong nhà.';
      })
    });
    this.map=new ExpeditionMap(session,field,()=>this.toggleMap(),()=>{this.paused=false;context.save();});
    this.storyUI=new StoryInterface(session,{canOpen:()=>this.started&&!this.paused&&!session.dead,pause:value=>{if(!this.saveConflict)this.paused=value;this.destination=null;this.building=false;},save:context.save,toast:context.toast});
    this.chapterUI=new ChapterInterface(session,{trade:npc=>{this.paused=true;this.realmPanel.show(npc);},point:()=>context.player().root.position,groundAt:(x,z)=>field.groundHeightAt(x,z),outside:()=>!this.indoors,canOpen:()=>this.started&&!this.paused&&!session.dead,pause:value=>{if(!this.saveConflict)this.paused=value;this.destination=null;this.building=false;},save:context.save,toast:context.toast,bell:i=>{this.audio.bell(i);this.storyWorld.ringHollowBell(i);},stoneHum:()=>this.audio.stoneNote(-1),wellSound:()=>this.audio.impact('whisper'),inspectReflection:()=>{this.reflectionRequested=true;},prophecy:()=>{
        const pos=context.player().root.position;
        if(!session.chapter.atWhisperWell(pos))return 'Đến gần Giếng Thì Thầm để xin lời tiên tri.';
        const map=session.exploration;
        const chests=worldSites(this.field.seed,pos.x,pos.z,this.field)
          .filter(site=>!session.lootedSites.has(site.id))
          .map(site=>({x:site.x,z:site.z,label:'Rương chưa mở'}));
        const runes=([
          ['L12','phong','Ấn Phong · Núi Vọng Phong'],
          ['L02','re','Ấn Rễ · Hang Rễ Cổ'],
          ['L06','mon','Ấn Môn · Vòng Đá']
        ] as const).filter(([,rune])=>!session.magic.runes.has(rune))
          .map(([code,,label])=>({...handcraftedSite(code),label}));
        const site=[...chests,...runes]
          .filter(candidate=>!map.pins.some(pin=>pin.x===candidate.x&&pin.z===candidate.z))
          .sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];
        if(!site)return 'Giếng không tìm thấy dấu vết mới để ghim.';
        if(map.pins.length>=32)return 'Bản đồ đã đầy ghim.';
        if(!session.activeHomestead.pay(session.supplies,{lam_crystal:1}))return 'Cần 1 Lam Tinh.';
        map.reveal(site.x,site.z,8);
        map.addPin(site.x,site.z,'Lời tiên tri · '+site.label);
        this.audio.impact('whisper');
        return 'Đã ghim '+site.label+' lên bản đồ.';
      },plant:()=>session.chapter.plantOrigin(context.player().root.position,this.world),cast:(id,source)=>this.castSpell(id,source)});
    this.chapterCave=new ChapterCave(session,this.cave,context.toast,context.save,mirror=>this.chapterUI.crystal(mirror));this.root.add(this.chapterCave.root);
    this.removeChapterTest=this.adminMode?chapterTestPanel(session,p=>{if(this.cave.active)this.cave.forceExit(context.player(),this.field);session.realm.leave();session.homestead.leave();if(session.story.dream.active){session.chapter.leaveDream(false);session.chapter.relocate=null;}session.caveActive=false;context.player().placeAt(p.x,p.z,this.field);this.destination=null;this.paused=false;},target=>{if(!this.cave.active)return false;const points=deepCavePoints(this.cave.layout),point=target==='entry'?this.cave.layout.entry:target==='room'&&this.cave.chapterRoom?crystalWorldCell(this.cave.chapterRoom,0,2):target==='sap'?points[3]:target==='ore'?crystalCaveNodes(this.cave.layout,this.cave.chapterRoom)[0]:points[0];if(!point)return false;context.player().placeAt(point.x+(target==='room'?-.7:target==='entry'?0:1),point.z,this.cave.terrain);this.destination=null;return true;}):()=>{};
    const spells=document.createElement('button');spells.id='chapter-spells-toggle';spells.textContent='✧ Ấn Văn · Z';spells.onclick=()=>this.chapterUI.spells();document.body.append(spells);
    session.exploration.reveal(session.position[0],session.position[1]);
    this.root.name = 'adventure-gameplay';
    const torch=redrawnProp('torch');if(torch){const g=new THREE.PlaneGeometry(.85,.85);g.translate(0,.3,0);this.torchSprite=new THREE.Mesh(g,createLitSpriteMaterial(torch.map,torch.normalMap));this.torchSprite.layers.set(1);this.root.add(this.torchSprite);}
    this.root.add(this.groundView.root);
    const farmControls=document.createElement('div');farmControls.className='farm-controls';const farmButton=document.createElement('button');farmButton.id='farm-toggle';farmButton.textContent='V · Làm vườn';farmButton.onclick=()=>{if(this.paused||this.indoors)return;this.farming=!this.farming;this.planting=undefined;this.building=false;farmButton.setAttribute('aria-pressed',String(this.farming));context.toast(this.farming?'Làm vườn · cầm xẻng rồi bấm đất để xới; chọn hạt trong túi để gieo.':'Đã rời chế độ làm vườn.');};const waterButton=document.createElement('button');waterButton.id='water-farm';waterButton.textContent='Tưới luống';waterButton.onclick=()=>{if(!this.paused)this.transact(()=>{const actor=context.player(),text=session.waterFarm(actor.root.position);if(text.startsWith('Đã tưới'))actor.beginAction(actor.root.position.clone(),'water');return text;});};const soilButton=document.createElement('button');soilButton.textContent='Lấy đất trồng';soilButton.onclick=()=>{if(!this.paused)this.transact(()=>session.gatherGardenSoil(context.player().root.position,this.world));};const lureButton=document.createElement('button');lureButton.id='ranch-lure-toggle';lureButton.textContent='Nhử thú';lureButton.setAttribute('aria-pressed',String(session.husbandry.lureEnabled));lureButton.onclick=()=>{if(this.paused||this.indoors)return;context.toast(session.toggleRanchLure());lureButton.setAttribute('aria-pressed',String(session.husbandry.lureEnabled));context.save();};farmControls.append(farmButton,waterButton,soilButton,lureButton);document.body.appendChild(farmControls);window.addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLSelectElement))farmButton.click();},{signal:this.buttons.signal});
    const arrange=document.createElement('div');arrange.className='arrange-controls';const arrangeToggle=document.createElement('button');arrangeToggle.id='arrange-toggle';arrangeToggle.textContent='J · Sắp xếp';const pack=document.createElement('button');pack.id='pack-furniture';pack.textContent='Thu vào túi';pack.hidden=true;const arrangeLabel=document.createElement('span');arrangeLabel.hidden=true;arrangeToggle.onclick=()=>{if(this.panelOpen)this.toggleInventory();if(!this.started||this.paused||this.cave.active)return;this.arranging=!this.arranging;this.selectedFurniture=null;this.building=false;this.destination=null;arrangeToggle.setAttribute('aria-pressed',String(this.arranging));context.toast(this.arranging?'Bấm đồ đã đặt để chọn; bấm ô trống để di chuyển, hoặc Thu vào túi. WASD để tới gần, J để kết thúc.':'Đã kết thúc sắp xếp.');};pack.onclick=()=>{if(this.selectedFurniture){context.toast(session.packFurniture(this.selectedFurniture,context.player().root.position));this.selectedFurniture=null;context.save();}};const rotate=document.createElement('button');rotate.id='rotate-furniture';rotate.textContent='Xoay 90°';rotate.hidden=true;rotate.onclick=()=>{if(this.selectedFurniture){context.toast(session.rotateFurniture(this.selectedFurniture,context.player().root.position,{...this.world,heightAt:(x,z)=>field.heightAt(x,z),blocked:(x,z,r)=>context.nearbyColliders(x,z,r).some(c=>Math.hypot(x-c.x,z-c.z)<r+c.radius)}));context.save();}};arrange.append(arrangeToggle,rotate,pack,arrangeLabel);document.body.appendChild(arrange);window.addEventListener('keydown',e=>{if(e.code==='KeyJ'&&!e.repeat&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLSelectElement))arrangeToggle.click();},{signal:this.buttons.signal});
    const fish=document.createElement('div');fish.className='fishing-controls';fish.hidden=true;const reel=document.createElement('button');reel.id='reel-fishing';reel.onclick=()=>this.reelFishing();const cancel=document.createElement('button');cancel.textContent='Thu dây';cancel.onclick=()=>this.transact(()=>session.cancelFishing());fish.append(reel,cancel);document.body.appendChild(fish);
    const pickupButton = document.createElement('button'); pickupButton.id = 'pickup-item'; pickupButton.hidden = true; pickupButton.type = 'button';
    pickupButton.addEventListener('click', () => this.pickup(), {signal:this.buttons.signal}); document.body.appendChild(pickupButton);
    this.homeMarker = new THREE.Mesh(new THREE.RingGeometry(4.7, 4.85, 48), new THREE.MeshBasicMaterial({color: '#f6d07a', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide}));
    this.homeMarker.rotation.x = -Math.PI / 2; this.homeMarker.position.y = field.heightAt(0, 0) + 0.04;
    this.root.add(this.homeMarker);
    for (const node of session.nodes) {
      const root = new THREE.Group(); root.position.set(node.x, node.y, node.z);
      const visualKind = ({pine_tree:'nature_pine',oak_tree:'nature_oak',boulder:'nature_boulder',mushroom:'nature_cap_mushroom',fiber_patch:'nature_grass',clay:'nature_clay_bank',iron_ore:'nature_iron'} as Partial<Record<PropKind,PropKind>>)[node.kind] ?? node.kind;
      const template = buildPropTemplate(visualKind, {kind: node.kind, density: 0, minHeight: -99, maxHeight: 99, maxSlope: 1, minSpacing: 1, scaleRange: [1, 1], colliderRadius: 0.65});
      for (const part of template.parts) {
        if (part.groundShadow) {part.material.dispose(); continue;}
        const mesh = new THREE.Mesh(part.geometry, part.material);
        mesh.userData.billboard = !!part.billboard;
        if (part.billboard) mesh.layers.set(SPRITE_LIGHT_LAYER);
        root.add(mesh);
      }
      root.visible = !node.removed; this.root.add(root); this.nodeViews.set(node.id, root);
    }
    const on = (id: string, action: () => void) => $(id)?.addEventListener('click', action, {signal: this.buttons.signal});
    on('play-adventure', () => {
      if (session.dead) {
        const [x, z] = session.respawn(); context.player().placeAt(x, z, field); context.save();
      }
      this.deathShown=false;this.started = true; this.paused = false; $('adventure-menu').hidden = true;void this.audio.setEnabled(audioToggle.checked).catch(()=>{});context.save();
    });
    const activateTestMode = () => {if(this.saveConflict||!this.adminMode||session.dead)return;
      if(new URLSearchParams(location.search).get('test')!=='1'){
        const url=new URL(location.href);url.searchParams.set('test','1');location.assign(url);return;
      }
      const msg = session.grantTestResources(999);document.querySelector<HTMLElement>('.test-travel')?.removeAttribute('hidden');
      this.renderHud(context.player().root.position);
      if (this.panelOpen) this.inventory.render();
      this.isTestMode=true;
      context.toast(msg);
      this.started = true; this.paused = false; $('adventure-menu').hidden = true;
    };
    document.getElementById('play-test-mode')?.addEventListener('click', activateTestMode, {signal: this.buttons.signal});
    document.getElementById('grant-test-resources')?.addEventListener('click', () => {
      if(this.adminMode&&this.isTestMode)this.transact(() => session.grantTestResources(999));
    }, {signal: this.buttons.signal});
    const weatherOrder = ['clear','cloudy','rain','fog','snow'] as const;
    const weatherNames = {clear: 'Trời quang', cloudy: 'Nhiều mây', rain:'Trời mưa',fog:'Sương mù',snow:'Tuyết rơi'};
    const cycleAdventureWeather = () => {if(!this.adminMode||!this.isTestMode)return;
      const idx = weatherOrder.indexOf(session.survival.weather);
      const next = weatherOrder[(idx + 1) % weatherOrder.length];
      session.survival.setWeather(next, 600);
      this.renderHud(context.player().root.position);
      context.save();
      context.toast(`Thời tiết: ${weatherNames[next]}`);
    };
    const timeStops = [
      {hour: 8, label: 'Sáng (08:00)'},
      {hour: 13, label: 'Trưa (13:00)'},
      {hour: 18, label: 'Hoàng hôn (18:00)'},
      {hour: 23, label: 'Ban đêm (23:00)'}
    ];
    let timeIdx = 0;
    const cycleAdventureTime = () => {if(!this.adminMode||!this.isTestMode)return;
      timeIdx = (timeIdx + 1) % timeStops.length;
      const stop = timeStops[timeIdx];
      session.survival.setTimeOfDay(stop.hour);
      this.renderHud(context.player().root.position);
      context.save();
      context.toast(`Thời gian: ${stop.label}`);
    };
    document.getElementById('adventure-weather-btn')?.addEventListener('click', cycleAdventureWeather, {signal: this.buttons.signal});
    document.getElementById('adventure-time-btn')?.addEventListener('click', cycleAdventureTime, {signal: this.buttons.signal});
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyN' && !e.repeat && this.started && !this.paused) cycleAdventureWeather();
    }, {signal: this.buttons.signal});

    on('pause-adventure', () => this.togglePause());
    on('craft-axe', () => this.craft());
    on('build-house', () => this.toggleBuild());
    on('heal-player', () => this.heal());
    on('drink-water', () => this.transact(() => session.survival.drink()));
    on('inventory-toggle', () => this.toggleInventory());
    on('close-inventory', () => this.toggleInventory());
    on('refill-water', () => this.transact(() => session.refill(context.player().root.position)));
    on('repair-gear', () => this.transact(() => (()=>{const stock=session.activeHomestead.stock(session.supplies),text=session.survival.repairAtStation(stock,session.nearStations(context.player().root.position));session.activeHomestead.assign(session.supplies,stock);return text;})()));
    on('cook-food', () => this.transact(() => session.startCraft('cooked_mushroom','process',context.player().root.position)));
    on('enter-house', () => this.interact());
    on('save-adventure', () => {context.save(); context.toast('Đã yêu cầu lưu hành trình. Xem trạng thái lưu bên dưới.');});
    const travel=document.createElement('div');travel.className='test-travel';travel.hidden=!this.debug||!session.debugInventory;for(const [id,label]of [['town','Làng / NPC'],['water','Bờ sông'],['cave','Cửa hang']] as const){const b=document.createElement('button');b.textContent='Xem thử: '+label;b.onclick=()=>this.testTravel(id);travel.appendChild(b);}document.querySelector('#adventure-menu .menu-card')!.appendChild(travel);
    for(const id of ['play-test-mode','grant-test-resources','adventure-weather-btn','adventure-time-btn']){const el=$(id);if(el)el.hidden=!this.adminMode||(id==='grant-test-resources'&&new URLSearchParams(location.search).get('test')!=='1');}
    const seed=document.createElement('p');seed.className='seed-info';seed.textContent='Seed thế giới: '+field.seed+' · Địa hình v'+session.worldGeneration;const copy=document.createElement('button');copy.textContent='Sao chép seed';copy.onclick=()=>{void navigator.clipboard.writeText(String(field.seed)).then(()=>context.toast('Đã sao chép seed.')).catch(()=>context.toast('Seed: '+field.seed));};seed.append(copy);document.querySelector('#adventure-menu .menu-card')!.append(seed);
    const feedback=document.createElement('button');feedback.id='download-feedback';feedback.textContent='Tải báo cáo lỗi';feedback.onclick=()=>{const data={version:39,storyVersion:1,story:session.story.snapshot(),seed:field.seed,generation:session.worldGeneration,position:session.position,hp:session.hp,day:session.survival.day,realm:session.itemSpace,viewport:[innerWidth,innerHeight],settings:gameSettings,performance:document.getElementById('performance-readout')?.textContent,performanceTrip:document.getElementById('performance-trip')?.textContent,performanceCapture:forestPerformance.snapshot()};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='rung-khoi-nguyen-bao-cao.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};document.querySelector('#adventure-menu .menu-card')!.append(feedback);
    if(this.debug){const link=document.createElement('a');link.href='/mapdev.html';link.textContent='Kiểm tra bản đồ toàn vùng';link.target='_blank';document.querySelector('.menu-links')!.append(link);}
    if(session.worldGeneration===1&&!new URLSearchParams(location.search).has('test')&&!new URLSearchParams(location.search).has('preview')){const upgrade=document.createElement('button');upgrade.id='upgrade-terrain';upgrade.textContent='Nâng cấp địa hình · giữ đồ và công trình';upgrade.title='Lưu một bản sao, giữ túi đồ và công trình, đưa bạn về trại rồi nạp địa hình mới.';upgrade.onclick=()=>{if(this.saveConflict)return;try{const key=context.slotKey,old=localStorage.getItem(key);if(old)localStorage.setItem(key+':before-terrain-v2',old);if(this.cave.active)this.cave.forceExit(context.player(),field);session.realm.leave();session.homestead.leave();session.worldGeneration=2;session.pendingTerrainMigration=true;session.position=[2.4,2.4];context.player().placeAt(2.4,2.4,field);this.started=true;context.save();if(JSON.parse(localStorage.getItem(key)??'{}').worldGeneration===2)location.reload();else{session.worldGeneration=1;context.toast('Chưa lưu được nâng cấp. Bản lưu cũ vẫn còn.');}}catch{context.toast('Không đủ bộ nhớ để giữ bản sao. Chưa thay địa hình.');}};document.querySelector('#adventure-menu .menu-card')!.append(upgrade);}
    const feed=document.createElement('div');feed.id='pickup-feed';feed.setAttribute('role','status');feed.setAttribute('aria-live','polite');feed.hidden=true;document.body.append(feed);
    this.compass.className='ember-compass';this.compass.hidden=true;
    this.compassNeedle.src='/openworld-art/v39/ember-compass-needle.png';this.compassNeedle.alt='';
    this.compass.append(this.compassNeedle,this.compassText);document.querySelector('.quest-panel')!.append(this.compass);
    const rotHint=document.createElement('small');rotHint.id='rot-hint';rotHint.setAttribute('role','status');rotHint.hidden=true;document.querySelector('.vital')!.append(rotHint);
    const health=document.createElement('div');health.id='health-hint';health.setAttribute('role','status');health.hidden=true;document.querySelector('.vital')!.append(health);
    const skip=document.createElement('button');skip.id='tutorial-next';skip.textContent='Đã hiểu · bước tiếp';skip.onclick=()=>{const step=session.tutorial.current;if(step){session.tutorial.mark(step.id);session.progressStory();context.save();this.renderHud(context.player().root.position);}};document.querySelector('.quest-panel')!.append(skip);
    window.addEventListener('keydown',e=>{if(e.code==='Enter'&&session.dead&&!e.repeat&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLSelectElement)){e.preventDefault();$('play-adventure').click();}},{signal:this.buttons.signal});

    window.addEventListener('keyup',e=>{if(e.code==='KeyT'){this.travelHeld=false;this.travelProgress=0;}},{signal:this.buttons.signal});window.addEventListener('blur',()=>{this.travelHeld=false;this.travelProgress=0;this.spellHeld=0;this.spellPadHeld=false;window.clearTimeout(this.spellTimer);},{signal:this.buttons.signal});
    const travelUI=document.createElement('div');travelUI.id='waystone-travel';travelUI.hidden=true;const destination=document.createElement('select');destination.id='waystone-destination';destination.setAttribute('aria-label','Trụ dịch chuyển đích');const travelButton=document.createElement('button');travelButton.id='waystone-hold';travelButton.textContent='Giữ để dịch chuyển · 3s';travelButton.onpointerdown=e=>{this.travelHeld=true;travelButton.setPointerCapture(e.pointerId);};travelButton.onpointerup=travelButton.onpointercancel=()=>{this.travelHeld=false;this.travelProgress=0;};travelUI.append(destination,travelButton);document.body.append(travelUI);
    if(this.adminMode&&new URLSearchParams(window.location.search).get('test')==='1')activateTestMode();
    if(!session.dead)put('play-adventure','Đang vào khu rừng…');this.renderHud(context.player().root.position);
  }
  private testTravel(id:'town'|'water'|'cave'){if(this.saveConflict||!this.adminMode||!this.session.debugInventory)return;const player=this.context.player();if(this.cave.active)this.cave.forceExit(player,this.field);this.session.realm.leave();this.session.homestead.leave();this.session.caveActive=false;const npc=this.realmWorld.npcs[0],target=id==='town'?(npc?{x:npc.x,z:npc.z+3}:{x:-80,z:0}):id==='water'?(waterViewPoint(this.world)??{x:32,z:0}):{x:16,z:-4};let point=target;for(let i=0;i<32;i++){const angle=i/8*Math.PI*2,r=2+Math.floor(i/8),x=target.x+Math.cos(angle)*r,z=target.z+Math.sin(angle)*r;if(this.field.heightAt(x,z)>=this.field.preset.waterLevel&&!this.world.blocked(x,z,.5)){point={x,z};break;}}player.placeAt(point.x,point.z,this.field);this.session.position=[point.x,point.z];this.destination=null;this.building=false;this.started=true;this.paused=false;$('adventure-menu').hidden=true;this.isTestMode=true;}
  gamepadAction(effects:ActionEffects){if(this.paused)return;const p=this.context.player().root.position;const target=[...[...this.session.creatures.values()].filter(m=>m.hp>0),...this.session.wildlife.animals.values(),...this.session.nodes.filter(n=>!n.removed),...this.cave.fauna.animals.values(),...this.cave.nodes.filter(n=>!n.taken)].filter(n=>Math.hypot(n.x-p.x,n.z-p.z)<4).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(target)this.click(new THREE.Vector3(target.x,target.y,target.z),effects);}
  toggleMap():void {
    if(this.map.open){this.map.close();return;}
    if(!this.started||this.paused||this.session.dead)return;
    if(this.indoors){this.context.toast('Ra ngoài để xem bản đồ khu rừng.');return;}
    this.paused=true;this.building=false;this.destination=null;
    this.map.show(this.context.player().root.position);this.context.save();
  }
  toggleJournal(){this.storyUI.toggle();}
  private spellPadHeld=false;
  private beesView:MeadowBees;
  private motherAudible=false;private moonAudible=false;
  private holdSpell(){this.spellHeld=performance.now();this.spellTimer=window.setTimeout(()=>{if(this.spellHeld)this.chapterUI.spells();},250);}
  private releaseSpell(){if(!this.spellHeld)return;window.clearTimeout(this.spellTimer);const quick=performance.now()-this.spellHeld<250;this.spellHeld=0;if(this.chapterUI.releaseWheel())return;if(quick&&!this.paused)this.castSpell(this.session.magic.last);}
  storyInput(e:KeyboardEvent){if(this.chapterUI.key(e)||this.storyUI.handleKey(e))return true;if(e.code==='KeyZ'&&this.started&&!this.paused&&!this.session.dead&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLSelectElement)){e.preventDefault();if(!e.repeat)this.holdSpell();return true;}return false;}
  storyRelease(e:KeyboardEvent){if(e.code==='KeyG'){this.chapterCave.release();return;}if(e.code==='KeyZ')this.releaseSpell();}
  magicPad(pad:PadInput){
    if(!pad.connected&&this.spellPadHeld){this.spellPadHeld=false;this.spellHeld=0;window.clearTimeout(this.spellTimer);if(this.chapterUI.selectingRunes)this.chapterUI.close();return true;}
    if(pad.pressed.includes(4)&&this.started&&!this.paused&&!this.session.dead){this.spellPadHeld=true;this.holdSpell();}
    const wheel=this.chapterUI.wheelPad(pad);
    if(pad.released.includes(4)&&this.spellPadHeld){this.spellPadHeld=false;this.releaseSpell();return true;}
    return wheel||this.spellPadHeld;
  }
  private castSpell(id:SpellId,source?:'seal'|'staff'|[RuneId,RuneId]){if(this.paused||this.session.dead)return;const p=this.context.player(),pos=p.root.position,target=this.spellTarget&&Math.hypot(this.spellTarget.x-pos.x,this.spellTarget.z-pos.z)<=SPELLS[id].range?this.spellTarget:{x:pos.x,y:pos.y,z:pos.z-3};const staff=this.session.magic.rank>=2&&this.session.survival.selected===1&&String(this.session.survival.weaponItem?.id)==='root_staff';const before=this.session.chapter.spellEvents.length,text=this.session.chapter.cast(id,pos,target,source??(staff?'staff':'seal'));this.context.toast(text);if(this.session.chapter.spellEvents.length>before)p.beginAction(new THREE.Vector3(target.x,target.y,target.z),'cast');if(this.cave.active&&this.session.chapter.spellEvents.length>before&&(id==='bolt'||id==='bind')){const a=[...this.cave.fauna.animals.values()].find(a=>Math.hypot(a.x-target.x,a.z-target.z)<2.2&&Math.hypot(a.x-pos.x,a.z-pos.z)<=SPELLS[id].range);if(a){if(id==='bind')this.cave.fauna.bind(a.id,2);else{this.session.chapter.effects.push({id:'bolt-impact',at:{x:a.x,y:this.cave.terrain.heightAt(a.x,a.z)+1,z:a.z}});const hit=this.cave.fauna.hit(a.id,Math.round(18*moonPower(this.session.survival.day)));if(hit?.dead){this.session.loot.spawn(hit.drops,{...a,y:this.cave.terrain.heightAt(a.x,a.z)},this.cave.spaceId);this.session.survival.gainXp(18);}this.session.emitCombat({...a,type:hit?.dead?'kill':'hit',kind:a.species,text:'Tia Lửa Lam · '+Math.round(18*moonPower(this.session.survival.day))+' sát thương'});}this.cave.save(p);}}this.context.save();}
  togglePause(): void {if(this.saveConflict)return;if(this.chapterUI.open){this.chapterUI.close();return;}if(this.storyUI.open){this.storyUI.close();return;}if(this.realmPanel.open){this.realmPanel.hide();return;}
    if(this.map.open){this.map.close();return;}
    if (this.panelOpen) {this.toggleInventory(); return;}
    if (!this.started || this.session.dead) return;
    this.paused = !this.paused;
    this.destination = null;
    $('adventure-menu').hidden = !this.paused;
    put('menu-title', 'Nghỉ chân bên hành trình');
    put('menu-description', 'Thế giới đang tạm dừng. Tiến trình được lưu riêng cho chế độ phiêu lưu trên trình duyệt này.');
    put('play-adventure', 'Tiếp tục phiêu lưu');
    if (this.paused) this.context.save();
  }
  craft(): void {if (!this.paused) {this.context.toast(this.session.craftAxe()); this.context.save();}}
  private transact(action: () => string): void {if (!this.session.dead) {const message=action();this.context.toast(message);if(message.startsWith('Đã'))this.audio.impact('craft'); this.context.save(); this.gearSignature = '';}}
  toggleInventory(): void {
    if (!this.started || this.session.dead) return;
    if (this.paused && !this.panelOpen) return;
    this.audio.impact('ui');this.panelOpen = !this.panelOpen;if(this.panelOpen)this.session.tutorial.mark('bag'); this.paused = this.panelOpen; this.destination = null;
    $('survival-panel').hidden = !this.panelOpen;
    for (const el of document.querySelectorAll<HTMLElement>('.game-header, .game-footer, .quest-panel, #viewport')) el.inert = this.panelOpen;
    if (this.panelOpen) {this.building = false; this.context.save(); ($('close-inventory') as HTMLButtonElement).focus();}
    else ($('inventory-toggle') as HTMLButtonElement).focus();
  }
  inventoryPad(button:number){if(!this.panelOpen)return false;if(button>=12&&button<=15)this.inventory.moveFocus(button===12?-5:button===13?5:button===14?-1:1);if(button===4||button===5)this.inventory.cycleTab(button===4?-1:1);if(button===0&&(document.activeElement instanceof HTMLButtonElement))document.activeElement.click();return true;}
  switchHand(){if(!this.started||this.paused)return;const s=this.session.survival;s.selectHand(s.activeHand==='weapon'?'tool':'weapon');this.context.toast(s.activeHand==='tool'?'Đang cầm công cụ · Q đổi vũ khí':'Đang cầm vũ khí · Q đổi công cụ');this.context.save();}
  placeLine(from:Point,to:Point){if(!this.building||this.paused||!['fence','stone_path','irrigation_canal','wood_bridge','stone_bridge'].includes(this.buildKind))return false;const cells=buildLine(from,to),rotation=this.buildKind==='fence'?buildLineRotation(cells,this.buildRotation):this.buildRotation;let built=0;for(const cell of cells){const p={...cell,y:this.movementTerrain.heightAt(cell.x,cell.z)},before=this.session.structures.length+this.session.construction.projects.size;this.session.build(p,this.context.player().root.position,this.world,this.buildKind,rotation);if(this.session.structures.length+this.session.construction.projects.size===before)break;built++;}this.context.toast(built?'Đã đặt '+built+' ô '+BUILDINGS[this.buildKind].name:'Vị trí bị chặn, chưa học bản vẽ hoặc chưa đủ nguyên liệu.');this.context.save();return true;}
  useSlot(slot: number): void {
    if (this.paused || this.session.dead) return;
    this.inventory.setActive(slot);
    const ref = this.session.quickbar[slot - 1];
    if (ref) this.useItem(ref, false);
    else {this.session.survival.selected = 5; this.context.toast('Ô trống. Kéo vật phẩm từ túi vào ô này.');}
    this.context.save();
  }
  private useItem(ref: string, toggle = true): void {
    if(ref.startsWith('furn_')&&Object.hasOwn(BUILDINGS,ref.slice(5))){if(this.panelOpen)this.toggleInventory();this.buildKind=ref.slice(5)as StructureKind;this.building=false;this.toggleBuild();return;}
    const survival = this.session.survival;
    if(this.session.husbandry.lureEnabled){const bait=this.session.setRanchBait(ref);if(bait!==null){this.planting=undefined;this.farming=false;this.building=false;if(this.panelOpen)this.toggleInventory();this.context.toast(bait);this.context.save();return;}}
    if(isCropSeed(ref)){this.planting=ref;this.farming=true;document.getElementById('farm-toggle')?.setAttribute('aria-pressed','true');this.building=false;if(this.panelOpen)this.toggleInventory();this.context.toast('Đã chọn hạt · bấm luống trống để gieo, V để dừng.');return;}
    this.planting=undefined;
    if(ref.startsWith('seal_')){if(this.panelOpen)this.toggleInventory();this.castSpell(ref.slice(5) as SpellId);return;}
    if (ref.startsWith('gear:')) {
      const gear = survival.gear.find(item => `gear:${item.uid}` === ref);
      if (!gear || gear.durability <= 0) {this.context.toast('Trang bị đã hư hoặc không còn trong túi.'); return;}
      if (toggle) this.context.toast(this.session.equipGear(gear.uid));
      else {if(!survival.isEquipped(gear.uid))this.session.equipGear(gear.uid);if(survival.tool===gear.uid)survival.selectHand('tool');else if(survival.weapon===gear.uid)survival.selectHand('weapon');}
    } else if (foodInfo(ref) || ['food','oyster','chestnut','rosehip','cattail_root','bamboo_shoot'].includes(ref)) {
      this.context.toast(this.session.eat(ref));
    } else if (ref === 'water') this.context.toast(survival.drink());
    else {survival.selected = 5; this.context.toast(this.session.useConsumable(ref));}
    this.context.save();
  }
  toggleRealm():void{if(this.realmPanel.open){this.realmPanel.hide();return;}if(!this.started||this.paused||this.session.dead)return;this.paused=true;this.destination=null;this.building=false;this.realmPanel.show(this.realmWorld.nearbyNpc(this.context.player().root.position));}
  interact(): void {if(!this.paused&&this.indoors){const actor=this.context.player(),wasCellar=this.session.realm.active?.purpose==='cellar',stairs=this.session.useCellarStairs(actor.root.position);if(stairs){this.realmWorld.syncRoom();this.interior.sync();actor.placeAt(stairs.x,stairs.z,this.movementTerrain);this.destination=null;this.building=false;this.context.toast(wasCellar?'Đã lên tầng chính.':'Đã xuống hầm bảo quản · đến bậc thang rồi bấm tương tác để lên.');this.context.save();return;}}if(!this.paused&&this.memory.interact(this.context.player().root.position)){this.context.save();return;}if(!this.paused&&!this.indoors){const p=this.context.player().root.position,elder=this.realmWorld.npcs.find(n=>n.town==='town:origin'&&n.role==='elder'&&Math.hypot(n.x-p.x,n.z-p.z)<7);const service=this.realmWorld.nearbyNpc(p);if(service?.service){this.paused=true;this.destination=null;this.realmPanel.show(service);return;}const sign=this.realmWorld.nearbySign(p);if(sign&&this.storyUI.readVillageSign(sign))return;if(this.chapterUI.interact(p,this.realmWorld.npcs.filter(n=>Math.hypot(n.x-p.x,n.z-p.z)<7).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]))return;if(this.storyUI.interact(p,elder))return;if([...this.realmWorld.wells,...this.session.structures.filter(s=>s.kind==="well")].some(w=>Math.hypot(w.x-p.x,w.z-p.z)<4)){this.session.survival.thirst=Math.min(100,this.session.survival.thirst+35);this.context.toast("Đã uống nước giếng · +35 nước. Muốn mang theo cần bình đã chế.");this.context.save();return;}}this.arranging=false;this.selectedFurniture=null;
    if(!this.paused&&!this.indoors){const site=this.landmarks.nearby(this.context.player().root.position);if(site){if(site.kind==='waystone'){const fresh=this.session.waystones.activate(site);this.session.exploration.reveal(site.x,site.z,140);this.context.toast(fresh?'Đã kích hoạt trụ · hồi sinh tại đây. Giữ T gần trụ để dịch chuyển sau khi có trụ thứ hai.':'Đã chọn trụ làm điểm hồi sinh.');}else{this.session.survival.thirst=Math.min(100,this.session.survival.thirst+35);this.context.toast('Đã uống nước giếng · +35 nước. Muốn mang theo cần bình đã chế tạo.');}this.context.save();return;}}

    if(this.panelOpen)this.toggleInventory();
    if(this.paused)return;
    if(!this.paused&&!this.cave.active&&(this.session.realm.active||!this.session.indoors)){const result=this.realmWorld.toggle(this.context.player().root.position);if(result){if(typeof result==='string')this.context.toast(result);else{this.context.player().placeAt(result.x,result.z,this.movementTerrain);this.destination=null;this.building=false;this.context.save();}return;}}
    if(!this.paused&&!this.indoors){const text=this.sites.interact(this.context.player().root.position);if(text){this.context.toast(text);this.context.save();return;}}
    if(this.cave.active&&!this.paused&&this.chapterCave.interact(this.context.player().root.position))return;
    if(this.cave.active&&this.paused)return;
    if(!this.paused&&(this.cave.active||!this.session.indoors&&this.cave.near(this.context.player().root.position))){
      if(this.cave.toggle(this.context.player(),this.field)){this.session.caveActive=this.cave.active;this.destination=null;this.building=false;this.context.save();}else this.context.toast("Đến vạch cửa hang để ra ngoài.");return;
    }
    const s = this.session, player = this.context.player();
    if (this.panelOpen) this.toggleInventory();
    if (!s.house || s.dead) {this.context.toast('Bạn chưa có nhà.'); return;}
    if (s.indoors) {
      if (Math.hypot(player.root.position.x, player.root.position.z - (s.activeHomestead.layout.depth / 2 - 1)) > 4) {this.context.toast('Đến cửa có vạch sáng để ra ngoài.'); return;}
      s.activeHomestead.leave();const f=buildingFacing(s.house.rotation),r=3.7*HOUSES[s.homestead.tier].scale;player.placeAt(s.house.x+f.x*r,s.house.z+f.z*r,this.field);
    } else {
      if (Math.hypot(player.root.position.x - s.mainDoor!.x, player.root.position.z - s.mainDoor!.z) > 4) {this.context.toast('Đến gần cửa nhà để vào.'); return;}
      s.position = [player.root.position.x, player.root.position.z]; const [x, z] = s.activeHomestead.enter();
      player.placeAt(x, z, this.interior.terrain);
    }
    this.destination = null; this.building = false; this.impactClock.reset();this.pushOffsets.clear();this.interior.sync(); this.context.save();
  }
  private buildPlacementStatus='';
  get arrangingInterior(){return this.arranging&&this.indoors&&!!this.selectedFurniture;}
  updateBuildPreview(point:Point|null){if(point&&this.arrangingInterior&&!this.paused){const preview=this.session.interiorMovePreview(this.selectedFurniture!,point,this.context.player().root.position);if(preview){Object.assign(point,preview.point);this.constructionView.showPreview(preview.kind,preview.point,preview.rotation,preview.valid,true);return preview.valid;}}if(!point||!this.building||this.paused){this.buildPlacementStatus='';this.constructionView.showPreview(this.buildKind,null,this.buildRotation,false);return false;}const p={x:Math.floor(point.x/2)*2+1,y:point.y,z:Math.floor(point.z/2)*2+1};if(this.indoors)Object.assign(p,snapInterior(this.buildKind,point.x,point.z,this.buildRotation));p.y=this.movementTerrain.heightAt(p.x,p.z);if(isPlayerBridge(this.buildKind))p.y=bridgeDeckPoint(p,this.world,[...this.session.structures,...this.session.construction.projects.values()]).y;const valid=this.session.canBuild(p,this.context.player().root.position,this.world,this.buildKind,undefined,this.buildRotation);this.buildPlacementStatus=valid?'Vị trí hợp lệ':this.session.buildPlacementHint(p,this.context.player().root.position,this.world,this.buildKind,this.buildRotation);Object.assign(point,p);this.constructionView.showPreview(this.buildKind,p,this.buildRotation,valid,this.indoors);return valid;}
  rotateBuild(){if(!this.building||this.paused)return;this.buildRotation=rotationQuarter(this.buildRotation+1);this.context.toast('Hướng cửa: '+['Nam','Đông','Bắc','Tây'][this.buildRotation]);}
  private startRealmWork(mode:'build'|'farm',kind?:StructureKind):void {
    if(!this.started||this.saveConflict||this.session.dead||this.indoors||this.cave.active)return;
    this.paused=false;this.destination=null;this.arranging=false;this.selectedFurniture=null;this.planting=undefined;this.building=false;
    if(mode==='build'){if(kind)this.buildKind=kind;this.toggleBuild();}
    else {this.farming=true;this.context.toast('Làm vườn · cầm xẻng rồi bấm đất để xới; chọn hạt trong túi để gieo.');}
    document.getElementById('farm-toggle')?.setAttribute('aria-pressed',String(this.farming));
  }
  toggleBuild(): void {this.arranging=false;this.selectedFurniture=null;this.farming=false;this.planting=undefined;
    if(this.cave.active){this.context.toast("Không dựng công trình trong hang.");return;}
    if (this.paused) return;
    const recipe = BUILDINGS[this.buildKind];
    if (this.indoors&&!(this.session.activeHomestead.stock(this.session.supplies)[('furn_'+this.buildKind)as keyof typeof RESOURCES]??0)&&!this.session.activeHomestead.canPay(this.session.supplies, recipe.cost)) {this.context.toast('Chưa đủ nguyên liệu. Xem công thức trong túi.'); return;}
    this.building = !this.building;
    this.destination = null;
    this.context.toast(this.building ? 'Bấm ô đất trống để đặt. Hàng rào/đường/kênh: kéo thành hàng. B để hủy.' : 'Đã hủy đặt nhà.');
  }
  heal(allowRest = true): void {if (!this.paused) {this.context.toast(this.session.heal(this.context.player().root.position, allowRest&&!this.cave.active)); this.context.save();}}
  drinkAtWater(): void {if(!this.paused)this.transact(()=>this.session.drinkFromSource(this.context.player().root.position,this.world));}
  private collectItem(id?:string):string{const player=this.context.player().root.position,item=id?this.session.loot.items.find(i=>i.id===id):this.session.loot.nearest(player,this.session.itemSpace),before=item?.amount??0,text=this.session.pickup(player,id);if(item&&(item.amount<before||!this.session.loot.items.includes(item))){this.groundView.collect(item.id);this.audio.impact('pickup');}return text;}
  private ripePlot(p: {x:number; z:number}) { return [...this.session.farm.plots.values()].find(v=>v.growth>=1&&v.seed&&Math.hypot(v.x-p.x,v.z-p.z)<4.5); }
  private reelFishing(){
    if(this.paused||this.session.dead)return;
    const actor=this.context.player(),cast=this.session.fishing.cast;
    this.transact(()=>this.session.reelFishing(actor.root.position,this.world));
    if(cast)actor.beginAction(new THREE.Vector3(cast.point.x,cast.point.y,cast.point.z),'fish');
  }
  pickup():void {
    if(this.paused||this.session.dead)return;
    const actor=this.context.player();if(this.session.fishing.cast){this.reelFishing();return;}
    const p=actor.root.position,reach=()=>actor.beginAction(p.clone(),'gather');
    if(!this.session.loot.nearest(p,this.session.itemSpace)&&!this.indoors){
      if(this.session.wildlife.forageSource(p,this.session.survival.day)){this.transact(()=>this.session.forage(p));reach();return;}
      const plot=this.ripePlot(p);if(plot){this.transact(()=>this.session.farmAction(plot,p,this.world));actor.beginAction(new THREE.Vector3(plot.x,plot.y,plot.z),'pick');return;}
      if(this.session.terrainForaging.source(p,this.world,this.session.survival.day)){this.transact(()=>this.session.gatherTerrain(p,this.world));reach();return;}
    }
    this.transact(()=>this.collectItem());reach();
  }

  getColliders(): Collider[] {
    if(this.session.story.dream.active)return [];
    if(this.cave.active)return this.chapterCave.colliders(this.context.player().root.position);
    if(this.session.realm.active)return this.realmWorld.roomColliders;
    if (this.indoors) return this.interior.colliders;
    const colliders = this.session.nodes.filter(n => !n.removed && ['pine_tree', 'oak_tree', 'boulder', 'iron_ore'].includes(n.kind)).map(n => ({x: n.x, z: n.z, radius: n.kind === 'boulder' ? 0.8 : 0.65}));
    if (this.session.house) {const width=houseExteriorWidth(this.session.homestead.tier);colliders.push(...rectangularBodyColliders({...this.session.house,width,depth:width*.7}));}
    for (const item of this.session.structures){const body=architectureBodyColliders(item);if(body.length)continue;if(item.kind==='stone_path'||isPlayerBridge(item.kind))continue;if(item.kind==='pen_gate'){const angle=(item.rotation??0)*Math.PI/2;for(const side of [-1,1])colliders.push({x:item.x+Math.cos(angle)*side,z:item.z-Math.sin(angle)*side,radius:.2});if(!item.gateOpen)colliders.push({x:item.x,z:item.z,radius:.6});continue;}if(item.kind==='frost_canopy'){for(const x of [-2.5,2.5])for(const z of [-2.5,2.5])colliders.push({x:item.x+x,z:item.z+z,radius:.18});continue;}if(item.kind==='fence'){const angle=(item.rotation??0)*Math.PI/2;for(const t of [-.7,0,.7])colliders.push({x:item.x+Math.cos(angle)*t,z:item.z-Math.sin(angle)*t,radius:.32});continue;}colliders.push({x:item.x,z:item.z,radius:item.kind==='workbench'?.9:.6});}
    return [...colliders,...this.storyWorld.colliders(),...this.landmarks.sites.map(s=>({x:s.x,z:s.z,radius:s.kind==='well'?1.4:.85})),...this.realmWorld.colliders()];
  }
  pointerAt(p:Point):{state:GamePointerState;target?:{x:number;z:number}}|null{
   if(this.paused)return null;const g=this.session;
   const loot=g.loot.items.find(i=>i.space===g.itemSpace&&Math.hypot(i.x-p.x,i.z-p.z)<1.2);if(loot)return {state:'pickup',target:loot};
   if(!this.indoors&&!this.cave.active){const npc=this.realmWorld.nearbyNpc(p);if(npc)return {state:'interact',target:npc};const boss=g.chapter.encounters.target(p);if(boss)return {state:'attack',target:boss};const resource=g.chapter.resourceAt(p);if(resource)return {state:'harvest',target:resource};}
   const enemy=[...g.creatures.values(),...g.wildlife.animals.values(),...(this.cave.active?this.cave.fauna.animals.values():[])].find(a=>a.hp>0&&Math.hypot(a.x-p.x,a.z-p.z)<1.6);if(enemy)return {state:'attack',target:enemy};
   const resource=this.hoverAt(p);return resource?{state:'harvest',target:resource}:null;
  }
  hoverAt(p:Point):Point|null{if(this.paused)return null;const items=this.cave.active?this.cave.nodes.filter(n=>!n.taken):this.indoors?[]:[...this.session.nodes.filter(n=>!n.removed),...this.session.wildlife.animals.values()];return items.find(n=>Math.hypot(n.x-p.x,n.z-p.z)<1.6)??null;}
  click(point: Point, effects: ActionEffects, arrived = false): boolean {this.spellTarget={...point};
    if(this.cave.active){
      if(this.paused||this.session.dead||this.caveSwing||this.batSwing)return true;const p=this.context.player(),loot=this.session.loot.items.find(i=>i.space===this.session.itemSpace&&Math.hypot(i.x-point.x,i.z-point.z)<1);
      if(loot&&Math.hypot(loot.x-p.root.position.x,loot.z-p.root.position.z)<2.8){this.context.toast(this.collectItem(loot.id));this.context.save();return true;}
      if(this.chapterCave.hit(point,p.root.position)){p.beginAction(new THREE.Vector3(point.x,point.y,point.z),'mine');this.destination=null;return true;}
      const bat=[...this.cave.fauna.animals.values()].find(a=>Math.hypot(a.x-point.x,a.z-point.z)<1.6&&Math.hypot(a.x-p.root.position.x,a.z-p.root.position.z)<3.6);if(bat&&this.session.survival.stamina>=4){this.session.survival.stamina-=4;this.batSwing={id:bat.id,remaining:.2,weapon:this.session.survival.selected===1?this.session.survival.weaponItem?.uid:undefined};p.beginAction(new THREE.Vector3(bat.x,bat.y,bat.z));this.destination=null;return true;}
      const n=this.cave.nodes.find(n=>!n.taken&&Math.hypot(n.x-point.x,n.z-point.z)<1.7);
      if(n&&Math.hypot(n.x-p.root.position.x,n.z-p.root.position.z)<3.6){p.beginAction(new THREE.Vector3(n.x,n.y,n.z),harvestAnimation(n.kind));this.caveSwing={id:n.id,remaining:.16};this.caveNoise=1.4;this.destination=null;}
      else if(!arrived){this.destination={...point};this.travelTime=0;}return true;
    }
    if (this.paused || this.session.dead || this.impactClock.active) return true;
    const player = this.context.player();this.spellTarget={...point};
    if(this.arranging){if(this.furnitureSpace!==this.session.itemSpace){this.furnitureSpace=this.session.itemSpace;this.selectedFurniture=null;}const target=this.session.furnitureNear(player.root.position).filter(o=>Math.hypot(o.x-point.x,o.z-point.z)<1.8).sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];if(target){this.selectedFurniture=target.id;this.context.toast('Đã chọn '+BUILDINGS[target.kind].name+' · bấm ô mới để di chuyển hoặc Thu vào túi.');}else if(this.selectedFurniture){const to={x:this.indoors?point.x:Math.floor(point.x/2)*2+1,y:this.movementTerrain.heightAt(point.x,point.z),z:this.indoors?point.z:Math.floor(point.z/2)*2+1};this.context.toast(this.session.moveFurniture(this.selectedFurniture,to,player.root.position,this.world));this.context.save();}else this.context.toast('Bấm chọn một món nội thất hoặc trạm đã đặt trong tầm 8 bước.');return true;}
    if (this.building) {
      const target = {x: Math.floor(point.x / 2) * 2 + 1, y: 0, z: Math.floor(point.z / 2) * 2 + 1};if(this.indoors)Object.assign(target,snapInterior(this.buildKind,point.x,point.z,this.buildRotation)); target.y = this.movementTerrain.heightAt(target.x, target.z);
      const projectCount=this.session.construction.projects.size;const count = this.session.structures.length;
      const insideCount = this.session.activeHomestead.interior.objects.length;
      this.context.toast(this.session.build(target, player.root.position, this.world, this.buildKind,this.buildRotation));
      if (this.session.construction.projects.size>projectCount || this.buildKind === 'house' && this.session.house || this.session.structures.length > count || this.session.activeHomestead.interior.objects.length > insideCount) {this.building = false; this.interior.sync(); this.context.save();}
      return true;
    }
    if(!this.indoors){const project=[...this.session.construction.projects.values()].find(p=>Math.hypot(p.x-point.x,p.z-point.z)<2.5);if(project){if(Math.hypot(project.x-player.root.position.x,project.z-player.root.position.z)>5){this.destination={x:project.x,y:project.y,z:project.z+3};this.travelTime=0;}else{this.paused=true;this.destination=null;this.realmPanel.show(null);}return true;}}
    if(!this.indoors){const npc=this.realmWorld.nearbyNpc(point);if(npc){if(Math.hypot(npc.x-player.root.position.x,npc.z-player.root.position.z)>4){if(!arrived){this.destination={x:npc.x,y:npc.y,z:npc.z+1};this.travelTime=0;}}else{this.destination=null;if(!this.chapterUI.interact(player.root.position,npc)){this.paused=true;this.realmPanel.show(npc);}}return true;}}
    if(!this.indoors&&(this.farming||this.session.farm.at(point.x,point.z))){if(Math.hypot(point.x-player.root.position.x,point.z-player.root.position.z)>4.5){if(!arrived){this.destination={...point};this.travelTime=0;}}else{const ripe=(this.session.farm.at(point.x,point.z)?.growth??0)>=1;const text=this.session.farmAction(point,player.root.position,this.world,this.planting);this.context.toast(text);if(text.startsWith('Đã thu hoạch')||text.startsWith('Đã gieo')||text.startsWith('Đã xới')||text.startsWith('Đã dọn'))player.beginAction(new THREE.Vector3(point.x,point.y,point.z),ripe?'pick':text.startsWith('Đã gieo')?'sow':text.startsWith('Đã xới')?'till':'gather');this.context.save();this.destination=null;}return true;}
    if (this.session.acting) return true;
    const item = this.session.loot.items.find(item => item.space === this.session.itemSpace && Math.hypot(item.x-point.x,item.z-point.z)<1.0);
    if(item) {
      if(Math.hypot(item.x-player.root.position.x,item.z-player.root.position.z)<=2.8) {this.context.toast(this.collectItem(item.id));this.destination=null;this.context.save();}
      else if(!arrived) {this.destination={...item};this.travelTime=0;}
      return true;
    }
    if (this.indoors) {if (!arrived) {this.destination = {...point}; this.travelTime = 0;} return true;}
    const boss=this.session.chapter.encounters.target(point);if(boss&&this.session.survival.selected===1&&['wood_bow','hunter_bow_good'].includes(this.session.survival.weaponItem?.id??'')){const shot=this.session.tryShoot(point,player.root.position);if(shot){if(shot.text)this.context.toast(shot.text);if(shot.target){player.beginAction(new THREE.Vector3(shot.target.x,shot.target.y,shot.target.z));this.destination=null;this.context.save();}return true;}}if(boss){if(Math.hypot(boss.x-player.root.position.x,boss.z-player.root.position.z)>4){if(!arrived){this.destination={...point};this.travelTime=0;}}else{this.context.toast(this.session.chapter.strikeBoss(boss.kind,player.root.position));player.beginAction(new THREE.Vector3(boss.x,boss.y,boss.z));this.destination=null;}return true;}
    if(!this.session.caveActive&&!this.session.story.dream.active&&Math.hypot(point.x-RESONANCE_POINT.x,point.z-RESONANCE_POINT.z)<1.4){
      if(Math.hypot(player.root.position.x-RESONANCE_POINT.x,player.root.position.z-RESONANCE_POINT.z)>4){
        if(!arrived){this.destination={...point};this.travelTime=0;}
      }else{
        player.beginAction(new THREE.Vector3(point.x,point.y,point.z));
        this.destination=null;
        this.session.chapter.puzzles.resonanceLeft=10;
        this.context.toast('Đá cộng hưởng ngân vang. Ba bậc đá hạ xuống trong 10 giây.');
        this.context.save();
      }
      return true;
    }
    const stoneStep=this.session.chapter.puzzles.circleCursor;
    const menhir=this.session.chapter.hitMenhir(point,player.root.position);if(menhir!==null){if(this.session.chapter.puzzles.circleCursor>stoneStep)this.audio.stoneNote(stoneStep);this.context.toast(menhir);player.beginAction(new THREE.Vector3(point.x,point.y,point.z));this.destination=null;this.context.save();return true;}
    const chapterNode=this.session.chapter.resourceAt(point,this.world);if(chapterNode){if(Math.hypot(chapterNode.x-player.root.position.x,chapterNode.z-player.root.position.z)>3.8){if(!arrived){this.destination={...point};this.travelTime=0;}}else{this.context.toast(this.session.chapter.harvest(chapterNode,player.root.position,this.world));player.beginAction(new THREE.Vector3(chapterNode.x,this.world.heightAt(chapterNode.x,chapterNode.z),chapterNode.z),chapterNode.tool==='axe'?'chop':chapterNode.tool==='pick'?'mine':chapterNode.tool==='hand'?'pick':'gather');this.destination=null;this.context.save();}return true;}
    const previousCast=this.session.fishing.cast;const fishing=this.session.tryFishing(point,player.root.position,this.world);if(fishing!==null){this.context.toast(fishing);this.destination=null;if(this.session.fishing.cast)player.beginAction(new THREE.Vector3(this.session.fishing.cast.point.x,this.session.fishing.cast.point.y,this.session.fishing.cast.point.z),previousCast?'fish':'fish_cast');else if(previousCast)player.beginAction(new THREE.Vector3(previousCast.point.x,previousCast.point.y,previousCast.point.z),'fish');this.context.save();return true;}
    const shot=this.session.tryShoot(point,player.root.position);if(shot){if(shot.text)this.context.toast(shot.text);if(shot.target){player.beginAction(new THREE.Vector3(shot.target.x,shot.target.y,shot.target.z));this.destination=null;this.context.save();}return true;}
    const wildlife = this.session.beginWildlifeAction(point,player.root.position);
    const struck = wildlife ? null : this.session.beginAction(point, player.root.position);
    const target = wildlife ?? struck ?? this.context.harvest(point);
    if (!target) {
      if (!arrived && Math.hypot(point.x - player.root.position.x, point.z - player.root.position.z) > 2.7) {
        const candidates = [...this.session.nodes.filter(n => !n.removed), ...[...this.session.creatures.values()].filter(m => m.hp > 0)];
        this.destination = candidates.find(n => Math.hypot(n.x - point.x, n.z - point.z) < 2.1) ?? {...point};
        this.travelTime = 0;
      }
      return true;
    }
    this.destination = null;
    const pos = new THREE.Vector3(target.x, target.y, target.z);
    player.beginAction(pos, wildlife || (struck && 'hp' in struck) ? 'attack' : 'kind' in target && typeof target.kind==='string' ? harvestAnimation(target.kind) : 'gather');
    effects.swing(pos.x, pos.y, pos.z, pos.clone().sub(player.root.position).setY(0));
    return true;
  }
  steer(input: THREE.Vector2, yaw: number, dt: number, effects: ActionEffects): boolean {
    this.jumpWait=Math.max(0,this.jumpWait-dt);
    if(input.lengthSq()>.001&&!this.paused)this.destination=null;
    if(!this.destination||this.paused){this.routeKey='';this.playerNavigation.clear();return false;}
    if(dt<=0)return false; // A brief hit pause does not invalidate the pending route.
    const p=this.context.player().root.position,target=this.destination,key=this.session.itemSpace+':'+target.x.toFixed(2)+':'+target.z.toFixed(2);this.travelTime+=dt;
    if(key!==this.routeKey){
      this.routeKey=key;
      this.route=[];
      const terrain=this.movementTerrain;
      const colliders=[...this.indoors?[]:this.context.colliders(),...this.getColliders()];
      this.playerNavigation.request('player',key,p,target,{
        heightAt:(x,z)=>terrain.heightAt(x,z),waterLevel:terrain.preset.waterLevel,blocked:colliderGrid(colliders)
      },2.15,4096);
    }
    if(this.playerNavigation.size){
      const [result]=this.playerNavigation.step(1.25);
      if(!result)return false;
      this.route=result.route??[];
      if(!this.route.length&&Math.hypot(target.x-p.x,target.z-p.z)>2.7){
        this.destination=null;
        this.context.toast('Chưa tìm được lối đến đó. Chọn điểm ở phía lối đi hoặc gần hơn.');
        return false;
      }
    }
    while(this.route.length&&Math.hypot(this.route[0].x-p.x,this.route[0].z-p.z)<.4)this.route.shift();
    if(!this.route.length||this.travelTime>45){this.destination=null;this.routeKey='';if(Math.hypot(target.x-p.x,target.z-p.z)<3)this.click(target,effects,true);return false;}
    const next=this.route[0],dx=next.x-p.x,dz=next.z-p.z,angle=Math.atan2(dx,dz)-yaw;input.set(Math.sin(angle),Math.cos(angle));
    const rise=this.movementTerrain.heightAt(next.x,next.z)-p.y;if(rise>.35&&rise<=1.05&&Math.hypot(dx,dz)<1.6&&this.jumpWait<=0){this.jumpWait=.9;return true;}return false;
  }
  private createMob(): MobView {
    const root = new THREE.Group();
    const geometry = new THREE.PlaneGeometry(1.9, 1.9); geometry.translate(0, 0.95, 0);
    const sprite = new THREE.Mesh(geometry, createLitSpriteMaterial(getPixelSpriteTexture('blue_slime'), getPixelSpriteNormalTexture('blue_slime'), 2));
    sprite.layers.set(SPRITE_LIGHT_LAYER); root.add(sprite);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.6, 14), new THREE.MeshBasicMaterial({color: '#183c32', transparent: true, opacity: 0.3, depthWrite: false}));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; root.add(shadow);
    const bar = new THREE.Group(); bar.position.y = 1.7; bar.layers.set(SPRITE_LIGHT_LAYER);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.15), new THREE.MeshBasicMaterial({color: '#182f36', depthTest: false}));
    bg.layers.set(SPRITE_LIGHT_LAYER); bar.add(bg);
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.08), new THREE.MeshBasicMaterial({color: '#9ce178', depthTest: false}));
    fill.position.z = 0.01; fill.layers.set(SPRITE_LIGHT_LAYER); bar.add(fill); root.add(bar);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.42, 28), new THREE.MeshBasicMaterial({color: '#ff8058', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide}));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; root.add(ring);
    this.root.add(root); return {root, sprite, bar, fill, ring};
  }
  private createHouse(point: Point): THREE.Group {
    const house = new THREE.Group(); house.position.set(point.x, point.y, point.z);
    const tier=this.session.homestead.tier,lot=houseLotSize(tier),scale=HOUSES[tier].scale;
    const yard=new THREE.Mesh(new THREE.PlaneGeometry(lot.width/scale,lot.depth/scale),new THREE.MeshStandardMaterial({color:'#a79b74',roughness:1}));yard.rotation.x=-Math.PI/2;yard.rotation.z=-(this.session.house?.rotation??0)*Math.PI/2;yard.position.y=.015;yard.receiveShadow=true;yard.name='private-courtyard';house.add(yard);
    const sprite=landmarkSprite(orientedBuildingArt('house_'+HOUSES[tier].blueprint,this.session.house?.rotation),houseExteriorWidth(1));
    attachGroundedBuilding(sprite,'house_'+HOUSES[tier].blueprint,houseExteriorWidth(1),this.session.house?.rotation??0,{width:houseExteriorWidth(1),depth:houseExteriorWidth(1)*.7});
    sprite.name='painted-house';house.add(sprite);const f=buildingFacing(this.session.house?.rotation),step=new THREE.Mesh(new THREE.BoxGeometry(1.3,.12,.7),new THREE.MeshStandardMaterial({color:'#c2b18b'}));const doorOffset=houseDoorOffset(tier)/scale;step.position.set(f.x*doorOffset,.07,f.z*doorOffset);step.rotation.y=(this.session.house?.rotation??0)*Math.PI/2;house.add(step);
    this.root.add(house); return house;
  }
  private disposeGroup(root: THREE.Object3D): void {
    root.traverse(obj => {if (obj instanceof THREE.Mesh) {obj.geometry.dispose(); for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) if (!mat.userData.shared) mat.dispose();}});
  }
  update(dt: number, player: ExplorerCharacter, camera: THREE.Camera, effects: ActionEffects, camCtrl: WorldCameraController, feedbackDt=dt): void {
    if(this.paused&&this.realmPanel.open&&!this.session.dead)player.advanceWorkAnimation(feedbackDt);
    this.spawnCamera=camera;if(this.paused||!this.building&&!this.arrangingInterior)this.updateBuildPreview(null);
    const levelBefore=this.session.survival.progress.level;
    if(this.cave.active&&!this.paused){const pos=player.root.position,moved=this.lastCavePoint?Math.hypot(pos.x-this.lastCavePoint.x,pos.z-this.lastCavePoint.z)>.005:false;this.lastCavePoint={x:pos.x,y:pos.y,z:pos.z};this.caveNoise=Math.max(0,this.caveNoise-dt);this.cave.fauna.update(dt,pos,this.caveNoise>0?1.4:moved?(player.isSprinting?1:.35):0,this.session.torchRemaining>0,(n,species)=>{this.session.hurtInCave(n,pos,species);});if(this.batSwing){this.batSwing.remaining-=dt;if(this.batSwing.remaining<=0){const a=this.cave.fauna.animals.get(this.batSwing.id),weapon=this.session.survival.selected===1?this.session.survival.weaponItem?.uid:undefined;if(a&&weapon===this.batSwing.weapon&&Math.hypot(a.x-pos.x,a.z-pos.z)<4){const hit=this.cave.fauna.hit(a.id,this.session.survival.attack);this.session.survival.wearWeapon(0);this.caveNoise=1.4;if(hit?.dead){this.session.survival.gainXp(Math.round(18*ringAt(this.cave.door.x,this.cave.door.z).hp));this.session.loot.spawn(hit.drops,{...a,y:this.cave.terrain.heightAt(a.x,a.z)},this.cave.spaceId);this.context.toast(ANIMALS[a.species].name+' đã hạ · vật liệu rơi · đến gần hoặc R để nhặt.');}else this.context.toast('Đã đánh trúng '+ANIMALS[a.species].name.toLowerCase()+'.');this.cave.save(player);this.context.save();}this.batSwing=null;}}}else{this.lastCavePoint=null;this.batSwing=null;}
    this.chapterCave.update(player.root.position,camera,this.paused?0:dt);
    this.caveFaunaView.update(this.cave.fauna.animals,camera,this.cave.active);this.caveHazards.update(this.cave.fauna.hazards,this.cave.active);
    if(this.caveSwing&&!this.paused){this.caveSwing.remaining-=dt;if(this.caveSwing.remaining<=0){const n=this.cave.nodes.find(n=>n.id===this.caveSwing!.id);if(this.cave.active&&n&&!n.taken&&Math.hypot(n.x-player.root.position.x,n.z-player.root.position.z)<4){const hit=this.session.harvestHit(n.id,n.kind as PropKind,n);effects.impact(n.x,n.y,n.z,n.kind as PropKind);this.context.toast(hit.text);if(hit.completed)this.cave.take(n.id);this.cave.save(player);this.context.save();}this.caveSwing=null;}}
    if(!this.paused){this.waterWarning=Math.max(0,this.waterWarning-dt);if(player.blockedByDeepWater&&this.waterWarning===0){this.context.toast('Nước sâu. Tìm chỗ cạn hoặc đi vòng theo bờ.');this.waterWarning=4;}}
    if(this.session.dead&&this.cave.active)this.cave.forceExit(player,this.field);
    if(this.torchSprite){this.torchSprite.visible=this.session.torchRemaining>0&&!player.isSwimming;this.torchSprite.position.copy(player.root.position).add(new THREE.Vector3(.65,.65,0));camera.getWorldQuaternion(this.torchSprite.quaternion);}
    const relocation=this.session.chapter.relocate;if(relocation){this.session.chapter.relocate=null;if(this.cave.active)this.cave.forceExit(player,this.field);this.session.realm.leave();this.session.homestead.leave();this.session.caveActive=false;player.placeAt(relocation.x,relocation.z,this.field);this.session.position=[relocation.x,relocation.z];this.destination=null;this.context.save();}
    this.landmarks.update(player.root.position,!this.indoors,this.session.waystones.activated,this.paused?0:dt);
    const travelUI=$('waystone-travel'),stone=!this.indoors?this.landmarks.nearby(player.root.position):null,select=$('waystone-destination') as HTMLSelectElement;
    const choices=[...this.session.waystones.activated.values()].filter(s=>s.id!==stone?.id),signature=choices.map(s=>s.id).join('|');if(select.dataset.choices!==signature){const old=select.value;select.replaceChildren();for(const site of choices){const o=document.createElement('option');o.value=site.id;o.textContent=Math.round(site.x)+', '+Math.round(site.z);select.append(o);}if(choices.some(s=>s.id===old))select.value=old;select.dataset.choices=signature;}
    travelUI.hidden=this.paused||stone?.kind!=='waystone'||!this.session.waystones.activated.has(stone.id)||!choices.length;
    if(!travelUI.hidden&&this.travelHeld&&this.session.waystones.cooldown<=0){const p=player.root.position;if(this.travelProgress===0){this.travelPosition={x:p.x,z:p.z};this.travelOrigin=stone!.id;}if(this.travelOrigin!==stone!.id||Math.hypot(p.x-this.travelPosition.x,p.z-this.travelPosition.z)>.3||this.session.acting){this.travelHeld=false;this.travelProgress=0;}else{this.travelProgress+=dt;if(this.travelProgress>=3){const target=this.session.waystones.travel(stone!,select.value);if(target){this.magicView.departure(p);player.placeAt(target.x,target.z+3.4,this.field);this.magicView.arrival(player.root.position);this.session.position=[target.x,target.z+3.4];this.destination=null;this.context.toast('Đã dịch chuyển · hồi chiêu 180 giây.');this.context.save();}this.travelHeld=false;this.travelProgress=0;}}}else this.travelProgress=0;
    put('waystone-hold',this.session.waystones.cooldown>0?'Hồi chiêu '+Math.ceil(this.session.waystones.cooldown)+'s':this.travelProgress>0?'Dịch chuyển '+Math.floor(this.travelProgress/3*100)+'%':'Giữ T hoặc giữ nút · 3 giây');
    this.cave.setChapterDoor(damCaveDoor(this.session.chapter.damChoice,this.session.worldGeneration));this.realmWorld.sync(player.root.position,camera,dt);
    if(!this.villageSpawnChecked&&this.started&&!this.paused&&!this.indoors&&!this.cave.active&&!this.session.story.dream.active&&this.realmWorld.streetAccess.total>0&&Math.hypot(player.root.position.x+80,player.root.position.z)<105){
      this.villageSpawnChecked=true;const p=player.root.position,barriers=this.realmWorld.colliders(),publicBlocked=(x:number,z:number)=>barriers.some(c=>Math.hypot(x-c.x,z-c.z)<c.radius+.35),safe=villageSafePosition({x:p.x,y:this.field.heightAt(p.x,p.z),z:p.z},publicBlocked,(x,z)=>this.field.heightAt(x,z),(x,z)=>this.field.waterLevelAt(x,z),(x,z)=>this.world.blocked(x,z,.4),q=>this.session.communityRoads.contains(q));
      if(safe){player.placeAt(safe.x,safe.z,this.field);this.session.position=[safe.x,safe.z];this.destination=null;this.context.toast('Đã đưa bạn ra lối đi an toàn sau khi cập nhật quy hoạch Bến Lau.');this.context.save();}
    }

    if(this.session.story.dream.active&&!this.memoryShown){const d=this.session.story.dream;player.placeAt(d.local[0],d.local[1],this.memory.terrain);this.destination=null;}this.memoryShown=this.session.story.dream.active;this.memory.update(camera);
    if(this.reflectionRequested){camCtrl.inspectReflection();this.reflectionRequested=false;}
    for(const event of this.session.chapter.spellEvents)this.audio.spell(event.id);
    if(this.session.chapter.effects.some(e=>e.id==='puzzle-success'||e.id==='purify'))this.audio.puzzle();
    this.magicView.update(this.session,player.root.position,camera,this.paused&&!this.chapterUI.open?0:feedbackDt);
    this.encounterView.update(this.session.chapter.encounters,player.root.position,camera,this.paused?0:dt,!this.indoors,this.world,this.session.chapter.rootLampStatus,this.session.chapter.mudTrails.patches);
    const wellVoice=this.session.story.nextWhisper();
    const hour=this.session.survival.hour;
    const audible=!this.indoors&&!this.session.dead&&(hour>=20||hour<4)&&Math.hypot(player.root.position.x+150,player.root.position.z+60)<5;
    if(!this.paused){
      if(audible&&!this.wellAudible&&wellVoice>=0&&this.session.story.whisperDay!==whisperNight(this.session.survival.day,hour)){
        this.audio.impact('whisper');
        this.context.toast(WELL_VOICES[wellVoice]);
      }
      this.wellAudible=audible;
      const inGarden=!this.indoors&&!this.session.dead&&(hour>=19||hour<5)&&Math.hypot(player.root.position.x+284,player.root.position.z-168)<12;
      if(inGarden&&!this.gardenAudible)this.audio.impact('whisper');
      this.gardenAudible=inGarden;
      const pos=player.root.position,plant=this.session.story.plant;
      const awake=this.session.itemSpace==='outside'&&!this.session.dead&&
        (this.session.story.completed.has('main:10_heart')&&Math.hypot(pos.x,pos.z+566)<30||!!plant?.awake&&Math.hypot(pos.x-plant.x,pos.z-plant.z)<30);
      if(awake&&!this.motherAudible)this.audio.omen('mother');this.motherAudible=awake;
      const moon=this.session.itemSpace==='outside'&&!this.session.dead&&fullMoonNight(this.session.survival.day,hour)&&Math.hypot(pos.x+200,pos.z+415)<30;
      if(moon&&!this.moonAudible)this.audio.omen('moon');this.moonAudible=moon;
      if(this.session.itemSpace==='outside'&&!this.session.dead&&this.session.chapter.fogAt(player.root.position.x,player.root.position.z)){
        this.rotWhisperDelay-=dt;
        if(this.rotWhisperDelay<=0){this.audio.impact('rot-whisper');this.rotWhisperDelay=24;}
      }else this.rotWhisperDelay=0;
      const listen=this.session.chapter.summitSeconds,beat=listen>0?Math.floor(listen):-1;
      if(beat>=0&&beat!==this.summitBeat)this.audio.windNote(beat);
      this.summitBeat=beat;
    }
    const quest=this.session.story.current;
    this.compass.hidden=!this.session.story.hasEmber||!quest||this.session.itemSpace!=='outside'||this.session.dead;
    if(!this.compass.hidden&&quest){
      const target=handcraftedSite(quest.target),pos=player.root.position;
      camera.getWorldQuaternion(this.compassCamera).invert();
      this.compassBearing.set(target.x-pos.x,0,target.z-pos.z).applyQuaternion(this.compassCamera);
      const lost=this.session.chapter.fogAt(pos.x,pos.z)&&!this.session.magic.hasBuff('light');
      if(!this.paused)this.compassTime+=dt;
      const angle=lost?this.compassTime*4+Math.sin(this.compassTime*3)*2:Math.atan2(this.compassBearing.x,this.compassBearing.y);
      this.compassNeedle.style.transform='rotate('+angle+'rad)';
      const label=lost?'Tàn Lửa mất phương hướng':target.name;
      if(this.compassText.textContent!==label)this.compassText.textContent=label;
    }
    this.townHud.update(dt,this.started&&!this.paused&&!this.session.dead&&!this.cave.active&&!this.session.story.dream.active);
    this.beesView.update(this.paused?0:dt,player.root.position,camera);this.storyWorld.update(player.root.position,this.paused?0:dt,!this.indoors,this.session.story.hasEmber,this.session.survival.hour,camera,player.speed);this.storyUI.update();document.getElementById('chapter-spells-toggle')!.hidden=!this.session.story.hasEmber;const chapterNotices=this.session.chapter.notices.splice(0);if(chapterNotices.length)this.context.toast(chapterNotices.join(' · '));
    this.session.caveActive=this.cave.active;this.session.caveSpace=this.cave.spaceId;this.cave.sync(player.root.position);this.cave.faceCamera(camera);this.root.visible=true;this.cave.root.visible=this.cave.active;this.cave.portal.visible=!this.indoors;
    if (!this.paused) {this.session.survival.clockRate=gameSettings.dayRate;this.session.update(dt, player.root.position, this.world, player.isSprinting,player.isSwimming);if(!this.indoors){const before=Math.floor(this.session.exploration.cells.size/32);this.session.exploration.reveal(player.root.position.x,player.root.position.z);this.session.survival.gainXp((Math.floor(this.session.exploration.cells.size/32)-before)*2);} }
    player.usingTool=!!this.session.fishing.cast;if(this.session.fishing.cast&&!this.paused)player.faceToward(this.session.fishing.cast.point);this.fishingView.update(this.session.fishing.cast,player.root.position,this.paused?0:dt,player.heldToolTip());const fishControls=document.querySelector<HTMLElement>('.fishing-controls');if(fishControls){fishControls.hidden=this.paused||!this.session.fishing.cast;const b=fishControls.querySelector<HTMLButtonElement>('#reel-fishing')!;b.disabled=this.session.fishing.cast?.phase!=='bite';const fishingLabel=b.disabled?'Đợi phao chìm…':'R · Cá cắn! Kéo cần';if(b.textContent!==fishingLabel)b.textContent=fishingLabel;}const fishNotice=this.session.takeFishingNotice();if(fishNotice)this.context.toast(fishNotice);
    if(!this.paused&&!this.indoors){this.discoveryWait-=dt;if(this.discoveryWait<=0){this.discoveryWait=.75;const p=player.root.position,discovery=this.session.exploration;
      const authored=this.session.story.discover(p.x,p.z);for(const s of authored){discovery.discover({id:s.id,x:s.x,z:s.z,label:s.name,kind:'landmark'});this.storyUI.discovery(s.name);}if(authored.length)this.context.save();
      for(const t of this.field.towns.around(p.x,p.z))if(Math.hypot(t.x-p.x,t.z-p.z)<40&&this.field.townEligible(t)){if(discovery.discover({...t,label:'Thị trấn',kind:'town'}))discovery.reveal(t.x,t.z,120);}
      for(const c of this.cave.doorsAround(p))if(Math.hypot(c.x-p.x,c.z-p.z)<40)discovery.discover({...c,id:'cave:'+c.x+':'+c.z,label:c.x===16&&c.z===-8?'Hang Rễ Cổ':'Cửa hang',kind:'cave'});
      for(const site of this.landmarks.sites)if(Math.hypot(site.x-p.x,site.z-p.z)<40)discovery.discover({...site,label:site.kind==='waystone'?'Trụ dịch chuyển':'Giếng nước'});
      for(const site of worldSites(this.field.seed,p.x,p.z,this.field))if(Math.hypot(site.x-p.x,site.z-p.z)<40)discovery.discover({...site,label:site.kind==='ruin'?'Tàn tích':'Trại cũ'});
    }}
    if(!this.paused){this.stationEffectWait-=dt;if(this.stationEffectWait<=0){this.stationEffectWait=.5;for(const job of this.session.craftJobs)if(job.origin&&job.space===this.session.itemSpace&&!this.session.craftBlocked(job))effects.station(job.origin.x,job.origin.y,job.origin.z,HEAT_STATIONS.has((job.kind==='gear'?GEAR[job.id as GearId]:PROCESSING[job.id as keyof typeof PROCESSING]).station as string));}}
    const soundPoint=player.root.position;
    const soundSites=nearbyStorySites(soundPoint.x,soundPoint.z).filter(s=>Math.hypot(soundPoint.x-s.x,soundPoint.z-s.z)<s.areaRadius);
    const ruins=soundSites.some(s=>['circle','tower','temple','moon','well'].includes(s.kind));
    const biome=this.field.biomeAt(soundPoint.x,soundPoint.z).id;
    const boss=[...this.session.chapter.encounters.bosses.values()].find(b=>b.hp>0&&Math.hypot(b.x-soundPoint.x,b.z-soundPoint.z)<45);
    const score:ChapterScore=boss?(boss.kind==='roots'?'boss-roots':'boss-rot'):biome==='wetland'?'swamp':ruins?'ruins':soundSites.some(s=>s.kind==='village')?'ben-lau':hour>=19||hour<5?'forest-night':'forest-day';
    this.audio.update(dt,player.speed,player.isWading||player.isSwimming,this.indoors,['rain','snow'].includes(this.session.survival.weather),this.paused,{
      biome,night:hour>=19||hour<5,ruin:ruins,score,
      falls:{distance:Math.hypot(soundPoint.x-348,soundPoint.z+232),reverse:hour>=18&&hour<18.5},floatingDistance:Math.hypot(soundPoint.x-232,soundPoint.z+314),
    });
    this.audio.streetPerformance(this.realmWorld.streetPerformanceTime,Math.hypot(player.root.position.x+89,player.root.position.z-5),this.paused||this.indoors||this.cave.active);
    this.sites.sync(player.root.position,this.indoors);
    this.projectileView.root.visible=!this.indoors;
    if(this.projectileView.root.visible)this.projectileView.update(this.session.projectiles.arrows,camera,this.paused?0:dt);
    const ranchAnimals=this.session.husbandry.visualAnimals(this.session.survival.elapsed,this.session.survival.day,(x,z)=>this.field.heightAt(x,z));for(const [id,a]of this.session.villageAgriculture.husbandry.visualAnimals(this.session.survival.elapsed,this.session.survival.day,(x,z)=>this.field.heightAt(x,z)))ranchAnimals.set('community:'+id,{...a,id:'community:'+id});this.ranchView.update(ranchAnimals,camera,!this.indoors&&!this.cave.active);
    this.wildlifeView.update(this.session.wildlife.animals,camera,!this.indoors,
      fullMoonNight(this.session.survival.day,this.session.survival.hour),this.session.survival.hour);
    this.farmView.update(this.session.farm.plots.values(),camera,!this.indoors,dt);const fc=document.querySelector<HTMLElement>('.farm-controls');if(fc)fc.hidden=this.paused||this.indoors;
    if(!this.paused&&!this.session.dead){const collected=this.session.autoPickup(player.root.position);for(const item of collected){this.groundView.collect(item.id);this.pickupBatch.set(item.name,(this.pickupBatch.get(item.name)??0)+item.amount);}if(collected.length&&!this.pickupWait){this.pickupWait=.6;this.audio.impact('pickup');}
      if(this.pickupWait>0){this.pickupWait-=dt;if(this.pickupWait<=0){const feed=$('pickup-feed');feed.textContent=[...this.pickupBatch].map(([name,n])=>'+'+n+' '+name).join(' · ');feed.hidden=false;this.pickupBatch.clear();this.pickupShow=2.4;this.context.save();}}
      this.pickupShow=Math.max(0,this.pickupShow-dt);if(this.pickupShow<=0)$('pickup-feed').hidden=true;
    }
    this.map.warm(this.indoors?{x:this.session.position[0],z:this.session.position[1]}:player.root.position);
    this.groundView.update(this.session.loot.items,this.session.itemSpace,camera,this.paused?0:dt,player.root.position);
    const position = player.root.position;
    const nearby = this.session.loot.nearest(position, this.session.itemSpace);
    const pickup = $('pickup-item') as HTMLButtonElement;
    const cast = this.session.fishing.cast;
    let icon = 'bag';
    let label = '';
    if (cast) {
      icon = 'float';
      label = cast.phase === 'bite' ? 'R · Kéo cần' : 'Đợi phao chìm';
    } else if (nearby) {
      label = 'R · Nhặt ' + (nearby.quest ? QUEST_ITEMS[nearby.quest] : nearby.gear ? GEAR[nearby.gear.id].name : nearby.amount + ' ' + RESOURCES[nearby.resource!].toLowerCase());
    } else if (!this.indoors) {
      const forage = this.session.wildlife.forageSource(position, this.session.survival.day);
      if (forage) {
        icon = 'feather';
        label = forage.species === 'animal_owl' ? 'R · Nhặt lông rụng dưới cây' : 'R · Kiểm tra tổ cút rừng';
      } else if (this.ripePlot(position)) {
        icon = 'crop';
        label = 'R · Thu hoạch';
      } else {
        const source = this.session.terrainForaging.source(position, this.world, this.session.survival.day);
        if (source) {
          icon = source.kind === 'shore' ? 'shell' : 'leaf';
          label = source.kind === 'shore' ? 'R · Nhặt trầm tích / vỏ ven bờ' : 'R · Nhặt lá mục';
        }
      }
    }
    pickup.hidden = this.paused || this.session.dead || !label;
    pickup.disabled = !!cast && cast.phase !== 'bite';
    if (pickup.dataset.icon !== icon) {
      pickup.dataset.icon = icon;
      pickup.style.backgroundImage = 'url(/art/rung-khoi-nguyen/pickup/' + icon + '.svg)';
      pickup.style.backgroundRepeat = 'no-repeat';
      pickup.style.backgroundPosition = '8px center';
      pickup.style.backgroundSize = '24px';
      pickup.style.paddingLeft = '40px';
    }
    put('pickup-item', label);
    player.equippedWeapon = this.session.survival.weaponVisual;
    player.movementFactor = this.session.survival.moveFactor*(player.grounded&&!player.isSwimming?this.session.roadMoveFactor(player.root.position):1)*(this.session.chapter.mudRemaining>0?.6:this.session.chapter.marshFooting&&!player.isSwimming?.7:1);
    player.swimExhausted=this.session.survival.stamina<=1;
    for (const event of this.session.drainEvents()) {
      this.context.toast(event.text);this.audio.impact(event.type);
      if(event.type==='hit'||event.type==='kill'||event.type==='hurt')this.impactClock.trigger(event.combo===3);
      if(event.pushed&&event.targetId){
        const mob=this.session.creatures.get(event.targetId);
        if(mob)this.pushOffsets.set(event.targetId,new PushOffset(event.x-mob.x,event.y-mob.y,event.z-mob.z));
      }
      if (event.type === 'hurt' || event.type === 'death') {player.playHitAnimation(); camCtrl.impact.trigger(0.11);}
      else {effects.impact(event.x, event.y, event.z, event.kind); camCtrl.impact.trigger(event.combo===3?0.13:event.combo?0.035:0.075); if(event.type==='harvest')player.pauseOnImpact();
        if(event.combo===3)effects.finisher(event.x,event.y,event.z);}
      if(event.type==='death')this.showDeathMenu();
      this.context.save();
    }
    for (const node of this.session.nodes) {
      const view = this.nodeViews.get(node.id)!; view.visible = !node.removed && !this.indoors;
      for (const child of view.children) if (child.userData.billboard) camera.getWorldQuaternion(child.quaternion);
    }
    for (const [id, mob] of this.session.creatures) {
      let view = this.mobViews.get(id);
      if (!view && mob.hp > 0) {view = this.createMob(); this.mobViews.set(id, view);}
      if (!view) continue;
      view.root.visible = !this.indoors && mob.hp > 0 && Math.hypot(mob.x - player.root.position.x, mob.z - player.root.position.z) < 45;
      const offset=this.pushOffsets.get(id),shift=offset?.step(this.paused?0:feedbackDt);
      view.root.position.set(mob.x+(shift?.x??0), mob.y+(shift?.y??0), mob.z+(shift?.z??0));
      if(offset?.done||mob.hp<=0)this.pushOffsets.delete(id);
      camera.getWorldQuaternion(view.sprite.quaternion); camera.getWorldQuaternion(view.bar.quaternion);
      if(mob.variant){const heading=Math.atan2(player.root.position.x-mob.x,player.root.position.z-mob.z),relative=heading-Math.atan2(camera.position.x-mob.x,camera.position.z-mob.z),direction=Math.cos(relative)>.55?0:Math.cos(relative)<-.55?2:1,frame=chapterActorFrame(CHAPTER_CREATURES[mob.variant].art,mob.state==='windup'?'act':'walk',direction,Math.floor(this.session.survival.elapsed*6)%4);if(frame){view.sprite.material.map=frame.map;view.sprite.material.normalMap=frame.normalMap;view.sprite.material.userData.spriteNormalMap=frame.normalMap;}view.sprite.scale.x=direction===1&&Math.sin(relative)<0?-1:1;if(!chapterCreatureVisible(mob.variant,this.session.newMoonNight,this.session.chapter.fogAt(mob.x,mob.z),this.session.magic.hasBuff('light'),Math.hypot(mob.x-player.root.position.x,mob.z-player.root.position.z)))view.root.visible=false;}
      view.sprite.material.color.set(mob.flash > 0 ? '#fff2b8' : mob.state === 'windup' ? '#ffb599' : '#ffffff');
      view.sprite.scale.setScalar(mob.flash > 0 ? 1.08 : 1);if(mob.variant){const relative=Math.atan2(player.root.position.x-mob.x,player.root.position.z-mob.z)-Math.atan2(camera.position.x-mob.x,camera.position.z-mob.z);if(Math.abs(Math.cos(relative))<=.55&&Math.sin(relative)<0)view.sprite.scale.x*=-1;}
      view.fill.scale.x = mob.hp / (mob.maxHp??30); view.fill.position.x = -(1 - mob.hp / (mob.maxHp??30)) * 0.675;
      view.bar.visible = mob.state !== 'roam' || mob.hp < (mob.maxHp??30);
      view.ring.visible = mob.state === 'windup';
      if (view.ring.visible) {view.ring.position.set(mob.aimX - mob.x, 0.06, mob.aimZ - mob.z); view.ring.scale.setScalar(0.5 + (1 - Math.max(0, mob.timer) / 0.6) * 0.5);}
    }
    for (const [id, view] of this.mobViews) if (!this.session.creatures.has(id)) {this.root.remove(view.root); this.disposeGroup(view.root); this.mobViews.delete(id);this.pushOffsets.delete(id);}
    const houseKey=this.session.house?JSON.stringify([this.session.house.x,this.session.house.y,this.session.house.z,this.session.house.rotation??0,this.session.homestead.tier]):'';
    if (this.houseView && this.houseRenderKey !== houseKey) {this.root.remove(this.houseView); this.disposeGroup(this.houseView); this.houseView = null;}
    if (this.session.house && !this.houseView) {this.houseView = this.createHouse(this.session.house);this.houseRenderKey=houseKey; this.houseTier = this.session.homestead.tier; this.houseView.scale.setScalar(HOUSES[this.houseTier as 1 | 2 | 3 | 4].scale);}
    if (this.houseView) {this.houseView.visible = !this.indoors;const painted=this.houseView.getObjectByName('painted-house');if(painted instanceof THREE.Mesh&&!updateGroundedBuilding(painted,camera))camera.getWorldQuaternion(painted.quaternion);}
    this.homeMarker.visible = !this.indoors;
    this.interior.sync();
    this.constructionView.update(this.session.construction.projects.values(),camera,!this.indoors&&!this.cave.active);
    const fenceSig=this.session.structures.filter(o=>o.kind==="fence"||o.kind==="pen_gate"||o.kind==="irrigation_canal").map(o=>o.id+":"+o.x+":"+o.y+":"+o.z+":"+o.rotation+":"+o.gateOpen).join("|");if(this.fenceSignature!==fenceSig){this.fenceSignature=fenceSig;for(const [id,view]of this.structureViews)if(view.userData.fence){this.disposeGroup(view);view.removeFromParent();this.structureViews.delete(id);}}
    for(const [id,view]of this.structureViews){const item=this.session.structures.find(s=>s.id===id);if(item&&view.userData.structureArtKey!==item.kind+':'+rotationQuarter(item.rotation)){this.disposeGroup(view);view.removeFromParent();this.structureViews.delete(id);}}
    for (const structure of this.session.structures) if (!this.structureViews.has(structure.id)) {
      const group = new THREE.Group(); group.position.set(structure.x, structure.y, structure.z);
      const block = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) => {const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({color, roughness: 1})); mesh.position.set(x, y, z); mesh.castShadow = true; group.add(mesh);};
      const customStation=['glass_furnace','glass_bench','tanning_rack'].includes(structure.kind);
      const art=customStation?null:redrawnProp('furn_'+structure.kind,structure.rotation);
      if(isPlayerBridge(structure.kind))group.add(buildPlayerBridge(structure.kind,structure.rotation));
      else if(structure.kind==="pen_gate"){group.userData.fence=true;group.add(buildPenGate(structure.gateOpen,structure.rotation));}
      else if(structure.kind==="fence"){group.userData.fence=true;group.add(fenceForStructures(this.session.structures,structure));}
      else if(structure.kind==='irrigation_canal'){group.userData.fence=true;group.add(buildIrrigationChannel(this.session.structures,structure));}
      else if(structure.kind==="stone_path")group.add(buildPavers([-.5,.5].flatMap(x=>[-.5,.5].map(z=>({x,y:0,z}))),this.field.seed^Math.floor(structure.x*31+structure.z)));
      else if(art){const extent=furnitureExtent(structure.kind),definition=architectureFor(structure.kind),metadata=definition?(FARM_BUILDING_ART[definition.art]??ORIGIN_LIFE_ART[definition.art]):undefined,height=metadata?extent*metadata.height/metadata.width:extent,g=new THREE.PlaneGeometry(extent,height);g.translate(0,((metadata?.foot??1)-.5)*height,0);const painted=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));painted.layers.set(SPRITE_LIGHT_LAYER);painted.name='painted-station';painted.userData.stationId=structure.id;if(structure.kind==='lamp_post'&&art.glowMap)setupCivicLamp(painted.material as THREE.MeshStandardMaterial,art.glowMap);if(metadata)(painted.material as THREE.MeshStandardMaterial).userData.spritePixelGrid=new THREE.Vector2(metadata.width,metadata.height);if(definition)attachGroundedBuilding(painted,definition.art,extent,structure.rotation??0,{width:definition.width,depth:definition.depth});group.add(painted);}
      else if (structure.kind === 'glass_furnace') {
        block(1.9,.75,1.65,'#7d7771',0,.42,0);block(1.35,1.65,1.15,'#9b6b4e',0,1.42,-.05);block(.7,.22,.08,'#77d5d1',0,1.52,.58);block(.55,.85,.12,'#332b2d',0,1.05,.62);const light=new THREE.PointLight('#8fe8df',4.5,8);light.layers.enable(SPRITE_LIGHT_LAYER);light.position.y=1.5;group.add(light);
      } else if (structure.kind === 'glass_bench') {
        block(2.35,.22,1.2,'#7b5538',0,1.05,0);for(const dx of [-.9,.9])for(const dz of [-.4,.4])block(.18,1,.18,'#553b2d',dx,.5,dz);block(.55,.15,.55,'#94e2df',.35,1.28,0);block(.18,.55,.18,'#b7d8cd',-.35,1.42,0);
      } else if (structure.kind === 'tanning_rack') {
        for(const dx of [-.85,.85]){block(.16,1.9,.16,'#6c4932',dx,1,-.4);block(.16,1.9,.16,'#6c4932',dx,1,.4);}block(1.9,.14,.14,'#8d5c39',0,1.86,-.4);block(1.9,.14,.14,'#8d5c39',0,1.86,.4);block(1.55,.06,.7,'#c99a66',0,1.05,0);
      } else if (structure.kind === 'workbench') {
        block(2, 0.25, 1.15, '#c39558', 0, 1.2, 0);
        for (const x of [-0.75, 0.75]) for (const z of [-0.4, 0.4]) block(0.2, 1.1, 0.2, '#705030', x, 0.6, z);
        block(0.65, 0.12, 0.3, '#83979c', 0.3, 1.4, 0);
      } else if (structure.kind === 'forge') {
        block(1.8, 0.8, 1.3, '#727b76', 0, 0.4, 0); block(0.7, 0.45, 0.8, '#edaa5b', 0, 0.6, 0.2); block(0.5, 1.8, 0.5, '#626c65', 0.5, 1.5, -0.3);
      } else {
        for (let i = 0; i < 8; i++) {const angle = i / 8 * Math.PI * 2; block(0.3, 0.25, 0.3, '#8b9290', Math.sin(angle) * 0.65, 0.15, Math.cos(angle) * 0.65);}
        block(0.95, 0.2, 0.25, '#70462c', 0, 0.25, 0);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.05, 5), new THREE.MeshBasicMaterial({color: '#ffc963'})); flame.position.y = 0.8; group.add(flame);
        const light = new THREE.PointLight('#ffb957', 4, 10); light.layers.enable(SPRITE_LIGHT_LAYER); light.position.y = 1.4; group.add(light);
      }
      for(const child of group.children)child.userData.stationId=structure.id;
      group.userData.structureArtKey=structure.kind+':'+rotationQuarter(structure.rotation);this.root.add(group); this.structureViews.set(structure.id, group);
    }
    for(const [id,view]of this.structureViews){const item=this.session.structures.find(o=>o.id===id);if(!item){this.disposeGroup(view);view.removeFromParent();this.structureViews.delete(id);}else{view.position.set(item.x,item.y,item.z);if(item.kind==='irrigation_canal')updateIrrigationChannel(view,item.storage?.clean_water??0,this.session.survival.elapsed);}}
    for (const group of this.structureViews.values()){group.visible=!this.indoors;const sprite=group.getObjectByName('painted-station');if(sprite instanceof THREE.Mesh&&!updateGroundedBuilding(sprite,camera))camera.getWorldQuaternion(sprite.quaternion);}
    if (this.session.house) this.homeMarker.position.set(this.session.house.x, this.session.house.y + 0.04, this.session.house.z);
    const controls=document.querySelector<HTMLElement>('.arrange-controls');if(controls){controls.hidden=this.paused||this.cave.active||!!this.session.fishing.cast;const pack=controls.querySelector<HTMLButtonElement>('#pack-furniture')!,label=controls.querySelector('span')!;pack.hidden=!this.arranging||!this.selectedFurniture;const rotate=controls.querySelector<HTMLButtonElement>('#rotate-furniture');if(rotate)rotate.hidden=pack.hidden;label.hidden=!this.arranging;const selected=this.session.structures.find(b=>b.id===this.selectedFurniture),condition=selected&&!this.indoors?structureCondition(selected):100;pack.textContent=condition<100?'Dỡ · thu hồi vật liệu':'Thu vào túi';const arrangeLabel=this.selectedFurniture?'Chọn ô mới để di chuyển'+(condition<100?' · Độ bền '+Math.round(condition)+'% · T → Xây dựng để sửa':''):'Chọn đồ đã đặt';if(label.textContent!==arrangeLabel)label.textContent=arrangeLabel;}
    this.lamps.update([...this.realmWorld.lamps,...[...this.session.staffedTowers,...this.session.publicStaffedTowers].map(t=>({...t,id:t.id+':watch-lamp'})),...this.session.structures.filter(o=>['lamp_post','firefly_jar'].includes(o.kind)).map(o=>({...o,id:o.id}))],player.root.position,this.session.survival.hour,!this.indoors,1+(this.session.torchRemaining>0?1:0),this.session.torchRemaining>0?player.root.position:undefined);
    if(this.debug){let readout=document.getElementById('scene-diagnostics');if(!readout){readout=document.createElement('output');readout.id='scene-diagnostics';document.querySelector('#adventure-menu .menu-card')!.append(readout);}const lamps=this.realmWorld.lamps.length+this.session.structures.filter(o=>o.kind==='lamp_post').length;readout.textContent='Cột đèn: '+this.lamps.activeLights+' thật / '+lamps+' vệt sáng · Tổng đèn ngoài trời đang bật: '+(this.indoors?0:this.lamps.activeLights+1+(this.session.torchRemaining>0?1:0))+'/4 · Slime trong công trình: '+[...this.session.creatures.values()].filter(m=>m.hp>0&&this.world.spawnAllowed?.(m.x,m.z)===false).length;}
    this.stationArtTime+=dt;const activeStations=new Map<string,boolean>();for(const job of this.session.craftJobs)if(job.stationId&&job.space===this.session.itemSpace&&!this.session.craftBlocked(job)){const station=(job.kind==='gear'?GEAR[job.id as GearId]:PROCESSING[job.id as keyof typeof PROCESSING]).station;activeStations.set(job.stationId,HEAT_STATIONS.has(station as string));}for(const root of [this.root,this.interior.root,this.realmWorld.roomRoot])root.traverse(mesh=>{if(mesh instanceof THREE.Mesh&&mesh.userData.stationId&&(mesh.material as THREE.MeshStandardMaterial).userData.civicLamp)updateCivicLamp(mesh.material as THREE.MeshStandardMaterial,this.session.survival.hour);else if(mesh instanceof THREE.Mesh&&mesh.userData.stationId)animateStationSprite(mesh,activeStations.has(mesh.userData.stationId),activeStations.get(mesh.userData.stationId)??false,this.stationArtTime,(()=>{const job=this.session.craftJobs.find(j=>j.stationId===mesh.userData.stationId);return job?1-job.remaining/((CATALOG_RECIPES as Record<string,{seconds:number}>)[job.id]?.seconds??15):0;})());});
    if(this.session.survival.progress.level>levelBefore)this.context.toast("Lên cấp "+this.session.survival.progress.level+" · +1 điểm kỹ năng · I để phân bổ");
    this.renderHud(player.root.position);
  }
  private showDeathMenu(){
    this.deathShown=true;this.paused=true;this.building=false;this.destination=null;$('adventure-menu').hidden=false;
    put('menu-title','Hành trình vẫn còn phía trước');put('menu-description','Nguyên nhân: '+(this.session.deathReason||'Kiệt sức trong lần chơi trước')+'. Hồi sinh tại '+(this.session.waystones.respawn?'trụ dịch chuyển đã chọn':this.session.homeRespawn?'nhà thuộc sở hữu':'đèn hiệu khởi đầu')+'. Túi đồ và công trình được giữ nguyên.');
    put('play-adventure','Hồi sinh và tiếp tục · Enter');const test=$('play-test-mode');if(test)test.hidden=true;document.querySelector<HTMLElement>('.test-travel')?.setAttribute('hidden','');
  }
  private renderHud(position: Point): void {
    const s = this.session, inv = s.supplies, survival=s.survival;
    const rotHint=$('rot-hint');
    rotHint.hidden=s.dead||s.itemSpace!=='outside'||!s.chapter.fogAt(position.x,position.z);
    if(!rotHint.hidden){
      const light=s.magic.buffs.get('light'),antidote=s.magic.buffs.get('rot_antidote');
      put('rot-hint',light?'Ánh Lam · xua sương · '+Math.ceil(light.remaining)+' giây':
        antidote?'Kháng Sương Mục · '+Math.ceil(antidote.remaining)+' giây':
        s.poisonRemaining>0?'Nhiễm độc · rời đầm hoặc dùng Thuốc giải Mục':
        'Sương Mục · '+(s.survival.stamina>0?'hao thể lực':'mất máu')+' · nhiễm độc sau '+Math.ceil(s.chapter.fogPoisonIn)+' giây');
    }
    const hint=$('health-hint');hint.hidden=s.hp>=30||s.dead;put('health-hint','Máu thấp · H: ăn nấm chín / nghỉ tại nhà. No và nước ≥60: tự hồi khi an toàn.');
    if(s.dead&&!this.deathShown)this.showDeathMenu();
    s.hp=Math.min(s.hp,survival.maxHp);put('player-hp', `${Math.ceil(s.hp)} / ${survival.maxHp}`); ($('hp-fill') as HTMLElement).style.width = `${s.hp/survival.maxHp*100}%`;
    for (const [id, value] of [['hunger', survival.hunger], ['thirst', survival.thirst], ['stamina', survival.stamina]] as const) {put(`${id}-value`, String(Math.ceil(value))); ($(`${id}-meter`) as HTMLMeterElement).value = value;}
    put('world-clock', `${survival.clockText} · ${{clear: 'Trời quang', cloudy: 'Nhiều mây', rain:'Mưa',fog:'Sương mù',snow:'Tuyết'}[survival.weather]}`);
    const wBtn = document.getElementById('adventure-weather-btn');
    if (wBtn) wBtn.textContent = `Thời tiết: ${{clear: 'Quang', cloudy: 'Mây', rain:'Mưa',fog:'Sương mù',snow:'Tuyết'}[survival.weather]}`;
    const tBtn = document.getElementById('adventure-time-btn');
    if (tBtn) {
      const hr = survival.hour;
      const period = hr >= 5 && hr < 11 ? 'Sáng' : hr >= 11 && hr < 16 ? 'Trưa' : hr >= 16 && hr < 20 ? 'Chiều' : 'Đêm';
      tBtn.textContent = `Giờ: ${period}`;
    }
    this.inventory.render();
    const stations = [...s.nearStations(position)];const fuel=s.fuelStatus(position);
    put('bag-context', `${this.indoors ? `Trong ${s.activeHomestead.layout.name}` : 'Ngoài trời'} · ${stations.length ? `Gần trạm: ${stations.map(kind => (STATION_NAMES as Record<string,string>)[kind]??kind).join(', ')}` : 'Chưa ở gần trạm chế tạo'}${fuel?' · Nhiên liệu: '+fuel:''}`);
    put('character-stats', `Máu tối đa 100 · Công ${survival.attack} · Giáp ${survival.defense} · Thân nhiệt ${survival.bodyTemperature.toFixed(1)}°C · Tốc độ ${Math.round(survival.moveFactor * 100)}% · Nấm chín ${this.session.activeHomestead.stock(this.session.supplies).cooked_mushroom}${s.poisonRemaining>0?' · Nhiễm độc '+Math.ceil(s.poisonRemaining)+'s':''}${s.torchRemaining>0?' · Đuốc '+Math.ceil(s.torchRemaining)+'s':''}`);
    const signature = JSON.stringify(survival.gear) + survival.weapon + survival.body;
    if (signature !== this.gearSignature) {
      this.gearSignature = signature; const list = $('gear-list'); list.replaceChildren();
      for (const item of survival.gear) {
        const def = GEAR[item.id], button = document.createElement('button'); button.type = 'button';
        button.textContent = `${survival.weapon === item.uid || survival.body === item.uid ? 'Đang mặc · ' : ''}${def.name} · Công ${def.attack} / Giáp ${def.defense} · Bền ${item.durability}/${def.durability}`;
        button.addEventListener('click', () => this.transact(() => survival.equip(item.uid))); list.appendChild(button);
      }
    }
    put('inventory-wood', String(inv.wood)); put('inventory-stone', String(inv.stone)); put('inventory-gel', String(inv.gel)); put('inventory-food', String(inv.food));
    const step=s.tutorial.current;put('quest-text',step?.text??s.story.current?.text??'Đọc lại dấu vết và địa danh trong Nhật ký · K.');document.getElementById('tutorial-next')!.hidden=!step;if(this.tutorialStage!==(step?.id??s.story.current?.id??'')){(document.querySelector('.quest-panel') as HTMLDetailsElement).open=true;this.tutorialStage=step?.id??s.story.current?.id??'';}
    put('quest-title', step?.title??s.story.current?.title??'Người mang Tàn Lửa');
    put('tool-label',survival.weaponItem?.id.startsWith('fishing_rod')&&survival.selected===1?GEAR[survival.weaponItem.id].name+' · Bền '+survival.weaponItem.durability+' · Bấm gần cá, đợi phao chìm rồi R':survival.weaponVisual && survival.weaponItem ? `${GEAR[survival.weaponItem.id].name} · ${survival.attack} sát thương · Bền ${survival.weaponItem.durability}` : 'Tay không · 4 sát thương');
    put('craft-axe', s.axe ? 'Đã có rìu tốt' : 'C · Chế rìu (4 gỗ, 2 đá)');


    put('build-house', this.building ? 'B · Hủy đặt' : 'B · Dựng chòi · cần bản vẽ');
    put('build-hint', this.building ? `ĐẶT ${BUILDINGS[this.buildKind].name.toUpperCase()} · Hướng ${['Nam','Đông','Bắc','Tây'][this.buildRotation]} · R xoay · B hủy · ${this.buildPlacementStatus}` : '');
    const home = s.house ?? {x: 0, z: 0};
    const distance = Math.round(Math.hypot(position.x - home.x, position.z - home.z));
    put('location-label', this.indoors ? `${s.activeHomestead.layout.name} · Nội thất ${s.activeHomestead.layout.width} × ${s.activeHomestead.layout.depth} · G ở cửa để ra` : `${s.house ? 'Nhà' : 'Đèn hiệu'} cách ${distance} bước · Đã hạ ${s.kills} slime`);
    put('enter-house', this.indoors ? 'G · Ra ngoài' : 'G · Vào nhà');const landmark=!this.indoors&&this.landmarks.nearby(position);if(landmark)put('enter-house',landmark.kind==='waystone'?'G · Kích hoạt trụ / điểm hồi sinh':'G · Uống nước giếng');
    const caveDoor=this.cave.active||!s.indoors&&this.cave.near(position);
    const site=!this.indoors&&this.sites.nearby(position);if(site)put('enter-house','G · Tìm kiếm '+(site.kind==='ruin'?'tàn tích':'trại cũ'));
    if(caveDoor)put('enter-house',this.cave.active?'G · Ra khỏi hang':'G · Vào hang');
    const townDoor=!this.indoors&&this.realmWorld.nearDoor(position);const npc=this.realmWorld.nearbyNpc(position);const realmToggle=$('realm-toggle');realmToggle.textContent=npc?'T · '+npc.name:'♜ Lãnh địa · T';if(townDoor)put('enter-house','G · Vào nhà cư dân');
    $('enter-house').hidden = this.paused||!landmark&&!townDoor&&!site&&!caveDoor&&!s.indoors&&(!s.house||distance>6);
    const storyElder=!this.indoors&&this.realmWorld.npcs.some(n=>n.town==='town:origin'&&n.role==='elder'&&Math.hypot(n.x-position.x,n.z-position.z)<7),beacon=!this.indoors&&Math.hypot(position.x,position.z)<7;
    if(!this.paused&&(storyElder||beacon)){put('enter-house',beacon?'G · Đèn Hiệu / Bia Ấn Văn':'G · Hỏi chuyện Già Lau');$('enter-house').hidden=false;}
    const chapterPrompt=s.chapter.prompt(position,this.field.groundHeightAt(position.x,position.z));if(!this.paused&&chapterPrompt){put('enter-house',chapterPrompt);$('enter-house').hidden=false;}
    const sign=this.realmWorld.nearbySign(position);if(!this.paused&&sign){put('enter-house',sign==='board'?'G · Bảng việc Bến Lau':'G · Đọc bia làng');$('enter-house').hidden=false;}
    if(this.cave.active){put('location-label',(this.cave.door.x===16&&this.cave.door.z===-8?'Hang Rễ Cổ':this.cave.door.x===420&&this.cave.door.z===-380?'Hang Tinh Thạch':this.cave.door.x===270&&this.cave.door.z===300?'Hang Sói':'Hang rừng')+' · G ở vạch sáng để ra');put('quest-text','Click hoặc WASD để đi; click quặng để khai thác, R để nhặt. Quay về vạch sáng để ra ngoài.');}

  }
  dispose(): void {this.townHud.dispose();this.constructionView.dispose();this.compass.remove();window.clearTimeout(this.spellTimer);this.memory.dispose();this.removeChapterTest();this.magicView.dispose();this.chapterCave.dispose();this.encounterView.dispose();this.chapterUI.dispose();document.getElementById('chapter-spells-toggle')?.remove();this.storyUI.dispose();this.field.platformHeightAt=undefined;this.field.waterLevelModifier=undefined;this.beesView.dispose();this.storyWorld.dispose();this.lamps.dispose();this.landmarks.dispose();$('waystone-travel')?.remove();this.fishingView.dispose();document.querySelector('.fishing-controls')?.remove();$('pickup-feed')?.remove();$('health-hint')?.remove();$('rot-hint')?.remove();$('tutorial-next')?.remove();document.querySelector('.arrange-controls')?.remove();this.farmView.dispose();document.querySelector('.farm-controls')?.remove();this.projectileView.dispose();this.audio.dispose();document.querySelector('.game-settings')?.remove();document.querySelector('.seed-info')?.remove();$('download-feedback')?.remove();document.querySelector('.test-travel')?.remove();this.sites.dispose();this.ranchView.dispose();this.wildlifeView.dispose();this.caveFaunaView.dispose();this.caveHazards.dispose();this.cave.dispose();this.map.dispose();this.buttons.abort(); $('pickup-item')?.remove(); this.groundView.root.removeFromParent(); this.groundView.dispose(); this.realmWorld.dispose();this.realmPanel.dispose();document.getElementById('realm-toggle')?.remove();this.interior.dispose(); this.disposeGroup(this.root); this.root.removeFromParent();}
}
