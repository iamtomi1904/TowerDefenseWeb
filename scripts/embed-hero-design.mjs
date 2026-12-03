import {readFile, writeFile} from 'node:fs/promises';
import sharp from 'sharp';

const lam = (await readFile('docs/heroes/lam-cell.rgba')).toString('base64');
const phong = (await readFile('docs/heroes/phong-cell.rgba')).toString('base64');
const ts = [
  '/** Front design extracted 1:1 from the approved 5× style sheet. Feet sit on row 108. */',
  `const LAM = '${lam}';`,
  `const PHONG = '${phong}';`,
  'function decode(b64: string): Uint8ClampedArray {',
  '  const bin = atob(b64);',
  '  const out = new Uint8ClampedArray(bin.length);',
  '  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);',
  '  return out;',
  '}',
  "export function designFrame(hero: 'lam' | 'phong'): Uint8ClampedArray {",
  "  return decode(hero === 'lam' ? LAM : PHONG);",
  '}',
  ''
].join('\n');
await writeFile('src/openworld/hero-design-pixels.ts', ts);
for (const id of ['lam', 'phong']) {
  const raw = await readFile(`docs/heroes/${id}-cell.rgba`);
  await sharp(raw, {raw: {width: 128, height: 128, channels: 4}}).png().toFile(`public/openworld-art/heroes/${id}.png`);
}
console.log('embedded', lam.length, phong.length);
