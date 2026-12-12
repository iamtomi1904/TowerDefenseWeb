export interface GameSettings {sound:boolean;volume:number;music:number;shake:number;caveBrightness:number;showFps:boolean;bloom:boolean;dayRate:number;quality:'high'|'low'}
export const DEFAULT_SETTINGS:GameSettings={sound:true,volume:.55,music:.18,shake:.65,caveBrightness:.55,showFps:false,bloom:true,dayRate:1,quality:'high'};
export function parseSettings(value:unknown):GameSettings {
 const s=value as Partial<GameSettings>,r={...DEFAULT_SETTINGS};if(!s||typeof s!=='object')return r;
 for(const key of ['volume','music','shake'] as const)if(typeof s[key]==='number'&&Number.isFinite(s[key]))r[key]=Math.max(0,Math.min(1,s[key]!));
 if(typeof s.caveBrightness==='number'&&Number.isFinite(s.caveBrightness))r.caveBrightness=Math.max(.2,Math.min(1,s.caveBrightness));
 for(const key of ['sound','bloom','showFps'] as const)if(typeof s[key]==='boolean')r[key]=s[key]!;
 if([.5,1,2].includes(s.dayRate!))r.dayRate=s.dayRate!;if(s.quality==='low')r.quality='low';return r;
}
export const gameSettings=(()=>{try{return parseSettings(JSON.parse(localStorage.getItem('forest-settings-v1')??'null'));}catch{return {...DEFAULT_SETTINGS};}})();
export function settingsPanel(onChange:()=>void){
 const root=document.createElement('details');root.className='game-settings';const summary=document.createElement('summary');summary.textContent='Cài đặt âm thanh & hình ảnh';root.append(summary);
 const save=()=>{try{localStorage.setItem('forest-settings-v1',JSON.stringify(gameSettings));}catch{}onChange();};
 for(const [key,name]of [['volume','Âm lượng'],['music','Nhạc nền'],['shake','Rung camera'],['caveBrightness','Độ sáng hang']] as const){const label=document.createElement('label'),input=document.createElement('input');input.type='range';input.min=key==='caveBrightness'?'.2':'0';input.max='1';input.step='.05';input.value=String(gameSettings[key]);input.setAttribute('aria-label',name);input.oninput=()=>{gameSettings[key]=Number(input.value);save();};label.append(document.createTextNode(name),input);root.append(label);}
 for(const [key,name]of [['sound','Âm thanh'],['bloom','Ánh sáng rực nhẹ'],['showFps','Hiện FPS trong menu']] as const){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=gameSettings[key];
   if (key === 'sound') {
     const icon = document.createElement('img');
     icon.alt = '';
     icon.width = icon.height = 20;
     const updateIcon = () => { icon.src = '/art/rung-khoi-nguyen/sound-' + (input.checked ? 'on' : 'off') + '.svg'; };
     updateIcon();
     input.addEventListener('change', updateIcon);
     label.append(icon);
   }
   input.onchange=()=>{gameSettings[key]=input.checked;save();};label.append(input,document.createTextNode(name));root.append(label);}
 for(const [key,name,opts]of [['dayRate','Nhịp ngày đêm',[['.5','Chậm · 40 phút/ngày'],['1','Bình thường · 20 phút/ngày'],['2','Nhanh · 10 phút/ngày']]],['quality','Chất lượng',[['high','Đầy đủ'],['low','Nhẹ · giảm hậu kỳ']]]] as const){const label=document.createElement('label'),select=document.createElement('select');select.setAttribute('aria-label',name);for(const [value,text]of opts){const o=document.createElement('option');o.value=value;o.textContent=text;select.append(o);}select.value=String(gameSettings[key]);select.onchange=()=>{if(key==='dayRate')gameSettings.dayRate=Number(select.value);else gameSettings.quality=select.value as 'high'|'low';save();};label.append(document.createTextNode(name),select);root.append(label);}
 return root;
}
