import * as THREE from 'three';
import {ExplorerCharacter} from './character.ts';
import {DEFAULT_CHARACTER_PRESET} from './presets.ts';
import {WEARABLE_VISUALS,type HeroOutfit} from './hero-doll.ts';
import {HERO_ACTIONS,HERO_ACTION_DURATION,type HeroAction} from './hero-poses.ts';
import {GEAR} from './survival.ts';
import {weaponFrame} from './sprite-assets.ts';
import {FITTING_PRESETS,FITTING_ACTION_NAMES,fittingWeaponAction} from './hero-fitting-state.ts';

/** A temporary actor using the actual game compositor and held-weapon renderer. */
export class HeroFittingReview{
 readonly root=new THREE.Group();readonly panel=document.createElement('details');
 private actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,'lam');private hero:'lam'|'phong'='lam';private outfit:HeroOutfit={};private weapon='';private action:HeroAction='idle';private direction=0;private phase=0;private playing=true;private speed=1;private slots=new Map<string,HTMLSelectElement>();private actionSelect:HTMLSelectElement;private weaponSelect:HTMLSelectElement;private frameInput:HTMLInputElement;private playButton:HTMLButtonElement;private status:HTMLOutputElement;
 constructor(){
  this.root.name='hero-fitting-preview';this.root.add(this.actor.root);this.root.visible=false;this.panel.id='hero-fitting-panel';this.panel.open=true;this.panel.hidden=true;document.body.append(this.panel);
  const summary=document.createElement('summary');summary.textContent='Thử nhân vật · Không lưu';this.panel.append(summary);
  const select=(label:string,options:[string,string][],change:(v:string)=>void)=>{const row=document.createElement('label');row.append(document.createTextNode(label));const input=document.createElement('select');input.setAttribute('aria-label',label);for(const [value,name]of options){const o=document.createElement('option');o.value=value;o.textContent=name;input.append(o);}input.onchange=()=>change(input.value);row.append(input);this.panel.append(row);return input;};
  select('Nhân vật chính',[['lam','Lam Nhi'],['phong','Phong Du']],v=>{this.hero=v as typeof this.hero;this.actor.dispose();this.actor.root.removeFromParent();this.actor=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET,this.hero);this.root.add(this.actor.root);this.apply();});
  const preset=select('Bộ trang phục',[...Object.entries(FITTING_PRESETS).map(([id,p])=>[id,p.name]as [string,string]),['','Phối riêng']],id=>{if(!FITTING_PRESETS[id])return;this.outfit={...FITTING_PRESETS[id].outfit};this.refreshSlots();this.apply();});
  const basic:Record<string,string>={basic_shirt:'Áo cơ bản',basic_trousers:'Quần cơ bản',basic_boots:'Ủng cơ bản'};
  for(const [slot,label]of [['head','Mũ / trán'],['body','Áo'],['legs','Quần / váy'],['feet','Giày / ủng']]as const){
   const options:[string,string][]=[['',slot==='head'?'Không đội mũ':'Đồ cơ bản'],...Object.entries(WEARABLE_VISUALS).filter(([,v])=>v.slot===slot).map(([id])=>[id,(GEAR as Record<string,{name:string}>)[id]?.name??basic[id]??id]as [string,string])];
   this.slots.set(slot,select(label,options,v=>{if(v)this.outfit[slot]=v;else delete this.outfit[slot];preset.value='';this.apply();}));
  }
  this.weaponSelect=select('Vũ khí / công cụ',[['','Tay không'],...Object.entries(GEAR).filter(([id,d])=>['weapon','tool'].includes(d.slot)&&weaponFrame(id)).map(([id,d])=>[id,d.name]as [string,string])],v=>{this.weapon=v;this.apply();});
  this.actionSelect=select('Hành động',HERO_ACTIONS.map(id=>[id,FITTING_ACTION_NAMES[id]]),v=>{this.action=v as HeroAction;this.phase=0;});
  select('Hướng nhìn',[['0','Mặt trước'],['1','Bên phải'],['2','Mặt sau'],['3','Bên trái']],v=>this.direction=Number(v));
  select('Tốc độ',[['1','1×'],['0.5','0,5×'],['0.25','0,25×'],['1.5','1,5×'],['2','2×']],v=>this.speed=Number(v));
  const buttons=document.createElement('div');buttons.className='fitting-buttons';this.panel.append(buttons);
  const button=(name:string,fn:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;buttons.append(b);return b;};
  this.playButton=button('Tạm dừng',()=>{this.playing=!this.playing;this.playButton.textContent=this.playing?'Tạm dừng':'Chạy hoạt ảnh';});
  button('Thử đòn / dùng công cụ',()=>{this.action=fittingWeaponAction(this.weapon);this.actionSelect.value=this.action;this.phase=0;this.playing=true;this.playButton.textContent='Tạm dừng';});
  button('Mặc lại đồ cơ bản',()=>{preset.value='basic';this.outfit={};this.weapon='';this.weaponSelect.value='';this.action='idle';this.actionSelect.value='idle';this.refreshSlots();this.apply();});
  const frameRow=document.createElement('label');frameRow.textContent='Khung hình';this.frameInput=document.createElement('input');Object.assign(this.frameInput,{type:'range',min:'0',max:'3',step:'1',value:'0'});this.frameInput.setAttribute('aria-label','Khung hình nhân vật');this.frameInput.oninput=()=>{this.playing=false;this.playButton.textContent='Chạy hoạt ảnh';this.phase=Number(this.frameInput.value)/4;};frameRow.append(this.frameInput);this.panel.append(frameRow);
  this.status=document.createElement('output');this.status.setAttribute('aria-live','off');this.panel.append(this.status);this.apply();
 }
 private refreshSlots(){for(const [slot,input]of this.slots)input.value=this.outfit[slot as keyof HeroOutfit]??'';}
 private apply(){this.actor.armorVisual={...this.outfit};this.actor.bodyArmor=!!this.outfit.body;this.actor.equippedWeapon=this.weapon||null;}
 show(visible:boolean){this.root.visible=visible;this.panel.hidden=!visible;}
 update(dt:number,camera:THREE.Camera){if(!this.root.visible)return;if(this.playing)this.phase=(this.phase+dt*this.speed/HERO_ACTION_DURATION[this.action])%1;const frame=Math.min(3,Math.floor(this.phase*4));this.actor.setPreviewPose(this.action,frame,this.direction);this.actor.faceCamera(camera);this.frameInput.value=String(frame);this.status.textContent=FITTING_ACTION_NAMES[this.action]+' · '+(frame+1)+'/4 · '+(this.playing?'Đang chạy':'Đã dừng');}
 dispose(){this.actor.dispose();this.root.removeFromParent();this.panel.remove();}
}
