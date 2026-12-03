import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
import {DOLL, paintPortrait} from '../src/openworld/hero-doll.ts';

await mkdir('public/openworld-art/heroes', {recursive: true});
for (const id of ['lam', 'phong']) {
  const raw = Buffer.from(paintPortrait(id));
  await sharp(raw, {raw: {width: DOLL, height: DOLL, channels: 4}}).png().toFile(`public/openworld-art/heroes/${id}.png`);
  await sharp(raw, {raw: {width: DOLL, height: DOLL, channels: 4}}).png().toFile(`public/openworld-art/heroes/${id}-v3.png`);
}
console.log('Wrote Lam and Phong portraits.');
