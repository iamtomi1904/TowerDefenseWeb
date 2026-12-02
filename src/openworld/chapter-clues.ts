import type {AdventureSession,Point} from './adventure-session.ts';
import {handcraftedSite} from './handcrafted-sites.ts';

export const POINT_CLUES=[
 {id:'F1',x:-223,z:85,art:'clue_tide_stone',size:3.3},
 {id:'F4',x:-30,z:-545,art:'clue_memory_ice',size:2.8},
] as const;
export const CHAPTER_CLUES=[
 {id:'F1',title:'Vạch nước trên đảo',site:'L08',art:'clue_tide_stone',text:'Một chiếc vảy bạc lớn như bàn tay nằm dưới tảng đá. Ba vạch nước cũ ở cao hơn mặt hồ hiện tại; trong vảy có ánh xanh của một vùng biển xa.'},
 {id:'F2',title:'Đôi mắt hổ phách',site:'L12b',art:'amber_figurine',text:'Tượng Thạch Nhân tí hon có đôi mắt khảm hổ phách. Trong phòng pha lê im lặng, đôi mắt như vừa mở ra rồi nhắm lại.'},
 {id:'F3',title:'Những vật từ phương Nam',site:'L10',art:'bone_charm',text:'Chiếc bùa xương của Khải còn bám cát đỏ. Thứ cát ấy không có trong khu rừng này; một thương nhân phương Nam đã mang nó tới.'},
 {id:'F4',title:'Băng không tan',site:'L15',art:'clue_memory_ice',text:'Một nhúm lông cáo trắng nằm cạnh khối băng giữa rừng. Ánh sáng chuyển động bên trong; một thoáng quá khứ hiện ra rồi mất đi. Băng vẫn lạnh dù trời đã nắng.'},
 {id:'F5',title:'Mặt nạ không mắt',site:'L13b',art:'item_white_mask',text:'Mặt nạ nhặt trong Đền Chìm trơn nhẵn, không có mắt. Trên trán nó là một dấu Hư; rễ Mục vẫn run khi ở gần.'},
 {id:'F6',title:'Tiếng gọi trên cao',site:'L21',art:'golden_feather',text:'Lông vũ vàng rơi rất chậm trong tia trăng. Qua vòng đá, một hòn đảo như đang trôi trên bầu trời xa.'},
 {id:'F7',title:'Tiếng vọng dưới giếng',site:'L18',art:'lm_whisper_well',text:'Âm thanh từ nhiều vùng đất vọng lên qua Linh Mạch. Mỗi đêm, giếng chỉ kể thêm một lời; những lời đã nghe vẫn nằm ở đây.'},
 {id:'F8',title:'Người đứng ngoài vòng',site:'L02',art:'lm_mural_eight',text:'Bảy Người Gieo Hạt nắm tay quanh cây. Người thứ tám đứng ngoài vòng; phần gương mặt trên bích họa đã bị cạo đi.'},
 {id:'F9',title:'Chiếc nhẫn dưới tay áo',site:'L03',art:'npc_elder_lau',text:'Già Lau giấu bàn tay vào tay áo. Trên chiếc nhẫn đồng có một ngọn lửa lam nhỏ; ánh ấy giống ngọn đèn ở nơi bạn tỉnh lại.'},
 {id:'F10',title:'Bảy hốc trên bàn đá',site:'L06',art:'lm_council_table',text:'Bảy hốc đá nhỏ nằm thành vòng. Sau khi Đèn Hiệu thứ hai thức dậy, chỉ hốc Mộc sáng; sáu hốc còn lại vẫn im lặng.'},
] as const;
export function chapterClues(g:AdventureSession){
 const known:Record<string,boolean>={F1:g.realm.quests.has('clue:f1'),F2:g.realm.quests.has('loot:amber_figurine'),F3:g.chapter.hunterTrail,F4:g.realm.quests.has('clue:f4'),F5:g.story.events.has('rot'),F6:g.story.constellationDays.size>0,F7:g.story.whispers.size>0,F8:g.chapter.puzzles.solved.has('mural'),F9:g.realm.quests.has('clue:f9')||g.story.completed.has('main:10_heart'),F10:g.realm.quests.has('clue:f10')};
 return CHAPTER_CLUES.filter(c=>known[c.id]);
}
export function nearbyPointClue(p:Point){return POINT_CLUES.find(c=>Math.hypot(p.x-c.x,p.z-c.z)<3.2);}
export function inspectPointClue(g:AdventureSession,id:string,p:Point,ground:number){
 const clue=POINT_CLUES.find(c=>c.id===id);
 if(!clue||g.dead||g.indoors||g.caveActive||g.itemSpace!=='outside'||Math.hypot(p.x-clue.x,p.z-clue.z)>=3.2||Math.abs(p.y-ground)>2.4)return false;
 g.realm.quests.add('clue:'+id.toLowerCase());return true;
}
export function clueLocation(id:string){const point=POINT_CLUES.find(c=>c.id===id);return point??handcraftedSite(CHAPTER_CLUES.find(c=>c.id===id)!.site);}
