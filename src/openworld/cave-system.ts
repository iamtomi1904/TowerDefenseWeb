import {savedCaveDoors,type SavedCaveDoor} from './cave-registry.ts';
import * as THREE from 'three';
import {CaveWorld} from './cave.ts';
import {createCaveMouth} from './cave-mouth.ts';
import {caveSites} from './cave-sites.ts';
import type {TerrainField} from './terrain.ts';
import type {ExplorerCharacter} from './character.ts';
/** Stream door markers; allocate one cave map at a time, save each by world position. */
export class CaveSystem {
 private get preview(){return typeof location!=='undefined'&&new URLSearchParams(location.search).get('preview')==='1';}
 readonly root=new THREE.Group();readonly portal=new THREE.Group();private current:CaveWorld;
 private chapterDoors:{x:number;z:number}[]=[];
 setChapterDoor(door:{x:number;z:number}|null){const old=this.chapterDoors[0];if(old?.x===door?.x&&old?.z===door?.z)return;this.chapterDoors=door?[{...door}]:[];this.region='';}
 private preserved:SavedCaveDoor[]=[];private markers=new Map<string,THREE.Group>();private region='';private indexKey:string;private field:TerrainField;
 constructor(field:TerrainField){this.field=field;if(!this.preview)try{this.preserved=savedCaveDoors(localStorage,field.seed);}catch{}this.current=new CaveWorld(field);this.root.add(this.current.root);this.indexKey='forest-active-cave:'+field.seed;this.sync({x:0,z:0});}
 doorsAround(p:{x:number;z:number}){const unique=new Map<string,{x:number;z:number}>();for(const d of [...caveSites(this.field.seed,p.x,p.z,this.field),...this.chapterDoors,...this.preserved.filter(d=>Math.abs(d.x-p.x)<320&&Math.abs(d.z-p.z)<320)])unique.set(d.x+':'+d.z,d);return [...unique.values()];}
 get chapterRoom(){return this.current.chapterRoom;}
 get fauna(){return this.current.fauna;}
 get door(){return this.current.door;}
 get active(){return this.current.active;}get terrain(){return this.current.terrain;}get layout(){return this.current.layout;}get nodes(){return this.current.nodes;}get spaceId(){return this.current.spaceId;}
 sync(p:{x:number;z:number}){
  if(this.active){this.current.updateVisibility({...p,y:this.terrain.heightAt(p.x,p.z)});return;}const region=Math.floor(p.x/160)+','+Math.floor(p.z/160);if(region===this.region)return;this.region=region;
  const sites=this.doorsAround(p),live=new Set(sites.map(d=>d.x+':'+d.z));
  for(const [k,m]of this.markers)if(!live.has(k)){this.release(m);this.markers.delete(k);}
  for(const d of sites){const key=d.x+':'+d.z;if(this.markers.has(key))continue;const m=this.current.portal.clone(true);m.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry=o.geometry.clone();o.material=(o.material as THREE.Material).clone();}});const old=m.getObjectByName('cave-mouth'),mouth=createCaveMouth(this.field.seed,d);if(mouth&&old instanceof THREE.Mesh){old.geometry.dispose();(old.material as THREE.Material).dispose();old.removeFromParent();m.add(mouth);}m.position.set(d.x,this.field.heightAt(d.x,d.z),d.z);this.portal.add(m);this.markers.set(key,m);}
 }
 private nearest(p:{x:number;z:number}){return [...this.markers.values()].find(m=>Math.hypot(p.x-m.position.x,p.z-m.position.z-2)<4);}
 clearAt(x:number,z:number){return [...this.markers.values()].some(m=>Math.hypot(x-m.position.x,z-m.position.z)<5);}
 near(p:{x:number;z:number}){this.sync(p);return !!this.nearest(p);}
 toggle(player:ExplorerCharacter,field:TerrainField){
  if(this.active){const ok=this.current.toggle(player,field);if(ok){try{if(!this.preview)localStorage.removeItem(this.indexKey);}catch{}this.portal.visible=true;}return ok;}
  this.sync(player.root.position);const m=this.nearest(player.root.position);if(!m)return false;
  if(m.position.x!==this.current.door.x||m.position.z!==this.current.door.z){this.current.dispose();this.current=new CaveWorld(field,{x:m.position.x,z:m.position.z});this.root.add(this.current.root);this.current.restore(player);}
  const ok=this.current.toggle(player,field);if(ok){if(!this.preserved.some(d=>d.x===this.current.door.x&&d.z===this.current.door.z))this.preserved.push({...this.current.door});this.portal.visible=false;try{if(!this.preview)localStorage.setItem(this.indexKey,JSON.stringify(this.current.door));}catch{}}return ok;
 }
 take(id:string){this.current.take(id);}save(player:ExplorerCharacter){if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('preview')==='1')return;this.current.save(player);}
 restore(player:ExplorerCharacter){if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('preview')==='1')return;try{const d=JSON.parse(localStorage.getItem(this.indexKey)??'null');if(d&&[d.x,d.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)){this.current.dispose();this.current=new CaveWorld(this.field,d);this.root.add(this.current.root);}}catch{}this.current.restore(player);}
 forceExit(player:ExplorerCharacter,field:TerrainField){this.current.forceExit(player,field);try{if(!this.preview)localStorage.removeItem(this.indexKey);}catch{}}
 faceCamera(camera:THREE.Camera,night=0){this.current.faceCamera(camera);for(const m of this.markers.values()){const mouth=m.getObjectByName('cave-mouth');if(mouth){camera.getWorldQuaternion(mouth.quaternion);if(mouth instanceof THREE.Mesh&&(mouth.material as THREE.MeshStandardMaterial).emissiveMap)(mouth.material as THREE.MeshStandardMaterial).emissiveIntensity=.3+night*1.3;}}}
 private release(m:THREE.Group){m.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});m.removeFromParent();}
 dispose(){this.current.dispose();for(const m of this.markers.values())this.release(m);this.root.removeFromParent();this.portal.removeFromParent();}
}
