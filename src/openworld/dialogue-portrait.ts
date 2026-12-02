import {CHAPTER_PORTRAITS} from './portrait-art.ts';
import {ORIGIN_LIFE_ART} from './origin-life-art.ts';
/** Character portraits use the same native character drawing as the world actor. */
export function dialoguePortrait(title:string,keeper=false,emotional=false){
 const people=[['Già Lau','npc_elder_lau'],['Bà Mơ','npc_herbalist_mo'],['Đồng','npc_smith_dong'],['Lão Chài','npc_fisher_chai'],['Khải','npc_hunter_khai'],['Mộc Linh','npc_moc_linh_elder'],['Hồn Lính Gác','npc_ghost_watchman']];
 const person=people.find(([name])=>name==='Đồng'?title.startsWith(name):title.includes(name));if(!person)return null;
 const id=person[1]==='npc_elder_lau'&&keeper?'npc_elder_lau_keeper':person[1];
 const image=document.createElement('img');image.className='dialogue-portrait';image.src=CHAPTER_PORTRAITS[id]?.[emotional?'emotion':'normal']??ORIGIN_LIFE_ART[id]?.icon??'/openworld-art/v40/'+id+'.png';image.alt=person[0];image.width=136;image.height=136;return image;
}
