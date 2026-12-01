import * as THREE from 'three';
import {LandmarkField,type Landmark} from './landmarks.ts';
import type {TerrainField} from './terrain.ts';
export class LandmarkView {
 readonly root=new THREE.Group();readonly field:LandmarkField;sites:Landmark[]=[];private views=new Map<string,THREE.Group>();private region='';
 private readonly pedestalMap = new THREE.TextureLoader().load('/openworld-art/v39/lm_waystone_base.png');
 private readonly activeCrystal = new THREE.TextureLoader().load('/openworld-art/v39/fx_waystone_crystal.png',()=>{this.sleepingCrystal.needsUpdate=true;});
 private readonly sleepingCrystal: THREE.Texture;
 private elapsed = 0;
 constructor(field:TerrainField){this.field=new LandmarkField(field);
    this.activeCrystal.colorSpace=THREE.SRGBColorSpace;
    this.activeCrystal.minFilter=this.activeCrystal.magFilter=THREE.NearestFilter;
    this.activeCrystal.generateMipmaps=false;
    this.activeCrystal.repeat.x=1/8;
    this.sleepingCrystal=this.activeCrystal.clone();this.pedestalMap.colorSpace=THREE.SRGBColorSpace;this.pedestalMap.magFilter=THREE.NearestFilter;}
 nearby(p:{x:number;z:number}){return this.sites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<4);}
 clearAt(x:number,z:number){return this.sites.some(s=>Math.hypot(s.x-x,s.z-z)<5);}
 update(p:{x:number;z:number},visible:boolean,activated:ReadonlyMap<string,Landmark>,dt=0){this.root.visible=visible;if(!visible)return;this.elapsed+=dt;this.activeCrystal.offset.x=(Math.floor(this.elapsed*4)%8)/8;
  const region=Math.floor(p.x/48)+':'+Math.floor(p.z/48)+':'+activated.size;if(this.region!==region){this.region=region;const sites=new Map(this.field.around(p.x,p.z).map(s=>[s.id,s]));for(const s of activated.values())if(Math.abs(s.x-p.x)<512&&Math.abs(s.z-p.z)<512)sites.set(s.id,s);this.sites=[...sites.values()];const live=new Set(this.sites.map(s=>s.id));for(const [id,g]of this.views)if(!live.has(id)){this.release(g);this.views.delete(id);}
   for(const s of this.sites)if(!this.views.has(s.id)){const g=new THREE.Group();g.position.set(s.x,s.y,s.z);const block=(w:number,h:number,d:number,x:number,y:number,z:number,color:string)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:1}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);};
    if(s.kind==='waystone'){const base=new THREE.Sprite(new THREE.SpriteMaterial({map:this.pedestalMap,transparent:true,alphaTest:.25}));
      base.scale.set(3.25,2.1,1); base.center.set(.5,.21); g.add(base);
      const ring=new THREE.Mesh(new THREE.RingGeometry(1.91,2,32),new THREE.MeshBasicMaterial({color:'#9ff3ec',transparent:true,opacity:.7,depthWrite:false}));
      ring.rotation.x=-Math.PI/2;ring.position.y=.08;ring.name='activation-ring';g.add(ring);const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.sleepingCrystal,transparent:true,alphaTest:.2}));m.scale.set(1.7,1.7,1);m.position.y=1.9;m.name='waystone-crystal';g.add(m);}else{for(const [x,z]of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])block(.9,.65,.9,x,.32,z,'#9d9580');block(1.3,.04,1.3,0,.1,0,'#488d98');block(.25,2.5,.25,-1.2,1.2,0,'#815b40');block(.25,2.5,.25,1.2,1.2,0,'#815b40');block(2.9,.3,.5,0,2.5,0,'#a1764c');}
    this.root.add(g);this.views.set(s.id,g);}
  }
  for(const [id,g]of this.views){const crystal=g.getObjectByName('waystone-crystal') as THREE.Sprite|undefined;if(crystal){
      const on=activated.has(id);
      crystal.material.map=on?this.activeCrystal:this.sleepingCrystal;
      crystal.material.color.set(on?'#ffffff':'#859ba2');
      crystal.position.y=on?1.95+Math.sin(this.elapsed*2)*.075:1.9;
      g.getObjectByName('activation-ring')!.visible=on;
    }}
 }
 private release(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Sprite)o.material.dispose();if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});g.removeFromParent();}
 dispose(){this.activeCrystal.dispose();this.sleepingCrystal.dispose();this.pedestalMap.dispose();for(const g of this.views.values())this.release(g);this.root.removeFromParent();}
}
