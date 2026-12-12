import {HeroFittingReview} from './hero-fitting-review.ts';
import {Wildlife} from './wildlife.ts';
import {OutdoorLamps} from './base-dressing-view.ts';
import {HouseReview} from './house-review.ts';
import {PreviewExplorerControls} from './preview-explorer-controls.ts';
import {PreviewTerrainGrid} from './preview-terrain-grid.ts';
import {fillInteriorGallery,INTERIOR_GALLERY_KINDS} from './interior-gallery.ts';
import {InteriorReviewControls} from './interior-review-controls.ts';
import {ConstructionReview} from './construction-review.ts';
import {FarmReview} from './farm-review.ts';
import {SILVER_LAKE} from './chapter-waterworks.ts';
import {OriginForestOverview} from './forest-overview.ts';
import * as THREE from 'three';
import {GARDEN_TREES} from './petrified-garden.ts';
import {OLD_BRIDGE} from './chapter-crossings.ts';
import {CaveWorld} from './cave.ts';
import {createCaveMouth} from './cave-mouth.ts';
import {TerrainField,createWaterTexture} from './terrain.ts';
import {animateRiverMaterial,updateRiverSurface} from './river-surface.ts';
import {updateSpriteWater} from './sprite-lighting.ts';
import {InteriorWorld} from './interior.ts';
import {ANIMALS} from './catalog-data.ts';
import {WORLD_PRESETS,DEFAULT_CHARACTER_PRESET} from './presets.ts';
import {loadSpriteAssets} from './sprite-assets.ts';
import {ExplorerCharacter} from './character.ts';
import {setSimpleSpriteStyle,updateSpriteFocus} from './sprite-lighting.ts';
import {AdventureSession} from './adventure-session.ts';
import {RealmWorld} from './realm-world.ts';
import {StoryWorld} from './story-world.ts';
import {HANDCRAFTED_SITES,type HandcraftedSite} from './handcrafted-sites.ts';
import {WildlifeView} from './wildlife-view.ts';
import type {Animal} from './wildlife.ts';
import {ChunkManager} from './chunks.ts';
import {originForestRules} from './forest.ts';
import {buildPropTemplate} from './props.ts';
import {PixelPost} from './pixel-post.ts';
import {logicalPixels} from './logical-pixels.ts';
import {VillagerReview,NPC_REVIEW_ACTORS} from './villager-review.ts';

// Renderer inspection and ephemeral interior arrangement: no storage writes or world-save coordinator.
setSimpleSpriteStyle(true);
const loadingStatus=document.getElementById('preview-loading')!;
let imagesReady=false,imageFailed=false,overviewReady=false,overviewFailed=false;
THREE.DefaultLoadingManager.onStart=()=>{imagesReady=false;loadingStatus.dataset.ready='false';};
THREE.DefaultLoadingManager.onLoad=()=>{imagesReady=true;};
THREE.DefaultLoadingManager.onError=()=>{imageFailed=true;};
const scene=new THREE.Scene();scene.background=new THREE.Color('#0c1113');
const renderer=new THREE.WebGLRenderer({antialias:false});
renderer.setPixelRatio(1);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.domElement.style.imageRendering='pixelated';document.getElementById('scene')!.append(renderer.domElement);
const post=new PixelPost(),camera=new THREE.OrthographicCamera(-50,50,30,-30,.1,400);
camera.layers.enable(1);
const hemi=new THREE.HemisphereLight('#e7edce','#5c6847',1.2);hemi.layers.enable(1);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe5c0',1.8);sun.position.set(-30,60,20);sun.layers.enable(1);scene.add(sun);
try{await loadSpriteAssets(true);}catch(error){loadingStatus.textContent='Không tải được bộ hình · xem lỗi hoặc tải lại';document.getElementById('caption')!.textContent='Tải hình thất bại: '+(error instanceof Error?error.message:String(error));throw error;}
const houseReview=new HouseReview();scene.add(houseReview.root);const houseButton=document.createElement('button');houseButton.dataset.scene='houses';houseButton.textContent='Bộ nhà mới';document.querySelector('nav')!.append(houseButton);const turnHouses=document.createElement('button');turnHouses.textContent='Xoay bộ nhà · Nam';turnHouses.hidden=true;turnHouses.onclick=()=>{const rotation=houseReview.turn();turnHouses.textContent='Xoay bộ nhà · '+['Nam','Đông','Bắc','Tây'][rotation];};document.querySelector('nav')!.append(turnHouses);
const constructionReview=new ConstructionReview();scene.add(constructionReview.root);const constructionButton=document.createElement('button');constructionButton.dataset.scene='construction';constructionButton.textContent='Giai đoạn xây';document.querySelector('nav')!.append(constructionButton);for(const [id,title]of [['4','Nhà Lãnh địa'],['residents','Nhà dân · 4 giường'],['cellar','Hầm bảo quản']]){const b=document.createElement('button');b.dataset.scene=id;b.textContent=title;document.querySelector('nav')!.append(b);}
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2 as const,chapterOne:true};
const field=new TerrainField(preset,20261125),cave=new CaveWorld(field);scene.add(cave.root);
const session=new AdventureSession(),realm=new RealmWorld(field,session),story=new StoryWorld(field,session);
scene.add(realm.root,realm.roomRoot,story.root);const streetLamps=new OutdoorLamps();scene.add(streetLamps.root);window.addEventListener('pagehide',()=>streetLamps.dispose(),{once:true});
field.platformHeightAt=(x,z,base)=>session.bridgeHeightAt(x,z,base)??realm.dockHeight(x,z,base)??session.chapter.platformAt(x,z,base,field.preset.waterLevel,(gx,gz)=>field.groundHeightAt(gx,gz));
const chunks=new ChunkManager(field,originForestRules(),buildPropTemplate,(x,z)=>realm.clearAt(x,z)||Math.hypot(x,z)<14);
scene.add(chunks.root);
const lakeLabel=document.createElement('span');lakeLabel.textContent=SILVER_LAKE.name;Object.assign(lakeLabel.style,{position:'fixed',zIndex:'1',padding:'4px 8px',background:'#163d39dd',color:'#d8faf4',pointerEvents:'none',borderRadius:'4px',fontWeight:'bold'});lakeLabel.hidden=true;document.body.append(lakeLabel);
const overview=new OriginForestOverview(code=>show(code));scene.add(overview.root);
const water=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.MeshStandardMaterial({color:'#2baee0',map:createWaterTexture(),transparent:true,opacity:.38,depthWrite:false,roughness:.2,metalness:.1}));
animateRiverMaterial(water.material);
water.rotation.x=-Math.PI/2;water.position.y=preset.waterLevel;scene.add(water);
const interiorSession=new AdventureSession();interiorSession.house={x:1000,y:0,z:1000};const home=interiorSession.homestead;home.space='home';
const baseFurniture=()=>[{id:'bed',kind:'bed' as const,x:-5,z:-3},{id:'bench',kind:'workbench' as const,x:4,z:-3},{id:'chest',kind:'chest' as const,x:-5,z:2},{id:'fire',kind:'campfire' as const,x:4,z:2}];
home.interior.objects=baseFurniture();
const room=new InteriorWorld(field.preset,home);scene.add(room.root);
const player=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');scene.add(player.root);
const fitting=new HeroFittingReview();scene.add(fitting.root);const fittingButton=document.createElement('button');fittingButton.dataset.scene='hero';fittingButton.textContent='Thử nhân vật';document.querySelector('nav')!.prepend(fittingButton);window.addEventListener('pagehide',()=>fitting.dispose(),{once:true});
const explorerControls=new PreviewExplorerControls(renderer.domElement),terrainGrid=new PreviewTerrainGrid();scene.add(terrainGrid.root);
const interiorControls=new InteriorReviewControls(interiorSession,renderer.domElement,camera,()=>player.root.position,()=>room.sync());scene.add(interiorControls.root);
const wildlife=new WildlifeView(),caveWildlife=new WildlifeView();scene.add(wildlife.root,caveWildlife.root);
const lakeFauna=new Wildlife(20261125),lakeWildlife=new WildlifeView();scene.add(lakeWildlife.root);const lakeWorld={heightAt:(x:number,z:number)=>field.groundHeightAt(x,z),waterLevel:field.waterLevelAt(SILVER_LAKE.x,SILVER_LAKE.z),blocked:()=>false};
const animals=new Map<string,Animal>();
for(const [i,species]of (Object.keys(ANIMALS) as (keyof typeof ANIMALS)[]).entries())animals.set(species,{id:species,species,x:(i%5-2)*4,y:0,z:(Math.floor(i/5)-1.5)*4,homeX:0,homeZ:0,hp:ANIMALS[species].hp,state:'roam',timer:0,phase:0,face:1,heading:Math.PI/2});
const gallery=new THREE.Mesh(new THREE.PlaneGeometry(38,34),new THREE.MeshStandardMaterial({color:'#668e51',roughness:1}));
gallery.rotation.x=-Math.PI/2;gallery.position.y=-.04;scene.add(gallery);
const mouths=new THREE.Group();scene.add(mouths);
const farmReview=new FarmReview();scene.add(farmReview.root);
const villagers=new VillagerReview();scene.add(villagers.root);
const npcSelect=document.getElementById('npc-actor-preview') as HTMLSelectElement;
for(const [id,name]of Object.entries(NPC_REVIEW_ACTORS)){const option=document.createElement('option');option.value=id;option.textContent=name;npcSelect.append(option);}
npcSelect.addEventListener('change',()=>{villagers.show(npcSelect.value);show('villagers');});
const landmarkSelect=document.getElementById('landmark-preview') as HTMLSelectElement;
for(const site of HANDCRAFTED_SITES){const option=document.createElement('option');option.value=site.code;option.textContent=site.code+' · '+site.name;landmarkSelect?.append(option);}
const hourControl=document.getElementById('preview-hour') as HTMLInputElement;
const stateControl=document.getElementById('preview-awake') as HTMLInputElement;
const bridgeControl=document.getElementById('preview-bridge-position') as HTMLInputElement;
let bridgeDirection=1,bridgeTrips=0,bridgeStall=0;
const bridgeMove=new THREE.Vector2();
function placeBridgeExplorer(){if(site?.kind!=='bridge')return;bridgeTrips=0;bridgeStall=0;bridgeDirection=Number(bridgeControl.value)>=0?-1:1;const z=OLD_BRIDGE.z+Number(bridgeControl.value);player.placeAt(OLD_BRIDGE.x,z,field);document.getElementById('preview-bridge-height')!.textContent='Cao '+player.root.position.y.toFixed(2)+(player.isSwimming?' · đang bơi':' · đứng trên mặt đi được');}
let zoom=30,mode='cave',site:HandcraftedSite|undefined,center=new THREE.Vector3(),last=performance.now(),animate=false,hour=12,awake=false;
let viewScale=1;
const zoomLabel=document.createElement('label'),zoomControl=document.createElement('input'),zoomValue=document.createElement('span');zoomLabel.textContent='Thu phóng ';zoomControl.type='range';zoomControl.min='.5';zoomControl.max='3';zoomControl.step='.1';zoomControl.value='1';zoomControl.setAttribute('aria-label','Thu phóng cảnh');zoomValue.textContent='1×';zoomLabel.append(zoomControl,zoomValue);document.querySelector('nav')!.append(zoomLabel);zoomControl.addEventListener('input',()=>{viewScale=Number(zoomControl.value);zoomValue.textContent=viewScale.toFixed(1)+'×';resize();});
let npcAction:'walk'|'act'|'hit'='walk';
const walkControl=document.createElement('input'),gridControl=document.createElement('input');
for(const [input,text,checked]of [[walkControl,'Đi lại · WASD / mũi tên',true],[gridControl,'Lưới địa hình đậm',false]] as const){const label=document.createElement('label');input.type='checkbox';input.checked=checked;input.setAttribute('aria-label',text);label.append(input,document.createTextNode(text));document.querySelector('nav')!.append(label);}
walkControl.title='Shift: chạy · Space: nhảy · bấm vào cảnh để điều khiển';
walkControl.addEventListener('change',()=>explorerControls.reset());
gridControl.addEventListener('change',()=>terrainGrid.root.visible=gridControl.checked&&player.root.visible&&mode!=='houses');
const bufferSize=new THREE.Vector2();
const exterior=()=>!!site||['town','town-wide','forest','water'].includes(mode);
function resize(){
 const w=innerWidth,h=innerHeight,pixels=logicalPixels(w,h);
 renderer.setSize(pixels.width,pixels.height,false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
 let offset=0;
 if(mode==='chapter'){const nav=document.querySelector('nav')!.getBoundingClientRect(),scale=Math.min(Math.max(120,w-60)/2200,Math.max(120,h-nav.bottom-65)/1160);zoom=h/(2*scale);offset=zoom*(nav.bottom-50)/h;}
 if(site?.kind==='waterfall'&&mode!=='silver-lake'){const nav=document.querySelector('nav')!.getBoundingClientRect();zoom=Math.max(68,150*h/w);offset=zoom*(nav.bottom-50)/h;}
 camera.left=-zoom*w/h/viewScale;camera.right=zoom*w/h/viewScale;camera.top=(zoom+offset)/viewScale;camera.bottom=(-zoom+offset)/viewScale;camera.updateProjectionMatrix();
}
function applyDisplayState(){
 session.survival.elapsed=((awake?6:0)+(hour-8)/24)*1200;
 session.chapter.puzzles.rootLit.fill(awake);
 session.chapter.puzzles.purifyBurned.fill(awake);
 session.chapter.puzzles.purifyLit.fill(awake);
 session.story.petrified.clear();
 if(awake)GARDEN_TREES.slice(0,5).forEach((_,index)=>session.story.petrified.add(index));
 if(awake){session.story.completed.add('main:11_second_light');session.story.completed.add('main:10_heart');session.story.sideDone.add('side:bridge');session.chapter.puzzles.solved.add('purify');session.story.events.add('rot');}
 else{session.story.completed.delete('main:11_second_light');session.story.completed.delete('main:10_heart');session.story.sideDone.delete('side:bridge');session.chapter.puzzles.solved.delete('purify');session.story.events.delete('rot');}
 placeBridgeExplorer();
 const daylight=Math.max(0,Math.sin((hour-6)/12*Math.PI));hemi.intensity=.45+.75*daylight;sun.intensity=.24+1.56*daylight;
 document.getElementById('preview-hour-value')!.textContent=String(Math.floor(hour)).padStart(2,'0')+':'+(hour%1?'30':'00');
}
function show(value:string){
 explorerControls.reset();
 const sceneUrl=new URL(location.href);sceneUrl.searchParams.set('scene',value);history.replaceState(null,'',sceneUrl);
 document.getElementById('preview-bridge-controls')!.hidden=value!=='L09';
 document.getElementById('preview-art-status')!.textContent='';mode=value;document.body.dataset.previewMode=mode;site=HANDCRAFTED_SITES.find(s=>s.code===(mode==='silver-lake'?'L22':mode));chunks.viewRadius=mode==='silver-lake'||mode==='L22'?3:site?.kind==='waterfall'?5:mode==='town-wide'?4:2;center.set(0,0,0);const world=exterior();
 cave.root.visible=mode==='cave';room.root.visible=mode!=='houses'&&mode!=='chapter'&&!world&&mode!=='cave'&&mode!=='animals'&&mode!=='villagers'&&mode!=='farm'&&mode!=='construction'&&mode!=='hero';chunks.root.visible=world;water.visible=world;realm.root.visible=['town','town-wide'].includes(mode)||site?.kind==='village';story.root.visible=!!site;wildlife.root.visible=mode==='animals';gallery.visible=mode==='animals'||mode==='villagers'||mode==='hero';player.root.visible=mode!=='chapter'&&mode!=='animals'&&mode!=='villagers'&&mode!=='farm'&&mode!=='construction'&&mode!=='hero';fitting.show(mode==='hero');villagers.root.visible=mode==='villagers';
 for(const child of [...mouths.children]){const mesh=child as THREE.Mesh;mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();mouths.remove(child);}
 houseReview.root.visible=mode==='houses';turnHouses.hidden=mode!=='houses';
 constructionReview.root.visible=mode==='construction';farmReview.root.visible=mode==='farm';overview.visible=mode==='chapter';
 if(mode==='chapter'){
  zoom=710;center.set(0,0,0);
  void overview.ensure(field,percent=>{if(mode==='chapter')document.getElementById('preview-art-status')!.textContent=percent<100?'Đang dựng toàn vùng · '+percent+'%':HANDCRAFTED_SITES.length+' địa danh · Bấm mã để xem cảnh chi tiết';}).then(()=>{overviewReady=true;}).catch(error=>{overviewFailed=true;console.error('Forest overview failed',error);});
 }else if(world){
  center.set(site?.x??(['town','town-wide'].includes(mode)?-80:mode==='water'?38:0),0,site?.z??0);
  if(site?.kind==='waterfall')center.x=324;if(mode==='town-wide')center.z=0;
  center.y=site?.kind==='waterfall'?6:field.groundHeightAt(center.x,center.z)+(site?.kind==='mother'?18:site?.kind==='tower'?7:2);
  zoom=mode==='town-wide'?62:site?.kind==='waterfall'?68:site?.kind==='mother'?34:site?.kind==='village'||mode==='town'?32:site?.kind==='tower'?24:20;
  if(mode==='silver-lake'||mode==='L22'){center.set(SILVER_LAKE.x,field.waterLevelAt(SILVER_LAKE.x,SILVER_LAKE.z)+3,SILVER_LAKE.z);zoom=44;}
  player.placeAt(center.x+7,center.z+6,field);water.position.set(center.x,preset.waterLevel,center.z);
  if(site?.kind==='cave'){const mouth=createCaveMouth(field.seed,site);if(mouth){mouth.position.set(site.x,field.heightAt(site.x,site.z),site.z);mouths.add(mouth);}}
 }else if(mode==='hero'){center.set(0,1.25,0);zoom=3.6;}else if(mode==='cave'){cave.prepareView();zoom=35;player.placeAt(cave.layout.entry.x,cave.layout.entry.z,cave.terrain);}
 else if(mode==='houses'){center.set(0,4,0);zoom=27;player.root.position.set(8,0,8);}
 else if(mode==='construction'){center.set(0,3,0);zoom=20;}
 else if(mode==='farm'){center.set(0,0,3);zoom=32;}
 else if(mode==='animals')zoom=15;
 else if(mode==='villagers')zoom=9;
 else{
  home.residentDwelling=mode==='residents';home.cellarRoom=mode==='cellar';home.tier=mode==='residents'?1:mode==='cellar'?4:mode==='furniture'?3:Number(mode) as 1|2|3|4;
  home.interior.objects=baseFurniture();if(mode==='furniture')fillInteriorGallery(home);
  if(mode==='residents'){home.interior.objects=[];for(const x of [-5,5])for(const z of [-4,0])home.place('bed',x,z);home.place('chest',0,-4);home.place('barrel',0,1);}
  if(mode==='cellar'){home.interior.objects=[];home.place('chest',-4,-2);home.place('chest',0,-2);home.place('barrel',4,-2);}
  room.sync();zoom=home.layout.depth*.8;player.placeAt(0,mode==='furniture'?8:2,room.terrain);
 }
 interiorControls.show(room.root.visible&&mode!=='furniture');
 explorerControls.setEnabled(walkControl.checked&&player.root.visible&&mode!=='houses');terrainGrid.root.visible=gridControl.checked&&player.root.visible&&mode!=='houses';
 camera.far=mode==='chapter'?5000:400;camera.position.copy(center).add(mode==='chapter'?new THREE.Vector3(1400,1140,1400):new THREE.Vector3(65,53,65));camera.lookAt(center);resize();applyDisplayState();
 document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===mode)));
 if(landmarkSelect)landmarkSelect.value=mode==='chapter'?'chapter':site?.code??'';
 const caption=mode==='hero'?'Thử nhân vật · đổi từng món đồ, xem 4 hướng, dừng từng khung hoặc thử vũ khí / công cụ':mode==='silver-lake'?'Hồ Bạc · Cây lê trắng, sen bạc, di tích và đàn hươu Bạc':mode==='houses'?'Hàng sau: Chòi lá · Nhà gỗ · Nhà dân | Hàng trước: Nhà đá · Nhà Lãnh địa · tỷ lệ thật · Xoay để xem 4 hướng':mode==='residents'?'Nhà dân · bốn giường chuyên dụng · 20 × 16':mode==='cellar'?'Hầm bảo quản · phòng riêng · 16 × 12':mode==='construction'?'Từ trái sang phải: Móng đang góp vật liệu · Khung đang xây · Mái đang xây':mode==='chapter'?'Toàn Rừng Khởi Nguyên · Địa hình tổng quan · Chọn địa danh để xem chi tiết':mode==='villagers'?'NPC B01–B06 · ba hướng · 36 khung mỗi người':site?site.code+' · '+site.name+' · Địa hình/renderer Chương 1':mode==='cave'?'Hang theo seed · nhiều tầng · quặng theo độ sâu':mode==='furniture'?INTERIOR_GALLERY_KINDS.length+' đồ trong nhà · đặt đúng ô và chừa lối cửa':mode==='farm'?'Nông trại · chuồng/máng/mái/ủ/kênh và các cây trồng':mode==='town-wide'?'Toàn Bến Lau · khu nhà, chợ, đồng ruộng và chuồng':mode==='town'?'Làng Bến Lau · hình đang dùng trong game':mode==='animals'?Object.keys(ANIMALS).length+' loài · bật Chuyển động để xem':world?'Địa hình, cây cối và ánh sáng dùng chung với game':home.layout.name+' · '+home.layout.width+' × '+home.layout.depth;
 document.getElementById('caption')!.textContent=caption+' · Chỉ xem cảnh, không lưu thế giới';
}
const lakeButton=document.createElement('button');lakeButton.dataset.scene='silver-lake';lakeButton.textContent='Hồ Bạc';document.querySelector('nav')!.append(lakeButton);
document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach(b=>{b.onclick=()=>show(b.dataset.scene!);if(b.dataset.scene==='furniture')b.textContent=INTERIOR_GALLERY_KINDS.length+' nội thất';});
landmarkSelect?.addEventListener('change',()=>{if(landmarkSelect.value)show(landmarkSelect.value);});
hourControl?.addEventListener('input',()=>{hour=Number(hourControl.value);applyDisplayState();});
stateControl?.addEventListener('change',()=>{awake=stateControl.checked;applyDisplayState();});
bridgeControl.addEventListener('input',placeBridgeExplorer);
addEventListener('resize',resize);
document.getElementById('armor-preview')?.addEventListener('change',e=>{const type=(e.target as HTMLSelectElement).value;player.bodyArmor=!!type;player.armorVisual=type?{head:type+'_hat',body:type+'_coat',legs:type+'_pants',feet:type+'_boots'}:{};});
document.getElementById('animate-preview')?.addEventListener('change',e=>animate=(e.target as HTMLInputElement).checked);
document.getElementById('npc-action-preview')?.addEventListener('change',e=>npcAction=(e.target as HTMLSelectElement).value as typeof npcAction);
const initialParams=new URLSearchParams(location.search),initialActor=initialParams.get('actor')??'';
if(Object.hasOwn(NPC_REVIEW_ACTORS,initialActor)){npcSelect.value=initialActor;villagers.show(initialActor);}
show(initialParams.get('scene')??'forest');
const performanceStatus=document.createElement('output');performanceStatus.setAttribute('aria-label','Hiệu năng cảnh xem trước');performanceStatus.style.cssText='position:fixed;right:16px;bottom:64px;background:#111b19c9;padding:6px;z-index:2;font:12px monospace';document.body.append(performanceStatus);
let performanceStart=performance.now(),performanceFrames=0,performanceCalls=0,performanceTriangles=0;
function frame(now:number){
 if(mode==='houses')houseReview.update(camera);if(mode==='construction')constructionReview.update(camera);const dt=Math.min(.05,(now-last)/1000);last=now;if(mode==='farm')farmReview.update(camera,now/1000);const world=exterior();updateRiverSurface(now/1000);updateSpriteWater(preset.waterLevel,world);
 if(world){chunks.update(center.x,center.z);chunks.faceCamera(camera);if(['town','town-wide'].includes(mode)||site?.kind==='village'){realm.sync(center,camera,dt);const economy=session.villageAgriculture,status=document.getElementById('preview-art-status')!,text='Bến Lau · '+economy.realm.residents.length+' cư dân · '+economy.farm.plots.size+' luống · '+economy.husbandry.pens.size+' chuồng · '+(realm.streetAccess.total-realm.streetAccess.unreachable)+'/'+realm.streetAccess.total+' lối vào nối đường';if(status.textContent!==text)status.textContent=text;}else document.getElementById('preview-art-status')!.textContent='';}
 streetLamps.update(realm.lamps,player.root.visible?player.root.position:center,hour,world&&(['town','town-wide'].includes(mode)||site?.kind==='village'));
 if(site)story.update(walkControl.checked?player.root.position:center,dt,true,true,hour,camera);
 const lakeVisible=world&&(site?.kind==='waterfall'||site?.code==='L22');if(lakeVisible){lakeFauna.streamSilverLake(SILVER_LAKE,lakeWorld,session.survival.day,true);lakeFauna.update(dt,{x:SILVER_LAKE.x,y:lakeWorld.heightAt(SILVER_LAKE.x,SILVER_LAKE.z),z:SILVER_LAKE.z},lakeWorld,true,()=>{},hour);}lakeWildlife.update(lakeFauna.animals,camera,lakeVisible,false,hour);
 const walkAllowed=walkControl.checked&&player.root.visible&&mode!=='houses';explorerControls.setEnabled(walkAllowed);const manual=explorerControls.sample();
 if(walkAllowed&&(!world||chunks.pendingChunkCount===0&&imagesReady)){
  const terrain=world?field:mode==='cave'?cave.terrain:room.terrain;
  const blockers=world?[...chunks.getActiveColliders(),...(realm.root.visible?realm.colliders():[]),...(site?story.colliders():[])].filter(c=>Math.hypot(c.x-player.root.position.x,c.z-player.root.position.z)<25):mode==='cave'?[]:room.colliders;
  player.update(dt,manual.move,Math.atan2(center.x-camera.position.x,center.z-camera.position.z),manual.sprint,manual.jump,terrain,blockers);
  if(manual.active){const screen=player.root.position.clone().project(camera);if(Math.abs(screen.x)>.72||Math.abs(screen.y)>.72){center.lerp(new THREE.Vector3(player.root.position.x,player.root.position.y+2,player.root.position.z),Math.min(1,dt*4));camera.position.copy(center).add(new THREE.Vector3(65,53,65));camera.lookAt(center);if(world)water.position.set(center.x,preset.waterLevel,center.z);}}
 }
 if(site?.kind==='bridge'&&animate&&!walkAllowed){
  const waiting=chunks.pendingChunkCount>0||!imagesReady;
  const blockers=[...chunks.getActiveColliders(),...story.colliders(),...realm.colliders()].filter(c=>Math.hypot(c.x-player.root.position.x,c.z-player.root.position.z)<25);
  const previousZ=player.root.position.z;
  if(!waiting)player.update(dt,bridgeMove.set(0,bridgeDirection),0,false,false,field,blockers);
  bridgeStall=waiting?0:Math.abs(player.root.position.z-previousZ)<.001?bridgeStall+dt:0;
  const along=player.root.position.z-OLD_BRIDGE.z;
  if(along*bridgeDirection>=11.8){bridgeDirection*=-1;bridgeTrips++;}
  bridgeControl.value=String(along);
  document.getElementById('preview-bridge-height')!.textContent='Cao '+player.root.position.y.toFixed(2)+(player.isSwimming?' · đang bơi':' · đang đi')+' · lượt tới bờ: '+bridgeTrips+' · vật cản gần: '+blockers.length+(waiting?' · chờ dựng cảnh':bridgeStall>2?' · đang bị chặn':'');
 }

 if(mode==='animals'){for(const a of animals.values()){if(animate)a.phase+=dt;a.state=a.species==='animal_marsh_frog'?(Math.floor(now/4000)%2?'rest':'roam'):Math.floor(now/4000)%2?'recover':'roam';a.heading=Math.floor(now/5000)%3===0?Math.PI/4:Math.floor(now/5000)%3===1?Math.PI/2:-Math.PI/2;}wildlife.update(animals,camera,true);}
 if(mode==='villagers')villagers.update(camera,npcAction,animate?Math.floor(now*.006)%4:0);
 if(animate&&!walkAllowed&&mode!=='houses'&&mode!=='chapter'&&mode!=='animals'&&mode!=='villagers'&&mode!=='hero'&&!world){const terrain=mode==='cave'?cave.terrain:room.terrain;player.update(dt,new THREE.Vector2(1,0),0,false,false,terrain,[]);if(Math.abs(player.root.position.x)>6)player.placeAt(0,2,terrain);}
 terrainGrid.update(world?field:mode==='cave'?cave.terrain:room.terrain,world?center:player.root.position,Math.max(zoom,zoom*innerWidth/innerHeight)/viewScale+6,world?{}:mode==='cave'?{maxHeight:20}:{cellSize:1,bounds:{minX:-home.layout.width/2,maxX:home.layout.width/2,minZ:-home.layout.depth/2,maxZ:home.layout.depth/2}});
 caveWildlife.update(cave.fauna.animals,camera,mode==='cave');if(animate&&mode==='cave')for(const a of cave.fauna.animals.values())a.phase+=dt;
 fitting.update(dt,camera);player.faceCamera(camera);room.faceCamera(camera);cave.faceCamera(camera);for(const m of mouths.children)camera.getWorldQuaternion(m.quaternion);
 updateSpriteFocus(camera,player.root.position,renderer.getDrawingBufferSize(bufferSize));
 lakeLabel.hidden=site?.kind!=='waterfall'&&site?.code!=='L22';
 if(!lakeLabel.hidden){const lakePoint=new THREE.Vector3(SILVER_LAKE.x,field.waterLevelAt(SILVER_LAKE.x,SILVER_LAKE.z)+1,SILVER_LAKE.z).project(camera);lakeLabel.style.left=((lakePoint.x*.5+.5)*innerWidth)+'px';lakeLabel.style.top=((-lakePoint.y*.5+.5)*innerHeight)+'px';}
 const pending=world?chunks.pendingChunkCount:0;
 const ready=imagesReady&&!imageFailed&&!overviewFailed&&pending===0&&(mode!=='chapter'||overviewReady);
 const status=imageFailed?'Một số hình chưa tải được · thử tải lại trang':mode==='chapter'&&overviewFailed?'Chưa dựng được tổng quan · thử tải lại trang':!imagesReady?'Đang tải hình…':mode==='chapter'&&!overviewReady?'Đang dựng toàn vùng…':pending>0?'Đang dựng địa hình · còn '+pending+' vùng':'Cảnh đã sẵn sàng';
 if(loadingStatus.textContent!==status)loadingStatus.textContent=status;
 loadingStatus.dataset.ready=String(ready);
 overview.update(camera,innerWidth,innerHeight);
 post.begin(renderer);renderer.autoClear=true;renderer.render(scene,camera);
 // Capture the scene pass before PixelPost renders its fullscreen quad and resets renderer.info.
 performanceFrames++;performanceCalls+=renderer.info.render.calls;performanceTriangles+=renderer.info.render.triangles;
 const performanceElapsed=now-performanceStart;
 if(performanceElapsed>=1000){performanceStatus.textContent=Math.round(performanceFrames*1000/performanceElapsed)+' FPS · '+Math.round(performanceCalls/performanceFrames)+' lượt vẽ · '+Math.round(performanceTriangles/performanceFrames).toLocaleString('vi-VN')+' tam giác'+(ready?'':' · đang tải');performanceStart=now;performanceFrames=0;performanceCalls=0;performanceTriangles=0;}
 post.present(renderer);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
