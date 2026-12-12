import {drawVillageCartography,drawMapSymbol,drawMapCompassAndScale,knownMapLandmarks,zoomMapAt} from './map-cartography.ts';
import {mapRaster} from './map-raster.ts';
import type {VillageMapBuilding} from './village-map-buildings.ts';
import {WOLF_CAVE_DOOR} from './chapter-cave-layout.ts';
import {SUMMIT_SIGHTINGS} from './chapter-gameplay.ts';
import {handcraftedSite,HANDCRAFTED_SITES,LEYLINE_ROUTE} from './handcrafted-sites.ts';
import {moonPhase,MOON_NAMES} from './magic.ts';
import type {AdventureSession} from './adventure-session';
import type {TerrainField} from './terrain';

/** A paused, north-up map of explored exterior terrain, independent of camera rotation. */
export class ExpeditionMap {
  readonly dialog=document.createElement('dialog');
  readonly button=document.createElement('button');
  private canvas=document.createElement('canvas');
  private caption=document.createElement('p');
  private worker:Worker|null=null;private repaint=false;private tiles=new Map<string,{canvas:HTMLCanvasElement;revision:number}>();
  private mapEpoch=0;private worldKey='';
  private refreshTerrain(){const key=JSON.stringify([this.session.worldGeneration,this.session.chapter.damChoice,this.field.foundations]);if(key!==this.worldKey){this.worldKey=key;this.mapEpoch++;this.tiles.clear();}}
  private span=192;private center={x:0,z:0};private pinList=document.createElement('div');private pinMode=false;
  private position={x:0,z:0};
  private villageBuildings:VillageMapBuilding[]=[];
  private rememberVillageBuildings(){const current=this.session.communityStructures.filter(b=>b.id.startsWith('public:')&&Math.hypot(b.x+80,b.z)<125);if(current.some(b=>b.kind==='town_hall')&&(current.length!==this.villageBuildings.length||current.some((b,i)=>{const old=this.villageBuildings[i];return !old||b.id!==old.id||b.x!==old.x||b.z!==old.z||b.rotation!==old.rotation;})))this.villageBuildings=current.map(({id,kind,x,z,rotation})=>({id,kind,x,z,rotation}));}
  private hunterLead=document.createElement('button');
  private summitSights=document.createElement('select');
  private landmarkIcons=new Image();
  private moonIcons=new Image();private knownPlaces=document.createElement('select');private knownSignature='';private pinSignature='';private showPlaces=true;private showLey=true;
  private shownWaystones=new Set<string>();private reveal:{x:number;z:number;start:number}|null=null;private revealFrame=0;
  private get trackingHunter(){return this.session.chapter.hunterTrail&&!this.session.story.sideDone.has('side:hunter_lost');}
  get open(){return this.dialog.open;}
  constructor(private session:AdventureSession,private field:TerrainField,toggle:()=>void,onClose:()=>void){
    this.landmarkIcons.onload=()=>{if(this.open)this.draw();};this.landmarkIcons.src='/openworld-art/chapter-ui/landmark-icons.png';
    this.moonIcons.onload=()=>{if(this.open)this.draw();};this.moonIcons.src='/openworld-art/chapter-ui/moon-phases.png';
    if(typeof Worker!=='undefined')try{this.worker=new Worker(new URL('./map-worker.ts',import.meta.url),{type:'module'});this.worker.onmessage=e=>{const v=e.data,t=this.tiles.get(v.key);if(v.epoch!==this.mapEpoch||!t||t.revision!==v.revision||v.error)return;t.canvas.getContext('2d')!.putImageData(new ImageData(v.rgba,64,64),0,0);if(this.open&&!this.repaint){this.repaint=true;requestAnimationFrame(()=>{this.repaint=false;if(this.open)this.draw();});}};this.worker.onerror=()=>{this.worker?.terminate();this.worker=null;};}catch{this.worker=null;}
    this.button.id='map-toggle';this.button.type='button';this.button.textContent='Bản đồ · M';this.button.setAttribute('aria-label','Mở bản đồ khám phá');
    document.querySelector('.game-header')!.append(this.button);this.button.addEventListener('click',toggle);
    this.dialog.className='expedition-map';this.dialog.setAttribute('aria-label','Bản đồ khám phá Rừng Khởi Nguyên');
    const header=document.createElement('header'),title=document.createElement('h2'),close=document.createElement('button');
    title.textContent='Dấu chân trong rừng';close.textContent='Đóng · M / Esc';close.type='button';close.addEventListener('click',()=>this.close());header.append(title,close);
    const tools=document.createElement('nav');tools.setAttribute('aria-label','Độ phóng đại bản đồ');
    for(const [label,span]of [['Gần',96],['Vùng',192],['Xa',384]] as const){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{this.span=span;this.draw();});tools.append(b);}
    for(const [label,key]of [['Địa danh','showPlaces'],['Linh Mạch','showLey']]as const){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed','true');b.onclick=()=>{this[key]=!this[key];b.setAttribute('aria-pressed',String(this[key]));this.draw();};tools.append(b);}
    this.knownPlaces.setAttribute('aria-label','Tìm địa danh đã biết');this.knownPlaces.className='map-known-places';this.knownPlaces.onchange=()=>{const s=HANDCRAFTED_SITES.find(s=>s.id===this.knownPlaces.value);if(!s)return;this.center={x:s.x,z:s.z};this.span=192;this.knownPlaces.value='';this.draw();};tools.append(this.knownPlaces);
    const recenter=document.createElement('button');recenter.textContent='Về người chơi';recenter.onclick=()=>{this.center={...this.position};this.draw();};tools.append(recenter);
    this.hunterLead.type='button';
    this.hunterLead.textContent='Dấu vết Khải';
    this.hunterLead.hidden=true;
    this.hunterLead.onclick=()=>{
      this.center={...WOLF_CAVE_DOOR};
      this.span=192;
      this.draw();
    };
    tools.append(this.hunterLead);
    this.summitSights.hidden=true;
    this.summitSights.setAttribute('aria-label','Địa danh nhìn thấy từ Vọng Phong');
    this.summitSights.add(new Option('Từ đỉnh Vọng Phong',''));
    for(const code of SUMMIT_SIGHTINGS)this.summitSights.add(new Option(handcraftedSite(code).name,code));
    this.summitSights.onchange=()=>{
      const code=this.summitSights.value;
      if(!code)return;
      const {x,z}=handcraftedSite(code);
      this.center={x,z};
      this.span=192;
      this.summitSights.value='';
      this.draw();
    };
    tools.append(this.summitSights);
    const pin=document.createElement('button');pin.textContent='Ghim vị trí';pin.onclick=()=>{this.pinMode=!this.pinMode;pin.setAttribute('aria-pressed',String(this.pinMode));pin.textContent=this.pinMode?'Bấm ô đã khám phá để ghim':'Ghim vị trí';};tools.append(pin);this.pinList.className='map-pins';
    let drag:{x:number;y:number;cx:number;cz:number;moved:boolean}|null=null;
    this.canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,cx:this.center.x,cz:this.center.z,moved:false};this.canvas.setPointerCapture(e.pointerId);});
    this.canvas.addEventListener('pointermove',e=>{if(!drag)return;const rect=this.canvas.getBoundingClientRect(),dx=e.clientX-drag.x,dz=e.clientY-drag.y;if(Math.hypot(dx,dz)>4)drag.moved=true;if(drag.moved){this.center={x:drag.cx-dx/rect.width*this.span,z:drag.cz-dz/rect.height*this.span};this.draw();}});
    const place=(e:MouseEvent)=>{const r=this.canvas.getBoundingClientRect(),x=this.center.x+(e.clientX-r.left)/r.width*this.span-this.span/2,z=this.center.z+(e.clientY-r.top)/r.height*this.span-this.span/2;this.session.exploration.addPin(Math.round(x),Math.round(z));this.draw();};
    this.canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&this.pinMode)place(e);drag=null;});this.canvas.addEventListener('pointercancel',()=>{drag=null;});
    this.canvas.addEventListener('contextmenu',e=>{e.preventDefault();place(e);});this.canvas.addEventListener('wheel',e=>{e.preventDefault();const r=this.canvas.getBoundingClientRect(),view=zoomMapAt(this.center,this.span,this.span*(e.deltaY>0?1.25:.8),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);this.span=view.span;this.center=view.center;this.draw();},{passive:false});
    this.canvas.tabIndex=0;this.canvas.addEventListener('keydown',e=>{const distance=this.span*.2;if(e.key==='ArrowLeft')this.center.x-=distance;else if(e.key==='ArrowRight')this.center.x+=distance;else if(e.key==='ArrowUp')this.center.z-=distance;else if(e.key==='ArrowDown')this.center.z+=distance;else if(e.key==='Home')this.center={...this.position};else if(['+','=','-'].includes(e.key))this.span=zoomMapAt(this.center,this.span,this.span*(e.key==='-'?1.25:.8),.5,.5).span;else return;e.preventDefault();this.draw();});
    this.canvas.width=this.canvas.height=512;this.canvas.setAttribute('role','img');this.canvas.setAttribute('aria-label','Bản đồ hướng Bắc ở trên; vùng chưa khám phá được che tối');
    const legend=document.createElement('p');legend.textContent='Bắc ↑ · Xanh lục: rừng · Vàng nâu: đường/đất khô · Xám: núi/di tích · Tím: đầm · Trắng: thông tuyết · Nước tối dần theo độ sâu · Biểu tượng riêng cho địa danh và công trình làng: thị chính, chợ, thuốc, vũ khí, dụng cụ, hạt giống, nhà thờ và Hội thám hiểm';
    const hint=document.createElement('p');hint.textContent='Kéo hoặc phím mũi tên để di chuyển · Cuộn để phóng/thu tại con trỏ · Home về người chơi · Chuột phải hoặc nút Ghim để đánh dấu vùng đã biết. Bấm ghim bên dưới để xóa. Thế giới tạm dừng khi xem.';
    this.dialog.append(header,tools,this.canvas,this.caption,this.pinList,legend,hint);document.body.append(this.dialog);
    this.dialog.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();this.close();});
    this.dialog.addEventListener('close',onClose);
  }
  show(position:{x:number;z:number}){this.refreshTerrain();const start=performance.now();this.position={x:position.x,z:position.z};this.center={...this.position};const fresh=[...this.session.waystones.activated.values()].filter(s=>!this.shownWaystones.has(s.id));for(const s of fresh)this.shownWaystones.add(s.id);const nearest=fresh.sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0];this.reveal=nearest?{x:nearest.x,z:nearest.z,start}:null;this.draw();this.caption.dataset.firstDrawMs=(performance.now()-start).toFixed(2);this.dialog.showModal();this.caption.dataset.openMs=(performance.now()-start).toFixed(2);if(this.reveal)this.animateReveal();}
  private animateReveal(){cancelAnimationFrame(this.revealFrame);const frame=()=>{if(!this.open||!this.reveal)return;this.draw();if(this.reveal)this.revealFrame=requestAnimationFrame(frame);};this.revealFrame=requestAnimationFrame(frame);}
  close(){cancelAnimationFrame(this.revealFrame);this.reveal=null;this.dialog.close();}
  warm(position:{x:number;z:number}){this.rememberVillageBuildings();this.refreshTerrain();
    // Prepare the four possible initial viewport tiles while exploring, before opening the dialog.
    for(let rz=Math.floor((position.z-96)/512);rz<=Math.floor((position.z+96)/512);rz++)
      for(let rx=Math.floor((position.x-96)/512);rx<=Math.floor((position.x+96)/512);rx++)this.tile(rx,rz);
  }
  private tile(rx:number,rz:number){const region=this.session.exploration.region(rx,rz);if(!region)return null;const key=rx+','+rz;let tile=this.tiles.get(key);if(tile?.revision===region.revision)return tile.canvas;
    if(!tile){tile={canvas:document.createElement('canvas'),revision:region.revision};tile.canvas.width=tile.canvas.height=64;if(this.tiles.size>=64)this.tiles.delete(this.tiles.keys().next().value!);this.tiles.set(key,tile);}tile.revision=region.revision;
    const rgba=mapRaster(region.bits,rx,rz);tile.canvas.getContext('2d')!.putImageData(new ImageData(rgba,64,64),0,0);
    if(this.worker)this.worker.postMessage({key,revision:region.revision,rx,rz,mask:region.bits.slice(),preset:this.field.preset,seed:this.field.seed,foundations:this.field.foundations,epoch:this.mapEpoch,damChoice:this.session.chapter.damChoice,generation:this.session.worldGeneration});
    else{const revision=region.revision;setTimeout(()=>{if(this.tiles.get(key)!==tile||tile!.revision!==revision)return;tile!.canvas.getContext('2d')!.putImageData(new ImageData(mapRaster(region.bits,rx,rz,this.field),64,64),0,0);if(this.open)this.draw();},0);}
    return tile.canvas;
  }
  private draw(){this.rememberVillageBuildings();const renderStart=performance.now();
    const ctx=this.canvas.getContext('2d')!,minX=this.center.x-this.span/2,minZ=this.center.z-this.span/2,scale=512/this.span;
    ctx.imageSmoothingEnabled=false;ctx.fillStyle='#111f20';ctx.fillRect(0,0,512,512);
    for(let rz=Math.floor(minZ/512);rz<=Math.floor((minZ+this.span)/512);rz++)for(let rx=Math.floor(minX/512);rx<=Math.floor((minX+this.span)/512);rx++){const tile=this.tile(rx,rz);if(tile)ctx.drawImage(tile,(rx*512-minX)*scale,(rz*512-minZ)*scale,512*scale,512*scale);}
    if(this.showPlaces)drawVillageCartography(ctx,minX,minZ,scale,(x,z)=>this.session.exploration.seen(x,z),this.session.realm.houses.values(),this.villageBuildings);
    if(this.showLey&&this.session.story.hasEmber){
      ctx.strokeStyle='#9ff3ec99';ctx.lineWidth=1.5;ctx.beginPath();
      for(let i=1;i<LEYLINE_ROUTE.length;i++){
        const a=handcraftedSite(LEYLINE_ROUTE[i-1]),b=handcraftedSite(LEYLINE_ROUTE[i]),count=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/8);
        for(let n=0;n<count;n++){const t=n/count,u=(n+1)/count,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,tx=a.x+(b.x-a.x)*u,tz=a.z+(b.z-a.z)*u;if(!this.session.exploration.seen(x,z)||!this.session.exploration.seen(tx,tz))continue;ctx.moveTo((x-minX)*scale,(z-minZ)*scale);ctx.lineTo((tx-minX)*scale,(tz-minZ)*scale);}
      }ctx.stroke();
    }
    const marker=(x:number,z:number,kind:string,color:string,knownLead=false)=>{
      if(!knownLead&&!this.session.exploration.seen(x,z))return;const px=(x-minX)*scale,pz=(z-minZ)*scale;if(px<8||pz<8||px>504||pz>504)return;
      drawMapSymbol(ctx,px,pz,kind,color);
    };
    const landmark=(site:typeof HANDCRAFTED_SITES[number],knownLead=false)=>{
      if(!knownLead&&!this.session.exploration.seen(site.x,site.z))return;
      const x=Math.round((site.x-minX)*scale),y=Math.round((site.z-minZ)*scale);if(x<12||y<12||x>500||y>500)return;
      const index=Number(site.code.slice(1,3))-1;
      if(this.landmarkIcons.complete&&this.landmarkIcons.naturalWidth>0){ctx.save();if(!this.session.story.discovered.has(site.id))ctx.filter='grayscale(1)';ctx.drawImage(this.landmarkIcons,index*16,0,16,16,x-12,y-12,24,24);ctx.restore();}
      else marker(site.x,site.z,'landmark','#eacb78',knownLead);
    };
    for(const p of this.session.exploration.poi.values())if(p.kind!=='landmark'||!HANDCRAFTED_SITES.some(s=>s.id===p.id))marker(p.x,p.z,p.kind,p.kind==='cave'?'#c6adee':'#eacb78');
    for(const site of HANDCRAFTED_SITES)if(this.showPlaces&&(this.session.story.discovered.has(site.id)||this.session.story.hints.has(site.id)))landmark(site,this.session.story.hints.has(site.id));
    for(const p of this.session.exploration.pins)marker(p.x,p.z,'pin','#fff1b0');
    for(const h of this.session.realm.houses.values())if(h.owned)marker(h.x,h.z,'home','#f3c66b');
    this.hunterLead.hidden=!this.trackingHunter;
    if(this.trackingHunter)marker(WOLF_CAVE_DOOR.x,WOLF_CAVE_DOOR.z,'!','#ffcc87',true);
    this.summitSights.hidden=!this.session.chapter.summitSurveyed;
    if(this.session.chapter.summitSurveyed)for(const code of this.showPlaces?SUMMIT_SIGHTINGS:[]){
      landmark(handcraftedSite(code),true);
    }
    if(this.showPlaces)landmark(handcraftedSite('L01'));if(this.session.house)marker(this.session.house.x,this.session.house.z,'home','#f3c66b');marker(this.position.x,this.position.z,'player','#ff8571');
    if(this.reveal){const t=(performance.now()-this.reveal.start)/1000;if(t>=1)this.reveal=null;else{ctx.strokeStyle='rgba(127,212,255,'+(1-t)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc((this.reveal.x-minX)*scale,(this.reveal.z-minZ)*scale,Math.max(1,t*60*scale),0,Math.PI*2);ctx.stroke();}}
    drawMapCompassAndScale(ctx,this.span);
    const known=knownMapLandmarks(this.session.story.discovered,this.session.story.hints,this.session.chapter.summitSurveyed?SUMMIT_SIGHTINGS:[]),signature=known.map(s=>s.id).join('|');if(signature!==this.knownSignature||!this.knownPlaces.options.length){this.knownSignature=signature;this.knownPlaces.replaceChildren(new Option('Tìm địa danh đã biết',''));for(const s of known)this.knownPlaces.add(new Option(s.code+' · '+s.name,s.id));}
    const phase=moonPhase(this.session.survival.day);if(this.moonIcons.complete&&this.moonIcons.naturalWidth>0){ctx.fillStyle='#15211f';ctx.fillRect(472,4,36,36);ctx.drawImage(this.moonIcons,phase*24,0,24,24,478,10,24,24);}
    this.caption.textContent=MOON_NAMES[phase]+' · '+Math.round(this.position.x)+', '+Math.round(this.position.z)+' · Khung '+Math.round(this.span)+' × '+Math.round(this.span)+' · '+this.session.exploration.cells.size+' ô đã khám phá';
    this.caption.dataset.renderMs=(performance.now()-renderStart).toFixed(2);if(new URLSearchParams(location.search).get('debug')==='1')this.caption.textContent+=' · Vẽ '+this.caption.dataset.renderMs+' ms';
    const pinSignature=JSON.stringify(this.session.exploration.pins);if(pinSignature!==this.pinSignature){this.pinSignature=pinSignature;this.pinList.replaceChildren();for(const p of this.session.exploration.pins){const b=document.createElement('button');b.textContent='★ '+p.label+' ('+p.x+', '+p.z+') ×';b.onclick=()=>{this.session.exploration.removePin(p.id);this.draw();};this.pinList.append(b);}}
  }
  dispose(){cancelAnimationFrame(this.revealFrame);this.landmarkIcons.onload=this.moonIcons.onload=null;this.worker?.terminate();this.worker=null;this.tiles.clear();this.dialog.remove();this.button.remove();}
}
