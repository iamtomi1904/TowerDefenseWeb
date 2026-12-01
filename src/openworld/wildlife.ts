import {chapterCreatureAt,CHAPTER_CREATURES} from './chapter-creatures.ts';
import {ringAt} from './difficulty.ts';
import {ANIMALS} from './catalog-data.ts';
import {createRng} from './noise.ts';
import {rollDrops} from './drop-tables.ts';
import type {Creature,AdventureWorld} from './adventure-session.ts';
export function activeAt(activity:string,hour:number){const h=((hour%24)+24)%24;if(activity==='Ngày')return h>=6&&h<18;if(activity==='Đêm')return h>=18||h<6;if(activity==='Sáng sớm')return h>=5&&h<9;if(activity==='Sáng sớm, chiều')return h>=5&&h<9||h>=16&&h<20;if(activity==='Chiều, đêm')return h>=16||h<6;return true;}
type Species=keyof typeof ANIMALS;
export interface Animal {id:string;species:Species;x:number;y:number;z:number;homeX:number;homeZ:number;hp:number;maxHp?:number;state:'rest'|'roam'|'flee'|'chase'|'windup'|'recover';timer:number;phase:number;face:number;heading?:number}
interface World{spawnAllowed?(x:number,z:number):boolean;heightAt(x:number,z:number):number;waterLevel:number;blocked(x:number,z:number,r:number):boolean;biomeAt?(x:number,z:number):{temp:number};habitatAt?(x:number,z:number):{moisture:number;canopy:number}}
export class Wildlife {
 readonly slimes=new Map<string,Creature>();readonly slimeRespawns=new Map<string,number>();private slimeRegion='';
 streamSlimes(p:{x:number;z:number},world:AdventureWorld,day:number,killed:Set<string>,protectedAt:(x:number,z:number)=>boolean,anchors:readonly {x:number;z:number}[],chapter?:{newMoonNight:boolean;balance:number;village?:{x:number;z:number}}){
  const cx=Math.floor(p.x/36),cz=Math.floor(p.z/36),region=cx+':'+cz+':'+day+':'+(chapter?Number(chapter.newMoonNight)+':'+Number(chapter.balance<30):'legacy');if(region===this.slimeRegion)return;this.slimeRegion=region;
  for(const [id,m]of this.slimes)if(Math.hypot(m.homeX-p.x,m.homeZ-p.z)>100||m.hp<=0&&(this.slimeRespawns.get(id)??Infinity)<=day&&Math.hypot(m.homeX-p.x,m.homeZ-p.z)>30||protectedAt(m.x,m.z)||world.spawnAllowed?.(m.x,m.z)===false)this.slimes.delete(id);
  for(let sx=cx-1;sx<=cx+1;sx++)for(let sz=cz-1;sz<=cz+1;sz++)for(let copy=0;copy<2;copy++){const id='slime:'+sx+':'+sz+(copy?':extra':''),hash=Math.abs(Math.imul(sx+117,73856093)^Math.imul(sz-51,19349663)^this.seed),x=sx*36+9+hash%18+copy*5,z=sz*36+9+(hash>>>8)%18+copy*5;if(copy&&(!chapter?.village||chapter.balance>=30||hash%10>=3||Math.hypot(x-chapter.village.x,z-chapter.village.z)>50))continue;
   if(this.slimes.has(id)||killed.has(id)&&(this.slimeRespawns.get(id)??Infinity)>day||Math.hypot(x,z)<45||protectedAt(x,z)||world.spawnAllowed?.(x,z)===false)continue;const y=world.heightAt(x,z);if(y<world.waterLevel+.1||world.blocked(x,z,.7))continue;killed.delete(id);this.slimeRespawns.delete(id);const variant=chapter?chapterCreatureAt(x,z,hash,chapter.newMoonNight):undefined,hp=variant?CHAPTER_CREATURES[variant].hp:chapter&&Math.hypot(x,z)<650?30:Math.round(20*ringAt(x,z,anchors).hp);this.slimes.set(id,{id,variant,x,y,z,homeX:x,homeZ:z,hp,maxHp:hp,state:'roam',timer:0,flash:0,aimX:0,aimZ:0});
  }
 }
 readonly animals=new Map<string,Animal>();private respawn=new Map<string,number>();private region='';private regionAge=0;private forageDays=new Map<string,number>();private protectedAt=(x:number,z:number)=>false;
 private anchors:readonly {x:number;z:number}[]=[];private seed:number;constructor(seed:number){this.seed=seed;}
 private suitable(species:Species,x:number,z:number,w:World){const d=w.waterLevel-w.heightAt(x,z);if(species==='animal_giant_eel'&&(d<2||[[4,0],[-4,0],[0,4],[0,-4]].filter(([a,b])=>w.waterLevel-w.heightAt(x+a,z+b)>1.5).length<3))return false;const group=ANIMALS[species].group,temp=w.biomeAt?.(x,z).temp??.6,env=w.habitatAt?.(x,z);const cold=['animal_wolf','animal_bear','animal_trout'].includes(species),warm=['animal_pheasant','animal_hedgehog','animal_catfish'].includes(species);if(cold&&temp>.78||warm&&temp<.32)return false;if(env&&['animal_squirrel','animal_owl','animal_beaver'].includes(species)&&env.canopy<.27)return false;return group==='Dưới nước'?d>(['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(species)?1.1:.2):group==='Bán thủy sinh'?d>-.8&&d<1.5:d<-.1;}
 stream(p:{x:number;z:number},world:World,day:number,protectedAt=(x:number,z:number)=>false,anchors:readonly {x:number;z:number}[]=[]){this.protectedAt=protectedAt;this.anchors=anchors;
  const cx=Math.floor(p.x/32),cz=Math.floor(p.z/32),region=cx+':'+cz+':'+day;if(region===this.region)return;this.region=region;
  const species=(Object.keys(ANIMALS) as Species[]).filter(id=>ANIMALS[id].group!=='Hang động');
  for(let a=cx-2;a<=cx+2;a++)for(let b=cz-2;b<=cz+2;b++){
   const id='animal:'+a+':'+b;if(this.animals.has(id)||(this.respawn.get(id)??0)>day)continue;
   const rng=createRng(this.seed^Math.imul(a,17389)^Math.imul(b,73939));let s=species[Math.floor(rng()*species.length)];
   // Keep the starter clearing peaceful. Wildlife belongs to its terrain, not any empty cell.
   for(let attempt=0;attempt<12;attempt++){if(attempt&&attempt%4===0)s=species[Math.floor(rng()*species.length)];const x=(a+.1+rng()*.8)*32,z=(b+.1+rng()*.8)*32,y=world.heightAt(x,z);if(['animal_wolf','animal_bear'].includes(s)&&Math.hypot(x,z)<45)continue;if(Math.hypot(x-p.x,z-p.z)<14||protectedAt(x,z)||Math.hypot(x,z)<26||!this.suitable(s,x,z,world)||world.spawnAllowed?.(x,z)===false||world.blocked(x,z,.5))continue;
    this.animals.set(id,{id,species:s,x,y:['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(s)?world.waterLevel-1.2:y,z,homeX:x,homeZ:z,maxHp:Math.round(ANIMALS[s].hp*(['animal_wolf','animal_bear'].includes(s)?ringAt(x,z,this.anchors).hp:1)),hp:Math.round(ANIMALS[s].hp*(['animal_wolf','animal_bear'].includes(s)?ringAt(x,z,this.anchors).hp:1)),state:'roam',timer:0,phase:rng()*6,face:1});break;
   }
  }
  for(const [id,a]of this.animals)if(Math.hypot(a.homeX-p.x,a.homeZ-p.z)>110)this.animals.delete(id);
 }
 update(dt:number,p:{x:number;y:number;z:number},world:World,safe:boolean,hurt:(n:number,source?:Animal)=>void,hour=12){
  this.regionAge+=dt;if(this.regionAge>=5){this.region='';this.regionAge=0;}
  for(const a of this.animals.values()){
   if(Math.hypot(a.x-p.x,a.z-p.z)>50)continue;const def=ANIMALS[a.species],d=Math.hypot(a.x-p.x,a.z-p.z),aggressive=['animal_wolf','animal_bear'].includes(a.species)||a.hp<(a.maxHp??def.hp)&&def.attack>0;
   a.timer-=dt;a.phase+=dt;
   if(a.state==='windup'){if(a.timer<=0){if(!safe&&d<2&&Math.abs(p.y-a.y)<.8)hurt(def.attack,a);a.state='recover';a.timer=1.2;}continue;}
   if(a.state==='recover'&&a.timer>0)continue;
   const active=activeAt(def.activity,hour)||a.hp<(a.maxHp??def.hp);if(!active&&d>2.5&&Math.hypot(a.x-a.homeX,a.z-a.homeZ)<1.5){a.state='rest';continue;}
   const leash=Math.hypot(a.x-a.homeX,a.z-a.homeZ)>15;
   a.state=!leash&&d<8&&!safe?(active&&aggressive?'chase':'flee'):'roam';
   if(a.state==='chase'&&d<1.8){a.state='windup';a.timer=.65;continue;}
   let tx=a.homeX+Math.sin(a.phase*.25+a.homeX)*3,tz=a.homeZ+Math.cos(a.phase*.2+a.homeZ)*3;
   if(a.state==='chase'){tx=p.x;tz=p.z;}if(a.state==='flee'){tx=a.x+(a.x-p.x);tz=a.z+(a.z-p.z);}
   const dist=Math.hypot(tx-a.x,tz-a.z);if(dist<.1)continue;const step=Math.min(dist,def.speed*(a.state==='roam'?.17:.55)*dt),nx=a.x+(tx-a.x)/dist*step,nz=a.z+(tz-a.z)/dist*step;
   if((!aggressive||!this.protectedAt(nx,nz))&&world.spawnAllowed?.(nx,nz)!==false&&this.suitable(a.species,nx,nz,world)&&Math.abs(world.heightAt(nx,nz)-world.heightAt(a.x,a.z))<.9&&!world.blocked(nx,nz,.35)){a.heading=Math.atan2(nx-a.x,nz-a.z);a.face=Math.sign(nx-a.x)||a.face;a.x=nx;a.z=nz;a.y=['animal_carp','animal_catfish','animal_trout','animal_giant_eel'].includes(a.species)?world.waterLevel-1.2:world.heightAt(nx,nz);}
  }
 }
 hit(id:string,damage:number,day:number){const a=this.animals.get(id);if(!a)return null;a.hp=Math.max(0,a.hp-damage);a.state=ANIMALS[a.species].attack?'chase':'flee';if(a.hp)return {animal:a,dead:false,drops:{}};
  const drops=rollDrops(this.seed,a.id,ANIMALS[a.species].drops,day);if(['animal_wolf','animal_bear'].includes(a.species)){const multiplier=ringAt(a.homeX,a.homeZ,this.anchors).loot;for(const key of Object.keys(drops))drops[key as keyof typeof drops]=Math.max(1,Math.round(drops[key as keyof typeof drops]!*multiplier));}this.animals.delete(id);this.respawn.set(id,day+2+(Math.abs(Math.imul(Math.floor(a.homeX),971))%4));return {animal:a,dead:true,drops};
 }
 forageSource(p:{x:number;y:number;z:number},day:number){return [...this.animals.values()].filter(a=>['animal_quail','animal_owl'].includes(a.species)&&(this.forageDays.get(a.id)??0)<day&&Math.hypot(a.homeX-p.x,a.homeZ-p.z)<3.5&&Math.abs(a.y-p.y)<.85).sort((a,b)=>Math.hypot(a.homeX-p.x,a.homeZ-p.z)-Math.hypot(b.homeX-p.x,b.homeZ-p.z))[0];}
 forage(p:{x:number;y:number;z:number},day:number){const a=this.forageSource(p,day);if(!a)return null;this.forageDays.set(a.id,day);return {point:{x:a.homeX,y:a.y,z:a.homeZ},drops:rollDrops(this.seed,'forage:'+a.id,ANIMALS[a.species].drops,day),name:a.species==='animal_owl'?'Lông rụng dưới cây':'Tổ cút rừng'};}
 snapshot(){return {forageDays:[...this.forageDays],animals:[...this.animals.values()].map(a=>({...a})),respawn:[...this.respawn]};}
 restore(v:unknown){const s=v as ReturnType<Wildlife['snapshot']>;if(!s||!Array.isArray(s.animals)||!Array.isArray(s.respawn))return;if(Array.isArray(s.forageDays))for(const [id,day]of s.forageDays.slice(0,10000))if(/^animal:-?\d+:-?\d+$/.test(id)&&Number.isSafeInteger(day)&&day>0)this.forageDays.set(id,day);for(const a of s.animals.slice(0,64))if(a&&/^animal:-?\d+:-?\d+$/.test(a.id)&&Object.hasOwn(ANIMALS,a.species)&&[a.x,a.y,a.z,a.hp,a.homeX,a.homeZ].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&a.hp>0&&a.hp<=Math.ceil(ANIMALS[a.species].hp*2.2))this.animals.set(a.id,{...a,state:'roam',timer:0,phase:0,face:1});for(const [id,day]of s.respawn.slice(0,10000))if(/^animal:-?\d+:-?\d+$/.test(id)&&Number.isSafeInteger(day)&&day>0)this.respawn.set(id,day);}
}
