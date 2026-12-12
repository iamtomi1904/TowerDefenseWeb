import {CROP_ART,cultivatedCropArt} from './crop-art.ts';
import * as THREE from 'three';
import {CROPS,cropDefinition,type FarmPlot} from './farming.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {cropStage} from './base-dressing.ts';
import {redrawnProp} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
interface PlotView{ground:THREE.Mesh;plant:THREE.Mesh;sprout:THREE.Group|null;water:THREE.Mesh;seed:string|null;paintedSeed:string|null;stage:number;frame:THREE.Group|null}
/** One tilled 2x2 cell: four furrows and a narrow earthen rim, never a large baked patch. */
function farmCellSoil(){const size=64,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const edge=x<2||y<2||x>61||y>61,row=y%16,grain=(x*17+y*31)%7,color=edge?[153,111,66]:row<3?[75,48,32]:row<6?[110,72,44]:row>12?[153,105,59]:grain===0?[133,87,49]:[120,79,46];data.set([...color,255],(y*size+x)*4);}const map=new THREE.DataTexture(data,size,size);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;map.needsUpdate=true;return map;}
/** Small stages extend the existing code-native crop renderer on a fine 96px grid. */
function shoots(stage:number,seed:string){const size=96,pixels=new Uint8Array(size*size*4),normal=new Uint8Array(pixels.length),root=new THREE.Group();
 const dot=(x:number,y:number,color:number[])=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=size||y>=size)return;pixels.set([...color,255],(y*size+x)*4);};
 const line=(x:number,y:number,ex:number,ey:number,color:number[])=>{const n=Math.ceil(Math.hypot(ex-x,ey-y));for(let i=0;i<=n;i++)dot(x+(ex-x)*i/Math.max(1,n),y+(ey-y)*i/Math.max(1,n),color);};
 const leaf=(x:number,y:number,flip:number)=>{for(let ly=-5;ly<=5;ly++)for(let lx=-9;lx<=9;lx++)if(lx*lx/81+ly*ly/25<=1)dot(x+lx,y+ly+lx*flip*.25,ly<-1?[139,181,89]:ly>2?[57,105,55]:[94,150,65]);};
 for(let i=0;i<3;i++){const x=25+i*23,y=88-(i%2)*3;if(stage===0){for(let z=0;z<3;z++)for(let dx=-4;dx<=4;dx++)dot(x+dx,y+z,z===0?[178,139,83]:[107,75,44]);continue;}line(x,y,x,y-26,[45,88,48]);line(x+1,y,x+1,y-26,[111,155,73]);leaf(x-7,y-13,1);leaf(x+8,y-21,-1);}
 for(let i=0;i<pixels.length;i+=4)normal.set([128,128,255,pixels[i+3]],i);
 const texture=(data:Uint8Array,color:boolean)=>{const t=new THREE.DataTexture(data,size,size);t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.flipY=true;t.needsUpdate=true;return t;};
 const map=texture(pixels,true),normalMap=texture(normal,false),material=createLitSpriteMaterial(map,normalMap);material.userData.ownedCropTextures=[map,normalMap];material.userData.spritePixelGrid=new THREE.Vector2(size,size);const geometry=new THREE.PlaneGeometry(2,2);geometry.translate(0,1,0);const m=new THREE.Mesh(geometry,material);m.layers.set(1);root.add(m);return root;
}
export class FarmView {
 private readonly shootTemplates=new Map<string,THREE.Group>();
 private soilBatch:THREE.InstancedMesh|null=null;readonly root=new THREE.Group();private plots=new Map<string,PlotView>();private edges:THREE.LineSegments|null=null;private readonly matureGeometry=new THREE.PlaneGeometry(1,1).translate(0,.5,0);private time=0;private soil?:THREE.Texture;
 update(input:Iterable<FarmPlot>,_camera:THREE.Camera,visible:boolean,dt=0){this.root.visible=visible;if(!visible)return;this.time+=dt;let edgesChanged=false;const orientation=_camera.getWorldQuaternion(new THREE.Quaternion()),plots=[...input],live=new Set(plots.map(p=>p.id));if(!this.soil)this.soil=farmCellSoil();if(!this.soilBatch||this.soilBatch.instanceMatrix.count<plots.length){if(this.soilBatch){this.soilBatch.geometry.dispose();(this.soilBatch.material as THREE.Material).dispose();this.soilBatch.dispose();this.soilBatch.removeFromParent();}this.soilBatch=new THREE.InstancedMesh(new THREE.BoxGeometry(1.99,.035,1.99),new THREE.MeshStandardMaterial({map:this.soil,roughness:1}),Math.max(1,plots.length));this.soilBatch.receiveShadow=true;this.soilBatch.name='farm-soil-cells';this.root.add(this.soilBatch);}let soilIndex=0;const soilMatrix=new THREE.Matrix4();for(const p of plots){let v=this.plots.get(p.id);if(!v){edgesChanged=true;if(!this.soil)this.soil=farmCellSoil();const ground=new THREE.Mesh(new THREE.BoxGeometry(1.99,.035,1.99),new THREE.MeshStandardMaterial({color:'#ffffff',map:this.soil,roughness:1})),plant=new THREE.Mesh(this.matureGeometry,new THREE.MeshStandardMaterial({transparent:true,alphaTest:.4})),water=new THREE.Mesh(new THREE.OctahedronGeometry(.11),new THREE.MeshBasicMaterial({color:'#71ccec'}));plant.layers.set(1);v={ground,plant,water,sprout:null,seed:null,paintedSeed:null,stage:-1,frame:null};this.root.add(plant,water);this.plots.set(p.id,v);}const position=v.ground.position;
  if(position.x!==p.x||position.y!==p.y+.035||position.z!==p.z)edgesChanged=true;
  position.set(p.x,p.y+.035,p.z);const groundMat=v.ground.material as THREE.MeshStandardMaterial;groundMat.color.set(p.pendingTill?'#e6c98a':p.water>.15?'#b9a397':'#ffffff');if(groundMat.transparent!==!!p.pendingTill){groundMat.transparent=!!p.pendingTill;groundMat.needsUpdate=true;}groundMat.opacity=p.pendingTill?.3:1;if(p.pendingTill){if(v.ground.parent!==this.root)this.root.add(v.ground);}else{v.ground.removeFromParent();this.soilBatch.setMatrixAt(soilIndex,soilMatrix.makeTranslation(position.x,position.y,position.z));this.soilBatch.setColorAt(soilIndex++,groundMat.color);}v.plant.position.set(p.x,p.y+.06,p.z);v.water.position.set(p.x+.6,p.y+.5+Math.sin(this.time*2)*.05,p.z+.6);v.water.visible=!p.pendingTill&&(p.water<.15||p.frozen===true);(v.water.material as THREE.MeshBasicMaterial).color.set(p.frozen?'#bddef4':'#71ccec');const stage=p.seed&&p.established&&p.growth<1&&!cropDefinition(p.seed).needsShade?2:cropStage(p.growth),stageArt=p.seed?cultivatedCropArt(CROPS[p.seed].art,stage):null;
  if(v.seed!==p.seed||v.stage!==stage){v.sprout?.removeFromParent();
    v.sprout=null;
    if(p.seed&&stage<2&&!stageArt){
      const key=p.seed+':'+stage;
      let template=this.shootTemplates.get(key);
      if(!template){template=shoots(stage,p.seed);this.shootTemplates.set(key,template);}
      v.sprout=template.clone();
      this.root.add(v.sprout);
    }
    v.seed=p.seed;v.stage=stage;
  }
  if(p.seed&&(stage>=2||stageArt)&&v.paintedSeed!==(stageArt??p.seed)){
    const art=redrawnProp(stageArt??CROPS[p.seed].art);
    if(art){v.paintedSeed=stageArt??p.seed;(v.plant.material as THREE.Material).dispose();const foliage=createLitSpriteMaterial(art.map,art.normalMap);foliage.side=THREE.DoubleSide;foliage.transparent=false;foliage.alphaTest=.4;foliage.depthWrite=true;v.plant.material=foliage;}}
  v.sprout?.position.set(p.x,p.y+.055,p.z);v.sprout?.quaternion.copy(orientation);v.plant.quaternion.copy(orientation);
  v.plant.visible=!!p.seed&&(stage>=2||!!stageArt)&&v.paintedSeed===(stageArt??p.seed);
  if(p.seed){const def=cropDefinition(p.seed),entry=(stageArt?CROP_ART[stageArt]:undefined)??ORIGIN_LIFE_ART[def.art],width=(def.tree?5:1.8)*(stage===2&&!p.established&&!stageArt?.65:1),height=entry?width*entry.height/entry.width:width;v.plant.scale.set(width,height,1);v.plant.position.y=p.y+.06+((entry?.foot??1)-1)*height;
   const mat=v.plant.material as THREE.MeshStandardMaterial;mat.color.set(stageArt?'#ffffff':stage===3?'#fffbe5':p.established?'#c4d2b5':'#b6cf8f');mat.emissive.setRGB(stage===3?.045:0,stage===3?.035:0,0);}
  if(p.raised&&!v.frame){v.frame=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:'#90613c',roughness:1});for(const [x,z,w,d]of [[0,-.98,2,.1],[0,.98,2,.1],[-.98,0,.1,1.9],[.98,0,.1,1.9]]){const beam=new THREE.Mesh(new THREE.BoxGeometry(w,.16,d),material);beam.position.set(x,.09,z);v.frame.add(beam);}this.root.add(v.frame);}v.frame?.position.set(p.x,p.y,p.z);

 }
 this.soilBatch.count=soilIndex;this.soilBatch.instanceMatrix.needsUpdate=true;if(this.soilBatch.instanceColor)this.soilBatch.instanceColor.needsUpdate=true;
 for(const [id,v]of this.plots)if(!live.has(id)){edgesChanged=true;for(const m of [v.ground,v.plant,v.water]){if(m!==v.plant)m.geometry.dispose();(m.material as THREE.Material).dispose();m.removeFromParent();}v.sprout?.removeFromParent();if(v.frame)this.releaseGroup(v.frame);this.plots.delete(id);}
 if(edgesChanged){
   const heights=new Map<string,number[]>();
   for(const p of plots){
     const key=p.x+','+p.z,stack=heights.get(key);
     if(stack)stack.push(p.y);else heights.set(key,[p.y]);
   }
   if(this.edges){this.edges.geometry.dispose();(this.edges.material as THREE.Material).dispose();this.edges.removeFromParent();}const pos:number[]=[];for(const p of plots){for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const neighbor=heights.get((p.x+dx*2)+','+(p.z+dz*2))?.some(y=>Math.abs(y-p.y)<.1);if(!neighbor||dx===1||dz===1){const x=p.x+dx,z=p.z+dz;pos.push(x+(dz?1:0),p.y+.06,z+(dx?1:0),x-(dz?1:0),p.y+.06,z-(dx?1:0));}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));this.edges=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#452e24',transparent:true,opacity:.7}));this.root.add(this.edges);}
 }
 private releaseGroup(group:THREE.Group){group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const t of (o.material as THREE.Material).userData.ownedCropTextures??[])t.dispose();(o.material as THREE.Material).dispose();}});group.removeFromParent();}
 dispose(){if(this.soilBatch){this.soilBatch.geometry.dispose();(this.soilBatch.material as THREE.Material).dispose();this.soilBatch.dispose();this.soilBatch=null;}for(const v of this.plots.values()){for(const m of [v.ground,v.plant,v.water]){if(m!==v.plant)m.geometry.dispose();(m.material as THREE.Material).dispose();}v.sprout?.removeFromParent();if(v.frame)this.releaseGroup(v.frame);}if(this.edges){this.edges.geometry.dispose();(this.edges.material as THREE.Material).dispose();}for(const template of this.shootTemplates.values())this.releaseGroup(template);this.shootTemplates.clear();this.matureGeometry.dispose();this.plots.clear();this.soil?.dispose();this.soil=undefined;this.root.removeFromParent();}
}
