import {SILVER_LAKE} from './chapter-waterworks.ts';
import * as THREE from 'three';
import {HANDCRAFTED_SITES,type HandcraftedSite} from './handcrafted-sites.ts';
import {landmarkSprite} from './landmark-25d.ts';
import type {TerrainField} from './terrain.ts';
const ICONS:Record<HandcraftedSite['kind'],string>={beacon:'beacon-altar',cave:'prop_cave_mouth_l',village:'village_market',meadow:'nature_blue_bell',circle:'lm_council_table',tower:'lm_watchtower_ruin',lake:'lm_lake_shrine',bridge:'lm_bridge_old',camp:'prop_tent_torn',waterfall:'spirit_water_source',mountain:'summit-telescope',swamp:'nature_dead_tree_swamp',temple:'lm_sunken_shrine',hill:'nature_boulder',mother:'lm_mother_tree_awake',gate:'lm_border_gate',hollow:'lm_spirit_hollow',well:'lm_whisper_well',garden:'lm_petrified_person_a',floating:'lm_floating_stone_m',moon:'lm_moon_gate'};
const pause=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
/** Read-only regional LOD sampled from the same height, water and biome functions as play. */
export class OriginForestOverview{
 readonly root=new THREE.Group();
 private labels=document.createElement('div');private markers:{mesh:THREE.Mesh;button:HTMLButtonElement;point:THREE.Vector3}[]=[];
 private task:Promise<void>|undefined;
 constructor(select:(code:string)=>void){
  this.root.visible=false;Object.assign(this.labels.style,{position:'fixed',inset:'0',pointerEvents:'none',zIndex:'1'});this.labels.hidden=true;document.body.append(this.labels);
  for(const site of HANDCRAFTED_SITES){const button=document.createElement('button');button.textContent=site.code;button.title=site.name;button.setAttribute('aria-label','Xem '+site.code+' · '+site.name);Object.assign(button.style,{position:'absolute',font:'bold 11px system-ui',padding:'3px 5px',pointerEvents:'auto',transform:'translate(-50%,0)',borderRadius:'3px',background:'#15372de8'});button.onclick=()=>select(site.code);this.labels.append(button);
   const mesh=landmarkSprite(site.code==='L12b'?'lm_cave_crystal_entrance':ICONS[site.kind],site.kind==='mother'?64:42);this.root.add(mesh);this.markers.push({mesh,button,point:new THREE.Vector3(site.x,0,site.z)});
  }
  const lakeButton=document.createElement('button');lakeButton.textContent=SILVER_LAKE.name;lakeButton.setAttribute('aria-label','Xem Hồ Bạc · Thượng nguồn Thác Tơ Bạc');Object.assign(lakeButton.style,{position:'absolute',font:'bold 11px system-ui',padding:'3px 5px',pointerEvents:'auto',transform:'translate(-50%,0)',background:'#15372de8'});lakeButton.onclick=()=>select('L11');this.labels.append(lakeButton);
  const empty=new THREE.Mesh(new THREE.PlaneGeometry(0,0),new THREE.MeshBasicMaterial());empty.visible=false;this.root.add(empty);this.markers.push({mesh:empty,button:lakeButton,point:new THREE.Vector3(SILVER_LAKE.x,0,SILVER_LAKE.z)});
 }
 set visible(value:boolean){this.root.visible=value;this.labels.hidden=!value;}
 ensure(field:TerrainField,progress:(percent:number)=>void){return this.task??=this.build(field,progress);}
 private async build(field:TerrainField,progress:(percent:number)=>void){
  const step=6,min=-738,max=738,n=(max-min)/step,heights=new Float32Array(n*n),wet=new Uint8Array(n*n),colours=new Uint32Array(n*n);
  const biomeColour:Record<string,number>={temperate:0x6aab55,wetland:0x527d59,taiga:0xdce7e6,highland:0x91a18a,dry:0xc9ba79,coast:0xa9bd7c};
  for(let row=0;row<n;row++){
   for(let col=0;col<n;col++){const x=min+(col+.5)*step,z=min+(row+.5)*step,i=row*n+col,ground=field.groundHeightAt(x,z),surface=field.waterLevelAt(x,z);wet[i]=ground<surface?1:0;heights[i]=wet[i]?surface:ground;colours[i]=wet[i]?0x3698ab:(biomeColour[field.biomeAt(x,z,ground).id]??0x6aab55);}
   if(row%8===0){progress(Math.round(row/n*70));await pause();}
  }
  const positions:number[]=[],colors:number[]=[],c=new THREE.Color();
  const quad=(a:number[],b:number[],d:number[],e:number[],colour:number,shade=1)=>{c.setHex(colour).multiplyScalar(shade);for(const v of [a,b,d,a,d,e]){positions.push(...v);colors.push(c.r,c.g,c.b);}};
  for(let row=0;row<n;row++){
   for(let col=0;col<n;col++){
    const i=row*n+col,x=min+col*step,z=min+row*step,y=heights[i],colour=colours[i];
    quad([x,y,z],[x,y,z+step],[x+step,y,z+step],[x+step,y,z],colour);
    const lowX=col<n-1?heights[i+1]:-6,lowZ=row<n-1?heights[i+n]:-6;
    if(y>lowX+.1)quad([x+step,lowX,z],[x+step,y,z],[x+step,y,z+step],[x+step,lowX,z+step],wet[i]?0x64c7d0:0x756449,.75);
    if(y>lowZ+.1)quad([x,lowZ,z+step],[x+step,lowZ,z+step],[x+step,y,z+step],[x,y,z+step],wet[i]?0x64c7d0:0x756449,.88);
   }
   if(row%12===0){progress(70+Math.round(row/n*29));await pause();}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});this.root.add(new THREE.Mesh(geometry,material));
  for(const marker of this.markers){marker.point.y=field.groundHeightAt(marker.point.x,marker.point.z)+2;marker.mesh.position.copy(marker.point);}
  progress(100);
 }
 update(camera:THREE.Camera,width:number,height:number){
  if(!this.root.visible)return;const occupied:{x:number;y:number}[]=[];
  for(const marker of this.markers){camera.getWorldQuaternion(marker.mesh.quaternion);const p=marker.point.clone().project(camera),baseX=(p.x*.5+.5)*width,baseY=(-p.y*.5+.5)*height;
   let x=baseX,y=baseY;
   for(const [dx,dy]of [[0,0],[-30,-16],[30,16],[0,-27],[0,27],[-50,0],[50,0],[-36,-40],[36,40]]){x=baseX+dx;y=baseY+dy;if(!occupied.some(q=>Math.abs(q.x-x)<42&&Math.abs(q.y-y)<21))break;}
   occupied.push({x,y});marker.button.style.left=x+'px';marker.button.style.top=y+'px';marker.button.hidden=p.z< -1||p.z>1;
  }
 }
}
