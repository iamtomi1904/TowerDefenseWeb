import {NpcNameplates} from './npc-nameplates.ts';
import {VillageQuestMarkers} from './village-quest-markers.ts';
import {buildVillageFlora} from './village-flora.ts';
import {VillageLifeView} from './village-life-view.ts';
import {villageActorFrame} from './village-life-art.ts';
import {villageFieldOffsets,villageFieldSeed,villagePenKind} from './village-outskirts.ts';
import {buildVillageLamps,buildVillageDirections,buildVillagePlanters,VILLAGE_DIRECTION_SIGNS} from './village-decor.ts';
import {buildVillageWall} from './village-wall.ts';
import {councilBalustrade} from './balustrade-fence.ts';
import {buildVillageCurbs} from './village-curb.ts';
import {houseLotSize} from './building-footprint.ts';
import {attachGroundedBuilding,updateGroundedBuilding} from './building-ground-projection.ts';

import {buildVillageStreetPavers,villageLotPaving} from './village-street-view.ts';
import {ORIGIN_CIVIC_PLAN} from './village-civic.ts';
import {attachBuildingSign} from './building-sign-view.ts';
import {buildingSignFor} from './building-sign-design.ts';
import {architectureBodyColliders,rectangularBodyColliders} from './architecture-colliders.ts';
import {fenceGateHalf,fenceCellPanels} from './fence-grid.ts';
import {residentCanWork,residentNeedsCare} from './town-clinic.ts';
import {moonFountainEffects,setupMoonFountainMaterial} from './moon-fountain.ts';
import {buildVillageSculptures,buildVillageWells} from './village-sculpture.ts';
import {BEN_LAU_STATUES,BEN_LAU_BENCHES} from './village-layout.ts';
import {setupCivicLamp,updateCivicLamp} from './civic-lamp.ts';
import {villageHouseExterior} from './village-house-art.ts';
import {originVillageGroundWeight} from './village-ground.ts';
import {connectVillageStreets,checkVillageStreetAccess,originVillageStreetPlan} from './village-streets.ts';
import {buildingFacing} from './construction.ts';
import {FARM_BUILDING_ART} from './farm-building-art.ts';
import {architectureFor,houseExteriorWidth} from './building-architecture.ts';
import {FARM_BUILDINGS} from './farm-buildings.ts';
import {paintedFenceGeometry,paintedFenceMaterial} from './painted-fence.ts';
import {colliderGrid} from './collider-grid.ts';
import {originVillageClear} from './village-clearance.ts';
import {fitPublicVillage,originVillagePlan,originVillageServiceIds,ORIGIN_SHOP_PLAN,VILLAGE_STYLES,ORIGIN_VILLAGE_LAMPS,ORIGIN_VILLAGE_WELLS,ORIGIN_VILLAGE_FOUNTAIN,ORIGIN_WINDMILL_HEIGHT,type VillageStyleId} from './origin-village-design.ts';
import {VILLAGE_SHOPS,VILLAGE_SERVICE_STALLS,villageServicePosition,type VillageService} from './village-commerce.ts';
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
import {createLitSpriteMaterial,updateVillageSpriteFocus,updateBuildingWindows} from './sprite-lighting.ts';
import {InteriorWorld} from './interior.ts';
import {HOUSES} from './homestead.ts';
import type {TerrainField} from './terrain.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import type {Collider} from './props.ts';
export interface TownNpc{id:string;name:string;role:'merchant'|'smith'|'elder'|'guard'|'farmer'|'rancher';x:number;y:number;z:number;town:string;service?:VillageService}
interface Door extends Point{id:string;dx:number;dz:number;tier:1|2|3|4;body?:Collider[]}
/** Exterior streaming and one active interior. House state survives all scene changes. */
export class RealmWorld {
 private nameplates=new NpcNameplates();private villageLife:VillageLifeView|null=null;private questMarkers:VillageQuestMarkers|null=null;
 get streetPerformanceTime(){return this.villageLife?.elapsed??0;}
 readonly lamps:LampPoint[]=[];readonly wells:{x:number;y:number;z:number}[]=[];private dressingColliders:Collider[]=[];private townFarm=new FarmView();private gardens:FarmPlot[]=[];private artTime=0;
 readonly root=new THREE.Group();readonly roomRoot=new THREE.Group();private room:InteriorWorld|null=null;private roomId='';
 private wasActing=false;private reactions=new Map<string,number>();
 private navigation=new NavigationJobs();private signature='';private doors:Door[]=[];npcs:TownNpc[]=[];private npcViews:THREE.Mesh[]=[];private sites:TownSite[]=[];private motion=new Map<string,{key:string;route:NavPoint[];work:NavPoint;home:NavPoint;phase:number;heading:number;retry:number;pending:boolean}>();
 private readonly dock:VillageDock|null;
 dockHeight(x:number,z:number,base:number){
   if(this.dock&&dockContains(this.dock,x,z))return Math.max(base,this.dock.deck);
 }
 constructor(private field:TerrainField,private session:AdventureSession,private naturalColliders:()=>Collider[]=()=>[]){this.sites=this.candidates(session.position[0],session.position[1]);const origin=field.towns.around(-80,0).find(s=>s.id==='town:origin');
 this.dock=origin&&field.townEligible(origin)?findVillageDock(field,origin):null;
 this.syncRoom();}
 get terrain(){return this.room?.terrain??this.field;}get roomColliders(){return this.room?.colliders??[];}
 private candidates(x:number,z:number){return this.field.towns.around(x,z).filter(s=>this.field.townEligible(s)&&Math.hypot(s.x-x,s.z-z)<180);}
 clearAt(x:number,z:number){return this.field.preset.chapterOne&&originVillageClear(x,z,this.field.seed)||!!this.dock&&(dockContains(this.dock,x,z,true)||Math.hypot(x-this.dock.x,z-this.dock.z)<13)|| this.field.towns.around(x,z).some(s=>this.field.townEligible(s)&&Math.hypot(x-s.x,z-s.z)<s.radius)||this.session.realm.owned.some(h=>Math.hypot(h.x-x,h.z-z)<7);}
 private publicBuilding(kind:string,p:Point,suffix='',rotation=0){
   const def=architectureFor(kind);if(!def)return;
   const id='public:'+kind+':'+Math.round(p.x)+':'+Math.round(p.z)+suffix;
   const existing=this.root.children.find(m=>m.userData.publicBuildingId===id);if(existing)return existing as THREE.Mesh;
   if(!this.session.communityStructures.some(b=>b.id===id))this.session.communityStructures.push({...p,id,rotation,kind:kind as import('./adventure-session.ts').Structure['kind']});
   let mesh:THREE.Mesh|undefined;
   // Authored alcoves are rendered together by buildVillageWells below.
   if(!(kind==='well'&&suffix.startsWith(':alcove:')))mesh=this.sprite(def.art,p,def.extent,undefined,rotation);
   if(mesh){mesh.userData.publicBuilding=kind;mesh.userData.publicBuildingId=id;if(kind==='forge')mesh.userData.townForge=true;}
   const sign=buildingSignFor(kind);if(mesh&&sign&&!kind.endsWith('_shop')&&!['church','barracks','adventurer_guild','town_hall','herbal_clinic','dining_hall'].includes(kind))attachBuildingSign(mesh,sign,def.extent,rotation);
   if(kind==='well')this.wells.push(p);
   const body=architectureBodyColliders({kind,...p,rotation});if(body.length)this.dressingColliders.push(...body);else if(!['feed_trough','workbench'].includes(kind))this.dressingColliders.push({...p,radius:Math.min(3,def.width*.28)});
   return mesh;
 }
 private villageMaps=new Map<string,THREE.Texture>();
 private addGarden(plot:FarmPlot){const p=plot.id.startsWith('town:origin:')?this.session.villageAgriculture.registerPlot(plot,plot.seed??'wheat_seed'):plot;if(p&&!this.gardens.some(g=>g.id===p.id))this.gardens.push(p);}
 private villageActivities(site:TownSite,fences:{p:Point;rotation:number;length:number}[],road:Point[]){
  const at=(x:number,z:number):Point=>({x:site.x+x,y:this.field.heightAt(site.x+x,site.z+z)+.03,z:site.z+z});
  for(const d of VILLAGE_DISTRICTS.filter(d=>Math.hypot(d.x,d.z)>42||d.id==='yard')){
   const p=at(d.x,d.z),r=d.radius;
   const land=(q:Point)=>q.y>this.field.waterLevelAt(q.x,q.z)+.2&&this.field.slopeAt(q.x,q.z)<.85;
   // The gates stay open. Do not invent water, change terrain, or plant crops below it.
   if(['farm','orchard','pen'].includes(d.kind)){for(const side of [-1,1])fences.push({p:at(d.x+side*r,d.z),rotation:Math.PI/2,length:r*2});
   fences.push({p:at(d.x,d.z-r),rotation:0,length:r*2});for(const side of [-1,1]){const gate=fenceGateHalf(r);fences.push({p:at(d.x+side*(r+gate)/2,d.z+r),rotation:0,length:r-gate});}}

   if(d.kind==='farm'){
    for(const {x,z} of villageFieldOffsets(r)){const q=at(d.x+x,d.z+z);if(land(q))this.addGarden({id:site.id+':'+d.id+':'+x+':'+z,...q,seed:villageFieldSeed(d.id),growth:(x+z+12)%3*.4,water:.8,cycle:0});}
    if(d.id==='grain'){this.publicBuilding('central_warehouse',at(d.x,d.z-11));this.publicBuilding('compost_bin',at(d.x+7,d.z-7));this.sprite('prop_hay_bale',at(d.x+6,d.z-8),2.6);}
    else this.sprite('furn_barrel',at(d.x+6,d.z+5),1.5);
   }else if(d.kind==='orchard'){
    for(let x=-4;x<=4;x+=4)for(let z=-4;z<=4;z+=4){const q=at(d.x+x,d.z+z);if(land(q))this.addGarden({id:site.id+':orchard:'+x+':'+z,...q,seed:'apple_seed',growth:1,water:.8,cycle:0});}
    this.sprite('prop_barrel_crate_stack',at(d.x+6,d.z),2);
   }else if(d.kind==='pen'){
    const kind=villagePenKind(d.id);this.publicBuilding(kind,at(d.x,d.z-4));this.sprite('prop_hay_bale',at(d.x-5,d.z-3),2);
    this.publicBuilding('feed_trough',at(d.x+4,d.z+3));
    const centre=at(d.x,d.z-4),penId='public:origin:'+kind+(['poultry','small_animals','livestock'].includes(d.id)?'':':'+d.id);this.session.villageAgriculture.registerPen(penId,kind,centre,this.session.survival.day);

   }else if(d.kind==='civic'){
    const civic=ORIGIN_CIVIC_PLAN.find(c=>c.id===d.id)!;
    this.publicBuilding(civic.kind,p,':civic',civic.rotation);
    const yard=buildPavers(villageLotPaving(civic.tiles,at),site.seed+93,1,true);
    yard.material.color.set(civic.kind==='barracks'?'#a99e84':'#b9b096');this.root.add(yard);
    const facing=buildingFacing(civic.rotation),side={x:facing.z,z:-facing.x};
    if(civic.kind==='adventurer_guild'){const board=at(d.x+side.x*5+facing.x*7,d.z+side.z*5+facing.z*7);this.villageArt('notice-board',board,3);this.villageSigns.push({kind:'board',p:board});}
   }else if(d.kind==='public'){
    this.root.add(buildPavers(villageLotPaving(d.tiles,at),site.seed+71,1,true));
    this.publicBuilding('dining_hall',p);const stove=at(d.x+6,d.z+4);this.sprite('furn_clay_stove',stove,2.8);this.session.communityStructures.push({...stove,id:site.id+':kitchen:'+d.id,kind:'clay_stove'});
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
 streetAccess={total:0,unreachable:0};
 private villageReleveled=false;
 private navigationTerrain:Collider[]|undefined;
 private navigationBlocked:ReturnType<typeof colliderGrid>|undefined;
 private clear(){this.villageLife?.dispose();this.villageLife=null;this.questMarkers=null;this.navigationTerrain=undefined;this.streetAccess={total:0,unreachable:0};this.session.communityStructures.length=0;this.session.communityRoads.clear();this.villageSigns=[];this.navigation.clear();this.townFarm.dispose();this.townFarm=new FarmView();this.gardens=[];this.lamps.length=0;this.wells.length=0;this.dressingColliders=[];this.root.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();if(o instanceof THREE.Mesh||o instanceof THREE.Line){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];for(const material of materials){for(const texture of material.userData.ownedFenceTextures??[])texture.dispose();material.dispose();}}});this.root.clear();this.root.add(this.townFarm.root);this.npcViews=[];this.motion.clear();this.doors=[];this.npcs=[];}
 private sprite(id:string,p:Point,size:number,roofColor?:string,rotation=0){
   const art=redrawnProp(id,rotation);if(!art)return;const base=architectureFor(id.replace(/^furn_/,''))?.art??id,entry=FARM_BUILDING_ART[base]??ORIGIN_LIFE_ART[base],height=entry?size*entry.height/entry.width:size,g=new THREE.PlaneGeometry(size,height);g.translate(0,((entry?.foot??1)-.5)*height,0);const m=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));m.position.set(p.x,p.y,p.z);m.layers.set(1);m.userData.billboard=true;m.userData.artId=id;if(entry)(m.material as THREE.MeshStandardMaterial).userData.spritePixelGrid=new THREE.Vector2(entry.width,entry.height);if(art.glowMap&&FARM_BUILDING_ART[base]?.glow)setupCivicLamp(m.material as THREE.MeshStandardMaterial,art.glowMap);attachGroundedBuilding(m,id,size,rotation);this.root.add(m);return m;}
 private house(id:string,p:Point,tier:1|2|3|4,label:string,dx=0,dz=1,style?:VillageStyleId,width?:number,mirror=false){
  const h=this.session.realm.ensureHouse(id,p,tier,label);
  p={x:h.x,y:h.y,z:h.z};tier=h.home.tier;if(h.owned||id===this.session.realm.current&&h.rotation!==undefined){const f=buildingFacing(h.rotation);dx=f.x;dz=f.z;}
  const exterior=villageHouseExterior(id,h.owned,tier,style,width,dx,dz),size=exterior.size;dx=exterior.dx;dz=exterior.dz;this.session.realm.rememberHouseFacing(id,exterior.rotation);
  const mesh=this.sprite(exterior.art,p,size,style?VILLAGE_STYLES[style].roof:undefined,exterior.rotation);
  const angle=Math.atan2(dx,dz);
  if(mesh){
   if(!mesh.userData.groundProfile)mesh.rotation.y=angle;
   if(style){if(mirror&&!exterior.painted)mesh.scale.x=-1;mesh.userData.villageStyle=style;}
  }
  const offset=exterior.doorOffset;
  const profile=mesh?.userData.groundProfile;
  const door:Door={...p,id,tier,dx:dx*offset,dz:dz*offset,body:profile?rectangularBodyColliders({...p,width:profile.width,depth:profile.depth}):undefined};
  door.y=this.field.heightAt(p.x+door.dx,p.z+door.dz)+.03;
  this.doors.push(door);
  const step=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.2,size*.16),.12,.8),new THREE.MeshStandardMaterial({color:'#d4bd88'}));
  step.position.set(p.x+door.dx,door.y+.05,p.z+door.dz);
  step.rotation.y=angle;this.root.add(step);
 }
 private originVillage(site:TownSite,placed:Set<string>){
  const at=(x:number,z:number):Point=>({x:site.x+x,y:this.field.heightAt(site.x+x,site.z+z)+.03,z:site.z+z}),baseYards=originVillagePlan(site.seed),legacy=generateTownLegacy(site.seed).buildings;
  const publicIds=baseYards.map((yard,i)=>site.id+':'+(legacy[i]?.id??yard.id)),locked=[...this.session.realm.houses.values()].filter(h=>(h.owned||h.id===this.session.realm.current)&&Math.hypot(h.x-site.x,h.z-site.z)<90).map(h=>({id:h.id,x:h.x-site.x,z:h.z-site.z,width:6.8*HOUSES[h.home.tier].scale}));
  // A purchased legacy residence must not consume the identity of a required public service.
  publicIds.splice(0,publicIds.length,...originVillageServiceIds(site.id,baseYards,legacy,new Set(locked.map(h=>h.id))));
  const fitted=fitPublicVillage(baseYards.map((yard,i)=>({...yard,id:publicIds[i]})),locked),yards=baseYards.map((yard,i)=>({...yard,x:fitted[i].x,z:fitted[i].z,dx:yard.dx,dz:yard.dz}));
  const yardTiles:Point[]=[],road:{x:number;y:number;z:number}[]=[],fences:{p:Point;rotation:number;length:number}[]=[];
  {const wall=buildVillageWall(at),council=councilBalustrade(at);this.root.add(wall.root,council.mesh,buildVillageCurbs(at));this.dressingColliders.push(...wall.colliders,...council.colliders);}
  const shopOffsets=new Map<string,{x:number;z:number}>();
  this.session.realm.townLayouts[site.id]=3;
  for(const [i,yard]of yards.entries()){
   const id=publicIds[i],style=VILLAGE_STYLES[yard.style],point=at(yard.x,yard.z),old=this.session.realm.houses.get(id);
   if(yard.zone==='shops'&&!old?.owned&&this.session.realm.current!==id){
    const shop=ORIGIN_SHOP_PLAN[i];shopOffsets.set(shop.kind,{x:yard.x-shop.x,z:yard.z-shop.z});if(old)this.session.realm.houses.delete(id);
    {
     this.publicBuilding(shop.kind,point,':inner',shop.rotation);
     const def=architectureFor(shop.kind)!,a=Math.ceil((def.width+2)/2),b=Math.ceil((def.depth+2)/2),angle=shop.rotation*Math.PI/2;
     const lot=(x:number,z:number)=>at(yard.x+x*Math.cos(angle)+z*Math.sin(angle),yard.z-x*Math.sin(angle)+z*Math.cos(angle));
     for(let x=-a+.5;x<a;x++)for(let z=-b+.5;z<b;z++)yardTiles.push(lot(x,z));
     // Public shop entrances remain open; perimeter rails mark the two sides and rear.
     if(shop.kind==='adventurer_guild'){const board=lot(5,b-1);this.villageArt('notice-board',board,3);this.villageSigns.push({kind:'board',p:board});}
    }
    placed.add(id);continue;
   }
   // Relocate only public exteriors. Owned houses and the currently occupied room keep all coordinates/state.
   this.session.realm.updatePublicExterior(id,point,style.tier);
   this.house(id,point,style.tier,style.label,yard.dx,yard.dz,yard.style,old?.owned?undefined:yard.width,yard.mirror);placed.add(id);
   const h=this.session.realm.houses.get(id)!,doorway=this.doors.at(-1)!,savedLot=h.owned||id===this.session.realm.current?houseLotSize(h.home.tier):null,r=(savedLot?.depth??yard.yardDepth??yard.yard)/2,across=(savedLot?.width??yard.yard)/2,angle=Math.atan2(doorway.dx,doorway.dz),pointAt=(a:number,b:number)=>at(h.x-site.x+a,h.z-site.z+b);
   const fenceAt=(a:number,b:number)=>pointAt(a*Math.cos(angle)+b*Math.sin(angle),-a*Math.sin(angle)+b*Math.cos(angle));
   for(const side of [-1,1])fences.push({p:fenceAt(side*across,0),rotation:angle+Math.PI/2,length:r*2});
   fences.push({p:fenceAt(0,-r),rotation:angle,length:across*2});
   for(const side of [-1,1]){const gate=fenceGateHalf(across);fences.push({p:fenceAt(side*(across+gate)/2,r),rotation:angle,length:across-gate});}
   for(let a=-across+.5;a<across;a++)for(let b=-r+.5;b<r;b++){const p=fenceAt(a,b);yardTiles.push({...p,y:p.y-.02});}
   for(let n=0;n<5;n++){
    const p=fenceAt((n-2)*1.1,-r+1);this.addGarden({id:id+':garden:'+n,...p,seed:(i+n)%2?'berry_seed':'wheat_seed',growth:(n%3)*.4,water:.8,cycle:0});
   }
   this.sprite(i%3?'nature_rose':'nature_mint',fenceAt(r-1.1,r-1.2),1.4);
   if(yard.style==='H'&&!h.owned)this.session.communityStructures.push({...point,id:site.id+':council',kind:'town_hall'});
   // Each row of homes connects to its own road so the outer paths do not cut across inner yards.
   const start={x:doorway.x+doorway.dx,z:doorway.z+doorway.dz},gate=fenceAt(0,r+.5),pathLength=Math.hypot(gate.x-start.x,gate.z-start.z),steps=Math.max(1,Math.ceil(pathLength));for(let k=0;k<=steps;k++){const t=k/steps,x=start.x+(gate.x-start.x)*t,z=start.z+(gate.z-start.z)*t;road.push({x,y:this.field.heightAt(x,z)+.03,z});}

  }
  this.villageActivities(site,fences,road);
  {const economy=this.session.villageAgriculture,shown=new Set(this.gardens.map(p=>p.id)),orphans=[...economy.farm.plots.values()].filter(p=>!shown.has(p.id));
   if(economy.layoutVersion<3){const street=new Set(originVillageStreetPlan().map(p=>p.x+','+p.z)),spots:Point[]=[];for(const d of VILLAGE_DISTRICTS.filter(d=>d.kind==='farm'))for(const {x,z} of villageFieldOffsets(d.radius)){const p=at(d.x+x,d.z+z),gx=Math.floor(p.x/2)*2+1,gz=Math.floor(p.z/2)*2+1;if(!economy.farm.at(gx,gz)&&!street.has(Math.round(gx-site.x)+','+Math.round(gz-site.z)))spots.push({x:gx,y:this.field.heightAt(gx,gz)+.03,z:gz});}
    for(const p of orphans){const spot=spots.shift();if(!spot){economy.retireObsoletePlot(p.id,site.seed);continue;}economy.farm.plots.delete(p.id);p.x=spot.x;p.y=spot.y;p.z=spot.z;p.id=Math.floor(p.x/2)+':'+Math.floor(p.z/2);economy.farm.plots.set(p.id,p);}economy.layoutVersion=3;
   }
   for(const p of economy.farm.plots.values())if(!shown.has(p.id)){this.gardens.push(p);shown.add(p.id);}
  }

  // Keep the approved moon goddess artwork unchanged, per the user's explicit instruction.
  const fountainPoint=at(ORIGIN_VILLAGE_FOUNTAIN.x,ORIGIN_VILLAGE_FOUNTAIN.z),fountain=this.sprite('village_moon_fountain',fountainPoint,10);if(fountain){fountain.userData.moonFountain=true;setupMoonFountainMaterial(fountain.material as THREE.MeshStandardMaterial);this.dressingColliders.push({...fountainPoint,radius:3.4});this.root.add(moonFountainEffects(fountainPoint.x,fountainPoint.y,fountainPoint.z));}
  this.root.add(buildVillageSculptures(at));
  for(const statue of BEN_LAU_STATUES)this.dressingColliders.push({...at(statue.x,statue.z),radius:.75});
  for(const bench of BEN_LAU_BENCHES)for(const d of [-1.25,-.6,0,.6,1.25])this.dressingColliders.push({...at(bench.x+(bench.rotation%2?0:d),bench.z+(bench.rotation%2?d:0)),radius:.43});
  if(!locked.some(h=>Math.hypot(h.x+51,h.z+51)<12)){this.publicBuilding('watchtower',at(-51,-51));}
  this.publicBuilding('windmill',at(-68,-5));this.publicBuilding('workbench',at(-22,25));this.sprite('furn_anvil',at(-22,20),1.5);

  for(const [i,well]of ORIGIN_VILLAGE_WELLS.entries()){const p=at(well.x,well.z);this.root.add(buildPavers(Array.from({length:25},(_,n)=>at(well.x+n%5-2,well.z+Math.floor(n/5)-2)),site.seed+81+i,1,true));this.publicBuilding('well',p,':alcove:'+i);}
  this.root.add(buildVillageWells(at),buildVillageLamps(at),buildVillageDirections(at),buildVillagePlanters(at));
  for(const sign of VILLAGE_DIRECTION_SIGNS)this.dressingColliders.push({...at(sign.x,sign.z),radius:.16});
  for(const [i,p]of ORIGIN_VILLAGE_LAMPS.entries()){const point=at(p.x,p.z);this.lamps.push({...point,id:site.id+':lamp:'+i});this.session.communityStructures.push({...point,id:site.id+':lamp:'+i,kind:'lamp_post'});}
  for(const [kind,x,z]of [['notice-board',-9,-11],['stele',9,-11],['fish-rack-p2',35,44]] as const){const p=at(x,z);this.villageArt(kind,p,kind==='fish-rack-p2'?4.6:3.5);if(kind!=='fish-rack-p2')this.villageSigns.push({kind:kind==='stele'?'stele':'board',p});}

  const servicePoints=VILLAGE_SHOPS.map(shop=>({...shop,...villageServicePosition(shop,shopOffsets)}));
  for(const shop of servicePoints)this.addNpc({id:site.id+':service:'+shop.service,name:shop.name,role:'merchant',...at(shop.x,shop.z),town:site.id,service:shop.service});
  // Use the same obstacles for physical walking and the upgraded street plan.
  for(const stall of VILLAGE_SERVICE_STALLS){const p=at(stall.x,stall.z);this.sprite('prop_market_stall',p,4);this.dressingColliders.push({...p,radius:1});}
  const villageTreeSpots:{x:number;z:number}[]=[];{const flora=buildVillageFlora(at,(x,z)=>!locked.some(h=>Math.hypot(x-h.x,z-h.z)<h.width/2+4),site.seed);this.root.add(flora.root);villageTreeSpots.push(...flora.trees);for(const p of flora.trees)this.dressingColliders.push({...at(p.x,p.z),radius:.55});}
  const obstacles=[...this.colliders(),...this.gardens.map(p=>({x:p.x,z:p.z,radius:.55}))],entrances=[...servicePoints.map(s=>({x:s.x,z:s.z})),...this.doors.filter(d=>d.id.startsWith(site.id+':')).map(d=>{const length=Math.hypot(d.dx,d.dz)||1;return {x:d.x-site.x+d.dx*(1+1/length),z:d.z-site.z+d.dz*(1+1/length)};}),...VILLAGE_DISTRICTS.filter(d=>Math.hypot(d.x,d.z)>42).map(d=>({x:d.x,z:d.z+d.radius+1})),...this.session.communityStructures.filter(b=>['church','barracks','adventurer_guild','town_hall','weapon_shop','tool_shop','general_shop','seed_shop','village_market','central_warehouse','herbal_clinic','dining_hall','windmill','forge','workbench','watchtower','poultry_coop','small_hutch','large_barn','well','feed_trough'].includes(b.kind)).map(b=>{const f=buildingFacing(b.rotation),offset=(architectureFor(b.kind)?.depth??4)/2+1;return {x:b.x-site.x+f.x*offset,z:b.z-site.z+f.z*offset};})];
  const obstacleGrid=colliderGrid(obstacles),network=connectVillageStreets(originVillageStreetPlan(),entrances,(x,z)=>obstacleGrid(site.x+x,site.z+z,.45)||VILLAGE_DISTRICTS.some(d=>d.kind==='farm'&&x>d.x-d.radius-.5&&x<d.x+d.radius+.5&&z>d.z-d.radius-.5&&z<d.z+d.radius-1.5));
  this.streetAccess={total:entrances.length,unreachable:network.unreachable.length};
  const courtyard=buildPavers(yardTiles,site.seed+41,1,true);courtyard.material.color.set('#b6a57b');this.root.add(courtyard);
  const streetTiles=network.cells.map(p=>at(p.x,p.z));this.root.add(buildVillageStreetPavers(streetTiles,site.seed,site,at,villageTreeSpots));this.session.communityRoads.add(streetTiles);
  // Gates are physical openings: do not leave a painted fence or collider across a routed street.
  const streetCells=new Set(network.cells.map(p=>p.x+','+p.z)),onStreet=(x:number,z:number)=>streetCells.has(Math.round(x-site.x)+','+Math.round(z-site.z));
  const panels:{x:number;y:number;z:number;rotation:number;width:number}[]=[],seenPanels=new Set<string>();
  for(const f of fences)for(const panel of fenceCellPanels(f)){const {x,z,rotation,width}=panel,key=[Math.round(x*1000),Math.round(z*1000),((Math.round(rotation/(Math.PI/2))%2)+2)%2,Math.round(width*1000)].join(",");if(seenPanels.has(key))continue;seenPanels.add(key);if(onStreet(x,z)||onStreet(x+Math.cos(rotation)*.8,z-Math.sin(rotation)*.8)||onStreet(x-Math.cos(rotation)*.8,z+Math.sin(rotation)*.8))continue;panels.push({...panel,y:this.field.heightAt(x,z)});for(const along of [-.7,0,.7])this.dressingColliders.push({x:x+Math.cos(rotation)*along,z:z-Math.sin(rotation)*along,radius:.32});}

  const batch=new THREE.InstancedMesh(paintedFenceGeometry(1,1),paintedFenceMaterial(),panels.length),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),pos=new THREE.Vector3(),scale=new THREE.Vector3();batch.layers.set(1);
  for(const [i,p]of panels.entries()){q.setFromAxisAngle(new THREE.Vector3(0,1,0),p.rotation);batch.setMatrixAt(i,matrix.compose(pos.set(p.x,p.y,p.z),q,scale.set(p.width,1.4,1)));}batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();this.root.add(batch);

  const finalObstacles=colliderGrid(this.colliders());this.streetAccess.unreachable+=checkVillageStreetAccess(network.cells,network.connected,network.root,(x,z)=>finalObstacles(site.x+x,site.z+z,.35));
if(this.dock)this.buildDock(this.dock);
  for(const [i,role]of (['merchant','smith','elder'] as const).entries())this.addNpc({id:site.id+':npc:'+role,name:['Bà Mơ · Thảo dược','Đồng · Thợ rèn','Già Lau'][i],role,...at([-23.5,-21,0][i],[-14.5,25,-14][i]),town:site.id});
  this.addNpc({id:site.id+':npc:fisher',name:'Lão Chài · Ngư dân',role:'merchant',...(this.dock?{x:this.dock.x-this.dock.dx*2,y:this.field.heightAt(this.dock.x-this.dock.dx*2,this.dock.z-this.dock.dz*2)+.03,z:this.dock.z-this.dock.dz*2}:at(-7,7)),town:site.id});
  for(const [id,name,x,z]of [['dining','Chủ quán ăn',22,-14.5],['guild','Người tiếp đón Hội thám hiểm',18,31],['church','Người coi đền',-5,31]] as const)this.addNpc({id:site.id+':host:'+id,name,role:'merchant',...at(x,z),town:site.id});
  this.villageLife=new VillageLifeView(site,this.field);this.root.add(this.villageLife.root);this.questMarkers=new VillageQuestMarkers();this.root.add(this.questMarkers.mesh);
  if(this.session.story.sideDone.has('side:hunter_lost')&&!this.session.realm.residents.some(r=>r.id==='npc:hunter_khai'))this.addNpc({id:'npc:hunter_khai',name:'Khải · Thợ săn',role:'guard',...at(5,6),town:site.id});
 }
 syncRoom(){const id=this.session.realm.current??'';if(id!==this.roomId){this.room?.dispose();this.room=null;this.roomId=id;if(id&&this.session.realm.activeHome){this.room=new InteriorWorld(this.field.preset,this.session.activeHomestead);this.roomRoot.add(this.room.root);}}this.room?.sync();this.roomRoot.visible=!!id;}
 sync(p:Point,camera:THREE.Camera,dt:number){
  updateBuildingWindows(this.session.survival.hour);
  if(!this.villageReleveled&&this.field.preset.chapterOne){this.villageReleveled=true;const s=this.session,points=[...[...s.realm.houses.values()].filter(h=>!h.owned&&h.id!==s.realm.current&&h.purpose!=='cellar'),...s.structures,...s.construction.projects.values(),...s.farm.plots.values(),...s.villageAgriculture.farm.plots.values(),...s.husbandry.pens.values(),...s.villageAgriculture.husbandry.pens.values()];for(const p of points)if(originVillageGroundWeight(p.x,p.z)===1)p.y=this.field.heightAt(p.x,p.z)+.03;}
  this.session.syncResidentHomes();this.syncRoom();this.room?.faceCamera(camera);this.root.visible=!this.session.indoors&&!this.session.caveActive;if(!this.root.visible){updateVillageSpriteFocus(camera,[]);this.nameplates.update([],camera);return;}
  this.sites=this.candidates(p.x,p.z);const signature=this.session.structures.filter(b=>b.kind==='villager_home').map(b=>[b.id,b.x,b.y,b.z,b.rotation].join(':')).join('|')+';'+JSON.stringify(this.session.realm.livestock)+';'+Number(this.session.story.sideDone.has('side:hunter_lost'))+';'+this.sites.map(s=>s.id).join('|')+';'+[...this.session.realm.houses.values()].filter(h=>h.owned&&Math.hypot(h.x-p.x,h.z-p.z)<180).map(h=>[h.id,h.home.tier,h.x,h.y,h.z,h.rotation??0].join(':')).join('|')+';'+this.session.realm.residents.map(r=>r.id+':'+r.role+':'+r.home).join('|');
  if(signature!==this.signature){this.signature=signature;this.clear();const placed=new Set<string>();
   for(const site of this.sites){if(site.id==='town:origin'&&this.field.preset.chapterOne){this.originVillage(site,placed);continue;}const legacy=this.field.preset.generationVersion!==2||(this.session.realm.townLayouts[site.id]??(site.id==='town:origin'||[...this.session.realm.houses.keys()].some(id=>id.startsWith(site.id+':'))?1:2))===1;this.session.realm.townLayouts[site.id]=legacy?1:2;const plan=legacy?generateTownLegacy(site.seed):generateTown(site.seed),at=(gx:number,gz:number)=>({x:site.x+(gx-5.5)*4,y:this.field.heightAt(site.x,site.z)+.03,z:site.z+(gz-5.5)*4});
    const roadCells:{x:number;y:number;z:number}[]=[];for(let i=0;i<plan.cells.length;i++){const cell=plan.cells[i],pos=at(i%plan.size,Math.floor(i/plan.size));if(cell==='road')for(const a of [-1.4,-.45,.5,1.45])for(const b of [-1.4,-.45,.5,1.45])roadCells.push({...pos,x:pos.x+a,z:pos.z+b});if(cell==='garden'&&i%3===0){for(const a of [-1,1])for(const b of [-1,1])this.addGarden({id:site.id+':garden:'+i+':'+a+':'+b,x:pos.x+a,y:pos.y,z:pos.z+b,seed:i%2?'wheat_seed':'berry_seed',growth:(i%3)*.5,water:.8,cycle:0});const fence=buildFence(10);fence.position.set(pos.x,pos.y,pos.z-2);this.root.add(fence);this.dressingColliders.push({x:pos.x,z:pos.z-2,radius:.7});}}
    this.root.add(buildPavers(roadCells,site.seed));this.session.communityRoads.add(roadCells);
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
   for(const b of this.session.structures)if(b.kind==='villager_home'&&Math.hypot(b.x-p.x,b.z-p.z)<180){const f=buildingFacing(b.rotation),offset=architectureFor('villager_home')!.depth/2+1;this.doors.push({...b,tier:1,dx:f.x*offset,dz:f.z*offset});}
   const origin=this.sites.find(s=>s.id==='town:origin');if(origin){const economy=this.session.villageAgriculture;for(const b of this.session.communityStructures)economy.registerBuilding(b);economy.waterSources=Math.min(4,this.wells.length);economy.stations=new Set(this.session.communityStructures.map(b=>b.kind));for(const r of economy.realm.residents){if(r.id.startsWith('town:origin:ambient:'))continue;const work=this.session.publicResidentWork(r.id);if(work&&(!r.home||!this.session.realm.houses.has(r.home)||this.session.realm.houses.get(r.home)?.owned))r.home=[...this.session.realm.houses.values()].filter(h=>!h.owned&&h.id.startsWith('town:origin:')).sort((a,b)=>Math.hypot(a.x-work.x,a.z-work.z)-Math.hypot(b.x-work.x,b.z-work.z))[0]?.id;if(work&&!this.npcs.some(n=>n.id===r.id))this.addNpc({id:r.id,name:r.name,role:r.role==='guard'?'guard':r.role==='farmer'?'farmer':r.role==='processor'?'smith':'rancher',...work,town:'town:origin'});}}
   for(const r of this.session.realm.residents){if(!this.npcs.some(n=>n.id===r.id)){const h=this.session.residentHome(r.id)??this.session.realm.owned[0]??this.session.house;if(h&&Math.hypot(h.x-p.x,h.z-p.z)<180)this.addNpc({id:r.id,name:r.name,role:r.id==='npc:hunter_khai'?'guard':r.id.endsWith('smith')?'smith':r.id.endsWith('elder')?'elder':'merchant',x:h.x+4,y:h.y,z:h.z+4,town:'resident'});}}

  }
  for(const market of [...this.session.structures,...this.session.communityStructures].filter(b=>b.kind==='village_market'&&Math.hypot(b.x-p.x,b.z-p.z)<160)){
   const id='market-visitor:'+market.id;if(this.session.merchantVisit.open&&!this.npcs.some(n=>n.id===id)){const f=buildingFacing(market.rotation),distance=architectureFor('village_market')!.depth/2+2,x=market.x+f.x*distance,z=market.z+f.z*distance;this.addNpc({id,name:'Thương nhân nông sản',role:'merchant',x,y:this.field.heightAt(x,z)+.03,z,town:'market-visitor'});}
  }
  this.artTime+=dt;

  if(this.session.acting&&!this.wasActing)for(const npc of this.npcs)if(Math.hypot(npc.x-p.x,npc.z-p.z)<6)this.reactions.set(npc.id,.8);
  this.wasActing=this.session.acting;
  for(const [id,time]of this.reactions)if(time<=dt)this.reactions.delete(id);else this.reactions.set(id,time-dt);
  for(const m of this.root.children){if(m.userData.updateMoonFountain)m.userData.updateMoonFountain(this.artTime,this.session.survival.hour);if(m.userData.moonFountain&&m instanceof THREE.Mesh){const material=m.material as THREE.MeshStandardMaterial;if(material.userData.moonWaterTime)material.userData.moonWaterTime.value=this.artTime;if(material.userData.moonNight)material.userData.moonNight.value=this.session.survival.hour<6||this.session.survival.hour>=18?1:0;material.emissiveIntensity=this.session.survival.hour<6||this.session.survival.hour>=18?1.1:.6;}const rotor=m.children.find(child=>child.name==='windmill-rotor');if(rotor)rotor.rotation.z=-(Math.floor(this.artTime*20)/20)*.8;if(!(m instanceof THREE.Mesh&&updateGroundedBuilding(m,camera))&&m.userData.billboard)camera.getWorldQuaternion(m.quaternion);if(m instanceof THREE.Mesh&&m.userData.beaconLight)m.material.opacity=.65+.3*beaconPulse(this.session.survival.elapsed);if(m instanceof THREE.Mesh&&!Array.isArray(m.material)&&m.material.userData.civicLamp&&!m.userData.moonFountain)updateCivicLamp(m.material as THREE.MeshStandardMaterial,this.session.survival.hour);if(m instanceof THREE.Mesh&&m.userData.townForge)animateStationSprite(m,this.session.survival.hour>=8&&this.session.survival.hour<18,true,this.artTime,.5);}
  for(const plot of this.gardens)if(plot.villageId!=='town:origin')plot.growth=((this.session.survival.elapsed/420+Math.abs(plot.x*.017+plot.z*.023))%1.5)/1.1;this.townFarm.update(this.gardens,camera,true,dt);
  const terrainObstacles=this.naturalColliders();
  if(this.navigationTerrain!==terrainObstacles||!this.navigationBlocked){
   this.navigationTerrain=terrainObstacles;
   this.navigationBlocked=colliderGrid([...this.colliders(),...terrainObstacles]);
  }
  const nav={heightAt:(x:number,z:number)=>this.field.heightAt(x,z),waterLevel:this.field.preset.waterLevel,blocked:this.navigationBlocked,preferred:(x:number,z:number)=>this.session.communityRoads.contains({x,y:this.field.heightAt(x,z),z})};
  this.villageLife?.update(dt,camera,nav,(id,position)=>{this.session.guardDefend(id,position,nav);},nav.preferred);
  for(const ready of this.navigation.step()){const state=this.motion.get(ready.id);if(state?.key===ready.key){state.pending=false;state.route=ready.route??[];if(!ready.route)state.retry=this.artTime+4;}}
    for(let i=0;i<this.npcViews.length;i++){const m=this.npcViews[i],n=this.npcs[i],v=this.motion.get(n.id)!;if(!this.marketVisitorVisible(n.id)){m.visible=false;continue;}const publicResident=this.session.villageAgriculture.realm.residents.find(r=>r.id===n.id),resident=this.session.realm.residents.find(r=>r.id===n.id)??publicResident,h=resident&&!publicResident?(this.session.residentHome(resident.id)??this.session.realm.owned[0]??this.session.house):null;
   if(publicResident){const home=this.session.realm.houses.get(publicResident.home??'');if(home)v.home={x:home.x,z:home.z+4};const work=this.session.publicResidentWork(publicResident.id);if(work)v.work={x:work.x,z:work.z};}
   if(h){v.home={x:h.x,z:h.z+4};const offset={builder:[4,8],processor:[4,3],rancher:[10,10],woodcutter:[-10,6],miner:[10,6],farmer:[6,10],guard:[0,0],artisan:[4,3],ley_keeper:[3,5]}[resident!.role];const plot=[...this.session.farm.plots.values()].find(f=>Math.hypot(f.x-h.x,f.z-h.z)<35);v.work=this.session.residentWork(resident!.id)??(resident!.role==='farmer'&&plot?{x:plot.x+1.4,z:plot.z}:{x:h.x+offset[0],z:h.z+offset[1]});}
   const homeDoor=resident?this.doors.find(d=>d.id===resident.home):undefined;if(homeDoor)v.home={x:homeDoor.x+homeDoor.dx,z:homeDoor.z+homeDoor.dz};
   const clinic=resident?[...(publicResident?this.session.communityStructures:this.session.structures)].filter(b=>b.kind==='herbal_clinic').sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0]:undefined;
   const clinicFacing=buildingFacing(clinic?.rotation),clinicOffset=clinic?(architectureFor(clinic.kind)?.depth??4)/2+1:0,care=resident?{needed:residentNeedsCare(resident),canWork:residentCanWork(resident),clinic:clinic?{x:clinic.x+clinicFacing.x*clinicOffset,z:clinic.z+clinicFacing.z*clinicOffset}:undefined}:undefined;
   const schedule=npcSchedule(this.session.survival.hour,v.home,v.work,resident?.role??n.role,this.session.survival.elapsed,resident?[...this.session.structures,...(publicResident?this.session.communityStructures:[])].filter(b=>b.kind==='dining_hall').map(b=>({x:b.x,z:b.z+5})).sort((a,b)=>Math.hypot(a.x-v.home.x,a.z-v.home.z)-Math.hypot(b.x-v.home.x,b.z-v.home.z))[0]:undefined,care);const routeKey=schedule.key+':'+schedule.target.x.toFixed(2)+':'+schedule.target.z.toFixed(2);if((!n.service||resident)&&(v.key!==routeKey||!v.pending&&!v.route.length&&this.artTime>=v.retry&&Math.hypot(n.x-schedule.target.x,n.z-schedule.target.z)>1.4)){v.key=routeKey;v.route=[];v.pending=true;this.navigation.request(n.id,routeKey,n,schedule.target,nav);}
   v.phase+=dt;while(v.route.length&&Math.hypot(v.route[0].x-n.x,v.route[0].z-n.z)<.15)v.route.shift();let walking=false;
   if(dt>0&&v.route.length&&!this.reactions.has(n.id)){const next=v.route[0],dx=next.x-n.x,dz=next.z-n.z,d=Math.hypot(dx,dz),step=Math.min(d,1.8*dt*this.session.roadMoveFactor(n)),x=n.x+dx/d*step,z=n.z+dz/d*step;if(!nav.blocked(x,z,.3)&&this.field.heightAt(x,z)-this.field.heightAt(n.x,n.z)<=1.02&&this.field.heightAt(n.x,n.z)-this.field.heightAt(x,z)<=2.6){n.x=x;n.z=z;n.y=this.field.heightAt(x,z)+.03;v.heading=Math.atan2(dx,dz);walking=true;}else{v.route=[];v.retry=this.artTime+1;}}
   if(dt>0&&resident?.role==='guard')this.session.guardDefend(n.id,n,{heightAt:nav.heightAt,waterLevel:nav.waterLevel,blocked:nav.blocked});
   if(n.service&&!resident){n.x=v.work.x;n.z=v.work.z;n.y=this.field.heightAt(n.x,n.z)+.03;v.route=[];walking=false;}const rest=(!n.service||!!resident)&&schedule.activity==='rest'&&Math.hypot(n.x-v.home.x,n.z-v.home.z)<2;m.visible=!rest;camera.getWorldQuaternion(m.quaternion);m.position.set(n.x,n.y,n.z);const relative=v.heading-Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]),x=Math.sin(relative),z=Math.cos(relative),direction=Math.abs(x)>.6?1:z<-.3?2:0,working=!v.route.length&&Math.hypot(n.x-schedule.target.x,n.z-schedule.target.z)<2&&schedule.activity==='work'&&!!resident;const actor=n.id==='npc:moc_linh_keeper'?'npc_moc_linh':n.id==='npc:hunter_khai'?'npc_hunter_khai':n.id.startsWith('town:origin:npc:')?n.role==='elder'?elderAppearance(this.session.story.completed):n.role==='smith'?'npc_smith_dong':n.id.endsWith(':fisher')?'npc_fisher_chai':'npc_herbalist_mo':villagerAppearance(n.id),fineKind=n.id==='town:origin:npc:elder'?'lau' as const:n.id==='town:origin:npc:merchant'?'mo' as const:n.id==='town:origin:npc:smith'?'dong' as const:n.id==='town:origin:npc:fisher'?'chai' as const:n.id==='npc:hunter_khai'?'khai' as const:n.role==='guard'?'guard' as const:villagerAppearance(n.id)==='npc_villager_a'?'man' as const:'woman' as const,fine=n.id!=='npc:moc_linh_keeper'?villageActorFrame(fineKind,walking?direction*8+Math.floor(v.phase*7)%8:24+Math.floor(v.phase*2)%8):null,art=fine??(actor?chapterActorFrame(actor,this.reactions.has(n.id)?'hit':working?'act':'walk',direction,this.reactions.has(n.id)?Math.min(3,Math.floor((.8-this.reactions.get(n.id)!)*5)):walking||working?Math.floor(v.phase*(walking?6:3))%4:0):null)??villageFrame(['guard','farmer','rancher'].includes(n.role)?'merchant':n.role as 'merchant'|'smith'|'elder',direction,walking||working?Math.floor(v.phase*(walking?6:3))%4:0,working);if(fine)m.position.y+=2.8*(.9-54/64);if(art){const mat=m.material as THREE.MeshStandardMaterial,frameImage=art.map.image as {width:number;height:number};(mat.userData.spritePixelGrid as THREE.Vector2|undefined)?.set(frameImage.width,frameImage.height);mat.map=art.map;mat.normalMap=art.normalMap;mat.userData.spriteNormalMap=art.normalMap;const glow=art.glowMap??null;if(mat.emissiveMap!==glow){mat.emissiveMap=glow;mat.needsUpdate=true;}mat.emissive.set(glow?'#9ff3ec':'#000000');mat.emissiveIntensity=glow?((this.session.survival.hour<6||this.session.survival.hour>=19)?1:.25):0;mat.color.set('#ffffff');}m.scale.x=direction===1&&x<0?-1:1;
  }

  this.questMarkers?.update(this.npcs.filter((_,i)=>this.npcViews[i]?.visible),camera,this.artTime);
  this.nameplates.update([...this.npcs.filter((_,i)=>this.npcViews[i]?.visible),...(this.villageLife?.nameplatePositions()??[])],camera);
  updateVillageSpriteFocus(camera,[...this.npcs.filter((_,i)=>this.npcViews[i]?.visible),...(this.villageLife?.focusPositions()??[])].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,12));
 }
 private addNpc(n:TownNpc){const art=chapterActorFrame('npc_villager_a','walk',0,0);if(!art)return;this.npcs.push(n);const geo=new THREE.PlaneGeometry(2.8,2.8);geo.translate(0,2.8*(54/64-.5),0);const npcMaterial=createLitSpriteMaterial(art.map,art.normalMap,0,false);const image=art.map.image as {width:number;height:number};npcMaterial.userData.spritePixelGrid=new THREE.Vector2(image.width,image.height);const mesh=new THREE.Mesh(geo,npcMaterial);mesh.layers.set(1);this.root.add(mesh);this.npcViews.push(mesh);const door=this.doors.find(d=>d.id.startsWith(n.town+':'));this.motion.set(n.id,{key:'',route:[],work:{x:n.x,z:n.z},home:door?{x:door.x+door.dx,z:door.z+door.dz}:{x:n.x,z:n.z},phase:0,heading:0,retry:0,pending:false});}
 private marketVisitorVisible(id:string){return !id.startsWith('market-visitor:')||this.session.merchantVisit.open&&[...this.session.structures,...this.session.communityStructures].some(b=>b.kind==='village_market'&&'market-visitor:'+b.id===id);}
 nearbyNpc(p:Point){if(this.session.caveActive||this.session.indoors)return null;return this.npcs.filter(n=>this.marketVisitorVisible(n.id)&&(n.service==='medicine'||n.service==='warehouse'||n.service==='bounty'||this.session.survival.hour>=6&&this.session.survival.hour<=21)&&Math.hypot(p.x-n.x,p.z-n.z)<4).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0]??null;}
 nearDoor(p:Point){return this.doors.filter(d=>Math.hypot(p.x-d.x-d.dx,p.z-d.z-d.dz)<4&&Math.abs(p.y-d.y)<1).sort((a,b)=>Math.hypot(p.x-a.x-a.dx,p.z-a.z-a.dz)-Math.hypot(p.x-b.x-b.dx,p.z-b.z-b.dz))[0];}
 colliders():Collider[]{return [...this.dressingColliders,...this.session.structures.flatMap(architectureBodyColliders),...this.doors.flatMap(d=>d.body??[{x:d.x,z:d.z,radius:2.1*HOUSES[d.tier].scale}])];}
 toggle(p:Point):{x:number;z:number}|string|null{
  if(this.session.realm.active){const home=this.session.activeHomestead;if(this.session.realm.active.purpose==='cellar')return 'Đến bậc thang để lên tầng chính.';if(Math.hypot(p.x,p.z-(home.layout.depth/2-1))>4)return 'Đến vạch cửa để ra ngoài.';const back=this.session.realm.leave();this.syncRoom();return back;}
  const door=this.nearDoor(p);if(!door)return null;this.session.realm.enter(door.id,p);this.session.position=[p.x,p.z];this.syncRoom();const [x,z]=this.session.activeHomestead.local;return {x,z};
 }
 dispose(){this.nameplates.dispose();this.clear();for(const map of this.villageMaps.values())map.dispose();this.villageMaps.clear();this.townFarm.dispose();this.room?.dispose();this.root.removeFromParent();this.roomRoot.removeFromParent();}
}
