import type {AdventureSession,Point} from './adventure-session.ts';
import {TUTORIAL_STEPS} from './tutorial.ts';
import {BELL_MELODIES,MENHIR_ORDER} from './puzzles.ts';
import {beaverDamPoint} from './chapter-waterworks.ts';
/** Explicit UI fixtures are available only in a non-saving preview with all three test flags. */
export function chapterTestPanel(g:AdventureSession,move:(p:Point)=>void,local?:(target:'room'|'sap'|'hunter'|'ore'|'entry')=>boolean){
 const query=new URLSearchParams(location.search);
 if(query.get('preview')!=='1'||query.get('debug')!=='1'||query.get('test')!=='1')return ()=>{};
 const root=document.createElement('details');root.className='chapter-test-panel';
 const summary=document.createElement('summary');summary.textContent='QA · Cảnh thử spec';root.append(summary);
 const select=document.createElement('select');select.setAttribute('aria-label','Cảnh thử spec');
 const scenes=[['bells','M1 · Chuông Mộc Linh'],['circle','M1 · Vòng Đá'],['valley','M1 · Khai thác / Bàn Khắc'],['tower','M2 · Thiên Cầu'],['lake','M2 · Hồ Gương'],['temple','M3 · Cột Thanh Tẩy'],['roots','M4 · Thủ Hộ Rễ'],['root_cave','M1 · Hang Rễ / Nhựa Lam'],['crystal_cave','M2 · Hang Tinh Thạch'],['memory','M4 · Giấc Mơ Rễ'],['seed','M4 · Hạt ba ngày'],['bridge','M5 · Cầu Đá Cổ'],['dam','M5 · Đập Hải Ly'],['flowers','M5 · Đom đóm'],['moon_gate','M5 · Cổng Nguyệt'],['wolf_cave','M5 · Cứu Khải'],['town','M5 · Cư dân Bến Lau']];
 for(const [id,label]of scenes){const o=document.createElement('option');o.value=id;o.textContent=label;select.append(o);}
 const button=document.createElement('button');button.textContent='Bắt đầu cảnh thử';
 button.onclick=()=>{
  for(const s of TUTORIAL_STEPS)g.tutorial.mark(s.id);
  for(const event of ['stele','ember','elder','roof']as const)g.story.mark(event);
  g.house??={x:70,y:0,z:50};g.debugInventory=true;g.progressStory();g.story.mark('knock');g.chapter.puzzles.guide=3;
  g.survival.elapsed+=((20-g.survival.hour+24)%24)/24*1200;g.survival.weather='clear';const scene=select.value;
  if(scene!=='bells'){for(const melody of BELL_MELODIES)for(const n of melody)g.chapter.puzzles.bell(n);g.chapter.progressStory();}
  if(['roots','memory','seed'].includes(scene)){
   for(const n of MENHIR_ORDER)g.chapter.puzzles.menhir(n);for(const n of [1,2,3])g.chapter.takeShard(n);
   if(scene!=='memory')g.story.mark('dream');if(scene==='memory')g.survival.elapsed=7800;
   if(scene==='seed'){g.story.mark('heart');g.realm.level=Math.max(1,g.realm.level);g.realm.residents=[{id:'qa:a',name:'Cư dân A',role:'farmer'},{id:'qa:b',name:'Cư dân B',role:'farmer'}];if(!g.structures.some(s=>s.id==='qa:pillar'))g.structures.push({id:'qa:pillar',kind:'rune_pillar',x:70,y:0,z:50});}g.progressStory();
  }
  if(scene==='moon_gate')g.survival.elapsed=7800;
  for(const id of ['wood','stone','plank','charcoal','lam_crystal_shard','lam_sap','seal_light','seal_grow','seal_shield','seal_bind','seal_bolt','glass_bottle']as const)g.activeHomestead.add(g.supplies,id,50);
  if(!g.survival.gear.some(i=>i.id==='iron_pick'))g.survival.grantCrafted('iron_pick');
  if(scene==='wolf_cave'){g.chapter.hunterTrail=true;if(!g.survival.gear.some(i=>i.id==='steel_sword'))g.survival.grantCrafted('steel_sword');}
  g.hp=g.survival.maxHp;g.magic.mana=g.magic.maxMana;g.survival.stamina=100;
  const dam=beaverDamPoint(g.worldGeneration),targets:Record<string,Point>={bells:{x:40,y:0,z:-85},circle:{x:-18,y:0,z:-164},valley:{x:70,y:0,z:50},tower:{x:-268,y:0,z:-260},lake:{x:-220,y:0,z:83},temple:{x:-470,y:0,z:468},roots:{x:0,y:0,z:-552},root_cave:{x:16,y:0,z:-4},crystal_cave:{x:420,y:0,z:-376},memory:{x:-18,y:0,z:-169},seed:{x:73,y:0,z:50},bridge:{x:142,y:0,z:-26},dam:{x:dam.x+3,y:0,z:dam.z},flowers:{x:116,y:0,z:85},moon_gate:{x:-200,y:0,z:-415},wolf_cave:{x:270,y:0,z:304},town:{x:-80,y:0,z:0}};
  move(targets[scene]);root.open=false;
 };
 root.append(select,button);
 const add=(text:string,action:()=>void)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{action();root.open=false;};root.append(b);};
 for(const [id,label]of [['room','Tới nguồn sáng trong hang'],['sap','Tới rễ nhỏ Nhựa Lam'],['ore','Tới Lam Tinh trong hang'],['hunter','Tới chỗ Khải'],['entry','Về vạch cửa hang']]as const)add(label,()=>{local?.(id);});
 add('Qua một ngày thử',()=>{g.survival.elapsed+=1200;g.hp=g.survival.maxHp;g.survival.stamina=100;g.magic.mana=g.magic.maxMana;});
 document.body.append(root);return ()=>root.remove();
}
