import * as THREE from 'three';
import {CROPS,type FarmPlot} from './farming.ts';
import {crossedLeafSheets} from './pixel-tree-model.ts';
import {cropStage} from './base-dressing.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
interface PlotView{ground:THREE.Mesh;plant:THREE.Mesh;sprout:THREE.Group|null;water:THREE.Mesh;seed:string|null;paintedSeed:string|null;stage:number}
function shoots(stage:number,seed:string){const root=new THREE.Group(),color=seed==='berry_seed'?'#598744':seed==='wheat_seed'?'#9bba49':'#70a858',material=new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}),positions:number[]=[];const height=stage===0?.35:seed==='wheat_seed'?1.05:.8;
 for(let i=0;i<(stage===0?3:6);i++){const a=i*2.4,x=Math.sin(a)*.45,z=Math.cos(a)*.45;for(const sign of [-1,1]){const w=(stage===0?.13:.25)*sign,y=height*(.7+i%2*.2);positions.push(x,0,z,x+w,y*.55,z+.04,x+w*.6,y,z,x,0,z,x+w*.6,y,z,x,y*.75,z);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();root.add(new THREE.Mesh(g,material));return root;}
export class FarmView {
 private readonly shootTemplates=new Map<string,THREE.Group>();
 readonly root=new THREE.Group();private plots=new Map<string,PlotView>();private edges:THREE.LineSegments|null=null;private readonly matureGeometry=crossedLeafSheets(2.1,2.1,1);private time=0;private soil?:THREE.Texture;
 update(input:Iterable<FarmPlot>,_camera:THREE.Camera,visible:boolean,dt=0){this.root.visible=visible;if(!visible)return;this.time+=dt;let edgesChanged=false;const plots=[...input],live=new Set(plots.map(p=>p.id));for(const p of plots){let v=this.plots.get(p.id);if(!v){edgesChanged=true;if(!this.soil){this.soil=new THREE.TextureLoader().load('/openworld-art/v39/chapter-farmland.png');this.soil.colorSpace=THREE.SRGBColorSpace;this.soil.magFilter=this.soil.minFilter=THREE.NearestFilter;}const ground=new THREE.Mesh(new THREE.BoxGeometry(1.99,.035,1.99),new THREE.MeshStandardMaterial({color:'#ffffff',map:this.soil,roughness:1})),plant=new THREE.Mesh(this.matureGeometry,new THREE.MeshStandardMaterial({transparent:true,alphaTest:.4})),water=new THREE.Mesh(new THREE.OctahedronGeometry(.11),new THREE.MeshBasicMaterial({color:'#71ccec'}));plant.layers.set(1);v={ground,plant,water,sprout:null,seed:null,paintedSeed:null,stage:-1};this.root.add(ground,plant,water);this.plots.set(p.id,v);}const position=v.ground.position;
  if(position.x!==p.x||position.y!==p.y+.035||position.z!==p.z)edgesChanged=true;
  position.set(p.x,p.y+.035,p.z);(v.ground.material as THREE.MeshStandardMaterial).color.set(p.water>.15?'#b9a397':'#ffffff');v.plant.position.set(p.x,p.y+.06,p.z);v.water.position.set(p.x+.6,p.y+.5+Math.sin(this.time*2)*.05,p.z+.6);v.water.visible=p.water<.15;const stage=cropStage(p.growth);
  if(v.seed!==p.seed||v.stage!==stage){v.sprout?.removeFromParent();
    v.sprout=null;
    if(p.seed&&stage<2){
      const key=p.seed+':'+stage;
      let template=this.shootTemplates.get(key);
      if(!template){template=shoots(stage,p.seed);this.shootTemplates.set(key,template);}
      v.sprout=template.clone();
      this.root.add(v.sprout);
    }
    v.seed=p.seed;v.stage=stage;
  }
  if(p.seed&&stage===2&&v.paintedSeed!==p.seed){
    const art=redrawnProp(CROPS[p.seed].art);
    if(art){v.paintedSeed=p.seed;(v.plant.material as THREE.Material).dispose();const foliage=createLitSpriteMaterial(art.map,art.normalMap);foliage.side=THREE.DoubleSide;foliage.transparent=false;foliage.alphaTest=.4;foliage.depthWrite=true;v.plant.material=foliage;}}
  v.sprout?.position.set(p.x,p.y+.055,p.z);v.plant.visible=!!p.seed&&stage===2&&v.paintedSeed===p.seed;(v.plant.material as THREE.MeshStandardMaterial).color.set(p.seed==='wheat_seed'?'#fff2b2':'#fffbe5');v.plant.scale.setScalar(.95+Math.sin(this.time*2+p.x)*.012*(stage===2?1:0));if(stage===2)(v.plant.material as THREE.MeshStandardMaterial).emissive.setRGB(.025+.018*Math.sin(this.time*3+p.z),.02,0);
 }
 for(const [id,v]of this.plots)if(!live.has(id)){edgesChanged=true;for(const m of [v.ground,v.plant,v.water]){if(m!==v.plant)m.geometry.dispose();(m.material as THREE.Material).dispose();m.removeFromParent();}v.sprout?.removeFromParent();this.plots.delete(id);}
 if(edgesChanged){
   const heights=new Map<string,number[]>();
   for(const p of plots){
     const key=p.x+','+p.z,stack=heights.get(key);
     if(stack)stack.push(p.y);else heights.set(key,[p.y]);
   }
   if(this.edges){this.edges.geometry.dispose();(this.edges.material as THREE.Material).dispose();this.edges.removeFromParent();}const pos:number[]=[];for(const p of plots){for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const neighbor=heights.get((p.x+dx*2)+','+(p.z+dz*2))?.some(y=>Math.abs(y-p.y)<.1);if(!neighbor){const x=p.x+dx,z=p.z+dz;pos.push(x+(dz?1:0),p.y+.06,z+(dx?1:0),x-(dz?1:0),p.y+.06,z-(dx?1:0));}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));this.edges=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#452e24',transparent:true,opacity:.7}));this.root.add(this.edges);}
 }
 private releaseGroup(group:THREE.Group){group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});group.removeFromParent();}
 dispose(){for(const v of this.plots.values()){for(const m of [v.ground,v.plant,v.water]){if(m!==v.plant)m.geometry.dispose();(m.material as THREE.Material).dispose();}v.sprout?.removeFromParent();}if(this.edges){this.edges.geometry.dispose();(this.edges.material as THREE.Material).dispose();}for(const template of this.shootTemplates.values())this.releaseGroup(template);this.shootTemplates.clear();this.matureGeometry.dispose();this.plots.clear();this.soil?.dispose();this.soil=undefined;this.root.removeFromParent();}
}
