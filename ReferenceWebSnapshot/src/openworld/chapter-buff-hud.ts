import {SPELLS,CONSUMABLE_BUFFS,type MagicBuffId} from './magic.ts';
import {itemArt} from './item-art.ts';
import type {AdventureSession} from './adventure-session.ts';

/** Display saved remaining time; the HUD never owns or advances a gameplay timer. */
export class ChapterBuffHud{
 readonly root=document.createElement('div');
 private slots=new Map<MagicBuffId,{element:HTMLElement;time:HTMLElement;expiredUntil?:number}>();
 private temperature:HTMLElement|null=null;
 private temperatureValue='';
 private pixelIcon(index:number){const icon=document.createElement('i');icon.className='buff-pixel-icon';icon.style.backgroundPosition=(-32*index)+'px 0';icon.setAttribute('aria-hidden','true');return icon;}
 constructor(){this.root.className='chapter-buffs';this.root.setAttribute('role','group');this.root.setAttribute('aria-label','Hiệu ứng đang có');document.querySelector('.vital')?.append(this.root);}
 update(game:AdventureSession){
  for(const [id,slot]of this.slots)if(!game.magic.buffs.has(id)){
   slot.expiredUntil??=game.survival.elapsed+3;
   if(game.survival.elapsed>=slot.expiredUntil){slot.element.remove();this.slots.delete(id);continue;}
   slot.element.classList.add('expiring','expired');slot.time.textContent='Hết';slot.element.style.setProperty('--buff-remaining','0%');
   const name=CONSUMABLE_BUFFS[id as keyof typeof CONSUMABLE_BUFFS]?.name??SPELLS[id as keyof typeof SPELLS]?.name??'Hiệu ứng';
   slot.element.title=name+' · đã hết hiệu lực';slot.element.setAttribute('aria-label',slot.element.title);
  }
  for(const [id,buff]of game.magic.buffs){
   let slot=this.slots.get(id);const consumable=Object.hasOwn(CONSUMABLE_BUFFS,id),definition=consumable?CONSUMABLE_BUFFS[id as keyof typeof CONSUMABLE_BUFFS]:SPELLS[id as keyof typeof SPELLS];
   if(!slot){
    const element=document.createElement('span'),image=document.createElement('img'),time=document.createElement('b');element.className='chapter-buff';
    const pixel={mana_potion:0,lotus_soup:1,rot_antidote:2,honey:4}[id as 'mana_potion'|'lotus_soup'|'rot_antidote'|'honey'];
    image.src=itemArt(consumable?id:'seal_'+id);image.alt='';element.append(pixel!==undefined?this.pixelIcon(pixel):image,time);this.root.append(element);slot={element,time};this.slots.set(id,slot);
   }
   slot.expiredUntil=undefined;slot.element.classList.remove('expired');
   const seconds=Math.ceil(buff.remaining),name=definition.name;
   slot.element.title=name+' · '+seconds+' giây';slot.element.setAttribute('aria-label',slot.element.title);
   slot.time.textContent=seconds+'s';slot.element.style.setProperty('--buff-remaining',Math.min(100,buff.remaining/Math.max(1,definition.duration)*100)+'%');
   slot.element.classList.toggle('expiring',buff.remaining<=3);
  }
  const body=game.survival.bodyTemperature,cold=body<35.5,hot=body>39;
  if(cold||hot){
   if(!this.temperature){this.temperature=document.createElement('span');this.temperature.className='chapter-buff temperature-warning';this.root.append(this.temperature);}
   const key=(cold?'cold':'hot')+body.toFixed(1);if(this.temperatureValue!==key){this.temperatureValue=key;const icon=this.pixelIcon(cold?5:3),number=document.createElement('b');number.textContent=body.toFixed(1)+'°';this.temperature.replaceChildren(icon,number);this.temperature.title=(cold?'Cảnh báo lạnh · giữ ấm trước khi cạn thể lực':'Cảnh báo nóng · tìm bóng râm hoặc nước')+' · '+body.toFixed(1)+'°C';this.temperature.setAttribute('aria-label',this.temperature.title);}
  }else if(this.temperature){this.temperature.remove();this.temperature=null;this.temperatureValue='';}
  this.root.hidden=game.dead||(this.slots.size===0&&!this.temperature);
 }
 dispose(){this.root.remove();this.slots.clear();}
}
