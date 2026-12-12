import {FARM_BUILDING_ART} from '../src/openworld/farm-building-art.ts';
import {RANCH_ITEM_ART} from '../src/openworld/ranch-item-art.ts';
import fs from 'node:fs/promises';
import path from 'node:path';

const ART_ROOT = path.resolve('public/openworld-art');
const SRC_OPENWORLD = path.resolve('src/openworld');

// 18 Functions mapping (F-01..F-18) from spec Section 8.5
const FUNCTION_FILES = {
  'F-01': ['navigation.ts', 'traversal.ts', 'gamepad.ts'],
  'F-02': ['combat.ts', 'dodge.ts', 'projectiles.ts'],
  'F-03': ['harvesting.ts', 'drop-tables.ts', 'ground-items.ts'],
  'F-04': ['catalog-data.ts', 'station-fuel.ts', 'station-visual.ts'],
  'F-05': ['survival.ts', 'food.ts'],
  'F-06': ['farming.ts', 'fishing.ts'],
  'F-07': ['homestead.ts', 'interior.ts', 'base-dressing.ts'],
  'F-08': ['cave.ts', 'cave-fauna.ts', 'cave-layout.ts', 'cave-hazards.ts'],
  'F-09': ['sky-palette.ts', 'moon-lake.ts'],
  'F-10': ['magic.ts', 'chapter-magic-view.ts', 'meadow-runes.ts'],
  'F-11': ['story-quests.ts', 'story-chapter.ts', 'landmarks.ts'],
  'F-12': ['npc-schedule.ts', 'town-trade.ts'],
  'F-13': ['chapter-encounters.ts', 'chapter-creatures.ts'],
  'F-14': ['difficulty.ts'],
  'F-15': ['expedition-map.ts', 'map-raster.ts'],
  'F-16': ['tutorial.ts'],
  'F-17': ['character-sheet.ts', 'character-sheet-view.ts', 'paperdoll.ts'],
  'F-18': ['save-coordinator.ts', 'game-settings.ts'],
};

const KIND_TO_GROUP1 = {
  animal: 'Sinh vật & nhân vật',
  'Quái chương 1': 'Sinh vật & nhân vật',
  Boss: 'Sinh vật & nhân vật',
  NPC: 'Sinh vật & nhân vật',
  'Nhân vật': 'Sinh vật & nhân vật',
  nature: 'Thực vật & địa hình',
  terrain: 'Thực vật & địa hình',
  'Nền chương 1': 'Thực vật & địa hình',
  raw: 'Nguyên liệu & vật phẩm',
  animal_material: 'Nguyên liệu & vật phẩm',
  processed: 'Nguyên liệu & vật phẩm',
  consumable: 'Nguyên liệu & vật phẩm',
  'Bản vẽ': 'Nguyên liệu & vật phẩm',
  tool: 'Trang bị & dụng cụ',
  armor: 'Trang bị & dụng cụ',
  house: 'Công trình & nội thất',
  furniture: 'Công trình & nội thất',
  'Bến Lau (props làng)': 'Công trình & nội thất',
  'Hội đồng (props)': 'Công trình & nội thất',
  'Vườn (props)': 'Công trình & nội thất',
  Props: 'Công trình & nội thất',
  'Địa danh chương 1': 'Địa danh & bản đồ',
  'Đền (props)': 'Địa danh & bản đồ',
  'Tàn tích (props)': 'Địa danh & bản đồ',
  'Thung lũng (props)': 'Địa danh & bản đồ',
  'Cột (props)': 'Địa danh & bản đồ',
  'Đèn hiệu': 'Địa danh & bản đồ',
  'Hồ (FX)': 'Địa danh & bản đồ',
  'Dấu vết thợ săn': 'Địa danh & bản đồ',
  'FX phép Ấn Văn': 'Phép & hiệu ứng',
  'Ấn / seal': 'Phép & hiệu ứng',
  Rune: 'Phép & hiệu ứng',
  'FX môi trường': 'Phép & hiệu ứng',
  'Khác / không nhóm': 'Khác / chưa phân loại',
};

const CATALOG_KIND_LABEL = {
  nature: 'TNTN',
  terrain: 'Địa hình nước',
  animal: 'Động vật',
  animal_material: 'Nguyên liệu động vật',
  raw: 'Nguyên liệu thô',
  consumable: 'Dùng ngay',
  processed: 'Đã gia công',
  tool: 'Vũ khí & công cụ',
  armor: 'Đồ mặc',
  house: 'Nhà ở',
  furniture: 'Nội thất & trạm',
};

function classifyAsset(id, catalogEntry, codexArtIds) {
  if(['quest-frame','dialogue-frame','rune-bench-frame','boss-frame','region-frame','mana-frame','mana-fill','moon-phases','ley-balance','world-map-frame','landmark-icons','rune-icons','rune-icons-locked','buff-icons','spell-icons'].includes(id))return {group1:'Giao diện',group2:'Ấn Văn & sinh tồn'};
  if(id.startsWith('clue_'))return {group1:'Địa danh & bản đồ',group2:'Dấu vết truyện'};
  if(id==='creature_bee')return {group1:'Sinh vật & nhân vật',group2:'Côn trùng'};
  if (catalogEntry) {
    const sub = CATALOG_KIND_LABEL[catalogEntry.kind] || catalogEntry.kind;
    return { group1: KIND_TO_GROUP1[catalogEntry.kind] || 'Khác / chưa phân loại', group2: sub };
  }
  if (/^(lam|phong)-/.test(id))return {group1:'Sinh vật & nhân vật',group2:'Nhân vật'};
  if(id.startsWith('farm_'))return {group1:'Công trình & nội thất',group2:'Hạ tầng nông trại'};
  if(id.startsWith('village_'))return {group1:'Công trình & nội thất',group2:'Công trình làng'};
  if(id.startsWith('crop_'))return {group1:'Thực vật & địa hình',group2:'Cây trồng'};
  if (id.startsWith('animal_')) return { group1: 'Sinh vật & nhân vật', group2: 'Động vật' };
  if (id.startsWith('monster_')) return { group1: 'Sinh vật & nhân vật', group2: 'Quái chương 1' };
  if (id.startsWith('boss_')) return { group1: 'Sinh vật & nhân vật', group2: 'Boss' };
  if (id.startsWith('npc_')) return { group1: 'Sinh vật & nhân vật', group2: 'NPC' };
  if (/^(human|hooded)(-run)?$/.test(id)) return { group1: 'Sinh vật & nhân vật', group2: 'Nhân vật' };
  if (id.startsWith('chapter-')) return { group1: 'Thực vật & địa hình', group2: 'Nền chương 1' };
  if (id.startsWith('plan_')) return { group1: 'Nguyên liệu & vật phẩm', group2: 'Bản vẽ' };
  if (id.startsWith('ben-lau-')) return { group1: 'Công trình & nội thất', group2: 'Bến Lau (props làng)' };
  if (id.startsWith('council-')) return { group1: 'Công trình & nội thất', group2: 'Hội đồng (props)' };
  if (id.startsWith('garden-')) return { group1: 'Công trình & nội thất', group2: 'Vườn (props)' };
  if (id.startsWith('prop_')) return { group1: 'Công trình & nội thất', group2: 'Props' };
  if (id.startsWith('lm_')) return { group1: 'Địa danh & bản đồ', group2: 'Địa danh chương 1' };
  if (id.startsWith('temple-')) return { group1: 'Địa danh & bản đồ', group2: 'Đền (props)' };
  if (id.startsWith('ruined-')) return { group1: 'Địa danh & bản đồ', group2: 'Tàn tích (props)' };
  if (id.startsWith('valley-')) return { group1: 'Địa danh & bản đồ', group2: 'Thung lũng (props)' };
  if (id === 'pillar' || id.startsWith('pillar-')) return { group1: 'Địa danh & bản đồ', group2: 'Cột (props)' };
  if (id.startsWith('beacon-') || id.startsWith('beacon_')) return { group1: 'Địa danh & bản đồ', group2: 'Đèn hiệu' };
  if (id.startsWith('lake-disc-')) return { group1: 'Địa danh & bản đồ', group2: 'Hồ (FX)' };
  if (id.startsWith('hunter-')) return { group1: 'Địa danh & bản đồ', group2: 'Dấu vết thợ săn' };
  if (id.startsWith('spell-')) return { group1: 'Phép & hiệu ứng', group2: 'FX phép Ấn Văn' };
  if (id.startsWith('seal_')) return { group1: 'Phép & hiệu ứng', group2: 'Ấn / seal' };
  if (id.startsWith('rune-')) return { group1: 'Phép & hiệu ứng', group2: 'Rune' };
  if (id.startsWith('fx_')) return { group1: 'Phép & hiệu ứng', group2: 'FX môi trường' };
  if (codexArtIds.has(id) && id.startsWith('rune_stone_')) return { group1: 'Phép & hiệu ứng', group2: 'Rune' };
  return { group1: 'Khác / chưa phân loại', group2: 'Khác / không nhóm' };
}

async function readPngSize(filePath) {
  try {
    const fh = await fs.open(filePath, 'r');
    const buf = Buffer.alloc(24);
    await fh.read(buf, 0, 24, 0);
    await fh.close();
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      return `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`;
    }
  } catch {}
  return '';
}

async function walkPngs(dir, rel = '') {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    const nextRel = rel ? `${rel}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      out.push(...(await walkPngs(full, nextRel)));
    } else if (ent.isFile() && ent.name.endsWith('.png')) {
      out.push({ full, rel: nextRel });
    }
  }
  return out;
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

async function main() {
  const catalog = JSON.parse(await fs.readFile('public/forest-catalog.json', 'utf8'));
  const codex = JSON.parse(await fs.readFile('public/chapter-codex.json', 'utf8'));
  const catalogById = new Map(catalog.entries.map((e) => [e.id, e]));
  const catalogByArtId=new Map();for(const entry of catalog.entries){const id=path.posix.basename(entry.image??'','.png');const refs=catalogByArtId.get(id)??[];refs.push(entry);catalogByArtId.set(id,refs);}
  const codexArtIds = new Set([
    ...Object.keys(codex.art || {}),
    ...Object.values(codex.creatures || {}).map((c) => c.art),
    ...Object.values(codex.bosses || {}).map((b) => b.art),
    ...Object.keys(codex.runes || {}).map((r) => `rune_stone_${r}`),
    ...Object.keys(codex.spells || {}).map((s) => `seal_${s}`),
  ]);

  // Read all src/openworld/*.ts for code references
  const srcFiles = [];
  async function walkTs(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) await walkTs(full);
      else if (ent.isFile() && (ent.name.endsWith('.ts') || ent.name.endsWith('.tsx'))) {
        srcFiles.push({ name: ent.name, text: await fs.readFile(full, 'utf8') });
      }
    }
  }
  await walkTs(SRC_OPENWORLD);

  // Include the independent UI and meadow-life packs as well as numbered versions.
  const topDirs = (await fs.readdir(ART_ROOT, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && (/^v\d+$/.test(d.name)||['chapter-ui','origin-life','farm-buildings','public-buildings','ranch-products','crops','hero-motion','landmark-25d','materials','infrastructure'].includes(d.name)))
    .sort((a, b) => a.name.localeCompare(b.name,'en',{numeric:true}));

  const assets = new Map(); // id -> asset record
  const manifests = new Map(); // id -> sheet/manifest info

  for (const dir of topDirs) {
    const ver = dir.name;
    const verPath = path.join(ART_ROOT, ver);

    // Load manifest.json if present
    try {
      const raw = await fs.readFile(path.join(verPath, 'manifest.json'), 'utf8');
      const m = JSON.parse(raw);
      if (Array.isArray(m)) {
        for (const item of m) {
          if (item?.id) manifests.set(item.id, item);
        }
      } else if (m && typeof m === 'object') {
        for (const [k, v] of Object.entries(m)) {
          if (v && typeof v === 'object') manifests.set(k, { id: k, ...v });
        }
      }
    } catch {}

    const pngs = await walkPngs(verPath);
    for (const { full, rel } of pngs) {
      const parts = rel.split('/');
      const file = parts[parts.length - 1];
      const base = file.slice(0, -4);
      if(/-(?:water|metal)-mask$/.test(base))continue;
      const isWorld = parts.includes('world')||['farm-buildings','public-buildings','crops','landmark-25d'].includes(ver);
      const isActor = parts.includes('actors')||ver==='hero-motion';
      const isEquip = parts.includes('equipment');
      const isNormal = base.endsWith('-normal');
      const isGlow = base.endsWith('-glow');
      const id = isNormal ? base.slice(0, -7) : isGlow ? base.slice(0, -5) : base;

      let rec = assets.get(id);
      if (!rec) {
        rec = {
          id,
          versions: new Set(),
          icon: '',
          iconFull: '',
          world: '',
          normal: false,
          glow: false,
          sheet: false,
          files: 0,
        };
        assets.set(id, rec);
      }
      if(ver==='hero-motion'&&!isNormal&&!isGlow){const extra=base.endsWith('-motion-extra');manifests.set(id,{frames:extra?64:16,columns:4,rows:extra?16:4,cell:128,pivot:[64,108],directions:['front','right','back','left'],actions:extra?['idle','jump','fall','land']:[base.replace(/^(lam|phong)-/,'')]});}
      if(ver==='infrastructure')rec.role='icon';
      rec.versions.add(ver);
      rec.files++;
      const webPath = `/openworld-art/${ver}/${rel}`;
      if (isNormal) rec.normal = true;
      else if (isGlow) rec.glow = true;
      else if (isWorld) rec.world = webPath;
      else {
        rec.icon = webPath;
        rec.iconFull = full;
        if (isActor || isEquip) rec.sheet = true;
      }
    }
  }

  // A deliberate redraw takes precedence over numerically named historical folders.
  // Folder sort order is not the runtime loader's art priority.
  const redraws=JSON.parse(await fs.readFile('docs/art-style-audit/redraws.json','utf8'));
  const currentOrigin=JSON.parse(await fs.readFile(path.join(ART_ROOT,'origin-life/manifest.json'),'utf8'));
  for(const {id}of redraws.assets){
    const rec=assets.get(id),current=currentOrigin[id];
    if(rec&&current){rec.icon=current.icon;rec.iconFull=path.resolve('public'+current.icon);rec.world=current.world;}
  }
  // Runtime art registries outrank historical filenames even when those sort later.
  for(const [id,art]of Object.entries(FARM_BUILDING_ART)){const rec=assets.get(id);if(!rec)throw Error('Missing registered sprite '+id);rec.icon=art.icon;rec.iconFull=path.resolve('public'+art.icon);rec.world=art.world;rec.role='world';rec.normal=await fs.access('public'+art.world.replace('.png','-normal.png')).then(()=>true,()=>false);}
  for(const [id,icon]of Object.entries({...RANCH_ITEM_ART,carrot_item:'/openworld-art/crops/carrot_item.png'})){const rec=assets.get(id);if(!rec)throw Error('Missing registered item '+id);rec.icon=icon;rec.iconFull=path.resolve('public'+icon);rec.world='';rec.role='icon';rec.normal=await fs.access('public'+icon.replace('.png','-normal.png')).then(()=>true,()=>false);}
  const rows = [];
  for (const rec of assets.values()) {
    const size = rec.iconFull ? await readPngSize(rec.iconFull) : '';
    const linked=catalogByArtId.get(rec.id)??[],base=rec.id.replace(/_r[123]$/,'');const cat=catalogById.get(rec.id)??linked[0]??catalogByArtId.get(base)?.[0];
    const inCodex = codexArtIds.has(rec.id);
    const { group1, group2 } = classifyAsset(rec.id, cat, codexArtIds);
    const man = manifests.get(rec.id);
    let sheetDesc = '';
    if (man?.frames) {
      sheetDesc = `${man.columns}x${man.rows} (${man.frames} khung, ${man.cell}px) · ${(man.directions || []).join('/')} · ${(man.actions || []).join(', ')}`;
    } else if (rec.sheet || man?.type === 'actor' || man?.type === 'boss') {
      sheetDesc = man?.type ? `type: ${man.type}` : 'spritesheet';
    }

    // Code references & Function IDs
    let codeRefs = 0;
    const fnIds = new Set();
    for (const sf of srcFiles) {
      if (sf.text.includes(rec.id)) {
        codeRefs++;
        for (const [fid, fnames] of Object.entries(FUNCTION_FILES)) {
          if (fnames.includes(sf.name)) fnIds.add(fid);
        }
      }
    }

    const has3Layers = Boolean(rec.icon && rec.world && rec.normal);
    let evalArt = 'Chỉ ảnh đơn';
    if (has3Layers) evalArt = 'Đủ icon+world+normal';
    else if (rec.role==='icon'&&rec.normal) evalArt='Icon+normal (vật phẩm)';
    else if (rec.sheet&&rec.normal&&!rec.world)evalArt='Spritesheet+normal';
    else if (rec.normal && !rec.world) evalArt = 'Có normal, thiếu world';
    else if (rec.world && !rec.normal) evalArt = 'Có world, thiếu normal';
    else if (rec.glow && !rec.world && !rec.normal) evalArt = 'Chỉ icon+glow';

    let lifecycle = 'Có ảnh';
    if (cat?.status === 'runtime') lifecycle = 'Đã nối vào game';
    else if (cat?.status === 'design') lifecycle = 'Thiết kế';
    else if (inCodex) lifecycle = 'Có mục codex';
    else if (has3Layers) lifecycle = 'Đủ 3 lớp';

    rows.push({
      id: rec.id,
      catalogIds:linked.map(e=>e.id),
      role:rec.role??(rec.sheet?'sheet':'sprite'),
      group1,
      group2,
      size,
      versions: [...rec.versions].join(', '),
      files: rec.files,
      icon: rec.icon,
      world: rec.world,
      normal: rec.normal,
      glow: rec.glow,
      sheet: sheetDesc,
      sheetObj: man?.frames
        ? {
            cols: man.columns,
            rows: man.rows,
            cell: man.cell,
            frames: man.frames,
            pivot: man.pivot || null,
            directions: man.directions || [],
            actions: man.actions || [],
          }
        : null,
      inCatalog: Boolean(cat),
      catalogStatus: cat?.status || '',
      name: cat?.name || '',
      inCodex,
      codeRefs,
      functions: [...fnIds].sort(),
      evalArt,
      lifecycle,
    });
  }

  rows.sort((a, b) => a.id.localeCompare(b.id));

  const stats = {
    total: rows.length,
    inCatalog: rows.filter((r) => r.inCatalog).length,
    inCodexOnly: rows.filter((r) => !r.inCatalog && r.inCodex).length,
    noEntry: rows.filter((r) => !r.inCatalog && !r.inCodex).length,
    full3Layers: rows.filter((r) => r.evalArt === 'Đủ icon+world+normal').length,
    singleImage: rows.filter((r) => r.evalArt === 'Chỉ ảnh đơn').length,
    missingWorldOrNormal: rows.filter((r) => r.evalArt === 'Có normal, thiếu world' || r.evalArt === 'Có world, thiếu normal').length,
    noCodeRef: rows.filter((r) => r.codeRefs === 0).length,
  };

  await fs.writeFile('public/assets-catalog.json', JSON.stringify({ generatedAt: new Date().toISOString(), stats, assets: rows }, null, 2) + '\n', 'utf8');

  // Write UTF-8 BOM CSV (16 columns as in Table 31)
  const headers = [
    'id', 'loại', 'kích thước (px)', 'phiên bản thư mục', 'số file',
    'đường dẫn icon', 'đường dẫn world', 'normal', 'glow', 'khung/hướng',
    'có trong bách khoa', 'trạng thái', 'tên', 'có trong chapter-codex',
    'số lần xuất hiện trong mã', 'đánh giá bộ ảnh',
  ];
  const csvLines = [headers.map(csvCell).join(',')];
  for (const r of rows) {
    csvLines.push(
      [
        r.id, r.group2, r.size, r.versions, r.files,
        r.icon, r.world, r.normal ? 'có' : '', r.glow ? 'có' : '', r.sheet,
        r.inCatalog ? 'có' : 'KHÔNG', r.catalogStatus, r.name, r.inCodex ? 'có' : '',
        r.codeRefs, r.evalArt,
      ]
        .map(csvCell)
        .join(',')
    );
  }
  await fs.mkdir('docs', { recursive: true });
  await fs.writeFile('docs/bang-thong-ke-hinh-anh.csv', '\uFEFF' + csvLines.join('\r\n') + '\r\n', 'utf8');

  console.log('Assets catalog built:', JSON.stringify(stats));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
