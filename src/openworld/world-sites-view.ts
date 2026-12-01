import * as THREE from 'three';
import {worldSites,type WorldSite} from './world-sites.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import {rollDrops} from './drop-tables.ts';
import type {TerrainField} from './terrain.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
export class WorldSitesView {
 readonly root=new THREE.Group();private region='';private sites:WorldSite[]=[];private views=new Map<string,THREE.Group>();
 constructor(private field:TerrainField,private session:AdventureSession){this.sites=worldSites(field.seed,session.position[0],session.position[1],field);}
 sync(p:Point,camera:THREE.Camera,indoors:boolean){
  this.root.visible=!indoors;if(indoors)return;const region=Math.floor(p.x/160)+':'+Math.floor(p.z/160);
  if(region!==this.region){this.region=region;this.sites=worldSites(this.field.seed,p.x,p.z,this.field);const live=new Set(this.sites.map(s=>s.id));for(const [id,g]of this.views)if(!live.has(id)){this.release(g);this.views.delete(id);}
   for(const s of this.sites){if(this.views.has(s.id))continue;const g=new THREE.Group();g.position.set(s.x,s.y,s.z);
    const add=(id:string,x:number,z:number,size:number)=>{const art=redrawnProp(id);if(!art)return;const geo=new THREE.PlaneGeometry(size,size);geo.translate(0,size/2,0);const m=new THREE.Mesh(geo,createLitSpriteMaterial(art.map,art.normalMap));m.position.set(x,this.field.heightAt(s.x+x,s.z+z)-s.y,z);m.layers.set(1);m.name=id;g.add(m);};
    add('furn_chest',0,0,2.4);if(s.kind==='ruin'){add('ruined-wall-arch',-3,-2,4.8);add('ruined-wall-low',3,-3,4.8);add('ruin_pillar',-2,3,3.2);}else{add('furn_campfire',-3,0,2.5);add('furn_drying_rack',2,-3,3);}
    this.root.add(g);this.views.set(s.id,g);
   }
  }
  for(const [id,g]of this.views)for(const m of g.children){camera.getWorldQuaternion(m.quaternion);if(m instanceof THREE.Mesh)m.material instanceof THREE.MeshStandardMaterial&&m.material.color.set(this.session.lootedSites.has(id)?'#8a8c75':'#ffffff');}
 }
 clearAt(x:number,z:number){return this.sites.some(s=>Math.hypot(s.x-x,s.z-z)<7);}
 nearby(p:Point){return this.sites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<4&&Math.abs(s.y-p.y)<.85);}
 interact(p:Point):string|null{const s=this.nearby(p);if(!s)return null;if(this.session.lootedSites.has(s.id))return 'Nơi này đã được tìm kiếm.';this.session.lootedSites.add(s.id);if(s.kind==='ruin'&&this.session.story.journalPages.size<4){this.session.story.journalPages.add(s.id);if(this.session.story.journalPages.size===4)this.session.chapter.finishSide('side:tower_diary');this.session.chapter.notices.push('Tìm thấy trang nhật ký '+this.session.story.journalPages.size+'/4.');}this.session.loot.spawn(rollDrops(this.field.seed,s.id,[{id:'stone',min:3,max:8},{id:'fiber',min:2,max:5},{id:'dry_bark',min:1,max:3},{id:'coal',min:1,max:2,chance:.25}]),s,'outside');return 'Đã tìm thấy nguyên liệu cũ · R để nhặt';}
 private release(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});g.removeFromParent();}
 dispose(){for(const g of this.views.values())this.release(g);this.root.removeFromParent();}
}
