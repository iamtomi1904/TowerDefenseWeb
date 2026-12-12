import {SILVER_LAKE} from './chapter-waterworks.ts';
import {SILVER_STAG_HOMES,silverStagOnLand} from './silver-lake-habitat.ts';
import {handcraftedSite} from './handcrafted-sites.ts';
import {TOWER_SUMMIT} from './watchtower.ts';
import {chapterCreatureAt,CHAPTER_CREATURES} from './chapter-creatures.ts';
import {ringAt,chapterRingAt} from './difficulty.ts';
import {ANIMALS} from './catalog-data.ts';
import {createRng} from './noise.ts';
import {rollDrops} from './drop-tables.ts';
import type {Creature,AdventureWorld} from './adventure-session.ts';
export function activeAt(activity:string,hour:number){const h=((hour%24)+24)%24;if(activity==='Ngày')return h>=6&&h<18;if(activity==='Đêm')return h>=18||h<6;if(activity==='Sáng sớm')return h>=5&&h<9;if(activity==='Sáng sớm, chiều')return h>=5&&h<9||h>=16&&h<20;if(activity==='Chiều, đêm')return h>=16||h<6;return true;}
export function slimeQuota(hash:number,density:number,newMoonNight:boolean,unbalancedVillage=false){const expected=density*(newMoonNight?1.5:1)*(unbalancedVillage?1.3:1);return Math.min(4,Math.floor(expected)+(((hash>>>0)%10000)/10000<expected%1?1:0));}
export const isPopulationSlimeId=(id:string)=>/^slime:-?\d+:-?\d+(?::extra[23]?)?$/.test(id);
type Species=keyof typeof ANIMALS;
export interface Animal {variant?:'silver-stag';lastCropDay?:number;luredUntil?:number;luredFood?:string;size?:number;id:string;species:Species;x:number;y:number;z:number;homeX:number;homeZ:number;hp:number;maxHp?:number;state:'rest'|'roam'|'flee'|'chase'|'windup'|'recover';timer:number;phase:number;face:number;heading?:number}
export interface WildlifeFarmContext{day?:number;crops?:readonly {id:string;x:number;y:number;z:number}[];graze?:(plot:string,animal:string)=>boolean;time:number;bait:string|null;targets:readonly {id:string;x:number;y:number;z:number}[];raid:(pen:string,predator:string)=>void}
interface World{visibleAt?(x:number,z:number):boolean;spawnAllowed?(x:number,z:number):boolean;heightAt(x:number,z:number):number;waterLevel:number;blocked(x:number,z:number,r:number):boolean;biomeAt?(x:number,z:number):{temp:number};habitatAt?(x:number,z:number):{moisture:number;canopy:number}}
export class Wildlife {
 readonly slimes=new Map<string,Creature>();readonly slimeRespawns=new Map<string,number>();private slimeRegion='';
 private slimeQueue:{x:number;z:number}[]=[];private animalQueue:{x:number;z:number}[]=[];private slimeAge=0;private swampCursor=0;
 private dormant=new Map<string,Animal>();
 private cells(cx:number,cz:number,radius:number){const cells:{x:number;z:number}[]=[];for(let x=cx-radius;x<=cx+radius;x++)for(let z=cz-radius;z<=cz+radius;z++)cells.push({x,z});return cells;}
 streamSlimes(p:{x:number;z:number},world:AdventureWorld,day:number,killed:Set<string>,protectedAt:(x:number,z:number)=>boolean,anchors:readonly {x:number;z:number}[],chapter?:{newMoonNight:boolean;balance:number;village?:{x:number;z:number}}){
  if(chapter)this.streamSwampResident(p,world,day,killed,protectedAt,chapter.newMoonNight);
  const cx=Math.floor(p.x/36),cz=Math.floor(p.z/36),region=cx+':'+cz+':'+day+':'+(chapter?Number(chapter.newMoonNight)+':'+Number(chapter.balance<30):'legacy');if(region!==this.slimeRegion){this.slimeRegion=region;this.slimeQueue=this.cells(cx,cz,1);}const cell=this.slimeQueue.shift();if(!cell)return;
  for(const [id,m]of this.slimes)if(Math.hypot(m.homeX-p.x,m.homeZ-p.z)>100||m.hp<=0&&(this.slimeRespawns.get(id)??Infinity)<=day&&Math.hypot(m.homeX-p.x,m.homeZ-p.z)>30||protectedAt(m.x,m.z)||world.spawnAllowed?.(m.x,m.z)===false)this.slimes.delete(id);
  if(Math.hypot(p.x-TOWER_SUMMIT.x,p.z-TOWER_SUMMIT.z)<65){
    for(const [index,[dx,dz]] of [[-11,-4],[-8,8],[9,-9],[12,3]].entries()){
      const x=TOWER_SUMMIT.x+dx,z=TOWER_SUMMIT.z+dz,id='slime:-700:'+index;
      const y=world.heightAt(x,z);
      if(this.slimes.has(id)||Math.hypot(x-p.x,z-p.z)<30||world.visibleAt?.(x,z)===true||killed.has(id)&&(this.slimeRespawns.get(id)??Infinity)>day||y<=world.waterLevel+.1||world.blocked(x,z,.7)||protectedAt(x,z))continue;
      killed.delete(id);this.slimeRespawns.delete(id);
      this.slimes.set(id,{id,x,y,z,homeX:x,homeZ:z,hp:30,maxHp:30,state:'roam',timer:0,flash:0,aimX:0,aimZ:0});
    }
  }
  const sx=cell.x,sz=cell.z,hash=Math.abs(Math.imul(sx+117,73856093)^Math.imul(sz-51,19349663)^this.seed),baseX=sx*36+9+hash%18,baseZ=sz*36+9+(hash>>>8)%18;
  const unbalanced=!!chapter?.village&&chapter.balance<30&&Math.hypot(baseX-chapter.village.x,baseZ-chapter.village.z)<50;
  const swamp=handcraftedSite('L13');
  const quota=chapter?(Math.hypot(baseX-swamp.x,baseZ-swamp.z)<90?0:slimeQuota(hash,chapterRingAt(baseX,baseZ,anchors).density,chapter.newMoonNight,unbalanced)):1;
  for(let copy=0;copy<4;copy++){const id='slime:'+sx+':'+sz+(copy?':extra'+(copy>1?copy:''):''),x=baseX+copy%2*5,z=baseZ+Math.floor(copy/2)*5;
   if(copy>=quota){const old=this.slimes.get(id);if(old&&Math.hypot(old.x-p.x,old.z-p.z)>=30&&world.visibleAt?.(old.x,old.z)!==true)this.slimes.delete(id);continue;}
   if(this.slimes.has(id)||Math.hypot(x-p.x,z-p.z)<30||world.visibleAt?.(x,z)===true||killed.has(id)&&(this.slimeRespawns.get(id)??Infinity)>day||Math.hypot(x,z)<45||protectedAt(x,z)||world.spawnAllowed?.(x,z)===false)continue;const y=world.heightAt(x,z);if(y<world.waterLevel+.1||world.blocked(x,z,.7))continue;killed.delete(id);this.slimeRespawns.delete(id);const variant=chapter?chapterCreatureAt(x,z,hash,chapter.newMoonNight):undefined,hp=variant?CHAPTER_CREATURES[variant].hp:chapter&&Math.hypot(x,z)<650?30:Math.round(20*(chapter?chapterRingAt:ringAt)(x,z,anchors).hp);this.slimes.set(id,{id,variant,x,y,z,homeX:x,homeZ:z,hp,maxHp:hp,state:'roam',timer:0,flash:0,aimX:0,aimZ:0});
  }
 }
 private streamSwampResident(p:{x:number;z:number},world:AdventureWorld,day:number,killed:Set<string>,protectedAt:(x:number,z:number)=>boolean,newMoonNight:boolean){
  const swamp=handcraftedSite('L13');if(Math.hypot(p.x-swamp.x,p.z-swamp.z)>180)return;
  // Authored populations are separate from ring density: 7 bog slimes, 3 toads, 4 moonless shades.
  // At most one resident is considered in a frame; the identity and its cooldown never change.
  const index=this.swampCursor++%14,id='slime:-703:'+index,variant=index<7?'bog':index<10?'toad':'shade';
  if(variant==='shade'&&!newMoonNight)return;
  if(this.slimes.has(id)||killed.has(id)&&(this.slimeRespawns.get(id)??Infinity)>day)return;
  const rng=createRng(this.seed^Math.imul(index+1,9137));
  for(let attempt=0;attempt<64;attempt++){
   const angle=rng()*Math.PI*2,radius=25+rng()*59,x=swamp.x+Math.cos(angle)*radius,z=swamp.z+Math.sin(angle)*radius,y=world.heightAt(x,z);
   if(y<=world.waterLevel+.1||world.blocked(x,z,.7)||protectedAt(x,z)||world.spawnAllowed?.(x,z)===false)continue;
   // Visibility never selects a different candidate: returning to a location keeps its authored home.
   if(Math.hypot(x-p.x,z-p.z)<30||world.visibleAt?.(x,z)===true)return;
   const hp=CHAPTER_CREATURES[variant].hp;killed.delete(id);this.slimeRespawns.delete(id);
   this.slimes.set(id,{id,variant,x,y,z,homeX:x,homeZ:z,hp,maxHp:hp,state:'roam',timer:0,flash:0,aimX:0,aimZ:0});return;
  }
 }
 readonly animals=new Map<string,Animal>();private respawn=new Map<string,number>();private region='';private regionAge=0;private forageDays=new Map<string,number>();private protectedAt=(x:number,z:number)=>false;
 private chapterDifficulty=false;private difficultyAt(x:number,z:number){return (this.chapterDifficulty?chapterRingAt:ringAt)(x,z,this.anchors);}
 private anchors:readonly {x:number;z:number}[]=[];private seed:number;constructor(seed:number){this.seed=seed;}
 private suitable(species:Species,x:number,z:number,w:World){const d=w.waterLevel-w.heightAt(x,z);if(species==='animal_giant_eel'&&(d<2||[[4,0],[-4,0],[0,4],[0,-4]].filter(([a,b])=>w.waterLevel-w.heightAt(x+a,z+b)>1.5).length<3))return false;const group=ANIMALS[species].group,temp=w.biomeAt?.(x,z).temp??.6,env=w.habitatAt?.(x,z);const cold=['animal_wolf','animal_bear','animal_trout'].includes(species),warm=['animal_pheasant','animal_hedgehog','animal_catfish'].includes(species);if(cold&&temp>.78||warm&&temp<.32)return false;if(env&&['animal_squirrel','animal_owl','animal_beaver'].includes(species)&&env.canopy<.27)return false;return group==='Dưới nước'?d>(['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(species)?1.1:.2):group==='Bán thủy sinh'?d>-.8&&d<1.5:d<-.1;}
 stream(p:{x:number;z:number},world:World,day:number,protectedAt=(x:number,z:number)=>false,anchors:readonly {x:number;z:number}[]=[],hour=12,chapterDifficulty=false){this.protectedAt=protectedAt;this.anchors=anchors;this.chapterDifficulty=chapterDifficulty;
  const cx=Math.floor(p.x/32),cz=Math.floor(p.z/32),night=hour>=19||hour<5,region=cx+':'+cz+':'+day+':'+Number(night);if(region!==this.region){this.region=region;this.animalQueue=this.cells(cx,cz,2);}const cell=this.animalQueue.shift();if(!cell)return;
  for(const [id,a]of this.animals)if(Math.hypot(a.x-p.x,a.z-p.z)>110){if(this.dormant.size<10000)this.dormant.set(id,{...a});this.animals.delete(id);}
  if(!night)this.animals.delete('animal:-700:1');
  if(Math.hypot(p.x-TOWER_SUMMIT.x,p.z-TOWER_SUMMIT.z)<65){
    const watchtowerAnimals=[['animal_fox',-15,5],['animal_wolf',13,-10]] as const;
    for(const [index,[species,dx,dz]] of watchtowerAnimals.entries()){
      const x=TOWER_SUMMIT.x+dx,z=TOWER_SUMMIT.z+dz,id='animal:-700:'+index;
      if(index===1&&!night||this.animals.has(id)||Math.hypot(x-p.x,z-p.z)<30||world.visibleAt?.(x,z)===true||(this.respawn.get(id)??0)>day||!this.suitable(species,x,z,world)||world.blocked(x,z,.6)||protectedAt(x,z))continue;
      const hp=ANIMALS[species].hp;
      this.animals.set(id,{id,species,x,y:world.heightAt(x,z),z,homeX:x,homeZ:z,hp,maxHp:hp,state:'roam',timer:0,phase:0,face:1});
    }
  }
  this.streamWaterLandmarks(p,world,day,protectedAt);this.streamSilverLake(p,world,day);
  const species=(Object.keys(ANIMALS) as Species[]).filter(id=>ANIMALS[id].group!=='Hang động');
  const a=cell.x,b=cell.z;{
   const id='animal:'+a+':'+b;if(this.animals.has(id)||(this.respawn.get(id)??0)>day)return;
   const sleeping=this.dormant.get(id);if(sleeping){if(Math.hypot(sleeping.x-p.x,sleeping.z-p.z)>=30&&world.visibleAt?.(sleeping.x,sleeping.z)!==true){this.animals.set(id,{...sleeping});this.dormant.delete(id);}return;}
   const rng=createRng(this.seed^Math.imul(a,17389)^Math.imul(b,73939));let s=species[Math.floor(rng()*species.length)];
   // Keep the starter clearing peaceful. Wildlife belongs to its terrain, not any empty cell.
   for(let attempt=0;attempt<12;attempt++){if(attempt&&attempt%4===0)s=species[Math.floor(rng()*species.length)];const x=(a+.1+rng()*.8)*32,z=(b+.1+rng()*.8)*32,y=world.heightAt(x,z);if(['animal_wolf','animal_bear'].includes(s)&&Math.hypot(x,z)<45)continue;if(Math.hypot(x-p.x,z-p.z)<30||world.visibleAt?.(x,z)===true||protectedAt(x,z)||Math.hypot(x,z)<26||!this.suitable(s,x,z,world)||world.spawnAllowed?.(x,z)===false||world.blocked(x,z,.5))continue;
    this.animals.set(id,{id,species:s,x,y:['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(s)?world.waterLevel-1.2:y,z,homeX:x,homeZ:z,maxHp:Math.round(ANIMALS[s].hp*(['animal_wolf','animal_bear'].includes(s)?this.difficultyAt(x,z).hp:1)),hp:Math.round(ANIMALS[s].hp*(['animal_wolf','animal_bear'].includes(s)?this.difficultyAt(x,z).hp:1)),state:'roam',timer:0,phase:rng()*6,face:1});break;
   }
  }
 }
 streamSilverLake(player:{x:number;z:number},world:World,day:number,preview=false){
  if(Math.hypot(player.x-SILVER_LAKE.x,player.z-SILVER_LAKE.z)>105)return;
  for(const home of SILVER_STAG_HOMES){
   if(this.animals.has(home.id)||(this.respawn.get(home.id)??0)>day)continue;
   const sleeping=this.dormant.get(home.id);if(sleeping){this.animals.set(home.id,{...sleeping});this.dormant.delete(home.id);continue;}
   if(!preview&&(Math.hypot(home.x-player.x,home.z-player.z)<25||world.visibleAt?.(home.x,home.z)===true))continue;
   const y=world.heightAt(home.x,home.z);if(!silverStagOnLand(home.x,home.z)||!this.suitable('animal_deer',home.x,home.z,world)||world.blocked(home.x,home.z,.55))continue;
   const hp=ANIMALS.animal_deer.hp;this.animals.set(home.id,{...home,variant:'silver-stag',species:'animal_deer',y,homeX:home.x,homeZ:home.z,hp,maxHp:hp,size:1.25,state:'roam',timer:0,phase:home.x*.3,face:1});
  }
 }
 private streamWaterLandmarks(player:{x:number;z:number},world:World,day:number,protectedAt:(x:number,z:number)=>boolean){
   const habitats=[
     {code:'L08',id:-701,residents:[
     ['animal_duck',.5,42],['animal_duck',1.5,42],['animal_otter',-1,43],
     ['animal_carp',.13,41],['animal_catfish',-.18,40],
     ['animal_crab',.6,45],['animal_shrimp',-.65,45]
     ]},
     {code:'L09',id:-702,residents:[['animal_otter',0,12],['animal_beaver',2.8,11],['animal_trout',.4,10]]}
   ] as const;
   for(const habitat of habitats){
    const site=handcraftedSite(habitat.code);
    if(Math.hypot(player.x-site.x,player.z-site.z)>85)continue;
    for(const [index,[species,direction,radius]] of habitat.residents.entries()){
     const id='animal:'+habitat.id+':'+index;
     if(this.animals.has(id)||(this.respawn.get(id)??0)>day)continue;
     for(let i=0;i<120;i++){
       const angle=direction+.13*(i%8)*((i%2)?-1:1),distance=radius+Math.ceil((i>>3)/2)*((i>>3)%2?1:-1)*2;
       if(distance<3)continue;
       const x=site.x+Math.cos(angle)*distance,z=site.z+Math.sin(angle)*distance;
       if(Math.hypot(x-player.x,z-player.z)<30||world.visibleAt?.(x,z)===true||protectedAt(x,z)||world.spawnAllowed?.(x,z)===false||world.blocked(x,z,.5)||!this.suitable(species,x,z,world))continue;
       const depth=world.waterLevel-world.heightAt(x,z);
       if(species==='animal_crab'||species==='animal_shrimp'){if(depth>1.7)continue;}
       const fish=species==='animal_carp'||species==='animal_catfish'||species==='animal_trout';
       const hp=ANIMALS[species].hp;
       this.animals.set(id,{id,species,x,y:fish?world.waterLevel-1.2:world.heightAt(x,z),z,homeX:x,homeZ:z,hp,maxHp:hp,state:'roam',timer:0,phase:index,face:1});
       break;
     }
    }
   }
 }
 private approach(a:Animal,target:{x:number;z:number},dt:number,world:World,speed:number,avoidWards=false){const dx=target.x-a.x,dz=target.z-a.z,dist=Math.hypot(dx,dz);if(dist<1.6){a.state='rest';return;}const angle=Math.atan2(dx,dz),step=Math.min(dist,speed*dt);let best:{x:number;z:number;score:number}|null=null;for(const turn of [0,.7,-.7,1.4,-1.4]){const x=a.x+Math.sin(angle+turn)*step,z=a.z+Math.cos(angle+turn)*step,y=world.heightAt(x,z),depth=world.waterLevel-y;if(avoidWards&&(this.protectedAt(x,z)||this.protectedAt((x+a.x)/2,(z+a.z)/2)))continue;if(depth>(['animal_duck','animal_beaver'].includes(a.species)?2:.2)||Math.abs(y-world.heightAt(a.x,a.z))>.9||world.blocked(x,z,.35)||world.blocked((x+a.x)/2,(z+a.z)/2,.35))continue;const score=Math.hypot(target.x-x,target.z-z);if(!best||score<best.score)best={x,z,score};}if(best){a.heading=Math.atan2(best.x-a.x,best.z-a.z);a.face=Math.sign(best.x-a.x)||a.face;a.x=best.x;a.z=best.z;a.y=world.heightAt(best.x,best.z);a.state='roam';}else a.state='rest';}
 update(dt:number,p:{x:number;y:number;z:number},world:World,safe:boolean,hurt:(n:number,source?:Animal)=>void,hour=12,farm?:WildlifeFarmContext){
  this.slimeAge+=dt;if(this.slimeAge>=5){this.slimeRegion='';this.slimeAge=0;}
  this.regionAge+=dt;if(this.regionAge>=5){this.region='';this.regionAge=0;}
  for(const a of this.animals.values()){
   if(Math.hypot(a.x-p.x,a.z-p.z)>50)continue;const def=ANIMALS[a.species],d=Math.hypot(a.x-p.x,a.z-p.z),aggressive=['animal_wolf','animal_bear'].includes(a.species)||a.hp<(a.maxHp??def.hp)&&def.attack>0;
   a.timer-=dt;a.phase+=dt;
   if(a.state==='windup'){if(a.timer<=0){if(!safe&&d<2&&Math.abs(p.y-a.y)<.8)hurt(def.attack,a);a.state='recover';a.timer=1.2;}continue;}
   if(a.state==='recover'&&a.timer>0)continue;
   if(farm&&farm.bait&&a.luredFood===farm.bait&&(a.luredUntil??0)>farm.time){this.approach(a,p,dt,world,Math.max(.7,def.speed*.65));continue;}
   if(farm&&['animal_wolf','animal_fox'].includes(a.species)&&d>4){const target=farm.targets.filter(t=>Math.abs(t.y-a.y)<1&&Math.hypot(t.x-a.x,t.z-a.z)<14).sort((u,v)=>Math.hypot(u.x-a.x,u.z-a.z)-Math.hypot(v.x-a.x,v.z-a.z))[0];if(target){if(Math.hypot(a.x-target.x,a.z-target.z)<2.6){farm.raid(target.id,a.id);a.state='rest';}else this.approach(a,target,dt,world,Math.max(.8,def.speed*.45),true);continue;}}
   if(farm?.crops&&farm.graze&&['animal_rabbit','animal_boar'].includes(a.species)&&!aggressive&&d>4&&(a.lastCropDay??0)<(farm.day??1)){
    const crop=farm.crops.filter(t=>Math.abs(t.y-a.y)<.9&&Math.hypot(t.x-a.x,t.z-a.z)<9).sort((u,v)=>Math.hypot(u.x-a.x,u.z-a.z)-Math.hypot(v.x-a.x,v.z-a.z))[0];
    if(crop){if(Math.hypot(crop.x-a.x,crop.z-a.z)<2.6){if(farm.graze(crop.id,a.id)){a.state='rest';a.timer=3;continue;}}else{this.approach(a,crop,dt,world,Math.max(.5,def.speed*.4));continue;}}
   }
   if(a.species==='animal_marsh_frog'){
    a.state=d<8?'flee':a.phase%4<2?'rest':'roam';if(a.state==='rest')continue;
    let tx=a.homeX+Math.sin(a.phase*.4)*3,tz=a.homeZ+Math.cos(a.phase*.4)*3;
    if(a.state==='flee'){
     let best=-Infinity;
     for(let i=0;i<12;i++){const angle=i*Math.PI/6,x=a.x+Math.cos(angle)*4,z=a.z+Math.sin(angle)*4,depth=world.waterLevel-world.heightAt(x,z),score=Math.min(.8,depth)*8+Math.hypot(x-p.x,z-p.z)*.1;if(score>best&&this.suitable(a.species,x,z,world)&&!world.blocked(x,z,.3)){best=score;tx=x;tz=z;}}
    }
    const length=Math.hypot(tx-a.x,tz-a.z),hop=(a.phase*1.4)%1;
    if(length>.1&&hop>.25&&hop<.8){const step=Math.min(length,dt*ANIMALS.animal_marsh_frog.speed),x=a.x+(tx-a.x)/length*step,z=a.z+(tz-a.z)/length*step;if(this.suitable(a.species,x,z,world)&&Math.abs(world.heightAt(x,z)-a.y)<.9&&!world.blocked(x,z,.3)){a.heading=Math.atan2(x-a.x,z-a.z);a.x=x;a.z=z;a.y=world.heightAt(x,z);}}
    continue;
   }
   const active=activeAt(def.activity,hour)||a.hp<(a.maxHp??def.hp);if(!active&&d>2.5&&Math.hypot(a.x-a.homeX,a.z-a.homeZ)<1.5){a.state='rest';continue;}
   if(a.variant==='silver-stag'&&a.hp>=(a.maxHp??def.hp)&&(safe||d>8)&&a.phase%14<6){a.state='rest';continue;}
   const leash=Math.hypot(a.x-a.homeX,a.z-a.homeZ)>15;
   a.state=!leash&&d<8&&!safe?(active&&aggressive?'chase':'flee'):'roam';
   if(a.state==='chase'&&d<1.8){a.state='windup';a.timer=.65;continue;}
   let tx=a.homeX+Math.sin(a.phase*.25+a.homeX)*3,tz=a.homeZ+Math.cos(a.phase*.2+a.homeZ)*3;
   if(a.state==='chase'){tx=p.x;tz=p.z;}if(a.state==='flee'){tx=a.x+(a.x-p.x);tz=a.z+(a.z-p.z);}
   const dist=Math.hypot(tx-a.x,tz-a.z);if(dist<.1)continue;const step=Math.min(dist,def.speed*(a.state==='roam'?.17:.55)*dt),nx=a.x+(tx-a.x)/dist*step,nz=a.z+(tz-a.z)/dist*step;
   if((a.variant!=='silver-stag'||silverStagOnLand(nx,nz))&&(!aggressive||!this.protectedAt(nx,nz))&&world.spawnAllowed?.(nx,nz)!==false&&this.suitable(a.species,nx,nz,world)&&Math.abs(world.heightAt(nx,nz)-world.heightAt(a.x,a.z))<.9&&!world.blocked(nx,nz,.35)){a.heading=Math.atan2(nx-a.x,nz-a.z);a.face=Math.sign(nx-a.x)||a.face;a.x=nx;a.z=nz;a.y=['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(a.species)?world.waterLevel-1.2:world.heightAt(nx,nz);}
  }
 }
 hit(id:string,damage:number,day:number){const a=this.animals.get(id);if(!a)return null;a.hp=Math.max(0,a.hp-damage);a.state=ANIMALS[a.species].attack?'chase':'flee';if(a.hp)return {animal:a,dead:false,drops:{}};
  const drops=rollDrops(this.seed,a.id,ANIMALS[a.species].drops,day);if(['animal_wolf','animal_bear'].includes(a.species)){const multiplier=this.difficultyAt(a.homeX,a.homeZ).loot;for(const key of Object.keys(drops))drops[key as keyof typeof drops]=Math.max(1,Math.round(drops[key as keyof typeof drops]!*multiplier));}this.animals.delete(id);this.respawn.set(id,day+2+(Math.abs(Math.imul(Math.floor(a.homeX),971))%4));return {animal:a,dead:true,drops};
 }
 forageSource(p:{x:number;y:number;z:number},day:number){return [...this.animals.values()].filter(a=>['animal_quail','animal_owl'].includes(a.species)&&(this.forageDays.get(a.id)??0)<day&&Math.hypot(a.homeX-p.x,a.homeZ-p.z)<3.5&&Math.abs(a.y-p.y)<.85).sort((a,b)=>Math.hypot(a.homeX-p.x,a.homeZ-p.z)-Math.hypot(b.homeX-p.x,b.homeZ-p.z))[0];}
 forage(p:{x:number;y:number;z:number},day:number){const a=this.forageSource(p,day);if(!a)return null;this.forageDays.set(a.id,day);return {point:{x:a.homeX,y:a.y,z:a.homeZ},drops:rollDrops(this.seed,'forage:'+a.id,ANIMALS[a.species].drops,day),name:a.species==='animal_owl'?'Lông rụng dưới cây':'Tổ cút rừng'};}
 snapshot(){return {forageDays:[...this.forageDays],animals:[...this.animals.values()].map(a=>({...a})),dormant:[...this.dormant.values()].map(a=>({...a})),respawn:[...this.respawn]};}
 restore(v:unknown){
  const s=v as ReturnType<Wildlife['snapshot']>;if(!s||!Array.isArray(s.animals)||!Array.isArray(s.respawn))return;
  const valid=(a:Animal)=>a&&/^animal:-?\d+:-?\d+$/.test(a.id)&&Object.hasOwn(ANIMALS,a.species)&&[a.x,a.y,a.z,a.hp,a.homeX,a.homeZ].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&a.hp>0&&a.hp<=Math.ceil(ANIMALS[a.species].hp*2.2);
  if(Array.isArray(s.forageDays))for(const [id,day]of s.forageDays.slice(0,10000))if(/^animal:-?\d+:-?\d+$/.test(id)&&Number.isSafeInteger(day)&&day>0)this.forageDays.set(id,day);
  for(const a of s.animals.slice(0,64))if(valid(a))this.animals.set(a.id,{...a,lastCropDay:Number.isSafeInteger(a.lastCropDay)&&a.lastCropDay!>=0?a.lastCropDay:0,luredUntil:Number.isFinite(a.luredUntil)?Math.max(0,Math.min(1e8,a.luredUntil!)):undefined,luredFood:typeof a.luredFood==='string'&&a.luredFood.length<80?a.luredFood:undefined,state:'roam',timer:0,phase:0,face:1});
  if(Array.isArray(s.dormant))for(const a of s.dormant.slice(0,10000))if(valid(a)&&!this.animals.has(a.id))this.dormant.set(a.id,{...a,lastCropDay:Number.isSafeInteger(a.lastCropDay)&&a.lastCropDay!>=0?a.lastCropDay:0,luredUntil:Number.isFinite(a.luredUntil)?Math.max(0,Math.min(1e8,a.luredUntil!)):undefined,luredFood:typeof a.luredFood==='string'&&a.luredFood.length<80?a.luredFood:undefined,state:'roam',timer:0,phase:0,face:1});
  for(const [id,day]of s.respawn.slice(0,10000))if(/^animal:-?\d+:-?\d+$/.test(id)&&Number.isSafeInteger(day)&&day>0){this.respawn.set(id,day);this.dormant.delete(id);}
 }
}
