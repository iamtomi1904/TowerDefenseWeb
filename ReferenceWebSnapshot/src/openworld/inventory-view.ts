import {chapterPouch} from './chapter-items.ts';
import {isCropSeed}from './farming.ts';
import {CharacterSheetView} from './character-sheet-view.ts';
import {BAG_CAPACITY,stackLimit} from './inventory-rules.ts';
import {CATALOG_RECIPES,ITEM_METADATA,STATION_NAMES} from './catalog-data.ts';
import {itemArt} from './item-art.ts';
import {foodInfo,foodNote} from './food.ts';
import {GEAR,gearSlot, type GearId} from './survival';
import {RESOURCES, PROCESSING, BLUEPRINTS, HOUSES, costText, type ResourceId, type Cost,type Stock} from './homestead';
import {BUILDINGS, type AdventureSession, type StructureKind} from './adventure-session';

interface Actions {arrange():void;craft(id: string, type: 'gear' | 'process' | 'blueprint'): void; build(kind: StructureKind): void; use(ref: string): void; quick(slot: number): void; save(): void; interact(): void; upgrade(): void; chest(deposit: boolean): void; discard(ref: string, amount: number): void; station(kind: string): boolean;craftStock():Stock;fillWater():void;fuel(id:ResourceId):void;sleep():void}
const icon = (src: string) => {const img = document.createElement('img'); img.src = src; img.alt = ''; img.draggable = false; return img;};
export function itemIcon(id: string): string {
  const ids:Record<string,string>={water:'glass_bottle',bark_vest:'bark_coat'};
  const idToUse=ids[id]??id;
  return itemArt(idToUse);
}
/** Icon slots are views/references to owned items, never a second copy of inventory. */
export class InventoryView {
  private signature = '';
  private tab = 'character';
  private sheet:CharacterSheetView;
  private craftFilter='all';private onlyAvailable=true;
  private root: HTMLElement;
  private grid: HTMLElement;
  private recipes: HTMLElement;
  private preview: HTMLElement;
  private hotbar: HTMLElement;
  private active = 0;
  private selectedRef: string | null = null;
  private bagHotbar: HTMLElement;
  constructor(private session: AdventureSession, private actions: Actions) {
    this.root = document.querySelector('#survival-panel .survival-card')!;
    this.root.innerHTML = `<header><div><small>HÀNH TRANG NGƯỜI LỮ HÀNH</small><h2 id="survival-title">Túi đồ</h2></div><button id="close-inventory" aria-label="Đóng túi đồ">Đóng · I</button></header><p id="character-stats"></p><nav class="bag-tabs" aria-label="Các mục hành trang"><button data-tab="bag" aria-pressed="true">Túi đồ</button><button data-tab="craft">Chế tạo</button><button data-tab="plans">Bản vẽ</button><button data-tab="build">Xây dựng</button></nav><p id="bag-context"></p><p id="bag-capacity"></p><section class="bag-quick-section"><h3>Thanh sử dụng nhanh <small>Kéo vật phẩm vào ô 1–9</small></h3><div class="bag-quickbar" aria-label="Gán vật phẩm sử dụng nhanh"></div></section><div class="bag-layout"><div id="item-grid" class="item-grid" aria-label="Các ô vật phẩm"></div><aside class="item-details"><h3 id="item-name">Chọn một vật phẩm</h3><p id="item-description">Kéo vật phẩm vào ô 1–9 để dùng nhanh. Bấm trang bị để mặc/tháo. Chuột phải hoặc Delete trên ô nhanh để bỏ gán.</p><button id="consume-item" disabled>Sử dụng vật phẩm</button><p id="room-details"></p><div class="bag-actions"><button id="refill-water">Nạp nước sạch vào bình</button><button id="repair-gear">Sửa trang bị theo vật liệu</button><button id="cook-food">Nấu nấm tại bếp</button><button id="home-interact">Vào / ra nhà · G</button><button id="home-upgrade">Nâng cấp nhà</button><button id="chest-deposit">Gửi nguyên liệu vào rương gần</button><button id="chest-withdraw">Lấy nguyên liệu từ rương gần</button></div></aside></div><div id="recipe-grid" class="recipe-grid" hidden></div><p class="bag-note">Chế tạo vật phẩm tại bàn thao tác, lửa trại hoặc lò rèn. Chòi/nhà cần học bản vẽ. Thế giới tạm dừng khi mở túi.</p><div id="gear-list" hidden></div><button id="drink-water" hidden>Uống nước</button>`;
    const equipment=document.createElement('div');equipment.className='equipment-dock';equipment.setAttribute('aria-label','Các ô trang bị');this.root.querySelector('.bag-layout')!.before(equipment);
    this.grid = this.root.querySelector('#item-grid')!; this.recipes = this.root.querySelector('#recipe-grid')!;
    const characterTab=document.createElement('button');characterTab.dataset.tab='character';characterTab.textContent='Nhân vật';this.root.querySelector('.bag-tabs')!.prepend(characterTab);
    this.sheet=new CharacterSheetView(session,uid=>actions.use('gear:'+uid),()=>{actions.save();this.signature='';this.render();});this.root.querySelector('.bag-layout')!.before(this.sheet.root);
    this.root.querySelector<HTMLElement>('#character-stats')!.hidden=true;
    const discard = document.createElement('div'); discard.className = 'discard-controls';
    const amount = document.createElement('input'); amount.type='number';amount.min='1';amount.max='9999';amount.value='1';amount.setAttribute('aria-label','Số lượng vứt');
    const discardButton = document.createElement('button'); discardButton.type='button';discardButton.textContent='Vứt xuống đất';discardButton.id='discard-item';discardButton.disabled=true;
    discardButton.addEventListener('click',()=>{if(this.selectedRef){actions.discard(this.selectedRef,Number(amount.value));this.signature='';this.render();}});
    discard.append(amount,discardButton);this.root.querySelector('.item-details')!.appendChild(discard);
    this.preview=document.createElement('section');this.preview.className='craft-preview';this.preview.textContent='Chọn công thức để xem nguyên liệu và kết quả.';this.recipes.before(this.preview);
    const filters=document.createElement('div');filters.className='recipe-filters';filters.innerHTML='<label>Nhóm <select aria-label="Lọc công thức"><option value="all">Tất cả</option><option value="tool">Công cụ</option><option value="armor">Giáp</option><option value="processed">Gia công</option><option value="consumable">Dùng trực tiếp</option></select></label><label><input type="checkbox" checked> Chế được bây giờ</label>';this.recipes.before(filters);filters.querySelector('select')!.addEventListener('change',e=>{this.craftFilter=(e.target as HTMLSelectElement).value;this.signature='';this.render();});filters.querySelector('input')!.addEventListener('change',e=>{this.onlyAvailable=(e.target as HTMLInputElement).checked;this.signature='';this.render();});
    const queue=document.createElement('p');queue.id='craft-queue';this.recipes.before(queue);
    this.hotbar = document.querySelector('.quick-slots')!; this.hotbar.replaceChildren();
    this.bagHotbar = this.root.querySelector('.bag-quickbar')!;
    for (const dock of [this.hotbar, this.bagHotbar]) for (let i = 0; i < 9; i++) {
      const button = document.createElement('button'); button.id = `${dock === this.hotbar ? 'quick' : 'bag-quick'}-${i + 1}`; button.className = 'item-slot quick-slot'; button.type = 'button';
      button.addEventListener('click', () => {this.active = i; actions.quick(i + 1); this.signature = '';});
      button.addEventListener('dragover', event => {event.preventDefault(); button.classList.add('drop-over');});
      button.addEventListener('dragleave', () => button.classList.remove('drop-over'));
      button.addEventListener('drop', event => {event.preventDefault(); button.classList.remove('drop-over'); const ref = event.dataTransfer?.getData('text/plain'); if (ref && this.valid(ref)) {session.quickbar[i] = ref; this.signature = ''; actions.save(); this.render();}});
      const clear = () => {session.quickbar[i] = null; this.signature = ''; actions.save(); this.render();};
      button.addEventListener('contextmenu', event => {event.preventDefault(); clear();});
      button.addEventListener('keydown', event => {if (event.key === 'Delete') clear();});
      dock.appendChild(button);
    }
    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(button => button.addEventListener('click', () => {
      this.tab = button.dataset.tab!;this.preview.textContent='Chọn công thức để xem nguyên liệu và kết quả.'; this.signature = ''; this.render();
    }));
    const arrange=document.createElement('button');arrange.type='button';arrange.textContent='Sắp xếp / thu nội thất · J';arrange.onclick=actions.arrange;this.root.querySelector('.bag-actions')!.appendChild(arrange);
    const water=document.createElement('button');water.type='button';water.textContent='Lấy nước vào bể / hứng mưa';water.addEventListener('click',actions.fillWater);this.root.querySelector('.bag-actions')!.appendChild(water);
    for(const id of ['wood','charcoal','coal'] as ResourceId[]){const b=document.createElement('button');b.textContent='Tiếp 1 '+RESOURCES[id]+' vào lò';b.onclick=()=>actions.fuel(id);this.root.querySelector('.bag-actions')!.appendChild(b);}const rest=document.createElement('button');rest.textContent='Ngủ đến bình minh · gần giường';rest.onclick=actions.sleep;this.root.querySelector('.bag-actions')!.appendChild(rest);
    this.root.querySelector('#home-interact')!.addEventListener('click', actions.interact);
    this.root.querySelector('#home-upgrade')!.addEventListener('click', actions.upgrade);
    this.root.querySelector('#chest-deposit')!.addEventListener('click', () => actions.chest(true));
    this.root.querySelector('#chest-withdraw')!.addEventListener('click', () => actions.chest(false));
    this.root.querySelector('#consume-item')!.addEventListener('click',()=>{if(this.selectedRef){actions.use(this.selectedRef);this.signature='';this.render();}});
    this.root.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const list=[...this.root.querySelectorAll<HTMLElement>("button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex=\"0\"]")].filter(el=>el.getClientRects().length);if(!list.length)return;const first=list[0],last=list.at(-1)!;if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
    this.render();
  }
  private valid(ref: string): boolean {return Object.hasOwn(RESOURCES, ref) || this.session.survival.gear.some(item => `gear:${item.uid}` === ref);}
  private describe(ref: string): {id: string; name: string; count: number; note: string; broken: boolean} {
    const gear = this.session.survival.gear.find(item => `gear:${item.uid}` === ref);
    if (gear) {const def = GEAR[gear.id]; return {id: gear.id, name: def.name, count: 1, note: `${gearSlot(gear.id)==='tool'?'Công cụ khai thác · không cộng công chiến đấu':'Công '+def.attack} · Giáp ${def.defense} · Độ bền ${gear.durability}/${def.durability}${gear.durability <= 0 ? ' · ĐÃ HƯ' : ''}`+(gear.id.startsWith('fishing_rod')?' · Dùng mồi ấu trùng gỗ hoặc hạt cỏ. Đứng ở bờ, bấm gần cá, chờ phao chìm rồi R để kéo. WASD để di chuyển.':''), broken: gear.durability <= 0};}
    if (ref === 'water') return {id: ref, name: 'Bình nước', count: this.session.survival.water, note: 'Uống để hồi nước. Lấy đầy tại nhà hoặc đèn hiệu.', broken: false};
    const meta=(ITEM_METADATA as Record<string,{description:string;sources:unknown;uses:unknown;stack:number}>)[ref];
    return {id: ref, name: RESOURCES[ref as ResourceId] ?? 'Ô trống', count: this.session.activeHomestead.stock(this.session.supplies)[ref as ResourceId] ?? 0, note: [foodNote(ref),meta?.description,meta?.sources?'Nguồn: '+meta.sources:'',meta?.uses?'Dùng để: '+meta.uses:'',meta?'Xếp chồng: '+meta.stack:''].filter(Boolean).join(' · '), broken: false};
  }
  private slot(ref: string,displayCount?:number): HTMLButtonElement {
    const described=this.describe(ref),item={...described,count:displayCount??described.count}, button = document.createElement('button'); button.type = 'button'; button.className = `item-slot${item.broken ? ' broken' : ''}`;
    button.title = `${item.name}\n${item.note}`;button.classList.toggle('rare',((ITEM_METADATA as Record<string,{rarity:string}>)[item.id]?.rarity??'').includes('Hiếm'));button.classList.toggle('equipped',this.session.survival.isEquipped(ref.slice(5))); button.setAttribute('aria-label', `${item.name}, ${item.count}, ${item.note}`); button.draggable = true;
    button.appendChild(icon(itemIcon(item.id)));
    const count = document.createElement('span'); count.className = 'stack-count'; count.textContent = String(item.count); button.appendChild(count);
    const gear = this.session.survival.gear.find(entry => `gear:${entry.uid}` === ref);
    if(gear){const compare=()=>this.sheet.preview(gear.uid);button.addEventListener('mouseenter',compare);button.addEventListener('focus',compare);button.addEventListener('mouseleave',()=>this.sheet.preview(null));button.addEventListener('blur',()=>this.sheet.preview(null));button.addEventListener('contextmenu',e=>{e.preventDefault();this.actions.use(ref);this.signature='';this.render();});}
    if (gear) { const bar = document.createElement('meter'); bar.className = 'item-durability'; bar.min = 0; bar.max = GEAR[gear.id].durability; bar.value = gear.durability; bar.title = item.note; button.appendChild(bar); }
    const label = document.createElement('small'); label.textContent = item.name; button.appendChild(label);
    button.addEventListener('dragstart', event => {event.dataTransfer?.setData('text/plain', ref); if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';});
    button.addEventListener('click', () => {this.selectedRef=ref;(this.root.querySelector('#consume-item') as HTMLButtonElement).disabled=(!ref.startsWith('furn_')&&!isCropSeed(ref)&&!foodInfo(ref)&&!['compost','rich_compost','bandage','antidote','torch','clean_water','glass_bottle','mana_potion','rot_antidote','spirit_water','rot_mushroom','lotus_soup','honey',...Object.keys(RESOURCES).filter(id=>id.startsWith('seal_'))].includes(ref))||item.count<=0;(this.root.querySelector('#discard-item') as HTMLButtonElement).disabled=false;document.getElementById('item-name')!.textContent = item.name; document.getElementById('item-description')!.textContent = item.note; if (ref.startsWith('gear:')) {this.actions.use(ref); this.signature = '';this.render();}});
    return button;
  }
  private recipe(name: string, image: string, cost: Cost, note: string, action: () => void, required?: string, count=1): void {
    const learned=this.session.chapter.recipeAllowed(image);if(!learned){if(this.tab==='craft'&&this.onlyAvailable)return;note='Chưa học công thức · '+note;}if(image==='plan_rune_bench')note='Mộc Linh trao sau Tiếng Chuông; không tự chế bản vẽ.';
    if(this.tab==='craft')cost=this.session.recipeCost(image,Object.hasOwn(GEAR,image)?'gear':'process',this.actions.craftStock());
    const dependencies=((CATALOG_RECIPES as Record<string,{requires?:readonly string[]}>)[image]?.requires??[]);const available=learned&&dependencies.every(id=>this.actions.station(id))&&(!required||this.actions.station(required))&&Object.entries(cost).every(([id,n])=>(this.actions.craftStock()[id as ResourceId]??0)>=n);if(this.tab==='craft'&&this.onlyAvailable&&!available)return;const meta=(CATALOG_RECIPES as Record<string,{kind:string;seconds:number}>)[image];if(this.tab==='craft'&&this.craftFilter!=='all'&&meta?.kind!==this.craftFilter)return;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'recipe-card';button.classList.toggle('recipe-locked',!available); button.appendChild(icon(itemIcon(image)));
    const title = document.createElement('strong'); title.textContent = name; button.appendChild(title);
    const price = document.createElement('span'); price.textContent = costText(cost); button.appendChild(price);
    const station = document.createElement('small'); station.textContent = note+(dependencies.length?' + '+dependencies.map(id=>(STATION_NAMES as Record<string,string>)[id]??id).join(', '):'')+' · '+((CATALOG_RECIPES as Record<string,{seconds:number}>)[image]?.seconds??15)+' giây'; button.appendChild(station);
    button.addEventListener('click', () => this.showRecipe(name,image,cost,note,action,required,count)); this.recipes.appendChild(button);
  }
  private showRecipe(name:string,image:string,cost:Cost,note:string,action:()=>void,required?:string,count=1):void {
    if(this.tab==='craft')cost=this.session.recipeCost(image,Object.hasOwn(GEAR,image)?'gear':'process');
    this.preview.replaceChildren();
    const title=document.createElement('h3');title.textContent=name;
    const station=document.createElement('p');station.textContent=note;this.preview.append(title,station);
    const pipeline=document.createElement('div');pipeline.className='craft-pipeline'+(required==='rune_bench'?' rune-bench-pipeline':'');
    const stock=this.actions.craftStock();let enough=true;
    for(const [id,needed] of Object.entries(cost)){
      if(needed<=0)continue;
      const cell=document.createElement('div');cell.className='craft-input';
      cell.appendChild(icon(itemIcon(id)));
      const text=document.createElement('span');text.textContent=(id==='stream_water'?'Nước tại bể / nguyên liệu':RESOURCES[id as ResourceId])+': '+stock[id as ResourceId]+'/'+needed;
      if(stock[id as ResourceId]<needed){enough=false;cell.classList.add('missing');}
      cell.appendChild(text);pipeline.appendChild(cell);
    }
    const arrow=document.createElement('span');arrow.className='craft-arrow';arrow.textContent='→';pipeline.appendChild(arrow);
    const result=document.createElement('div');result.className='craft-output';result.appendChild(icon(itemIcon(image)));
    const resultName=document.createElement('strong');resultName.textContent=count+' × '+(RESOURCES[image as ResourceId]??name);result.appendChild(resultName);pipeline.appendChild(result);
    const confirm=document.createElement('button');confirm.type='button';confirm.className='craft-confirm';
    const near=(!required||this.actions.station(required))&&((CATALOG_RECIPES as Record<string,{requires?:readonly string[]}>)[image]?.requires??[]).every(id=>this.actions.station(id));const foundation=this.tab==='build'&&!this.session.indoors;confirm.disabled=(!foundation&&!enough)||!near||note==='Đã học';
    pipeline.classList.toggle('ready',enough&&near);
    confirm.textContent=!near?'Đến gần đúng trạm':foundation?'Đặt móng · góp vật liệu sau':!enough?'Chưa đủ nguyên liệu':this.tab==='build'?'Chọn vị trí xây':'Ghép / chế tạo';
    confirm.addEventListener('click',()=>{action();this.signature='';this.render();this.showRecipe(name,image,cost,note,action,required,count);});
    this.preview.append(pipeline,confirm);
  }
  private renderHotbars():void{const s=this.session;
    for (const dock of [this.hotbar, this.bagHotbar]) for (let i = 0; i < 9; i++) {
      const button = dock.children[i] as HTMLButtonElement, ref = s.quickbar[i]; button.replaceChildren();
      const key = document.createElement('kbd'); key.textContent = String(i + 1); button.appendChild(key);
      button.setAttribute('aria-pressed', String(this.active === i));
      if (ref && this.valid(ref)) {
        const item = this.describe(ref); button.appendChild(icon(itemIcon(item.id))); button.title = `${i + 1} · ${item.name}\n${item.note}`; button.setAttribute('aria-label', `${i + 1} · ${item.name}`);
        const count = document.createElement('span'); count.className = 'stack-count'; count.textContent = String(item.count); button.appendChild(count); button.classList.toggle('broken', item.broken);
      } else {button.title = `Ô ${i + 1} · Kéo vật phẩm vào`; button.setAttribute('aria-label', `Ô nhanh ${i + 1} trống`); button.classList.remove('broken');}
    }
  }
  render(): void {
    const s = this.session, stock = s.activeHomestead.stock(s.supplies),open=!document.getElementById('survival-panel')!.hidden;
    const signature = JSON.stringify([stock,s.survival.progress,s.survival.tool,s.survival.accessories,s.survival.activeHand, s.survival.gear, s.survival.weapon, s.survival.body,s.survival.slots,s.stationWater,s.stationFuel,s.debugInventory,open?s.craftJobs.map(j=>[j.id,Math.ceil(j.remaining)]):s.craftJobs.length, s.survival.water, s.quickbar, s.story.recipes.size,s.magic.runes.size,s.magic.known.size,s.story.shards.size,s.story.events.size,s.story.completed.size,!!s.story.plant,s.activeHomestead.blueprints.size, s.activeHomestead.tier, s.activeHomestead.space, open,this.tab,this.active]);
    if (signature === this.signature) return; this.signature = signature;this.renderHotbars();if(!open)return;
    this.root.querySelector('#survival-title')!.textContent=({character:'Nhân vật',bag:'Túi đồ',craft:'Chế tạo',plans:'Bản vẽ',build:'Xây dựng'} as Record<string,string>)[this.tab];
    (this.root.querySelector('#consume-item') as HTMLButtonElement).disabled=!this.selectedRef||(!this.selectedRef.startsWith('furn_')&&!isCropSeed(this.selectedRef)&&!foodInfo(this.selectedRef)&&!['compost','rich_compost','bandage','antidote','torch','clean_water','glass_bottle','mana_potion','rot_antidote','spirit_water','rot_mushroom','lotus_soup','honey',...Object.keys(RESOURCES).filter(id=>id.startsWith('seal_'))].includes(this.selectedRef))||(stock[this.selectedRef as ResourceId]??0)<=0;
    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tab === this.tab)));
    const character=this.tab==='character',bag=this.tab==='bag'||character;this.root.classList.toggle('character-tab',character);this.sheet.root.hidden=!character;this.root.querySelector('.bag-layout')!.toggleAttribute('hidden',this.tab!=='bag');this.recipes.hidden=bag;this.preview.hidden=bag;
    const layout=this.root.querySelector('.bag-layout')!,details=this.root.querySelector<HTMLElement>('.item-details')!;(character?this.sheet.bag:layout).append(this.grid);(character?this.sheet.details:layout).append(details);if(character)this.sheet.update();
    this.root.querySelector('.bag-quick-section')!.toggleAttribute('hidden',this.tab!=='bag');const equipment=this.root.querySelector('.equipment-dock')!;equipment.toggleAttribute('hidden',this.tab!=='bag');equipment.replaceChildren();for(const [slot,name]of [['head','Nón'],['body','Áo'],['legs','Quần'],['feet','Giày']]){const owned=s.survival.armorItems.find(i=>GEAR[i.id].slot===slot);const b=document.createElement('button');b.type='button';b.className='equipment-slot';b.textContent=name;if(owned){b.appendChild(icon(itemIcon(owned.id)));b.title=GEAR[owned.id].name;b.addEventListener('click',()=>{this.actions.use('gear:'+owned.uid);this.signature='';this.render();});}else b.setAttribute('aria-label',name+' chưa trang bị');equipment.appendChild(b);}
    this.grid.replaceChildren();
    for (const item of s.survival.gear) this.grid.appendChild(this.slot(`gear:${item.uid}`));
    for(const [id,count]of Object.entries(stock))if(count>0){if(s.debugInventory)this.grid.appendChild(this.slot(id));else for(let remaining=count;remaining>0;remaining-=stackLimit(id))this.grid.appendChild(this.slot(id,Math.min(remaining,stackLimit(id))));}
    let pouch=this.root.querySelector<HTMLElement>('.chapter-pouch');if(!pouch){pouch=document.createElement('section');pouch.className='chapter-pouch';this.root.querySelector('.bag-layout')!.after(pouch);}pouch.hidden=this.tab!=='bag';pouch.replaceChildren();const pouchTitle=document.createElement('h3');pouchTitle.textContent='Vật phẩm truyện · giữ lại khi gục ngã';pouch.append(pouchTitle);for(const item of chapterPouch(s)){const card=document.createElement('span');card.className='chapter-pouch-item';card.append(icon(itemArt(item.id)),document.createTextNode(item.name+(item.count>1?' ×'+item.count:'')));pouch.append(card);}
    this.root.querySelector('#bag-capacity')!.textContent=s.debugInventory?'Chế độ thử · túi không giới hạn':s.inventorySlotsUsed()+' / '+s.survival.bagCapacity+' ô · vật phẩm xếp chồng theo loại';

    while (this.grid.children.length < Math.ceil(Math.max(32,this.grid.children.length)/8)*8) {const empty = document.createElement('span'); empty.className = 'item-slot empty-slot'; empty.setAttribute('aria-hidden', 'true'); this.grid.appendChild(empty);}
    this.recipes.replaceChildren();this.root.querySelector('.recipe-filters')!.toggleAttribute('hidden',this.tab!=='craft');this.root.querySelector('#craft-queue')!.textContent=s.craftJobs.length?'Đang chế: '+s.craftJobs.map(j=>((CATALOG_RECIPES as Record<string,{name:string}>)[j.id]?.name??j.id)+' · '+Math.ceil(j.remaining)+'s'+(s.craftBlocked(j)?' · Hết nhiên liệu':s.craftRate(j)<1?' · Mưa: nấu chậm 50%':'')).join(' | '):'Chưa có món đang chế';
    if (this.tab === 'craft') {
      for (const [id, def] of Object.entries(GEAR)){if(id==='bark_vest')continue;const station=def.station===true?'workbench':String(def.station);this.recipe(def.name,id,def.cost,'Cần '+((STATION_NAMES as Record<string,string>)[station]??station),()=>this.actions.craft(id,'gear'),station,(CATALOG_RECIPES as Record<string,{count?:number}>)[id]?.count??1);}
      for (const [id, def] of Object.entries(PROCESSING)) this.recipe(def.name, id, s.recipeCost(id,'process',this.actions.craftStock()), `Cần ${(STATION_NAMES as Record<string,string>)[def.station]}`, () => this.actions.craft(id, 'process'),def.station,Object.values(def.output)[0]);

      if(!this.recipes.children.length){const empty=document.createElement('p');empty.className='craft-empty';empty.textContent=this.actions.station('workbench')?'Chưa đủ vật liệu cho công thức. Bỏ lọc “Chế được bây giờ” để xem nguyên liệu cần tìm.':'Chưa có trạm chế tạo gần bạn. Bắt đầu bằng bàn thao tác: 6 gỗ + 2 đá; đặt tại đất trống. Đến gần bàn rồi quay lại đây.';this.recipes.append(empty);if(!this.actions.station('workbench')){const b=document.createElement('button');b.textContent='Xây bàn thao tác đầu tiên';b.onclick=()=>this.actions.build('workbench');this.recipes.append(b);}}
    } else if (this.tab === 'plans') {
      for (const [id, def] of Object.entries(BLUEPRINTS)) this.recipe(def.name, 'plan_'+id, def.cost, s.activeHomestead.blueprints.has(id as keyof typeof BLUEPRINTS) ? 'Đã học' : `Cần ${({workbench: 'bàn thao tác', campfire: 'lửa trại', forge: 'lò rèn'} as Record<string, string>)[def.station]}`, () => this.actions.craft(id, 'blueprint'),def.station);
    } else if (this.tab === 'build') for (const [id, def] of Object.entries(BUILDINGS)) this.recipe(def.name, id === 'house' ? 'house_hut' : 'furn_'+id, id!=='house'&&(stock[('furn_'+id)as ResourceId]??0)>0?{['furn_'+id]:1}:def.cost, id === 'house' ? 'Cần bản vẽ chòi lá' : ['bed', 'chest'].includes(id) ? 'Đặt trong nhà' : 'Có thể đặt trong/ngoài nhà', () => this.actions.build(id as StructureKind));
    document.getElementById('room-details')!.textContent = s.house||s.realm.active ? `${s.activeHomestead.layout.name} · Cấp ${s.activeHomestead.tier} · Nội thất ${s.activeHomestead.layout.width} × ${s.activeHomestead.layout.depth}${s.activeHomestead.tier===4?' · Bấm tương tác gần bậc thang để đổi tầng.':''}` : 'Chưa có nhà. Bắt đầu bằng bàn thao tác, lửa trại và bản vẽ chòi lá.';
  }
  setActive(slot: number): void {this.active = slot - 1; this.signature = '';}
  moveFocus(step:number){const list=[...this.root.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")].filter(el=>el.getClientRects().length),index=list.indexOf(document.activeElement as HTMLButtonElement);list[(index+step+list.length)%list.length]?.focus();}
  cycleTab(direction:number){const tabs=['character','bag','craft','plans','build'];this.tab=tabs[(tabs.indexOf(this.tab)+direction+tabs.length)%tabs.length];this.signature='';this.render();this.root.querySelector<HTMLButtonElement>('[data-tab="'+this.tab+'"]')?.focus();}
}
