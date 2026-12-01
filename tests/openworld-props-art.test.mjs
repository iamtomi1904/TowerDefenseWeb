import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const base = new URL('../public/openworld-art/v3/', import.meta.url);

test('painted prop sprites have binary alpha, grounded centers and transparent margins', async () => {
  for (const name of ['mushroom', 'slime', 'boulder', 'stump', 'pillar']) {
    const {data, info} = await sharp(fileURLToPath(new URL(`${name}.png`, base))).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    assert.equal(info.width, 64); assert.equal(info.height, 64);
    let count = 0, bottom = 0;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const alpha = data[(y * 64 + x) * 4 + 3];
      assert.ok(alpha === 0 || alpha === 255);
      if (alpha) {count++; bottom = Math.max(bottom, y); assert.ok(x > 0 && x < 63 && y > 0 && y < 63, `${name} clips at edge`);}
    }
    assert.ok(count > 500, `${name} is empty`); assert.equal(bottom, 61);
  }
});

test('prop normal maps match sprite dimensions and encode front-facing unit normals', async () => {
  for (const name of ['mushroom', 'slime', 'boulder', 'stump', 'pillar']) {
    const {data, info} = await sharp(fileURLToPath(new URL(`${name}-normal.png`, base))).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    assert.equal(info.width, 64); assert.equal(info.height, 64);
    for (let i = 0; i < data.length; i += 4) {
      const n = [data[i], data[i + 1], data[i + 2]].map(v => v / 255 * 2 - 1);
      assert.ok(Math.abs(Math.hypot(...n) - 1) < 0.02); assert.ok(n[2] > 0); assert.equal(data[i + 3], 255);
    }
  }
});
