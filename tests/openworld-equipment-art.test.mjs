import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const path = name => fileURLToPath(new URL(`../public/openworld-art/v4/${name}.png`, import.meta.url));
test('unarmed body sheets retain 36 complete poses, shared foot registration and binary alpha', async () => {
  for (const name of ['human', 'hooded']) {
    const {data, info} = await sharp(path(name)).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    assert.equal(info.width, 256); assert.equal(info.height, 576);
    for (let row = 0; row < 9; row++) for (let col = 0; col < 4; col++) {
      let count = 0, bottom = 0;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        const a = data[((row * 64 + y) * info.width + col * 64 + x) * 4 + 3];
        assert.ok(a === 0 || a === 255);
        if (a) {count++; bottom = Math.max(bottom, y); assert.ok(x > 0 && x < 63 && y > 0 && y < 63);}
      }
      assert.ok(count > 150); assert.ok(bottom >= 53 && bottom <= 57);
    }
  }
});
test('weapons and armor are distinct transparent layers with matching linear normals', async () => {
  for (const name of ['axe', 'sword', 'armor']) {
    const a = await sharp(path(name)).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    const b = await sharp(path(name + '-normal')).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    assert.equal(a.info.width, name === 'armor' ? 192 : 64); assert.equal(a.info.height, 64);
    assert.equal(b.info.width, a.info.width); assert.equal(b.info.height, a.info.height);
    assert.ok(a.data.some((v, i) => i % 4 === 3 && v === 0));
    for (let i = 0; i < b.data.length; i += 4) {
      const n = [b.data[i], b.data[i + 1], b.data[i + 2]].map(v => v / 255 * 2 - 1);
      assert.ok(Math.abs(Math.hypot(...n) - 1) < 0.02); assert.ok(n[2] > 0);
    }
  }
});
