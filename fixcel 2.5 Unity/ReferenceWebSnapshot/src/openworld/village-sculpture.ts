import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {BEN_LAU_BENCHES,BEN_LAU_STATUES,BEN_LAU_WELLS} from './village-layout.ts';
import {stoneLandmarkModel} from './scenery-model.ts';

type Point=readonly [number,number,number];
const ivory='#d8d4c8',shade='#b5b4ac',gold='#c3a363';
/** Continuous curved limbs, carved faces and folded drapery, never a painted face card. */
export class Sculpture {
 private pieces:THREE.BufferGeometry[]=[];
 add(g:THREE.BufferGeometry,color=ivory){const c=new THREE.Color(color),values=new Float32Array(g.getAttribute('position').count*3);for(let i=0;i<values.length;i+=3)values.set([c.r,c.g,c.b],i);g.setAttribute('color',new THREE.BufferAttribute(values,3));this.pieces.push(g);}
 oval(p:Point,r:Point,color=ivory){this.add(new THREE.SphereGeometry(1,12,8).scale(...r).translate(...p),color);}
 tube(points:readonly Point[],r:number,color=ivory){this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(8,points.length*5),r,6,false),color);}
 drum(p:Point,top:number,bottom:number,h:number,color=ivory,sides=24){this.add(new THREE.CylinderGeometry(top,bottom,h,sides).translate(...p),color);}
 box(p:Point,size:Point,color=ivory){this.add(new THREE.BoxGeometry(...size).translate(...p),color);}
 ring(p:Point,r:number,tube:number,color=gold){this.add(new THREE.TorusGeometry(r,tube,5,32).rotateX(Math.PI/2).translate(...p),color);}
 face(p:Point,s:number,elder=false){const [x,y,z]=p;
  this.oval([x,y,z],[s*.27,s*.34,s*.24]);this.oval([x,y-s*.12,z+s*.09],[s*.20,s*.19,s*.20]);
  this.oval([x,y-s*.015,z+s*.25],[s*.047,s*.085,s*.065]);
  for(const side of [-1,1]){this.oval([x+side*s*.25,y-s*.015,z],[s*.047,s*.085,s*.055]);this.tube([[x+side*s*.06,y+s*.04,z+s*.226],[x+side*s*.12,y+s*.065,z+s*.216],[x+side*s*.18,y+s*.045,z+s*.19]],s*.011,shade);}
  this.tube([[x-s*.065,y-s*.13,z+s*.237],[x,y-s*.14,z+s*.255],[x+s*.065,y-s*.13,z+s*.237]],s*.009,shade);
  if(elder)this.oval([x,y-s*.25,z+s*.17],[s*.15,s*.22,s*.1],shade);
 }
 drape(y0:number,y1:number,bottom:number,top:number,zScale=.7,color=ivory,split=false){
  const positions:number[]=[],uvs:number[]=[],indices:number[]=[],rings=14,sides=32;
  for(let row=0;row<=rings;row++){const t=row/rings,y=y0+(y1-y0)*t,r=bottom+(top-bottom)*t;
   for(let col=0;col<=sides;col++){const a=col/sides*Math.PI*2,fold=Math.sin(a*12+t*.6)*(.016+.024*(1-t));const lift=split?Math.max(0,Math.cos(a-.55))**6*.55*(1-t)**4:0;
    positions.push(Math.sin(a)*(r+fold),y+lift,Math.cos(a)*(r+fold)*zScale);uvs.push(col/sides,t);
    if(row<rings&&col<sides){const n=row*(sides+1)+col;indices.push(n,n+1,n+sides+1,n+1,n+sides+2,n+sides+1);}
   }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();this.add(g,color);
 }
 finish(){const merged=mergeGeometries(this.pieces);this.pieces.forEach(g=>g.dispose());return merged;}
}

export function deerSculpture(){
 const b=new Sculpture();b.oval([0,.83,0],[.45,.32,.23]);b.oval([.3,.89,0],[.23,.28,.21]);
 b.tube([[.28,.83,0],[.42,1.1,0],[.48,1.35,.015]],.15);b.oval([.52,1.44,.015],[.20,.15,.13]);b.oval([.68,1.39,.025],[.16,.09,.105]);
 for(const side of [-1,1]){
  b.tube([[-.3,.76,side*.14],[-.37,.4,side*.16],[-.35,.10,side*.17]],.055);b.tube([[.3,.77,side*.14],[.3,.43,side*.15],[.36,.1,side*.16]],.052);
  for(const x of [-.35,.36])b.oval([x,.08,side*.17],[.09,.07,.065],shade);
  b.oval([.43,1.57,side*.16],[.115,.045,.1]);
  b.tube([[.46,1.55,side*.09],[.38,1.76,side*.14],[.28,1.98,side*.16]],.025);
  b.tube([[.37,1.78,side*.14],[.50,1.89,side*.19],[.55,1.99,side*.2]],.019);
  b.tube([[.33,1.88,side*.15],[.22,1.91,side*.24]],.016);
  b.oval([.59,1.48,side*.115],[.022,.014,.009],shade);
 }
 b.tube([[-.4,.93,0],[-.57,1.04,0]],.06);return b.finish();
}

export function personSculpture(role:'seeder'|'child'|'elder'){
 if(role==='seeder'){const original=stoneLandmarkModel('seeder',1.8);original.material.dispose();return original.geometry;}
 const b=new Sculpture(),child=role==='child',elder=role==='elder';
 const headY=child?1.35:1.68,torsoY=headY-.62;
 b.face([0,headY,.03],child?.65:.72,elder);
 b.tube([[0,headY-.19,.03],[0,headY-.38,.01]],.085);
 b.oval([0,torsoY,0],[.23,.29,.17]);
 {
  b.drape(.12,torsoY+.20,child?.27:.36,.21);
  b.oval([-.12,.08,.07],[.09,.08,.15],shade);b.oval([.12,.08,.07],[.09,.08,.15],shade);
  for(const side of [-1,1])b.tube([[side*.2,torsoY+.16,0],[side*.32,torsoY-.03,.13],[side*.19,torsoY-.15,.28]],child?.06:.075);
  if(child){b.ring([0,torsoY+.08,.35],.12,.018,gold);b.drum([0,torsoY-.16,.35],.11,.09,.23,gold,6);}
  else{b.tube([[.22,torsoY-.12,.25],[.33,.1,.32]],.035,shade);b.drape(headY-.05,headY+.12,.22,.12,.8,shade);}
  if(!elder)for(let i=0;i<7;i++){const a=i*Math.PI*2/7;b.oval([Math.sin(a)*.17,headY+.12,Math.cos(a)*.16-.03],[.09,.08,.08],shade);}
 }
 return b.finish();
}

export function sculptureMaterial(){
 const size=32,data=new Uint8Array(size*size*4);for(let i=0;i<size*size;i++){const tone=[232,246,255][((Math.imul(i+17,1103515245)>>>8)%23)%3];data.set([tone,tone,tone,255],i*4);}
 const texture=new THREE.DataTexture(data,size,size);texture.needsUpdate=true;texture.magFilter=texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;texture.colorSpace=THREE.SRGBColorSpace;
 const material=new THREE.MeshStandardMaterial({map:texture,vertexColors:true,roughness:.8});material.userData.ownedFenceTextures=[texture];return material;
}

/** A four-unit village well, with an open water shaft, winding handle and pitched tile roof. */
export function villageWellModel(){
 const b=new Sculpture();b.drum([0,.09,0],1.55,1.7,.18,'#a5a096',24);
 for(let row=0;row<3;row++)for(let i=0;i<16;i++){const a=(i+row%2*.5)*Math.PI/8,g=new THREE.BoxGeometry(.5,.23,.3).rotateY(a).translate(Math.sin(a)*1.25,.3+row*.25,Math.cos(a)*1.25);b.add(g,(i+row)%3?'#c7c3b7':'#aaa79e');}
 b.ring([0,.96,0],1.25,.16,'#d8d4c8');b.drum([0,.22,0],1.08,1.08,.02,'#397a86',32);
 for(const side of [-1,1]){b.box([side*1.42,1.43,0],[.18,2.7,.24],'#6a492f');b.add(new THREE.BoxGeometry(1.94,.13,3.25).rotateZ(side*-.34).translate(side*.91,2.84,0),'#655b3b');
  for(let row=0;row<4;row++)for(let tile=0;tile<7;tile++){const x=side*(.2+row*.43),y=3.12-row*.145,z=-1.38+tile*.45;b.add(new THREE.BoxGeometry(.45,.055,.43).rotateZ(side*-.34).translate(x,y,z),(row+tile)%2?'#7c7149':'#928358');}}
 b.tube([[-1.55,2.06,0],[1.6,2.06,0]],.11,'#865a35');b.tube([[1.6,2.06,0],[1.6,1.77,0],[1.8,1.77,0]],.05,'#51402d');
 b.tube([[0,2.06,0],[0,.69,0]],.025,'#a28a59');b.drum([0,.64,0],.24,.18,.32,'#78543b',12);b.ring([0,.82,0],.24,.018,'#b9aa82');
 const mesh=new THREE.Mesh(b.finish(),sculptureMaterial());mesh.castShadow=mesh.receiveShadow=true;mesh.userData.villageWell=true;return mesh;
}

export function buildVillageSculptures(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const pieces:THREE.BufferGeometry[]=[],root=new THREE.Group();
 for(const statue of BEN_LAU_STATUES){const b=new Sculpture();b.drum([0,.09,0],.72,.78,.18,'#a5a096',12);b.drum([0,.23,0],.57,.64,.16,'#c7c3b7',12);const pedestal=b.finish(),figure=statue.kind==='deer'?deerSculpture():personSculpture(statue.kind),p=at(statue.x,statue.z);
  figure.scale(.78,.78,.78).rotateY(statue.rotation*Math.PI/2).translate(0,.31,0);for(const g of [pedestal,figure]){g.translate(p.x,p.y,p.z);pieces.push(g);}
 }
 for(const bench of BEN_LAU_BENCHES){const b=new Sculpture();for(const side of [-1,1]){b.box([side*1.2,.35,0],[.18,.7,.7],'#4c3a2a');b.box([side*1.2,.95,-.38],[.15,1.0,.16],'#4c3a2a');}for(let plank=0;plank<3;plank++){b.box([0,.7,(plank-1)*.23],[3.4,.12,.2],'#8b5a2b');b.box([0,.95+plank*.19,-.38],[3.4,.15,.1],'#956334');}const g=b.finish(),p=at(bench.x,bench.z);g.rotateY(bench.rotation*Math.PI/2).translate(p.x,p.y,p.z);pieces.push(g);}
 const merged=mergeGeometries(pieces);pieces.forEach(g=>g.dispose());root.add(new THREE.Mesh(merged,sculptureMaterial()));
 const glowMaterial=new THREE.MeshBasicMaterial({color:'#9fe7ed'}),child=BEN_LAU_STATUES.find(s=>s.kind==='child')!,p=at(child.x,child.z),glow=new THREE.Mesh(new THREE.IcosahedronGeometry(.07),glowMaterial);glow.position.set(p.x,p.y+.72,p.z+.28);root.add(glow);
 root.userData.statueCount=BEN_LAU_STATUES.length;root.userData.benchCount=BEN_LAU_BENCHES.length;return root;
}

/** All three identical well alcoves share geometry/material and one scene draw. */
export function buildVillageWells(at:(x:number,z:number)=>{x:number;y:number;z:number}){
 const model=villageWellModel(),mesh=new THREE.InstancedMesh(model.geometry,model.material,BEN_LAU_WELLS.length),matrix=new THREE.Matrix4();
 BEN_LAU_WELLS.forEach((well,i)=>{const p=at(well.x,well.z);matrix.makeTranslation(p.x,p.y,p.z);mesh.setMatrixAt(i,matrix);});
 mesh.castShadow=mesh.receiveShadow=true;mesh.userData.villageWell=true;return mesh;
}
