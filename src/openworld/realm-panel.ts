import {townOffers} from './town-trade.ts';
import {ROLE_NAMES,type ResidentRole} from './realm-state.ts';
import {RESOURCES,type ResourceId,type Cost} from './homestead.ts';
import type {AdventureSession} from './adventure-session.ts';
import type {TownNpc} from './realm-world.ts';
const names=['Tiền đồn','Thôn','Làng','Thị trấn','Thành'];
export class RealmPanel {
 readonly dialog=document.createElement('dialog');private npc:TownNpc|null=null;
 constructor(private session:AdventureSession,private save:()=>void,private close:()=>void,private toast:(text:string)=>void,private nearby:()=>TownNpc[]=()=>[]){this.dialog.className='realm-dialog';this.dialog.setAttribute('aria-label','Cư dân và lãnh địa');document.body.appendChild(this.dialog);this.dialog.addEventListener('close',close);}
 get open(){return this.dialog.open;}
 show(npc:TownNpc|null){this.npc=npc;this.render();this.dialog.showModal();}
 hide(){this.dialog.close();}
 private action(fn:()=>string){this.toast(fn());this.save();this.render();}
 private button(parent:HTMLElement,text:string,fn:()=>string){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>this.action(fn);parent.appendChild(b);return b;}
 private pay=(cost:Cost)=>this.session.activeHomestead.pay(this.session.supplies,cost);
 private beds(){return [this.session.homestead,...this.session.realm.owned.map(h=>h.home)].reduce((n,h)=>n+h.interior.objects.filter(o=>o.kind==='bed').length,0);}
 private render(){const s=this.session,r=s.realm;this.dialog.replaceChildren();const heading=document.createElement('h2');heading.textContent=this.npc?.name??(r.name||'Lãnh địa của bạn');this.dialog.appendChild(heading);const status=document.createElement('p');status.textContent=`${r.wallet} đồng · Uy tín ${r.reputation}/100 · ${r.level?names[r.level-1]:'Chưa lập lãnh địa'} · ${r.residents.length}/${this.beds()*2} cư dân`;this.dialog.appendChild(status);
  const neighbors=this.nearby();if(neighbors.length>1){const nav=document.createElement('nav');nav.setAttribute('aria-label','Chọn cư dân gần đây');for(const npc of neighbors){const b=document.createElement('button');b.textContent='Gặp '+npc.name;b.setAttribute('aria-pressed',String(npc.id===this.npc?.id));b.onclick=()=>{this.npc=npc;this.render();};nav.append(b);}this.dialog.append(nav);}
  if(this.npc){const text=document.createElement('p');text.textContent=this.npc.role==='merchant'?'Tôi mua nguyên liệu rừng và bán vật liệu cơ bản. Mỗi mặt hàng có hạn mức trong ngày.':this.npc.role==='smith'?'Hãy mang 5 ván gỗ và 2 nấm chín, tôi trả 40 đồng và 10 uy tín. Đơn hàng có mỗi ngày.':'Bạn có thể mua nhà khi đủ 10 uy tín, hoặc lập lãnh địa riêng và mời cư dân đến sinh sống.';this.dialog.appendChild(text);
   if(this.npc.role==='smith'){this.button(this.dialog,'Giao đơn hàng · 5 ván + 2 nấm chín',()=>{const id=this.npc!.id+':quest:'+s.survival.day;if(r.quests.has(id))return 'Đơn hôm nay đã hoàn thành.';if(!this.pay({plank:5,cooked_mushroom:2}))return 'Chưa đủ hàng.';r.quests.add(id);r.wallet+=40;r.reputation=Math.min(100,r.reputation+10);return 'Đã nhận 40 đồng và 10 uy tín.';});}
   if(this.npc.role==='merchant'){const box=document.createElement('div');box.className='realm-trades';this.dialog.appendChild(box);for(const offer of townOffers(this.npc.town,this.npc.x,this.npc.z)){const id=offer.id,line=document.createElement('div');line.textContent=RESOURCES[id]+(offer.special?' · '+offer.special:'');box.appendChild(line);for(const buy of [false,true])this.button(line,`${buy?'Mua':'Bán'} 5 · ${buy?offer.buy:offer.sell} đồng`,()=>{const key=this.npc!.town+':'+s.survival.day+':'+id+':'+buy;if((r.trades[key]??0)>=50)return 'Hạn mức hôm nay đã hết.';const cost=buy?offer.buy:offer.sell;if(buy){if(r.wallet<cost)return 'Không đủ tiền.';if(s.inventoryRoom(id)<5)return 'Túi đã đầy.';r.wallet-=cost;s.activeHomestead.add(s.supplies,id,5);}else{if(!this.pay({[id]:5}))return 'Không đủ hàng.';r.wallet+=cost;}r.trades[key]=(r.trades[key]??0)+5;return 'Giao dịch thành công.';});}}
   this.button(this.dialog,'Mời định cư · 50 đồng',()=>r.recruit(this.npc!.id,this.npc!.name,this.beds()));
  }
  if(r.active&&!r.active.owned)this.button(this.dialog,`Mua căn nhà này · ${r.active.home.tier*180} đồng`,()=>r.buyHouse(r.current!));
  const name=document.createElement('input');name.maxLength=32;name.placeholder='Tên lãnh địa';name.value=r.name;name.setAttribute('aria-label','Tên lãnh địa');this.dialog.appendChild(name);
  this.button(this.dialog,'Thành lập · 40 gỗ / 30 đá / 10 ván / 6 dây',()=>r.establish(name.value,!!s.house||r.owned.length>0,this.pay));
  if(r.level){this.button(this.dialog,'Nâng cấp lãnh địa',()=>r.upgrade(this.pay,!s.story.hasEmber||!!s.story.plant?.awake));const money=document.createElement('p');money.textContent=`Ngân khố: ${r.treasury} đồng · Mỗi người nộp 3 đồng/ngày khi có lương thực.`;this.dialog.appendChild(money);this.button(this.dialog,'Nộp 100 đồng',()=>r.transferMoney(100,true));this.button(this.dialog,'Rút 100 đồng',()=>r.transferMoney(100,false));
   const help=document.createElement('p');help.textContent='Mỗi 2 cư dân dùng 1 thức ăn/ngày từ kho lãnh địa. Gửi nấm chín hoặc quả mọng trước khi nghỉ. Tiều phu: gỗ/cành; thợ mỏ: đá/sét; nông dân: quả/nấm; thợ: ván/dây; vệ binh: uy tín.';this.dialog.appendChild(help);
   for(const resident of r.residents){const label=document.createElement('label');label.textContent=resident.name+' ';const select=document.createElement('select');for(const [id,label]of Object.entries(ROLE_NAMES)){const option=document.createElement('option');option.value=id;option.textContent=label;select.appendChild(option);}select.value=resident.role;select.onchange=()=>{r.assign(resident.id,select.value as ResidentRole);this.save();};label.appendChild(select);this.dialog.appendChild(label);}
   const select=document.createElement('select');select.setAttribute('aria-label','Vật phẩm kho lãnh địa');for(const [id,label]of Object.entries(RESOURCES)){const o=document.createElement('option');o.value=id;o.textContent=`${label} · kho ${r.stock[id as ResourceId]??0}`;select.appendChild(o);}this.dialog.appendChild(select);
   for(const deposit of [true,false])this.button(this.dialog,deposit?'Gửi 10 vào kho':'Lấy tối đa 10',()=>{const id=select.value as ResourceId;if(deposit){if(!this.pay({[id]:10}))return 'Cần 10 vật phẩm trong túi.';r.stock[id]=(r.stock[id]??0)+10;}else{const n=Math.min(10,r.stock[id]??0,s.inventoryRoom(id));if(!n)return 'Kho trống hoặc túi đầy.';r.stock[id]=(r.stock[id]??0)-n;s.activeHomestead.add(s.supplies,id,n);}return 'Đã chuyển '+RESOURCES[id]+'.';});
   for(const message of r.log){const p=document.createElement('p');p.textContent=message;this.dialog.appendChild(p);}
  }
  this.button(this.dialog,'Đóng · Esc',()=>{this.hide();return '';});
 }
 dispose(){this.dialog.remove();}
}
