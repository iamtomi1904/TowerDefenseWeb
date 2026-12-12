(() => {
  'use strict';

  const STORAGE_KEY = 'forest-codex.v1';
  const MODE_KEY = 'forest-codex.mode';
  const RANK = { unknown: 0, seen: 1, known: 2 };

  const FUNCTIONS_18 = [
    { id: 'F-01', name: 'Di chuyển & điều hướng', desc: 'Click/WASD; tìm đường; vượt địa hình', groups: 'Nhân vật; Địa hình nước', files: 'navigation.ts, traversal.ts, gamepad.ts' },
    { id: 'F-02', name: 'Chiến đấu & né', desc: 'Đánh thường, combo, né (X), đạn', groups: 'Động vật; Quái; Boss; FX', files: 'combat.ts, dodge.ts, projectiles.ts' },
    { id: 'F-03', name: 'Thu hoạch & khai thác', desc: 'Hạ cây/đá, nhặt (R), bảng rơi', groups: 'TNTN; Nguyên liệu; Vật phẩm rơi', files: 'harvesting.ts, drop-tables.ts, ground-items.ts' },
    { id: 'F-04', name: 'Chế tạo & trạm', desc: '12 trạm, công thức, nhiên liệu', groups: 'Nội thất & trạm; Đã gia công', files: 'catalog-data.ts, station-fuel.ts, station-visual.ts' },
    { id: 'F-05', name: 'Sinh tồn & ăn uống', desc: 'Đói/khát/thể lực, nấu ăn', groups: 'Dùng ngay', files: 'survival.ts, food.ts' },
    { id: 'F-06', name: 'Nông trại & câu cá', desc: 'Gieo trồng, câu cá', groups: 'TNTN; Nguyên liệu', files: 'farming.ts, fishing.ts' },
    { id: 'F-07', name: 'Nhà, nội thất & xây', desc: 'Đặt nhà, vào/ra, trang trí', groups: 'Nhà ở; Nội thất', files: 'homestead.ts, interior.ts, base-dressing.ts' },
    { id: 'F-08', name: 'Hang động', desc: 'Bố cục hang, quái hang, mối nguy', groups: 'Động vật hang; Địa danh', files: 'cave*.ts, cave-fauna.ts' },
    { id: 'F-09', name: 'Ngày đêm, thời tiết, trăng', desc: 'Bầu trời, mưa, pha trăng (4 pha)', groups: 'FX môi trường; Nền chương', files: 'sky-palette.ts, moon-lake.ts' },
    { id: 'F-10', name: 'Phép Ấn Văn', desc: '8 ấn → 8 phép; hồ hoa văn', groups: 'FX phép Ấn Văn; Ấn/seal; Rune', files: 'magic.ts, chapter-magic-view.ts, meadow-runes.ts' },
    { id: 'F-11', name: 'Nhiệm vụ & cốt truyện', desc: '11 chính + 14 phụ; 26 địa danh', groups: 'Địa danh; NPC; Bản vẽ', files: 'story-quests.ts, story-chapter.ts, landmarks.ts' },
    { id: 'F-12', name: 'NPC, lịch & giao thương', desc: 'Lịch NPC, mua bán', groups: 'NPC', files: 'npc-schedule.ts, town-trade.ts' },
    { id: 'F-13', name: 'Boss & chạm trán', desc: '4 boss, pha 2/3', groups: 'Boss; Quái chương 1', files: 'chapter-encounters.ts, chapter-creatures.ts' },
    { id: 'F-14', name: 'Độ khó (5 vòng)', desc: 'Trại an toàn → Vùng nguy: hệ số máu, sát thương, rơi, mật độ', groups: 'Quái; Động vật', files: 'difficulty.ts' },
    { id: 'F-15', name: 'Bản đồ viễn chinh', desc: 'Bản đồ (M), điểm dịch chuyển', groups: 'Địa danh; Đèn hiệu', files: 'expedition-map.ts, map-raster.ts' },
    { id: 'F-16', name: 'Hướng dẫn mở đầu', desc: 'Hướng dẫn khởi đầu và mẹo sinh tồn', groups: '-', files: 'tutorial.ts' },
    { id: 'F-17', name: 'Nhân vật & diện mạo', desc: 'Chọn diện mạo, ghép lớp trang bị', groups: 'Nhân vật; Đồ mặc', files: 'character-sheet.ts, character-sheet-view.ts, paperdoll.ts' },
    { id: 'F-18', name: 'Lưu game & cài đặt', desc: 'Lưu/tải, tuỳ chọn', groups: '-', files: 'save-coordinator.ts, game-settings.ts' },
  ];

  const DIFFICULTY_RINGS = [
    { ring: 0, name: 'Trại an toàn', from: 0, hp: '×1', dmg: '×0', loot: '×1', density: '×0' },
    { ring: 1, name: 'Bìa rừng', from: 45, hp: '×1', dmg: '×0,6', loot: '×1', density: '×0,4' },
    { ring: 2, name: 'Rừng sâu', from: 140, hp: '×1,3', dmg: '×1', loot: '×1,3', density: '×0,8' },
    { ring: 3, name: 'Hoang dã', from: 320, hp: '×1,7', dmg: '×1,4', loot: '×1,7', density: '×1,2' },
    { ring: 4, name: 'Vùng nguy', from: 640, hp: '×2,2', dmg: '×1,9', loot: '×2,2', density: '×1,6' },
  ];

  const NAV_GROUPS = [
    { id: 'lore', label: '1. Thế giới & cốt truyện', type: 'editorial', sections: ['cot-truyen', 'an-van', 'phe-phai', 'roadmap'] },
    { id: 'creatures', label: '2. Sinh vật & nhân vật', type: 'catalog', group1: 'Sinh vật & nhân vật', subs: ['Động vật', 'Quái chương 1', 'Boss', 'NPC', 'Nhân vật'] },
    { id: 'nature', label: '3. Thực vật & địa hình', type: 'catalog', group1: 'Thực vật & địa hình', subs: ['TNTN', 'Địa hình nước', 'Nền chương 1'] },
    { id: 'materials', label: '4. Nguyên liệu & vật phẩm', type: 'catalog', group1: 'Nguyên liệu & vật phẩm', subs: ['Nguyên liệu thô', 'Nguyên liệu động vật', 'Đã gia công', 'Dùng ngay', 'Bản vẽ'] },
    { id: 'gear', label: '5. Trang bị & dụng cụ', type: 'catalog', group1: 'Trang bị & dụng cụ', subs: ['Vũ khí & công cụ', 'Đồ mặc'] },
    { id: 'structures', label: '6. Công trình & nội thất', type: 'catalog', group1: 'Công trình & nội thất', subs: ['Nhà ở', 'Nội thất & trạm', 'Bến Lau (props làng)', 'Hội đồng (props)', 'Vườn (props)', 'Props'] },
    { id: 'landmarks', label: '7. Địa danh & bản đồ', type: 'catalog', group1: 'Địa danh & bản đồ', subs: ['Địa danh chương 1', 'Đền (props)', 'Tàn tích (props)', 'Thung lũng (props)', 'Cột (props)', 'Đèn hiệu', 'Hồ (FX)', 'Dấu vết thợ săn'] },
    { id: 'magic', label: '8. Phép & hiệu ứng', type: 'catalog', group1: 'Phép & hiệu ứng', subs: ['Ấn / seal', 'Rune', 'Phép Ấn Văn', 'FX phép Ấn Văn', 'FX môi trường'] },
    { id: 'quests', label: '9. Nhiệm vụ & tiến trình', type: 'quests' },
    { id: 'guides', label: '10. Hướng dẫn & điều khiển', type: 'editorial', sections: ['huong-dan-khoi-dau', 'hanh-trinh', 'lanh-dia', 'ngay-dem', 'dieu-khien', 'che-do-test'] },
    { id: 'other', label: '11. Khác / chưa phân loại', type: 'catalog', group1: 'Khác / chưa phân loại', subs: ['Khác / không nhóm'] },
  ];

  const normalize = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  function loadDiscovery() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { version: 1, entries: {} };
      const j = JSON.parse(raw);
      if (j?.version !== 1 || typeof j.entries !== 'object' || !j.entries) return { version: 1, entries: {} };
      return j;
    } catch {
      return { version: 1, entries: {} };
    }
  }
  function saveDiscovery(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
  }
  function stateOf(s, id) {
    return s.entries[id]?.state ?? 'unknown';
  }
  function recordDiscovery(s, id, to, now = Date.now()) {
    const cur = s.entries[id];
    const next = cur && RANK[cur.state] >= RANK[to] ? cur.state : to;
    const updated = {
      version: 1,
      entries: { ...s.entries, [id]: { state: next, first: cur?.first ?? now, count: (cur?.count ?? 0) + 1 } },
    };
    saveDiscovery(updated);
    return updated;
  }
  function calcProgress(s, ids) {
    let seen = 0, known = 0;
    for (const id of ids) {
      const st = stateOf(s, id);
      if (st === 'seen') seen++;
      else if (st === 'known') known++;
    }
    const total = ids.length;
    return { total, seen, known, percent: total === 0 ? 0 : Math.floor(((known + seen * 0.5) / total) * 100) };
  }

  window.forestCodex = {
    STORAGE_KEY,
    load: loadDiscovery,
    save: saveDiscovery,
    stateOf,
    record: recordDiscovery,
    progress: calcProgress,
  };

  async function init() {
    const appMain = document.getElementById('enc-main');
    const sidebar = document.getElementById('enc-sidebar');
    const mobileChips = document.getElementById('enc-mobile-chips');
    const previewPanel = document.getElementById('enc-preview');
    const shell = document.getElementById('enc-shell');

    let catalogData, codexData, assetsData;
    try {
      const [r1, r2, r3] = await Promise.all([
        fetch('/forest-catalog.json', { cache: 'no-cache' }),
        fetch('/chapter-codex.json', { cache: 'no-cache' }),
        fetch('/assets-catalog.json', { cache: 'no-cache' }),
      ]);
      if (!r1.ok || !r2.ok || !r3.ok) throw new Error('HTTP error');
      [catalogData, codexData, assetsData] = await Promise.all([r1.json(), r2.json(), r3.json()]);
    } catch (err) {
      appMain.replaceChildren(el('div', 'enc-empty', ''));
      const box = appMain.firstChild;
      box.append(el('h2', '', 'Không tải được dữ liệu Bách khoa'), el('p', '', `Mã lỗi: ${err.message}`));
      const retry = el('button', 'enc-btn-ghost', 'Thử lại');
      retry.onclick = () => location.reload();
      box.append(retry);
      return;
    }

    const assetById = new Map(assetsData.assets.map((a) => [a.id, a]));
    const catalogImages=new Map(catalogData.entries.map(e=>[e.id,e.image]));for(const asset of assetsData.assets)for(const id of asset.catalogIds||[])if(asset.icon===catalogImages.get(id))assetById.set(id,asset);
    const stations = catalogData.stations || {};
    const stationName = (id) => stations[id] || id;

    const items = [];
    const byId = new Map();

    const kindToGroup1 = {
      animal: 'Sinh vật & nhân vật',
      nature: 'Thực vật & địa hình',
      terrain: 'Thực vật & địa hình',
      raw: 'Nguyên liệu & vật phẩm',
      animal_material: 'Nguyên liệu & vật phẩm',
      processed: 'Nguyên liệu & vật phẩm',
      consumable: 'Nguyên liệu & vật phẩm',
      tool: 'Trang bị & dụng cụ',
      armor: 'Trang bị & dụng cụ',
      house: 'Công trình & nội thất',
      furniture: 'Công trình & nội thất',
    };
    const kindToGroup2 = {
      nature: 'TNTN', terrain: 'Địa hình nước', animal: 'Động vật',
      animal_material: 'Nguyên liệu động vật', raw: 'Nguyên liệu thô',
      consumable: 'Dùng ngay', processed: 'Đã gia công',
      tool: 'Vũ khí & công cụ', armor: 'Đồ mặc', house: 'Nhà ở', furniture: 'Nội thất & trạm',
    };

    for (const e of catalogData.entries) {
      const asset = assetById.get(e.id) || null;
      const item = {
        ...e,
        sourceType: 'catalog',
        group1: kindToGroup1[e.kind] || 'Khác / chưa phân loại',
        group2: kindToGroup2[e.kind] || e.group,
        asset,
        image: e.image || asset?.icon,
        hint: e.habitat ? `Thường gặp tại: ${e.habitat}` : e.finding || (e.recipe ? `Chế tạo tại ${stationName(e.recipe.station)}` : 'Khám phá Rừng Khởi Nguyên để mở khoá.'),
      };
      items.push(item);
      byId.set(item.id, item);
    }

    for (const [key, c] of Object.entries(codexData.creatures || {})) {
      const id = c.art || `creature_${key}`;
      const asset = assetById.get(id) || null;
      const item = {
        id, name: c.name, kind: 'creature', group: 'Quái chương 1',
        group1: 'Sinh vật & nhân vật', group2: 'Quái chương 1',
        status: 'runtime', hp: c.hp, attack: c.damage, speed: c.speed,
        description: `Sinh vật Chương 1 (${c.hp} máu, ${c.damage} sát thương).`,
        habitat: 'Rừng Khởi Nguyên', image: asset?.icon || codexData.art?.[id]?.icon || '',
        asset, sourceType: 'codex', hint: 'Gặp trong Chương 1: Rừng Khởi Nguyên.',
      };
      if (!byId.has(id)) { items.push(item); byId.set(id, item); }
    }
    for (const [key, b] of Object.entries(codexData.bosses || {})) {
      const id = b.art || `boss_${key}`;
      const asset = assetById.get(id) || null;
      const item = {
        id, name: b.name, kind: 'boss', group: 'Boss',
        group1: 'Sinh vật & nhân vật', group2: 'Boss',
        status: 'runtime', hp: b.hp, attack: b.damage, size: b.size,
        habitat: `Toạ độ (${b.x}, ${b.z})`,
        description: `Boss Chương 1 tại (${b.x}, ${b.z}) · ${b.hp} máu · ${b.damage} sát thương.`,
        image: asset?.icon || codexData.art?.[id]?.icon || '',
        asset, sourceType: 'codex', hint: `Chạm trán tại vùng (${b.x}, ${b.z}).`,
      };
      if (!byId.has(id)) { items.push(item); byId.set(id, item); }
    }

    for (const [key, r] of Object.entries(codexData.runes || {})) {
      const id = `rune_stone_${key}`;
      const asset = assetById.get(id) || null;
      const item = {
        id, name: `Ấn ${r.name}`, kind: 'rune', group: 'Ấn Văn',
        group1: 'Phép & hiệu ứng', group2: 'Rune',
        status: 'runtime', glyph: r.glyph, color: r.color,
        description: `Ấn Văn nguyên tố ${r.name} (ký hiệu ${r.glyph}).`,
        image: asset?.icon || `/openworld-art/v40/${id}.png`,
        asset, sourceType: 'codex', hint: 'Học Ấn Văn tại các di tích Chương 1.',
      };
      if (!byId.has(id)) { items.push(item); byId.set(id, item); }
    }
    for (const [key, sp] of Object.entries(codexData.spells || {})) {
      const id = `seal_${key}`;
      const asset = assetById.get(id) || null;
      const item = {
        id, name: sp.name, kind: 'spell', group: 'Phép Ấn Văn',
        group1: 'Phép & hiệu ứng', group2: 'Phép Ấn Văn',
        status: 'runtime', runes: sp.runes, cost: sp.cost, cooldown: sp.cooldown,
        duration: sp.duration, range: sp.range,
        description: sp.description,
        image: asset?.icon || `/openworld-art/v40/${id}.png`,
        asset, sourceType: 'codex', hint: 'Ghép 2 Ấn Văn tại Bàn Khắc Ấn.',
      };
      if (!byId.has(id)) { items.push(item); byId.set(id, item); }
    }

    for (const site of codexData.sites || []) {
      const id = site.code;
      const item = {
        id, name: `${site.code} · ${site.name}`, kind: 'landmark', group: 'Địa danh chương 1',
        group1: 'Địa danh & bản đồ', group2: 'Địa danh chương 1',
        status: 'runtime', x: site.x, z: site.z, areaRadius: site.areaRadius,
        habitat: `(${site.x}, ${site.z})`,
        description: site.hint,
        siteSources: site.sources || [],
        image: site.image || '', asset: null, sourceType: 'codex',
        hint: `Toạ độ (${site.x}, ${site.z}) · ${site.hint}`,
      };
      if (!byId.has(id)) { items.push(item); byId.set(id, item); }
    }

    for (const a of assetsData.assets) {
      if (byId.has(a.id)) continue;
      const item = {
        id: a.id,
        name: a.name || a.id.replace(/[-_]+/g, ' '),
        kind: 'asset_only',
        group: a.group2,
        group1: a.group1,
        group2: a.group2,
        status: a.inCodex ? 'runtime' : 'asset',
        description: `Tài sản hình ảnh (${a.size || '-'}) thuộc nhóm ${a.group2}.`,
        image: a.icon || a.world || '',
        asset: a,
        sourceType: 'asset',
        hint: 'Tài sản đồ hoạ trong /openworld-art/.',
      };
      items.push(item);
      byId.set(item.id, item);
    }

    let designerMode = localStorage.getItem(MODE_KEY) === 'designer';
    let discovery = loadDiscovery();
    let activeNav = 'creatures';
    let activeSub = '';
    let searchQuery = '';
    let filters = { status: '', habitat: '', activity: '', rarity: '', station: '', discoveredOnly: false };
    let sortBy = 'relevance';
    let viewMode = 'grid';
    let selectedId = null;
    let libFilter = { chip: '', search: '', sortCol: 'id', sortAsc: true, selectedAssetId: assetsData.assets[0]?.id || '' };
    let sugIndex = -1;

    const searchInput = document.getElementById('global-search');
    const searchClear = document.getElementById('global-search-clear');
    const sugBox = document.getElementById('search-suggestions');
    const progressWrap = document.getElementById('discovery-progress');
    const modePlayerBtn = document.getElementById('mode-player');
    const modeDesignerBtn = document.getElementById('mode-designer');
    const designerBanner = document.getElementById('designer-banner');
    const editorialHost = document.getElementById('editorial-sections');
    const allEditorial = [...editorialHost.querySelectorAll('.chapter, .codex-section')];
    const dialog = document.getElementById('detail-dialog');
    const mobileBar = document.getElementById('enc-mobile-bar');

    function isUnlocked(item) {
      if (designerMode) return true;
      return stateOf(discovery, item.id) !== 'unknown';
    }
    function itemStateLabel(item) {
      if (!designerMode && stateOf(discovery, item.id) === 'unknown') return { text: 'Chưa khám phá', cls: 'dot-unknown', badge: '' };
      if (item.status === 'runtime') return { text: 'Đã nối vào game', cls: 'dot-ok', badge: 'ok' };
      if (item.status === 'design') return { text: 'Thiết kế', cls: 'dot-warn', badge: 'warn' };
      return { text: 'Có ảnh', cls: 'dot-warn', badge: 'warn' };
    }

    function updateHeaderState() {
      modePlayerBtn.setAttribute('aria-pressed', String(!designerMode));
      modeDesignerBtn.setAttribute('aria-pressed', String(designerMode));
      designerBanner.hidden = !designerMode;
      progressWrap.hidden = designerMode;
      if (!designerMode) {
        const trackIds = items.filter((i) => i.sourceType === 'catalog').map((i) => i.id);
        const p = calcProgress(discovery, trackIds);
        document.getElementById('progress-text').textContent = `Đã khám phá ${p.known + p.seen} / ${p.total} · ${p.percent}%`;
        document.getElementById('progress-fill').style.width = `${p.percent}%`;
      }
    }

    function renderSidebar() {
      sidebar.replaceChildren();
      sidebar.append(el('div', 'enc-sidebar-title', 'MỤC LỤC BÁCH KHOA'), el('span', 'enc-micro', 'Chọn nhóm để lọc danh mục'));
      mobileChips.replaceChildren();

      for (const g of NAV_GROUPS) {
        const groupItems = g.type === 'catalog'
          ? items.filter((i) => i.group1 === g.group1 && (designerMode || i.sourceType !== 'asset'))
          : [];
        const wrap = el('div', 'enc-nav-group');
        const btn = el('button', 'enc-nav-btn');
        btn.type = 'button';
        btn.setAttribute('aria-current', String(activeNav === g.id && !activeSub));
        btn.append(el('span', '', g.label));
        if (g.type === 'catalog') btn.append(el('span', 'enc-nav-count', String(groupItems.length)));
        btn.onclick = () => {
          activeNav = g.id;
          activeSub = '';
          renderAll();
        };
        wrap.append(btn);

        const mChip = el('button', '', g.label.replace(/^\d+\.\s*/, ''));
        mChip.type = 'button';
        mChip.setAttribute('aria-current', String(activeNav === g.id));
        mChip.onclick = () => { activeNav = g.id; activeSub = ''; renderAll(); };
        mobileChips.append(mChip);

        if (g.type === 'catalog' && !designerMode && groupItems.length) {
          const p = calcProgress(discovery, groupItems.map((i) => i.id));
          const bar = el('div', 'enc-nav-mini-bar');
          const fill = el('div', 'enc-nav-mini-fill');
          fill.style.width = `${p.percent}%`;
          bar.append(fill);
          wrap.append(bar);
        }

        if (g.subs && activeNav === g.id) {
          const subList = el('div', 'enc-sub-list');
          for (const sub of g.subs) {
            const subCount = groupItems.filter((i) => i.group2 === sub).length;
            if (!subCount && !designerMode) continue;
            const sBtn = el('button', 'enc-sub-btn');
            sBtn.type = 'button';
            sBtn.setAttribute('aria-current', String(activeSub === sub));
            sBtn.append(el('span', '', sub), el('span', '', String(subCount)));
            sBtn.onclick = () => { activeNav = g.id; activeSub = sub; renderAll(); };
            subList.append(sBtn);
          }
          wrap.append(subList);
        }
        sidebar.append(wrap);
      }

      if (designerMode) {
        const libBtn = el('button', 'enc-nav-btn enc-designer-nav-btn');
        libBtn.type = 'button';
        libBtn.setAttribute('aria-current', String(activeNav === 'designer-library'));
        libBtn.append(el('span', '', '⚙ Thư viện hình ảnh'), el('span', 'enc-nav-count', String(assetsData.stats.total)));
        libBtn.onclick = () => { activeNav = 'designer-library'; activeSub = ''; renderAll(); };
        sidebar.append(libBtn);

        const fnBtn = el('button', 'enc-nav-btn enc-designer-nav-btn');
        fnBtn.type = 'button';
        fnBtn.setAttribute('aria-current', String(activeNav === 'designer-functions'));
        fnBtn.append(el('span', '', '⚙ Chức năng (F-01..18)'), el('span', 'enc-nav-count', '18'));
        fnBtn.onclick = () => { activeNav = 'designer-functions'; activeSub = ''; renderAll(); };
        sidebar.append(fnBtn);
      }
    }

    function getFilteredItems() {
      const nav = NAV_GROUPS.find((g) => g.id === activeNav);
      let pool = items;
      if (!designerMode) pool = pool.filter((i) => i.sourceType !== 'asset');
      if (!searchQuery && nav?.type === 'catalog') {
        pool = pool.filter((i) => i.group1 === nav.group1 && (!activeSub || i.group2 === activeSub));
      }
      const words = normalize(searchQuery).split(/[^a-z0-9]+/).filter(Boolean);

      const filtered = pool.filter((e) => {
        if (filters.status && e.status !== filters.status) return false;
        if (filters.habitat && !normalize(e.habitat || '').includes(normalize(filters.habitat))) return false;
        if (filters.activity && !normalize(e.activity || '').includes(normalize(filters.activity))) return false;
        if (filters.rarity && e.rarity !== filters.rarity) return false;
        if (filters.station && e.recipe?.station !== filters.station) return false;
        if (filters.discoveredOnly && !designerMode && stateOf(discovery, e.id) === 'unknown') return false;
        if (words.length) {
          const unlocked = isUnlocked(e);
          const hay = unlocked
            ? [
                e.name, e.description, e.group, e.group1, e.group2, e.habitat || '', e.tool || '', e.finding || '',
                ...(e.drops || []).map((d) => byId.get(d.id)?.name ?? d.id),
                ...(e.sources || []).map((id) => byId.get(id)?.name ?? id),
                ...(designerMode ? [e.id, e.image, e.asset?.world || ''] : []),
              ].join(' ')
            : [e.group, e.group1, e.group2, e.hint || ''].join(' ');
          const normHay = normalize(hay);
          if (!words.every((w) => normHay.includes(w))) return false;
        }
        return true;
      });

      if (sortBy === 'az') filtered.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      else if (sortBy === 'rarity') filtered.sort((a, b) => (a.rarity || 'zzz').localeCompare(b.rarity || 'zzz', 'vi'));
      else if (sortBy === 'missing-art') {
        filtered.sort((a, b) => (a.asset?.evalArt === 'Đủ icon+world+normal' ? 1 : 0) - (b.asset?.evalArt === 'Đủ icon+world+normal' ? 1 : 0));
      }
      return filtered;
    }

    function renderCatalogView() {
      appMain.replaceChildren();
      editorialHost.hidden = true;
      const nav = NAV_GROUPS.find((g) => g.id === activeNav);
      const filtered = getFilteredItems();

      const bc = el('div', 'enc-breadcrumb');
      bc.append(el('span', '', 'Bách khoa'), el('span', '', '›'));
      if (searchQuery) {
        bc.append(el('strong', '', `Tìm kiếm: "${searchQuery}"`));
      } else {
        bc.append(el('strong', '', nav?.label.replace(/^\d+\.\s*/, '') || 'Tất cả'));
        if (activeSub) bc.append(el('span', '', '›'), el('strong', '', activeSub));
      }
      bc.append(el('span', '', `· ${filtered.length} mục`));
      appMain.append(bc);

      const fBar = el('div', 'enc-filter-bar');
      const mkSelect = (label, key, opts) => {
        const sel = el('select');
        sel.setAttribute('aria-label', label);
        const def = el('option', '', label);
        def.value = '';
        sel.append(def);
        for (const [val, txt] of opts) {
          const opt = el('option', '', txt);
          opt.value = val;
          if (filters[key] === val) opt.selected = true;
          sel.append(opt);
        }
        sel.onchange = () => { filters[key] = sel.value; renderCatalogView(); };
        return sel;
      };
      fBar.append(
        mkSelect('Trạng thái', 'status', [['runtime', 'Đã nối vào game'], ['design', 'Bản thiết kế'], ...(designerMode ? [['asset', 'Chỉ có ảnh']] : [])]),
        mkSelect('Hoạt động', 'activity', [['Ngày', 'Ngày'], ['Đêm', 'Đêm'], ['Sáng sớm', 'Sáng sớm'], ['Chiều', 'Chiều'], ['hang', 'Trong hang']]),
        mkSelect('Độ hiếm', 'rarity', [...new Set(items.map((i) => i.rarity).filter(Boolean))].map((r) => [r, r])),
        mkSelect('Trạm', 'station', Object.entries(stations)),
      );
      if (!designerMode) {
        const discLbl = el('label', 'enc-filter-pill');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = filters.discoveredOnly;
        cb.onchange = () => { filters.discoveredOnly = cb.checked; renderCatalogView(); };
        discLbl.append(cb, el('span', '', 'Chỉ đã gặp'));
        fBar.append(discLbl);
      }

      const sortSel = el('select');
      sortSel.setAttribute('aria-label', 'Sắp xếp');
      for (const [v, t] of [['relevance', 'Sắp xếp: Mặc định'], ['az', 'A → Z'], ['rarity', 'Độ hiếm'], ...(designerMode ? [['missing-art', 'Thiếu lớp ảnh trước']] : [])]) {
        const o = el('option', '', t);
        o.value = v;
        if (sortBy === v) o.selected = true;
        sortSel.append(o);
      }
      sortSel.onchange = () => { sortBy = sortSel.value; renderCatalogView(); };
      fBar.append(sortSel);

      const vToggle = el('div', 'enc-view-toggle');
      const gBtn = el('button', '', '⊞'); gBtn.type = 'button'; gBtn.title = 'Dạng lưới'; gBtn.setAttribute('aria-pressed', String(viewMode === 'grid'));
      const lBtn = el('button', '', '☰'); lBtn.type = 'button'; lBtn.title = 'Dạng danh sách'; lBtn.setAttribute('aria-pressed', String(viewMode === 'list'));
      gBtn.onclick = () => { viewMode = 'grid'; renderCatalogView(); };
      lBtn.onclick = () => { viewMode = 'list'; renderCatalogView(); };
      vToggle.append(gBtn, lBtn);
      fBar.append(vToggle);
      appMain.append(fBar, el('span', 'enc-micro', 'Lọc theo trạng thái, hoạt động, độ hiếm hoặc trạm chế tạo'));

      const activeChips = Object.entries(filters).filter(([, v]) => Boolean(v));
      if (activeChips.length || searchQuery) {
        const chipsRow = el('div', 'enc-active-chips');
        if (searchQuery) {
          const c = el('span', 'enc-chip', `Từ khoá: ${searchQuery}`);
          const x = el('button', '', '✕'); x.type = 'button'; x.onclick = () => { searchQuery = ''; searchInput.value = ''; renderAll(); };
          c.append(x); chipsRow.append(c);
        }
        for (const [k, v] of activeChips) {
          const c = el('span', 'enc-chip', `${k}: ${v === true ? 'Có' : v}`);
          const x = el('button', '', '✕'); x.type = 'button'; x.onclick = () => { filters[k] = k === 'discoveredOnly' ? false : ''; renderCatalogView(); };
          c.append(x); chipsRow.append(c);
        }
        const clr = el('button', 'enc-clear-filters', 'Xoá tất cả bộ lọc');
        clr.type = 'button';
        clr.onclick = () => {
          searchQuery = ''; searchInput.value = '';
          filters = { status: '', habitat: '', activity: '', rarity: '', station: '', discoveredOnly: false };
          renderAll();
        };
        chipsRow.append(clr);
        appMain.append(chipsRow);
      }

      if (!filtered.length) {
        const empty = el('div', 'enc-empty');
        empty.append(el('p', '', 'Không có mục phù hợp. Bỏ bớt bộ lọc hoặc đổi từ khoá.'));
        const clr = el('button', 'enc-clear-filters', 'Xoá tất cả bộ lọc');
        clr.onclick = () => {
          searchQuery = ''; searchInput.value = '';
          filters = { status: '', habitat: '', activity: '', rarity: '', station: '', discoveredOnly: false };
          renderAll();
        };
        empty.append(clr);
        appMain.append(empty);
        renderPreview(null);
        return;
      }

      if (!selectedId || !filtered.some((i) => i.id === selectedId)) {
        selectedId = filtered[0].id;
      }

      if (viewMode === 'grid') {
        const grid = el('div', 'enc-grid');
        for (const e of filtered) {
          const unlocked = isUnlocked(e);
          const st = itemStateLabel(e);
          const card = el('button', `enc-card${e.id === selectedId ? ' selected' : ''}${unlocked ? '' : ' is-locked'}`);
          card.type = 'button';
          const dot = el('span', `enc-status-dot ${st.cls}`);
          dot.setAttribute('aria-label', st.text);
          dot.title = st.text;
          const imgWrap = el('div', 'enc-card-img-wrap');
          if (e.image) {
            const img = document.createElement('img');
            img.src = e.image;
            img.alt = unlocked ? e.name : 'Chưa khám phá';
            img.loading = 'lazy';
            imgWrap.append(img);
          }
          card.append(
            dot,
            imgWrap,
            el('span', 'enc-card-group', e.group2),
            el('strong', 'enc-card-title', unlocked ? e.name : '???'),
            el('small', 'enc-card-sub', unlocked ? (e.habitat || (e.recipe ? stationName(e.recipe.station) : e.uses || e.description)) : e.hint),
          );
          card.onclick = () => {
            selectedId = e.id;
            grid.querySelectorAll('.enc-card').forEach((n) => n.classList.remove('selected'));
            card.classList.add('selected');
            renderPreview(e, filtered);
            if (window.innerWidth <= 1100) openDetail(e.id, filtered);
          };
          card.ondblclick = () => openDetail(e.id, filtered);
          grid.append(card);
        }
        appMain.append(grid);
      } else {
        const wrap = el('div', 'enc-list-wrap');
        const tbl = el('table', 'enc-list-table');
        tbl.innerHTML = '<thead><tr><th>Ảnh</th><th>Tên</th><th>Loại</th><th>Nơi gặp / Nguồn</th><th>Trạng thái</th></tr></thead>';
        const tb = document.createElement('tbody');
        for (const e of filtered) {
          const unlocked = isUnlocked(e);
          const st = itemStateLabel(e);
          const tr = document.createElement('tr');
          if (!unlocked) tr.className = 'is-locked';
          const tdImg = document.createElement('td');
          if (e.image) {
            const img = document.createElement('img');
            img.src = e.image; img.alt = unlocked ? e.name : 'Chưa khám phá'; img.loading = 'lazy';
            tdImg.append(img);
          }
          tr.append(
            tdImg,
            el('td', '', unlocked ? e.name : '???'),
            el('td', '', e.group2),
            el('td', '', unlocked ? (e.habitat || (e.recipe ? stationName(e.recipe.station) : '-')) : '-'),
            el('td', '', st.text),
          );
          tr.onclick = () => { selectedId = e.id; renderPreview(e, filtered); openDetail(e.id, filtered); };
          tb.append(tr);
        }
        tbl.append(tb);
        wrap.append(tbl);
        appMain.append(wrap);
      }

      renderPreview(byId.get(selectedId) || filtered[0], filtered);
    }

    function renderPreview(e, currentList = []) {
      if (!e || activeNav === 'designer-library' || activeNav === 'designer-functions' || (!searchQuery && NAV_GROUPS.find((g) => g.id === activeNav)?.type !== 'catalog')) {
        shell.classList.add('no-preview');
        previewPanel.hidden = true;
        return;
      }
      shell.classList.remove('no-preview');
      previewPanel.hidden = false;
      previewPanel.replaceChildren();

      const unlocked = isUnlocked(e);
      previewPanel.classList.toggle('is-locked', !unlocked);
      const st = itemStateLabel(e);

      const imgBox = el('div', 'enc-preview-img');
      if (e.image) {
        const img = document.createElement('img');
        img.src = e.image; img.alt = unlocked ? e.name : 'Chưa khám phá';
        imgBox.append(img);
      }
      previewPanel.append(
        imgBox,
        el('div', 'enc-card-group', `${e.group1} / ${e.group2}`),
        el('h3', '', unlocked ? e.name : '???'),
      );

      const badges = el('div', 'enc-badges-row');
      badges.append(el('span', `enc-badge ${st.badge}`, st.text));
      if (designerMode && stateOf(discovery, e.id) === 'unknown') {
        badges.append(el('span', 'enc-badge warn', 'Đang ẩn với người chơi'));
      }
      if (unlocked && e.activity) badges.append(el('span', 'enc-badge', e.activity));
      previewPanel.append(badges);

      if (unlocked) {
        const kv = el('dl', 'enc-kv');
        const addKv = (k, v) => { if (v !== undefined && v !== '') kv.append(el('dt', '', k), el('dd', '', String(v))); };
        addKv('Máu', e.hp);
        addKv('Sát thương', e.attack);
        addKv('Tốc độ', e.speed);
        addKv('Giáp', e.defense);
        addKv('Độ bền', e.durability);
        addKv('Chồng tối đa', e.stack);
        addKv('Môi trường', e.habitat);
        previewPanel.append(kv);
        if (e.drops?.length) {
          previewPanel.append(el('div', 'enc-card-group', 'Rơi ra: ' + e.drops.map((d) => byId.get(d.id)?.name ?? d.id).join(', ')));
        }
      } else {
        previewPanel.append(el('p', 'enc-card-sub', `Gợi ý: ${e.hint}`));
      }

      const openBtn = el('button', 'enc-open-full-btn', 'Mở trang đầy đủ →');
      openBtn.type = 'button';
      openBtn.onclick = () => openDetail(e.id, currentList);
      previewPanel.append(openBtn, el('span', 'enc-micro', 'Nhấn đúp thẻ hoặc Enter để mở chi tiết'));
    }

    function openDetail(id, list = items) {
      const e = byId.get(id);
      if (!e) return;
      const unlocked = isUnlocked(e);
      const idx = list.findIndex((x) => x.id === id);
      location.hash = `#/muc/${encodeURIComponent(id)}`;

      dialog.replaceChildren();
      const top = el('div', 'enc-dialog-top');
      const navBtns = el('div', 'enc-dialog-nav');
      const prevBtn = el('button', 'enc-btn-ghost', '← Trước');
      prevBtn.disabled = idx <= 0;
      prevBtn.onclick = () => { if (idx > 0) openDetail(list[idx - 1].id, list); };
      const nextBtn = el('button', 'enc-btn-ghost', 'Sau →');
      nextBtn.disabled = idx < 0 || idx >= list.length - 1;
      nextBtn.onclick = () => { if (idx >= 0 && idx < list.length - 1) openDetail(list[idx + 1].id, list); };
      navBtns.append(prevBtn, nextBtn);

      const closeBtn = el('button', 'enc-btn-ghost', 'Đóng (Esc) ×');
      closeBtn.onclick = () => dialog.close();
      top.append(el('span', 'enc-card-group', `${e.group1} › ${e.group2}`), navBtns, closeBtn);
      dialog.append(top);

      const body = el('div', 'enc-dialog-body');
      const leftCol = el('div');

      let layer = 'icon';
      let showPivot = true;
      const vBox = el('div', `enc-viewer-box${unlocked ? '' : ' is-locked'}`);
      const vImg = document.createElement('img');
      const updateViewerImg = () => {
        if (layer === 'world' && e.asset?.world) vImg.src = e.asset.world;
        else if (layer === 'normal' && e.asset?.normal) vImg.src = e.image.replace('.png', '-normal.png');
        else if (layer === 'glow' && e.asset?.glow) vImg.src = e.image.replace('.png', '-glow.png');
        else vImg.src = e.image;
      };
      updateViewerImg();
      vImg.alt = unlocked ? e.name : 'Chưa khám phá';
      const pivot = el('span', 'enc-pivot-cross', '+');
      pivot.hidden = !showPivot;
      vBox.append(vImg, pivot);
      leftCol.append(vBox);

      const ctrls = el('div', 'enc-viewer-controls');
      const mkLayerBtn = (key, label, enabled) => {
        const b = el('button', '', label);
        b.type = 'button';
        b.disabled = !enabled;
        b.setAttribute('aria-pressed', String(layer === key));
        b.onclick = () => {
          layer = key;
          ctrls.querySelectorAll('[data-layer]').forEach((n) => n.setAttribute('aria-pressed', String(n.dataset.layer === key)));
          updateViewerImg();
        };
        b.dataset.layer = key;
        return b;
      };
      ctrls.append(
        mkLayerBtn('icon', 'Icon', Boolean(e.image)),
        mkLayerBtn('world', 'World', Boolean(e.asset?.world)),
        mkLayerBtn('normal', 'Normal', Boolean(e.asset?.normal)),
        mkLayerBtn('glow', 'Glow', Boolean(e.asset?.glow)),
      );
      const pivBtn = el('button', '', '+ Pivot');
      pivBtn.type = 'button';
      pivBtn.setAttribute('aria-pressed', 'true');
      pivBtn.onclick = () => { showPivot = !showPivot; pivot.hidden = !showPivot; pivBtn.setAttribute('aria-pressed', String(showPivot)); };
      ctrls.append(pivBtn);
      leftCol.append(ctrls, el('span', 'enc-micro', 'Chọn lớp ảnh và điểm chân (pivot)'));

      if (designerMode && e.kind === 'landmark') {
        const scene = el('div', 'enc-asset-card');
        scene.append(el('h4', '', 'CẢNH TRONG GAME'));
        scene.append(el('p', 'enc-micro', 'Ảnh phía trên là minh họa. Mở cảnh hiện hành để đối chiếu hình khối, họa tiết và ánh sáng; phiên xem riêng không ghi vào ba bản lưu.'));
        const links = el('div', 'enc-viewer-controls');
        for (const [hour, label] of [[12, 'Xem cảnh ban ngày'], [21, 'Xem cảnh ban đêm']]) {
          const link = el('a', 'enc-btn-ghost', label);
          link.href = '/adventure.html?preview=1&debug=1&review=map&site=' + encodeURIComponent(e.id) + '&hour=' + hour;
          link.target = '_blank'; link.rel = 'noopener';
          links.append(link);
        }
        scene.append(links); leftCol.append(scene);
      }

      if (designerMode) {
        const card = el('div', 'enc-asset-card');
        card.append(el('h4', '', 'THẺ TÀI SẢN (NHÀ THIẾT KẾ)'));
        const a = e.asset;
        card.innerHTML += `
          <div>ID: <strong>${e.id}</strong></div>
          <div>Icon: ${a?.icon || e.image || '-'}</div>
          <div>World: ${a?.world || '-'}</div>
          <div>Normal / Glow: ${a?.normal ? 'có' : '-'} / ${a?.glow ? 'có' : '-'}</div>
          <div>Kích thước: ${a?.size || '-'}</div>
          <div>Bảng khung: ${a?.sheet || '-'}</div>
          <div>Dùng trong mã: ${a ? `${a.codeRefs} tệp (${a.functions.join(', ') || '-'})` : '-'}</div>
          <div>Vòng đời: <strong>${a?.lifecycle || e.status}</strong></div>
        `;
        leftCol.append(card);
      }

      const rightCol = el('div');
      const st = itemStateLabel(e);
      rightCol.append(
        el('div', 'enc-card-group', `${e.group2}${designerMode ? ` · ${e.id}` : ''}`),
        el('h2', '', unlocked ? e.name : '???'),
      );
      const bRow = el('div', 'enc-badges-row');
      bRow.append(el('span', `enc-badge ${st.badge}`, st.text));
      if (designerMode && stateOf(discovery, e.id) === 'unknown') bRow.append(el('span', 'enc-badge warn', 'Đang ẩn với người chơi'));
      if (unlocked && e.activity) bRow.append(el('span', 'enc-badge', `Hoạt động: ${e.activity}`));
      rightCol.append(bRow);

      if (!unlocked) {
        rightCol.append(
          el('div', 'enc-asset-card', `GỢI Ý MỞ KHOÁ: ${e.hint}`),
          el('p', 'enc-card-sub', '[Khoá] Chỉ số · [Khoá] Rơi ra · [Khoá] Công thức'),
        );
      } else {
        rightCol.append(el('p', '', e.description));
        const tabs = el('div', 'enc-detail-tabs');
        const tabBody = el('div');
        const tabDefs = [
          ['overview', 'Tổng quan'],
          ['stats', 'Chỉ số'],
          ['drops', 'Rơi & Công thức'],
        ];
        let activeTab = 'overview';
        const renderTab = () => {
          tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === activeTab)));
          tabBody.replaceChildren();
          if (activeTab === 'overview') {
            const sc = el('div', 'enc-stat-cards');
            if (e.hp !== undefined) sc.append(mkStat('Máu', e.hp));
            if (e.attack !== undefined) sc.append(mkStat('Sát thương', e.attack));
            if (e.defense !== undefined) sc.append(mkStat('Giáp', e.defense));
            if (e.speed !== undefined) sc.append(mkStat('Tốc độ', e.speed));
            if (e.durability !== undefined) sc.append(mkStat('Độ bền', e.durability));
            if (e.stack !== undefined) sc.append(mkStat('Chồng tối đa', e.stack));
            if (sc.children.length) tabBody.append(sc);
            if (e.habitat) tabBody.append(el('p', '', `Nơi xuất hiện: ${e.habitat}`));
            if (e.respawn) tabBody.append(el('p', '', `Hồi sinh: ${e.respawn}`));
            const relIds = new Set([
              ...(e.drops || []).map((d) => d.id),
              ...(e.sources || []),
              ...Object.keys(e.recipe?.cost || {}),
            ]);
            if (relIds.size) {
              const relWrap = el('div', 'enc-badges-row');
              for (const rid of relIds) {
                const target = byId.get(rid);
                const rb = el('button', 'enc-btn-ghost', target?.name ?? rid);
                rb.type = 'button';
                if (target) rb.onclick = () => openDetail(target.id, list);
                relWrap.append(rb);
              }
              tabBody.append(el('h4', '', 'Liên quan'), relWrap);
            }
          } else if (activeTab === 'stats') {
            const kv = el('dl', 'enc-kv');
            const rows = [
              ['Loại', e.group2], ['Độ hiếm', e.rarity], ['Công cụ', e.tool],
              ['Số nhát', e.hits], ['Cách tìm', e.finding], ['Công dụng', e.uses],
              ['Diện tích', e.footprint], ['Vị trí đặt', e.placement],
            ];
            for (const [k, v] of rows) if (v !== undefined && v !== '') kv.append(el('dt', '', k), el('dd', '', String(v)));
            tabBody.append(kv);
          } else if (activeTab === 'drops') {
            if (e.drops?.length) {
              tabBody.append(el('h4', '', 'Rơi ra'));
              const rWrap = el('div', 'enc-badges-row');
              for (const d of e.drops) {
                const target = byId.get(d.id);
                const rb = el('button', 'enc-btn-ghost', `${target?.name ?? d.id} (${d.min}-${d.max})`);
                rb.type = 'button';
                if (target) rb.onclick = () => openDetail(target.id, list);
                rWrap.append(rb);
              }
              tabBody.append(rWrap);
            }
            if (e.recipe) {
              tabBody.append(el('h4', '', `Công thức (${stationName(e.recipe.station)} · ${e.recipe.seconds}s)`));
              const batch = el('input');
              batch.type = 'number'; batch.min = '1'; batch.max = '99'; batch.value = '1';
              batch.style.cssText = 'width:70px;padding:4px 8px;background:#102521;border-radius:6px;margin-left:8px';
              const lbl = el('label', '', 'Số lượt ghép:');
              lbl.append(batch);
              const costList = el('div', 'enc-badges-row');
              costList.style.marginTop = '10px';
              const updateBatch = () => {
                const n = Math.min(99, Math.max(1, Number(batch.value) || 1));
                costList.replaceChildren();
                for (const [cid, qty] of Object.entries(e.recipe.cost)) {
                  const target = byId.get(cid);
                  const b = el('button', 'enc-btn-ghost', `${qty * n} × ${target?.name ?? cid}`);
                  b.type = 'button';
                  if (target) b.onclick = () => openDetail(target.id, list);
                  costList.append(b);
                }
                costList.append(el('span', 'enc-badge ok', `→ ${e.recipe.count * n} × ${e.name}`));
              };
              batch.oninput = updateBatch;
              updateBatch();
              tabBody.append(lbl, costList);
            }
            if (!e.drops?.length && !e.recipe) tabBody.append(el('p', 'enc-card-sub', 'Không có dữ liệu rơi ra hay công thức chế tạo.'));
          }
        };
        for (const [tid, tlbl] of tabDefs) {
          const tb = el('button', '', tlbl);
          tb.type = 'button';
          tb.dataset.tab = tid;
          tb.onclick = () => { activeTab = tid; renderTab(); };
          tabs.append(tb);
        }
        rightCol.append(tabs, tabBody);
        renderTab();
      }

      if (designerMode) {
        const testRow = el('div', 'enc-viewer-controls');
        testRow.style.marginTop = '16px';
        const bSeen = el('button', '', 'Test: Đánh dấu Đã thấy');
        bSeen.onclick = () => { discovery = recordDiscovery(discovery, e.id, 'seen'); updateHeaderState(); openDetail(e.id, list); };
        const bKnown = el('button', '', 'Test: Đánh dấu Đã nghiên cứu');
        bKnown.onclick = () => { discovery = recordDiscovery(discovery, e.id, 'known'); updateHeaderState(); openDetail(e.id, list); };
        testRow.append(bSeen, bKnown);
        rightCol.append(testRow);
      }

      body.append(leftCol, rightCol);
      dialog.append(body);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    }

    function mkStat(label, val) {
      const box = el('div', 'enc-stat-card');
      box.append(el('small', '', label), el('strong', '', String(val)));
      return box;
    }

    function renderQuestsView() {
      appMain.replaceChildren();
      editorialHost.hidden = true;
      appMain.append(el('h2', '', '9. Nhiệm vụ & Tiến trình (Chương 1)'));

      const ringWrap = el('div', 'enc-list-wrap');
      ringWrap.style.marginBottom = '20px';
      const rTbl = el('table', 'enc-list-table');
      rTbl.innerHTML = '<thead><tr><th>Vòng</th><th>Tên vùng</th><th>Từ khoảng cách</th><th>Máu</th><th>Sát thương</th><th>Rơi</th><th>Mật độ</th></tr></thead>';
      const rTb = document.createElement('tbody');
      for (const r of DIFFICULTY_RINGS) {
        const tr = document.createElement('tr');
        tr.append(el('td', '', String(r.ring)), el('td', '', r.name), el('td', '', String(r.from)), el('td', '', r.hp), el('td', '', r.dmg), el('td', '', r.loot), el('td', '', r.density));
        rTb.append(tr);
      }
      rTbl.append(rTb);
      ringWrap.append(rTbl);
      appMain.append(el('h3', '', '5 Vòng độ khó (difficulty.ts)'), ringWrap);

      const renderQList = (title, list) => {
        appMain.append(el('h3', '', `${title} (${list.length})`));
        const g = el('div', 'enc-grid');
        for (const [i, q] of list.entries()) {
          const card = el('div', 'enc-card');
          card.append(
            el('span', 'enc-card-group', `${q.id} · Đích: ${q.target}`),
            el('strong', 'enc-card-title', `${i + 1}. ${q.title}`),
            el('small', 'enc-card-sub', q.text),
          );
          if (byId.has(q.target)) {
            const btn = el('button', 'enc-btn-ghost', `Xem địa danh ${q.target}`);
            btn.style.marginTop = '8px';
            btn.onclick = () => openDetail(q.target, items);
            card.append(btn);
          }
          g.append(card);
        }
        appMain.append(g);
      };
      renderQList('Nhiệm vụ chính', codexData.main || []);
      renderQList('Nhiệm vụ phụ', codexData.side || []);
      renderPreview(null);
    }

    function renderEditorialView(nav) {
      appMain.replaceChildren();
      renderPreview(null);
      editorialHost.hidden = false;
      const set = new Set(nav.sections);
      for (const sec of allEditorial) sec.hidden = !set.has(sec.id);
    }

    function renderDesignerFunctions() {
      appMain.replaceChildren();
      editorialHost.hidden = true;
      renderPreview(null);
      appMain.append(el('h2', '', 'Danh mục chức năng (F-01 → F-18)'), el('span', 'enc-micro', 'Đối chiếu chức năng với nhóm ảnh và tệp mã nguồn'));
      const wrap = el('div', 'enc-list-wrap');
      const tbl = el('table', 'enc-list-table');
      tbl.innerHTML = '<thead><tr><th>ID</th><th>Chức năng</th><th>Nội dung</th><th>Nhóm ảnh liên quan</th><th>Tệp nguồn (src/openworld/)</th></tr></thead>';
      const tb = document.createElement('tbody');
      for (const f of FUNCTIONS_18) {
        const tr = document.createElement('tr');
        tr.append(el('td', '', f.id), el('td', '', f.name), el('td', '', f.desc), el('td', '', f.groups), el('td', '', f.files));
        tb.append(tr);
      }
      tbl.append(tb);
      wrap.append(tbl);
      appMain.append(wrap);
    }

    function renderDesignerLibrary() {
      appMain.replaceChildren();
      editorialHost.hidden = true;
      renderPreview(null);

      const s = assetsData.stats;
      const topRow = el('div', 'enc-breadcrumb');
      topRow.append(el('strong', '', '⚙ Thư viện hình ảnh cho Nhà thiết kế'), el('span', '', `· ${s.total} tài sản`));
      appMain.append(topRow);

      const statsGrid = el('div', 'enc-lib-stats');
      const statDefs = [
        ['', s.total, 'Tổng tài sản (id)'],
        ['inCatalog', s.inCatalog, 'Có mục catalog'],
        ['full3', s.full3Layers, 'Đủ icon+world+normal'],
        ['single', s.singleImage, 'Chỉ ảnh đơn'],
        ['missing', s.missingWorldOrNormal, 'Thiếu world/normal'],
        ['noEntry', s.noEntry, 'Chưa có mục nào'],
      ];
      for (const [key, val, lbl] of statDefs) {
        const b = el('button', 'enc-lib-stat-btn');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(libFilter.chip === key));
        b.append(el('strong', '', String(val)), el('span', '', lbl));
        b.onclick = () => { libFilter.chip = libFilter.chip === key ? '' : key; renderDesignerLibrary(); };
        statsGrid.append(b);
      }
      appMain.append(statsGrid, el('span', 'enc-micro', 'Nhấp ô thống kê để lọc nhanh bảng tài sản bên dưới'));

      const bar = el('div', 'enc-filter-bar');
      const lSearch = el('input');
      lSearch.type = 'search';
      lSearch.placeholder = 'Tìm id / tên / đường dẫn...';
      lSearch.value = libFilter.search;
      lSearch.style.cssText = 'padding:7px 12px;border-radius:6px;background:#102521;min-width:220px;';
      lSearch.oninput = () => { libFilter.search = lSearch.value; renderDesignerLibrary(); };
      bar.append(lSearch);

      for (const [ck, cl] of [['noCode', 'Không có tham chiếu mã'], ['missing', 'Thiếu world/normal'], ['noEntry', 'Không có mục'], ['single', 'Chỉ ảnh đơn']]) {
        const cb = el('button', 'enc-btn-ghost', cl);
        cb.style.outline = libFilter.chip === ck ? '2px solid #EACB82' : '';
        cb.onclick = () => { libFilter.chip = libFilter.chip === ck ? '' : ck; renderDesignerLibrary(); };
        bar.append(cb);
      }

      const filteredAssets = assetsData.assets.filter((a) => {
        if (libFilter.chip === 'inCatalog' && !a.inCatalog) return false;
        if (libFilter.chip === 'full3' && a.evalArt !== 'Đủ icon+world+normal') return false;
        if (libFilter.chip === 'single' && a.evalArt !== 'Chỉ ảnh đơn') return false;
        if (libFilter.chip === 'missing' && a.evalArt !== 'Có normal, thiếu world' && a.evalArt !== 'Có world, thiếu normal') return false;
        if (libFilter.chip === 'noEntry' && (a.inCatalog || a.inCodex)) return false;
        if (libFilter.chip === 'noCode' && a.codeRefs > 0) return false;
        if (libFilter.search) {
          const q = normalize(libFilter.search);
          if (!normalize(`${a.id} ${a.name} ${a.group2} ${a.icon} ${a.world}`).includes(q)) return false;
        }
        return true;
      });

      const expCsv = el('button', 'enc-btn-ghost', `Xuất CSV (${filteredAssets.length})`);
      expCsv.style.marginLeft = 'auto';
      expCsv.onclick = () => {
        const headers = ['id', 'loại', 'kích thước', 'phiên bản', 'số file', 'icon', 'world', 'normal', 'glow', 'khung/hướng', 'catalog', 'trạng thái', 'tên', 'codex', 'tham chiếu mã', 'đánh giá'];
        const esc = (v) => { const str = String(v ?? ''); return /[",\r\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str; };
        const rows = [headers.map(esc).join(',')];
        for (const r of filteredAssets) {
          rows.push([r.id, r.group2, r.size, r.versions, r.files, r.icon, r.world, r.normal ? 'có' : '', r.glow ? 'có' : '', r.sheet, r.inCatalog ? 'có' : 'KHÔNG', r.catalogStatus, r.name, r.inCodex ? 'có' : '', r.codeRefs, r.evalArt].map(esc).join(','));
        }
        const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'bang-thong-ke-hinh-anh.csv'; a.click();
      };
      const expJson = el('button', 'enc-btn-ghost', 'Xuất JSON');
      expJson.onclick = () => {
        const blob = new Blob([JSON.stringify(filteredAssets, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'assets-filtered.json'; a.click();
      };
      bar.append(expCsv, expJson);
      appMain.append(bar);

      const layout = el('div', 'enc-lib-layout');
      const tWrap = el('div', 'enc-lib-table-wrap');
      const tbl = el('table', 'enc-lib-table');
      tbl.innerHTML = '<thead><tr><th>Ảnh</th><th>ID</th><th>Loại</th><th>Kích thước</th><th>I</th><th>W</th><th>N</th><th>G</th><th>Cat</th><th>Codex</th><th>Mã</th><th>Chức năng</th><th>Đánh giá</th></tr></thead>';
      const tb = document.createElement('tbody');
      for (const a of filteredAssets) {
        const tr = document.createElement('tr');
        const isMissing = a.evalArt.includes('thiếu');
        if (isMissing) tr.classList.add('row-missing');
        if (a.id === libFilter.selectedAssetId) tr.classList.add('selected');
        const tdImg = document.createElement('td');
        if (a.icon || a.world) {
          const img = document.createElement('img'); img.src = a.icon || a.world; img.alt = a.id; img.loading = 'lazy';
          tdImg.append(img);
        }
        tr.append(
          tdImg,
          el('td', '', a.id),
          el('td', '', a.group2),
          el('td', '', a.size || '-'),
          el('td', '', a.icon ? '✓' : '-'),
          el('td', '', a.world ? '✓' : '-'),
          el('td', '', a.normal ? '✓' : '-'),
          el('td', '', a.glow ? '✓' : '-'),
          el('td', '', a.inCatalog ? '✓' : '-'),
          el('td', '', a.inCodex ? '✓' : '-'),
          el('td', '', String(a.codeRefs)),
          el('td', '', a.functions.join(', ') || '-'),
          el('td', '', a.evalArt),
        );
        tr.onclick = () => { libFilter.selectedAssetId = a.id; renderDesignerLibrary(); };
        tb.append(tr);
      }
      tbl.append(tb);
      tWrap.append(tbl);

      const insp = el('aside', 'enc-preview');
      insp.style.position = 'sticky'; insp.style.top = '84px';
      const sel = assetsData.assets.find((a) => a.id === libFilter.selectedAssetId) || filteredAssets[0];
      if (sel) {
        const iBox = el('div', 'enc-preview-img');
        if (sel.icon || sel.world) {
          const img = document.createElement('img'); img.src = sel.icon || sel.world; img.alt = sel.id;
          iBox.append(img);
        }
        insp.append(
          el('div', 'enc-card-group', 'INSPECTOR'),
          iBox,
          el('h3', '', sel.id),
          el('div', 'enc-card-group', `${sel.group2} · ${sel.size || '-'} · ${sel.versions}`),
        );
        const kv = el('dl', 'enc-kv');
        kv.append(
          el('dt', '', 'Icon'), el('dd', '', sel.icon ? 'có' : '-'),
          el('dt', '', 'World'), el('dd', '', sel.world ? 'có' : '- (thiếu)'),
          el('dt', '', 'Normal / Glow'), el('dd', '', `${sel.normal ? 'có' : '-'} / ${sel.glow ? 'có' : '-'}`),
          el('dt', '', 'Catalog'), el('dd', '', sel.inCatalog ? sel.catalogStatus : 'không'),
          el('dt', '', 'Codex'), el('dd', '', sel.inCodex ? 'có' : 'không'),
          el('dt', '', 'Tham chiếu mã'), el('dd', '', `${sel.codeRefs} tệp`),
          el('dt', '', 'Chức năng'), el('dd', '', sel.functions.join(', ') || '-'),
        );
        insp.append(kv);
        const openOrig = el('a', 'enc-btn-ghost', 'Mở ảnh gốc');
        openOrig.href = sel.icon || sel.world || '#';
        openOrig.target = '_blank';
        openOrig.style.cssText = 'display:inline-block;margin-right:8px;';

        const genBtn = el('button', 'enc-btn-ghost', '+ Tạo mục catalog');
        genBtn.onclick = () => {
          const tpl = JSON.stringify({
            id: sel.id, name: sel.name || sel.id, kind: 'raw', group: sel.group2,
            status: 'design', image: sel.icon || sel.world, description: '',
          }, null, 2);
          navigator.clipboard?.writeText(tpl).catch(() => {});
          alert(`Đã tạo khung JSON cho "${sel.id}" (đã chép vào clipboard nếu trình duyệt cho phép):\n\n${tpl}`);
        };
        insp.append(openOrig, genBtn);
      }

      layout.append(tWrap, insp);
      appMain.append(layout);
    }

    function renderAll() {
      updateHeaderState();
      renderSidebar();
      const nav = NAV_GROUPS.find((g) => g.id === activeNav);
      if (activeNav === 'designer-library' && designerMode) renderDesignerLibrary();
      else if (activeNav === 'designer-functions' && designerMode) renderDesignerFunctions();
      else if (!searchQuery && nav?.type === 'editorial') renderEditorialView(nav);
      else if (!searchQuery && nav?.type === 'quests') renderQuestsView();
      else renderCatalogView();
    }

    function renderSuggestions() {
      const q = searchInput.value.trim();
      searchClear.hidden = !q;
      if (!q) { sugBox.hidden = true; return; }
      const nq = normalize(q);
      const matches = items.filter((i) => {
        if (!designerMode && i.sourceType === 'asset') return false;
        const unlocked = isUnlocked(i);
        const hay = unlocked ? `${i.name} ${i.group2} ${designerMode ? i.id : ''}` : `${i.group2} ${i.hint}`;
        return normalize(hay).includes(nq);
      }).slice(0, 8);

      if (!matches.length) { sugBox.hidden = true; return; }
      sugBox.replaceChildren();
      sugBox.append(el('div', 'enc-sug-head', `Gợi ý nhanh (${matches.length} kết quả khớp "${q}")`));
      matches.forEach((m, i) => {
        const unlocked = isUnlocked(m);
        const b = el('button', `enc-sug-item${i === sugIndex ? ' active' : ''}`);
        b.type = 'button';
        if (m.image) {
          const img = document.createElement('img');
          img.src = m.image; img.alt = '';
          if (!unlocked) img.style.filter = 'brightness(0)';
          b.append(img);
        }
        b.append(el('span', 'sug-name', unlocked ? m.name : '???'), el('span', 'sug-group', m.group2));
        b.onclick = () => {
          sugBox.hidden = true;
          openDetail(m.id, matches);
        };
        sugBox.append(b);
      });
      sugBox.append(el('div', 'enc-sug-foot', '↑↓ chọn · Enter mở · Esc đóng'));
      sugBox.hidden = false;
    }

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim();
      sugIndex = -1;
      renderSuggestions();
      renderAll();
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = ''; searchQuery = ''; sugBox.hidden = true; renderAll(); searchInput.focus();
    });
    searchInput.addEventListener('keydown', (ev) => {
      const sugItems = [...sugBox.querySelectorAll('.enc-sug-item')];
      if (ev.key === 'ArrowDown' && sugItems.length) {
        ev.preventDefault(); sugIndex = (sugIndex + 1) % sugItems.length; renderSuggestions();
      } else if (ev.key === 'ArrowUp' && sugItems.length) {
        ev.preventDefault(); sugIndex = (sugIndex - 1 + sugItems.length) % sugItems.length; renderSuggestions();
      } else if (ev.key === 'Enter' && sugIndex >= 0 && sugItems[sugIndex]) {
        ev.preventDefault(); sugItems[sugIndex].click();
      } else if (ev.key === 'Escape') {
        sugBox.hidden = true;
      }
    });
    document.addEventListener('click', (ev) => {
      if (!ev.target.closest('.enc-search-wrap')) sugBox.hidden = true;
    });

    const setMode = (isDesigner) => {
      designerMode = isDesigner;
      localStorage.setItem(MODE_KEY, isDesigner ? 'designer' : 'player');
      if (!isDesigner && (activeNav === 'designer-library' || activeNav === 'designer-functions')) activeNav = 'creatures';
      renderAll();
    };
    modePlayerBtn.onclick = () => setMode(false);
    modeDesignerBtn.onclick = () => setMode(true);

    document.addEventListener('keydown', (ev) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (ev.key === '/' && !inInput && !ev.ctrlKey && !ev.metaKey) {
        ev.preventDefault(); searchInput.focus();
      } else if ((ev.key === 'd' || ev.key === 'D') && !inInput && !ev.ctrlKey && !ev.metaKey) {
        setMode(!designerMode);
      } else if (dialog.open && ev.key === 'ArrowLeft') {
        dialog.querySelector('.enc-dialog-nav button:first-child')?.click();
      } else if (dialog.open && ev.key === 'ArrowRight') {
        dialog.querySelector('.enc-dialog-nav button:last-child')?.click();
      }
    });

    if (mobileBar) {
      mobileBar.onclick = () => {
        const fb = appMain.querySelector('.enc-filter-bar');
        if (fb) fb.scrollIntoView({ behavior: 'auto', block: 'center' });
      };
    }

    const hash = location.hash;
    if (hash.startsWith('#/muc/')) {
      const id = decodeURIComponent(hash.slice(6));
      const target = byId.get(id);
      if (target) {
        const nav = NAV_GROUPS.find((g) => g.group1 === target.group1);
        if (nav) activeNav = nav.id;
        renderAll();
        openDetail(id, items);
        return;
      }
    }

    renderAll();
  }

  init();
})();
