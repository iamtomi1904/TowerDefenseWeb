import type {AdventureSession,AdventureWorld,Creature,Point} from './adventure-session.ts';
import {fullMoonNight} from './magic.ts';
export const CHAPTER_BOSSES={
 rot:{name:'Vua Slime Mục',art:'boss_slime_king_rot',x:-458,z:474,hp:400,damage:24,size:5},
 roots:{name:'Thủ Hộ Rễ',art:'boss_root_guardian',x:0,z:-558,hp:600,damage:28,size:5.8},
 eel:{name:'Lươn Chúa',art:'monster_eel_lord',x:-252,z:84,hp:220,damage:20,size:4},
 wolf:{name:'Sói Bạch Mao',art:'monster_wolf_alpha',x:260,z:300,hp:180,damage:22,size:3.5}
} as const;
export type ChapterBossId=keyof typeof CHAPTER_BOSSES;
export const ROT_FLOOD={x:CHAPTER_BOSSES.rot.x,z:CHAPTER_BOSSES.rot.z,inner:6,outer:13} as const;
const GUARDIAN_RETURN_SECONDS=3.2;
export interface ChapterBoss{id:string;kind:ChapterBossId;x:number;y:number;z:number;hp:number;phase:number;state:'idle'|'hunt'|'windup'|'recover'|'dive'|'dead';timer:number;attack:number;aimX:number;aimZ:number;bound:number;flash:number;adds:boolean;enraged:boolean;shot:number}
export interface Telegraph{x:number;z:number;radius:number;length?:number;angle?:number;remaining:number;duration:number;damage:number;kind:'slam'|'sweep'|'roots'|'roar'|'tail'|'charge'|'glob'|'surface'|'wave';fromX?:number;fromZ?:number;boss:ChapterBossId}
export interface EncounterSave{version:1;bosses:{kind:ChapterBossId;hp:number;adds:boolean;enraged:boolean}[];defeated:ChapterBossId[]}
export function waveFront(t:Telegraph,remaining=t.remaining){
 return Math.max(0,Math.min(1,1-remaining/t.duration))*t.radius;
}
/** Arena attacks use locked aim and delayed ground shapes; visual frames have no combat authority. */
export class ChapterEncounters{
 readonly bosses=new Map<ChapterBossId,ChapterBoss>();readonly defeated=new Set<ChapterBossId>();readonly telegraphs:Telegraph[]=[];private g:AdventureSession;
 constructor(g:AdventureSession){this.g=g;}
 get guardianReturnProgress(){
   if(!this.defeated.has('roots'))return 0;
   return 1-Math.max(0,this.bosses.get('roots')?.timer??0)/GUARDIAN_RETURN_SECONDS;
 }
 get rotFloodActive(){
   const boss=this.bosses.get('rot');
   return !!boss&&boss.hp>0&&boss.phase>=2;
 }
 rotFloodAt(p:Point,ground:number){
   const distance=Math.hypot(p.x-ROT_FLOOD.x,p.z-ROT_FLOOD.z);
   return this.rotFloodActive&&distance>=ROT_FLOOD.inner&&distance<=ROT_FLOOD.outer&&p.y-ground<.55;
 }
 advanceRotFeed(mob:Creature,dt:number,world:AdventureWorld){
   const boss=this.bosses.get('rot');
   if(!boss?.enraged||boss.hp<=0||mob.hp<=0||!mob.id.startsWith('slime:chapter:boss:rot:3:'))return false;
   const dx=boss.x-mob.x,dz=boss.z-mob.z,distance=Math.hypot(dx,dz);
   if(distance<=1.35){
     mob.hp=0;
     mob.state='dead';
     this.g.killed.add(mob.id);
     boss.hp=Math.min(CHAPTER_BOSSES.rot.hp,boss.hp+25);
     return true;
   }
   const travelled=Math.min(distance,2.55*dt),x=mob.x+dx/distance*travelled,z=mob.z+dz/distance*travelled,y=world.heightAt(x,z);
   if(!world.blocked(x,z,.35)&&Math.abs(y-mob.y)<=.9){
     mob.x=x;mob.y=y;mob.z=z;mob.state='chase';
   }
   return true;
 }
 private eligible(id:ChapterBossId){const g=this.g,p=g.chapter.puzzles;if(id==='rot')return p.solved.has('purify');if(id==='roots')return g.story.completed.has('main:09_dream');if(id==='eel')return p.solved.has('mirror')&&(g.survival.hour>=19||g.survival.hour<5);return fullMoonNight(g.survival.day,g.survival.hour);}
 private create(kind:ChapterBossId,world:AdventureWorld){const d=CHAPTER_BOSSES[kind],b:ChapterBoss={id:'chapter-boss:'+kind,kind,x:d.x,y:world.heightAt(d.x,d.z),z:d.z,hp:d.hp,phase:1,state:'idle',timer:1.5,attack:0,aimX:d.x,aimZ:d.z,bound:0,flash:0,adds:false,enraged:false,shot:10};this.bosses.set(kind,b);return b;}
 private dive(b:ChapterBoss,world:AdventureWorld){const spots=[[-255,83],[-252,88],[-248,85],[-252,72]],valid=spots.filter(([x,z])=>world.heightAt(x,z)<world.waterLevel-.5),pt=(valid.length?valid:spots)[b.attack%Math.max(1,valid.length||spots.length)];b.state='dive';b.timer=1;this.telegraphs.push({boss:'eel',x:pt[0],z:pt[1],radius:1,remaining:1,duration:1,damage:0,kind:'surface'});}
 private addTelegraph(b:ChapterBoss,p:Point,world:AdventureWorld){const d=CHAPTER_BOSSES[b.kind],angle=Math.atan2(p.x-b.x,p.z-b.z);b.aimX=p.x;b.aimZ=p.z;
  const base={boss:b.kind,damage:d.damage,remaining:b.kind==='roots'?.9:.8,duration:b.kind==='roots'?.9:.8};
  if(b.kind==='roots'&&b.attack%3===0)this.telegraphs.push({...base,x:b.x,z:b.z,radius:1.3,length:8,angle,kind:'sweep'});
  else if(b.kind==='roots'&&b.attack%3===1)for(let i=0;i<5;i++){const a=i*2.399;this.telegraphs.push({...base,x:p.x+Math.sin(a)*i*.7,z:p.z+Math.cos(a)*i*.7,radius:1,kind:'roots'});}
  else if(b.kind==='roots')this.telegraphs.push({...base,x:b.x,z:b.z,radius:5,kind:'roar'});
  else if(b.kind==='wolf'){
    let length=0,y=b.y;
    for(let next=.4;next<=8+.001;next+=.4){
      const x=b.x+Math.sin(angle)*next,z=b.z+Math.cos(angle)*next,ground=world.heightAt(x,z);
      if(world.blocked(x,z,.8)||ground<=world.waterLevel||Math.abs(ground-y)>.55)break;
      length=next;y=ground;
    }
    this.telegraphs.push({...base,x:b.x,z:b.z,radius:1.5,length,angle,kind:'charge'});
  }
  else this.telegraphs.push({...base,x:b.kind==='eel'?b.x:p.x,z:b.kind==='eel'?b.z:p.z,radius:b.kind==='eel'?5:4,kind:b.kind==='eel'?'tail':'slam'});
  b.attack++;b.state='windup';b.timer=base.duration;
 }
 private summon(b:ChapterBoss,count:number,phase=b.phase){for(let i=0;i<count;i++){const a=i*Math.PI*2/count,x=b.x+Math.sin(a)*6,z=b.z+Math.cos(a)*6;if(b.kind==='wolf'){const id='animal:chapter:wolf:'+i;if(!this.g.wildlife.animals.has(id))this.g.wildlife.animals.set(id,{id,species:'animal_wolf',x,y:b.y,z,homeX:x,homeZ:z,hp:35,maxHp:35,state:'chase',timer:.6,phase:0,face:1});continue;}const id='slime:chapter:boss:'+b.kind+':'+phase+':'+i;if(this.g.creatures.has(id)||this.g.killed.has(id))continue;this.g.creatures.set(id,{id,variant:'bog',x,y:b.y,z,homeX:x,homeZ:z,hp:45,maxHp:45,state:'roam',timer:.7,flash:0,aimX:0,aimZ:0});}}
 update(dt:number,p:Point,world:AdventureWorld){if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);const pending=[...this.telegraphs],g=this.g;if(g.indoors||g.caveActive||g.dead){this.telegraphs.length=0;return;}for(const kind of Object.keys(CHAPTER_BOSSES)as ChapterBossId[]){const def=CHAPTER_BOSSES[kind],distance=Math.hypot(p.x-def.x,p.z-def.z);let b=this.bosses.get(kind);if(this.defeated.has(kind)){if(kind==='roots'&&b)b.timer=Math.max(0,b.timer-dt);continue;}if(!b&&distance<45&&this.eligible(kind)){b=this.create(kind,world);if(kind==='eel')this.dive(b,world);}if(!b)continue;
   if(kind==='wolf'&&!this.eligible(kind)){
     this.bosses.delete(kind);
     for(const id of g.wildlife.animals.keys())if(id.startsWith('animal:chapter:wolf:'))g.wildlife.animals.delete(id);
     this.telegraphs.splice(0,this.telegraphs.length,...this.telegraphs.filter(t=>t.boss!==kind));
     continue;
   }
   b.y=kind==='eel'?Math.max(world.heightAt(b.x,b.z),world.waterLevel-.6):world.heightAt(b.x,b.z);b.flash=Math.max(0,b.flash-dt);b.bound=Math.max(0,b.bound-dt);
   if(distance>30||!this.eligible(kind)){if(distance>30||!this.eligible(kind)){b.hp=def.hp;b.state='idle';b.x=def.x;b.z=def.z;b.adds=false;b.enraged=false;b.phase=1;this.telegraphs.splice(0,this.telegraphs.length,...this.telegraphs.filter(t=>t.boss!==kind));}continue;}
   if(b.hp<=0)continue;if(kind==='roots'&&!g.chapter.puzzles.solved.has('roots')){b.state='idle';b.timer=1.5;continue;}if(kind==='rot'){b.phase=b.hp<def.hp*.25?3:b.hp<=def.hp*.6?2:1;if(b.phase>=2&&!b.adds){b.adds=true;this.summon(b,3,2);}if(b.phase===3&&!b.enraged){b.enraged=true;this.summon(b,3);}b.shot-=dt;if(b.shot<=0){b.shot=10;for(let i=-1;i<=1;i++)this.telegraphs.push({x:p.x+i*2,z:p.z+Math.abs(i),radius:1.1,remaining:1.1,duration:1.1,damage:16,kind:'glob',fromX:b.x,fromZ:b.z,boss:kind});}}
   if(kind==='roots')b.phase=b.hp<def.hp*.5?2:1;if(kind==='wolf'&&!b.adds&&b.hp<def.hp*.75){b.adds=true;this.summon(b,3);}
   if(b.state==='dive'||kind==='eel'&&b.state==='idle'){
     if(!this.telegraphs.some(t=>t.boss==='eel'&&t.kind==='surface'))this.dive(b,world);
     continue;
   }if(b.bound>0)continue;b.timer-=dt;if(b.state==='windup'){if(b.timer<=0){b.state='recover';b.timer=1.2;}continue;}if(b.state==='recover'){if(b.timer<=0){if(kind==='eel')this.dive(b,world);else{b.state='hunt';b.timer=.8;}}continue;}
   const dx=p.x-b.x,dz=p.z-b.z,r=Math.hypot(dx,dz);if(r>4.2&&kind!=='eel'){const speed=kind==='wolf'?3.2:kind==='roots'?1.1:b.phase>=2?1.8:1.2,x=b.x+dx/r*speed*dt,z=b.z+dz/r*speed*dt;if(!world.blocked(x,z,.8)&&Math.abs(world.heightAt(x,z)-b.y)<.9){b.x=x;b.z=z;}}if(b.timer<=0&&r<(kind==='roots'?11:kind==='wolf'?12:7))this.addTelegraph(b,p,world);
  }
  for(const t of pending){if(!this.telegraphs.includes(t))continue;if(t.boss==='roots'&&(this.bosses.get('roots')?.bound??0)>0)continue;t.remaining-=dt;if(t.kind==='wave'){const distance=Math.hypot(p.x-t.x,p.z-t.z),before=waveFront(t,t.remaining+dt),after=waveFront(t);if(distance>=before-.45&&distance<=after+.45&&p.y-world.heightAt(p.x,p.z)<.65)g.hurtInCave(t.damage,p,'Sóng bùn');if(t.remaining<=0)this.telegraphs.splice(this.telegraphs.indexOf(t),1);continue;}if(t.remaining>0)continue;this.telegraphs.splice(this.telegraphs.indexOf(t),1);if(t.kind==='surface'){const b=this.bosses.get('eel');if(b&&b.hp>0){b.x=t.x;b.z=t.z;b.y=Math.max(world.heightAt(t.x,t.z),world.waterLevel-.6);b.state='hunt';b.timer=1.5;}continue;}if(t.kind==='charge'&&t.length&&t.angle!==undefined){const wolf=this.bosses.get('wolf');if(wolf&&wolf.hp>0){wolf.x=t.x+Math.sin(t.angle)*t.length;wolf.z=t.z+Math.cos(t.angle)*t.length;wolf.y=world.heightAt(wolf.x,wolf.z);}}if(t.kind==='roots')g.chapter.effects.push({id:'root-eruption',at:{x:t.x,y:world.heightAt(t.x,t.z),z:t.z}});if(t.kind==='slam'&&t.boss==='rot')this.telegraphs.push({...t,kind:'wave',damage:16,radius:6,remaining:.75,duration:.75});const dx=p.x-t.x,dz=p.z-t.z;let inside=Math.hypot(dx,dz)<t.radius;if(t.length!==undefined){const along=dx*Math.sin(t.angle!)+dz*Math.cos(t.angle!),cross=dx*Math.cos(t.angle!)-dz*Math.sin(t.angle!);inside=along>=-.5&&along<t.length&&Math.abs(cross)<t.radius;}if(inside){if(t.kind==='roar'){g.magic.buffs.delete('shield');const length=Math.hypot(dx,dz)||1,x=p.x+dx/length*2,z=p.z+dz/length*2;if(!world.blocked(x,z,.4)&&Math.abs(world.heightAt(x,z)-p.y)<.8)g.chapter.relocate={x,z,exitSpace:false};}g.hurtInCave(t.damage,p,CHAPTER_BOSSES[t.boss].name);}}
 }
 shielded(kind:ChapterBossId){return kind==='roots'&&!this.g.chapter.puzzles.solved.has('roots');}
 target(point:Point){return [...this.bosses.values()].find(b=>b.hp>0&&b.state!=='dive'&&Math.hypot(point.x-b.x,point.z-b.z)<2.6);}
 hit(kind:ChapterBossId,damage:number,magic=false){const b=this.bosses.get(kind);if(!b||b.hp<=0||b.state==='dive'||!Number.isFinite(damage)||damage<=0)return false;if(kind==='roots'&&!this.g.chapter.puzzles.solved.has('roots'))return false;const n=Math.round(damage*(magic&&kind==='rot'&&b.hp<CHAPTER_BOSSES.rot.hp*.25?2:1));b.hp=Math.max(0,b.hp-n);b.flash=.18;this.g.emitCombat({...b,type:b.hp?'hit':'kill',kind:CHAPTER_BOSSES[kind].art,text:CHAPTER_BOSSES[kind].name+' · −'+n+' máu'});if(!b.hp){b.state='dead';this.defeated.add(kind);this.telegraphs.splice(0,this.telegraphs.length,...this.telegraphs.filter(t=>t.boss!==kind));this.g.survival.gainXp(kind==='roots'?180:100);if(kind==='rot'){this.g.loot.spawnQuest('item_white_mask',b,'outside');this.g.loot.spawnQuest('rot_core_purified',{x:b.x+.8,y:b.y,z:b.z},'outside');this.g.loot.spawn({black_sap:5,lam_crystal:2},b,'outside');}if(kind==='roots'){b.timer=GUARDIAN_RETURN_SECONDS;const {day,hour}=this.g.survival;this.g.realm.quests.add('forest:awakening:'+(hour<5?Math.max(0,day-1):day));}if(kind==='roots')this.g.chapter.notices.push('Thủ Hộ quỳ xuống. Một người giữ đèn bước tới gốc Cây Mẹ · G.');if(kind==='eel'){this.g.loot.spawnQuest('seal_shard_2',{x:CHAPTER_BOSSES.eel.x,y:b.y+.12,z:CHAPTER_BOSSES.eel.z},'outside');this.g.loot.spawn({silver_scale:3,eel_lord_fang:1} as import('./homestead.ts').Cost,b,'outside');}if(kind==='wolf')this.g.chapter.finishSide('side:alpha_wolf');this.g.chapter.progressStory();}return true;}
 bind(point:Point,range:number){const b=[...this.bosses.values()].filter(b=>b.hp>0&&b.state!=='dive'&&(b.kind!=='roots'||b.hp<CHAPTER_BOSSES.roots.hp*.5&&!this.shielded('roots'))&&Math.hypot(b.x-point.x,b.z-point.z)<range).sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0];if(b)b.bound=1;return !!b;}
 snapshot():EncounterSave{return {version:1,bosses:[...this.bosses.values()].map(({kind,hp,adds,enraged})=>({kind,hp,adds,enraged})),defeated:[...this.defeated]};}
 restore(v:unknown){const s=v as EncounterSave;if(s?.version!==1)return;this.defeated.clear();this.bosses.clear();this.telegraphs.length=0;if(Array.isArray(s.defeated))for(const id of s.defeated)if(Object.hasOwn(CHAPTER_BOSSES,id))this.defeated.add(id);if(Array.isArray(s.bosses))for(const b of s.bosses)if(b&&Object.hasOwn(CHAPTER_BOSSES,b.kind)&&Number.isFinite(b.hp)&&b.hp>0){const def=CHAPTER_BOSSES[b.kind];const mob=this.create(b.kind,{heightAt:()=>0,blocked:()=>false,waterLevel:-2});mob.hp=Math.min(def.hp,b.hp);mob.adds=b.adds===true;mob.enraged=b.enraged===true;}}
}
