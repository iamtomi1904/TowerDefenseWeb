import * as THREE from 'three';
import {disposeLandmarkMaterial,waystonePedestalModel,waystoneCrystalModel,landmarkSprite,fixedLandmarkFacing} from './landmark-25d.ts';
import {LandmarkField,type Landmark} from './landmarks.ts';
import type {TerrainField} from './terrain.ts';
export class LandmarkView {
 readonly root=new THREE.Group();readonly field:LandmarkField;sites:Landmark[]=[];private views=new Map<string,THREE.Group>();private region='';
 private elapsed=0;
 constructor(field:TerrainField){this.field=new LandmarkField(field);}
 nearby(p:{x:number;z:number}){return this.sites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<4);}
 clearAt(x:number,z:number){return this.sites.some(s=>Math.hypot(s.x-x,s.z-z)<5);}
 update(p:{x:number;z:number},visible:boolean,activated:ReadonlyMap<string,Landmark>,dt=0){this.root.visible=visible;if(!visible)return;this.elapsed+=dt;
  const region=Math.floor(p.x/48)+':'+Math.floor(p.z/48)+':'+activated.size;if(this.region!==region){this.region=region;const sites=new Map(this.field.around(p.x,p.z).map(s=>[s.id,s]));for(const s of activated.values())if(Math.abs(s.x-p.x)<512&&Math.abs(s.z-p.z)<512)sites.set(s.id,s);this.sites=[...sites.values()];const live=new Set(this.sites.map(s=>s.id));for(const [id,g]of this.views)if(!live.has(id)){this.release(g);this.views.delete(id);}
   for(const s of this.sites)if(!this.views.has(s.id)){const g=new THREE.Group();g.position.set(s.x,s.y,s.z);
    if(s.kind==='waystone'){
      g.add(waystonePedestalModel(),waystoneCrystalModel());
      const ring=new THREE.Mesh(new THREE.RingGeometry(1.91,2,32),new THREE.MeshBasicMaterial({color:'#9ff3ec',transparent:true,opacity:.7,depthWrite:false}));
      ring.rotation.x=-Math.PI/2;ring.position.y=.08;ring.name='activation-ring';g.add(ring);
    }else{g.add(landmarkSprite('valley-old-well',4.2));}
    this.root.add(g);this.views.set(s.id,g);}
  }
  for(const [id,g]of this.views){const crystal=g.getObjectByName('waystone-crystal') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>|undefined;if(crystal){
      const on=activated.has(id);
      crystal.userData.waystoneActive.value=on?1:0;
      crystal.material.emissive.set(on?'#9ff3ec':'#8aa4a8');crystal.material.emissiveIntensity=on?1:.2;
      crystal.quaternion.copy(fixedLandmarkFacing());
      if(crystal.material.map)crystal.material.map.offset.x=(on?Math.floor(this.elapsed*8)%8:0)/8;
      crystal.position.y=on?1.95+Math.sin(this.elapsed*2)*.075:1.9;
      g.getObjectByName('activation-ring')!.visible=on;
    }}
 }
 private release(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Sprite)o.material.dispose();if(o instanceof THREE.Mesh){o.geometry.dispose();disposeLandmarkMaterial(o.material);}});g.removeFromParent();}
 dispose(){for(const g of this.views.values())this.release(g);this.root.removeFromParent();}
}
