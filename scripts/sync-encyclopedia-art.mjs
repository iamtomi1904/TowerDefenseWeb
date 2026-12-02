import fs from 'node:fs/promises';
import path from 'node:path';
import {CHAPTER_ART} from '../src/openworld/chapter-art.ts';
import {ORIGIN_LIFE_ART} from '../src/openworld/origin-life-art.ts';
const file='public/adventure-encyclopedia.html',catalog=JSON.parse(await fs.readFile('public/forest-catalog.json','utf8')),items=new Map(catalog.entries.map(e=>[e.id,e.image]));
const semantic={
 'Ngọn lửa Đèn Hiệu':'beacon_ember','Slime xanh':'monster_moss_slime','Tinh thể pha lê':'lam_crystal',
 'Băng ký ức':'clue_memory_ice','Bùa xương phương Nam':'bone_charm','Dấu vết Giáo phái Vô Diện':'item_white_mask',
 'Sói Bạch Mao':'monster_wolf_alpha','Di tích Vòng Đá':'lm_council_table','Vua Slime Mục':'boss_slime_king_rot','Cây Mẹ Khởi Nguyên':'lm_mother_tree_awake',
 'Cây thông trong game':'nature_pine','Cụm nấm rừng mới':'nature_cap_mushroom','Tảng đá mới':'nature_boulder','Cột đá cổ phủ rêu':'lm_menhir_a',
 'Cửa hang':'prop_cave_mouth_s','Khúc gỗ vừa chặt có mặt cắt và vỏ cây':'wood','Slime xanh được vẽ mới':'monster_moss_slime',
};
const source=await fs.readFile(file,'utf8');let updated=0;
const output=source.replace(/<img\b[^>]*>/g,tag=>{
 const alt=tag.match(/\balt="([^"]*)"/)?.[1],src=tag.match(/\bsrc="([^"]*)"/)?.[1];if(!src||!alt)return tag;
 const id=semantic[alt]??path.posix.basename(src,'.png'),image=ORIGIN_LIFE_ART[id]?.icon??CHAPTER_ART[id]?.icon??items.get(id);if(!image||image===src)return tag;updated++;return tag.replace('src="'+src+'"','src="'+image+'"');
});
if(output!==source)await fs.writeFile(file,output);console.log('Encyclopedia: synchronized '+updated+' illustrations with current assets.');
