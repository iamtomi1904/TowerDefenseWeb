import {damCaveDoor}from './chapter-waterworks.ts';
import type {ChapterNode}from './chapter-resources.ts';
import {CRYSTAL_MIRRORS} from './puzzles.ts';
import {crystalWorldCell,crystalVault,crystalVaultColliders,insideCrystalVault,crystalCaveNodes,WOLF_CAVE_DOOR,deepCavePoints,rootCaveTrail} from './chapter-cave-layout.ts';
import * as THREE from 'three';
import type {CaveSystem} from './cave-system.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import {redrawnProp} from './sprite-assets.ts';
import {CHAPTER_ART} from './chapter-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
export const caveChapterPoints=deepCavePoints;
export class ChapterCave{
 readonly root=new THREE.Group();private key='';private points:{x:number;z:number}[]=[];private cards:THREE.Mesh[]=[];private textures:THREE.Texture[]=[];private held=-1;private progress=0;private resinDay=0;private mirrorPoints:{x:number;z:number}[]=[];private beam:THREE.Line|null=null;private beamSignature='';private rootTrail:THREE.LineSegments<THREE.BufferGeometry,THREE.LineBasicMaterial>|null=null;private rootPulse=0;private doorMesh:THREE.Mesh|undefined;private resources:ChapterNode[]=[];private lastPoint:Point={x:0,y:0,z:0};private hint=document.createElement('button');
 constructor(private g:AdventureSession,private cave:CaveSystem,private toast:(s:string)=>void,private save:()=>void,private crystal:(mirror:Point)=>void){this.hint.className='chapter-cave-hint';this.hint.hidden=true;this.hint.type='button';this.hint.onpointerdown=e=>{e.preventDefault();e.stopPropagation();this.hint.setPointerCapture(e.pointerId);this.interact(this.lastPoint);};this.hint.onpointerup=this.hint.onpointercancel=()=>this.release();this.hint.onkeydown=e=>{if((e.code==='Space'||e.code==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();this.interact(this.lastPoint);}};this.hint.onkeyup=e=>{if(e.code==='Space'||e.code==='Enter')this.release();};document.body.append(this.hint);}
 private doorTime=0;
 private vaultWalls:THREE.Mesh<THREE.BoxGeometry,THREE.MeshLambertMaterial>[]=[];
 colliders(p:Point){
   const room=this.cave.chapterRoom;
   if(!this.cave.active||this.kind!=='crystal'||!room)return [];
   const {door}=crystalVault(room);
   const inside=insideCrystalVault(door,p);
   return crystalVaultColliders(room,this.g.chapter.puzzles.solved.has('crystal')||inside);
 }
 private beamTravel=0;
 private beamMotes:THREE.Points<THREE.BufferGeometry,THREE.PointsMaterial>|null=null;
 private beamPath:THREE.Vector3[]=[];
 private releaseMotes(){
   this.beamMotes?.geometry.dispose();
   this.beamMotes?.material.dispose();
   this.beamMotes?.removeFromParent();
   this.beamMotes=null;
 }
 private advanceBeam(dt:number){
   const motes=this.beamMotes, segments=this.beamPath.length-1;
   if(!motes || segments<1)return;
   this.beamTravel=(this.beamTravel+dt*2)%segments;
   const points=motes.geometry.getAttribute('position') as THREE.BufferAttribute;
   for(let i=0;i<points.count;i++){
     const t=(this.beamTravel+i*1.5)%segments, k=Math.floor(t), f=t-k;
     const a=this.beamPath[k],b=this.beamPath[k+1];
     points.setXYZ(i,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f);
   }
   points.needsUpdate=true;
 }
 private stateAtlas(mesh:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>, name:string, columns:number, rows:number){
   const texture=new THREE.TextureLoader().load('/openworld-art/v39/'+name+'.png');
   texture.colorSpace=THREE.SRGBColorSpace;
   texture.minFilter=texture.magFilter=THREE.NearestFilter;
   texture.generateMipmaps=false;
   texture.repeat.set(1/columns,1/rows);
   this.textures.push(texture);
   mesh.material.map=texture;
 }
 private dirtyMirrorPoint():Point{
   const {x,z}=this.mirrorPoints[2];
   return {x,y:this.cave.terrain.heightAt(x,z),z};
 }
 private get kind(){const d=this.cave.door,beaver=damCaveDoor(this.g.chapter.damChoice,this.g.worldGeneration);if(beaver&&d.x===beaver.x&&d.z===beaver.z)return 'beaver';return d.x===16&&d.z===-8?'roots':d.x===420&&d.z===-380?'crystal':d.x===WOLF_CAVE_DOOR.x&&d.z===WOLF_CAVE_DOOR.z?'wolf':null;}
 private clear(){this.g.chapter.crystalVaultDoor=null;this.g.chapter.crystalDrop=null;for(const wall of this.vaultWalls){wall.geometry.dispose();wall.material.dispose();}this.vaultWalls=[];this.rootTrail?.geometry.dispose();this.rootTrail?.material.dispose();this.rootTrail=null;this.rootPulse=0;this.releaseMotes();this.beamPath=[];for(const m of this.cards){m.geometry.dispose();(m.material as THREE.Material).dispose();}this.cards=[];this.textures.forEach(t=>t.dispose());this.textures=[];this.root.clear();this.beam?.geometry.dispose();(this.beam?.material as THREE.Material|undefined)?.dispose();this.beam=null;this.beamSignature='';this.mirrorPoints=[];this.doorMesh=undefined;this.resources=[];this.held=-1;this.progress=0;}
 private card(id:string,p:{x:number;z:number},size:number){const art=ORIGIN_LIFE_ART[id]??(CHAPTER_ART as Record<string,{world:string;foot:number;width?:number;height?:number}>)[id];const legacy=!art?redrawnProp(id):null;if(!art&&!legacy)return;const load=(path:string,data=false)=>{const t=new THREE.TextureLoader().load(path);t.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;this.textures.push(t);return t;},geo=new THREE.PlaneGeometry(size,size);geo.translate(0,size*((art?.foot??1)-.5),0);const m=new THREE.Mesh(geo,createLitSpriteMaterial(legacy?.map??load(art.world),legacy?.normalMap??load(art.world.replace('.png','-normal.png'),true)));if(art)m.material.userData.spritePixelGrid=new THREE.Vector2(art.width??192,art.height??192);m.layers.set(1);m.position.set(p.x,this.cave.terrain.heightAt(p.x,p.z),p.z);this.cards.push(m);this.root.add(m);return m;}
 sync(){if(this.key===this.cave.spaceId)return;this.clear();this.key=this.cave.spaceId;this.points=caveChapterPoints(this.cave.layout);if(this.kind==='beaver'){const p=this.points[0];if(p){const n:ChapterNode={...p,id:'chapter:beaver:crystal',kind:'nature_lam_crystal_l',item:'lam_crystal',count:5,days:7,hits:5,tool:'pick',tier:2,space:'beaver_cave',size:3};this.resources.push(n);const m=this.card(n.kind,n,3);if(m)m.userData.resource=n;}}else if(this.kind==='wolf'){if(this.points[0]){const m=this.card('npc_hunter_khai_wounded',this.points[0],3);if(m)m.userData.hunter=true;}}else if(this.kind==='roots'){for(const [i,p] of this.points.entries()){
   const card=this.card(i===3?'lam_sap_root':'nature_glow_mushroom',p,i===3?3:1.8);
   if(card)card.userData.rootMushroom=i;
 }
 const target=this.points[2];
 if(target){
   const mural=this.card('lm_mural_eight',target,5);
   if(mural)mural.userData.rootMural=true;
   const path=rootCaveTrail(this.cave.layout,target),segments:THREE.Vector3[]=[];
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i];
     for(const t of [.12,.8]){
       const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
       segments.push(new THREE.Vector3(x,this.cave.terrain.heightAt(x,z)+.07,z));
     }
     if(i%5===2){
       const root=this.card('lam_sap_root',b,2.8);
       if(root){root.position.y+=1.35;root.userData.rootGlow=true;}
     }
   }
   this.rootTrail=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segments),new THREE.LineBasicMaterial({color:'#85e5da',transparent:true,depthWrite:false}));
   this.root.add(this.rootTrail);
 }}else if(this.kind==='crystal'&&this.cave.chapterRoom){const room=this.cave.chapterRoom;this.points=[crystalWorldCell(room,0,2)];this.mirrorPoints=CRYSTAL_MIRRORS.map(n=>crystalWorldCell(room,n.x,n.z));for(const [i,p]of this.mirrorPoints.entries()){const m=this.card('lm_crystal_mirror',p,2.1);if(m){m.userData.mirror=i;this.stateAtlas(m,'crystal-mirror-states',4,2);}}const vault=crystalVault(room),end=vault.door;const door=this.card('lm_rune_door',end,2.9);
 for(const wall of vault.walls){
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(wall.width,2.65,wall.depth),new THREE.MeshLambertMaterial({color:'#536072'}));
   mesh.position.set(wall.x,this.cave.terrain.heightAt(wall.x,wall.z)+1.325,wall.z);
   this.root.add(mesh);this.vaultWalls.push(mesh);
 }
 if(door)this.stateAtlas(door,'rune-door-states',9,1);
 this.doorMesh=door;
 this.g.chapter.crystalVaultDoor=end;
 this.doorTime=this.g.chapter.puzzles.solved.has('crystal')?1:0;this.g.chapter.crystalDrop={...vault.drop,y:this.cave.terrain.heightAt(vault.drop.x,vault.drop.z)};this.g.chapter.placeCrystalFigurine(this.g.chapter.crystalDrop);this.resources=crystalCaveNodes(this.cave.layout,room);for(const n of this.resources){const m=this.card(n.kind,n,n.size);if(m)m.userData.resource=n;}}}
 hit(target:Point,p:Point){if(!this.cave.active||(this.kind!=='crystal'&&this.kind!=='beaver'))return false;this.sync();const node=this.resources.find(n=>Math.hypot(n.x-target.x,n.z-target.z)<1.6&&this.g.chapter.resources.available(n,this.g.survival.day,this.g.survival.hour));if(!node)return false;this.toast(this.g.chapter.harvest(node,p,{heightAt:(x,z)=>this.cave.terrain.heightAt(x,z),waterLevel:this.cave.terrain.preset.waterLevel,blocked:()=>false}));this.save();return true;}
 interact(p:Point){if(!this.cave.active||!this.kind)return false;this.sync();if(this.hit(p,p))return true;if(this.kind==='crystal'){const mirror=this.mirrorPoints.map((n,i)=>({i,d:Math.hypot(n.x-p.x,n.z-p.z)})).filter(n=>n.d<1.6).sort((a,b)=>a.d-b.d)[0]?.i??-1;if(mirror>=0){const puzzle=this.g.chapter.puzzles,result=mirror===2&&!puzzle.crystalClean?this.g.chapter.cleanCaveMirror(this.dirtyMirrorPoint()):puzzle.rotateMirror(mirror);this.toast(this.g.chapter.applyPuzzle(result,p));this.save();return true;}}const i=this.points.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<3);if(i<0)return false;if(this.kind==='beaver')return false;if(this.kind==='crystal'){if(i===0)this.crystal(this.dirtyMirrorPoint());return i===0;}if(this.kind==='wolf'){if(i!==0)return false;if(this.g.story.sideDone.has('side:hunter_lost')){this.toast('Khải đã trở về Bến Lau hoặc làng của bạn.');return true;}if(this.cave.fauna.animals.size){this.toast('Hai con sói vẫn canh hang. Hãy đánh đuổi chúng trước.');return true;}this.g.chapter.finishSide('side:hunter_lost');this.g.chapter.progressStory();this.toast('Đã cứu Khải. Anh trao cung tốt; khi làng có chỗ ngủ, anh sẽ làm vệ binh.');this.save();return true;}if(i===3){const id='chapter:root_sap:0',r=this.g.chapter.resources;if(this.g.survival.day<(r.harvested.get(id)??0)){this.toast('Nhựa rễ đang tụ lại. Quay lại vào ngày mai.');return true;}r.harvested.set(id,this.g.survival.day+1);this.g.loot.spawn({lam_sap:1},p,this.cave.spaceId);this.toast('Một giọt Nhựa Lam rơi xuống · R để nhặt.');this.save();return true;}if(this.g.chapter.puzzles.muralLit[i]){this.toast(this.g.chapter.puzzles.solved.has('mural')?'Bích họa: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.':'Nấm này đã sáng.');return true;}this.held=i;this.progress=0;this.toast('Giữ G trong hai giây bên nấm để truyền Tàn Lửa.');return true;}
 release(){this.held=-1;this.progress=0;}
 update(p:Point,camera:THREE.Camera,dt:number){this.lastPoint={...p};this.root.visible=this.cave.active&&!!this.kind;this.hint.hidden=!this.root.visible;if(!this.root.visible){this.release();return;}this.sync();this.rootPulse+=dt;
 const ember=this.g.story.hasEmber,pulse=.45+.3*Math.sin(this.rootPulse*6);
 if(this.rootTrail){this.rootTrail.visible=ember;this.rootTrail.material.opacity=pulse;}
 for(const m of this.cards){if(m!==this.doorMesh)camera.getWorldQuaternion(m.quaternion);
   if(m.userData.rootMural)m.visible=this.g.chapter.puzzles.solved.has('mural');
   if(m.userData.rootGlow||m.userData.rootMushroom!==undefined){
     const material=m.material as THREE.MeshStandardMaterial,index=m.userData.rootMushroom;
     material.emissiveMap=material.map;material.emissive.set('#76dfcf');
     material.emissiveIntensity=m.userData.rootGlow?(ember?pulse:.035):this.g.chapter.puzzles.muralLit[index]?.72:.04;
   }if(m.userData.hunter)m.visible=!this.g.story.sideDone.has('side:hunter_lost');if(m.userData.resource)m.visible=this.g.chapter.resources.available(m.userData.resource,this.g.survival.day,this.g.survival.hour);}if(this.kind==='crystal'&&this.cave.chapterRoom){const puzzle=this.g.chapter.puzzles,signature=puzzle.mirrors.join(':')+':'+puzzle.crystalClean;if(signature!==this.beamSignature){
 for(const card of this.cards){
   const index=card.userData.mirror;
   if(index===undefined)continue;
   const texture=(card.material as THREE.MeshStandardMaterial).map!;
   texture.offset.set(puzzle.mirrors[index]/4,index===2&&!puzzle.crystalClean?0:.5);
 }
 this.beamSignature=signature;this.beam?.geometry.dispose();(this.beam?.material as THREE.Material|undefined)?.dispose();this.beam?.removeFromParent();const vertices=puzzle.crystalBeam().points.map(n=>{const pt=crystalWorldCell(this.cave.chapterRoom!,n.x,n.z);return new THREE.Vector3(pt.x,this.cave.terrain.heightAt(pt.x,pt.z)+1.2,pt.z);});this.beam=new THREE.Line(new THREE.BufferGeometry().setFromPoints(vertices),new THREE.LineBasicMaterial({color:'#adfff3'}));this.root.add(this.beam);
 this.releaseMotes();
 this.beamPath=vertices;
 this.beamTravel=0;
 if(vertices.length>1){
   const dots=new THREE.BufferGeometry();
   dots.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*Math.ceil((vertices.length-1)/1.5)),3));
   this.beamMotes=new THREE.Points(dots,new THREE.PointsMaterial({color:'#e8ffff',size:.15,depthWrite:false}));
   this.beamMotes.frustumCulled=false;
   this.root.add(this.beamMotes);
 }
}
this.advanceBeam(dt);
if(this.doorMesh){
 const open=puzzle.solved.has('crystal');
 this.doorTime=open?Math.min(1,this.doorTime+dt):0;
 const frame=open?Math.min(8,1+Math.floor(this.doorTime*8)):0;
 (this.doorMesh.material as THREE.MeshStandardMaterial).map!.offset.x=frame/9;
}}const i=this.points.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<3);this.hint.textContent=this.kind==='beaver'?'Cụm Lam Tinh lớn trong hang · cầm cuốc sắt, đánh hoặc G ở gần':this.kind==='wolf'?'Tìm Khải ở sâu trong hang · đánh đuổi hai sói · G để cứu':this.kind==='crystal'?(this.g.chapter.puzzles.solved.has('crystal')?'Cửa rune đã mở · tìm Mảnh Ấn phía đông nam · R để nhặt':'Tìm cụm pha lê · G để xoay gương'):i===3?'G · Hứng Nhựa Lam':i>=0?'Giữ G · truyền Tàn Lửa '+Math.floor(this.progress/2*100)+'%':'Tìm ba nấm rễ và nguồn Nhựa Lam trong hang';if(this.held<0)return;if(i!==this.held||dt===0){if(i!==this.held)this.release();return;}this.progress+=dt*this.g.chapter.runeLearningRate;if(this.progress>=2){const r=this.g.chapter.puzzles.lightMural(this.held,this.g.story.hasEmber);this.toast(this.g.chapter.applyPuzzle(r,p));this.save();this.release();}}
 dispose(){this.clear();this.hint.remove();this.root.removeFromParent();}
}
