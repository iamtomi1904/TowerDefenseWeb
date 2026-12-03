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
import {HomesteadState} from './homestead.ts';
import {CATALOG_FURNITURE,ANIMALS} from './catalog-data.ts';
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

// Read-only renderer inspection: no session update, storage write, rewards or world-save coordinator.
setSimpleSpriteStyle(true);
const loadingStatus=document.getElementById('preview-loading')!;
THREE.DefaultLoadingManager.onStart=()=>{loadingStatus.textContent='Đang tải hình…';loadingStatus.dataset.ready='false';};
THREE.DefaultLoadingManager.onLoad=()=>{loadingStatus.textContent='Đã tải hình';loadingStatus.dataset.ready='true';};
const scene=new THREE.Scene();scene.background=new THREE.Color('#0c1113');
const renderer=new THREE.WebGLRenderer({antialias:false});
renderer.setPixelRatio(1);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.domElement.style.imageRendering='pixelated';document.getElementById('scene')!.append(renderer.domElement);
const post=new PixelPost(),camera=new THREE.OrthographicCamera(-50,50,30,-30,.1,400);
camera.layers.enable(1);
const hemi=new THREE.HemisphereLight('#e7edce','#5c6847',1.2);hemi.layers.enable(1);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe5c0',1.8);sun.position.set(-30,60,20);sun.layers.enable(1);scene.add(sun);
await loadSpriteAssets(true);
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2 as const,chapterOne:true};
const field=new TerrainField(preset,20261125),cave=new CaveWorld(field);scene.add(cave.root);
const session=new AdventureSession(),realm=new RealmWorld(field,session),story=new StoryWorld(field,session);
scene.add(realm.root,realm.roomRoot,story.root);
field.platformHeightAt=(x,z,base)=>realm.dockHeight(x,z,base)??session.chapter.platformAt(x,z,base,field.preset.waterLevel,(gx,gz)=>field.groundHeightAt(gx,gz));
const chunks=new ChunkManager(field,originForestRules(),buildPropTemplate,(x,z)=>realm.clearAt(x,z)||Math.hypot(x,z)<14);
scene.add(chunks.root);
const lakeLabel=document.createElement('span');lakeLabel.textContent=SILVER_LAKE.name;Object.assign(lakeLabel.style,{position:'fixed',zIndex:'1',padding:'4px 8px',background:'#163d39dd',color:'#d8faf4',pointerEvents:'none',borderRadius:'4px',fontWeight:'bold'});lakeLabel.hidden=true;document.body.append(lakeLabel);
const overview=new OriginForestOverview(code=>show(code));scene.add(overview.root);
const water=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.MeshStandardMaterial({color:'#2baee0',map:createWaterTexture(),transparent:true,opacity:.38,depthWrite:false,roughness:.2,metalness:.1}));
animateRiverMaterial(water.material);
water.rotation.x=-Math.PI/2;water.position.y=preset.waterLevel;scene.add(water);
const home=new HomesteadState();home.space='home';
const baseFurniture=()=>[{id:'bed',kind:'bed' as const,x:-5,z:-3},{id:'bench',kind:'workbench' as const,x:4,z:-3},{id:'chest',kind:'chest' as const,x:-5,z:2},{id:'fire',kind:'campfire' as const,x:4,z:2}];
home.interior.objects=baseFurniture();
const room=new InteriorWorld(field.preset,home);scene.add(room.root);
const player=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');scene.add(player.root);
const wildlife=new WildlifeView(),caveWildlife=new WildlifeView();scene.add(wildlife.root,caveWildlife.root);
const animals=new Map<string,Animal>();
for(const [i,species]of (Object.keys(ANIMALS) as (keyof typeof ANIMALS)[]).entries())animals.set(species,{id:species,species,x:(i%5-2)*4,y:0,z:(Math.floor(i/5)-1.5)*4,homeX:0,homeZ:0,hp:ANIMALS[species].hp,state:'roam',timer:0,phase:0,face:1,heading:Math.PI/2});
const gallery=new THREE.Mesh(new THREE.PlaneGeometry(38,34),new THREE.MeshStandardMaterial({color:'#668e51',roughness:1}));
gallery.rotation.x=-Math.PI/2;gallery.position.y=-.04;scene.add(gallery);
const mouths=new THREE.Group();scene.add(mouths);
const villagers=new VillagerReview();scene.add(villagers.root);
const npcSelect=document.getElementById('npc-actor-preview') as HTMLSelectElement;
for(const [id,name]of Object.entries(NPC_REVIEW_ACTORS)){const option=document.createElement('option');option.value=id;option.textContent=name;npcSelect.append(option);}
npcSelect.addEventListener('change',()=>{villagers.show(npcSelect.value);show('villagers');});
const landmarkSelect=document.getElementById('landmark-preview') as HTMLSelectElement;
for(const site of HANDCRAFTED_SITES){const option=document.createElement('option');option.value=site.code;option.textContent=site.code+' · '+site.name;landmarkSelect?.append(option);}
const hourControl=document.getElementById('preview-hour') as HTMLInputElement;
const stateControl=document.getElementById('preview-awake') as HTMLInputElement;
const bridgeControl=document.getElementById('preview-bridge-position') as HTMLInputElement;
let bridgeDirection=1,bridgeTrips=0;
const bridgeMove=new THREE.Vector2();
function placeBridgeExplorer(){if(site?.kind!=='bridge')return;bridgeTrips=0;bridgeDirection=Number(bridgeControl.value)>=0?-1:1;const z=OLD_BRIDGE.z+Number(bridgeControl.value);player.placeAt(OLD_BRIDGE.x,z,field);document.getElementById('preview-bridge-height')!.textContent='Cao '+player.root.position.y.toFixed(2)+(player.isSwimming?' · đang bơi':' · đứng trên mặt đi được');}
let zoom=30,mode='cave',site:HandcraftedSite|undefined,center=new THREE.Vector3(),last=performance.now(),animate=false,hour=12,awake=false;
let npcAction:'walk'|'act'|'hit'='walk';
const bufferSize=new THREE.Vector2();
const exterior=()=>!!site||['town','forest','water'].includes(mode);
function resize(){
 const w=innerWidth,h=innerHeight,pixels=logicalPixels(w,h);
 renderer.setSize(pixels.width,pixels.height,false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
 let offset=0;
 if(mode==='chapter'){const nav=document.querySelector('nav')!.getBoundingClientRect(),scale=Math.min(Math.max(120,w-60)/2200,Math.max(120,h-nav.bottom-65)/1160);zoom=h/(2*scale);offset=zoom*(nav.bottom-50)/h;}
 if(site?.kind==='waterfall'){const nav=document.querySelector('nav')!.getBoundingClientRect();zoom=Math.max(68,150*h/w);offset=zoom*(nav.bottom-50)/h;}
 camera.left=-zoom*w/h;camera.right=zoom*w/h;camera.top=zoom+offset;camera.bottom=-zoom+offset;camera.updateProjectionMatrix();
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
 const sceneUrl=new URL(location.href);sceneUrl.searchParams.set('scene',value);history.replaceState(null,'',sceneUrl);
 document.getElementById('preview-bridge-controls')!.hidden=value!=='L09';
 document.getElementById('preview-art-status')!.textContent='';mode=value;document.body.dataset.previewMode=mode;site=HANDCRAFTED_SITES.find(s=>s.code===mode);chunks.viewRadius=site?.kind==='waterfall'?5:2;center.set(0,0,0);const world=exterior();
 cave.root.visible=mode==='cave';room.root.visible=mode!=='chapter'&&!world&&mode!=='cave'&&mode!=='animals'&&mode!=='villagers';chunks.root.visible=world;water.visible=world;realm.root.visible=mode==='town'||site?.kind==='village';story.root.visible=!!site;wildlife.root.visible=mode==='animals';gallery.visible=mode==='animals'||mode==='villagers';player.root.visible=mode!=='chapter'&&mode!=='animals'&&mode!=='villagers';villagers.root.visible=mode==='villagers';
 for(const child of [...mouths.children]){const mesh=child as THREE.Mesh;mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();mouths.remove(child);}
 overview.visible=mode==='chapter';
 if(mode==='chapter'){
  zoom=710;center.set(0,0,0);
  void overview.ensure(field,percent=>{if(mode==='chapter')document.getElementById('preview-art-status')!.textContent=percent<100?'Đang dựng toàn vùng · '+percent+'%':HANDCRAFTED_SITES.length+' địa danh · Bấm mã để xem cảnh chi tiết';});
 }else if(world){
  center.set(site?.x??(mode==='town'?-80:mode==='water'?38:0),0,site?.z??0);
  if(site?.kind==='waterfall')center.x=324;
  center.y=site?.kind==='waterfall'?6:field.groundHeightAt(center.x,center.z)+(site?.kind==='mother'?18:site?.kind==='tower'?7:2);
  zoom=site?.kind==='waterfall'?68:site?.kind==='mother'?34:site?.kind==='village'||mode==='town'?32:site?.kind==='tower'?24:20;
  player.placeAt(center.x+7,center.z+6,field);water.position.set(center.x,preset.waterLevel,center.z);
  if(site?.kind==='cave'){const mouth=createCaveMouth(field.seed,site);if(mouth){mouth.position.set(site.x,field.heightAt(site.x,site.z),site.z);mouths.add(mouth);}}
 }else if(mode==='cave'){cave.prepareView();zoom=35;player.placeAt(cave.layout.entry.x,cave.layout.entry.z,cave.terrain);}
 else if(mode==='animals')zoom=15;
 else if(mode==='villagers')zoom=9;
 else{
  home.tier=mode==='furniture'?3:Number(mode) as 1|2|3;
  home.interior.objects=mode==='furniture'?(Object.keys(CATALOG_FURNITURE) as (keyof typeof CATALOG_FURNITURE)[]).map((kind,i)=>({id:'sample-'+i,kind,x:(i%5-2)*6,z:(Math.floor(i/5)-1)*6-2})):baseFurniture();
  room.sync();zoom=home.layout.depth*.8;player.placeAt(0,mode==='furniture'?8:2,room.terrain);
 }
 camera.far=mode==='chapter'?5000:400;camera.position.copy(center).add(mode==='chapter'?new THREE.Vector3(1400,1140,1400):new THREE.Vector3(65,53,65));camera.lookAt(center);resize();applyDisplayState();
 document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===mode)));
 if(landmarkSelect)landmarkSelect.value=mode==='chapter'?'chapter':site?.code??'';
 const caption=mode==='chapter'?'Toàn Rừng Khởi Nguyên · Địa hình tổng quan · Chọn địa danh để xem chi tiết':mode==='villagers'?'NPC B01–B06 · ba hướng · 36 khung mỗi người':site?site.code+' · '+site.name+' · Địa hình/renderer Chương 1':mode==='cave'?'Hang theo seed · nhiều tầng · quặng theo độ sâu':mode==='furniture'?'Nội thất và trạm chế tạo':mode==='town'?'Làng Bến Lau · hình đang dùng trong game':mode==='animals'?Object.keys(ANIMALS).length+' loài · bật Chuyển động để xem':world?'Địa hình, cây cối và ánh sáng dùng chung với game':home.layout.name+' · '+home.layout.width+' × '+home.layout.depth;
 document.getElementById('caption')!.textContent=caption+' · Chỉ xem cảnh, không lưu thế giới';
}
document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach(b=>b.onclick=()=>show(b.dataset.scene!));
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
function frame(now:number){
 const dt=Math.min(.05,(now-last)/1000);last=now;const world=exterior();updateRiverSurface(now/1000);updateSpriteWater(preset.waterLevel,world);
 if(world){chunks.update(center.x,center.z);chunks.faceCamera(camera);if(mode==='town'||site?.kind==='village'){realm.sync(center,camera,dt);const count=realm.root.children.filter(m=>String(m.userData.artId??'').startsWith('prop_market_')||String(m.userData.artId??'').startsWith('prop_barrel_crate_')).length;document.getElementById('preview-art-status')!.textContent='Trang trí chợ: '+count+'/3 hình riêng';}else document.getElementById('preview-art-status')!.textContent='';}
 if(site)story.update(center,dt,true,true,hour,camera);
 if(site?.kind==='bridge'&&animate){
  player.update(dt,bridgeMove.set(0,bridgeDirection),0,false,false,field,[]);
  const along=player.root.position.z-OLD_BRIDGE.z;
  if(along*bridgeDirection>=11.8){bridgeDirection*=-1;bridgeTrips++;}
  bridgeControl.value=String(along);
  document.getElementById('preview-bridge-height')!.textContent='Cao '+player.root.position.y.toFixed(2)+(player.isSwimming?' · đang bơi':' · đang đi')+' · lượt tới bờ: '+bridgeTrips;
 }

 if(mode==='animals'){for(const a of animals.values()){if(animate)a.phase+=dt;a.state=a.species==='animal_marsh_frog'?(Math.floor(now/4000)%2?'rest':'roam'):Math.floor(now/4000)%2?'recover':'roam';a.heading=Math.floor(now/5000)%3===0?Math.PI/4:Math.floor(now/5000)%3===1?Math.PI/2:-Math.PI/2;}wildlife.update(animals,camera,true);}
 if(mode==='villagers')villagers.update(camera,npcAction,animate?Math.floor(now*.006)%4:0);
 if(animate&&mode!=='chapter'&&mode!=='animals'&&mode!=='villagers'&&!world){const terrain=mode==='cave'?cave.terrain:room.terrain;player.update(dt,new THREE.Vector2(1,0),0,false,false,terrain,[]);if(Math.abs(player.root.position.x)>6)player.placeAt(0,2,terrain);}
 caveWildlife.update(cave.fauna.animals,camera,mode==='cave');if(animate&&mode==='cave')for(const a of cave.fauna.animals.values())a.phase+=dt;
 player.faceCamera(camera);room.faceCamera(camera);cave.faceCamera(camera);for(const m of mouths.children)camera.getWorldQuaternion(m.quaternion);
 updateSpriteFocus(camera,player.root.position,renderer.getDrawingBufferSize(bufferSize));
 lakeLabel.hidden=site?.kind!=='waterfall';
 if(!lakeLabel.hidden){const lakePoint=new THREE.Vector3(SILVER_LAKE.x,field.waterLevelAt(SILVER_LAKE.x,SILVER_LAKE.z)+1,SILVER_LAKE.z).project(camera);lakeLabel.style.left=((lakePoint.x*.5+.5)*innerWidth)+'px';lakeLabel.style.top=((-lakePoint.y*.5+.5)*innerHeight)+'px';}
 overview.update(camera,innerWidth,innerHeight);
 post.begin(renderer);renderer.autoClear=true;renderer.render(scene,camera);post.present(renderer);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
