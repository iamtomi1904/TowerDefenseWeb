import * as THREE from 'three';
import {BEN_LAU_BUILDINGS,BEN_LAU_HOME_LOTS,BEN_LAU_WELLS,BEN_LAU_BENCHES,BEN_LAU_STATUES,BEN_LAU_LAMPS,BEN_LAU_DIRECTION_SIGNS,villageRoadTiles} from './village-layout.ts';
import {paintedTreeModel} from './pixel-tree-model.ts';
import {redrawnProp} from './sprite-assets.ts';
import {VILLAGE_PLANTERS} from './village-decor.ts';
import {VILLAGE_FLOWER_SPECIES} from './village-flower-art.ts';
const MAPLE_SCALES=[[1,1,1],[.94,.97,.94]] as const;
/** Two subtle, stable variants fit within the original relief envelope; neither rotates the painting. */
export function villageMapleScale(x:number,z:number,seed=0){
 let hash=Math.imul(Math.floor(x/2)+31,73856093)^Math.imul(Math.floor(z/2)+17,19349663)^seed;hash^=hash>>>16;hash=Math.imul(hash,0x45d9f3b);hash^=hash>>>16;
 return MAPLE_SCALES[hash&1];
}
export function villageFloraPlan(){
 const roads=new Set(villageRoadTiles().map(p=>p.x+','+p.z)),used=new Set<string>(),trees:{x:number;z:number;zone:string}[]=[],flowers:{x:number;z:number}[]=[];
 const reserve=(x:number,z:number,w=2,d=w)=>{for(let a=Math.floor((x-w/2)/2);a<Math.ceil((x+w/2)/2);a++)for(let b=Math.floor((z-d/2)/2);b<Math.ceil((z+d/2)/2);b++)used.add(a+','+b);};
 for(const p of VILLAGE_PLANTERS)reserve(p.x,p.z,p.size);
 for(const p of BEN_LAU_WELLS)reserve(p.x,p.z,4);
 for(const p of BEN_LAU_BENCHES)reserve(p.x,p.z,p.rotation%2?2:4,p.rotation%2?4:2);
 for(const p of [...BEN_LAU_STATUES,...BEN_LAU_LAMPS,...BEN_LAU_DIRECTION_SIGNS])reserve(p.x,p.z,1);
 const occupied=(x:number,z:number)=>[...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS].some(l=>x>=l.tiles[0]-1&&x<=l.tiles[2]+1&&z>=l.tiles[1]-1&&z<=l.tiles[3]+1)||x>=-5&&x<=4&&z>=-17&&z<=-9;
 const tree=(x:number,z:number,zone:string)=>{const key=x+','+z;if(used.has(key)||occupied(x,z)||zone!=='plaza'&&roads.has(key))return false;used.add(key);trees.push({x:x*2+1,z:z*2+1,zone});return true;};
 for(const sign of [-1,1])for(const n of [-3,2]){tree(n,sign<0?-7:6,'plaza');tree(sign<0?-7:6,n,'plaza');}
 // Keep the council facade, windows and service approach clear of tall canopies.
 const avenues:[number,number][]=[];for(const n of [-26,-22,-18,10,14,18,22,26,-24,-20,-16,8,12,16,20,24])for(const side of [-1,1])avenues.push([side<0?-3:2,n],[n,side<0?-3:2]);
 for(const [x,z]of avenues){if(trees.filter(t=>t.zone==='avenue').length>=20)break;tree(x,z,'avenue');}
 for(const [x,z]of [[-22,21],[-22,23],[-22,27],[-28,27],[-26,22]])tree(x,z,'garden');
 for(const [x,z]of [[-28,-24],[-25,-28],[-22,-28]])tree(x,z,'northwest');
 const green:{x:number;z:number;hash:number}[]=[];
 for(let x=-18;x<=17;x++)for(let z=-18;z<=17;z++)if(!occupied(x,z)&&!roads.has(x+','+z))green.push({x,z,hash:Math.imul(x+29,73856093)^Math.imul(z+29,19349663)});
 green.sort((a,b)=>(a.hash>>>0)-(b.hash>>>0));
 for(const p of green){if(trees.filter(t=>t.zone==='green').length>=45)break;if(trees.every(t=>Math.hypot(t.x-(p.x*2+1),t.z-(p.z*2+1))>=4))tree(p.x,p.z,'green');}
 for(const p of green){if(trees.filter(t=>t.zone==='green').length>=45)break;tree(p.x,p.z,'green');}
 // Flower strips border roads, never obscure the paved square or residential lots.
 const candidates:{x:number;z:number;rank:number}[]=[];
 for(let x=-28;x<=27;x++)for(let z=-28;z<=27;z++){const k=x+','+z;if(roads.has(k)||used.has(k)||occupied(x,z))continue;const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>roads.has((x+a)+','+(z+b)));if(edge)candidates.push({x,z,rank:Math.abs(x)+Math.abs(z)});}
 candidates.sort((a,b)=>a.rank-b.rank||a.z-b.z||a.x-b.x);
 for(const p of candidates.slice(0,206))flowers.push({x:p.x*2+1,z:p.z*2+1});
 return {trees,flowers};
}
export function buildVillageFlora(at:(x:number,z:number)=>{x:number;y:number;z:number},allowed:(x:number,z:number)=>boolean,seed=0){
 const root=new THREE.Group(),plan=villageFloraPlan(),trees=plan.trees.filter(p=>allowed(p.x,p.z)),model=paintedTreeModel('nature_maple','nature_maple',5.2,true),m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(1,1,1);
 if(model){const mesh=new THREE.InstancedMesh(model.geometry,model.material,trees.length);trees.forEach((p,i)=>{const t=at(p.x,p.z),scale=villageMapleScale(p.x,p.z,seed);v.set(scale[0],scale[1],scale[2]);m.compose(new THREE.Vector3(t.x,t.y,t.z),q,v);mesh.setMatrixAt(i,m);});root.add(mesh);model.farGeometry?.dispose();}
 v.set(1,1,1);
 for(const [species,kind]of VILLAGE_FLOWER_SPECIES.entries()){
  const art=redrawnProp(kind);if(!art)continue;
  const spots=plan.flowers.filter((p,i)=>i%3===species&&allowed(p.x,p.z)).map(p=>({...p,raised:0}));
  VILLAGE_PLANTERS.filter((_,i)=>i%3===species).forEach(p=>{for(let x=-p.size/2+.65;x<p.size/2-.3;x+=.8)for(let z=-p.size/2+.65;z<p.size/2-.3;z+=.8)spots.push({x:p.x+x,z:p.z+z,raised:.48});});
  const geometry=new THREE.PlaneGeometry(.75,.85);geometry.translate(0,.42,0);
  const mesh=new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial({map:art.map,alphaTest:.45,side:THREE.DoubleSide}),spots.length*5);
  // Fixed dimetric camera looks along +X/+Z; -45 degrees makes the card edge-on.
  q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/4);
  spots.forEach((p,i)=>{for(let n=0;n<5;n++){const t=at(p.x+(n%3-1)*.5,p.z+(Math.floor(n/3)-.5)*.65);m.compose(new THREE.Vector3(t.x,t.y+p.raised,t.z),q,v);mesh.setMatrixAt(i*5+n,m);}});root.add(mesh);
 }
 return {root,trees};
}
