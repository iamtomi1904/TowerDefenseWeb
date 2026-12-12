import type {SpaceId} from './ground-items.ts';
import * as THREE from 'three';
import {whiteMaskModel} from './scenery-model.ts';
import type {GroundItem} from './ground-items';
import {itemIcon} from './inventory-view';
import {SPRITE_LIGHT_LAYER} from './sprite-lighting';

/** Small billboard instances, independent of solid-resource colliders. Textures are shared. */
export class GroundItemView {
  readonly root = new THREE.Group();
  private views = new Map<string, {root: THREE.Group; sprite: THREE.Mesh;mask?:THREE.Mesh}>();
  private textures = new Map<string, THREE.Texture>();
  private readonly iconGeometry=new THREE.PlaneGeometry(.95,.95);
  private readonly ringGeometry=new THREE.RingGeometry(.27,.32,20);
  private readonly ringMaterial=new THREE.MeshBasicMaterial({color:'#ecd58b',transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide});
  private rings:THREE.InstancedMesh|null=null;
  private readonly ringTransform=new THREE.Matrix4().makeRotationX(-Math.PI/2);
  private syncRings(items:readonly GroundItem[]){
    if(items.length && (!this.rings||this.rings.instanceMatrix.count<items.length)){
      this.rings?.removeFromParent();
      this.rings?.dispose();
      const capacity=THREE.MathUtils.ceilPowerOfTwo(Math.max(8,items.length));
      this.rings=new THREE.InstancedMesh(this.ringGeometry,this.ringMaterial,capacity);
      this.rings.count=0;
      this.rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.rings.frustumCulled=false;
      this.root.add(this.rings);
    }
    if(!this.rings)return;
    const previousCount=this.rings.count;
    const matrices=this.rings.instanceMatrix;
    let changed=false;
    this.rings.count=items.length;
    this.rings.visible=items.length>0;
    for(const [i,item] of items.entries()){
      const offset=i*16+12;
      if(i<previousCount && matrices.array[offset]===Math.fround(item.x)
        && matrices.array[offset+1]===Math.fround(item.y+.04)
        && matrices.array[offset+2]===Math.fround(item.z))continue;
      this.ringTransform.setPosition(item.x,item.y+.04,item.z);
      this.rings.setMatrixAt(i,this.ringTransform);
      changed=true;
    }
    if(changed)matrices.needsUpdate=true;
  }
  private readonly iconMaterials=new Map<string,THREE.MeshBasicMaterial>();
  private readonly cameraRotation=new THREE.Quaternion();
  private readonly pickupTarget=new THREE.Vector3();
  private loader = new THREE.TextureLoader();
  private elapsed = 0;private collected:{mesh:THREE.Mesh;start:THREE.Vector3;elapsed:number}[]=[];private space:SpaceId='outside';
  collect(id:string){const v=this.views.get(id);if(!v)return;const mesh=new THREE.Mesh(this.iconGeometry,v.sprite.material);mesh.layers.set(SPRITE_LIGHT_LAYER);mesh.position.copy(v.root.position).add(v.sprite.position);this.collected.push({mesh,start:mesh.position.clone(),elapsed:0});this.root.add(mesh);}
  constructor() {this.root.name = 'ground-items';}
  private releaseMask(mask:THREE.Mesh|undefined){mask?.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});}
  update(items: readonly GroundItem[], space:SpaceId, camera: THREE.Camera, dt: number, player: {x:number;y?:number;z:number}): void {
    camera.getWorldQuaternion(this.cameraRotation);
    this.pickupTarget.set(player.x,(player.y??0)+.8,player.z);
    this.elapsed += dt;if(this.space!==space){for(const c of this.collected){c.mesh.removeFromParent();}this.collected=[];this.space=space;}
    for(const c of [...this.collected]){c.elapsed+=dt;const t=Math.min(1,c.elapsed/.24),ease=t*t*(3-2*t);c.mesh.position.copy(c.start).lerp(this.pickupTarget,ease);c.mesh.position.y+=Math.sin(t*Math.PI)*.5;c.mesh.scale.setScalar(1-t*.8);c.mesh.quaternion.copy(this.cameraRotation);if(t>=1){c.mesh.removeFromParent();this.collected.splice(this.collected.indexOf(c),1);}}
    const local=items.filter(item=>item.space===space&&Math.hypot(item.x-player.x,item.z-player.z)<60);
    this.syncRings(local);
    const live = new Set(local.map(item => item.id));
    for (const [id, view] of this.views) if (!live.has(id)) {this.releaseMask(view.mask);this.root.remove(view.root);this.views.delete(id);}
    for (const item of local) {
      let view = this.views.get(item.id);
      if (!view) {
        const key = item.quest??(item.gear ? item.gear.id : item.resource!);
        const url = item.quest==='item_white_mask' ? '/openworld-art/v39/mask-heartbeat.png' : itemIcon(key);
        let texture = this.textures.get(url);
        if (!texture) {texture = this.loader.load(url);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;if(item.quest==='item_white_mask'){texture.repeat.x=1/8;texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;}this.textures.set(url,texture);}
        const root = new THREE.Group(); root.userData.born = this.elapsed;
        let material=this.iconMaterials.get(url);
        if(!material){
          material=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.25,depthWrite:false,side:THREE.DoubleSide});
          this.iconMaterials.set(url,material);
        }
        const sprite=new THREE.Mesh(this.iconGeometry,material);
        sprite.layers.set(SPRITE_LIGHT_LAYER);
        root.add(sprite);
        const mask=item.quest==='item_white_mask'?whiteMaskModel():undefined;if(mask){root.add(mask);sprite.visible=false;}
        this.root.add(root);view={root,sprite,mask};this.views.set(item.id,view);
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
      view.sprite.quaternion.copy(this.cameraRotation);
      if(view.mask){
        view.mask.position.y=Math.max(.03,view.sprite.position.y-.30);view.mask.userData.whiteMaskTime.value=this.elapsed;
        for(const child of view.mask.children){const i=child.userData.whiteMaskMote;if(i===undefined)continue;const phase=(this.elapsed*.45+i/3)%1,a=i*Math.PI*2/3+phase;child.position.set(Math.cos(a)*.40,Math.sin(a)*.43,.16+phase*.45);((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity=.6*(1-phase);}
      }
    }
  }
  dispose():void {
    this.rings?.dispose();
    this.rings=null;
    this.iconGeometry.dispose();
    this.ringGeometry.dispose();
    this.ringMaterial.dispose();
    for(const material of this.iconMaterials.values())material.dispose();
    for(const texture of this.textures.values())texture.dispose();
    this.iconMaterials.clear();
    this.textures.clear();
    for(const view of this.views.values())this.releaseMask(view.mask);
    this.views.clear();
    this.collected=[];
    this.root.clear();
  }
}
