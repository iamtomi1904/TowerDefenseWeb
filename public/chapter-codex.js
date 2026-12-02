(()=>{const host=document.getElementById('chapter-v4-codex');if(!host)return;const el=(tag,text,parent=host)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;};fetch('/chapter-codex.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Không tải được dữ liệu Chương 1');return r.json();}).then(data=>{host.replaceChildren();el('p','SPEC v4 · CHƯƠNG 1').className='eyebrow';el('h2','Ấn Văn và hành trình Khởi Nguyên');el('p','Học công thức từ Mộc Linh, chế Bàn Khắc Ấn rồi khắc vật dẫn. Chạm Z dùng phép gần nhất; giữ Z chọn phép. Vật phẩm truyện có ngăn riêng và được giữ lại khi gục ngã.');const nav=el('nav','');nav.className='chapter-codex-tabs';const body=el('div','');const requested=new URLSearchParams(location.search).get('place');
let active=data.sites.some(s=>s.code===requested)?'places':'main';
let placeQuery=requested&&active==='places'?requested:'';
const normalize=value=>value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
function renderPlaces(){
  const label=el('label','Tìm địa danh, vật phẩm hoặc nhiệm vụ',body);
  label.className='place-search';
  const input=document.createElement('input');
  input.type='search';input.placeholder='Ví dụ: sen trăng, Khải, L12b';input.value=placeQuery;label.append(input);
  const count=el('small','',label);count.setAttribute('role','status');
  const list=el('div','',body);list.className='place-results';
  function filter(){
    list.replaceChildren();let shown=0;
    const query=normalize(placeQuery.trim());
    for(const site of data.sites){
      const quests=[...data.main,...data.side].filter(q=>q.target===site.code);
      const names=site.sources.map(r=>data.names[r.item]??r.item);
      const searchable=[site.code,site.name,site.x,site.z,site.hint,...names,...quests.map(q=>q.title)].join(' ');
      const exactCode=/^l\d+[a-z]?$/i.test(query);
      if(exactCode?normalize(site.code)!==query:!normalize(searchable).includes(query))continue;
      shown++;
      const row=el('article','',list),img=document.createElement('img');
      img.src=site.image;img.alt='';img.loading='lazy';row.append(img);
      el('small',site.code+' · ('+site.x+', '+site.z+')',row);el('h3',site.name,row);el('p',site.hint,row);
      for(const [i,r] of site.sources.entries()){
        const tool=r.tool==='vessel'?'Bình thủy tinh':r.tool==='pick'?(r.tier>=2?'Cuốc sắt trở lên':'Cuốc đá trở lên'):r.tool==='axe'?(r.tier?'Rìu':'Tay hoặc rìu'):'Hái bằng tay';
        el('p',names[i]+' × '+r.count+' · '+tool+' · '+(r.days?'hồi sau '+r.days+' ngày':'lấy liên tục'),row);
      }
      if(quests.length)el('small',quests.map(q=>q.title).join(' · '),row);
    }
    count.textContent=shown?shown+' / '+data.sites.length+' địa điểm':'Không tìm thấy địa điểm. Hãy thử tên vật phẩm hoặc mã địa danh.';
  }
  input.oninput=()=>{placeQuery=input.value;filter();};filter();
}
const render=()=>{body.replaceChildren();nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===active)));if(active==='main'||active==='side'){for(const [i,q]of data[active].entries()){const row=el('article','',body);el('h3',(i+1)+' · '+q.title,row);el('p',q.text,row);const site=data.sites.find(s=>s.code===q.target);if(site){const link=el('button',site.name,row);link.type='button';link.onclick=()=>{placeQuery=site.code;active='places';render();body.querySelector('input')?.focus();};}if(q.deps?.length)el('p','Sau: '+q.deps.map(id=>data.main.find(q=>q.id===id)?.title??id).join(' · '),row);}}else if(active==='magic'){el('p','Chu kỳ trăng 8 ngày: ngày 1–2 Không trăng; 3–4 Trăng khuyết; 5–6 Bán nguyệt (+10% phép); 7–8 Trăng tròn (+25% phép). Phong là Ấn Văn, không phải nguyên tố thứ tám.',body);for(const [id,r]of Object.entries(data.runes)){const row=el('article','',body),img=document.createElement('img');img.src='/openworld-art/v40/rune_stone_'+id+'.png';img.alt='Đá Ấn '+r.name;row.append(img);el('h3',r.name,row);}for(const [id,s]of Object.entries(data.spells)){const row=el('article','',body),img=document.createElement('img');img.src='/openworld-art/v40/seal_'+id+'.png';img.alt='Đá Ấn '+s.name;row.append(img);el('h3',s.name,row);el('p',s.runes.map(id=>data.runes[id].name).join(' + ')+' · '+s.cost+' Nguyên khí · hồi '+s.cooldown+'s',row);el('p',s.description,row);}}else if(active==='craft'){for(const e of data.chapterRecipes??[]){const row=el('article','',body),img=document.createElement('img');img.src=e.image;img.alt=e.name;row.append(img);el('h3',e.name,row);el('p',e.description,row);el('p',Object.entries(e.recipe.cost).map(([id,n])=>n+' '+(data.names[id]??id)).join(' + '),row);el('small',(data.stations[e.recipe.station]??e.recipe.station)+' · '+e.recipe.seconds+' giây',row);}for(const r of Object.values(data.processes??{})){const row=el('article','',body);el('h3',r.name,row);el('p',Object.entries(r.cost).map(([id,n])=>n+' '+data.names[id]).join(' + ')+' → '+Object.entries(r.output).map(([id,n])=>n+' '+data.names[id]).join(' + '),row);el('small',data.stations[r.station]+' · '+r.seconds+' giây',row);}}else if(active==='creatures'){for(const d of [...Object.values(data.creatures??{}),...Object.values(data.bosses??{})]){const row=el('article','',body),img=document.createElement('img');img.src=data.art[d.art]?.icon??'';img.alt=d.name;row.append(img);el('h3',d.name,row);el('p',d.hp+' máu · '+d.damage+' sát thương',row);}}else if(active==='places'){renderPlaces();}else{for(const [id,art]of Object.entries(data.art)){const row=el('article','',body),img=document.createElement('img');img.src=art.icon;img.alt=id;img.loading='lazy';row.append(img);el('h3',art.name??id.replaceAll('_',' '),row);if(art.type==='portrait'&&art.emotion){const face=document.createElement('img');face.src=art.emotion;face.alt=(art.name??id)+' · biểu cảm';face.loading='lazy';row.append(face);}el('small',art.type==='portrait'?'Chân dung 128 × 128 · hai biểu cảm':art.type==='actor'||art.type==='boss'?'Atlas '+(art.frames??24)+' khung · hình và normal riêng':'Hình riêng · icon 320, bản world '+(art.width??192)+' × '+(art.height??192),row);}}};for(const [id,label]of [['main','11 nhiệm vụ chính'],['side','14 chuyện trong rừng'],['magic','Ấn Văn / phép'],['craft','Chế tạo Khởi Nguyên'],['creatures','Quái và boss'],['places','Địa danh'],['art','Thư viện hình Chương 1']]){const b=el('button',label,nav);b.type='button';b.dataset.id=id;b.onclick=()=>{active=id;render();};}body.className='chapter-codex-grid';render();}).catch(e=>el('p',e.message));})();
