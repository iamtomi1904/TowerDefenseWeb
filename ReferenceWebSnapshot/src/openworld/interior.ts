import {interiorCells} from './interior-grid.ts';
import {interiorShellDetails} from './interior-shell-details.ts';
import {architectureFor} from './building-architecture.ts';
import {FARM_BUILDING_ART} from './farm-building-art.ts';
import {furnitureExtent} from './art-style.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import * as THREE from 'three';
import {TerrainField} from './terrain.ts';
import type {TerrainPreset} from './presets';
import type {HomesteadState, Furnishing} from './homestead';
import type {Collider} from './props';
import {SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';

/** A local map with its own bounds/colliders. It never uses exterior chunk coordinates. */
export class InteriorWorld {
  readonly root = new THREE.Group();
  readonly terrain: TerrainField;
  private shellTier = '';
  private shellProfile(){return [this.home.tier,this.home.residentDwelling,this.home.cellarRoom,this.home.layout.width,this.home.layout.depth].join(':');}
  private readonly shell = new THREE.Group();
  private readonly cameraOrientation = new THREE.Quaternion();
  private walls: Collider[] = [];
  private furniture = new Map<string, {kind: Furnishing['kind']; rotation?:number; view: THREE.Group; collider: Collider}>();
  private readonly home: HomesteadState;
  colliders: Collider[] = [];
  constructor(preset: TerrainPreset, home: HomesteadState) {
    this.home=home;
    this.terrain = new TerrainField({...preset, forestLandscape:false, maxHeight: 0, spawnHeight: 0, hasRiver: false, waterLevel: -10}, 1);
    this.root.name = home.interior.id; this.root.visible = false; this.root.add(this.shell);
  }
  private release(view: THREE.Object3D): void {
    view.traverse(obj => {if (obj instanceof THREE.Mesh) {if(obj instanceof THREE.InstancedMesh)obj.dispose(); obj.geometry.dispose(); for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) m.dispose();}});
    view.removeFromParent();
  }
  private box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, parent: THREE.Group = this.shell): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({color, roughness: 1}));
    mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  private furnishing(obj: Furnishing): THREE.Group {
    const {kind} = obj;
    const group = new THREE.Group();
    group.position.set(obj.x, 0, obj.z);
    const x = 0, z = 0;
    const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) =>
      this.box(w, h, d, color, x, y, z, group);
    const customStation=['glass_furnace','glass_bench','tanning_rack'].includes(kind);
    const art=customStation?null:redrawnProp('furn_'+kind,obj.rotation);
    if(art){const extent=furnitureExtent(kind),def=architectureFor(kind),entry=def?FARM_BUILDING_ART[def.art]:undefined,g=new THREE.PlaneGeometry(extent,extent);g.translate(0,((entry?.foot??1)-.5)*extent,0);const m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.name='painted-furniture';m.userData.stationId=obj.id;if(entry)(m.material as THREE.MeshStandardMaterial).userData.spritePixelGrid=new THREE.Vector2(entry.width,entry.height);m.position.set(x,0,z);m.layers.set(SPRITE_LIGHT_LAYER);group.add(m);}
    else if (kind === 'workbench') {
      box(2, 0.2, 1.2, '#b6864a', x, 1.1, z);
      for (const dx of [-0.75, 0.75]) for (const dz of [-0.4, 0.4]) box(0.2, 1, 0.2, '#62432c', x + dx, 0.5, z + dz);
      box(0.5, 0.12, 0.3, '#84918b', x + 0.2, 1.28, z);
    } else if (kind === 'bed') {
      box(2.2, 0.4, 1.3, '#6d4a2e', x, 0.3, z); box(2, 0.22, 1.2, '#69a6bc', x, 0.62, z);
      box(0.5, 0.17, 1.05, '#f1e0b5', x - 0.7, 0.82, z);
    } else if (kind === 'chest') {
      box(1.7, 0.9, 1.05, '#9d6834', x, 0.5, z); box(1.8, 0.18, 1.15, '#bb8b49', x, 1.03, z);
      box(0.22, 0.4, 0.1, '#e3c26e', x, 0.9, z + 0.56);
    } else if(kind==='glass_furnace') {
      box(1.9,.75,1.65,'#7d7771',x,.42,z);box(1.35,1.65,1.15,'#9b6b4e',x,1.42,z-.05);box(.7,.22,.08,'#77d5d1',x,1.52,z+.58);box(.55,.85,.12,'#332b2d',x,1.05,z+.62);
      const light=new THREE.PointLight('#8fe8df',4.5,8);light.layers.enable(SPRITE_LIGHT_LAYER);light.position.set(x,1.5,z);group.add(light);
    } else if(kind==='glass_bench') {
      box(2.35,.22,1.2,'#7b5538',x,1.05,z);for(const dx of [-.9,.9])for(const dz of [-.4,.4])box(.18,1,.18,'#553b2d',x+dx,.5,z+dz);box(.55,.15,.55,'#94e2df',x+.35,1.28,z);box(.18,.55,.18,'#b7d8cd',x-.35,1.42,z);
    } else if(kind==='tanning_rack') {
      for(const dx of [-.85,.85]){box(.16,1.9,.16,'#6c4932',x+dx,1,z-.4);box(.16,1.9,.16,'#6c4932',x+dx,1,z+.4);}box(1.9,.14,.14,'#8d5c39',x,1.86,z-.4);box(1.9,.14,.14,'#8d5c39',x,1.86,z+.4);box(1.55,.06,.7,'#c99a66',x,1.05,z);
    } else {
      box(kind === 'forge' ? 1.8 : 1.3, kind === 'forge' ? 0.9 : 0.22, 1.3, '#777e79', x, kind === 'forge' ? 0.45 : 0.12, z);
      box(0.7, 0.5, 0.65, '#eea655', x, kind === 'forge' ? 0.6 : 0.45, z);
      if (kind === 'forge') box(0.45, 1.8, 0.5, '#606a65', x + 0.6, 1.5, z - 0.3);
      const light = new THREE.PointLight('#ffc278', 4, 10); light.layers.enable(SPRITE_LIGHT_LAYER); light.position.set(x, 1.6, z); group.add(light);
    }
    for(const child of group.children)child.userData.stationId=obj.id;
    this.root.add(group);
    return group;
  }
  private wallArt(kind:string,x:number,y:number,z:number,size:number):void{
    const art=redrawnProp('furn_'+kind);if(!art)return;
    const g=new THREE.PlaneGeometry(size,size);g.translate(0,size/2,0);
    const m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.name='painted-furniture';m.userData.decorative=true;m.position.set(x,y,z);m.layers.set(SPRITE_LIGHT_LAYER);this.shell.add(m);
  }
  faceCamera(camera:THREE.Camera):void {
    if (!this.root.visible) return;
    camera.getWorldQuaternion(this.cameraOrientation);
    for (const obj of this.shell.children) if (obj.name === 'painted-furniture') obj.quaternion.copy(this.cameraOrientation);
    for (const {view} of this.furniture.values()) for (const obj of view.children)
      if (obj.name === 'painted-furniture') obj.quaternion.copy(this.cameraOrientation);
  }
  sync(): void {
    this.root.visible = this.home.space === 'home';
    if (!this.root.visible) return;
    let changed = this.shellTier !== this.shellProfile();
    if (changed) this.rebuildShell();
    const objects = this.home.interior.objects;
    const live = new Set<string>();
    for (const obj of objects) {
      live.add(obj.id);
      const entry = this.furniture.get(obj.id);
      if (!entry || entry.kind !== obj.kind || (entry.rotation??0)!==(obj.rotation??0)) {
        if (entry) this.release(entry.view);
        this.furniture.set(obj.id, {
          kind: obj.kind, rotation:obj.rotation??0, view: this.furnishing(obj),
          collider: {x: obj.x, z: obj.z, radius: obj.kind === 'bed' ? 1.1 : 0.85},
        });
        changed = true;
      } else if (entry.collider.x !== obj.x || entry.collider.z !== obj.z) {
        entry.view.position.set(obj.x, 0, obj.z);
        entry.collider.x = obj.x;
        entry.collider.z = obj.z;
        changed = true;
      }
    }
    for (const [id, entry] of this.furniture) if (!live.has(id)) {
      this.release(entry.view);
      this.furniture.delete(id);
      changed = true;
    }
    if (changed) this.colliders = [...this.walls, ...objects.flatMap(o=>interiorCells(o).map(p=>({...p,radius:.46})))];
  }
  private rebuildShell(): void {
    for (const child of [...this.shell.children]) this.release(child);
    this.shellTier = this.shellProfile();
    this.walls = [];
    const {width, depth} = this.home.layout;
    this.box(width + 0.6, 0.25, depth + 0.6, '#554435', 0, -0.18, 0);
    const tiles = Math.ceil(width) * Math.ceil(depth*2);
    const floor = new THREE.InstancedMesh(new THREE.BoxGeometry(0.98, 0.08, 0.46), new THREE.MeshStandardMaterial({color:'#ffffff', roughness: 1}), tiles);
    const matrix = new THREE.Matrix4(); let i = 0;
    for (let z = -depth / 2 + 0.25; z < depth / 2; z+=.5) for (let x = -width / 2 + 0.5; x < width / 2; x++) {floor.setMatrixAt(i,matrix.makeTranslation(x,-.02,z));floor.setColorAt(i++,new THREE.Color(this.home.cellarRoom?['#888d7e','#999d89','#a6a68e'][i%3]:this.home.tier>=3?['#b9b59f','#c4bda5','#aca992'][i%3]:['#bd935e','#c59b67','#af8354'][(Math.round(x*2)+Math.round(z*2)+1000)%3]));}
    floor.count = i; floor.instanceMatrix.needsUpdate = true; floor.receiveShadow = true; this.shell.add(floor);
    const color = this.home.cellarRoom?'#888e80':this.home.tier===1&&!this.home.residentDwelling?'#a77f52':this.home.tier>=3?'#a7aa99':'#d3c5a1';
    this.box(width, 1.45, 0.3, color, 0, 0.7, -depth / 2);
    this.box(0.3, 1.45, depth, color, -width / 2, 0.7, 0);
    this.box(0.3, 0.55, depth, color, width / 2, 0.25, 0);
    this.box((width - 3) / 2, 0.75, 0.3, color, -(width + 3) / 4, 0.35, depth / 2);
    this.box((width - 3) / 2, 0.75, 0.3, color, (width + 3) / 4, 0.35, depth / 2);
    // Exit threshold is visible; navigation does not allow walking off the interior map.
    this.box(2.5, 0.06, 1.1, '#e2c786', 0, 0.02, depth / 2 - 0.7);
    for (let x = -width / 2; x <= width / 2; x += 0.6) for (const z of [-depth / 2, depth / 2]) this.walls.push({x, z, radius: 0.45});
    for (let z = -depth / 2; z <= depth / 2; z += 0.6) for (const x of [-width / 2, width / 2]) this.walls.push({x, z, radius: 0.45});
    if(this.home.tier===4&&!this.home.cellarRoom){
      // Four rooms open onto a central hall; keep all pre-upgrade furniture clear.
      const occupied=(x:number,z:number)=>this.home.interior.objects.some(o=>Math.hypot(o.x-x,o.z-z)<1.8);
      const piece=(x:number,z:number,w:number,d:number)=>{if(occupied(x,z))return;this.box(w,.65,d,'#a8a18a',x,.3,z);this.walls.push({x,z,radius:.35});};
      for(const x of [-2,2])for(let z=-depth/2+.6;z<depth/2-1;z+=.6)if(Math.abs(Math.abs(z)-7)>1.8)piece(x,z,.3,.6);
      for(let x=-width/2+.6;x<width/2-.6;x+=.6)if(Math.abs(x)>3)piece(x,0,.6,.3);
    }
    if(this.home.tier===4&&!this.home.residentDwelling){const sx=this.home.cellarRoom?0:width/2-4,sz=this.home.cellarRoom?depth/2-2.2:depth/2-4;this.box(2.2,.06,2.8,'#373b32',sx,.04,sz);for(let i=0;i<6;i++)this.box(1.8,.08,.22,i%2?'#be975f':'#957343',sx,.09,sz-1.1+i*.44);for(const x of [-1.1,1.1])this.box(.16,.12,2.9,'#c3b99b',sx+x,.09,sz);}
    // Higher house tiers receive authored interior dressing instead of shared
    // placeholder blocks. These are decorative and never consume inventory.
    if(this.home.tier>=2){this.wallArt('wall_shelf',-width/2+.28,0,-depth/2+.9,1.25);this.wallArt('rune_pillar',width/2-.28,0,0,1.45);}
    if(this.home.tier>=3&&!this.home.cellarRoom){this.wallArt('rune_bench',0,0,-depth/2+.38,1.8);this.wallArt('firefly_jar',width/2-1.1,0,depth/2-1.1,.9);}
    for(const x of [-width/2+1.2,width/2-1.2])for(const z of [-depth/2+1.2,depth/2-1.2]){
      this.box(.14,.8,.14,'#78502c',x,.45,z);
      const flame=this.box(.18,.3,.18,'#ffcf67',x,1,z);
      (flame.material as THREE.MeshStandardMaterial).emissive.set('#ffc14d');
      const lamp=new THREE.PointLight('#ffb95b',2.5,6);lamp.layers.enable(SPRITE_LIGHT_LAYER);lamp.position.set(x,1.1,z);this.shell.add(lamp);
    }
    this.shell.add(interiorShellDetails(width,depth,this.home.tier,this.home.cellarRoom));
    const light = new THREE.PointLight('#ffe2ae', 7, Math.max(width, depth) * 1.5); light.layers.enable(SPRITE_LIGHT_LAYER); light.position.set(0, 6, 0); this.shell.add(light);
  }
  dispose(): void {
    for (const child of [...this.shell.children]) this.release(child);
    for (const {view} of this.furniture.values()) this.release(view);
    this.furniture.clear();
    this.walls = [];
    this.colliders = [];
    this.shellTier = '';
    this.root.removeFromParent();
  }
}
