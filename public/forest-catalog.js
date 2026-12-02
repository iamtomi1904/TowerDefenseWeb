(() => {
  const names = {all:'Tất cả',nature:'TNTN',terrain:'Địa hình nước',animal:'Động vật',animal_material:'Nguyên liệu động vật',raw:'Nguyên liệu thô',consumable:'Dùng ngay',processed:'Đã gia công',tool:'Vũ khí & công cụ',armor:'Đồ mặc',house:'Nhà ở',furniture:'Nội thất'};
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
  const matches=(text,words)=>{const tokens=normalize(text).split(/[^a-z0-9]+/);return words.every(word=>tokens.some(token=>token===word||(word.length>=4&&token.startsWith(word))));};
  const el = (tag, cls, text) => {const node=document.createElement(tag); if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
  fetch('/forest-catalog.json?v=305ce442f010').then(r=>{if(!r.ok)throw Error('Không tải được danh mục');return r.json();}).then(data=>{
    const entries=data.entries, byId=new Map(entries.map(e=>[e.id,e]));
    const host=document.getElementById('forest-catalog');
    if(!host)return;
    host.replaceChildren();
    let category='nature', query='', group='', current=null, quantity=1;
    const heading=el('div','forest-heading');heading.append(el('p','eyebrow','THIẾT KẾ MAP ĐẦU'),el('h2','', 'Từ khu rừng đến ngôi nhà'));
    heading.append(el('p','', entries.length+' mục · '+Object.entries(names).filter(([kind])=>kind!=='all').map(([kind,label])=>entries.filter(e=>e.kind===kind).length+' '+label.toLowerCase()).join(' · ')+'. Mỗi mục có hình riêng.'));
    const notice=el('p','forest-notice','TNTN mọc theo đất và khí hậu; mỏ băng và quả tuyết thuộc vùng lạnh, tinh hốc trong hang sâu. 24 động vật có 576 khung hoạt ảnh riêng. Tám loại hạt gieo được trên luống xới bằng xẻng; đất cần tưới hoặc mưa. Cần câu tre dùng mồi và phao; J di chuyển hoặc thu nội thất; lấy nước tại bể, nhặt nguyên liệu ven bờ. Nhân vật có ô vũ khí/công cụ riêng, phụ kiện, kỹ năng; 27 nội thất và chuỗi thép/thủy tinh dùng đúng trạm; bếp và lò cần nhiên liệu. Bình chỉ có sau khi chế tạo, chứa tối đa 3 phần nước đã đun.');
    const tabs=el('nav','forest-tabs');tabs.setAttribute('aria-label','Phân loại tài nguyên và thiết kế');
    const toolbar=el('div','forest-toolbar'),search=el('input');search.type='search';search.placeholder='Tìm gỗ, quặng, giày, công thức…';search.setAttribute('aria-label',`Tìm trong ${entries.length} thiết kế`);
    const groups=el('select');groups.setAttribute('aria-label','Lọc nhóm thiết kế');const count=el('span','forest-count');toolbar.append(search,groups,count);
    const grid=el('div','forest-grid');grid.setAttribute('aria-live','polite');
    const dialog=el('dialog','forest-dialog');dialog.setAttribute('aria-label','Chi tiết thiết kế');
    const close=el('button','forest-close','Đóng ×');close.type='button';close.addEventListener('click',()=>dialog.close());const detail=el('div','forest-detail');dialog.append(close,detail);document.body.append(dialog);
    host.append(heading,notice,tabs,toolbar,grid); const searchIndex=el('span','',entries.map(e=>e.name+' '+e.description).join(' '));searchIndex.hidden=true;host.append(searchIndex);
    const image=e=>{if(data.art?.missing?.includes(e.id))return el('span','art-pending','Hình riêng đang chờ vẽ');const img=el('img');img.src=(["wood","stone","fiber","food","gel","cooked_mushroom","rough_axe","good_axe","stone_pick","iron_pick","workbench","campfire","forge","house_hut","house_cabin","house_stone_house"].includes(e.id)?'/openworld-art/v8/'+e.id+'.png':e.image)+'?v=34';img.alt=e.name;img.loading='lazy';img.width=160;img.height=160;img.addEventListener('error',()=>{img.hidden=true;const note=el('span','art-pending','Hình riêng chưa hoàn tất');img.after(note);},{once:true});return img;};
    const link=id=>{const e=byId.get(id);const button=el('button','forest-link',e?.name||id);button.type='button';button.addEventListener('click',()=>open(id));return button;};
    const field=(name,value)=>{const row=el('div','forest-field');row.append(el('dt','',name),el('dd','',value));return row;};
    const costText=cost=>Object.entries(cost).map(([id,n])=>`${n} ${byId.get(id)?.name||id}`).join(' + ');
    const station=id=>data.stations[id]||id;
    function open(id){
      current=byId.get(id);if(!current)return;quantity=1;detail.replaceChildren();const e=current;
      const top=el('div','forest-detail-head');top.append(image(e));const title=el('div');title.append(el('p','eyebrow',names[e.kind]+' / '+e.group),el('h2','',e.name),el('span','design-badge',e.kind==='nature'?(e.ecology?.enabled?'Sinh ngoài trời':['nature_coal','nature_salt','nature_glow_mushroom','nature_sulfur','nature_obsidian'].includes(e.id)?'Sinh trong hang':'Chờ môi trường phù hợp'):e.status==='runtime'?'Đã nối vào game':'Thiết kế'));top.append(title);detail.append(top,el('p','forest-description',e.description));
      const fields=el('dl','forest-fields');
      if(e.kind==='nature'){
        if(e.ecology){const r=e.ecology;detail.append(el('p','forest-notice',r.enabled?r.note:'Chưa sinh trên map hiện tại. '+r.note));fields.append(field('Nền đất được phép',r.soils.join(' · ')),field('Cao độ',r.elevation.join('–')),field('Độ ẩm',r.moisture.map(n=>Math.round(n*100)+'%').join('–')),field('Độ che tán',r.canopy.map(n=>Math.round(n*100)+'%').join('–')),field('Độ dốc tối đa',String(r.maxSlope)));}

        fields.append(field('Môi trường',e.habitat),field('Công cụ',e.tool),field('Thao tác',e.group==='Nước & đất'?'Thu nước bằng vật chứa đã chế; đào/sàng phụ phẩm. Không đấm để tạo nước.':`${e.hits} đòn tay không cho tài nguyên mềm. Công cụ phù hợp giảm số đòn trên cây. Sắt/đồng/thiếc/thạch anh/đá lửa/đá vôi cần cuốc đá; granite cần cuốc sắt. Dùng đúng cuốc giảm số đòn.`),field('Độ phổ biến',e.rarity),field('Phục hồi',e.respawn));
        detail.append(fields,el('h3','','Nguyên liệu rơi ra'));
        const list=el('div','forest-linked');for(const drop of e.drops){const row=el('div');row.append(link(drop.id),el('span','',`${drop.min}–${drop.max} / lần khai thác${drop.chance?' · '+Math.round(drop.chance*100)+'%':''}`));list.append(row);}detail.append(list,el('p','forest-notice',e.group==='Nước & đất'?'Nước chỉ thu được khi có vật chứa phù hợp; nguyên liệu rắn từ đào/sàng mới rơi xuống đất.':'Khai thác → vật phẩm rơi xuống đất → tới gần và nhặt. Không cộng nguyên liệu ngay khi cây gãy.'));
      }
      if(e.kind==='terrain'){detail.append(el('p','forest-notice','Đây là địa hình liền bản đồ, không sinh thành vật thể TNTN. Đi đến ô nước để tương tác; không đánh để tạo vật phẩm nước.'),field('Môi trường',e.habitat));}
      if(e.kind==='animal'){fields.append(field('Môi trường',e.habitat),field('Hoạt động',e.activity),field('Hành vi',e.behavior),field('Máu',String(e.hp)),field('Sát thương',String(e.attack)),field('Tốc độ',String(e.speed)),field('Thu nguyên liệu',e.method),field('Tái sinh',e.respawn));detail.append(fields,el('p','forest-notice','Đã có tranh riêng. Đã có AI di chuyển, chạy trốn/phản công, vật liệu rơi và hồi sinh. Mỗi loài có 24 khung hình riêng: đi/bơi và hành động, ba hướng nhìn.'),el('h3','','Nguyên liệu'));const list=el('div','forest-linked');for(const drop of e.drops){const row=el('div');row.append(link(drop.id),el('span','',`${drop.min}–${drop.max}`));list.append(row);}detail.append(list);}
      if(['raw','animal_material'].includes(e.kind)){
        fields.append(field('Cách tìm',e.finding),field('Công dụng',e.uses),field('Chồng tối đa',String(e.stack)));detail.append(fields,el('h3','','Có thể tìm từ'));
        const list=el('div','forest-linked');for(const source of e.sources)list.append(link(source));detail.append(list);
        const products=entries.filter(x=>x.recipe&&Object.hasOwn(x.recipe.cost,e.id));detail.append(el('h3','','Được dùng để làm'));const outputs=el('div','forest-linked');for(const item of products)outputs.append(link(item.id));detail.append(outputs);
      }
      if(e.recipe){
        if(e.kind==='tool'){if(e.slot!=='tool'&&e.attack!==undefined)fields.append(field('Công',String(e.attack)));if(e.durability!==undefined)fields.append(field('Bền',String(e.durability)));if(e.power!==undefined)fields.append(field('Lực khai thác',String(e.power)));if(e.slot==='tool')fields.append(field('Ô trang bị','Công cụ · không cộng công chiến đấu'));}
        if(e.stats)fields.append(field('Chỉ số bổ sung',Object.entries(e.stats).map(([id,n])=>({maxHp:'Máu tối đa',attack:'Công',defense:'Giáp',moveFactor:'Tốc độ',warmth:'Độ ấm',bagSlots:'Sức chứa'}[id]??id)+': '+(id==='moveFactor'?Math.round(n*100)+'%':n)).join(' · ')));if(e.recipe?.requires)fields.append(field('Trạm hỗ trợ',e.recipe.requires.map(station).join(' + ')));if(e.defense!==undefined)fields.append(field('Giáp',String(e.defense)),field('Bền',String(e.durability)),field('Ô mặc',e.group));
        if(e.footprint)fields.append(field('Diện tích đặt',e.footprint),field('Vị trí',e.placement));
        if(e.kind==='house'){
          fields.append(field('Cấp',String(e.tier)),field('Nội thất',`${e.width} × ${e.depth} ô`),field('Các khu',e.rooms.join(' · ')),field('Cửa & lưu map',e.entry));
          detail.append(fields);drawFloorplan(e);const planCard=el('div','forest-plan');planCard.append(image({name:'Bản vẽ '+e.name,image:'/openworld-art/v6/'+e.blueprint.id+'.png'}),el('p','',`${costText(e.blueprint.cost)} · ${station(e.blueprint.station)}. ${e.blueprint.prerequisite?'Phải hoàn thành '+byId.get(e.blueprint.prerequisite).name+' trước.':'Bản vẽ khởi đầu tự chế, không mua sẵn.'}`));detail.append(el('h3','','Bản vẽ bắt buộc'),planCard);
        }else detail.append(fields);
        renderAssembler(e);
      }
      if(e.kind!=='nature'&&e.kind!=='raw'){
        const dependents=entries.filter(x=>x.recipe&&Object.hasOwn(x.recipe.cost,e.id));
        if(dependents.length){detail.append(el('h3','','Gia công tiếp thành'));const list=el('div','forest-linked');dependents.forEach(x=>list.append(link(x.id)));detail.append(list);}
      }
      if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
    }
    function drawFloorplan(e){
      const floor=el('div','forest-floorplan');floor.style.setProperty('--rooms',e.rooms.length);floor.style.aspectRatio=e.width+'/'+e.depth;floor.setAttribute('aria-label',`Sơ đồ ${e.width} nhân ${e.depth} ô`);
      e.rooms.forEach((room,i)=>{const cell=el('div','floor-room');cell.append(el('strong','',room),el('small','',i===0?'Cửa sổ gỗ · lối đi 2 ô':'Không chặn đường ra'));floor.append(cell);});floor.append(el('div','floor-door','CỬA CHÍNH · VÀO MAP NỘI THẤT'));detail.append(floor);
    }
    function renderAssembler(e){
      const box=el('section','forest-assembler');box.append(el('p','eyebrow','GIAO DIỆN GHÉP'),el('h3','','Công thức '+e.name));
      const stationRow=el('p','station-required','Trạm bắt buộc: '+station(e.recipe.station));if(byId.has('furn_'+e.recipe.station)){const stationLink=link('furn_'+e.recipe.station);stationLink.textContent='Xem cách dựng trạm';stationRow.append(stationLink);}box.append(stationRow);
      if(Object.keys(e.recipe.cost).some(id=>id.endsWith('_water')))box.append(el('p','forest-notice','Thiết kế cấp nước: trạm đặt sát nguồn hoặc bể cố định dùng nước tại chỗ. Chỉ cần vật chứa đã chế khi mang nước đi; không tặng bình.'));
      const controls=el('label','batch-control','Số lượt ghép '),input=el('input');input.type='number';input.min='1';input.max='99';input.value='1';controls.append(input);box.append(controls);
      const pipeline=el('div','assembly-pipeline'),ingredients=el('div','assembly-ingredients'),arrow=el('span','assembly-arrow','→'),output=el('div','assembly-output');pipeline.append(ingredients,arrow,output);box.append(pipeline);
      const summary=el('p','assembly-summary');box.append(summary,el('p','forest-notice','Tra cứu thiết kế: thay đổi số lượt để tính tổng nguyên liệu. Không tiêu hao túi đồ và không tạo vật phẩm trong bản chơi.'));
      const update=()=>{quantity=Math.min(99,Math.max(1,Math.floor(Number(input.value)||1)));ingredients.replaceChildren();for(const [id,n]of Object.entries(e.recipe.cost)){const item=byId.get(id),slot=el('button','ingredient-slot');slot.type='button';slot.append(image(item),el('span','',`${n*quantity} × ${item.name}`));slot.addEventListener('click',()=>open(id));ingredients.append(slot);}output.replaceChildren(image(e),el('strong','',`${e.recipe.count*quantity} × ${e.name}`));summary.textContent=`${e.recipe.seconds*quantity} giây · ${Object.keys(e.recipe.cost).length} loại đầu vào · Cần đứng gần trạm và đủ vật liệu.`;};
      input.addEventListener('input',update);update();detail.append(box);
    }
    function render(){
      tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===category)));
      const words=(normalize(query).match(/[a-z0-9]+/g)||[]),filtered=entries.filter(e=>(category==='all'||e.kind===category)&&(!group||e.group===group)&&matches([e.name,e.description,e.group,e.habitat||'',e.tool||'',e.finding||'',e.recipe?costText(e.recipe.cost):'',...(e.drops||[]).map(d=>byId.get(d.id)?.name??d.id),...(e.sources||[]).map(id=>byId.get(id)?.name??id)].join(' '),words));
      count.textContent=`${filtered.length} / ${entries.filter(e=>(category==='all'||e.kind===category)).length} mục`;grid.replaceChildren();
      for(const e of filtered){const card=el('button','forest-card');card.type='button';card.append(image(e),el('span','forest-group',e.group),el('strong','',e.name),el('small','',['nature','animal','terrain'].includes(e.kind)?e.habitat:e.recipe?station(e.recipe.station):e.uses));card.addEventListener('click',()=>open(e.id));grid.append(card);}
      if(!filtered.length)grid.append(el('p','forest-empty','Không có mục phù hợp. Hãy đổi nhóm hoặc từ khóa.'));
    }
    function change(kind){category=kind;group='';groups.replaceChildren();const all=el('option','','Tất cả nhóm');all.value='';groups.append(all);[...new Set(entries.filter(e=>(kind==='all'||e.kind===kind)).map(e=>e.group))].forEach(g=>{const option=el('option','',g);option.value=g;groups.append(option);});render();}
    for(const[kind,name]of Object.entries(names)){const button=el('button','',`${name} · ${entries.filter(e=>(kind==='all'||e.kind===kind)).length}`);button.type='button';button.dataset.kind=kind;button.addEventListener('click',()=>change(kind));tabs.append(button);}
    search.addEventListener('input',()=>{query=search.value;if(query&&category!=='all')change('all');else render();});groups.addEventListener('change',()=>{group=groups.value;render();});
    change('nature');
    document.addEventListener('forest-search',event=>{query=String(event.detail||'');search.value=query;if(query)change('all');else render();});
    const initialQuery=document.getElementById('codex-search')?.value;if(initialQuery){query=initialQuery;search.value=query;change('all');}
    window.forestCatalogReady=true;
  }).catch(error=>{document.getElementById('forest-catalog').textContent='Không tải được danh mục. Vui lòng tải lại trang.';console.error(error);});
})();
