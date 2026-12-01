import {DOCK_HALF_WIDTH,dockContains,findVillageDock,type VillageDock} from './village-dock.ts';
import {beaconPulse} from './handcrafted-sites.ts';
import {villageFrame} from './village-art.ts';
import {npcSchedule}from './npc-schedule.ts';
import {buildPavers,buildFence,type LampPoint} from './base-dressing-view.ts';
import {FarmView} from './farm-view.ts';
import type {FarmPlot} from './farming.ts';
import {animateStationSprite} from './station-visual.ts';
import {NavigationJobs,type NavPoint}from './navigation.ts';
import * as THREE from 'three';
import {generateTown,generateTownLegacy,type TownSite} from './settlement-layout.ts';
import {redrawnProp,sharedAvatarFrame,chapterActorFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import {InteriorWorld} from './interior.ts';
import {HOUSES} from './homestead.ts';
import type {TerrainField} from './terrain.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import type {Collider} from './props.ts';
export interface TownNpc{id:string;name:string;role:'merchant'|'smith'|'elder'|'guard';x:number;y:number;z:number;town:string}
interface Door extends Point{id:string;dx:number;dz:number;tier:1|2|3}
/** Exterior streaming and one active interior. House state survives all scene changes. */
export class RealmWorld {
 readonly lamps:LampPoint[]=[];readonly wells:{x:number;y:number;z:number}[]=[];private dressingColliders:Collider[]=[];private townFarm=new FarmView();private gardens:FarmPlot[]=[];private artTime=0;
 readonly root=new THREE.Group();readonly roomRoot=new THREE.Group();private room:InteriorWorld|null=null;private roomId='';
 private navigation=new NavigationJobs();private signature='';private doors:Door[]=[];npcs:TownNpc[]=[];private npcViews:THREE.Mesh[]=[];private sites:TownSite[]=[];private motion=new Map<string,{key:string;route:NavPoint[];work:NavPoint;home:NavPoint;phase:number;heading:number}>();
 private readonly dock:VillageDock|null;
 dockHeight(x:number,z:number,base:number){
   if(this.dock&&dockContains(this.dock,x,z))return Math.max(base,this.dock.deck);
 }
 constructor(private field:TerrainField,private session:AdventureSession,private naturalColliders:()=>Collider[]=()=>[]){this.sites=this.candidates(session.position[0],session.position[1]);const origin=field.towns.around(-80,0).find(s=>s.id==='town:origin');
 this.dock=origin&&field.townEligible(origin)?findVillageDock(field,origin):null;
 this.syncRoom();}
 get terrain(){return this.room?.terrain??this.field;}get roomColliders(){return this.room?.colliders??[];}
 private candidates(x:number,z:number){return this.field.towns.around(x,z).filter(s=>this.field.townEligible(s)&&Math.hypot(s.x-x,s.z-z)<180);}
 clearAt(x:number,z:number){return !!this.dock&&(dockContains(this.dock,x,z,true)||Math.hypot(x-this.dock.x,z-this.dock.z)<13)|| this.field.towns.around(x,z).some(s=>this.field.townEligible(s)&&Math.hypot(x-s.x,z-s.z)<s.radius)||this.session.realm.owned.some(h=>Math.hypot(h.x-x,h.z-z)<7);}
 private villageMaps=new Map<string,THREE.Texture>();
 private villageSigns:{kind:'board'|'stele';p:Point}[]=[];
 nearbySign(p:Point){
   if(this.session.indoors||this.session.caveActive)return;
   return this.villageSigns.find(s=>Math.hypot(s.p.x-p.x,s.p.z-p.z)<2.4)?.kind;
 }
 private villageArt(id:string,p:Point,width:number){
   let map=this.villageMaps.get(id);
   if(!map){map=new THREE.TextureLoader().load('/openworld-art/v39/ben-lau-'+id+'.png');map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;this.villageMaps.set(id,map);}
   const height=id.startsWith('gate-p2')?width*.75:width;
   const geo=new THREE.PlaneGeometry(width,height);geo.translate(0,height*(.88-.5),0);
   const material=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.15});
   const mesh=new THREE.Mesh(geo,material);mesh.position.set(p.x,p.y,p.z);mesh.userData.billboard=true;this.root.add(mesh);return mesh;
 }
 private buildDock(d:VillageDock){
   const group=new THREE.Group();
   group.position.set(d.x,d.deck,d.z);
   group.rotation.y=Math.atan2(d.dx,d.dz);
   this.root.add(group);
   const wood=(x:number,y:number,z:number,w:number,h:number,l:number,color:string)=>{
     const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshLambertMaterial({color}));
     mesh.position.set(x,y,z);group.add(mesh);
   };
   for(const side of [-1,1]){
     const along=d.length-.9,across=side*(DOCK_HALF_WIDTH+1.15);
     const x=d.x+d.dx*along+d.dz*across,z=d.z+d.dz*along-d.dx*across;
     const water=this.field.waterLevelAt(x,z);
     if(this.field.groundHeightAt(x,z)>water-.15)continue;
     this.villageArt('woven-boat-p2',{x,y:water+.08,z},4.1);
     const tether=new THREE.Line(new THREE.BufferGeometry().setFromPoints([
       new THREE.Vector3(side*(DOCK_HALF_WIDTH-.2),.23,along),
       new THREE.Vector3(across,water-d.deck+.18,along)
     ]),new THREE.LineBasicMaterial({color:'#ad935f'}));
     group.add(tether);
     break;
   }
   const count=Math.ceil(d.length/.55),step=d.length/count;
   const colors=['#ad8053','#986c46','#bc915e','#a67c50'];
   for(let i=0;i<count;i++)wood(0,-.09,(i+.5)*step,2*DOCK_HALF_WIDTH,.18,step-.025,colors[(i*7)%4]);
   for(const side of [-1,1]){
     const x=side*(DOCK_HALF_WIDTH-.2);
     wood(x,-.24,d.length/2,.21,.28,d.length,'#624733');
     for(const z of [.35,d.length/2,d.length-.35]){
       const px=d.x+d.dx*z+d.dz*x,pz=d.z+d.dz*z-d.dx*x;
       const bottom=Math.min(this.field.groundHeightAt(px,pz)-d.deck-.2,-.3);
       wood(x,(.25+bottom)/2,z,.24,.25-bottom,.24,'#a29259');
       wood(x,.15,z,.28,.10,.28,'#756039');
     }
     let planted=0;
     for(let i=0;i<24&&planted<3;i++){
       const across=side*(2.7+(i%4)*1.4),along=-2+Math.floor(i/4)*1.5;
       const x=d.x+d.dx*along+d.dz*across,z=d.z+d.dz*along-d.dx*across;
       const ground=this.field.groundHeightAt(x,z),water=this.field.waterLevelAt(x,z);
       if(ground<water-1||ground>water+.65)continue;
       const reeds=this.villageArt('river-reeds',{x,y:ground,z},2.5+(i%3)*.35);
       reeds.scale.x=i%2?-1:1;planted++;
     }
   }
 }
 private clear(){this.villageSigns=[];this.navigation.clear();this.townFarm.dispose();this.townFarm=new FarmView();this.gardens=[];this.lamps.length=0;this.wells.length=0;this.dressingColliders=[];this.root.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line){o.geometry.dispose();(o.material as THREE.Material).dispose();}});this.root.clear();this.root.add(this.townFarm.root);this.npcViews=[];this.motion.clear();this.doors=[];this.npcs=[];}
 private sprite(id:string,p:Point,size:number){const art=redrawnProp(id);if(!art)return;const g=new THREE.PlaneGeometry(size,size);g.translate(0,size/2,0);const m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.position.set(p.x,p.y,p.z);m.layers.set(1);m.userData.billboard=true;this.root.add(m);return m;}
 private house(id:string,p:Point,tier:1|2|3,label:string,dx=0,dz=1){const h=this.session.realm.ensureHouse(id,p,tier,label);p={x:h.x,y:h.y,z:h.z};tier=h.home.tier;const scale=HOUSES[tier].scale;this.sprite('house_'+HOUSES[tier].blueprint,p,6.8*scale);this.doors.push({...p,id,tier,dx:dx*(2.4*scale),dz:dz*(2.4*scale)});const step=new THREE.Mesh(new THREE.BoxGeometry(dx?1.2:2,.06,dz?1.2:2),new THREE.MeshStandardMaterial({color:'#d4bd88'}));step.position.set(p.x+dx*2.8*scale,p.y+.05,p.z+dz*2.8*scale);this.root.add(step);}
 syncRoom(){const id=this.session.realm.current??'';if(id!==this.roomId){this.room?.dispose();this.room=null;this.roomId=id;if(id&&this.session.realm.activeHome){this.room=new InteriorWorld(this.field.preset,this.session.activeHomestead);this.roomRoot.add(this.room.root);}}this.room?.sync();this.roomRoot.visible=!!id;}
 sync(p:Point,camera:THREE.Camera,dt:number){this.syncRoom();this.room?.faceCamera(camera);this.root.visible=!this.session.indoors&&!this.session.caveActive;if(!this.root.visible)return;
  this.sites=this.candidates(p.x,p.z);const signature=Number(this.session.story.sideDone.has('side:hunter_lost'))+';'+this.sites.map(s=>s.id).join('|')+';'+[...this.session.realm.houses.values()].filter(h=>h.owned&&Math.hypot(h.x-p.x,h.z-p.z)<180).map(h=>h.id+':'+h.home.tier).join('|')+';'+this.session.realm.residents.map(r=>r.id+':'+r.role).join('|');
  if(signature!==this.signature){this.signature=signature;this.clear();const placed=new Set<string>();
   for(const site of this.sites){const legacy=this.field.preset.generationVersion!==2||(this.session.realm.townLayouts[site.id]??(site.id==='town:origin'||[...this.session.realm.houses.keys()].some(id=>id.startsWith(site.id+':'))?1:2))===1;this.session.realm.townLayouts[site.id]=legacy?1:2;const plan=legacy?generateTownLegacy(site.seed):generateTown(site.seed),at=(gx:number,gz:number)=>({x:site.x+(gx-5.5)*4,y:this.field.heightAt(site.x,site.z)+.03,z:site.z+(gz-5.5)*4});
    const roadCells:{x:number;y:number;z:number}[]=[];for(let i=0;i<plan.cells.length;i++){const cell=plan.cells[i],pos=at(i%plan.size,Math.floor(i/plan.size));if(cell==='road')for(const a of [-1.4,-.45,.5,1.45])for(const b of [-1.4,-.45,.5,1.45])roadCells.push({...pos,x:pos.x+a,z:pos.z+b});if(cell==='garden'&&i%3===0){for(const a of [-1,1])for(const b of [-1,1])this.gardens.push({id:site.id+':garden:'+i+':'+a+':'+b,x:pos.x+a,y:pos.y,z:pos.z+b,seed:i%2?'wheat_seed':'berry_seed',growth:(i%3)*.5,water:.8,cycle:0});const fence=buildFence(10);fence.position.set(pos.x,pos.y,pos.z-2);this.root.add(fence);this.dressingColliders.push({x:pos.x,z:pos.z-2,radius:.7});}}
    this.root.add(buildPavers(roadCells,site.seed));
    for(const b of plan.buildings){const id=site.id+':'+b.id;this.house(id,at(b.gx,b.gz),b.tier,b.role==='hall'?'Nhà hội quán':'Nhà cư dân',b.facing[0],b.facing[1]);placed.add(id);}
    const market=at(plan.market.gx,plan.market.gz);this.sprite('furn_workbench',market,2.8);const forge=this.sprite('furn_forge',{...market,x:market.x+2,z:market.z-3},2.7);if(forge)forge.userData.townForge=true;
    const dressing=[['furn_anvil',-1,-3,1.5],['furn_barrel',-3,-1,1.4],['furn_well',4,1,2.1],['furn_windmill',-5,-5,4.3]] as const;for(const [kind,dx,dz,size]of dressing){const pos={...market,x:market.x+dx,z:market.z+dz};if(!this.doors.some(d=>Math.hypot(d.x-pos.x,d.z-pos.z)<3.5)){this.sprite(kind,pos,size);if(kind==="furn_well")this.wells.push(pos);this.dressingColliders.push({x:pos.x,z:pos.z,radius:kind==='furn_windmill'?1.3:.6});}}
    if(site.id==='town:origin'){
      if(this.dock)this.buildDock(this.dock);
      const gate=at(11,6);
      gate.y=this.field.heightAt(gate.x,gate.z)+.03;
      this.villageArt('gate-p2',gate,8.2);
      const light=this.villageArt('gate-p2-glow',gate,8.2);
      light.material.blending=THREE.AdditiveBlending;light.material.depthWrite=false;light.renderOrder=2;
      light.userData.beaconLight=true;
      const reserved:Point[]=[market,...this.dressingColliders.map(c=>({...c,y:0}))];
      const spaces=plan.cells.flatMap((cell,i)=>cell==='empty'?[at(i%plan.size,Math.floor(i/plan.size))]:[]);
      for(const [id,size,x,z] of [['notice-board',3.8,market.x,market.z],['stele',3.5,site.x,site.z],['fish-rack',4.6,market.x-7,market.z+7]] as const){
        const pos=spaces.filter(q=>!reserved.some(r=>Math.hypot(r.x-q.x,r.z-q.z)<3)&&!this.doors.some(d=>Math.hypot(d.x-q.x,d.z-q.z)<4||Math.hypot(d.x+d.dx-q.x,d.z+d.dz-q.z)<3))
          .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
        if(!pos)continue;
        pos.y=this.field.heightAt(pos.x,pos.z)+.03;
        this.villageArt(id==='fish-rack'?'fish-rack-p2':id,pos,size);reserved.push(pos);
        this.dressingColliders.push({x:pos.x,z:pos.z,radius:.55});
        if(id!=='fish-rack')this.villageSigns.push({kind:id==='stele'?'stele':'board',p:pos});
      }
    }
    let lampCount=0;for(let i=0;i<plan.cells.length&&lampCount<8;i++){if(plan.cells[i]!=='road'||i%2)continue;const pos=at(i%plan.size,Math.floor(i/plan.size));pos.x+=1.45;pos.z+=1.4;if(this.doors.some(d=>Math.hypot(d.x-pos.x,d.z-pos.z)<3.5)||this.lamps.some(l=>Math.hypot(l.x-pos.x,l.z-pos.z)<7))continue;const id=site.id+':lamp:'+lampCount++;this.lamps.push({...pos,id});if(site.id==='town:origin'){
      this.villageArt('blue-lantern-p2',pos,3);
      const glow=this.villageArt('blue-lantern-p2-glow',pos,3);
      glow.material.blending=THREE.AdditiveBlending;glow.material.depthWrite=false;glow.renderOrder=2;glow.userData.beaconLight=true;
    }else this.sprite('furn_lamp_post',pos,2.8);this.dressingColliders.push({x:pos.x,z:pos.z,radius:.22});}
    for(const [i,role] of (['merchant','smith','elder'] as const).entries()){const npc={id:site.id+':npc:'+role,name:(site.id==='town:origin'?['Bà Mơ · Thảo dược','Đồng · Thợ rèn','Già Lau']:['An · Thương nhân','Bình · Thợ rèn','Lâm · Trưởng làng'])[i],role,x:market.x+(i-1)*3,y:market.y,z:market.z+3,town:site.id};this.addNpc(npc);}
    if(site.id==='town:origin'&&this.session.story.sideDone.has('side:hunter_lost')&&!this.session.realm.residents.some(r=>r.id==='npc:hunter_khai'))this.addNpc({id:'npc:hunter_khai',name:'Khải · Thợ săn',role:'guard',x:market.x+5,y:market.y,z:market.z+6,town:site.id});
    if(site.id==='town:origin')this.addNpc({id:site.id+':npc:fisher',name:'Lão Chài · Ngư dân',role:'merchant',x:market.x-7,y:market.y,z:market.z+7,town:site.id});

   }for(const h of this.session.realm.owned)if(!placed.has(h.id)&&Math.hypot(h.x-p.x,h.z-p.z)<180)this.house(h.id,h,h.home.tier,h.label);
   for(const r of this.session.realm.residents){if(!this.npcs.some(n=>n.id===r.id)){const h=this.session.realm.owned[0]??this.session.house;if(h&&Math.hypot(h.x-p.x,h.z-p.z)<180)this.addNpc({id:r.id,name:r.name,role:r.id==='npc:hunter_khai'?'guard':r.id.endsWith('smith')?'smith':r.id.endsWith('elder')?'elder':'merchant',x:h.x+4,y:h.y,z:h.z+4,town:'resident'});}}

  }
  this.artTime+=dt;for(const m of this.root.children){if(m.userData.billboard)camera.getWorldQuaternion(m.quaternion);if(m instanceof THREE.Mesh&&m.userData.beaconLight)m.material.opacity=.65+.3*beaconPulse(this.session.survival.elapsed);if(m instanceof THREE.Mesh&&m.userData.townForge)animateStationSprite(m,this.session.survival.hour>=8&&this.session.survival.hour<18,true,this.artTime,.5);}
  for(const plot of this.gardens)plot.growth=((this.session.survival.elapsed/420+Math.abs(plot.x*.017+plot.z*.023))%1.5)/1.1;this.townFarm.update(this.gardens,camera,true,dt);
  const obstacles=[...this.colliders(),...this.naturalColliders()];const nav={heightAt:(x:number,z:number)=>this.field.heightAt(x,z),waterLevel:this.field.preset.waterLevel,blocked:(x:number,z:number,r:number)=>obstacles.some(c=>Math.hypot(x-c.x,z-c.z)<c.radius+r)};
  for(const ready of this.navigation.step()){const state=this.motion.get(ready.id);if(state?.key===ready.key)state.route=ready.route??[];}
    for(let i=0;i<this.npcViews.length;i++){const m=this.npcViews[i],n=this.npcs[i],v=this.motion.get(n.id)!;const resident=this.session.realm.residents.find(r=>r.id===n.id),h=resident?(this.session.realm.owned[0]??this.session.house):null;
   if(h){v.home={x:h.x,z:h.z+4};const offset={woodcutter:[-10,6],miner:[10,6],farmer:[6,10],guard:[0,0],artisan:[4,3]}[resident!.role];const plot=[...this.session.farm.plots.values()].find(f=>Math.hypot(f.x-h.x,f.z-h.z)<35);v.work=resident!.role==='farmer'&&plot?{x:plot.x+1.4,z:plot.z}:{x:h.x+offset[0],z:h.z+offset[1]};}
   const schedule=npcSchedule(this.session.survival.hour,v.home,v.work,resident?.role??n.role,this.session.survival.elapsed);if(v.key!==schedule.key){v.key=schedule.key;v.route=[];this.navigation.request(n.id,schedule.key,n,schedule.target,nav);}
   v.phase+=dt;while(v.route.length&&Math.hypot(v.route[0].x-n.x,v.route[0].z-n.z)<.15)v.route.shift();let walking=false;
   if(dt>0&&v.route.length){const next=v.route[0],dx=next.x-n.x,dz=next.z-n.z,d=Math.hypot(dx,dz),step=Math.min(d,1.8*dt),x=n.x+dx/d*step,z=n.z+dz/d*step;if(!nav.blocked(x,z,.3)&&Math.abs(this.field.heightAt(x,z)-this.field.heightAt(n.x,n.z))<.6){n.x=x;n.z=z;n.y=this.field.heightAt(x,z)+.03;v.heading=Math.atan2(dx,dz);walking=true;}else{v.route=[];}}
   const rest=schedule.activity==='rest'&&Math.hypot(n.x-v.home.x,n.z-v.home.z)<2;m.visible=!rest;camera.getWorldQuaternion(m.quaternion);m.position.set(n.x,n.y,n.z);const relative=v.heading-Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]),x=Math.sin(relative),z=Math.cos(relative),direction=Math.abs(x)>.6?1:z<-.3?2:0,working=!v.route.length&&Math.hypot(n.x-schedule.target.x,n.z-schedule.target.z)<2&&schedule.activity==='work'&&!!resident;const actor=n.id==='npc:hunter_khai'?'npc_hunter_khai':n.id.startsWith('town:origin:npc:')?n.role==='elder'?'npc_elder_lau':n.role==='smith'?'npc_smith_dong':n.id.endsWith(':fisher')?'npc_fisher_chai':'npc_herbalist_mo':null,art=(actor?chapterActorFrame(actor,working?'act':'walk',direction,walking||working?Math.floor(v.phase*(walking?6:3))%4:0):null)??villageFrame(n.role==='guard'?'merchant':n.role,direction,walking||working?Math.floor(v.phase*(walking?6:3))%4:0,working);if(art){const mat=m.material as THREE.MeshStandardMaterial;mat.map=art.map;mat.normalMap=art.normalMap;mat.userData.spriteNormalMap=art.normalMap;mat.color.set('#ffffff');}m.scale.x=direction===1&&x<0?-1:1;
  }

 }
 private addNpc(n:TownNpc){const art=sharedAvatarFrame('human','walk',0,0);if(!art)return;this.npcs.push(n);const geo=new THREE.PlaneGeometry(2.8,2.8);geo.translate(0,1.18,0);const mesh=new THREE.Mesh(geo,createLitSpriteMaterial(art.map,art.normalMap));mesh.layers.set(1);this.root.add(mesh);this.npcViews.push(mesh);const door=this.doors.find(d=>d.id.startsWith(n.town+':'));this.motion.set(n.id,{key:'',route:[],work:{x:n.x,z:n.z},home:door?{x:door.x+door.dx,z:door.z+door.dz}:{x:n.x,z:n.z},phase:0,heading:0});}
 nearbyNpc(p:Point){if(this.session.caveActive||this.session.indoors||this.session.survival.hour<6||this.session.survival.hour>21)return null;return this.npcs.filter(n=>Math.hypot(p.x-n.x,p.z-n.z)<4).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0]??null;}
 nearDoor(p:Point){return this.doors.filter(d=>Math.hypot(p.x-d.x-d.dx,p.z-d.z-d.dz)<4&&Math.abs(p.y-d.y)<1).sort((a,b)=>Math.hypot(p.x-a.x-a.dx,p.z-a.z-a.dz)-Math.hypot(p.x-b.x-b.dx,p.z-b.z-b.dz))[0];}
 colliders():Collider[]{return [...this.dressingColliders,...this.doors.map(d=>({x:d.x,z:d.z,radius:2.1*HOUSES[d.tier].scale}))];}
 toggle(p:Point):{x:number;z:number}|string|null{
  if(this.session.realm.active){const home=this.session.activeHomestead;if(Math.hypot(p.x,p.z-(home.layout.depth/2-1))>4)return 'Đến vạch cửa để ra ngoài.';const back=this.session.realm.leave();this.syncRoom();return back;}
  const door=this.nearDoor(p);if(!door)return null;this.session.realm.enter(door.id,p);this.session.position=[p.x,p.z];this.syncRoom();const [x,z]=this.session.activeHomestead.local;return {x,z};
 }
 dispose(){this.clear();for(const map of this.villageMaps.values())map.dispose();this.villageMaps.clear();this.townFarm.dispose();this.room?.dispose();this.root.removeFromParent();this.roomRoot.removeFromParent();}
}
