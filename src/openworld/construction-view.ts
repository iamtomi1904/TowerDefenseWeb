import {interiorFootprint} from './interior-grid.ts';
import * as THREE from 'three';
import {architectureFor,houseExteriorWidth} from './building-architecture.ts';
import {buildingFacing,rotationQuarter,upgradeTier,type BuildProject} from './construction.ts';
import {HOUSES} from './homestead.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
export {buildingFootprint} from './building-footprint.ts';
import {buildingFootprint} from './building-footprint.ts';
export class ConstructionView {
 readonly root=new THREE.Group();readonly preview=new THREE.Group();private projects=new THREE.Group();private views=new Map<string,{key:string;root:THREE.Group}>();private previewKey='';private grid:THREE.LineSegments|null=null;
 constructor(){this.root.add(this.projects,this.preview);this.preview.visible=false;}
 private release(root:THREE.Object3D){root.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){o.geometry.dispose();const m=o.material as THREE.Material;for(const t of m.userData.constructionMaps??[])t.dispose();m.dispose();}});root.removeFromParent();}
 private sprite(p:BuildProject){const art=redrawnProp('construction_frame');if(!art)return null;const group=new THREE.Group(),tier=upgradeTier(p.kind),extent=architectureFor(p.kind)?.extent??(p.kind==='house'||tier?houseExteriorWidth(tier??1):3),crop=p.phase===0?.28:1;
  const card=(source:NonNullable<typeof art>,fraction:number,top=false,opacity=1)=>{const map=source.map.clone(),normalMap=source.normalMap.clone();for(const t of [map,normalMap]){t.repeat.set(1,fraction);t.offset.set(0,top?1-fraction:0);t.needsUpdate=true;}const g=new THREE.PlaneGeometry(extent,extent*fraction);g.translate(0,extent*((top?1-fraction/2:fraction/2)-.06),0);const material=createLitSpriteMaterial(map,normalMap);material.userData.constructionMaps=[map,normalMap];material.transparent=true;material.opacity=opacity;material.depthWrite=false;material.alphaTest=.2;material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-1;const mesh=new THREE.Mesh(g,material);mesh.layers.set(1);group.add(mesh);return mesh;};
  card(art,crop,false,p.phase===0&&Object.values(p.delivered).every(n=>!n)?.5:1);
  if(p.phase>=2){const target=redrawnProp(p.kind==='house'||tier?'house_'+HOUSES[tier??1].blueprint:'furn_'+p.kind,p.rotation);if(target)card(target,.48,true,.72);}
  // Grounded progress strip: one segment per real phase, filled from paid materials and actual work.
  const barWidth=Math.max(2.4,Math.min(8,extent*.8)),barY=extent*.94+.25;
  for(let i=0;i<p.phases.length;i++){
   const width=barWidth/p.phases.length-.08,x=-barWidth/2+(i+.5)*barWidth/p.phases.length;
   const backing=new THREE.Mesh(new THREE.PlaneGeometry(width,.16),new THREE.MeshBasicMaterial({color:'#302e24',transparent:true,opacity:.85,depthWrite:false}));backing.position.set(x,barY,.02);group.add(backing);
   const fill=new THREE.Mesh(new THREE.PlaneGeometry(width,.12),new THREE.MeshBasicMaterial({color:'#c4d587',depthWrite:false}));fill.position.set(x-width/2,barY,.03);fill.geometry.translate(width/2,0,0);fill.name='construction-phase-'+i;fill.userData.phaseWidth=width;group.add(fill);
  }
  group.userData.billboard=true;return group;
 }
 update(input:Iterable<BuildProject>,camera:THREE.Camera,visible:boolean){this.projects.visible=visible;const live=new Set<string>(),q=camera.getWorldQuaternion(new THREE.Quaternion());for(const p of input){live.add(p.id);const key=p.kind+':'+p.phase+':'+p.rotation+':'+Number(Object.values(p.delivered).some(n=>!!n));let v=this.views.get(p.id);if(v&&v.key!==key){this.release(v.root);this.views.delete(p.id);v=undefined;}if(!v){const root=this.sprite(p);if(!root)continue;v={root,key};this.projects.add(root);this.views.set(p.id,v);}v.root.position.set(p.x,p.y+.04,p.z);v.root.quaternion.copy(q);
   const required=Object.values(p.phases[p.phase]??{}).reduce((n,v)=>n+(v??0),0),delivered=Object.entries(p.phases[p.phase]??{}).reduce((n,[id,v])=>n+Math.min(v??0,p.delivered[id as keyof typeof p.delivered]??0),0),material=required?delivered/required:1;
   for(let i=0;i<p.phases.length;i++){const fill=v.root.getObjectByName('construction-phase-'+i) as THREE.Mesh|undefined;if(!fill)continue;const value=i<p.phase?1:i===p.phase?Math.min(1,material*.7+p.work/3*.3):0;fill.visible=value>0;fill.scale.x=Math.max(.001,value);(fill.material as THREE.MeshBasicMaterial).color.set(i<p.phase?'#9bd98c':material<1?'#dfb76e':'#b9dcdb');}
}
  for(const [id,v]of this.views)if(!live.has(id)){this.release(v.root);this.views.delete(id);}
 }
 showPreview(kind:string,point:{x:number;y:number;z:number}|null,rotation:number,valid:boolean,interior=false){this.preview.visible=!!point;if(!point)return;const key=kind+':'+rotation+':'+interior;if(key!==this.previewKey){this.previewKey=key;if(this.grid)this.release(this.grid);const {width,depth}=interior?interiorFootprint(kind,rotation):buildingFootprint(kind,rotation),points:number[]=[];for(let x=-width/2;x<=width/2+.01;x+=Math.min(interior?1:2,width))points.push(x,0,-depth/2,x,0,depth/2);for(let z=-depth/2;z<=depth/2+.01;z+=Math.min(interior?1:2,depth))points.push(-width/2,0,z,width/2,0,z);points.push(width/2,0,-depth/2,width/2,0,depth/2,-width/2,0,depth/2,width/2,0,depth/2);
   const f=buildingFacing(rotation),r=(f.x?width:depth)/2+.6,tip={x:f.x*(r+.7),z:f.z*(r+.7)},base={x:f.x*r,z:f.z*r};points.push(base.x-f.z*.5,0,base.z+f.x*.5,tip.x,0,tip.z,tip.x,0,tip.z,base.x+f.z*.5,0,base.z-f.x*.5);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));this.grid=new THREE.LineSegments(g,new THREE.LineBasicMaterial({transparent:true,opacity:.65,depthWrite:false}));this.preview.add(this.grid);}
  this.preview.position.set(point.x,point.y+.075,point.z);if(this.grid)(this.grid.material as THREE.LineBasicMaterial).color.set(valid?'#9bd98c':'#e88a70');
 }
 dispose(){for(const v of this.views.values())this.release(v.root);this.views.clear();if(this.grid)this.release(this.grid);this.root.removeFromParent();}
}
