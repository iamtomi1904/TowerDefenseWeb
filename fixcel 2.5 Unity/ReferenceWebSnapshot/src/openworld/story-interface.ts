import {RUNES,type RuneId} from './magic.ts';
import type {AdventureSession} from './adventure-session.ts';
import {HANDCRAFTED_SITES,handcraftedSite} from './handcrafted-sites.ts';
import {MOON_NAMES,moonPhase,OPENING_QUESTS,SIDE_QUESTS} from './story-quests.ts';

interface Context {pause(value:boolean):void;save():void;toast(text:string):void;canOpen():boolean}
import {gardenMemoryFigure,GARDEN_MEMORIES} from './petrified-garden.ts';
import {MOON_CONSTELLATIONS} from './magic.ts';
import {WELL_VOICES} from './story-chapter.ts';
import {chapterClues,clueLocation} from './chapter-clues.ts';
import {itemArt} from './item-art.ts';
import {ChapterBuffHud} from './chapter-buff-hud.ts';
import {dialoguePortrait} from './dialogue-portrait.ts';

export class StoryInterface {
  readonly dialog=document.createElement('dialog');private button=document.createElement('button');private advance:(()=>void)|null=null;private journal=false;
  private mana=document.createElement('label');private banner=document.createElement('div');private bannerUntil=0;private signature='';private page:'journey'|'places'|'runes'|'world'|'clues'='journey';
  private moon=document.createElement('span');
  private buffs=new ChapterBuffHud();
  constructor(private game:AdventureSession,private context:Context){
    this.dialog.className='story-dialog';this.dialog.tabIndex=-1;this.dialog.setAttribute('aria-label','Nhật ký người mang Tàn Lửa');this.dialog.addEventListener('close',()=>{context.pause(this.dialog.open);context.save();if(!this.dialog.open)this.button.focus();});this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();});document.body.append(this.dialog);
    this.button.id='story-journal-toggle';this.button.textContent='✧ Nhật ký · K';this.button.onclick=()=>this.toggle();document.body.append(this.button);
    this.mana.className='story-mana';this.mana.innerHTML='Nguyên khí <b></b><meter min="0" max="50" aria-label="Nguyên khí"></meter>';document.querySelector('.vital')?.append(this.mana);
    this.moon.className='story-moon';this.moon.setAttribute('role','img');document.getElementById('world-clock')?.after(this.moon);
    this.banner.className='story-discovery';this.banner.hidden=true;this.banner.setAttribute('role','status');document.body.append(this.banner);this.update();
  }
  get open(){return this.dialog.open;}
  close(){this.advance=null;if(this.open)this.dialog.close();}
  toggle(){if(this.open){this.close();return;}if(!this.context.canOpen())return;this.journal=true;this.page='journey';this.show();this.render();}
  handleKey(e:KeyboardEvent){if(!this.open)return false;if(e.code==='Escape'||e.code==='KeyK'){e.preventDefault();if(!e.repeat)this.close();return true;}if((e.code==='Space'||e.code==='KeyE')&&this.advance){e.preventDefault();this.advance();}return true;}
  private show(){this.context.pause(true);this.dialog.showModal();this.dialog.focus();}
  private element<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,parent:HTMLElement=this.dialog){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;}
  private action(text:string,fn:()=>void,parent:HTMLElement=this.dialog){const b=this.element('button',text,parent);b.type='button';b.onclick=fn;return b;}
  private renderClues(){
    const g=this.game,clues=chapterClues(g);this.element('p',clues.length+'/10 dấu vết đã được ghi lại.');
    if(!clues.length)this.element('p','Quan sát di vật, đọc bích họa và trò chuyện với những người còn nhớ chuyện cũ.');
    for(const clue of clues){
      const row=this.element('article','');row.className='journal-clue';const image=this.element('img','',row);image.src=itemArt(clue.art);image.alt='';
      this.element('h3',clue.title,row);this.element('p',clue.text,row);
      if(clue.id==='F7')for(const index of [...g.story.whispers].sort((a,b)=>a-b))this.element('p',WELL_VOICES[index],row);
      this.action('Ghim nơi đã tìm thấy',()=>{const p=clueLocation(clue.id);this.context.toast(g.exploration.addPin(p.x,p.z,clue.title)?'Đã ghim dấu vết.':'Cần đặt chân tới ô đất này hoặc dọn bớt ghim.');this.context.save();},row);
    }
  }
  private renderWorldMap(){
    const g=this.game,unlocked=g.story.sideDone.has('side:whisper')||g.story.completed.has('main:11_second_light');
    if(!unlocked){this.element('h3','Những vùng đất sau màn sương');this.element('p','Bảy tiếng vọng dưới Giếng Thì Thầm sẽ giúp bạn ghép lại bản đồ những vùng đất xa.');return;}
    const map=this.element('img','');map.className='chapter-world-map';map.src='/openworld-art/chapter-ui/world-map-frame.png';map.alt='Sơ đồ bảy vùng; các vùng chưa mở được phủ sương.';
    this.element('h3','Rừng Khởi Nguyên · Chương 1');this.element('p',g.story.completed.has('main:11_second_light')?'Đèn Hiệu thứ hai đã thức. Rễ phong ấn Cổng Đông đã rút; hành trình tiếp theo chờ ở bên kia.':'Sương chưa tan trên những vùng đất xa. Bản phác thảo giữ lại những gì giếng đã kể.');
  }
  private lines(title:string,lines:readonly string[],finish?:()=>void){this.journal=false;let index=0;const render=()=>{this.dialog.replaceChildren();this.element('small','RỪNG KHỞI NGUYÊN');const portrait=dialoguePortrait(title,this.game.story.completed.has('main:10_heart'));if(portrait)this.dialog.append(portrait);this.element('h2',title);this.element('p',lines[index]).className='story-dialogue-line';const next=()=>{if(index+1<lines.length){index++;render();}else{finish?.();this.game.progressStory();this.context.save();this.close();}};this.advance=next;this.action(index+1<lines.length?'Tiếp · E / Space':'Gấp lại',next);this.element('small',(index+1)+' / '+lines.length+' · Esc để dừng');};this.show();render();}
  interact(p:{x:number;z:number},elder?:{x:number;z:number;town:string;role:string}){
    if(this.open||!this.context.canOpen())return false;
    if(Math.hypot(p.x,p.z)<7){
      this.journal=false;this.show();this.dialog.replaceChildren();this.advance=null;this.element('small','ĐÈN HIỆU KHỞI NGUYÊN');this.element('h2','Ngọn lửa không khói');
      this.element('p',this.game.avatar==='phong'?'Không có trên bản đồ nào cả… vậy mình sẽ là người vẽ nó.':'Lửa này… gọi mình à?');
      this.element('p','Một bia đá đứng cạnh chậu đồng. Ngọn lửa lam vẫn cháy.');
      this.action((this.game.story.events.has('stele')?'✓ ':'')+'Đọc bia Ấn Văn',()=>{this.close();this.lines('Bia Ấn Văn',['Bảy đêm liền, bạn mơ thấy ngọn lửa xanh trắng.','Trên đá khắc một tam giác ôm lấy ngọn lửa: ấn Hỏa.','“Hạt giống cần người gieo.”'],()=>this.game.story.mark('stele'));});
      const inscriptions=[
        ['Đêm Tàn Lửa','Sau Đêm Tàn Lửa, chỉ còn ánh lam trên bệ đá này. Hội Giữ Đèn đã giữ cho ngọn lửa cuối cùng cháy tới bình minh.'],
        ['Rễ dưới chân đèn','Chậu đồng lạnh tay. Qua vết nứt trên đá, một rễ Cây Mẹ truyền Nguyên Khí lên bấc. Bên đèn chưa từng có một thanh củi.'],
        ['Lời người giữ đèn','Khi đêm xuống, hãy ở lại trong vòng ấn cho vết thương khép miệng. Khi lên đường, hãy nhìn về phía ngọn lửa nghiêng.']
      ];
      const unlocked=Math.min(inscriptions.length,this.game.story.completed.size);
      this.element('small','Bia Ấn Văn · '+(1+unlocked)+'/4 trang đã mở');
      inscriptions.forEach(([title,text],i)=>{
        if(i<unlocked)this.action('Trang '+(i+2)+' · '+title,()=>{this.close();this.lines(title,[text]);});
        else if(i===unlocked)this.element('small','Trang '+(i+2)+' mở sau nhiệm vụ chính kế tiếp.');
      });
      this.action((this.game.story.events.has('ember')?'✓ ':'')+'Chạm Tàn Lửa',()=>{this.close();this.lines('Tàn Lửa Cuối Cùng',['Một đốm lửa lam nằm yên trong lòng bàn tay.','Nó không đốt da. Từ xa, một tiếng chuông rất khẽ vang lên.','Khi trời tối, hãy nhìn những vệt sáng rời khỏi Đèn Hiệu.'],()=>{this.game.story.mark('ember');if(this.game.tutorial.current)this.context.toast('Đã ghi nhận Tàn Lửa · hoàn tất hướng dẫn để bắt đầu hành trình.');});});
      this.action('Rời Đèn Hiệu',()=>this.close());return true;
    }
    if(elder?.town==='town:origin'&&elder.role==='elder'&&Math.hypot(elder.x-p.x,elder.z-p.z)<7){
      this.lines('Già Lau',['Lửa còn thì người còn. Cậu đã thấy ánh lam rồi phải không?','Bến Lau vẫn giữ một bếp lửa qua mùa sương.','Phía đông có thung lũng bằng. Dựng lấy một mái nhà trước.','Rồi nghe tiếng chuông trong rừng; đừng vội đuổi theo bóng tối.','Ông kéo tay áo xuống. Trước khi bàn tay khuất đi, một ngọn lửa lam nhỏ lóe trên chiếc nhẫn đồng.'],()=>{this.game.story.mark('elder');this.game.realm.quests.add('clue:f9');});return true;
    }return false;
  }
  readVillageSign(kind:'board'|'stele'){
    if(!this.context.canOpen()||this.open)return false;
    const g=this.game;
    if(kind==='stele'){
      this.lines('Bia làng Bến Lau',[g.story.hasEmber?'Ngọn lửa trên bia có cùng nét khắc với bia bên Đèn Hiệu. Dưới chân bia, ai đó vừa đặt một bó lau mới.':'Trên mặt đá mòn có một ngọn lửa xanh nhỏ. Một bó lau còn tươi nằm dưới chân bia.']);
    }else{
      const done=(id:typeof SIDE_QUESTS[number]['id'])=>g.story.sideDone.has(id)?' · Đã hoàn thành':'';
      this.lines('Bảng việc Bến Lau',[
        'Lão Chài cần 5 cá chép và 1 cá trê. Mang cá câu được đến gặp ông.'+done('side:fisher'),
        'Bà Mơ cần 5 Hoa Chuông Lam và 3 lá bạc hà.'+done('side:herbs'),
        'Thợ rèn Đồng cần 10 quặng và 5 than củi.'+done('side:smith'),
        'Đơn hằng ngày của Đồng: 5 ván gỗ và 2 nấm chín. '+(g.realm.quests.has('town:origin:npc:smith:quest:'+g.survival.day)?'Đơn hôm nay đã giao.':'Gặp Đồng để giao hàng và nhận 40 đồng, 10 uy tín.')
      ]);
    }
    return true;
  }
  discovery(name:string){this.banner.textContent=name;this.banner.hidden=false;this.bannerUntil=performance.now()+2200;}
  update(){const g=this.game;this.mana.hidden=!g.story.hasEmber;this.mana.querySelector('b')!.textContent=Math.floor(g.magic.mana)+' / '+g.magic.maxMana;this.mana.querySelector('meter')!.max=g.magic.maxMana;this.mana.querySelector('meter')!.value=g.magic.mana;if(!this.banner.hidden&&performance.now()>this.bannerUntil)this.banner.hidden=true;
    const phase=moonPhase(g.survival.day);this.moon.style.backgroundPosition=(-24*phase)+'px 0';this.moon.title=this.moon.ariaLabel=MOON_NAMES[phase]+' · chu kỳ 8 ngày';this.buffs.update(g);
    const signature=[g.story.events.size,g.story.completed.size,g.story.discovered.size,g.tutorial.current?.id,g.magic.runes.size,g.story.sideDone.size,g.story.shards.size,chapterClues(g).length].join(':');if(signature!==this.signature){this.signature=signature;if(this.open&&this.journal)this.render();}}
  private render(){const g=this.game;this.dialog.replaceChildren();this.element('small','NGƯỜI MANG TÀN LỬA');this.element('h2','Nhật ký Khởi Nguyên');const nav=this.element('nav','');for(const [id,title]of [['journey','Hành trình'],['places','Địa danh'],['runes','Ấn Văn'],['clues','Dấu vết'],['world','Thế giới']] as const){const b=this.action(title,()=>{this.page=id;this.render();},nav);b.setAttribute('aria-pressed',String(this.page===id));}
    if(this.page==='journey'){
      if(g.story.migrated)this.element('p','Rừng đã thay đổi. Hành trang và mái nhà cũ vẫn ở đây.').className='story-note';
      if(g.tutorial.current)this.element('p','Trước khi lên đường: '+g.tutorial.current.title+'. Các dấu vết bạn đã tìm thấy vẫn được ghi nhớ.').className='story-note';
      for(const q of OPENING_QUESTS){const done=g.story.completed.has(q.id);if(!done&&!g.story.available.includes(q))continue;const article=this.element('article','');this.element('h3',(done?'✓ ':'◇ ')+q.title,article);this.element('p',q.text,article);if(!done){const target=handcraftedSite(q.target);this.element('small','Hướng ghi trong nhật ký: '+target.name+' ('+target.x+', '+target.z+')',article);}}
      this.element('h3','Những chuyện trong rừng');for(const q of SIDE_QUESTS){const row=this.element('article','');this.element('h3',(g.story.sideDone.has(q.id)?'✓ ':'◇ ')+q.title,row);this.element('p',q.text,row);
        if(q.id==='side:hunter_lost'&&g.chapter.hunterTrail){
          this.element('p','Trang cuối của Khải: “Nếu tìm chiếc cung này, hãy lần sang sườn đông Đồi Sói.”',row);
          this.element('small',g.story.sideDone.has(q.id)?'Khải đã được cứu.':'Cửa hang sói · (270, 300)',row);
        }
        if(q.id==='side:petrified'&&g.story.petrified.size){
          const pages=this.element('details','',row);
          this.element('summary','Ký ức Đêm Tàn Lửa · '+g.story.petrified.size+'/5',pages);
          GARDEN_MEMORIES.forEach((_,i)=>{if(g.story.petrified.has(i))pages.append(gardenMemoryFigure(i));});
        }
        if(q.id==='side:moongate')Array.from(g.story.constellationDays).slice(0,3).forEach((day,i)=>this.element('p',MOON_CONSTELLATIONS[i]+' · đêm '+day,row));
      }
      if(!g.story.current)this.element('p','Đã có một nơi để trở về. Trong giấc ngủ, tiếng chuông vẫn vọng từ phía bắc.');
    }else if(this.page==='clues'){this.renderClues();}else if(this.page==='world'){this.renderWorldMap();}else if(this.page==='places'){
      this.element('p',g.story.discovered.size+' / '+HANDCRAFTED_SITES.length+' địa điểm đã đặt chân tới.');
      for(const s of HANDCRAFTED_SITES)if(g.story.discovered.has(s.id)){const row=this.element('article','');this.element('h3',s.name,row);this.element('small',s.x+', '+s.z,row);const guide=this.element('a','Tra trong bách khoa',row);guide.href='/adventure-encyclopedia.html?place='+encodeURIComponent(s.code)+'#chapter-v4-codex';guide.target='_blank';guide.rel='noopener';this.action('Ghim lên bản đồ',()=>{this.context.toast(g.exploration.addPin(s.x,s.z,s.name)?'Đã ghim '+s.name+'.':'Cần khám phá đúng ô đất hoặc dọn bớt ghim trên bản đồ.');this.context.save();},row);}
    }else{
      this.element('p',MOON_NAMES[moonPhase(g.survival.day)]+' · Ngày '+g.survival.day);
      this.element('h3',g.story.hasEmber?'✧ Tàn Lửa · Cảm Mạch':'Một ngọn lửa đang chờ');this.element('p',g.story.hasEmber?'Vật phẩm cốt truyện · giữ lại khi gục ngã. Ban đêm nhìn thấy Linh Mạch nối Đèn Hiệu với rừng.':'Tìm đọc bia Ấn Văn bên Đèn Hiệu.');
      if(g.chapter.meadowInsight)this.element('p','Cảm ngộ Đồng Hoa · tốc độ học Ấn Văn +10%.');
      for(const id of g.magic.runes)if(Object.hasOwn(RUNES,id)){const rune=RUNES[id as RuneId];this.element('h3',rune.glyph+' · Ấn '+rune.name);}this.element('p','Cân Bằng Mạch · '+Math.round(g.story.leyBalance)+'/100. Trăng ngày 5–6: phép +10%; ngày 7–8: phép +25%.');
      this.element('small','Ấn Văn: rune + môi chất + vật dẫn. Cần hiểu công thức trước khi thi triển.');
    }
    this.action('Đóng nhật ký · K / Esc',()=>this.close());
  }
  dispose(){this.dialog.remove();this.button.remove();this.mana.remove();this.banner.remove();this.moon.remove();this.buffs.dispose();}
}
