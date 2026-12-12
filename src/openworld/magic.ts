export const RUNES={
  mam:{name:'Mầm',glyph:'ᛉ',color:'#b5ef85'},hoa:{name:'Hỏa',glyph:'△',color:'#9ff3ec'},thuy:{name:'Thủy',glyph:'≋',color:'#8cdce9'},thach:{name:'Thạch',glyph:'◇',color:'#c9d2e1'},phong:{name:'Phong',glyph:'〰',color:'#c8ffe8'},re:{name:'Rễ',glyph:'Ѱ',color:'#c5b197'},nhan:{name:'Nhãn',glyph:'◈',color:'#ddd2f5'},mon:{name:'Môn',glyph:'∩',color:'#8ce4db'}
} as const;
export type RuneId=keyof typeof RUNES;
/** Midnight belongs to the same night that began on the preceding day. */
export function nightKey(day:number,hour:number){return Math.max(0,day-(hour<6?1:0));}
export const SPELLS={
  light:{name:'Ánh Lam',runes:['hoa','nhan'],cost:8,cooldown:5,duration:20,range:6,description:'Sáng quanh người, xua Sương Mục và đốt rễ đen.'},
  grow:{name:'Gọi Mầm',runes:['mam','thuy'],cost:15,cooldown:1,duration:0,range:6,description:'Đẩy cây sang giai đoạn kế tiếp. Mỗi ô chỉ nhận một lần/ngày.'},
  shield:{name:'Khiên Lá',runes:['mam','thach'],cost:12,cooldown:8,duration:8,range:0,description:'Hấp thụ 25 sát thương trong tối đa 8 giây.'},
  bind:{name:'Rễ Trói',runes:['re','thach'],cost:14,cooldown:10,duration:2,range:10,description:'Giữ quái 2 giây, boss 1 giây.'},
  bolt:{name:'Tia Lửa Lam',runes:['hoa','phong'],cost:6,cooldown:1.2,duration:0,range:14,description:'18 sát thương; gấp đôi khi trúng lõi Vua Slime Mục.'},
  sight:{name:'Mắt Mạch',runes:['nhan','mon'],cost:5,cooldown:5,duration:30,range:30,description:'Thấy Linh Mạch, vật ẩn và đá bước ảo.'},
  gate:{name:'Cửa Lam',runes:['mon','phong'],cost:20,cooldown:300,duration:0,range:0,description:'Về Đèn Hiệu hoặc Trụ Lam đã thức gần nhất.'},
  root_bridge:{name:'Cầu Rễ',runes:['re','phong'],cost:10,cooldown:15,duration:20,range:12,description:'Gọi một lối rễ tạm qua đoạn nước trước mặt.'}
} as const;
export type SpellId=keyof typeof SPELLS;
export type MagicBuffId=SpellId|'rot_antidote'|'mana_potion'|'lotus_soup'|'honey';
export const CHAPTER_CONSUMABLES=['mana_potion','rot_antidote','spirit_water','rot_mushroom','lotus_soup','honey'] as const;
export const CONSUMABLE_BUFFS={mana_potion:{name:'Linh Lực',duration:10},lotus_soup:{name:'Ấm Canh Sen',duration:20},rot_antidote:{name:'Kháng Mục',duration:180},honey:{name:'Mật Ong',duration:30}} as const;
export interface MagicSave {version:1;mana:number;runes:string[];rank?:number;known?:string[];cooldowns?:Partial<Record<SpellId,number>>;buffs?:{id:MagicBuffId;remaining:number;strength:number}[];last?:SpellId}
export interface CastResult {ok:boolean;message:string;spell?:SpellId;strength?:number}
export class MagicState {
  mana=50;rank:0|1|2=0;readonly runes=new Set<string>();readonly known=new Set<SpellId>();last:SpellId='light';
  readonly cooldowns:Partial<Record<SpellId,number>>={};readonly buffs=new Map<MagicBuffId,{remaining:number;strength:number}>();
  get maxMana(){return 50+this.rank*15;}
  promote(rank:0|1|2){if(rank>this.rank){const increase=(rank-this.rank)*15;this.rank=rank;this.mana=Math.min(this.maxMana,this.mana+increase);}}
  hasBuff(id:MagicBuffId){return (this.buffs.get(id)?.remaining??0)>0;}
  addBuff(id:MagicBuffId,duration:number,strength=1){this.buffs.set(id,{remaining:duration,strength});}
  tick(dt:number,unlocked:boolean,nearBeacon:boolean,fullMoon:boolean,rotFog=false,balancedVillage=false){
    if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);for(const id of Object.keys(this.cooldowns) as SpellId[])this.cooldowns[id]=Math.max(0,this.cooldowns[id]!-dt);for(const [id,b]of this.buffs){if(id==='mana_potion'||id==='lotus_soup')this.mana=Math.min(this.maxMana,this.mana+b.strength*Math.min(dt,b.remaining));b.remaining-=dt;if(b.remaining<=0)this.buffs.delete(id);}
    if(unlocked)this.mana=Math.min(this.maxMana,this.mana+dt*.5*(nearBeacon?2:1)*(fullMoon?1.25:1)*(rotFog?.5:1)*(balancedVillage?1.2:1));
  }
  canCast(id:SpellId):string|null{if(this.rank<1)return 'Cần học Khắc Ấn từ Mộc Linh.';if(!this.known.has(id))return 'Chưa học công thức '+SPELLS[id].name+'.';if((this.cooldowns[id]??0)>0)return 'Ấn đang hồi · '+Math.ceil(this.cooldowns[id]!)+' giây.';if(this.mana<SPELLS[id].cost)return 'Chưa đủ Nguyên khí · cần '+SPELLS[id].cost+'.';return null;}
  cast(id:SpellId,conductor:()=>boolean,power=1):CastResult{
    const error=this.canCast(id);if(error)return {ok:false,message:error};if(!conductor())return {ok:false,message:'Cần đá ấn khắc sẵn, hai Đá Ấn phù hợp hoặc cầm Gậy Rễ.'};
    const def=SPELLS[id];this.mana-=def.cost;this.cooldowns[id]=def.cooldown;this.last=id;
    if(def.duration>0)this.addBuff(id,def.duration,id==='shield'?25*power:power);
    return {ok:true,spell:id,strength:power,message:'Đã thi triển '+def.name+' · −'+def.cost+' Nguyên khí.'};
  }
  pair(a:RuneId,b:RuneId,pay:()=>boolean,power=1):CastResult{
    if(!this.runes.has(a)||!this.runes.has(b))return {ok:false,message:'Chưa hiểu cả hai rune để tự ghép ấn.'};
    const id=(Object.keys(SPELLS) as SpellId[]).find(id=>[...SPELLS[id].runes].sort().join(':')===[a,b].sort().join(':'));
    if(id)return this.cast(id,pay,power);if(this.rank<1||this.mana<4)return {ok:false,message:'Chưa đủ Nguyên khí để thử ghép ấn.'};if(!pay())return {ok:false,message:'Cần hai Đá Ấn trong túi.'};this.mana-=4;return {ok:false,message:'Ấn xì khói · mất 4 Nguyên khí (50% lần thử).'};
  }
  absorb(damage:number){const shield=this.buffs.get('shield');if(!shield||damage<=0)return damage;const blocked=Math.min(damage,shield.strength);shield.strength-=blocked;if(shield.strength<=0)this.buffs.delete('shield');return damage-blocked;}
  snapshot():MagicSave{return {version:1,mana:this.mana,rank:this.rank,runes:[...this.runes],known:[...this.known],cooldowns:{...this.cooldowns},buffs:[...this.buffs].map(([id,b])=>({id,...b})),last:this.last};}
  restore(value:unknown){const s=value as MagicSave;this.rank=s?.rank===2?2:s?.rank===1?1:0;this.mana=Number.isFinite(s?.mana)?Math.max(0,Math.min(this.maxMana,s.mana)):this.maxMana;this.runes.clear();this.known.clear();this.buffs.clear();for(const id of Object.keys(this.cooldowns))delete this.cooldowns[id as SpellId];
    if(s?.version!==1)return;if(Array.isArray(s.runes))for(const id of s.runes)if(Object.hasOwn(RUNES,id))this.runes.add(id);if(Array.isArray(s.known))for(const id of s.known)if(Object.hasOwn(SPELLS,id))this.known.add(id as SpellId);
    if(s.cooldowns&&typeof s.cooldowns==='object')for(const [id,n]of Object.entries(s.cooldowns))if(Object.hasOwn(SPELLS,id)&&Number.isFinite(n))this.cooldowns[id as SpellId]=Math.max(0,Math.min(SPELLS[id as SpellId].cooldown,n!));
    if(Array.isArray(s.buffs))for(const b of s.buffs.slice(0,16))if(b&&(Object.hasOwn(SPELLS,b.id)||Object.hasOwn(CONSUMABLE_BUFFS,b.id))&&Number.isFinite(b.remaining)&&b.remaining>0&&Number.isFinite(b.strength)&&b.strength>0)this.buffs.set(b.id,{remaining:Math.min(300,b.remaining),strength:Math.min(100,b.strength)});
    if(s.last&&Object.hasOwn(SPELLS,s.last))this.last=s.last;
  }
}
/** Explicit day ranges in spec §7.4 take precedence over zero-based pseudocode in §9. */
export function moonPhase(day:number){return Math.floor((Math.max(1,Math.floor(day))-1)/2)%4;}
export const MOON_NAMES=['Không trăng','Trăng khuyết','Bán nguyệt','Trăng tròn'] as const;
export function fullMoonNight(day:number,hour:number){
  return (hour>=19||hour<5)&&moonPhase(nightKey(day,hour))===3;
}
export function newMoonNight(day:number,hour:number){return (hour>=19||hour<5)&&moonPhase(nightKey(day,hour))===0;}
export const MOON_CONSTELLATIONS=['Cánh Chim','Hạt Giống','Ngọn Đèn'] as const;
export function moonPower(day:number){return moonPhase(day)===3?1.25:moonPhase(day)===2?1.1:1;}
