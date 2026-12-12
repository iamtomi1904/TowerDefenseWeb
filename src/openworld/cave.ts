import {caveStoneTexture} from './cave-surfaces.ts';
import {naturalSceneryModel,fixedLandmarkFacing} from './landmark-25d.ts';
import {isBeaverCaveDoor}from './chapter-waterworks.ts';
import {carveCrystalChamber,WOLF_CAVE_DOOR,deepCavePoints} from './chapter-cave-layout.ts';
import {ringAt,chapterRingAt} from './difficulty.ts';
import {gameSettings} from './game-settings.ts';
import {CaveFauna}from './cave-fauna.ts';
import {caveSpawns} from './cave-spawns.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import {createCaveMouth} from './cave-mouth.ts';
import * as THREE from 'three';
import {TerrainField} from './terrain.ts';
import {CAVE_DOOR,caveSeed,generateCave,generateCaveLegacy,caveFloorHeight} from './cave-layout.ts';
import type {ExplorerCharacter} from './character.ts';

export class CaveWorld {
 readonly fauna:CaveFauna;
 private sightLight=new THREE.PointLight('#b7c4dd',4,24,1.4);
 readonly root=new THREE.Group();readonly portal=new THREE.Group();readonly terrain:TerrainField;
 readonly chapterRoom:{x:number;z:number}|null;readonly layout;readonly nodes;readonly spaceId;private nodeViews=new Map<string,THREE.Mesh>();
 private oreViews=new Map<string,{mesh:THREE.InstancedMesh;slot:number}>();
 private readonly hiddenOre=new THREE.Matrix4().makeScale(0,0,0);
 private roomPrepared=false;private surfaceTextures:THREE.Texture[]=[];
 private readonly seed:number;
 active=false;private returned={x:16,z:-4};private key:string;private layoutVersion=2;
 readonly door:{x:number;z:number};constructor(field:TerrainField,door={...CAVE_DOOR}){this.door=door;const ringForCave=field.preset.chapterOne?chapterRingAt:ringAt;this.seed=caveSeed(field.seed,door.x,door.z);

  this.key='forest-cave:'+field.seed+':'+door.x+':'+door.z;let existing:unknown;try{if(typeof location==='undefined'||new URLSearchParams(location.search).get('preview')!=='1')existing=JSON.parse(localStorage.getItem(this.key)??'null');}catch{}if(existing&&typeof existing==='object'&&(!('layoutVersion'in existing)||existing.layoutVersion===1))this.layoutVersion=1;this.layout=this.layoutVersion===1?generateCaveLegacy(this.seed):generateCave(this.seed,(door.x===16&&door.z===-8)||isBeaverCaveDoor(door));this.chapterRoom=door.x===420&&door.z===-380?carveCrystalChamber(this.layout):null;this.spaceId=('cave:'+field.seed+':'+door.x+':'+door.z) as `cave:${string}`;this.nodes=caveSpawns(this.seed,this.layout,ringForCave(door.x,door.z).loot).filter(n=>!this.chapterRoom||Math.abs(n.x-this.chapterRoom.x)>6||Math.abs(n.z-this.chapterRoom.z)>6);
  this.terrain=new TerrainField({...field.preset,forestLandscape:false,waterLevel:-100},field.seed);
  const open=(x:number,z:number)=>{const size=this.layout.size,gx=Math.floor(x/2)+size/2,gz=Math.floor(z/2)+size/2;return gx>=0&&gx<size&&gz>=0&&gz<size&&this.layout.cells.has(gz*size+gx);};
  const floorHeight=(x:number,z:number)=>caveFloorHeight(this.seed,Math.floor(x/2)*2+1,Math.floor(z/2)*2+1,this.layout.entry);this.terrain.heightAt=(x,z)=>open(x,z)?floorHeight(x,z):20;for(const n of this.nodes)n.y=floorHeight(n.x,n.z);this.fauna=new CaveFauna(this.seed,this.layout.cells,this.layout.entry,this.terrain,this.layout.size,this.layout.version===1?'legacy':this.layout.tier,this.layout.version===1?undefined:ringForCave(door.x,door.z));if(this.chapterRoom)for(const [id,m]of this.fauna.animals)if(Math.hypot(m.x-this.chapterRoom.x,m.z-this.chapterRoom.z)<18)this.fauna.animals.delete(id);if(door.x===WOLF_CAVE_DOOR.x&&door.z===WOLF_CAVE_DOOR.z)this.fauna.configureWolfDen(deepCavePoints(this.layout).slice(1,3));
  this.root.visible=false;
  this.portal.position.set(door.x,field.heightAt(door.x,door.z),door.z);
  this.portal.add(createCaveMouth(field.seed,door));
 }
 prepareView():void{
  if(this.roomPrepared)return;
  this.roomPrepared=true;
  const floorHeight=this.terrain.heightAt;
  const open=(x:number,z:number)=>floorHeight(x,z)<20;
  const block=(root:THREE.Group,w:number,h:number,d:number,c:string,x:number,y:number,z:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:1}));m.position.set(x,y,z);m.receiveShadow=true;root.add(m);return m;};
  const floorMap=caveStoneTexture(),wallMap=caveStoneTexture(true);this.surfaceTextures.push(floorMap,wallMap);
  const floor=new THREE.InstancedMesh(new THREE.BoxGeometry(1.97,.35,1.97),new THREE.MeshStandardMaterial({map:floorMap,roughness:1}),this.layout.cells.size);
  const walls=new Set<string>();let i=0;const matrix=new THREE.Matrix4();
  for(const k of this.layout.cells){const x=(k%this.layout.size-this.layout.size/2)*2+1,z=(Math.floor(k/this.layout.size)-this.layout.size/2)*2+1;floor.setMatrixAt(i++,matrix.makeTranslation(x,floorHeight(x,z)-.18,z));for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]])if(!open(x+a*2,z+b*2)){const key=[x+a*2,z+b*2].join(',');if(!walls.has(key)){walls.add(key);}}}
  const wallMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1.98,1.5,1.98),new THREE.MeshStandardMaterial({map:wallMap,roughness:1}),walls.size);
  i=0;
  for(const key of walls){const [x,z]=key.split(',').map(Number);const adjacent=[[x-2,z],[x+2,z],[x,z-2],[x,z+2]].filter(([a,b])=>open(a,b)).map(([a,b])=>floorHeight(a,b));const base=adjacent.length?Math.max(...adjacent):0;wallMesh.setMatrixAt(i++,matrix.makeTranslation(x,base+.55,z));}
  wallMesh.receiveShadow=true;this.root.add(wallMesh);
  const families=new Map<string,typeof this.nodes>();
  for(const n of this.nodes){const group=families.get(n.kind);if(group)group.push(n);else families.set(n.kind,[n]);}
  for(const [kind,nodes] of families){
   const model=naturalSceneryModel(kind,kind,1.7);
   if(!model)continue;
   model.geometry.applyQuaternion(fixedLandmarkFacing());
   const mesh=new THREE.InstancedMesh(model.geometry,model.material,nodes.length);
   mesh.layers.set(1);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
   for(const [slot,n] of nodes.entries()){
    mesh.setMatrixAt(slot,n.taken?this.hiddenOre:matrix.makeTranslation(n.x,n.y,n.z));
    this.oreViews.set(n.id,{mesh,slot});
   }
   mesh.computeBoundingSphere();this.root.add(mesh);
  }
  for(const n of this.nodes){
   if(this.oreViews.has(n.id))continue;
   const art=redrawnProp(n.kind);if(!art)continue;const extent=n.kind==='nature_glow_mushroom'?1.2:1.7;const g=new THREE.PlaneGeometry(extent,extent);g.translate(0,extent/2,0);const mat=createLitSpriteMaterial(art.map,art.normalMap);if(n.kind==='nature_glow_mushroom'){mat.emissive.set('#45bba6');mat.emissiveIntensity=.45;}const m=new THREE.Mesh(g,mat);m.position.set(n.x,n.y,n.z);m.layers.set(1);m.userData.billboard=true;m.visible=!n.taken;this.root.add(m);this.nodeViews.set(n.id,m);}
  floor.receiveShadow=true;this.root.add(floor);
  this.sightLight.layers.enable(1);this.root.add(this.sightLight);
  block(this.root,3,.1,2,'#dcba79',this.layout.entry.x,.04,this.layout.entry.z);
  const lamp=new THREE.PointLight('#f9c17f',18,28);lamp.position.set(this.layout.entry.x,3,this.layout.entry.z);lamp.layers.enable(1);this.root.add(lamp);
 }
 faceCamera(camera:THREE.Camera){for(const m of this.nodeViews.values())if(m.visible&&m.userData.billboard)camera.getWorldQuaternion(m.quaternion);}
 updateVisibility(p:{x:number;y:number;z:number}){this.sightLight.position.set(p.x,p.y+4,p.z);this.sightLight.intensity=3+gameSettings.caveBrightness*8;}
 private hideNode(id:string){
  const sprite=this.nodeViews.get(id);
  if(sprite)sprite.visible=false;
  const ore=this.oreViews.get(id);
  if(ore){
   ore.mesh.setMatrixAt(ore.slot,this.hiddenOre);
   ore.mesh.instanceMatrix.addUpdateRange(ore.slot*16,16);
   ore.mesh.instanceMatrix.needsUpdate=true;
  }
 }
 take(id:string){
  const n=this.nodes.find(n=>n.id===id);
  if(!n||n.taken)return;
  n.taken=true;this.hideNode(id);
 }
 near(p:{x:number;z:number}){return Math.hypot(p.x-this.door.x,p.z-this.door.z-2)<4;}
 toggle(player:ExplorerCharacter,field:TerrainField):boolean{
  if(this.active){if(Math.hypot(player.root.position.x-this.layout.entry.x,player.root.position.z-this.layout.entry.z)>4)return false;this.active=false;player.placeAt(this.returned.x,this.returned.z,field);}
  else{if(!this.near(player.root.position))return false;this.returned={x:player.root.position.x,z:player.root.position.z};this.prepareView();this.active=true;player.placeAt(this.layout.entry.x,this.layout.entry.z,this.terrain);}
  this.root.visible=this.active;this.portal.visible=!this.active;this.save(player);return true;
 }
 forceExit(player:ExplorerCharacter,field:TerrainField){this.active=false;this.root.visible=false;this.portal.visible=true;player.placeAt(this.returned.x,this.returned.z,field);this.save(player);}
 save(player:ExplorerCharacter){if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('preview')==='1')return;try{localStorage.setItem(this.key,JSON.stringify({doorY:this.portal.position.y,layoutVersion:this.layoutVersion,fauna:this.fauna.snapshot(),taken:this.nodes.filter(n=>n.taken).map(n=>n.id),active:this.active,returned:this.returned,x:player.root.position.x,z:player.root.position.z}));}catch{}}
 restore(player:ExplorerCharacter){if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('preview')==='1')return;try{const s=JSON.parse(localStorage.getItem(this.key)??'null');this.fauna.restore(s?.fauna);if(Array.isArray(s?.taken)){const taken=new Set(s.taken);for(const n of this.nodes)if(taken.has(n.id)){n.taken=true;this.hideNode(n.id);}}if(s?.active&&[s.x,s.z,s.returned?.x,s.returned?.z].every(Number.isFinite)&&this.terrain.heightAt(s.x,s.z)<10&&Math.hypot(s.returned.x-this.door.x,s.returned.z-this.door.z-2)<5){this.prepareView();this.returned=s.returned;this.active=true;this.root.visible=true;this.portal.visible=false;player.placeAt(s.x,s.z,this.terrain);}}catch{}}
 dispose(){
  for(const root of [this.root,this.portal]){
   root.traverse(object=>{
    if(object instanceof THREE.InstancedMesh)object.dispose();
    if(object instanceof THREE.Mesh){object.geometry.dispose();(object.material as THREE.Material).dispose();}
   });
   root.clear();root.removeFromParent();
  }
  for(const texture of this.surfaceTextures)texture.dispose();this.surfaceTextures.length=0;
  this.nodeViews.clear();this.oreViews.clear();
 }
}
