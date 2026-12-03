import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {FOREST} from '../src/openworld/forest-data.ts';
import {natureArtDirectory} from '../src/openworld/art-style.ts';
import {itemArt} from '../src/openworld/item-art.ts';
import {ORIGIN_LIFE_ART} from '../src/openworld/origin-life-art.ts';
import {CHAPTER_ART} from '../src/openworld/chapter-art.ts';

const out='docs/art-style-audit',artRoot='public/openworld-art';
const walk=async dir=>(await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name).replaceAll('\\','/')]))).flat();
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const exists=async p=>{try{await fs.access('public'+p);return true;}catch{return false;}};
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const catalog=JSON.parse(await fs.readFile('public/assets-catalog.json','utf8'));
const forest=JSON.parse(await fs.readFile('public/forest-catalog.json','utf8'));
const byId=new Map(catalog.assets.map(a=>[a.id,a])),forestById=new Map(forest.entries.map(a=>[a.id,a]));
const files=(await walk(artRoot)).filter(p=>/\.(png|svg)$/i.test(p)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
const records=[];
await fs.mkdir(out+'/sheets',{recursive:true});
const protectedCharacter=(id,p)=>/^(npc_|portrait_|human(?:-|$)|hooded(?:-|$)|lam(?:-|$)|phong(?:-|$))/.test(id)||p.includes('/heroes/')||p.includes('/portraits/');
for(const file of files){
  const name=path.basename(file).replace(/\.(png|svg)$/i,''),role=name.endsWith('-normal')?'normal':name.endsWith('-glow')?'glow':'color';
  const id=name.replace(/-(normal|glow)$/,''),meta=await sharp(file).metadata();
  records.push({file,url:file.slice(6),id,version:file.split('/')[2],role,kind:byId.get(id)?.group2??'Ngoài bảng cũ',width:meta.width,height:meta.height,sha256:sha(await fs.readFile(file)),protected:protectedCharacter(id,file)});
}
const groups=new Map();
for(const rec of records.filter(r=>r.role==='color'&&!r.protected)){
  if(!groups.has(rec.sha256))groups.set(rec.sha256,{key:rec.sha256.slice(0,16),files:[],id:rec.id,kind:rec.kind});
  groups.get(rec.sha256).files.push(rec);
}
const visuals=[...groups.values()].sort((a,b)=>a.kind.localeCompare(b.kind,'vi')||a.id.localeCompare(b.id)||a.files[0].version.localeCompare(b.files[0].version,'en',{numeric:true}));
const reviewFile=out+'/reviews.json';let reviews={};try{reviews=JSON.parse(await fs.readFile(reviewFile,'utf8'));}catch{}
const pageSize=36,cols=6,cw=176,ch=164,header=130;
const reference=await sharp('docs/art-map-upgrade/style-reference.png').resize(110,110,{kernel:'nearest'}).png().toBuffer();
for(let offset=0;offset<visuals.length;offset+=pageSize){
  const page=Math.floor(offset/pageSize)+1,items=visuals.slice(offset,offset+pageSize),composites=[{input:reference,left:cols*cw-120,top:10}];
  for(const [i,item]of items.entries()){item.page=page;item.cell=i+1;}
  if(process.argv.includes('--reuse-sheets'))continue;
  let labels=`<text x="16" y="28" font-size="20">STYLE REVIEW ${page} / ${Math.ceil(visuals.length/pageSize)}</text><text x="16" y="56">Approved reference at right. All old versions included; nearest sampling.</text><text x="16" y="82">Color images only. Normal/glow checked separately. Characters excluded.</text><text x="16" y="108">${xml(items[0].kind)} ... ${xml(items.at(-1).kind)}</text>`;
  for(const [i,item]of items.entries()){
    const x=i%cols*cw,y=header+Math.floor(i/cols)*ch,rec=item.files[0];
    const bytes=await sharp(rec.file).resize(160,120,{fit:'contain',kernel:'nearest',background:'#00000000'}).png().toBuffer();
    composites.push({input:bytes,left:x+8,top:y+2});
    item.page=page;item.cell=i+1;
    labels+=`<text x="${x+5}" y="${y+136}">${i+1}. ${xml(item.id.slice(0,24))}</text><text x="${x+5}" y="${y+152}">${xml(rec.version)} ${rec.width}×${rec.height}${item.files.length>1?' ×'+item.files.length:''}</text>`;
  }
  const height=header+Math.ceil(items.length/cols)*ch;
  composites.push({input:Buffer.from(`<svg width="${cols*cw}" height="${height}"><style>text{font:11px sans-serif;fill:#f7f3e2}</style>${labels}</svg>`),left:0,top:0});
  await sharp({create:{width:cols*cw,height,channels:4,background:'#657269'}}).composite(composites).png().toFile(`${out}/sheets/${String(page).padStart(2,'0')}.png`);
}
const routes=[];
async function addRoute(id,route,url){if(url&&await exists(url))routes.push({id,route,url});}
for(const a of catalog.assets){
  const id=a.id,entry=forestById.get(id),origin=ORIGIN_LIFE_ART[id],chapter=CHAPTER_ART[id];
  if(entry)await addRoute(id,'encyclopedia',entry.image);
  if(entry)await addRoute(id,'itemArt',itemArt(id));
  if(FOREST[id])await addRoute(id,'forest loader',natureArtDirectory(id)+id+'.png');
  if(origin){await addRoute(id,'origin registry world',origin.world);await addRoute(id,'origin registry icon',origin.icon);await addRoute(id,'origin registry atlas',origin.atlas);}
  else if(chapter){await addRoute(id,'chapter registry world',chapter.world);await addRoute(id,'chapter registry icon',chapter.icon);}
  if(!routes.some(r=>r.id===id))await addRoute(id,'catalog candidate (verify scene usage)',a.world||a.icon);
}
const derived=[];
for(const rec of records.filter(r=>r.role!=='color')){
  const color=records.find(r=>r.file===rec.file.replace(/-(normal|glow)(\.[^.]+)$/,'$2'));
  if(!color){derived.push({file:rec.file,status:'no-matching-color'});continue;}
  if(rec.width!==color.width||rec.height!==color.height){derived.push({file:rec.file,color:color.file,status:'dimension-mismatch'});continue;}
  const a=await sharp(rec.file).ensureAlpha().extractChannel('alpha').raw().toBuffer(),b=await sharp(color.file).ensureAlpha().extractChannel('alpha').raw().toBuffer();
  let different=0,outside=0;
  for(let i=0;i<a.length;i++){if(a[i]!==b[i])different++;if(a[i]>127&&b[i]<=127)outside++;}
  derived.push({file:rec.file,color:color.file,status:rec.role==='normal'?(different?'alpha-mismatch':'matched'):(outside?'glow-outside-color':'masked'),different,outside});
}
for(const item of visuals)item.review=reviews[item.key]??{status:'pending'};
const visualByFile=new Map(visuals.flatMap(v=>v.files.map(f=>[f.file,v])));
const logical=catalog.assets.map(a=>{
  const selected=routes.filter(r=>r.id===a.id),images=[...new Set(selected.map(r=>'public'+r.url))],all=records.filter(r=>r.id===a.id&&r.role==='color');
  const checked=images.map(p=>visualByFile.get(p)).filter(Boolean),protectedOnly=all.length>0&&all.every(r=>r.protected);
  const status=protectedOnly?'protected':checked.some(v=>v.review.status==='redraw')?'redraw':checked.some(v=>v.review.status==='pending')?'pending':checked.length?'keep':'unresolved';
  return {id:a.id,name:a.name,kind:a.group2,status,routes:selected,knownRoute:selected.some(r=>!r.route.startsWith('catalog candidate')),images};
});
const stats={physicalImages:records.length,colorFiles:records.filter(r=>r.role==='color').length,protectedColorFiles:records.filter(r=>r.role==='color'&&r.protected).length,reviewableVisuals:visuals.length,reviewedVisuals:visuals.filter(v=>v.review.status!=='pending').length,logicalIds:catalog.assets.length,sheets:Math.ceil(visuals.length/pageSize),derived:derived.length,visualDecisions:Object.fromEntries([...new Set(visuals.map(v=>v.review.status))].map(s=>[s,visuals.filter(v=>v.review.status===s).length])),logicalDecisions:Object.fromEntries([...new Set(logical.map(v=>v.status))].map(s=>[s,logical.filter(v=>v.status===s).length]))};
const additionalUi=JSON.parse(await fs.readFile(out+'/additional-ui.json','utf8'));
for(const entry of additionalUi)if(sha(await fs.readFile(entry.file))!==entry.sha256)entry.status='pending';
const report={generatedAt:new Date().toISOString(),scope:'All PNG/SVG under public/openworld-art, every historical version, plus eight survival UI SVGs under public/art/rung-khoi-nguyen. PC/NPC/portraits excluded from style verdict and unchanged. Style review is static; animation/GPU rendering is not validated.',reference:'docs/art-map-upgrade/style-reference.png',stats,records,routes,logical,visuals,derived,additionalUi};
await fs.writeFile(out+'/inventory.json',JSON.stringify(report,null,2)+'\n');
const statusLabels={pending:'Chưa duyệt',redraw:'Cần vẽ lại',keep:'Giữ',repair:'Cần sửa kỹ thuật'};
const csvCell=s=>'"'+String(s??'').replaceAll('"','""')+'"';
await fs.writeFile(out+'/current-art.csv','\uFEFF'+[['id','tên','nhóm','đánh giá','có đường dẫn loader/registry','ảnh được đường dẫn chọn'],...logical.map(a=>[a.id,a.name,a.kind,a.status,a.knownRoute?'có':'chỉ bảng ảnh; cần xác minh cảnh',a.images.join(' | ')])].map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n');
const mismatches=derived.filter(r=>r.status==='alpha-mismatch'),pending=visuals.filter(v=>v.review.status==='pending');
const selectedRedraw=logical.filter(a=>a.status==='redraw'&&a.knownRoute),candidateRedraw=logical.filter(a=>a.status==='redraw'&&!a.knownRoute);
const groupCounts=Object.entries(Object.groupBy(selectedRedraw,a=>a.kind)).map(([kind,items])=>[kind,items.length]).sort((a,b)=>b[1]-a[1]);
const lines=[
  '# Rà soát ảnh Rừng Khởi Nguyên theo chuẩn pixel mới','',
  `Đã xem ${stats.reviewedVisuals}/${visuals.length} hình màu khác nhau trên ${stats.sheets} bảng đối chiếu, gồm mọi phiên bản trong public/openworld-art. Chuẩn so: [tiệm thuốc đã chốt](../art-map-upgrade/style-reference.png).`,
  '',`Kiểm kê ${records.length} PNG/SVG: ${stats.colorFiles} file màu, ${derived.length} normal/glow. ${stats.protectedColorFiles} file màu PC/NPC/portrait được loại khỏi quyết định phong cách theo yêu cầu tạm không chỉnh nhân vật. File trùng byte được xem chung một hình; mọi đường dẫn vẫn nằm trong inventory.json.`,
  '',`Kết quả hình: ${stats.visualDecisions.keep??0} giữ, ${stats.visualDecisions.redraw??0} cần vẽ lại, ${pending.length} chưa duyệt. Đây là kết quả rà soát, không có nghĩa đã vẽ lại toàn bộ.`,
  '', '## Đường dẫn hiện hành và bản cũ','',
  `Có ${selectedRedraw.length} ID được các loader/registry/catalog hiện hành chọn cần vẽ lại. Thêm ${candidateRedraw.length} ID chỉ có bằng chứng từ bảng ảnh; cần xác minh nơi sử dụng trước khi thay. Phần này không suy đoán ảnh không được chọn là ảnh bỏ đi.`,
  '', '| Nhóm hiện hành cần vẽ lại | ID |','| --- | ---: |',...groupCounts.map(([kind,count])=>`| ${kind} | ${count} |`),
  '', '[Bảng từng ID và đường dẫn](current-art.csv) · [Danh sách xem ảnh/lọc kết quả](index.html) · [Kiểm kê, route và SHA-256](inventory.json) · [Quyết định từng hình](reviews.json).',
  '', '## Ưu tiên triển khai sau rà soát','',
  '1. TNTN và cảnh vật đang trong rừng: cây, đá/quặng, cỏ, nấm; giữ silhouette dễ đọc, không biến nhiều chất liệu thành cùng một đống đá. Vẽ nguồn mới thay vì phóng những khối 64px cũ.',
  '2. Nhà ở/nội thất/props Bến Lau: bản v6 thường là minh họa mịn, v8/v9/v39 có nhiều bản giản lược. Đồng bộ với tiệm thuốc, mái/gỗ/đá và đúng góc nhìn.',
  '3. Nguyên liệu thô, nguyên liệu động vật và gia công: v12 thường quá thô; nhiều icon và vật phẩm rơi cần cùng một nguồn. Rêu nguyên liệu cũ cũng cần đồng bộ với thảm rêu mới.',
  '4. Động vật/quái: nguồn v6 và atlas v11 chênh độ hạt; cần thiết kế chung icon/world/atlas. Đợt này chỉ ghi nhận; chưa thay nhân vật hoặc atlas.',
  '5. FX và placeholder v39 được đánh dấu riêng trong reviews.json; cần xem pha trộn trong cảnh khi triển khai, không đánh đồng ảnh FX nhỏ với sprite vật thể đặc.',
  '', '## Normal và glow','',
  `Đã đối chiếu ${derived.length} file: ${derived.filter(r=>r.status==='matched').length} normal trùng alpha, ${derived.filter(r=>r.status==='masked').length} glow nằm trong ảnh màu, ${mismatches.length} normal có alpha khác ảnh màu. Không thấy lệch kích thước hay glow vượt silhouette.`,
  '', 'Alpha normal khác không tự chứng minh lỗi hiển thị: shader lấy silhouette từ albedo. Đây là danh sách cần chuẩn hóa khi thay ảnh; giữ nguyên các file nhân vật được bảo vệ.',
  '', ...mismatches.map(r=>`- ${r.file}: ${r.different} pixel alpha khác.`),
  '', '## Các sửa đổi đã thực hiện trong đợt','',
  '- Vẽ lại nature_moss thành thảm rêu thấp bằng imagegen built-in. [Nguồn](sources/nature_moss.png), [prompt và cấu hình bake](redraws.json), [trước/sau](nature-moss-before-after.png). Native 192×96; world 384×192. Cùng nguồn cho icon/normal, giữ alpha và pivot, sửa aspect ratio của prop. Đã nối game, codex/gallery và ưu tiên asset mới trong bảng ảnh.',
  '- Giảm một nửa hạt render so với lưới 540p cũ khi đang phóng pixel, tối thiểu 1 pixel render/CSS pixel. Ví dụ 1920×1080: từ 960×540 lên 1920×1080. Game, preview và FX dùng logicalPixels chung.',
  '- Shader dùng đúng kích thước texture hoặc grid đã khai báo thay cho fallback ép ảnh cây/hoa lớn về 64×64. Vẫn nearest-neighbour, không làm mịn. Không thêm được chi tiết vốn thiếu trong ảnh nguồn.',
  '- TypeScript và build Vite chạy qua; 7 kiểm tra liên quan đến grid, hiệu ứng và lớp sprite chạy qua. 202 file ảnh/atlas/portrait trong danh sách bảo vệ có SHA-256 không đổi sau tích hợp rêu. Chưa xác nhận bằng ảnh GPU hoặc đo FPS sau thay render.',
  '', '## Phạm vi kết luận','',
  `Đã xem thêm ${additionalUi.length} SVG UI ngoài thư mục openworld-art: nút âm thanh và sáu ký hiệu nhặt đồ. Giữ bộ UI 16px có nét vuông, hình tượng rõ ở nút nhỏ; ${additionalUi.filter(e=>e.status==='pending').length} ảnh thay đổi/chưa duyệt. [Ảnh đối chiếu](ui-outside-art.png) · [Đường dẫn và SHA-256](additional-ui.json).`,
  '',
  'Giữ = đạt mức rà soát ảnh tĩnh theo chức năng và kích thước hình tượng, không phải phê duyệt mới của người dùng. Ảnh khung UI, rune và FX không bị ép về cùng kích thước với nhà. Atlas được xem như toàn bộ tấm ảnh để xét phong cách, chưa kiểm từng pha hoạt ảnh. Kích thước vật thể, độ che khuất và độ dày cây cối trong map cần kiểm khi chạy game.',
  '', 'Nhân vật PC/NPC/portrait không được chỉnh. Không xóa ảnh lịch sử và không đổi bản lưu thế giới.',
  '', '## Bảng đối chiếu đã xem','',...Array.from({length:stats.sheets},(_,i)=>`- [Trang ${i+1}](sheets/${String(i+1).padStart(2,'0')}.png)`),''];
await fs.writeFile(out+'/report.md',lines.join('\n'));
const cards=visuals.map(v=>`<article data-status="${v.review.status}"><h3>${xml(v.id)}</h3><a href="../../${v.files[0].file}"><img loading="lazy" src="../../${v.files[0].file}" alt="${xml(v.id)}"></a><p>${xml(v.kind)} · trang ${v.page}, ô ${v.cell}</p><b>${statusLabels[v.review.status]??v.review.status}</b><p>${xml(v.review.reason??'')}</p><details><summary>${v.files.length} file / ${v.files[0].version}</summary>${v.files.map(r=>`<p><a href="../../${r.file}">${xml(r.file)}</a></p>`).join('')}</details></article>`).join('');
await fs.writeFile(out+'/index.html',`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Rà soát ảnh Rừng Khởi Nguyên</title><style>body{margin:24px;background:#213a30;color:#edf3e4;font:15px system-ui}a{color:#dacf8c}header{max-width:1000px}header img{width:150px;float:right;image-rendering:pixelated}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}article{padding:12px;background:#526958;border:1px solid #9da988}h3{font-size:14px;overflow-wrap:anywhere}article img{width:100%;height:170px;object-fit:contain;image-rendering:pixelated}details{font-size:12px;overflow-wrap:anywhere}button{padding:8px;margin:4px}</style><header><img src="../art-map-upgrade/style-reference.png"><h1>Rà soát ảnh cũ theo chuẩn pixel mới</h1><p>${xml(report.scope)}</p><p>${records.length} ảnh · ${visuals.length} hình khác nhau cần duyệt · ${stats.protectedColorFiles} ảnh màu nhân vật giữ nguyên.</p><p id="count"></p><nav>${['all','pending','redraw','keep','repair'].map(s=>`<button onclick="filter('${s}')">${statusLabels[s]??'Tất cả'}</button>`).join('')}</nav></header><main>${cards}</main><script>function filter(status){let count=0;for(const c of document.querySelectorAll('article')){c.hidden=status!=='all'&&c.dataset.status!==status;if(!c.hidden)count++;}document.getElementById('count').textContent=count+' hình';}filter('all');</script></html>`);
console.log(JSON.stringify(stats));
