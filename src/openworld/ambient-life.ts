import * as THREE from 'three';
import {createRng} from './noise.ts';
export class AmbientLife {
 readonly root=new THREE.Group();private time=0;private positions=new Float32Array(48*3);
 private motes:THREE.Points;private lights:THREE.PointLight[]=[];
 constructor(){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.positions,3));
  this.motes=new THREE.Points(g,new THREE.PointsMaterial({color:'#f2e5a4',size:.09,transparent:true,opacity:.3,depthWrite:false}));this.motes.layers.set(1);this.motes.frustumCulled=false;this.root.add(this.motes);
  for(let i=0;i<4;i++){const l=new THREE.PointLight('#ffb15c',0,14,2);l.layers.enable(1);this.lights.push(l);this.root.add(l);}
 }
 update(dt:number,p:THREE.Vector3,night:number,indoors:boolean,sites:readonly {id:string;kind:string;x:number;y:number;z:number}[]){
  this.time+=dt;this.root.visible=!indoors;const t=this.time;
  for(let i=0;i<48;i++){const a=i*2.39996,r=2+(i%12);this.positions.set([p.x+Math.cos(a+t*.06)*r,p.y+1+(i%7)*.35+Math.sin(t*.5+i)*.3,p.z+Math.sin(a+t*.06)*r],i*3);}
  this.motes.geometry.attributes.position.needsUpdate=true;this.motes.geometry.setDrawRange(0,night>.5?24:48);
  const m=this.motes.material as THREE.PointsMaterial;m.color.set(night>.5?'#e4ff82':'#e6d6a7');m.opacity=night>.5?.65:.16;
  const nearby=sites.filter(s=>['campfire','forge','clay_stove','kiln'].includes(s.kind)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,4);
  this.lights.forEach((l,i)=>{const s=nearby[i];l.intensity=s?6*(.87+.13*Math.sin(t*11+i)):0;if(s)l.position.set(s.x,s.y+1.6,s.z);});
 }
 dispose(){this.motes.geometry.dispose();(this.motes.material as THREE.Material).dispose();this.root.removeFromParent();}
}
export function createStarField(){
 const rng=createRng(291107),positions:number[]=[];
 for(let i=0;i<400;i++){const a=rng()*Math.PI*2,y=.15+rng()*.85,r=245*Math.sqrt(1-y*y);positions.push(Math.cos(a)*r,y*245,Math.sin(a)*r);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 return new THREE.Points(g,new THREE.PointsMaterial({color:'#e5edff',size:1.5,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));
}

export function createPixelMoon(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=16;const g=canvas.getContext('2d')!;
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,y-7.5);if(d>7)continue;g.fillStyle=d>6?'#c9cda7':((x===5||x===6)&&(y===5||y===6))||((x===10||x===11)&&(y===9||y===10))?'#d3d4af':'#f0edc4';g.fillRect(x,y,1,1);}
 const map=new THREE.CanvasTexture(canvas);map.magFilter=map.minFilter=THREE.NearestFilter;map.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.5,depthWrite:false,fog:false}));
}
