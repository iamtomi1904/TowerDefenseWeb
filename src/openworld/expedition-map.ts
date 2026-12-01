import {mapRaster} from './map-raster.ts';
import type {AdventureSession} from './adventure-session';
import type {TerrainField} from './terrain';

/** A paused, north-up map of explored exterior terrain, independent of camera rotation. */
export class ExpeditionMap {
  readonly dialog=document.createElement('dialog');
  readonly button=document.createElement('button');
  private canvas=document.createElement('canvas');
  private caption=document.createElement('p');
  private worker:Worker|null=null;private repaint=false;private tiles=new Map<string,{canvas:HTMLCanvasElement;revision:number}>();
  private span=192;private center={x:0,z:0};private pinList=document.createElement('div');private pinMode=false;
  private position={x:0,z:0};
  get open(){return this.dialog.open;}
  constructor(private session:AdventureSession,private field:TerrainField,toggle:()=>void,onClose:()=>void){
    if(typeof Worker!=='undefined')try{this.worker=new Worker(new URL('./map-worker.ts',import.meta.url),{type:'module'});this.worker.onmessage=e=>{const v=e.data,t=this.tiles.get(v.key);if(!t||t.revision!==v.revision||v.error)return;t.canvas.getContext('2d')!.putImageData(new ImageData(v.rgba,64,64),0,0);if(this.open&&!this.repaint){this.repaint=true;requestAnimationFrame(()=>{this.repaint=false;if(this.open)this.draw();});}};this.worker.onerror=()=>{this.worker?.terminate();this.worker=null;};}catch{this.worker=null;}
    this.button.id='map-toggle';this.button.type='button';this.button.textContent='Bản đồ · M';this.button.setAttribute('aria-label','Mở bản đồ khám phá');
    document.querySelector('.game-header')!.append(this.button);this.button.addEventListener('click',toggle);
    this.dialog.className='expedition-map';this.dialog.setAttribute('aria-label','Bản đồ khám phá Rừng Khởi Nguyên');
    const header=document.createElement('header'),title=document.createElement('h2'),close=document.createElement('button');
    title.textContent='Dấu chân trong rừng';close.textContent='Đóng · M / Esc';close.type='button';close.addEventListener('click',()=>this.close());header.append(title,close);
    const tools=document.createElement('nav');tools.setAttribute('aria-label','Độ phóng đại bản đồ');
    for(const [label,span]of [['Gần',96],['Vùng',192],['Xa',384]] as const){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{this.span=span;this.draw();});tools.append(b);}
    const recenter=document.createElement('button');recenter.textContent='Về người chơi';recenter.onclick=()=>{this.center={...this.position};this.draw();};tools.append(recenter);
    const pin=document.createElement('button');pin.textContent='Ghim vị trí';pin.onclick=()=>{this.pinMode=!this.pinMode;pin.setAttribute('aria-pressed',String(this.pinMode));pin.textContent=this.pinMode?'Bấm ô đã khám phá để ghim':'Ghim vị trí';};tools.append(pin);this.pinList.className='map-pins';
    let drag:{x:number;y:number;cx:number;cz:number;moved:boolean}|null=null;
    this.canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,cx:this.center.x,cz:this.center.z,moved:false};this.canvas.setPointerCapture(e.pointerId);});
    this.canvas.addEventListener('pointermove',e=>{if(!drag)return;const rect=this.canvas.getBoundingClientRect(),dx=e.clientX-drag.x,dz=e.clientY-drag.y;if(Math.hypot(dx,dz)>4)drag.moved=true;if(drag.moved){this.center={x:drag.cx-dx/rect.width*this.span,z:drag.cz-dz/rect.height*this.span};this.draw();}});
    const place=(e:MouseEvent)=>{const r=this.canvas.getBoundingClientRect(),x=this.center.x+(e.clientX-r.left)/r.width*this.span-this.span/2,z=this.center.z+(e.clientY-r.top)/r.height*this.span-this.span/2;this.session.exploration.addPin(Math.round(x),Math.round(z));this.draw();};
    this.canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&this.pinMode)place(e);drag=null;});this.canvas.addEventListener('pointercancel',()=>{drag=null;});
    this.canvas.addEventListener('contextmenu',e=>{e.preventDefault();place(e);});this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.span=Math.max(64,Math.min(1536,this.span*(e.deltaY>0?1.25:.8)));this.draw();},{passive:false});
    this.canvas.width=this.canvas.height=512;this.canvas.setAttribute('role','img');this.canvas.setAttribute('aria-label','Bản đồ hướng Bắc ở trên; vùng chưa khám phá được che tối');
    const legend=document.createElement('p');legend.textContent='Bắc ↑ · Xanh: rừng/thấp · Nâu nhạt: cao · Xanh lam: nước · Sáng/tối: cao độ và độ dốc · ▼ Bạn · ◆ Nhà · ✦ Đèn Hiệu · ✧ Địa danh · ⌂ Làng · ⛏ Hang · ▲ Trụ · ○ Giếng · ★ Ghim';
    const hint=document.createElement('p');hint.textContent='Kéo để di chuyển · Cuộn để phóng/thu · Chuột phải hoặc nút Ghim để đánh dấu vùng đã biết. Bấm ghim bên dưới để xóa. Thế giới tạm dừng khi xem.';
    this.dialog.append(header,tools,this.canvas,this.caption,this.pinList,legend,hint);document.body.append(this.dialog);
    this.dialog.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();this.close();});
    this.dialog.addEventListener('close',onClose);
  }
  show(position:{x:number;z:number}){const start=performance.now();this.position={x:position.x,z:position.z};this.center={...this.position};this.draw();this.caption.dataset.firstDrawMs=(performance.now()-start).toFixed(2);this.dialog.showModal();this.caption.dataset.openMs=(performance.now()-start).toFixed(2);}
  close(){this.dialog.close();}
  warm(position:{x:number;z:number}){
    // Prepare the four possible initial viewport tiles while exploring, before opening the dialog.
    for(let rz=Math.floor((position.z-96)/512);rz<=Math.floor((position.z+96)/512);rz++)
      for(let rx=Math.floor((position.x-96)/512);rx<=Math.floor((position.x+96)/512);rx++)this.tile(rx,rz);
  }
  private tile(rx:number,rz:number){const region=this.session.exploration.region(rx,rz);if(!region)return null;const key=rx+','+rz;let tile=this.tiles.get(key);if(tile?.revision===region.revision)return tile.canvas;
    if(!tile){tile={canvas:document.createElement('canvas'),revision:region.revision};tile.canvas.width=tile.canvas.height=64;if(this.tiles.size>=64)this.tiles.delete(this.tiles.keys().next().value!);this.tiles.set(key,tile);}tile.revision=region.revision;
    const rgba=mapRaster(region.bits,rx,rz);tile.canvas.getContext('2d')!.putImageData(new ImageData(rgba,64,64),0,0);
    if(this.worker)this.worker.postMessage({key,revision:region.revision,rx,rz,mask:region.bits.slice(),preset:this.field.preset,seed:this.field.seed,foundations:this.field.foundations});
    else{const revision=region.revision;setTimeout(()=>{if(this.tiles.get(key)!==tile||tile!.revision!==revision)return;tile!.canvas.getContext('2d')!.putImageData(new ImageData(mapRaster(region.bits,rx,rz,this.field),64,64),0,0);if(this.open)this.draw();},0);}
    return tile.canvas;
  }
  private draw(){const renderStart=performance.now();
    const ctx=this.canvas.getContext('2d')!,minX=this.center.x-this.span/2,minZ=this.center.z-this.span/2,scale=512/this.span;
    ctx.imageSmoothingEnabled=false;ctx.fillStyle='#111f20';ctx.fillRect(0,0,512,512);
    for(let rz=Math.floor(minZ/512);rz<=Math.floor((minZ+this.span)/512);rz++)for(let rx=Math.floor(minX/512);rx<=Math.floor((minX+this.span)/512);rx++){const tile=this.tile(rx,rz);if(tile)ctx.drawImage(tile,(rx*512-minX)*scale,(rz*512-minZ)*scale,512*scale,512*scale);}
    const marker=(x:number,z:number,label:string,color:string)=>{
      if(!this.session.exploration.seen(x,z))return;const px=(x-minX)*scale,pz=(z-minZ)*scale;if(px<8||pz<8||px>504||pz>504)return;
      ctx.fillStyle='#142a26';ctx.fillRect(px-9,pz-11,18,22);ctx.fillStyle=color;ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillText(label,px,pz+6);
    };
    for(const p of this.session.exploration.poi.values())marker(p.x,p.z,{town:'⌂',cave:'⛏',ruin:'▦',camp:'⚑',waystone:'▲',well:'○',pin:'★',landmark:'✧'}[p.kind],p.kind==='cave'?'#c6adee':p.kind==='landmark'?'#9ff3ec':'#eacb78');
    for(const p of this.session.exploration.pins)marker(p.x,p.z,'★','#fff1b0');
    for(const h of this.session.realm.houses.values())if(h.owned)marker(h.x,h.z,'◆','#f3c66b');
    marker(0,0,'✦','#eacb78');if(this.session.house)marker(this.session.house.x,this.session.house.z,'◆','#f3c66b');marker(this.position.x,this.position.z,'▼','#ff8571');
    this.caption.textContent=Math.round(this.position.x)+', '+Math.round(this.position.z)+' · Khung '+Math.round(this.span)+' × '+Math.round(this.span)+' · '+this.session.exploration.cells.size+' ô đã khám phá';
    this.caption.dataset.renderMs=(performance.now()-renderStart).toFixed(2);if(new URLSearchParams(location.search).get('debug')==='1')this.caption.textContent+=' · Vẽ '+this.caption.dataset.renderMs+' ms';
    this.pinList.replaceChildren();for(const p of this.session.exploration.pins){const b=document.createElement('button');b.textContent='★ '+p.label+' ('+p.x+', '+p.z+') ×';b.onclick=()=>{this.session.exploration.removePin(p.id);this.draw();};this.pinList.append(b);}
  }
  dispose(){this.worker?.terminate();this.worker=null;this.tiles.clear();this.dialog.remove();this.button.remove();}
}
