import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

test('adventure.html preserves all controller/save-slot IDs and includes redesigned start screen', async () => {
  const html = await fs.readFile('public/adventure.html', 'utf8');
  const css = await fs.readFile('public/adventure-start.css', 'utf8');
  const js = await fs.readFile('public/adventure-start.js', 'utf8');

  const requiredIds = [
    'adventure-menu', 'start-step-slots', 'start-step-character',
    'menu-title', 'menu-description', 'avatar-select',
    'save-slot-panel', 'save-slot-help', 'save-slots', 'save-slot-message',
    'play-adventure', 'new-adventure', 'goto-create-step', 'back-to-slots', 'confirm-new-adventure',
    'delete-adventure-slot', 'play-test-mode', 'save-adventure',
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in adventure.html`);
  }
  for (const av of ['lam', 'phong']) {
    assert.ok(html.includes(`data-avatar="${av}"`), `Missing companion card for ${av}`);
  }
  for(const retired of ['human','hooded'])assert.ok(!html.includes(`data-avatar="${retired}"`)&&!html.includes(`value="${retired}"`));
  assert.ok(html.includes('start-micro'), 'Missing micro text below start UI components');
  assert.ok(!html.includes('—'), 'adventure.html must not contain em dash (—)');
  assert.ok(!/\b(Inter|Instrument Serif|Geist|monospace)\b/i.test(css), 'adventure-start.css must not use banned fonts');
  assert.ok(!/999px|transition:|@keyframes|animation:/i.test(css), 'adventure-start.css must not use pills or animations');
  assert.ok(js.includes('avatar-select'), 'adventure-start.js must sync with #avatar-select');

  const hudCss = await fs.readFile('public/adventure-hud.css', 'utf8');
  for (const id of ['world-clock', 'pause-adventure', 'inventory-toggle', 'quest-title', 'quest-text', 'hunger-meter', 'thirst-meter', 'stamina-meter', 'player-hp', 'hp-fill', 'quick-1', 'quick-9', 'tool-label', 'save-status']) {
    assert.ok(html.includes(`id="${id}"`), `Missing HUD #${id} in adventure.html`);
  }
  assert.ok(html.includes('/adventure-hud.css'), 'adventure.html must link adventure-hud.css');
  assert.ok(!/\b(Inter|Instrument Serif|Geist|monospace)\b/i.test(hudCss), 'adventure-hud.css must not use banned fonts');
  assert.ok(!/999px|@keyframes|animation:/i.test(hudCss), 'adventure-hud.css must not use pills or animations');
});
