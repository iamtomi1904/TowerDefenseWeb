import {paintedFenceGeometry,paintedFenceMaterial} from './painted-fence.ts';
import {colliderGrid} from './collider-grid.ts';
import {originVillageClear} from './village-clearance.ts';
import {fitPublicVillage,originVillagePlan,VILLAGE_STYLES,ORIGIN_VILLAGE_LAMPS,ORIGIN_WINDMILL_HEIGHT,type VillageStyleId} from './origin-village-design.ts';
import {VILLAGE_SHOPS,type VillageService} from './village-commerce.ts';
import {VILLAGE_DISTRICTS} from './village-districts.ts';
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
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
import {villagerAppearance,elderAppearance} from './village-appearance.ts';
import {generateTown,generateTownLegacy,type TownSite} from './settlement-layout.ts';
import {redrawnProp,chapterActorFrame} from './sprite-assets.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import {InteriorWorld} from './interior.ts';
import {HOUSES} from './homestead.ts';
import type {TerrainField} from './terrain.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import type {Collider} from './props.ts';
export interface TownNpc{id:string;name:string;role:'merchant'|'smith'|'elder'|'guard';x:number;y:number;z:number;town:string;service?:VillageService}
interface Door extends Point{id:string;dx:number;dz:number;tier:1|2|3}
/** Exterior streaming and one active interior. House state survives all scene changes. */
export class RealmWorld {
 private livestock:{mesh:THREE.Mesh;centre:Point;radius:number;phase:number}[]=[];
 readonly lamps:LampPoint[]=[];readonly wells:{x:number;y:number;z:number}[]=[];private dressingColliders:Collider[]=[];private townFarm=new FarmView();private gardens:FarmPlot[]=[];private artTime=0;
 readonly root=new THREE.Group();readonly roomRoot=new THREE.Group();private room:InteriorWorld|null=null;private roomId='';
 private wasActing=false;private reactions=new Map<string,number>();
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
 clearAt(x:number,z:number){return this.field.preset.chapterOne&&this.field.preset.generationVersion===2&&originVillageClear(x,z,this.field.seed)||!!this.dock&&(dockContains(this.dock,x,z,true)||Math.hypot(x-this.dock.x,z-this.dock.z)<13)|| this.field.towns.around(x,z).some(s=>this.field.townEligible(s)&&Math.hypot(x-s.x,z-s.z)<s.radius)||this.session.realm.owned.some(h=>Math.hypot(h.x-x,h.z-z)<7);}
 private villageMaps=new Map<string,THREE.Texture>();
 private villageActivities(site:TownSite,fences:{p:Point;rotation:number;length:number}[],road:Point[]){
  const at=(x:number,z:number):Point=>({x:site.x+x,y:this.field.heightAt(site.x+x,site.z+z)+.03,z:site.z+z});
  for(const d of VILLAGE_DISTRICTS.filter(d=>Math.hypot(d.x,d.z)>42)){
   const p=at(d.x,d.z),r=d.radius;
   const land=(q:Point)=>q.y>this.field.waterLevelAt(q.x,q.z)+.2&&this.field.slopeAt(q.x,q.z)<.85;
   // The gates stay open. Do not invent water, change terrain, or plant crops below it.
   for(const side of [-1,1])fences.push({p:at(d.x+side*r,d.z),rotation:Math.PI/2,length:r*2});
   fences.push({p:at(d.x,d.z-r),rotation:0,length:r*2});for(const side of [-1,1])fences.push({p:at(d.x+side*(r+1.3)/2,d.z+r),rotation:0,length:r-1.3});
   const distance=Math.hypot(d.x,d.z);for(let n=18;n<distance-r;n++)for(const width of [-.5,.5])road.push(at(d.x/distance*n+d.z/distance*width,d.z/distance*n-d.x/distance*width));
   if(d.kind==='farm'){
    for(let x=-5;x<=5;x+=2)for(let z=-4;z<=4;z+=2){const q=at(d.x+x,d.z+z);if(land(q))this.gardens.push({id:site.id+':'+d.id+':'+x+':'+z,...q,seed:d.id==='grain'?'wheat_seed':'berry_seed',growth:(x+z+12)%3*.4,water:.8,cycle:0});}
    if(d.id==='grain'){this.sprite('village_granary',at(d.x,d.z-11),7.5);this.sprite('prop_hay_bale',at(d.x+6,d.z-8),2.6);}
    else this.sprite('furn_barrel',at(d.x+6,d.z+5),1.5);
   }else if(d.kind==='orchard'){
    for(let x=-4;x<=4;x+=4)for(let z=-4;z<=4;z+=4){const q=at(d.x+x,d.z+z);if(land(q))this.sprite('nature_fruit_tree',q,4.6);}
    this.sprite('prop_barrel_crate_stack',at(d.x+6,d.z),2);
   }else if(d.kind==='pen'){
    const poultry=d.id==='poultry';this.sprite(poultry?'village_coop':'house_hut',at(d.x,d.z-4),poultry?5.4:6.2);this.sprite('prop_hay_bale',at(d.x-5,d.z-3),2);
    this.sprite('village_water_trough',at(d.x+4,d.z+3),4.2);
    for(let i=0;i<(poultry?7+this.session.realm.livestock.chicken:4+this.session.realm.livestock.pig);i++){const q=at(d.x+(i%4-1.5)*1.5,d.z-1+Math.floor(i/4)*.8);if(!land(q))continue;const mesh=this.sprite(poultry?'village_chicken':'village_pig',q,poultry?1.25:2.2);if(mesh)this.livestock.push({mesh,centre:q,radius:poultry?.75:.5,phase:i*1.73});}
   }else if(d.kind==='public'){
    this.root.add(buildPavers(Array.from({length:49},(_,i)=>at(d.x+(i%7-3),d.z+(Math.floor(i/7)-3))),site.seed+71));
    for(const side of [-1,1]){this.sprite('village_bench',at(d.x+side*5,d.z),2.4);this.sprite('furn_lamp_post',at(d.x+side*5,d.z-4),2.8);}
    this.sprite('village_pavilion',p,10);
   }
  }
 }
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
 private navigationTerrain:Collider[]|undefined;
 private navigationBlocked:ReturnType<typeof colliderGrid>|undefined;
 private clear(){this.navigationTerrain=undefined;this.livestock=[];this.villageSigns=[];this.navigation.clear();this.townFarm.dispose();this.townFarm=new FarmView();this.gardens=[];this.lamps.length=0;this.wells.length=0;this.dressingColliders=[];this.root.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();if(o instanceof THREE.Mesh||o instanceof THREE.Line){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];for(const material of materials){for(const texture of material.userData.ownedFenceTextures??[])texture.dispose();material.dispose();}}});this.root.clear();this.root.add(this.townFarm.root);this.npcViews=[];this.motion.clear();this.doors=[];this.npcs=[];}
 private sprite(id:string,p:Point,size:number,roofColor?:string){
   const art=redrawnProp(id);if(!art)return;const entry=ORIGIN_LIFE_ART[id],height=entry?size*entry.height/entry.width:size,g=new THREE.PlaneGeometry(size,height);g.translate(0,((entry?.foot??1)-.5)*height,0);const m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.position.set(p.x,p.y,p.z);m.layers.set(1);m.userData.billboard=true;m.userData.artId=id;if(entry)(m.material as THREE.MeshStandardMaterial).userData.spritePixelGrid=new THREE.Vector2(entry.width,entry.height);this.root.add(m);return m;}
 private house(id:string,p:Point,tier:1|2|3,label:string,dx=0,dz=1,style?:VillageStyleId,width?:number,mirror=false){
  const h=this.session.realm.ensureHouse(id,p,tier,label);
  p={x:h.x,y:h.y,z:h.z};tier=h.home.tier;
  const size=width??6.8*HOUSES[tier].scale;
  const mesh=this.sprite('house_'+HOUSES[tier].blueprint,p,size,style?VILLAGE_STYLES[style].roof:undefined);
  const angle=Math.atan2(dx,dz);
  if(mesh){
   mesh.rotation.y=angle;
   if(style){if(mirror)mesh.scale.x=-1;mesh.userData.villageStyle=style;}
  }
  const offset=size*.285+.43;
  const door={...p,id,tier,dx:dx*offset,dz:dz*offset};
  door.y=this.field.heightAt(p.x+door.dx,p.z+door.dz)+.03;
  this.doors.push(door);
  const step=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.2,size*.16),.12,.8),new THREE.MeshStandardMaterial({color:'#d4bd88'}));
  step.position.set(p.x+door.dx,door.y+.05,p.z+door.dz);
  step.rotation.y=angle;this.root.add(step);
 }
 private originVillage(site:TownSite,placed:Set<string>){
  const at=(x:number,z:number):Point=>({x:site.x+x,y:this.field.heightAt(site.x+x,site.z+z)+.03,z:site.z+z}),baseYards=originVillagePlan(site.seed),legacy=generateTownLegacy(site.seed).buildings;
  const publicIds=baseYards.map((yard,i)=>site.id+':'+(legacy[i]?.id??yard.id)),locked=[...this.session.realm.houses.values()].filter(h=>(h.owned||h.id===this.session.realm.current)&&Math.hypot(h.x-site.x,h.z-site.z)<90).map(h=>({id:h.id,x:h.x-site.x,z:h.z-site.z,width:6.8*HOUSES[h.home.tier].scale}));
  const fitted=fitPublicVillage(baseYards.map((yard,i)=>({...yard,id:publicIds[i]})),locked),yards=baseYards.map((yard,i)=>({...yard,x:fitted[i].x,z:fitted[i].z,dx:-fitted[i].x/(Math.hypot(fitted[i].x,fitted[i].z)||1),dz:-fitted[i].z/(Math.hypot(fitted[i].x,fitted[i].z)||1)}));
  const road:{x:number;y:number;z:number}[]=[],fences:{p:Point;rotation:number;length:number}[]=[];
  const inYard=(x:number,z:number)=>yards.some(yard=>{
   const localX=x-yard.x,localZ=z-yard.z;
   return Math.abs(localX*yard.dz-localZ*yard.dx)<yard.yard*.5&&Math.abs(localX*yard.dx+localZ*yard.dz)<yard.yard*.5;
  });
  for(let x=-44;x<=44;x++)for(let z=-44;z<=44;z++){
   const d=Math.hypot(x,z);
   if((d<7||Math.abs(x)<2||Math.abs(z)<2||Math.abs(d-18)<.85||Math.abs(d-32)<.85)&&!inYard(x,z))road.push(at(x,z));
  }
  this.session.realm.townLayouts[site.id]=3;
  for(const [i,yard]of yards.entries()){
   const id=site.id+':'+(legacy[i]?.id??yard.id),style=VILLAGE_STYLES[yard.style],point=at(yard.x,yard.z),old=this.session.realm.houses.get(id);
   // Relocate only public exteriors. Owned houses and the currently occupied room keep all coordinates/state.
   this.session.realm.updatePublicExterior(id,point,style.tier);
   this.house(id,point,style.tier,style.label,yard.dx,yard.dz,yard.style,old?.owned?undefined:yard.width,yard.mirror);placed.add(id);
   const h=this.session.realm.houses.get(id)!,r=yard.yard/2,angle=Math.atan2(yard.dx,yard.dz),pointAt=(a:number,b:number)=>at(h.x-site.x+a,h.z-site.z+b);
   const fenceAt=(a:number,b:number)=>pointAt(a*Math.cos(angle)+b*Math.sin(angle),-a*Math.sin(angle)+b*Math.cos(angle));
   for(const side of [-1,1])fences.push({p:fenceAt(side*r,0),rotation:angle+Math.PI/2,length:yard.yard});
   fences.push({p:fenceAt(0,-r),rotation:angle,length:yard.yard});
   for(const side of [-1,1])fences.push({p:fenceAt(side*(r+1.3)/2,r),rotation:angle,length:r-1.3});
   for(let n=0;n<5;n++){
    const p=fenceAt((n-2)*1.1,-r+1);this.gardens.push({id:id+':garden:'+n,...p,seed:(i+n)%2?'berry_seed':'wheat_seed',growth:(n%3)*.4,water:.8,cycle:0});
   }
   this.sprite(i%3?'nature_rose':'nature_mint',fenceAt(r-1.1,r-1.2),1.4);
   if(i%4===0)this.sprite('nature_fruit_tree',fenceAt(-r+1,-r+1),4);
   if(yard.style==='H'){const pole=new THREE.Mesh(new THREE.BoxGeometry(.14,5,.14),new THREE.MeshStandardMaterial({color:'#906747'}));pole.position.set(h.x,h.y+7,h.z);this.root.add(pole);const flag=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),new THREE.MeshStandardMaterial({color:'#7fb3d9',side:THREE.DoubleSide}));flag.position.set(h.x+1.2,h.y+8.7,h.z);this.root.add(flag);}
   // Each row of homes connects to its own road so the outer paths do not cut across inner yards.
   const doorway=this.doors.at(-1)!;
   const distance=Math.hypot(yard.x,yard.z);
   const end=Math.max(r+.5,distance-(distance>33?32:18));
   for(let n=Math.hypot(doorway.dx,doorway.dz)+.3;n<=end;n+=1)for(const side of [-.5,.5])
    road.push(fenceAt(side,n));
  }
  this.villageActivities(site,fences,road);
  // Vertical painted panels retain world direction and depth, with one draw call for every yard.
  const geo=paintedFenceGeometry(1,1);
  const mat=paintedFenceMaterial();
  const panelCount=fences.reduce((sum,f)=>sum+Math.max(1,Math.ceil(f.length/2.6)),0);
  const batch=new THREE.InstancedMesh(geo,mat,panelCount),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),pos=new THREE.Vector3(),scale=new THREE.Vector3();let n=0;
  batch.layers.set(1);
  for(const f of fences){const count=Math.max(1,Math.ceil(f.length/2.6)),width=f.length/count;
   for(let k=0;k<count;k++){const t=((k+.5)/count-.5)*f.length,x=f.p.x+Math.cos(f.rotation)*t,z=f.p.z-Math.sin(f.rotation)*t,y=this.field.heightAt(x,z);
    q.setFromAxisAngle(new THREE.Vector3(0,1,0),f.rotation);batch.setMatrixAt(n++,matrix.compose(pos.set(x,y,z),q,scale.set(width,1.4,1)));
   }
  }
  const roadTiles=[...new Map(road.map(point=>[`${Math.round(point.x*2)},${Math.round(point.z*2)}`,point])).values()];
  batch.count=n;batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();this.root.add(batch);this.root.add(buildPavers(roadTiles,site.seed));
  const market=at(0,0);this.sprite('furn_well',market,3);this.wells.push(market);
  for(const [id,x,z,size]of [['prop_market_stall',-5,-4,4.8],['furn_forge',5,-4,2.8],['furn_anvil',7,-4,1.5],['furn_workbench',5,-7,2.8],['prop_hay_bale',8,4,2.4],['prop_windmill',-10,-9,ORIGIN_WINDMILL_HEIGHT]] as const){const p=at(x,z),m=this.sprite(id,p,size);if(m&&id==='furn_forge')m.userData.townForge=true;this.dressingColliders.push({...p,radius:id==='prop_windmill'?size*.24:.65});}
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3,p=at(Math.cos(a)*32,Math.sin(a)*32);this.sprite('furn_well',p,1.8);this.wells.push(p);}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;this.sprite(i%2?'nature_fruit_tree':'nature_rose',at(Math.cos(a)*55,Math.sin(a)*55),i%2?5.5:2.1);}
  for(const [i,p]of ORIGIN_VILLAGE_LAMPS.entries()){const point=at(p.x,p.z);this.lamps.push({...point,id:site.id+':lamp:'+i});this.villageArt('blue-lantern-p2',point,3);const glow=this.villageArt('blue-lantern-p2-glow',point,3);glow.material.blending=THREE.AdditiveBlending;glow.material.depthWrite=false;glow.userData.beaconLight=true;}
  for(const [kind,x,z]of [['notice-board',-5,5],['stele',5,5],['fish-rack-p2',-10,7]] as const){const p=at(x,z);this.villageArt(kind,p,kind==='fish-rack-p2'?4.6:3.5);if(kind!=='fish-rack-p2')this.villageSigns.push({kind:kind==='stele'?'stele':'board',p});}
  this.villageArt('gate-p2',at(44,0),8.2);
  // The market is a 32×26u district, larger than every residence (maximum 17u).
  this.sprite('village_market',at(0,82),27);
  const marketRoad:Point[]=[];for(let z=44;z<=96;z++)for(let x=-2;x<=2;x++)marketRoad.push(at(x,z));for(let x=-16;x<=16;x++)for(let z=70;z<=96;z++)marketRoad.push(at(x,z));this.root.add(buildPavers(marketRoad,site.seed+89));
  this.sprite('village_pharmacy',at(-52,20),10);this.sprite('furn_pottery_bench',at(-48,23),2.1);this.sprite('village_granary',at(-52,-29),8);
  for(const shop of VILLAGE_SHOPS){if(Math.abs(shop.z-82)<=10&&Math.abs(shop.x)===10)this.sprite('prop_market_stall',at(shop.x,shop.z),5.2);this.addNpc({id:site.id+':service:'+shop.service,name:shop.name,role:'merchant',...at(shop.x,shop.z+2),town:site.id,service:shop.service});}
  for(const [i,z]of [58,70,82,94].entries())for(const side of [-1,1]){const point=at(side*3.8,z);this.sprite('furn_lamp_post',point,3);this.lamps.push({...point,id:site.id+':market-lamp:'+i+':'+side});}
if(this.dock)this.buildDock(this.dock);
  for(const [i,role]of (['merchant','smith','elder'] as const).entries())this.addNpc({id:site.id+':npc:'+role,name:['Bà Mơ · Thảo dược','Đồng · Thợ rèn','Già Lau'][i],role,...at((i-1)*3,3),town:site.id});
  this.addNpc({id:site.id+':npc:fisher',name:'Lão Chài · Ngư dân',role:'merchant',...at(-7,7),town:site.id});
  if(this.session.story.sideDone.has('side:hunter_lost')&&!this.session.realm.residents.some(r=>r.id==='npc:hunter_khai'))this.addNpc({id:'npc:hunter_khai',name:'Khải · Thợ săn',role:'guard',...at(5,6),town:site.id});
 }
 syncRoom(){const id=this.session.realm.current??'';if(id!==this.roomId){this.room?.dispose();this.room=null;this.roomId=id;if(id&&this.session.realm.activeHome){this.room=new InteriorWorld(this.field.preset,this.session.activeHomestead);this.roomRoot.add(this.room.root);}}this.room?.sync();this.roomRoot.visible=!!id;}
 sync(p:Point,camera:THREE.Camera,dt:number){this.syncRoom();this.room?.faceCamera(camera);this.root.visible=!this.session.indoors&&!this.session.caveActive;if(!this.root.visible)return;
  this.sites=this.candidates(p.x,p.z);const signature=JSON.stringify(this.session.realm.livestock)+';'+Number(this.session.story.sideDone.has('side:hunter_lost'))+';'+this.sites.map(s=>s.id).join('|')+';'+[...this.session.realm.houses.values()].filter(h=>h.owned&&Math.hypot(h.x-p.x,h.z-p.z)<180).map(h=>h.id+':'+h.home.tier).join('|')+';'+this.session.realm.residents.map(r=>r.id+':'+r.role).join('|');
  if(signature!==this.signature){this.signature=signature;this.clear();const placed=new Set<string>();
   for(const site of this.sites){if(site.id==='town:origin'&&this.field.preset.generationVersion===2){this.originVillage(site,placed);continue;}const legacy=this.field.preset.generationVersion!==2||(this.session.realm.townLayouts[site.id]??(site.id==='town:origin'||[...this.session.realm.houses.keys()].some(id=>id.startsWith(site.id+':'))?1:2))===1;this.session.realm.townLayouts[site.id]=legacy?1:2;const plan=legacy?generateTownLegacy(site.seed):generateTown(site.seed),at=(gx:number,gz:number)=>({x:site.x+(gx-5.5)*4,y:this.field.heightAt(site.x,site.z)+.03,z:site.z+(gz-5.5)*4});
    const roadCells:{x:number;y:number;z:number}[]=[];for(let i=0;i<plan.cells.length;i++){const cell=plan.cells[i],pos=at(i%plan.size,Math.floor(i/plan.size));if(cell==='road')for(const a of [-1.4,-.45,.5,1.45])for(const b of [-1.4,-.45,.5,1.45])roadCells.push({...pos,x:pos.x+a,z:pos.z+b});if(cell==='garden'&&i%3===0){for(const a of [-1,1])for(const b of [-1,1])this.gardens.push({id:site.id+':garden:'+i+':'+a+':'+b,x:pos.x+a,y:pos.y,z:pos.z+b,seed:i%2?'wheat_seed':'berry_seed',growth:(i%3)*.5,water:.8,cycle:0});const fence=buildFence(10);fence.position.set(pos.x,pos.y,pos.z-2);this.root.add(fence);this.dressingColliders.push({x:pos.x,z:pos.z-2,radius:.7});}}
    this.root.add(buildPavers(roadCells,site.seed));
    for(const b of plan.buildings){const id=site.id+':'+b.id;this.house(id,at(b.gx,b.gz),b.tier,b.role==='hall'?'Nhà hội quán':'Nhà cư dân',b.facing[0],b.facing[1]);placed.add(id);}
    const market=at(plan.market.gx,plan.market.gz);this.sprite('furn_workbench',market,2.8);const forge=this.sprite('furn_forge',{...market,x:market.x+2,z:market.z-3},2.7);if(forge)forge.userData.townForge=true;
    const dressing=[['furn_anvil',-1,-3,1.5],['furn_barrel',-3,-1,1.4],['furn_well',4,1,2.1],['furn_windmill',-5,-5,4.3]] as const;for(const [kind,dx,dz,size]of dressing){const pos={...market,x:market.x+dx,z:market.z+dz};if(!this.doors.some(d=>Math.hypot(d.x-pos.x,d.z-pos.z)<3.5)){this.sprite(kind==='furn_windmill'?'prop_windmill':kind,pos,size);if(kind==="furn_well")this.wells.push(pos);this.dressingColliders.push({x:pos.x,z:pos.z,radius:kind==='furn_windmill'?1.3:.6});}}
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
      const marketApron=([5,8,11,14,18,22] as const).flatMap(radius=>Array.from({length:16},(_,i)=>{const angle=i*Math.PI/8,x=market.x+Math.cos(angle)*radius,z=market.z+Math.sin(angle)*radius;return {x,y:this.field.heightAt(x,z)+.03,z};})).filter(q=>{
        if(Math.hypot(q.x-site.x,q.z-site.z)>site.radius-2||q.y<this.field.waterLevelAt(q.x,q.z)+.3||roadCells.some(r=>Math.hypot(q.x-r.x,q.z-r.z)<2.2))return false;
        return [[-1.5,-1.5],[-1.5,1.5],[1.5,-1.5],[1.5,1.5]].every(([x,z])=>Math.abs(this.field.heightAt(q.x+x,q.z+z)-q.y)<.65);
      });
      for(const [id,size,x,z] of [['notice-board',3.8,market.x,market.z],['stele',3.5,site.x,site.z],['fish-rack',4.6,market.x-7,market.z+7],['prop_market_stall',4.8,market.x-5,market.z-4],['prop_barrel_crate_barrel',1.8,market.x-6,market.z-1],['prop_barrel_crate_stack',2.6,market.x+6,market.z-3],['prop_hay_bale',2.4,market.x+8,market.z+5]] as const){
        const pos=[...spaces,...(id.startsWith('prop_')?marketApron:[])].filter(q=>!reserved.some(r=>Math.hypot(r.x-q.x,r.z-q.z)<3)&&!this.doors.some(d=>Math.hypot(d.x-q.x,d.z-q.z)<4||Math.hypot(d.x+d.dx-q.x,d.z+d.dz-q.z)<3))
          .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
        if(!pos)continue;
        pos.y=this.field.heightAt(pos.x,pos.z)+.03;
        if(id.startsWith('prop_'))this.sprite(id,pos,size);else this.villageArt(id==='fish-rack'?'fish-rack-p2':id,pos,size);reserved.push(pos);
        this.dressingColliders.push({x:pos.x,z:pos.z,radius:id==='prop_market_stall'?1.2:id==='prop_barrel_crate_stack'?.85:.55});
        if(id==='stele'||id==='notice-board')this.villageSigns.push({kind:id==='stele'?'stele':'board',p:pos});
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
  this.artTime+=dt;
  for(const a of this.livestock){const t=this.artTime*.35+a.phase,x=a.centre.x+Math.sin(t)*a.radius,z=a.centre.z+Math.cos(t*.8)*a.radius;a.mesh.position.set(x,this.field.heightAt(x,z)+.025,z);a.mesh.scale.x=Math.cos(t)<0?-1:1;}

  if(this.session.acting&&!this.wasActing)for(const npc of this.npcs)if(Math.hypot(npc.x-p.x,npc.z-p.z)<6)this.reactions.set(npc.id,.8);
  this.wasActing=this.session.acting;
  for(const [id,time]of this.reactions)if(time<=dt)this.reactions.delete(id);else this.reactions.set(id,time-dt);
  for(const m of this.root.children){const rotor=m.children.find(child=>child.name==='windmill-rotor');if(rotor)rotor.rotation.z=-(Math.floor(this.artTime*20)/20)*.8;if(m.userData.billboard)camera.getWorldQuaternion(m.quaternion);if(m instanceof THREE.Mesh&&m.userData.beaconLight)m.material.opacity=.65+.3*beaconPulse(this.session.survival.elapsed);if(m instanceof THREE.Mesh&&m.userData.townForge)animateStationSprite(m,this.session.survival.hour>=8&&this.session.survival.hour<18,true,this.artTime,.5);}
  for(const plot of this.gardens)plot.growth=((this.session.survival.elapsed/420+Math.abs(plot.x*.017+plot.z*.023))%1.5)/1.1;this.townFarm.update(this.gardens,camera,true,dt);
  const terrainObstacles=this.naturalColliders();
  if(this.navigationTerrain!==terrainObstacles||!this.navigationBlocked){
   this.navigationTerrain=terrainObstacles;
   this.navigationBlocked=colliderGrid([...this.colliders(),...terrainObstacles]);
  }
  const nav={heightAt:(x:number,z:number)=>this.field.heightAt(x,z),waterLevel:this.field.preset.waterLevel,blocked:this.navigationBlocked};
  for(const ready of this.navigation.step()){const state=this.motion.get(ready.id);if(state?.key===ready.key)state.route=ready.route??[];}
    for(let i=0;i<this.npcViews.length;i++){const m=this.npcViews[i],n=this.npcs[i],v=this.motion.get(n.id)!;const resident=this.session.realm.residents.find(r=>r.id===n.id),h=resident?(this.session.realm.owned[0]??this.session.house):null;
   if(h){v.home={x:h.x,z:h.z+4};const offset={woodcutter:[-10,6],miner:[10,6],farmer:[6,10],guard:[0,0],artisan:[4,3],ley_keeper:[3,5]}[resident!.role];const plot=[...this.session.farm.plots.values()].find(f=>Math.hypot(f.x-h.x,f.z-h.z)<35);v.work=resident!.role==='farmer'&&plot?{x:plot.x+1.4,z:plot.z}:{x:h.x+offset[0],z:h.z+offset[1]};}
   const schedule=npcSchedule(this.session.survival.hour,v.home,v.work,resident?.role??n.role,this.session.survival.elapsed);if(!n.service&&v.key!==schedule.key){v.key=schedule.key;v.route=[];this.navigation.request(n.id,schedule.key,n,schedule.target,nav);}
   v.phase+=dt;while(v.route.length&&Math.hypot(v.route[0].x-n.x,v.route[0].z-n.z)<.15)v.route.shift();let walking=false;
   if(dt>0&&v.route.length&&!this.reactions.has(n.id)){const next=v.route[0],dx=next.x-n.x,dz=next.z-n.z,d=Math.hypot(dx,dz),step=Math.min(d,1.8*dt),x=n.x+dx/d*step,z=n.z+dz/d*step;if(!nav.blocked(x,z,.3)&&Math.abs(this.field.heightAt(x,z)-this.field.heightAt(n.x,n.z))<.6){n.x=x;n.z=z;n.y=this.field.heightAt(x,z)+.03;v.heading=Math.atan2(dx,dz);walking=true;}else{v.route=[];}}
   if(n.service){n.x=v.work.x;n.z=v.work.z;n.y=this.field.heightAt(n.x,n.z)+.03;v.route=[];walking=false;}const rest=!n.service&&schedule.activity==='rest'&&Math.hypot(n.x-v.home.x,n.z-v.home.z)<2;m.visible=!rest;camera.getWorldQuaternion(m.quaternion);m.position.set(n.x,n.y,n.z);const relative=v.heading-Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]),x=Math.sin(relative),z=Math.cos(relative),direction=Math.abs(x)>.6?1:z<-.3?2:0,working=!v.route.length&&Math.hypot(n.x-schedule.target.x,n.z-schedule.target.z)<2&&schedule.activity==='work'&&!!resident;const actor=n.id==='npc:moc_linh_keeper'?'npc_moc_linh':n.id==='npc:hunter_khai'?'npc_hunter_khai':n.id.startsWith('town:origin:npc:')?n.role==='elder'?elderAppearance(this.session.story.completed):n.role==='smith'?'npc_smith_dong':n.id.endsWith(':fisher')?'npc_fisher_chai':'npc_herbalist_mo':villagerAppearance(n.id),art=(actor?chapterActorFrame(actor,this.reactions.has(n.id)?'hit':working?'act':'walk',direction,this.reactions.has(n.id)?Math.min(3,Math.floor((.8-this.reactions.get(n.id)!)*5)):walking||working?Math.floor(v.phase*(walking?6:3))%4:0):null)??villageFrame(n.role==='guard'?'merchant':n.role,direction,walking||working?Math.floor(v.phase*(walking?6:3))%4:0,working);if(art){const mat=m.material as THREE.MeshStandardMaterial;mat.map=art.map;mat.normalMap=art.normalMap;mat.userData.spriteNormalMap=art.normalMap;const glow=art.glowMap??null;if(mat.emissiveMap!==glow){mat.emissiveMap=glow;mat.needsUpdate=true;}mat.emissive.set(glow?'#9ff3ec':'#000000');mat.emissiveIntensity=glow?((this.session.survival.hour<6||this.session.survival.hour>=19)?1:.25):0;mat.color.set('#ffffff');}m.scale.x=direction===1&&x<0?-1:1;
  }

 }
 private addNpc(n:TownNpc){const art=chapterActorFrame('npc_villager_a','walk',0,0);if(!art)return;this.npcs.push(n);const geo=new THREE.PlaneGeometry(2.8,2.8);geo.translate(0,2.8*(54/64-.5),0);const mesh=new THREE.Mesh(geo,createLitSpriteMaterial(art.map,art.normalMap));mesh.layers.set(1);this.root.add(mesh);this.npcViews.push(mesh);const door=this.doors.find(d=>d.id.startsWith(n.town+':'));this.motion.set(n.id,{key:'',route:[],work:{x:n.x,z:n.z},home:door?{x:door.x+door.dx,z:door.z+door.dz}:{x:n.x,z:n.z},phase:0,heading:0});}
 nearbyNpc(p:Point){if(this.session.caveActive||this.session.indoors)return null;return this.npcs.filter(n=>(n.service==='medicine'||n.service==='warehouse'||n.service==='bounty'||this.session.survival.hour>=6&&this.session.survival.hour<=21)&&Math.hypot(p.x-n.x,p.z-n.z)<4).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0]??null;}
 nearDoor(p:Point){return this.doors.filter(d=>Math.hypot(p.x-d.x-d.dx,p.z-d.z-d.dz)<4&&Math.abs(p.y-d.y)<1).sort((a,b)=>Math.hypot(p.x-a.x-a.dx,p.z-a.z-a.dz)-Math.hypot(p.x-b.x-b.dx,p.z-b.z-b.dz))[0];}
 colliders():Collider[]{return [...this.dressingColliders,...this.doors.map(d=>({x:d.x,z:d.z,radius:2.1*HOUSES[d.tier].scale}))];}
 toggle(p:Point):{x:number;z:number}|string|null{
  if(this.session.realm.active){const home=this.session.activeHomestead;if(Math.hypot(p.x,p.z-(home.layout.depth/2-1))>4)return 'Đến vạch cửa để ra ngoài.';const back=this.session.realm.leave();this.syncRoom();return back;}
  const door=this.nearDoor(p);if(!door)return null;this.session.realm.enter(door.id,p);this.session.position=[p.x,p.z];this.syncRoom();const [x,z]=this.session.activeHomestead.local;return {x,z};
 }
 dispose(){this.clear();for(const map of this.villageMaps.values())map.dispose();this.villageMaps.clear();this.townFarm.dispose();this.room?.dispose();this.root.removeFromParent();this.roomRoot.removeFromParent();}
}
