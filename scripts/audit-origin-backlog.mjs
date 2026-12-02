import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const source='docs/reference-v5/spec.txt';
const lines=fs.readFileSync(path.join(root,source),'utf8').split(/\r?\n/);
const rows=[];
for(let i=0;i<lines.length-7;i++)if(/^(MAP|SYS|MAG|QST|PZL|MON|NPC|UI|AUD|ART|TEC)-\d{2}$/.test(lines[i])&&/^P[123](?:\/P[123])?$/.test(lines[i+4])&&/^M\d/.test(lines[i+7]))rows.push({id:lines[i],title:lines[i+1],description:lines[i+2],acceptance:lines[i+3],priority:lines[i+4],dependencies:lines[i+5],v36:lines[i+6],milestone:lines[i+7],sourceLine:i+1});
if(rows.length!==93||new Set(rows.map(r=>r.id)).size!==93)throw Error('Expected all 93 unique backlog requirements');
fs.writeFileSync(path.join(root,'docs/reference-v5/backlog.json'),JSON.stringify({source:'spec.txt',rows},null,2)+'\n');

// Explicit pointers locate evidence. File existence is never an acceptance test.
const definitions={
 MAP:[
  ['handcrafted-sites','chapter-one'],['@scripts/check-handcrafted-sites.mjs','handcrafted'],['terrain handcrafted-sites','chapter-one handcrafted'],
  ['forest-placement terrain','chapter-one forest-placement'],['biome terrain weather','chapter-one biome-balance'],['difficulty chapter-gameplay','handcrafted'],
  ['roads handcrafted-sites','chapter-one'],['mapdev','handcrafted'],['chapter-gameplay chapter-interface','chapter-v40'],['weather terrain','biome-balance'],
  ['story-world forest-placement site-sampler','chapter-one'],['expedition-map chapter-gameplay','exploration chapter-one']],
 SYS:[
  ['magic chapter-buff-hud','chapter-one chapter-magic'],['chapter-items chapter-resources catalog-data','chapter-magic'],['magic chapter-interface','chapter-magic'],
  ['chapter-gameplay survival','chapter-v40'],['adventure-session realm-state','handcrafted'],['chapter-gameplay story-world','chapter-v40'],
  ['homestead chapter-items catalog-data','chapter-magic'],['survival chapter-gameplay','survival chapter-v40'],['magic chapter-gameplay chapter-buff-hud','chapter-magic']],
 MAG:[
  ['magic','chapter-magic'],['chapter-gameplay story-chapter','chapter-one'],['magic chapter-gameplay chapter-magic-view','chapter-magic'],
  ['magic chapter-gameplay','chapter-magic'],['magic projectiles chapter-gameplay','chapter-v40'],['magic chapter-gameplay chapter-magic-view','chapter-magic chapter-v40'],
  ['story-chapter chapter-gameplay realm-panel','completion'],['leyline-glow story-world','chapter-one'],['homestead catalog-data chapter-interface','chapter-magic'],
  ['chapter-interface gamepad magic','chapter-magic']],
 QST:[
  ['story-chapter chapter-gameplay','chapter-one'],['story-chapter chapter-gameplay','chapter-one chapter-magic'],['chapter-gameplay story-chapter','completion'],
  ['chapter-gameplay chapter-encounters','chapter-encounters completion'],['chapter-gameplay chapter-memory story-chapter','completion'],
  ['story-chapter chapter-gameplay chapter-interface','completion chapter-v40'],['story-chapter chapter-gameplay','completion chapter-magic']],
 PZL:[
  ['puzzles chapter-interface','chapter-magic'],['puzzles chapter-interface','chapter-magic'],['puzzles chapter-gameplay','chapter-magic'],
  ['puzzles chapter-interface watchtower','chapter-encounters'],['puzzles moon-lake chapter-gameplay','chapter-v40'],['puzzles chapter-cave chapter-cave-layout','chapter-magic chapter-v40'],
  ['puzzles chapter-gameplay','chapter-encounters'],['puzzles chapter-gameplay','chapter-v40']],
 MON:[
  ['chapter-creatures wildlife adventure-session','adventure chapter-v40'],['chapter-creatures wildlife','creature-ecology'],['chapter-creatures wildlife chapter-mud-trails','creature-ecology'],
  ['chapter-encounters chapter-encounter-view','chapter-encounters chapter-v40'],['chapter-encounters chapter-encounter-view','chapter-encounters chapter-v40'],
  ['chapter-encounters moon-lake','chapter-v40'],['chapter-encounters','chapter-encounters'],['sprite-assets sprite-lighting','chapter-art landmark-layers'],
  ['wildlife adventure-session','population creature-ecology']],
 NPC:[
  ['npc-schedule town-trade realm-world','villagers'],['chapter-interface dialogue-portrait','villagers completion'],['story-world chapter-gameplay realm-state','villagers completion'],
  ['realm-world chapter-gameplay','realm completion'],['realm-state story-chapter chapter-gameplay','realm completion'],['town-trade chapter-interface','realm chapter-v40']],
 UI:[
  ['adventure-controller chapter-buff-hud','chapter-magic'],['chapter-interface gamepad','chapter-magic'],['chapter-interface expedition-map','chapter-one'],
  ['expedition-map','chapter-one exploration'],['chapter-interface dialogue-portrait','villagers'],['chapter-interface puzzles','chapter-magic'],
  ['realm-panel','realm'],['chapter-buff-hud magic','chapter-magic']],
 AUD:[
  ['sprite-lighting @scripts/build-origin-life-art.mjs','lighting landmark-layers'],['chapter-magic-view chapter-encounter-view','chapter-art'],
  ['adventure-audio chapter-interface','finishing'],['adventure-audio','finishing'],['adventure-audio','finishing'],['realm-world chapter-magic-view main','lighting'],
  ['adventure-audio','finishing'],['ambient-life meadow-bees story-world','origin-life']],
 ART:[
  ['chapter-art origin-life-art @docs/spec-art-156-audit.json','chapter-art'],['story-world origin-life-art','landmark-layers'],
  ['origin-life-art terrain-materials shore-plants','nature-finishing terrain-materials'],['chapter-magic-view @docs/spec-art-156-audit.json','chapter-art'],
  ['chapter-art sprite-assets','chapter-art'],['chapter-art sprite-assets','chapter-art'],['origin-life-art village-appearance','villagers'],
  ['chapter-items chapter-interface','chapter-art equipment-art'],['props story-world','props-art'],['sprite-lighting terrain-materials','lighting terrain-materials']],
 TEC:[
  ['adventure-session chapter-gameplay world-save save-coordinator','chapter-one adventure'],['@scripts/check-handcrafted-sites.mjs','handcrafted'],
  ['puzzles story-chapter chapter-gameplay','chapter-magic completion'],['@scripts/check-world-connectivity.mjs','handcrafted'],
  ['@scripts/benchmark-openworld.mjs @scripts/benchmark-vfx.mjs main forest-performance','streaming-performance performance-capture'],['@docs/spec-nghiem-thu-rung-khoi-nguyen.md','']]
};

function paths(words,test=false){return words?words.split(' ').map(p=>p.startsWith('@')?p.slice(1):test?`tests/openworld-${p}.test.mjs`:`src/openworld/${p}.ts`):[];}
function pending(id){
 if(id==='TEC-06')return 'Cần biên bản thật của 1–2 người mới, 30–60 phút; không có test tự động thay thế.';
 if(id==='TEC-05')return 'Cần FPS hiện tại so với v36 cùng cảnh/máy/thiết lập. Benchmark CPU không chứng minh FPS.';
 if(id==='ART-10')return 'Cần người mới phân biệt độ cao trong 5 ảnh thực tế.';
 if(id.startsWith('ART-'))return 'Cần duyệt từng asset P1/P2 trong cảnh; nguồn/atlas tồn tại không chứng minh chất lượng hình.';
 if(id.startsWith('AUD-'))return 'Cần nghe/xem cảnh thực tế; thêm số đo hiệu năng nếu tiêu chí yêu cầu.';
 if(id.startsWith('UI-'))return 'Cần thao tác UI thật, màn hẹp/scale thấp; UI-02 còn cần tay cầm thật.';
 if(['QST-02','QST-04','QST-05','MON-04','MON-05','MON-08','MAP-08','MAP-11','NPC-01','NPC-02'].includes(id))return 'Cần nghiệm thu cảnh/thao tác hoặc nhịp chơi theo đúng tiêu chí; kiểm tra miền dữ liệu chưa đủ.';
 return 'Đối chiếu tiêu chí với source và assertion được dẫn; không tự đánh dấu xong từ việc liên kết file.';
}
const reportRows=rows.map(row=>{
 const [group,num]=row.id.split('-'),entry=definitions[group]?.[Number(num)-1];if(!entry)throw Error('Unmapped '+row.id);
 const evidence=paths(entry[0]),checks=paths(entry[1],true);
 for(const file of [...evidence,...checks])if(!fs.existsSync(path.join(root,file)))throw Error(row.id+': missing '+file);
 return {...row,evidence,checks,evidenceStatus:'linked; not automatically accepted',remainingProof:pending(row.id)};
});
const result={source,requirements:93,acceptanceAutomatic:false,note:'This is a traceability ledger, not a claim that 93 requirements pass. Inspect the actual scope of each source, assertion, machine result and manual gate.',rows:reportRows};
fs.writeFileSync(path.join(root,'docs/spec-backlog-93-audit.json'),JSON.stringify(result,null,2)+'\n');
const link=file=>`[${path.basename(file)}](../${file})`;
const table=reportRows.map(r=>`| ${r.id} · ${r.title} | ${r.acceptance.replaceAll('|','/')} | ${r.evidence.map(link).join(', ')}<br>${r.checks.map(link).join(', ')||'Không có test tự động thay thế'} | ${r.remainingProof} |`).join('\n');
fs.writeFileSync(path.join(root,'docs/spec-backlog-93-audit.md'),`# Đối chiếu 93 mục backlog Rừng Khởi Nguyên\n\nNguồn: [spec v5 trích nguyên văn](reference-v5/spec.txt), mỗi tiêu chí giữ nguyên trong [JSON](spec-backlog-93-audit.json). **93 mục đã được nối tới source và vị trí kiểm tra; không có nghĩa 93 mục đã nghiệm thu.** File tồn tại/test có liên quan không chứng minh toàn bộ tiêu chí. Kết quả máy hiện tại ở [validation-final](validation-final/result.json); nghiệm thu trực tiếp ở [spec cuối](spec-nghiem-thu-rung-khoi-nguyen.md).\n\n| Mã / việc | Tiêu chí trong spec | Source và nơi kiểm tra | Bằng chứng còn phải đối chiếu |\n| --- | --- | --- | --- |\n${table}\n`);
console.log(JSON.stringify({requirements:reportRows.length,sourcePathsVerified:true,acceptanceAutomatic:false}));
