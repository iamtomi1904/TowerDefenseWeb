import type {SpaceId} from './ground-items.ts';
import * as THREE from 'three';
import type {GroundItem} from './ground-items';
import {itemIcon} from './inventory-view';
import {SPRITE_LIGHT_LAYER} from './sprite-lighting';

/** Small billboard instances, independent of solid-resource colliders. Textures are shared. */
export class GroundItemView {
  readonly root = new THREE.Group();
  private views = new Map<string, {root: THREE.Group; sprite: THREE.Mesh; ring: THREE.Mesh}>();
  private textures = new Map<string, THREE.Texture>();
  private loader = new THREE.TextureLoader();
  private elapsed = 0;private collected:{mesh:THREE.Mesh;start:THREE.Vector3;elapsed:number}[]=[];private space:SpaceId='outside';
  collect(id:string){const v=this.views.get(id);if(!v)return;const mesh=new THREE.Mesh(v.sprite.geometry.clone(),(v.sprite.material as THREE.Material).clone());mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.position.copy(v.root.position).add(v.sprite.position);this.collected.push({mesh,start:mesh.position.clone(),elapsed:0});this.root.add(mesh);}
  constructor() {this.root.name = 'ground-items';}
  update(items: readonly GroundItem[], space:SpaceId, camera: THREE.Camera, dt: number, player: {x:number;y?:number;z:number}): void {
    this.elapsed += dt;if(this.space!==space){for(const c of this.collected){c.mesh.removeFromParent();this.disposeMesh(c.mesh);}this.collected=[];this.space=space;}
    for(const c of [...this.collected]){c.elapsed+=dt;const t=Math.min(1,c.elapsed/.24),ease=t*t*(3-2*t);c.mesh.position.copy(c.start).lerp(new THREE.Vector3(player.x,(player.y??0)+.8,player.z),ease);c.mesh.position.y+=Math.sin(t*Math.PI)*.5;c.mesh.scale.setScalar(1-t*.8);camera.getWorldQuaternion(c.mesh.quaternion);if(t>=1){c.mesh.removeFromParent();this.disposeMesh(c.mesh);this.collected.splice(this.collected.indexOf(c),1);}}
    const local=items.filter(item=>item.space===space&&Math.hypot(item.x-player.x,item.z-player.z)<60);
    const live = new Set(local.map(item => item.id));
    for (const [id, view] of this.views) if (!live.has(id)) {this.root.remove(view.root);this.disposeMesh(view.sprite);this.disposeMesh(view.ring);this.views.delete(id);}
    for (const item of local) {
      let view = this.views.get(item.id);
      if (!view) {
        const key = item.quest??(item.gear ? item.gear.id : item.resource!);
        const url = item.quest==='item_white_mask' ? '/openworld-art/v39/mask-heartbeat.png' : itemIcon(key);
        let texture = this.textures.get(url);
        if (!texture) {texture = this.loader.load(url);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;if(item.quest==='item_white_mask'){texture.repeat.x=1/8;texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;}this.textures.set(url,texture);}
        const root = new THREE.Group(); root.userData.born = this.elapsed;
        const sprite = new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.95),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:0.25,depthWrite:false,side:THREE.DoubleSide}));
        sprite.layers.set(SPRITE_LIGHT_LAYER);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.27,0.32,20),new THREE.MeshBasicMaterial({color:'#ecd58b',transparent:true,opacity:0.65,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=0.04;
        root.add(sprite,ring);this.root.add(root);view={root,sprite,ring};this.views.set(item.id,view);
      }
      if(item.quest==='item_white_mask'){
        const atlas=(view.sprite.material as THREE.MeshBasicMaterial).map!;
        atlas.offset.x=Math.floor(this.elapsed/1.2*8)%8/8;
      }
      view.root.visible=item.space===space;
      view.root.position.set(item.x,item.y,item.z);
      const phase=Number(item.id.slice(5))*1.31;
      const age=this.elapsed-view.root.userData.born;
      view.sprite.position.y=0.35+(age<0.45?Math.sin(age/0.45*Math.PI)*0.7:Math.sin(this.elapsed*2.5+phase)*0.06);
      if(item.floatRemaining)view.sprite.position.y=.35+1.8*Math.sin(Math.PI*item.floatRemaining/2);
      camera.getWorldQuaternion(view.sprite.quaternion);
    }
  }
  private disposeMesh(mesh: THREE.Mesh): void {mesh.geometry.dispose();for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])m.dispose();}
  dispose():void {for(const c of this.collected)this.disposeMesh(c.mesh);this.collected=[];for(const view of this.views.values()){this.disposeMesh(view.sprite);this.disposeMesh(view.ring);}for(const texture of this.textures.values())texture.dispose();this.views.clear();this.textures.clear();this.root.clear();}
}
