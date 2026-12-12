import * as THREE from 'three';
import type {AdventureSession,Point} from './adventure-session.ts';
import {RUNES,SPELLS,type RuneId} from './magic.ts';

const strips={
  'light-orb':[6,1.1,1.1], 'leaf-shield':[8,3.1,3.1],
  'root-bind':[8,3.4,3.4], 'grow-burst':[8,3.8,3.8], 'reveal-pulse':[10,10,5],
  'root-eruption':[8,2.5,4.4],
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
  private readonly castMaterials=new Map<RuneId,THREE.MeshBasicMaterial>();
  private readonly castGeometry=new THREE.PlaneGeometry(3.2,3.2);
  private castCircles:{mesh:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>;elapsed:number}[]=[];
  private runeTextures=new Map<RuneId,THREE.CanvasTexture>();
  private castRunes:{sprite:THREE.Sprite;origin:THREE.Vector3;side:number;elapsed:number;light:boolean}[]=[];
  private orb=this.card('light-orb');
  private shield=this.card('leaf-shield');
  private lamp=new THREE.PointLight('#92e7e1',9,14,1.5);
  private bridge=new THREE.Group();
  private branchGeometry=new THREE.CylinderGeometry(.15,.22,1,5);
  private branchMaterial=new THREE.MeshLambertMaterial({color:'#918069'});
  private bridgeKey='';
  private time=0;
  private orbSpawn=1;
  private readonly cameraRight=new THREE.Vector3();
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
    if(id==='root-eruption'){
      // All eight cells put the root foot at row 59 of the 64 px strip.
      mesh.geometry.translate(0,(59.5/64-.5)*strips[id][2],0);
    }
    mesh.position.set(p.x,p.y+height,p.z);
    this.bursts.push({id,mesh,elapsed:0,duration,reverse});
  }
  private castCircle(id:RuneId,p:Point){
    let material=this.castMaterials.get(id);
    if(!material){
      const canvas=document.createElement('canvas');
      canvas.width=128;canvas.height=64;
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      ctx.translate(64,32);
      ctx.scale(1,.5);
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.strokeStyle=RUNES[id].color;
      for(const [radius,width] of [[55,2],[39,2],[34,1]]){
        ctx.lineWidth=width;
        ctx.beginPath();
        ctx.arc(0,0,radius,0,2*Math.PI);
        ctx.stroke();
      }
      ctx.fillStyle='#e8ffff';
      ctx.font='bold 12px sans-serif';
      Object.values(RUNES).forEach(({glyph},i)=>{
        const angle=i*Math.PI/4;
        ctx.fillText(glyph,47*Math.cos(angle),47*Math.sin(angle));
      });
      ctx.font='bold 28px sans-serif';
      ctx.fillStyle=RUNES[id].color;
      ctx.fillText(RUNES[id].glyph,0,0);
      const map=new THREE.CanvasTexture(canvas);
      map.colorSpace=THREE.SRGBColorSpace;
      map.minFilter=map.magFilter=THREE.NearestFilter;
      map.generateMipmaps=false;
      material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
      this.castMaterials.set(id,material);
    }
    const mesh=new THREE.Mesh(this.castGeometry,material.clone());
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set(p.x,p.y+.085,p.z);
    this.root.add(mesh);
    this.castCircles.push({mesh,elapsed:0});
  }
  private showCastRunes(ids:readonly RuneId[],p:Point,light:boolean){
    ids.forEach((id,index)=>{
      let map=this.runeTextures.get(id);
      if(!map){
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=48;
        const ctx=canvas.getContext('2d');
        if(!ctx)return;
        ctx.font='bold 32px sans-serif';
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.strokeStyle='#173232';
        ctx.lineWidth=4;
        ctx.strokeText(RUNES[id].glyph,24,24);
        ctx.fillStyle=RUNES[id].color;
        ctx.fillText(RUNES[id].glyph,24,24);
        map=new THREE.CanvasTexture(canvas);
        map.colorSpace=THREE.SRGBColorSpace;
        map.minFilter=map.magFilter=THREE.NearestFilter;
        map.generateMipmaps=false;
        this.runeTextures.set(id,map);
      }
      const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false}));
      sprite.scale.setScalar(.85);
      this.root.add(sprite);
      this.castRunes.push({sprite,origin:new THREE.Vector3(p.x,p.y,p.z),side:index-(ids.length-1)/2,elapsed:0,light});
    });
  }
  arrival(p:Point){this.burst('gate',p,1.9,1,true);}
  departure(p:Point){this.burst('gate',p,1.9,1);}
  update(g:AdventureSession,p:THREE.Vector3,camera:THREE.Camera,dt:number){
    this.time+=dt;
    const spellEvents=g.chapter.spellEvents.splice(0);
    if(spellEvents.some(e=>e.id==='light'))this.orbSpawn=0;
    this.orbSpawn=Math.min(1,this.orbSpawn+dt/.6);
    const forming=THREE.MathUtils.smoothstep(this.orbSpawn,.25,1);
    this.orb.visible=this.lamp.visible=g.magic.hasBuff('light');
    this.orb.scale.setScalar(.08+.92*forming);
    this.lamp.intensity=9*forming;
    this.orb.position.set(p.x+.65,p.y+1.9+Math.sin(this.time*3)*.12,p.z);
    this.lamp.position.copy(this.orb.position);
    if(this.shield.visible&&!g.magic.hasBuff('shield'))this.burst('shield-break',p,.85,.35);
    this.shield.visible=g.magic.hasBuff('shield');
    this.shield.position.set(p.x,p.y+.85,p.z);
    camera.getWorldQuaternion(this.orb.quaternion);camera.getWorldQuaternion(this.shield.quaternion);
    this.frame(this.orb,'light-orb',this.orbSpawn<1?Math.floor(this.orbSpawn*6):Math.floor(this.time*8)%6);
    this.frame(this.shield,'leaf-shield',Math.floor(this.time*10)%8);
    for(const e of spellEvents){
      const runes=SPELLS[e.id].runes;
      this.showCastRunes(runes,e.from,e.id==='light');
      this.castCircle(runes[0],e.from);
      if(e.id==='gate'){this.arrival(p);continue;}
      if(e.id==='grow')this.burst('grow-burst',e.target,1,.8);
      if(e.id==='bind')this.burst('root-bind',e.target,1.15,2);
      if(e.id==='sight'){this.burst('reveal-pulse',e.from,.25,.9);this.burst('eye-glyph',e.from,2.3,.8);}
    }
    for(let i=this.castCircles.length-1;i>=0;i--){
      const circle=this.castCircles[i];
      circle.elapsed+=dt;
      const frame=Math.floor(circle.elapsed*12);
      if(frame>=8){
        circle.mesh.removeFromParent();
        circle.mesh.material.dispose();
        this.castCircles.splice(i,1);
        continue;
      }
      circle.mesh.scale.setScalar([.08,.45,.72,.92,1,1,1,1][frame]);
      circle.mesh.rotation.z=Math.max(0,frame-4)*Math.PI/12;
      circle.mesh.material.opacity=[.36,.48,.66,.76,.93,.96,1,.5][frame];
    }
    if(this.castRunes.length)this.cameraRight.setFromMatrixColumn(camera.matrixWorld,0).normalize();
    for(let i=this.castRunes.length-1;i>=0;i--){
      const rune=this.castRunes[i];
      rune.elapsed+=dt;
      const progress=rune.elapsed/.85;
      if(progress>=1){
        rune.sprite.removeFromParent();
        rune.sprite.material.dispose();
        this.castRunes.splice(i,1);
        continue;
      }
      const converge=rune.light?THREE.MathUtils.smoothstep(progress,.22,.73):0;
      rune.sprite.position.copy(rune.origin).addScaledVector(this.cameraRight,rune.side*(.7+progress*.55)*(1-converge));
      rune.sprite.position.y+=1.7+progress*1.4*(1-converge);
      if(rune.light)rune.sprite.position.lerp(this.orb.position,converge);
      rune.sprite.material.opacity=1-THREE.MathUtils.smoothstep(progress,.45,rune.light?.74:1);
    }
    for(const {id,at} of g.chapter.effects.splice(0)){
      if(id==='bolt-impact')this.burst(id,at,0,.45);
      else if(id==='root-eruption')this.burst(id,at,.035,8/14);
      else if(id==='purify')this.burst(id,at,1.25,1);
      else if(id==='pillar-light')this.burst('puzzle-success',at,1.12,1);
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
    this.castGeometry.dispose();
    for(const {mesh} of this.castCircles)mesh.material.dispose();
    for(const material of this.castMaterials.values()){material.map?.dispose();material.dispose();}
    for(const {sprite} of this.castRunes)sprite.material.dispose();
    for(const map of this.runeTextures.values())map.dispose();
    for(const mesh of [this.orb,this.shield,...this.bursts.map(b=>b.mesh)])mesh.geometry.dispose();
    for(const mat of this.materials.values()){mat.map?.dispose();mat.dispose();}
    this.branchGeometry.dispose();this.branchMaterial.dispose();this.root.removeFromParent();
  }
}
