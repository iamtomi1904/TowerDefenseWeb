import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { validateEntry } from '../src/openworld/codex-schema.ts';
import { emptySave, load, save, record, stateOf, progress, visibleState, STORAGE_KEY } from '../src/openworld/codex-discovery.ts';

test('codex-discovery: state progression never regresses, progress % rounds down, corrupt storage falls back cleanly', () => {
  const mem = new Map();
  const store = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v),
  };

  // Corrupt JSON fallback
  mem.set(STORAGE_KEY, '{not-json');
  let s = load(store);
  assert.deepEqual(s, emptySave());

  // Record seen -> known -> seen (should stay known, count increments)
  s = record(s, 'animal_wolf', 'seen', 100);
  assert.equal(stateOf(s, 'animal_wolf'), 'seen');
  s = record(s, 'animal_wolf', 'known', 200);
  assert.equal(stateOf(s, 'animal_wolf'), 'known');
  s = record(s, 'animal_wolf', 'seen', 300);
  assert.equal(stateOf(s, 'animal_wolf'), 'known');
  assert.equal(s.entries.animal_wolf.count, 3);
  assert.equal(s.entries.animal_wolf.first, 100);

  s = record(s, 'wolf_material_1', 'seen', 400);
  save(store, s);
  const reloaded = load(store);
  assert.equal(stateOf(reloaded, 'animal_wolf'), 'known');
  assert.equal(stateOf(reloaded, 'wolf_material_1'), 'seen');

  // Progress: 1 known + 1 seen out of 3 = 1.5 / 3 = 50%
  const p = progress(reloaded, ['animal_wolf', 'wolf_material_1', 'animal_bear']);
  assert.equal(p.total, 3);
  assert.equal(p.known, 1);
  assert.equal(p.seen, 1);
  assert.equal(p.percent, 50);

  // Designer bypass
  assert.equal(visibleState(reloaded, 'animal_bear', false), 'unknown');
  assert.equal(visibleState(reloaded, 'animal_bear', true), 'known');
});

test('codex-schema: validateEntry catches missing drops/related and invalid summary', () => {
  const known = new Set(['wood', 'stone']);
  const bad = validateEntry({
    id: 'test_item',
    name: 'Thử nghiệm',
    kind: 'item',
    group: 'Thử',
    summary: '',
    description: 'Mô tả',
    status: 'design',
    asset: { id: 'test_item', icon: '/openworld-art/v8/wood.png', size: '320x320' },
    drops: [{ id: 'missing_drop', min: 1, max: 2 }],
    unlock: { type: 'always' },
  }, known);
  assert.ok(bad.some((p) => p.message.includes('summary')));
  assert.ok(bad.some((p) => p.message.includes('missing_drop')));
});

test('forest-catalog.json sources all resolve to valid catalog or chapter-codex IDs (G1 fix)', async () => {
  const catalog = JSON.parse(await fs.readFile('public/forest-catalog.json', 'utf8'));
  const codex = JSON.parse(await fs.readFile('public/chapter-codex.json', 'utf8'));
  const validIds = new Set([
    ...catalog.entries.map((e) => e.id),
    ...codex.sites.map((s) => s.code),
    ...Object.values(codex.creatures || {}).map((c) => c.art),
    ...Object.values(codex.bosses || {}).map((b) => b.art),
  ]);
  for (const e of catalog.entries) {
    for (const s of e.sources || []) {
      assert.ok(validIds.has(s), `${e.id}: source "${s}" must be a valid ID`);
    }
  }
});

test('assets-catalog.json and bang-thong-ke-hinh-anh.csv are generated and consistent', async () => {
  const catalog = JSON.parse(await fs.readFile('public/forest-catalog.json', 'utf8'));
  const assets = JSON.parse(await fs.readFile('public/assets-catalog.json', 'utf8'));
  assert.equal(assets.stats.inCatalog, catalog.entries.length);
  assert.ok(assets.stats.total >= 597);
  assert.equal(assets.assets.length, assets.stats.total);

  const csv = await fs.readFile('docs/bang-thong-ke-hinh-anh.csv', 'utf8');
  assert.ok(csv.startsWith('\uFEFF'), 'CSV should have UTF-8 BOM for Excel');
  const lines = csv.trim().split(/\r?\n/);
  assert.equal(lines.length, assets.stats.total + 1);
  assert.equal(lines[0].split(',').length, 16);
});

test('adventure-encyclopedia.html includes new unified UI shell and complies with strict design rules', async () => {
  const html = await fs.readFile('public/adventure-encyclopedia.html', 'utf8');
  const css = await fs.readFile('public/encyclopedia-app.css', 'utf8');
  const js = await fs.readFile('public/encyclopedia-app.js', 'utf8');
  for (const id of ['global-search', 'mode-player', 'mode-designer', 'enc-sidebar', 'enc-main', 'enc-preview', 'detail-dialog', 'cot-truyen', 'an-van', 'roadmap', 'lanh-dia', 'dieu-khien']) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in adventure-encyclopedia.html`);
  }
  for (const [name, content] of [['html', html], ['css', css], ['js', js]]) {
    assert.ok(!content.includes('—'), `${name} must not contain em dash (—)`);
    assert.ok(!/\b(Inter|Instrument Serif|Geist|monospace)\b/i.test(content), `${name} must not use banned fonts`);
  }
  assert.ok(!/999px|transition:|@keyframes|animation:/i.test(css), 'css must not use pills or animations');
  assert.ok(html.includes('enc-micro') && js.includes('enc-micro'), 'micro text must be present below UI components');
});
