import {moonRelicAt,MOON_RELIC_TEXT} from './moon-relics.ts';
import {nearOldBridgeEnd} from './chapter-crossings.ts';
import {drawMoonConstellation} from './moon-constellations.ts';
import {GARDEN_MEMORIES,gardenMemoryFigure} from './petrified-garden.ts';
import {inFallsPocket,reverseFalls} from './chapter-waterworks.ts';
import {WELL_VOICES} from './story-chapter.ts';
import {BEAVER_DAM,beaverDamPoint}from './chapter-waterworks.ts';
import type {TownNpc} from './realm-world.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import {TOWER_CHEST,TOWER_DIARY_CHEST} from './watchtower.ts';
import {handcraftedSite} from './handcrafted-sites.ts';
import {BELL_MELODIES,MENHIR_RUNES,CRYSTAL_MIRRORS,type PuzzleResult} from './puzzles.ts';
import {SPELLS,RUNES,type SpellId,type RuneId,fullMoonNight,MOON_CONSTELLATIONS,nightKey} from './magic.ts';
import {PETRIFIED_POINTS,PURIFY_PILLARS} from './chapter-gameplay.ts';
import {itemArt} from './item-art.ts';
import type {Cost} from './homestead.ts';
import type {PadInput} from './gamepad.ts';
import {dialoguePortrait} from './dialogue-portrait.ts';
import {nearbyPointClue,inspectPointClue,CHAPTER_CLUES} from './chapter-clues.ts';

export interface ChapterContext{trade(npc:TownNpc):void;pause(v:boolean):void;save():void;toast(s:string):void;canOpen():boolean;point():Point;groundAt(x:number,z:number):number;outside():boolean;cast(id:SpellId,source?:'seal'|'staff'|[RuneId,RuneId]):void;bell(i:number):void;stoneHum():void;wellSound():void;inspectReflection():void;prophecy():string;plant():string}
/** All actions call the same session commands as ordinary world interaction. */
export class ChapterInterface{
 readonly dialog=document.createElement('dialog');private timers:number[]=[];private generation=0;private playing=false;private status:HTMLElement|null=null;
 private wheelPair:RuneId[]=[];private wheel=false;private wheelIndex=0;private wheelButtons:HTMLButtonElement[]=[];private wheelPreview:HTMLElement|null=null;
 constructor(private g:AdventureSession,private c:ChapterContext){this.dialog.className='story-dialog chapter-dialog';this.dialog.setAttribute('aria-label','Ấn Văn và dấu tích');this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();});this.dialog.addEventListener('close',()=>{if(this.dialog.open)return;this.clearTimers();if(!document.querySelector('dialog[open]'))c.pause(false);c.save();});document.body.append(this.dialog);}
 get open(){return this.dialog.open;}
 get selectingRunes(){return this.wheel&&this.open;}
 private clearTimers(){for(const t of this.timers)window.clearTimeout(t);this.timers=[];this.generation++;this.playing=false;this.dialog.querySelectorAll('.ringing').forEach(e=>e.classList.remove('ringing'));}
 close(){this.clearTimers();this.wheel=false;this.dialog.classList.remove('rune-wheel-dialog');if(this.open){this.dialog.close();this.c.pause(false);this.c.save();}}
 key(e:KeyboardEvent){
  if(!this.open)return false;
  if(e.code==='Escape'||e.code==='KeyK'){e.preventDefault();if(!e.repeat)this.close();}
  else if(this.wheel&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Space'].includes(e.code)){
   const choose=e.code==='Enter'||e.code==='Space';
   if(choose&&e.target instanceof HTMLElement&&e.target!==this.dialog&&!e.target.closest('.rune-wheel'))return true;
   e.preventDefault();if(e.repeat)return true;
   if(choose)this.pickRune(this.wheelIndex);
   else{this.wheelIndex=(this.wheelIndex+(['ArrowLeft','ArrowUp'].includes(e.code)?7:1))%8;this.wheelButtons.forEach((b,i)=>b.classList.toggle('pad-target',i===this.wheelIndex));}
  }
  return true;
 }
 private el<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,parent:HTMLElement=this.dialog){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
 private button(text:string,fn:()=>void,parent:HTMLElement=this.dialog){const b=this.el('button',text,parent);b.type='button';b.onclick=fn;return b;}
 private begin(title:string){this.clearTimers();this.dialog.replaceChildren();const portrait=dialoguePortrait(title,this.g.story.completed.has('main:10_heart')||this.g.chapter.encounters.defeated.has('roots'),title.includes('Khải')&&!this.g.story.sideDone.has('side:hunter_lost'));if(portrait)this.dialog.append(portrait);this.el('small','RỪNG KHỞI NGUYÊN');this.el('h2',title);if(!this.open){this.c.pause(true);this.dialog.showModal();}this.status=this.el('p','');this.status.setAttribute('role','status');}
 private result(r:PuzzleResult){this.status!.textContent=this.g.chapter.applyPuzzle(r,this.c.point());this.c.save();}
 private end(){this.button('Trở về · Esc',()=>this.close());}
 interact(p:Point,npc?:TownNpc){
  if(this.open||!this.c.canOpen()||!this.c.outside())return false;
  const lunarRelic=moonRelicAt(p);if(lunarRelic){const info=MOON_RELIC_TEXT[lunarRelic.kind];this.begin(info.name);const img=this.el('img','');img.src='/openworld-art/silver-lake/'+lunarRelic.kind+'.png';img.className='clue-object';img.alt=info.name;this.el('p',info.text);this.end();return true;}
  const pointClue=nearbyPointClue(p);
  if(pointClue&&inspectPointClue(this.g,pointClue.id,p,this.c.groundAt(pointClue.x,pointClue.z))){
    const clue=CHAPTER_CLUES.find(c=>c.id===pointClue.id)!;
    this.begin(clue.title);const image=this.el('img','');image.className='clue-object';image.src=itemArt(clue.art);image.alt=clue.title;this.el('p',clue.text);this.el('small','Đã ghi dấu vết trong nhật ký.');
    if(pointClue.id==='F4'){
      const memory=this.el('figure','');memory.className='clue-memory-flash';const scene=this.el('img','',memory);scene.src='/openworld-art/v40/lm_council_table.png';scene.alt='Bàn đá trong một ký ức xưa';this.el('figcaption','Bảy bóng người bước qua khu rừng chưa có tuyết…',memory);this.timers.push(window.setTimeout(()=>{memory.hidden=true;},2000));
    }
    this.c.save();this.end();return true;
  }
  const stone=this.g.chapter.nearbyMenhir(p);
  if(stone>=0){
    const rune=RUNES[MENHIR_RUNES[stone]],hour=this.g.survival.hour;
    this.begin('Phiến đá · Ấn '+rune.name);
    this.el('p',hour>=6&&hour<18?'Mặt đá ấm dưới lòng bàn tay. Một tiếng ù trầm vọng lên từ chân đá.':'Nét khắc trên mặt đá hiện thành dấu '+rune.glyph+'.');
    if(hour>=6&&hour<18)this.c.stoneHum();
    this.el('p','Dùng đòn thường để gõ đá. Khi trời hửng sáng, nhìn theo bóng trên sân.');if(!this.g.chapter.puzzles.solved.has('circle'))this.button('Bắt đầu lại vòng gõ',()=>{this.g.chapter.puzzles.reset('circle');this.status!.textContent='Vòng gõ đã trở về phiến đầu tiên.';this.c.save();});
    this.end();return true;
  }
  const fly=this.g.chapter.catchFirefly(p);if(fly){this.c.toast(fly);this.c.save();return true;}
  const near=(code:string,r:number)=>{const s=handcraftedSite(code);return Math.hypot(p.x-s.x,p.z-s.z)<r;};
  if(this.g.structures.some(s=>String(s.kind)==='rune_pillar'&&Math.hypot(s.x-p.x,s.z-p.z)<5)){this.begin('Trụ Ấn Làng');this.el('p','Cân Bằng Mạch: '+Math.round(this.g.story.leyBalance)+'/100. Dâng Lam Tinh để trả lại điều đã lấy.');this.button('Dâng 1 Vụn Lam Tinh · +2 Cân Bằng',()=>{const done=this.g.story.offerCrystal(this.g.survival.day,()=>this.g.activeHomestead.pay(this.g.supplies,{lam_crystal_shard:1}));this.status!.textContent=done?'Mạch sáng thêm. Hôm nay đã dâng '+this.g.story.offerings+'/3 lần.':'Cần Vụn Lam Tinh hoặc đã dâng đủ ba lần hôm nay.';this.c.save();});this.button(this.g.story.plant?'Hạt đã được gieo':'Gieo Hạt Khởi Nguyên',()=>{this.status!.textContent=this.c.plant();this.c.save();});this.end();return true;}
  if(near('L05',3)){
    this.begin('Trụ Lam gãy');this.el('p','Rêu phủ nửa dòng chữ. Dưới cánh hoa còn thấy mấy nét của cái tên “AI VÂN”.');
    this.el('p','Lúc chín giờ tối, nhìn khoảng cỏ cách trụ bốn bước về phía nam. Khi đom đóm kết thành ấn, hãy bước vào giữa quầng sáng.');this.end();return true;
  }
  if(near('L15',10)&&this.g.chapter.encounters.defeated.has('roots')){this.begin('Già Lau · Người Giữ Đèn');this.el('p','Già Lau nâng bàn tay; trên nhẫn đồng, một ngọn lửa lam vẫn cháy.');const ring=this.el('img','');ring.src=itemArt('elder_ring');ring.alt='Nhẫn Giữ Đèn trên tay Già Lau';ring.width=64;ring.height=64;this.el('p','“Ta đã giữ đèn qua rất nhiều mùa. Giờ rừng cần một người gieo hạt.”');this.button(this.g.story.completed.has('main:10_heart')?'✓ Đã nhận Hạt và Gậy Rễ':'Nhận Hạt Khởi Nguyên và Gậy Rễ',()=>{this.status!.textContent=this.g.chapter.claimMotherReward(this.c.point());this.c.save();});this.end();return true;}
  if(near('L19',3.5)){
    this.begin('Chén đá · Đêm Tàn Lửa');
    const memories=this.g.story.petrified;
    if(memories.size<5){
      this.el('p','Chén đá cạn. Tưới Nhựa Lam cho những người hóa mộc để nghe chuyện đã xảy ra ở đây.');
      this.status!.textContent='Đã ghi '+memories.size+'/5 ký ức.';
    }else{
      this.el('p','Năm ký ức kể lại cách Người Gieo Hạt hóa thành một vòng rễ để chặn Mục Khí.');
      for(let i=0;i<GARDEN_MEMORIES.length;i++)this.dialog.append(gardenMemoryFigure(i));
    }
    this.end();return true;
  }
  const person=PETRIFIED_POINTS.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<3);if(person>=0){
    this.begin('Vườn Người Hóa Mộc');
    if(this.g.story.petrified.has(person))this.dialog.append(gardenMemoryFigure(person));
    else{
      const hint=this.el('p','Giữa những đường vân gỗ là một gương mặt nhắm mắt.');
      const water=this.button('Tưới 1 Nhựa Lam',()=>{
        const message=this.g.chapter.waterPetrified(person,this.c.point());
        if(this.g.story.petrified.has(person)){
          hint.replaceWith(gardenMemoryFigure(person));water.remove();
          this.status!.textContent='Đã ghi '+this.g.story.petrified.size+'/5 ký ức vào nhật ký.';this.c.save();
        }else this.status!.textContent=message;
      });
    }
    this.end();return true;
  }
  if(nearOldBridgeEnd(p.x,p.z)){this.begin('Cầu Đá Cổ');this.el('p','Thú đá còn giữ hai đầu cầu. Cần 20 đá và 10 ván để gia cố lối qua.');this.button(this.g.story.sideDone.has('side:bridge')?'✓ Cầu đã được gia cố':'Sửa cầu · 20 đá + 10 ván',()=>{this.status!.textContent=this.g.chapter.repairOldBridge(this.c.point());this.c.save();});this.end();return true;}
  if(Math.hypot(p.x-beaverDamPoint(this.g.worldGeneration).x,p.z-beaverDamPoint(this.g.worldGeneration).z)<7){this.begin('Đập Hải Ly');this.el('p','Cành bị gặm chồng lên nhau giữ nước suối. Giữ đập cho hạ lưu rút, hoặc khơi một khe để thượng lưu thoát nước.');for(const [id,label]of [['keep','Giữ đập · để dòng tự đổi'],['break','Khơi khe qua đập']]as const){const button=this.button(label,()=>{this.status!.textContent=this.g.chapter.chooseDam(id,this.c.point());this.c.save();});button.disabled=!!this.g.chapter.damChoice;}if(this.g.chapter.damChoice)this.el('p','Đã chọn '+(this.g.chapter.damChoice==='keep'?'giữ đập':'khơi đập')+'. Tìm hang vừa lộ ra; Lam Tinh lớn cần cuốc sắt.');this.end();return true;}
  if(near('L11',8)&&!this.g.chapter.fallsChest){
    this.begin('Thác Tơ Bạc');
    const close=inFallsPocket(p.x,p.z);
    if(reverseFalls(this.g.survival.hour)&&close)this.button('Mở rương và đánh thức Trụ Lam',()=>{this.status!.textContent=this.g.chapter.openFallsChest(this.c.point());this.c.save();});
    else this.el('p',reverseFalls(this.g.survival.hour)?'Những giọt nước bay ngược lên. Có ánh lam trong hốc đá phía bắc màn nước.':'Một khe đá thấp thoáng sau dòng thác. Hãy trở lại từ 18:00 đến trước 18:30.');
    this.end();return true;
  }
  if(near('L12',5)){
    this.begin('Đài quan sát Vọng Phong');
    this.el('p',this.g.magic.runes.has('phong')?'Bạn nhận ra tiếng ấn Phong trong gió núi.':'Gió thổi qua miệng ống kính thành từng nốt. Khép nhật ký và đứng yên cạnh đài năm giây để nghe hết giai điệu.');
    this.button('Nhìn qua kính ngắm',()=>{
      const point=this.c.point();
      this.status!.textContent=this.g.chapter.surveySummit(point,this.c.groundAt(point.x,point.z));
      this.c.save();
    });
    this.end();return true;
  }
  if(near('L10',7)){
    this.begin('Trại Thợ Săn Bỏ Hoang');
    this.el('p',this.g.chapter.hunterTrail?'Tro đã nguội. Bạn đã cất di vật của Khải vào túi truyện.':'Tro đã nguội. Dưới mép lều rách còn một cuốn sổ, một chiếc bùa xương và túi cát đỏ.');
    const mark=this.el('details','');this.el('summary','Xem dấu trên thân cây',mark);
    this.el('p','Ba vết vuốt cắt qua vỏ cây. Phía trên là dấu ấn Hư vẽ bằng tro. Dấu chân sói rời khỏi trại về phía nam.',mark);
    const read=this.button('Đọc trang cuối của Khải',()=>{
      this.status!.textContent=this.g.chapter.readHunterCamp(this.c.point());
      read.disabled=this.g.chapter.hunterTrail;
      if(read.disabled)read.textContent='Đã ghi vào nhật ký';
      this.c.save();
    });
    if(this.g.chapter.hunterTrail){read.disabled=true;read.textContent='Đã ghi vào nhật ký';this.status!.textContent=this.g.story.sideDone.has('side:hunter_lost')?'Khải đã rời hang an toàn.':'Mở bản đồ (M) và chọn Dấu vết Khải để xem cửa hang sói.';}
    this.end();return true;
  }
  if(near('L21',7)){
    this.begin('Cổng Nguyệt');
    const days=this.g.story.constellationDays,{day,hour}=this.g.survival;
    const lit=fullMoonNight(day,hour);
    this.el('p',lit?'Ánh trăng xuyên qua vòng đá. Giữa những ngôi sao thấp thoáng bóng Thiên Đảo.':'Hoa văn bạc vẫn sáng dịu, nhưng bên trong vòng đá chỉ là không khí. Hãy trở lại trong đêm trăng tròn, từ 19 giờ đến trước 5 giờ.');
    if(lit){
      const recorded=[...days].indexOf(nightKey(day,hour));
      const stars=drawMoonConstellation(recorded>=0?recorded:Math.min(days.size,2));
      stars.setAttribute('role','img');stars.setAttribute('aria-label','Chòm sao hiện giữa Cổng Nguyệt');
      stars.style.display='block';stars.style.margin='0 auto';stars.style.maxWidth='100%';
      this.dialog.append(stars);
    }
    this.el('p','Người Gieo Hạt từng dùng cổng này để lên Thiên Đảo. Chỉ đi qua được khi có đủ sáu Hạt Nguyên ở Chương 7.');
    this.el('p','Thu hái: Liềm Nguyệt cắt hoa và cỏ ban đêm; rung nhẹ Lê Trắng. Bình Nguyệt dùng hứng nhựa liễu và tách cánh sen lúc 22:00–02:00 đêm trăng tròn. Cuốc sắt khai thác Đá Ánh Trăng.');
    this.el('small','Ghi đủ ba chòm sao để học dệt Lụa Nguyệt và chế tác trang phục quý.');
    const log=this.el('ol','');
    const drawLog=()=>{log.replaceChildren();[...days].slice(0,3).forEach((night,i)=>this.el('li',MOON_CONSTELLATIONS[i]+' · đêm '+night,log));};
    drawLog();
    const record=this.button('Ghi chòm sao · '+days.size+'/3',()=>{
      this.status!.textContent=this.g.chapter.observeMoon(this.c.point());
      drawLog();record.textContent='Đã ghi · '+days.size+'/3';record.disabled=true;this.c.save();
    });
    record.disabled=!lit||days.has(nightKey(day,hour))||days.size>=3;
    if(days.size>=3)this.status!.textContent='Đã ghi đủ ba chòm sao và nhận Lông Vũ Vàng.';
    else if(lit&&days.has(nightKey(day,hour)))this.status!.textContent='Bạn đã ghi chòm sao đêm nay.';
    this.end();return true;
  }
  if(near('L17',7)){this.bells();return true;}
  if(near('L06',5)){if(this.g.story.completed.has('main:11_second_light')){this.g.realm.quests.add('clue:f10');this.c.save();}this.begin('Bàn Hội Đồng');const s=this.g.story;this.el('p',this.g.chapter.puzzles.solved.has('circle')?'Ba hốc đá đang đợi ba Mảnh Ấn.':'Bảy phiến đá bao quanh bàn. Bích họa trong Hang Rễ ghi một vòng sinh trưởng.');this.el('p','Mảnh đã tìm: '+[1,2,3].map(n=>s.shards.has(n)?'✓ '+n:'◇ '+n).join(' · '));this.button('Đặt ba Mảnh Ấn vào bàn đá',()=>{const result=this.g.chapter.enterDream(this.c.point());this.c.toast(result);if(this.g.story.dream.active)this.close();else this.status!.textContent=result;this.c.save();});this.el('p',this.g.chapter.puzzles.solved.has('mural')?'Bích họa: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.':'Dấu vết thứ tự nằm trên bích họa trong Hang Rễ Cổ.');this.end();return true;}
  if(Math.hypot(p.x-TOWER_CHEST.x,p.z-TOWER_CHEST.z)<3&&this.g.chapter.puzzles.solved.has('armillary')&&!this.g.realm.quests.has('tower:cache')){
    this.begin('Rương Mảnh Ấn');this.button('Mở rương',()=>{this.status!.textContent=this.g.chapter.openTowerCache(this.c.point());this.c.save();});this.end();return true;
  }
  if(Math.hypot(p.x-TOWER_DIARY_CHEST.x,p.z-TOWER_DIARY_CHEST.z)<3.2&&this.g.story.journalPages.size>=4&&!this.g.chapter.treasureClaimed){this.begin('Rương Lam Ấn');this.el('p','Bốn trang ghép thành dấu rương dưới Tháp Canh.');this.button('Mở rương',()=>{this.status!.textContent=this.g.chapter.claimDiaryChest(this.c.point(),this.c.groundAt(TOWER_DIARY_CHEST.x,TOWER_DIARY_CHEST.z));this.c.save();});this.end();return true;}
  if(this.g.chapter.atTowerSummit(p,this.c.groundAt(p.x,p.z))&&(this.g.survival.hour>=19||this.g.survival.hour<5)){this.begin('Hồn Lính Gác');this.el('p',this.g.story.ghostSeen?(this.g.chapter.puzzles.solved.has('armillary')?'“Tìm rương ở nơi ánh sáng chạm đất.”':'“Ta vẫn canh… phía tây nam còn sương.”'):'Một bóng lính xanh nhạt hiện trên đỉnh tháp, mũi giáo hướng về Đầm Lầy Sương Mục.');this.button(this.g.story.ghostSeen?'✓ Đã ghi lời canh gác':'Ghi lời canh gác',()=>{this.g.story.ghostSeen=true;this.status!.textContent='Lời canh gác đã được ghi vào nhật ký: “Đầm lầy chưa ngủ.”';this.c.save();});this.button('Xem Thiên Cầu và lửa hiệu',()=>this.armillary());this.end();return true;}
  if(this.g.chapter.atTowerSummit(p,this.c.groundAt(p.x,p.z))){this.armillary();return true;}
  if(near('L07',8)){this.c.toast('Tìm bậc đá phía đông nam. Bấm Space để nhảy lên từng bậc.');return true;}
  const border=[['L16N','north','núi tuyết'],['L16E','east','biển'],['L16S','south','sa mạc'],['L16W','west','đầm lầy']].find(([code])=>near(code,9));
  if(border){
    const [code,view,region]=border;
    const site=handcraftedSite(code),opened=code==='L16E'&&this.g.story.completed.has('main:11_second_light');
    this.begin(site.name);
    this.el('p',opened?'Rễ phong ấn đã rút. Lối sang vùng tiếp theo đã mở.':'Rễ đen quấn quanh cổng. Một lớp sương tím che khuất vùng phía sau.');
    const vision=this.el('img','');
    vision.src='/openworld-art/v39/border-vision-'+view+'.png';
    vision.alt='Ảo ảnh '+region;vision.width=512;vision.height=288;
    vision.style.maxWidth='100%';vision.style.height='auto';vision.style.imageRendering='pixelated';
    this.g.story.hints.add(site.id);
    const show=()=>{
      this.clearTimers();vision.hidden=false;
      this.status!.textContent='Thoáng thấy '+region+' phía bên kia.';
      this.timers.push(window.setTimeout(()=>{vision.hidden=true;},2000));
    };
    show();
    this.button('Chạm cổng lần nữa',show);
    this.end();return true;
  }
  if(near('L08',7)){
    this.begin('Gương Hồ');
    this.el('p','Nhìn gương vào ban đêm hoặc dùng Mắt Mạch để thấy bốn phiến trong 60 giây. Nhảy theo thứ tự từ đảo về phía tây. Đêm trăng tròn, vệt sáng trên nước chỉ đúng đường.');
    this.button('Nhìn mặt gương',()=>{
      const point=this.c.point();
      const result=this.g.chapter.lookLakeMirror(point,this.c.groundAt(point.x,point.z));
      this.result(result);
      if(result.accepted){this.c.inspectReflection();this.close();this.c.toast(result.message);}
    });
    this.end();return true;
  }
  const pillar=PURIFY_PILLARS.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<4);
  if(pillar>=0){
    const pt=PURIFY_PILLARS[pillar];
    const act=(action:'burn'|'offer')=>this.g.chapter.interactPurifyPillar(pillar,this.c.point(),this.c.groundAt(pt.x,pt.z),action);
    this.begin('Cột Thanh Tẩy '+(pillar+1));
    const burn=this.button('Đốt rễ đen',()=>{
      const result=act('burn');
      if(result.accepted)burn.disabled=true;
      this.result(result);
    });
    burn.disabled=this.g.chapter.puzzles.purifyBurned[pillar];
    const offer=this.button('Dâng 1 Nhựa Lam',()=>{
      const result=act('offer');
      if(result.accepted)offer.disabled=true;
      this.result(result);
    });
    offer.disabled=this.g.chapter.puzzles.purifyLit[pillar];
    this.end();return true;
  }
  if(near('L18',5)){
    this.begin('Giếng Thì Thầm');
    this.el('p','Áp tai xuống thành giếng từ 20:00 đến 04:00 để nghe tiếng vọng từ Linh Mạch.');
    this.button('Lắng nghe',()=>{
      const result=this.g.chapter.hearWell(this.c.point());
      if(result.voice>=0){
        this.c.wellSound();
        this.status!.textContent=WELL_VOICES[result.voice]+' · '+this.g.story.whispers.size+'/7';
      }else this.status!.textContent=result.message;
      this.c.save();
    });
    this.button('Thả 1 Lam Tinh · Xin lời tiên tri',()=>{
      this.status!.textContent=this.c.prophecy();this.c.save();
    });
    this.end();return true;
  }
  if(npc?.town==='town:origin'&&npc.name.startsWith('Lão Chài')){this.begin(npc.name);this.el('p','Nước lặng thì lươn to. Câu cho ta năm cá chép và một cá trê.');this.el('p','Đã câu: '+this.g.chapter.catches.carp+'/5 cá chép · '+this.g.chapter.catches.catfish+'/1 cá trê.');this.button('Giao cá · nhận cần câu tốt',()=>{this.status!.textContent=this.g.chapter.deliverFish(this.c.point());this.c.save();});this.button('Trao đổi và định cư',()=>{this.close();this.c.trade(npc);});this.end();return true;}
  if(npc?.town==='town:origin'&&(npc.name?.startsWith('Bà Mơ')||npc.role==='smith')){this.begin(npc.name??'Đồng');const herbs=npc.name?.startsWith('Bà Mơ'),cost=herbs?{blue_bell:5,mint_leaf:3}:{ore:10,charcoal:5},id=herbs?'side:herbs':'side:smith';this.el('p',herbs?'Bà cần 5 Hoa Chuông Lam và 3 lá bạc hà. Bà sẽ dạy con pha thuốc hồi Nguyên khí.':'Mang 10 quặng sắt và 5 than củi. Ta sẽ giúp con mở lò và chăm lại công cụ.');this.button(this.g.story.sideDone.has(id)?'✓ Đã trao nguyên liệu':'Trao nguyên liệu',()=>{if(this.g.story.sideDone.has(id)){this.status!.textContent='Đã nhận phần thưởng.';return;}if(!this.g.activeHomestead.pay(this.g.supplies,cost as Cost)){this.status!.textContent='Chưa đủ nguyên liệu trong túi.';return;}this.g.chapter.finishSide(id);this.status!.textContent='Đã hoàn tất. Kiến thức được ghi vào nhật ký.';this.c.save();});if(!herbs&&this.g.story.sideDone.has('side:smith'))this.button('Sửa trang bị · 1 đồng / 10 độ bền',()=>{this.status!.textContent=this.g.chapter.smithRepair(this.c.point());this.c.save();});this.button('Trao đổi và định cư',()=>{this.close();this.c.trade(npc);});this.end();return true;}
  return false;
 }
 bells(){this.begin('Tiếng Chuông Mộc Linh');const p=this.g.chapter.puzzles;if(!this.g.story.completed.has('main:03_roof')){this.el('p','Dựng một mái nhà, rồi theo ba đốm ma trơi khi chuông gọi.');this.end();return;}if(p.guide<3){this.el('p','Bạn đã theo '+p.guide+'/3 ma trơi. Hãy tìm đốm sáng tiếp theo ngoài rừng.');this.end();return;}if(p.solved.has('bells')){this.el('p','Mộc Linh rung chuông đáp lời. Bản vẽ Bàn Khắc Ấn và công thức Ánh Lam, Gọi Mầm đã nằm trong túi.');this.el('p','Người Chăm Mạch tăng 1 Cân Bằng Mạch mỗi ngày có đủ lương thực.');this.button('Mời Mộc Linh định cư · 50 đồng',()=>{this.status!.textContent=this.g.chapter.inviteMocLinh(this.c.point());this.c.save();});this.end();return;}this.el('p','Nghe và nhìn giai điệu, rồi bấm lại các chuông. Mỗi chuông có màu, hình và số riêng.');const row=this.el('div','');row.className='chapter-bells';const labels=['1 · Lá','2 · Giọt','3 · Sao','4 · Trăng'],colors=['#b5ef85','#8cdce9','#f5d789','#ddd2f5'];const pads:HTMLButtonElement[]=[];
  const replay=()=>{this.clearTimers();this.playing=true;const token=this.generation,delay=p.bellFailures>=3?950:650;const melody=BELL_MELODIES[p.bellRound];this.status!.textContent='Lắng nghe · lượt '+(p.bellRound+1)+'/3';for(const [i,n]of melody.entries())this.timers.push(window.setTimeout(()=>{if(token!==this.generation||!this.open)return;pads[n].classList.add('ringing');this.c.bell(n);this.timers.push(window.setTimeout(()=>pads[n].classList.remove('ringing'),delay*.65));},i*delay+250));this.timers.push(window.setTimeout(()=>{this.playing=false;this.status!.textContent='Đến lượt bạn · '+melody.length+' nốt.';},melody.length*delay+250));};
  for(let i=0;i<4;i++){const b=this.button(labels[i],()=>{if(this.playing)return;const round=p.bellRound;this.c.bell(i);const result=p.bell(i);this.result(result);if(result.solved){this.bells();return;}if(result.wrong||round!==p.bellRound)replay();},row);b.style.setProperty('--bell',colors[i]);pads.push(b);}this.button('Nghe / xem lại',replay);this.end();replay();
 }
 private armillary(){this.begin('Thiên Cầu Tháp Đổ');this.el('p',this.g.story.ghostSeen?'Căn cả ba ký hiệu về tây nam, hướng Hồn Lính Gác nhìn về Đầm Lầy Sương Mục.':'Mỗi lần chạm, một vòng xoay 45°. Trở lại khi trời tối để hỏi Hồn Lính Gác về hướng cần căn.');const p=this.g.chapter.puzzles,labels=['Bắc','Đông bắc','Đông','Đông nam','Nam','Tây nam','Tây','Tây bắc'];for(let i=0;i<3;i++){const b=this.button(['Trăng','Sao Bắc','Cây'][i]+' · '+labels[p.armillary[i]],()=>{const point=this.c.point();if(this.g.dead||!this.g.chapter.atTowerSummit(point,this.c.groundAt(point.x,point.z))){this.status!.textContent='Lên đỉnh tháp để xoay Thiên Cầu.';return;}this.result(p.rotateRing(i));b.textContent=['Trăng','Sao Bắc','Cây'][i]+' · '+labels[p.armillary[i]];});}if(!p.solved.has('armillary'))this.button('Đặt vòng về ban đầu',()=>{p.reset('armillary');this.c.save();this.armillary();});this.button('Thắp lửa hiệu',()=>{const point=this.c.point();this.status!.textContent=this.g.chapter.lightTowerSignal(point,this.c.groundAt(point.x,point.z));this.c.save();});this.end();}
 crystal(dirtyMirror:Point){this.begin('Lăng Kính Lam');const p=this.g.chapter.puzzles;this.el('p','Dẫn tia sáng từ mép tây qua bốn gương đến cửa đông nam. Mỗi gương xoay 90°. Gương số 3 cần được làm sạch bằng Ánh Lam.');const board=this.el('div','');board.className='chapter-crystal';const refresh=()=>{board.replaceChildren();const beam=p.crystalBeam().points;for(let z=0;z<5;z++)for(let x=0;x<5;x++){const i=CRYSTAL_MIRRORS.findIndex(m=>m.x===x&&m.z===z);const b=this.button(i>=0?(i===2&&!p.crystalClean?'Mục':String(i+1)+' '+['↱','↳','↲','↰'][p.mirrors[i]]):x===0&&z===2?'☀':x===4&&z===4?'◇':'·',()=>{if(i<0)return;this.result(p.rotateMirror(i));refresh();},board);b.classList.toggle('beam',beam.some(n=>n.x===x&&n.z===z));b.disabled=i<0;}};refresh();if(!p.solved.has('crystal'))this.button('Đặt lại hướng gương',()=>{p.resetCrystalAngles();refresh();this.c.save();});this.button('Làm sạch gương bằng Ánh Lam',()=>{this.result(this.g.chapter.cleanCaveMirror(dirtyMirror));refresh();});this.end();}
 mural(){this.begin('Bích Họa Hang Rễ');this.el('p','Đưa Tàn Lửa tới từng nấm phát quang, giữ cho rễ sáng trở lại.');for(let i=0;i<3;i++)this.button('Chạm nấm '+(i+1),()=>this.result(this.g.chapter.puzzles.lightMural(i,this.g.story.hasEmber)));this.end();}
 spells(){
  if(!this.c.canOpen()||this.open)return;this.begin('Vòng Ấn Văn');this.wheel=true;this.wheelPair=[];this.wheelButtons=[];this.wheelIndex=0;this.dialog.classList.add('rune-wheel-dialog');
  this.el('p','Chọn hai ấn, rồi thả Z / LB để thi triển. Chạm Z dùng lại phép gần nhất.');
  const ring=this.el('div','');ring.className='rune-wheel';ring.setAttribute('role','group');ring.setAttribute('aria-label','Tám ấn nguyên tố');
  for(const [index,id]of (Object.keys(RUNES)as RuneId[]).entries()){
   const rune=RUNES[id],known=this.g.magic.runes.has(id),button=this.button('',()=>this.pickRune(index),ring),icon=this.el('span','',button);
   button.className='rune-wheel-rune';button.disabled=!known;button.setAttribute('aria-label','Ấn '+rune.name+(known?'':' · chưa học'));button.setAttribute('aria-pressed','false');
   button.addEventListener('focus',()=>{this.wheelIndex=index;this.wheelButtons.forEach((b,i)=>b.classList.toggle('pad-target',i===index));});
   button.style.left=(50+40*Math.sin(index*Math.PI/4))+'%';button.style.top=(50-40*Math.cos(index*Math.PI/4))+'%';
   icon.className='rune-glyph';icon.style.backgroundImage="url('/openworld-art/chapter-ui/rune-icons"+(known?'':'-locked')+".png')";icon.style.backgroundPosition=(-32*index)+'px 0';
   this.el('small',rune.name,button);this.wheelButtons.push(button);
  }
  this.wheelPreview=this.el('div','Chọn ấn thứ nhất',ring);this.wheelPreview.className='rune-wheel-preview';this.wheelPreview.setAttribute('aria-live','polite');
  this.button('Thi triển hai ấn đã chọn',()=>this.releaseWheel());this.button('Chọn lại',()=>{this.wheelPair=[];this.updateWheel();});
  const learned=this.el('details','');learned.hidden=this.g.magic.known.size===0;this.el('summary','Phép đã học · dùng Ấn Chú hoặc Gậy Rễ',learned);const grid=this.el('div','',learned);grid.className='chapter-spells';for(const id of this.g.magic.known){const def=SPELLS[id],b=this.button('',()=>{this.close();this.c.cast(id);},grid);const icon=document.createElement('span');icon.className='chapter-spell-icon';icon.setAttribute('aria-hidden','true');icon.style.backgroundPosition=(-32*['light','grow','shield','bind','bolt','sight','gate'].indexOf(id))+'px 0';b.append(icon,document.createTextNode(def.name+' · '+def.cost+' khí'));b.title=def.description;}
  this.updateWheel();
  this.end();
 }
 private pickRune(index:number){
  const id=(Object.keys(RUNES)as RuneId[])[index];if(!id||!this.g.magic.runes.has(id))return;
  if(this.wheelPair.length===2)this.wheelPair=[];this.wheelPair.push(id);this.updateWheel();
 }
 private updateWheel(){
  const selected=this.wheelPair;
  this.wheelButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.includes((Object.keys(RUNES)as RuneId[])[i]))));
  if(!this.wheelPreview)return;this.wheelPreview.replaceChildren();
  this.el('strong',selected.map(id=>RUNES[id].name).join(' + ')||'Chọn ấn thứ nhất',this.wheelPreview);
  if(selected.length<2){this.el('small',selected.length?'Chọn ấn thứ hai':'Chuột · phím mũi tên · cần trái + A',this.wheelPreview);return;}
  const id=this.pairSpell();
  if(id){const image=this.el('img','',this.wheelPreview);image.src=itemArt('seal_'+id);image.alt=SPELLS[id].name;this.el('small',SPELLS[id].name+' · '+SPELLS[id].cost+' khí',this.wheelPreview);}
  else this.el('small','Chưa có công thức · thử ghép mất 4 khí và hai đá ấn',this.wheelPreview);
 }
 private pairSpell(){return (Object.keys(SPELLS)as SpellId[]).find(id=>[...SPELLS[id].runes].sort().join(':')===[...this.wheelPair].sort().join(':'));}
 releaseWheel(){
  if(!this.wheel||!this.open)return false;if(this.wheelPair.length!==2){this.status!.textContent='Chọn đủ hai ấn để thi triển.';return true;}
  const [a,b]=this.wheelPair,id=this.pairSpell();
  if(id){this.close();this.c.cast(id,[a,b]);}
  else{const cost:Record<string,number>={};for(const r of [a,b])cost['rune_stone_'+r]=(cost['rune_stone_'+r]??0)+1;this.status!.textContent=this.g.magic.pair(a,b,()=>this.g.activeHomestead.pay(this.g.supplies,cost as Cost)).message;this.wheelPair=[];this.updateWheel();this.c.save();}
  return true;
 }
 wheelPad(pad:PadInput){
  if(!this.wheel||!this.open)return false;
  if(pad.pressed.includes(1)||pad.pressed.includes(9)){this.close();return true;}
  if(Math.hypot(pad.x,pad.z)>.3){const angle=Math.atan2(-pad.x,pad.z);const index=(Math.round(angle/(Math.PI/4))+8)%8;if(index!==this.wheelIndex){this.wheelIndex=index;this.wheelButtons.forEach((b,i)=>b.classList.toggle('pad-target',i===index));}}
  if(pad.pressed.includes(0))this.pickRune(this.wheelIndex);return true;
 }
 dispose(){this.clearTimers();this.dialog.remove();}
}
