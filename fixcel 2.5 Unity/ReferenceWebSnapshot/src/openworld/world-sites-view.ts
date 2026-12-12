import {stoneLandmarkModel,campSceneryModel} from './landmark-25d.ts';
import * as THREE from 'three';
import {worldSites,type WorldSite} from './world-sites.ts';
import {rollDrops} from './drop-tables.ts';
import type {TerrainField} from './terrain.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
export class WorldSitesView {
 readonly root=new THREE.Group();private region='';private sites:WorldSite[]=[];private views=new Map<string,THREE.Group>();
 constructor(private field:TerrainField,private session:AdventureSession){this.sites=worldSites(field.seed,session.position[0],session.position[1],field);}
 private build(site:WorldSite){
  const group=new THREE.Group();
  group.position.set(site.x,site.y,site.z);
  const put=(mesh:THREE.Mesh|null,x:number,z:number)=>{
   if(!mesh)return;
   mesh.position.set(x,this.field.heightAt(site.x+x,site.z+z)-site.y,z);
   group.add(mesh);
  };
  put(campSceneryModel('furn_chest',1.65),0,0);
  if(site.kind==='ruin'){
   put(stoneLandmarkModel('arch',4.8),-3,-2);
   put(stoneLandmarkModel('wall',4.8),3,-3);
   put(stoneLandmarkModel('menhir',3.2),-2,3);
  }else{
   const tent=campSceneryModel('prop_tent_torn',7.5);

   put(tent,-2.1,-3.5);
   put(campSceneryModel('furn_campfire',2.35),-3,1.1);
   put(campSceneryModel('furn_drying_rack',3),2.3,-2.7);
  }
  return group;
 }
 sync(p:Point,indoors:boolean){
  this.root.visible=!indoors;
  if(indoors)return;
  const region=Math.floor(p.x/160)+':'+Math.floor(p.z/160);
  if(region!==this.region){
   this.region=region;
   this.sites=worldSites(this.field.seed,p.x,p.z,this.field);
   const live=new Set(this.sites.map(site=>site.id));
   for(const [id,group] of this.views)if(!live.has(id)){
    this.release(group);
    this.views.delete(id);
   }
  }
  let next:WorldSite|undefined,distance=Infinity;
  for(const site of this.sites){
   if(this.views.has(site.id))continue;
   const candidate=Math.hypot(site.x-p.x,site.z-p.z);
   if(candidate<distance){next=site;distance=candidate;}
  }
  if(next){
   const group=this.build(next);
   this.views.set(next.id,group);
   this.root.add(group);
  }
  for(const [id,group] of this.views){
   const looted=this.session.lootedSites.has(id);
   if(group.userData.looted===looted)continue;
   group.userData.looted=looted;
   for(const mesh of group.children)if(mesh instanceof THREE.Mesh&&mesh.material instanceof THREE.MeshStandardMaterial){
    mesh.material.color.set(looted?'#8a8c75':'#ffffff');
   }
  }
 }
 clearAt(x:number,z:number){return this.sites.some(s=>Math.hypot(s.x-x,s.z-z)<7);}
 nearby(p:Point){return this.sites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<4&&Math.abs(s.y-p.y)<.85);}
 interact(p:Point):string|null{const s=this.nearby(p);if(!s)return null;if(this.session.lootedSites.has(s.id))return 'Nơi này đã được tìm kiếm.';this.session.lootedSites.add(s.id);if(s.kind==='ruin'&&this.session.story.journalPages.size<4){this.session.story.journalPages.add(s.id);if(this.session.story.journalPages.size===4)this.session.chapter.finishSide('side:tower_diary');this.session.chapter.notices.push('Tìm thấy trang nhật ký '+this.session.story.journalPages.size+'/4.');}this.session.loot.spawn(rollDrops(this.field.seed,s.id,[{id:'stone',min:3,max:8},{id:'fiber',min:2,max:5},{id:'dry_bark',min:1,max:3},{id:'coal',min:1,max:2,chance:.25}]),s,'outside');return 'Đã tìm thấy nguyên liệu cũ · R để nhặt';}
 private release(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});g.removeFromParent();}
 dispose(){for(const g of this.views.values())this.release(g);this.root.removeFromParent();}
}
