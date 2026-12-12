export const CHAPTER_CREATURES={
 moss:{name:'Slime rêu',art:'monster_moss_slime',hp:20,damage:8,speed:.7},
 bog:{name:'Slime bùn',art:'monster_bog_slime',hp:45,damage:16,speed:.85},
 shade:{name:'Hồn Mục',art:'monster_rot_shade',hp:35,damage:12,speed:.9},
 toad:{name:'Cóc đầm',art:'monster_swamp_toad',hp:40,damage:14,speed:.8}
} as const;
export type ChapterCreature=keyof typeof CHAPTER_CREATURES;
export function chapterCreatureActive(kind:ChapterCreature|undefined,newMoonNight:boolean){return kind!=='shade'||newMoonNight;}
export function chapterCreatureVisible(kind:ChapterCreature|undefined,newMoonNight:boolean,fog:boolean,light:boolean,distance:number){return chapterCreatureActive(kind,newMoonNight)&&(kind!=='shade'||!fog||light&&distance<=6||distance<=4);}
export function mossPhotosynthesizing(elapsed:number,x:number,z:number,hour:number){return hour>=6&&hour<18&&((elapsed+Math.abs(x*3+z*7))%20)<3;}
export function isChapterCreature(id:unknown):id is ChapterCreature{return typeof id==='string'&&Object.hasOwn(CHAPTER_CREATURES,id);}
export function chapterCreatureAt(x:number,z:number,hash:number,newMoonNight:boolean):ChapterCreature|undefined{
 if(Math.hypot(x+470,z-450)<90){const n=hash%3;return n===0&&newMoonNight?'shade':n===1?'toad':'bog';}
 return Math.hypot(x,z)<135?'moss':undefined;
}
export function chapterCreatureDrops(kind:ChapterCreature,roll:number):Record<string,number>{
 if(kind==='moss')return {gel:1,...(roll<.3?{moss:1}:{})};
 if(kind==='bog')return {gel:1,black_sap:1};
 return kind==='shade'?{black_sap:1,rot_dust:1}:{toad_skin:1,toad_slime:1};
}
