import sharp from 'sharp';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'assets/openworld/v3');
const output = resolve(root, 'public/openworld-art/v3');
await mkdir(output, {recursive: true});
const manifest = {version: 3, frameSize: [64, 64], footPivot: [32, 62], assets: {}};
for (const name of ['mushroom', 'slime', 'boulder', 'stump', 'pillar']) {
  const input = resolve(source, `${name}-source.png`);
  const {data, info} = await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  let left = info.width, top = info.height, right = 0, bottom = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 160) {
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (left > right || top > bottom) throw new Error(`Empty sprite: ${name}`);
  const width = right - left + 1, height = bottom - top + 1, scale = Math.min(60 / width, 60 / height);
  const w = Math.round(width * scale), h = Math.round(height * scale);
  const resized = await sharp(input).extract({left, top, width, height}).resize(w, h, {kernel: 'nearest'}).ensureAlpha().raw().toBuffer();
  const pixels = Buffer.alloc(64 * 64 * 4), normals = Buffer.alloc(64 * 64 * 4);
  const ox = Math.floor((64 - w) / 2), oy = 62 - h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const from = (y * w + x) * 4, to = ((oy + y) * 64 + ox + x) * 4;
    if (resized[from + 3] > 160) {pixels[to] = resized[from]; pixels[to + 1] = resized[from + 1]; pixels[to + 2] = resized[from + 2]; pixels[to + 3] = 255;}
  }
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const i = (y * 64 + x) * 4;
    let nx = 0, ny = 0;
    if (pixels[i + 3]) {
      nx = Math.max(-0.7, Math.min(0.7, (x - 32) / (w / 2) * 0.65));
      ny = Math.max(-0.25, Math.min(0.65, (oy + h * 0.38 - y) / h));
      if (name === 'boulder') {nx = x < 27 ? -0.5 : x > 39 ? 0.65 : 0.1; ny = y < oy + h * 0.45 ? 0.65 : 0.1;}
      nx = Math.round(nx * 8) / 8; ny = Math.round(ny * 8) / 8;
    }
    const nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny)), length = Math.hypot(nx, ny, nz);
    normals[i] = Math.round((nx / length * 0.5 + 0.5) * 255); normals[i + 1] = Math.round((ny / length * 0.5 + 0.5) * 255);
    normals[i + 2] = Math.round((nz / length * 0.5 + 0.5) * 255); normals[i + 3] = 255;
  }
  await sharp(pixels, {raw: {width: 64, height: 64, channels: 4}}).png({palette: true, colours: 32, dither: 0}).toFile(resolve(output, `${name}.png`));
  await sharp(normals, {raw: {width: 64, height: 64, channels: 4}}).png().toFile(resolve(output, `${name}-normal.png`));
  manifest.assets[name] = {source: `${name}-source.png`, sourceSize: [info.width, info.height], bounds: [left, top, width, height], renderedSize: [w, h], offset: [ox, oy]};
}
await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Built mushroom, slime, boulder, stump and pillar with transparent margins and matching normal maps.');
