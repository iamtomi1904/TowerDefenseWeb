import * as THREE from 'three';
import type {AdventureSession,Point} from './adventure-session.ts';

const strips={
  'light-orb':[6,1.1,1.1], 'leaf-shield':[8,3.1,3.1], 'cast-ring':[8,2.8,1.4],
  'root-bind':[8,3.4,3.4], 'grow-burst':[8,3.8,3.8], 'reveal-pulse':[10,10,5],
  'root-eruption':[8,2.5,2.6],
  purify:[10,2.7,3.6], 'bolt-impact':[7,2,2], 'crystal-shatter':[8,2.6,2.6], 'puzzle-success':[12,3.8,3.8],
  'shield-break':[4,3.3,3.3], 'eye-glyph':[4,1,1], gate:[12,2.5,4.2],
} as const;
type Effect=keyof typeof strips;
type Card=THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>;
type Burst={id:Effect;mesh:Card;elapsed:number;duration:number;reverse:boolean};

export class ChapterMagicView{
  readonly root=new THREE.Group();
  private materials=new Map<Effect,THREE.MeshBasicMaterial>();
  private bursts:Burst[]=[];
  private orb=this.card('light-orb');
  private shield=this.card('leaf-shield');
  private lamp=new THREE.PointLight('#92e7e1',9,14,1.5);
  private bridge=new THREE.Group();
  private branchGeometry=new THREE.CylinderGeometry(.15,.22,1,5);
  private branchMaterial=new THREE.MeshLambertMaterial({color:'#918069'});
  private bridgeKey='';
  private time=0;
  constructor(){
    this.lamp.layers.enable(1);
    this.orb.visible=this.shield.visible=this.lamp.visible=false;
    this.root.add(this.lamp,this.bridge);
  }
  private card(id:Effect){
    let material=this.materials.get(id);
    if(!material){
      const map=new THREE.TextureLoader().load('/openworld-art/v39/spell-'+id+'.png');
      map.colorSpace=THREE.SRGBColorSpace;
      map.magFilter=map.minFilter=THREE.NearestFilter;
      map.generateMipmaps=false;
      material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false});
      this.materials.set(id,material);
    }
    const [,width,height]=strips[id];
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
    this.root.add(mesh);
    return mesh;
  }
  private frame(mesh:Card,id:Effect,index:number){
    if(mesh.userData.frame===index)return;
    const uv=mesh.geometry.attributes.uv,frames=strips[id][0];
    for(let i=0;i<4;i++)uv.setX(i,(index+i%2)/frames);
    uv.needsUpdate=true;mesh.userData.frame=index;
  }
  private burst(id:Effect,p:Point,height:number,duration:number,reverse=false){
    const mesh=this.card(id);
    mesh.position.set(p.x,p.y+height,p.z);
    this.bursts.push({id,mesh,elapsed:0,duration,reverse});
  }
  arrival(p:Point){this.burst('gate',p,1.9,1,true);}
  departure(p:Point){this.burst('gate',p,1.9,1);}
  update(g:AdventureSession,p:THREE.Vector3,camera:THREE.Camera,dt:number){
    this.time+=dt;
    this.orb.visible=this.lamp.visible=g.magic.hasBuff('light');
    this.orb.position.set(p.x+.65,p.y+1.9+Math.sin(this.time*3)*.12,p.z);
    this.lamp.position.copy(this.orb.position);
    if(this.shield.visible&&!g.magic.hasBuff('shield'))this.burst('shield-break',p,.85,.35);
    this.shield.visible=g.magic.hasBuff('shield');
    this.shield.position.set(p.x,p.y+.85,p.z);
    camera.getWorldQuaternion(this.orb.quaternion);camera.getWorldQuaternion(this.shield.quaternion);
    this.frame(this.orb,'light-orb',Math.floor(this.time*8)%6);
    this.frame(this.shield,'leaf-shield',Math.floor(this.time*10)%8);
    for(const e of g.chapter.spellEvents.splice(0)){
      if(e.id==='gate'){this.arrival(p);continue;}
      this.burst('cast-ring',e.from,.12,8/12);
      if(e.id==='grow')this.burst('grow-burst',e.target,1,.8);
      if(e.id==='bind')this.burst('root-bind',e.target,1.15,2);
      if(e.id==='sight'){this.burst('reveal-pulse',e.from,.25,.9);this.burst('eye-glyph',e.from,2.3,.8);}
    }
    for(const {id,at} of g.chapter.effects.splice(0)){
      if(id==='bolt-impact')this.burst(id,at,0,.45);
      else if(id==='root-eruption')this.burst(id,at,.78,.55);
      else if(id==='purify')this.burst(id,at,1.25,1);
      else this.burst(id,at,1,id==='puzzle-success'?1:.65);
    }
    for(let i=this.bursts.length-1;i>=0;i--){
      const b=this.bursts[i];b.elapsed+=dt;
      if(b.elapsed>=b.duration){b.mesh.removeFromParent();b.mesh.geometry.dispose();this.bursts.splice(i,1);continue;}
      const frames=strips[b.id][0],idx=Math.floor(b.elapsed/b.duration*frames);
      this.frame(b.mesh,b.id,b.reverse?frames-1-idx:idx);
      camera.getWorldQuaternion(b.mesh.quaternion);
    }
    const b=g.chapter.bridge,key=b?[b.from.x,b.from.z,b.to.x,b.to.z].join(':'):'';
    if(key!==this.bridgeKey){
      this.bridgeKey=key;this.bridge.clear();
      if(b){
        const dx=b.to.x-b.from.x,dz=b.to.z-b.from.z;
        for(let i=0;i<12;i++){
          const mesh=new THREE.Mesh(this.branchGeometry,this.branchMaterial);
          mesh.position.set(b.from.x+dx*i/11,Math.max(b.from.y,b.to.y)+.05,b.from.z+dz*i/11);
          mesh.rotation.z=Math.PI/2;mesh.rotation.y=Math.atan2(dx,dz)+Math.PI/2;
          mesh.scale.y=2.2;this.bridge.add(mesh);
        }
      }
    }
  }
  dispose(){
    for(const mesh of [this.orb,this.shield,...this.bursts.map(b=>b.mesh)])mesh.geometry.dispose();
    for(const mat of this.materials.values()){mat.map?.dispose();mat.dispose();}
    this.branchGeometry.dispose();this.branchMaterial.dispose();this.root.removeFromParent();
  }
}
