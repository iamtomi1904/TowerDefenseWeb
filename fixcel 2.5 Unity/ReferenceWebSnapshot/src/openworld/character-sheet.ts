/** Pure equipment and progression rules shared by combat, previews and saves. */
export const SLOT_ORDER=['head','body','legs','feet','weapon','tool','offhand','bag','ring','neck','charm'] as const;
export type EquipSlot=typeof SLOT_ORDER[number];
export const SLOT_NAMES:Record<EquipSlot,string>={head:'Nón',body:'Áo',legs:'Quần / Váy',feet:'Giày',weapon:'Vũ khí',tool:'Công cụ',offhand:'Tay phụ',bag:'Túi đeo',ring:'Nhẫn',neck:'Dây chuyền',charm:'Bùa'};
export interface StatBlock {maxHp:number;attack:number;defense:number;moveFactor:number;warmth:number;bagSlots:number}
export type GearStats=Partial<StatBlock>;
export interface EquippedItem {uid:string;id:string;durability:number;slot:EquipSlot;stats:GearStats;set?:string}
export type Equipment=Partial<Record<EquipSlot,EquippedItem|null>>;
export interface CharacterProgress {level:number;xp:number;skillPoints:number;skills:{mining:number;combat:number;survival:number}}
export const BASE_STATS:StatBlock={maxHp:100,attack:4,defense:0,moveFactor:1,warmth:0,bagSlots:32};
export const SKILL_CAP=10;
export const xpToNext=(level:number)=>65*(level+1);
const safe=(v:unknown,d=0,max=1e6)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):d;
export function restoreProgress(raw:unknown):CharacterProgress {const p=raw as Partial<CharacterProgress>|null;return {level:Math.max(1,safe(p?.level,1,50)),xp:safe(p?.xp),skillPoints:safe(p?.skillPoints,0,49),skills:{mining:safe(p?.skills?.mining,0,10),combat:safe(p?.skills?.combat,0,10),survival:safe(p?.skills?.survival,0,10)}};}
export function computeStats(eq:Equipment,p:CharacterProgress):StatBlock {
 const s={...BASE_STATS},sets=new Map<string,number>();
 for(const slot of SLOT_ORDER){const item=eq[slot];if(!item||item.durability<=0||slot==='tool')continue;for(const k of Object.keys(s) as (keyof StatBlock)[]){const v=item.stats[k];if(typeof v==='number'&&Number.isFinite(v))s[k]+=v;}if(item.set)sets.set(item.set,(sets.get(item.set)??0)+1);}
 // Matching three pieces reward a complete outfit; broken gear cannot complete a set.
 if([...sets.values()].some(n=>n>=3)){s.defense+=2;s.warmth+=.15;}
 s.attack=Math.round(s.attack*(1+.03*p.skills.combat));s.maxHp+=2*p.skills.survival;s.warmth=+(s.warmth*(1+.05*p.skills.survival)).toFixed(3);s.moveFactor=Math.max(.5,Math.min(1.5,s.moveFactor));s.bagSlots=Math.max(32,Math.min(64,Math.floor(s.bagSlots)));return s;
}
export function previewEquip(eq:Equipment,candidate:EquippedItem|null,slot:EquipSlot,p:CharacterProgress){const before=computeStats(eq,p),after=computeStats({...eq,[slot]:candidate},p);return (Object.keys(before) as (keyof StatBlock)[]).map(key=>({key,before:before[key],after:after[key],delta:+(after[key]-before[key]).toFixed(3)}));}
export function addXp(p:CharacterProgress,amount:number):CharacterProgress {if(!Number.isFinite(amount)||amount<=0)return p;let {level,xp,skillPoints}=p;xp+=Math.min(1e6,Math.floor(amount));while(level<50&&xp>=xpToNext(level)){xp-=xpToNext(level);level++;skillPoints++;}return {...p,level,xp:level===50?0:xp,skillPoints};}
export function spendSkill(p:CharacterProgress,skill:keyof CharacterProgress['skills']):CharacterProgress {if(!Object.hasOwn(p.skills,skill)||p.skillPoints<=0||p.skills[skill]>=SKILL_CAP)return p;return {...p,skillPoints:p.skillPoints-1,skills:{...p.skills,[skill]:p.skills[skill]+1}};}
export function slotUnlockLevel(slot:EquipSlot){return ({ring:3,neck:5,charm:7} as Partial<Record<EquipSlot,number>>)[slot]??1;}
