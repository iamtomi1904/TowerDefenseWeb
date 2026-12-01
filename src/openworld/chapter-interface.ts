import {gardenMemoryFigure} from './petrified-garden.ts';
import {reverseFalls} from './chapter-waterworks.ts';
import {WELL_VOICES} from './story-chapter.ts';
import {BEAVER_DAM,beaverDamPoint}from './chapter-waterworks.ts';
import type {TownNpc} from './realm-world.ts';
import type {AdventureSession,Point} from './adventure-session.ts';
import {handcraftedSite} from './handcrafted-sites.ts';
import {BELL_MELODIES,MENHIR_RUNES,CRYSTAL_MIRRORS,type PuzzleResult} from './puzzles.ts';
import {SPELLS,RUNES,type SpellId,type RuneId,fullMoonNight,MOON_CONSTELLATIONS,nightKey} from './magic.ts';
import {PETRIFIED_POINTS,PURIFY_PILLARS} from './chapter-gameplay.ts';
import {itemArt} from './item-art.ts';
import type {Cost} from './homestead.ts';

export interface ChapterContext{trade(npc:TownNpc):void;pause(v:boolean):void;save():void;toast(s:string):void;canOpen():boolean;point():Point;outside():boolean;cast(id:SpellId,source?:'seal'|'staff'|[RuneId,RuneId]):void;bell(i:number):void;stoneHum():void;wellSound():void;prophecy():string;plant():string}
/** All actions call the same session commands as ordinary world interaction. */
export class ChapterInterface{
 readonly dialog=document.createElement('dialog');private timers:number[]=[];private generation=0;private playing=false;private status:HTMLElement|null=null;
 constructor(private g:AdventureSession,private c:ChapterContext){this.dialog.className='story-dialog chapter-dialog';this.dialog.setAttribute('aria-label','Ấn Văn và dấu tích');this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();});this.dialog.addEventListener('close',()=>{if(this.dialog.open)return;this.clearTimers();if(!document.querySelector('dialog[open]'))c.pause(false);c.save();});document.body.append(this.dialog);}
 get open(){return this.dialog.open;}
 private clearTimers(){for(const t of this.timers)window.clearTimeout(t);this.timers=[];this.generation++;this.playing=false;this.dialog.querySelectorAll('.ringing').forEach(e=>e.classList.remove('ringing'));}
 close(){this.clearTimers();if(this.open){this.dialog.close();this.c.pause(false);this.c.save();}}
 key(e:KeyboardEvent){if(!this.open)return false;if(e.code==='Escape'||e.code==='KeyK'){e.preventDefault();if(!e.repeat)this.close();}return true;}
 private el<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,parent:HTMLElement=this.dialog){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
 private button(text:string,fn:()=>void,parent:HTMLElement=this.dialog){const b=this.el('button',text,parent);b.type='button';b.onclick=fn;return b;}
 private begin(title:string){this.clearTimers();this.dialog.replaceChildren();this.el('small','RỪNG KHỞI NGUYÊN');this.el('h2',title);if(!this.open){this.c.pause(true);this.dialog.showModal();}this.status=this.el('p','');this.status.setAttribute('role','status');}
 private result(r:PuzzleResult){this.status!.textContent=this.g.chapter.applyPuzzle(r,this.c.point());this.c.save();}
 private end(){this.button('Trở về · Esc',()=>this.close());}
 interact(p:Point,npc?:TownNpc){
  if(this.open||!this.c.canOpen()||!this.c.outside())return false;
  const stone=this.g.chapter.nearbyMenhir(p);
  if(stone>=0){
    const rune=RUNES[MENHIR_RUNES[stone]],hour=this.g.survival.hour;
    this.begin('Phiến đá · Ấn '+rune.name);
    this.el('p',hour>=6&&hour<18?'Mặt đá ấm dưới lòng bàn tay. Một tiếng ù trầm vọng lên từ chân đá.':'Nét khắc trên mặt đá hiện thành dấu '+rune.glyph+'.');
    if(hour>=6&&hour<18)this.c.stoneHum();
    this.el('p','Dùng đòn thường để gõ đá. Khi trời hửng sáng, nhìn theo bóng trên sân.');
    this.end();return true;
  }
  const fly=this.g.chapter.catchFirefly(p);if(fly){this.c.toast(fly);this.c.save();return true;}
  const near=(code:string,r:number)=>{const s=handcraftedSite(code);return Math.hypot(p.x-s.x,p.z-s.z)<r;};
  if(this.g.structures.some(s=>String(s.kind)==='rune_pillar'&&Math.hypot(s.x-p.x,s.z-p.z)<5)){this.begin('Trụ Ấn Làng');this.el('p','Cân Bằng Mạch: '+Math.round(this.g.story.leyBalance)+'/100. Dâng Lam Tinh để trả lại điều đã lấy.');this.button('Dâng 1 Vụn Lam Tinh · +2 Cân Bằng',()=>{const done=this.g.story.offerCrystal(this.g.survival.day,()=>this.g.activeHomestead.pay(this.g.supplies,{lam_crystal_shard:1}));this.status!.textContent=done?'Mạch sáng thêm. Hôm nay đã dâng '+this.g.story.offerings+'/3 lần.':'Cần Vụn Lam Tinh hoặc đã dâng đủ ba lần hôm nay.';this.c.save();});this.button(this.g.story.plant?'Hạt đã được gieo':'Gieo Hạt Khởi Nguyên',()=>{this.status!.textContent=this.c.plant();this.c.save();});this.end();return true;}
  if(near('L05',3)){
    this.begin('Trụ Lam gãy');this.el('p','Rêu phủ nửa dòng chữ. Dưới cánh hoa còn thấy mấy nét của cái tên “AI VÂN”.');
    this.el('p','Lúc chín giờ tối, nhìn khoảng cỏ cách trụ bốn bước về phía nam. Khi đom đóm kết thành ấn, hãy bước vào giữa quầng sáng.');this.end();return true;
  }
  if(near('L15',10)&&this.g.chapter.encounters.defeated.has('roots')){this.begin('Già Lau · Người Giữ Đèn');this.el('p','Già Lau nâng bàn tay; trên nhẫn đồng, một ngọn lửa lam vẫn cháy.');this.el('p','“Ta đã giữ đèn qua rất nhiều mùa. Giờ rừng cần một người gieo hạt.”');this.button(this.g.story.events.has('heart')?'✓ Đã nhận Hạt và Gậy Rễ':'Nhận Hạt Khởi Nguyên và Gậy Rễ',()=>{this.g.story.mark('heart');this.g.chapter.progressStory();this.status!.textContent='Hạt được giữ trong ngăn vật phẩm truyện. Gậy Rễ dẫn phép bằng Nguyên khí từ bậc 2.';this.c.save();});this.end();return true;}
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
  if(near('L09',7)){this.begin('Cầu Đá Cổ');this.el('p','Thú đá còn giữ hai đầu cầu. Cần 20 đá và 10 ván để gia cố lối qua.');this.button(this.g.story.sideDone.has('side:bridge')?'✓ Cầu đã được gia cố':'Sửa cầu · 20 đá + 10 ván',()=>{if(this.g.story.sideDone.has('side:bridge'))return;if(!this.g.activeHomestead.pay(this.g.supplies,{stone:20,plank:10})){this.status!.textContent='Chưa đủ đá và ván.';return;}this.g.chapter.finishSide('side:bridge');this.status!.textContent='Cầu được gia cố. Bạn hiểu cách gọi Cầu Rễ · +10 danh vọng.';this.c.save();});this.end();return true;}
  if(Math.hypot(p.x-beaverDamPoint(this.g.worldGeneration).x,p.z-beaverDamPoint(this.g.worldGeneration).z)<7){this.begin('Đập Hải Ly');this.el('p','Cành bị gặm chồng lên nhau giữ nước suối. Giữ đập cho hạ lưu rút, hoặc khơi một khe để thượng lưu thoát nước.');for(const [id,label]of [['keep','Giữ đập · để dòng tự đổi'],['break','Khơi khe qua đập']]as const){const button=this.button(label,()=>{this.status!.textContent=this.g.chapter.chooseDam(id,this.c.point());this.c.save();});button.disabled=!!this.g.chapter.damChoice;}if(this.g.chapter.damChoice)this.el('p','Đã chọn '+(this.g.chapter.damChoice==='keep'?'giữ đập':'khơi đập')+'. Tìm hang vừa lộ ra; Lam Tinh lớn cần cuốc sắt.');this.end();return true;}
  if(near('L11',8)&&!this.g.chapter.fallsChest){
    this.begin('Thác Tơ Bạc');
    const close=Math.hypot(p.x-348,p.z+236)<=3;
    if(reverseFalls(this.g.survival.hour)&&close)this.button('Mở rương và đánh thức Trụ Lam',()=>{this.status!.textContent=this.g.chapter.openFallsChest(this.c.point());this.c.save();});
    else this.el('p',reverseFalls(this.g.survival.hour)?'Những giọt nước bay ngược lên. Có ánh lam trong hốc đá phía bắc màn nước.':'Một khe đá thấp thoáng sau dòng thác. Hãy trở lại từ 18:00 đến trước 18:30.');
    this.end();return true;
  }
  if(near('L12',5)){
    this.begin('Đài quan sát Vọng Phong');
    this.el('p',this.g.magic.runes.has('phong')?'Bạn nhận ra tiếng ấn Phong trong gió núi.':'Gió thổi qua miệng ống kính thành từng nốt. Khép nhật ký và đứng yên cạnh đài năm giây để nghe hết giai điệu.');
    this.end();return true;
  }
  if(near('L10',7)){
    this.begin('Trại Thợ Săn Bỏ Hoang');
    this.el('p','Tro đã nguội. Dưới mép lều rách còn một cuốn sổ, một chiếc bùa xương và túi cát đỏ.');
    const mark=this.el('details','');this.el('summary','Xem dấu trên thân cây',mark);
    this.el('p','Ba vết vuốt cắt qua vỏ cây. Phía trên là dấu ấn Hư vẽ bằng tro. Dấu chân sói rời khỏi trại về phía nam.',mark);
    const read=this.button('Đọc trang cuối của Khải',()=>{
      this.g.chapter.hunterTrail=true;
      this.g.story.hints.add(handcraftedSite('L14').id);
      read.disabled=true;read.textContent='Đã ghi vào nhật ký';
      this.status!.textContent=this.g.story.sideDone.has('side:hunter_lost')?'Đã tìm lại di vật của Khải.':'“Chúng đã thấy ta. Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”';
      this.c.save();
    });
    if(this.g.chapter.hunterTrail){read.disabled=true;read.textContent='Đã ghi vào nhật ký';this.status!.textContent=this.g.story.sideDone.has('side:hunter_lost')?'Khải đã rời hang an toàn.':'Dấu vết dẫn tới cửa hang sói (270, 300).';}
    this.end();return true;
  }
  if(near('L21',7)){
    this.begin('Cổng Nguyệt');
    const days=this.g.story.constellationDays,{day,hour}=this.g.survival;
    const lit=fullMoonNight(day,hour);
    this.el('p',lit?'Ánh trăng xuyên qua vòng đá. Giữa những ngôi sao thấp thoáng bóng Thiên Đảo.':'Các nét khắc nằm im. Hãy trở lại trong đêm trăng tròn, từ 19 giờ đến trước 5 giờ.');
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
  if(near('L06',5)){this.begin('Bàn Hội Đồng');const s=this.g.story;this.el('p',this.g.chapter.puzzles.solved.has('circle')?'Ba hốc đá đang đợi ba Mảnh Ấn.':'Bảy phiến đá bao quanh bàn. Bích họa trong Hang Rễ ghi một vòng sinh trưởng.');this.el('p','Mảnh đã tìm: '+[1,2,3].map(n=>s.shards.has(n)?'✓ '+n:'◇ '+n).join(' · '));this.button('Đặt ba Mảnh Ấn vào bàn đá',()=>{const result=this.g.chapter.enterDream(this.c.point());this.c.toast(result);if(this.g.story.dream.active)this.close();else this.status!.textContent=result;this.c.save();});this.el('p',this.g.chapter.puzzles.solved.has('mural')?'Bích họa: Mầm → Rễ → Thạch → Thủy → Mầm → Phong → Môn.':'Dấu vết thứ tự nằm trên bích họa trong Hang Rễ Cổ.');this.end();return true;}
  if(Math.hypot(p.x+264,p.z+256)<3.2&&this.g.story.journalPages.size>=4){this.begin('Rương Lam Ấn');this.el('p','Bốn trang ghép thành dấu rương dưới Tháp Canh.');this.button('Mở rương',()=>{this.status!.textContent=this.g.chapter.claimDiaryChest(this.c.point());this.c.save();});this.end();return true;}
  if(near('L07',7)&&this.g.chapter.puzzles.mirrorSeen>0&&(this.g.survival.hour>=19||this.g.survival.hour<5)){this.begin('Hồn Lính Gác');this.el('p',this.g.story.ghostSeen?'“Ta vẫn canh… phía tây nam còn sương.”':'Một bóng lính xanh nhạt hiện trên đỉnh tháp, mũi giáo hướng về Đầm Lầy Sương Mục.');this.button(this.g.story.ghostSeen?'✓ Đã ghi lời canh gác':'Ghi lời canh gác',()=>{this.g.story.ghostSeen=true;this.status!.textContent='Lời canh gác đã được ghi vào nhật ký: “Đầm lầy chưa ngủ.”';this.c.save();});this.end();return true;}
  if(near('L07',7)){this.armillary();return true;}
  if(near('L16E',9)){this.begin('Cổng Đông');if(this.g.story.completed.has('main:11_second_light')){this.el('p','Đèn Hiệu Thứ Hai đã thức. Cổng Đông mở đường sang vùng tiếp theo của thế giới.');this.button('Bước tới ngưỡng cổng',()=>{this.status!.textContent='Lối đi đã mở. Bản đồ chương tiếp theo sẽ nối từ đây.';this.g.story.hints.add(handcraftedSite('L16E').id);this.c.save();});}else this.el('p','Cổng còn im lặng. Hãy đánh thức Đèn Hiệu Thứ Hai.');this.end();return true;}
  if(near('L08',7)){this.begin('Gương Hồ');this.el('p','Bốn đá chìm dẫn sang bờ tây. Nhìn mặt gương vào ban đêm hoặc dùng Mắt Mạch.');this.button('Nhìn mặt gương',()=>this.result(this.g.chapter.puzzles.lookMirror(this.g.survival.hour>=19||this.g.survival.hour<5,this.g.magic.hasBuff('sight'))));this.end();return true;}
  const pillar=PURIFY_PILLARS.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<4);
  if(pillar>=0){this.begin('Cột Thanh Tẩy '+(pillar+1));const burn=this.button('Đốt rễ đen',()=>{
      const result=this.g.chapter.puzzles.burnPillar(pillar,this.g.torchRemaining>0||this.g.magic.hasBuff('light'));
      if(result.accepted){this.g.chapter.effects.push({id:'purify',at:{...PURIFY_PILLARS[pillar],y:this.c.point().y}});burn.disabled=true;}
      this.result(result);
    });burn.disabled=this.g.chapter.puzzles.purifyBurned[pillar];this.button('Dâng 1 Nhựa Lam',()=>this.result(this.g.chapter.puzzles.offerPillar(pillar,()=>this.g.activeHomestead.pay(this.g.supplies,{lam_sap:1} as Cost))));this.end();return true;}
  if(near('L18',5)){
    this.begin('Giếng Thì Thầm');
    this.el('p','Áp tai xuống thành giếng từ 20:00 đến 04:00 để nghe tiếng vọng từ Linh Mạch.');
    this.button('Lắng nghe',()=>{
      const {hour,day}=this.g.survival;
      if(hour>=4&&hour<20){this.status!.textContent='Hãy quay lại khi trời tối.';return;}
      const fresh=this.g.story.hearWhisper(nightKey(day,hour));
      if(fresh<0){this.status!.textContent='Giếng đã im tiếng.';return;}
      this.c.wellSound();
      this.status!.textContent=WELL_VOICES[fresh]+' · '+this.g.story.whispers.size+'/7';
      if(this.g.story.whispers.size===7)this.g.chapter.finishSide('side:whisper');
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
 bells(){this.begin('Tiếng Chuông Mộc Linh');const p=this.g.chapter.puzzles;if(!this.g.story.completed.has('main:03_roof')){this.el('p','Dựng một mái nhà, rồi theo ba đốm ma trơi khi chuông gọi.');this.end();return;}if(p.guide<3){this.el('p','Bạn đã theo '+p.guide+'/3 ma trơi. Hãy tìm đốm sáng tiếp theo ngoài rừng.');this.end();return;}if(p.solved.has('bells')){this.el('p','Mộc Linh rung chuông đáp lời. Bản vẽ Bàn Khắc Ấn và công thức Ánh Lam, Gọi Mầm đã nằm trong túi.');this.end();return;}this.el('p','Nghe và nhìn giai điệu, rồi bấm lại các chuông. Mỗi chuông có màu, hình và số riêng.');const row=this.el('div','');row.className='chapter-bells';const labels=['1 · Lá','2 · Giọt','3 · Sao','4 · Trăng'],colors=['#b5ef85','#8cdce9','#f5d789','#ddd2f5'];const pads:HTMLButtonElement[]=[];
  const replay=()=>{this.clearTimers();this.playing=true;const token=this.generation,delay=p.bellFailures>=3?950:650;const melody=BELL_MELODIES[p.bellRound];this.status!.textContent='Lắng nghe · lượt '+(p.bellRound+1)+'/3';for(const [i,n]of melody.entries())this.timers.push(window.setTimeout(()=>{if(token!==this.generation||!this.open)return;pads[n].classList.add('ringing');this.c.bell(n);this.timers.push(window.setTimeout(()=>pads[n].classList.remove('ringing'),delay*.65));},i*delay+250));this.timers.push(window.setTimeout(()=>{this.playing=false;this.status!.textContent='Đến lượt bạn · '+melody.length+' nốt.';},melody.length*delay+250));};
  for(let i=0;i<4;i++){const b=this.button(labels[i],()=>{if(this.playing)return;const round=p.bellRound;this.c.bell(i);const result=p.bell(i);this.result(result);if(result.solved){this.bells();return;}if(result.wrong||round!==p.bellRound)replay();},row);b.style.setProperty('--bell',colors[i]);pads.push(b);}this.button('Nghe / xem lại',replay);this.end();replay();
 }
 private armillary(){this.begin('Thiên Cầu Tháp Đổ');this.el('p','Xoay ba vòng 45° cho ký hiệu cùng chỉ tây nam, về phía Đền Chìm.');const p=this.g.chapter.puzzles,labels=['Bắc','Đông bắc','Đông','Đông nam','Nam','Tây nam','Tây','Tây bắc'];for(let i=0;i<3;i++){const b=this.button('Vòng '+(i+1)+' · '+labels[p.armillary[i]],()=>{this.result(p.rotateRing(i));b.textContent='Vòng '+(i+1)+' · '+labels[p.armillary[i]];});}this.end();}
 crystal(){this.begin('Lăng Kính Lam');const p=this.g.chapter.puzzles;this.el('p','Dẫn tia sáng từ mép tây qua bốn gương đến cửa đông nam. Mỗi gương xoay 90°. Gương số 3 cần được làm sạch bằng Ánh Lam.');const board=this.el('div','');board.className='chapter-crystal';const refresh=()=>{board.replaceChildren();const beam=p.crystalBeam().points;for(let z=0;z<5;z++)for(let x=0;x<5;x++){const i=CRYSTAL_MIRRORS.findIndex(m=>m.x===x&&m.z===z);const b=this.button(i>=0?(i===2&&!p.crystalClean?'Mục':String(i+1)+' '+['↱','↳','↲','↰'][p.mirrors[i]]):x===0&&z===2?'☀':x===4&&z===4?'◇':'·',()=>{if(i<0)return;this.result(p.rotateMirror(i));refresh();},board);b.classList.toggle('beam',beam.some(n=>n.x===x&&n.z===z));b.disabled=i<0;}};refresh();this.button('Làm sạch gương bằng Ánh Lam',()=>{this.result(p.cleanCrystal(this.g.magic.hasBuff('light')));refresh();});this.end();}
 mural(){this.begin('Bích Họa Hang Rễ');this.el('p','Đưa Tàn Lửa tới từng nấm phát quang, giữ cho rễ sáng trở lại.');for(let i=0;i<3;i++)this.button('Chạm nấm '+(i+1),()=>this.result(this.g.chapter.puzzles.lightMural(i,this.g.story.hasEmber)));this.end();}
 spells(){if(!this.c.canOpen()||this.open)return;this.begin('Vòng Ấn Văn');this.el('p','Chạm Z để dùng lại phép gần nhất. Giữ Z để chọn. Đá ấn tiêu hao; Gậy Rễ chỉ dùng được từ bậc 2.');const grid=this.el('div','');grid.className='chapter-spells';for(const id of this.g.magic.known){const def=SPELLS[id],b=this.button('',()=>{this.close();this.c.cast(id);},grid);const icon=document.createElement('img');icon.src=itemArt('seal_'+id);icon.alt='';b.append(icon,document.createTextNode(def.name+' · '+def.cost+' khí'));b.title=def.description;}
  const row=this.el('div','');row.className='chapter-pair';const select=()=>{const e=document.createElement('select');for(const rune of this.g.magic.runes){if(!Object.hasOwn(RUNES,rune))continue;const opt=document.createElement('option');opt.value=rune;opt.textContent=RUNES[rune as RuneId].name;e.append(opt);}row.append(e);return e;};const a=select(),b=select();this.button('Ghép hai Đá Ấn',()=>{const aa=a.value as RuneId,bb=b.value as RuneId;if(!aa||!bb)return;const id=(Object.keys(SPELLS)as SpellId[]).find(id=>[...SPELLS[id].runes].sort().join(':')===[aa,bb].sort().join(':'));if(id){this.close();this.c.cast(id,[aa,bb]);}else{const cost:Record<string,number>={};for(const r of [aa,bb])cost['rune_stone_'+r]=(cost['rune_stone_'+r]??0)+1;const result=this.g.magic.pair(aa,bb,()=>this.g.activeHomestead.pay(this.g.supplies,cost as Cost));this.status!.textContent=result.message;this.c.save();}},row);this.end();
 }
 dispose(){this.clearTimers();this.dialog.remove();}
}
