import sharp from 'sharp';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'assets/openworld/v4');
const output = resolve(root, 'public/openworld-art/v4');
await mkdir(output, {recursive: true});

async function pixels(name) {
  const {data, info} = await sharp(resolve(source, name)).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  return {data, width: info.width, height: info.height};
}
function bands(projection, threshold = 8) {
  const result = []; let start = -1;
  for (let i = 0; i <= projection.length; i++) {
    if (projection[i] > threshold && start < 0) start = i;
    if (!(projection[i] > threshold) && start >= 0) {
      if (i - start > 8) result.push([start, i - 1]);
      start = -1;
    }
  }
  return result;
}
function opaque(image, x, y) {
  return x >= 0 && y >= 0 && x < image.width && y < image.height && image.data[(y * image.width + x) * 4 + 3] > 160;
}
function normalPixels(data, width, height, tree = false, cell = 64) {
  const result = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const localX = tree ? x : x % cell, localY = tree ? y : y % cell;
    const center = tree ? width / 2 : cell / 2;
    let nx = 0, ny = 0;
    if (data[i + 3] > 0) {
      const bark = tree && data[i] > data[i + 1] * 1.12;
      if (tree && !bark) {
        const tier = localY < 29 ? [18, 15] : localY < 45 ? [35, 21] : localY < 64 ? [52, 27] : [71, 29];
        nx = Math.max(-0.8, Math.min(0.8, (localX - center) / tier[1] * 0.7));
        ny = Math.max(-0.35, Math.min(0.65, (tier[0] - localY) / 14));
        // Leaf clusters retain a small local facet without converting albedo shading to height.
        nx += Math.sin(localX * 0.85) * 0.07;
      } else {
        const radius = tree ? 12 : localY < 33 ? 16 : 14;
        nx = Math.max(-0.75, Math.min(0.75, (localX - center) / radius * 0.65));
        ny = tree ? 0 : localY < 33 ? Math.max(-0.25, Math.min(0.6, (22 - localY) / 18)) : 0.1;
      }
      nx = Math.round(nx * 8) / 8; ny = Math.round(ny * 8) / 8;
    }
    const nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny));
    const length = Math.hypot(nx, ny, nz);
    result[i] = Math.round((nx / length * 0.5 + 0.5) * 255);
    result[i + 1] = Math.round((ny / length * 0.5 + 0.5) * 255);
    result[i + 2] = Math.round((nz / length * 0.5 + 0.5) * 255);
    result[i + 3] = 255;
  }
  return result;
}
async function savePair(name, data, width, height, tree = false) {
  const albedoPath = resolve(output, `${name}.png`);
  await sharp(data, {raw: {width, height, channels: 4}}).png({palette: true, colours: 32, dither: 0}).toFile(albedoPath);
  await sharp(normalPixels(data, width, height, tree), {raw: {width, height, channels: 4}}).png().toFile(resolve(output, `${name}-normal.png`));
}

const manifest = {version: 4, frameSize: 64, columns: 4, footPivot: [32, 54],
  directions: ['front', 'side', 'back'], animations: {walk: [0, 1, 2], attack: [3, 4, 5], hit: [6, 7, 8]}, sources: {}};

async function character(name, input, rowCount) {
  const image = await pixels(input);
  const rows = Array(image.height).fill(0);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) if (opaque(image, x, y)) rows[y]++;
  const rowBands = bands(rows);
  if (rowBands.length !== rowCount) throw new Error(`${input}: expected ${rowCount} occupied rows, got ${rowBands.length}`);
  const columns = Array(image.width).fill(0);
  for (let y = rowBands[0][0]; y <= rowBands[0][1]; y++) for (let x = 0; x < image.width; x++) if (opaque(image, x, y)) columns[x]++;
  const columnBands = bands(columns, 3);
  if (columnBands.length !== 4) throw new Error(`${input}: expected 4 occupied columns, got ${columnBands.length}`);
  const centerX = columnBands.map(band => (band[0] + band[1]) / 2);
  const boundaries = [0, ...centerX.slice(1).map((x, i) => Math.round((x + centerX[i]) / 2)), image.width];
  const rowBounds = [0, ...rowBands.slice(1).map((band, i) => Math.round((rowBands[i][1] + band[0]) / 2)), image.height];
  const scale = 42 / (rowBands[0][1] - rowBands[0][0] + 1);
  const result = Buffer.alloc(256 * rowCount * 64 * 4);
  const registrations = [];
  for (let row = 0; row < rowCount; row++) for (let col = 0; col < 4; col++) {
    const left = boundaries[col], right = boundaries[col + 1], top = rowBounds[row], bottom = rowBounds[row + 1];
    const anchorX = centerX[col];
    let foot = rowBands[row][1];
    const halfFootWidth = (columnBands[col][1] - columnBands[col][0]) * 0.2;
    findFoot: for (let y = rowBands[row][1]; y >= rowBands[row][0]; y--) {
      for (let x = Math.round(anchorX - halfFootWidth); x <= anchorX + halfFootWidth; x++) {
        if (opaque(image, x, y)) {foot = y; break findFoot;}
      }
    }
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const sx = Math.round(anchorX + (x - 32) / scale), sy = Math.round(foot + (y - 54) / scale);
      if (sx < left || sx >= right || sy < top || sy >= bottom || !opaque(image, sx, sy)) continue;
      const from = (sy * image.width + sx) * 4, to = ((row * 64 + y) * 256 + col * 64 + x) * 4;
      result[to] = image.data[from]; result[to + 1] = image.data[from + 1]; result[to + 2] = image.data[from + 2]; result[to + 3] = 255;
    }
    registrations.push({row, col, anchorX, foot});
  }
  await savePair(name, result, 256, rowCount * 64);
  manifest.sources[name] = {input, width: image.width, height: image.height, rowBands, columnBands, scale, registrations};
}

for (const name of ['human', 'hooded']) await character(name, `${name}-source.png`, 9);
for (const name of ['axe', 'sword']) {
  const image = await pixels(`${name}-source.png`);
  let left=image.width, top=image.height, right=0, bottom=0;
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++)if(opaque(image,x,y)){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  const scale=44/(bottom-top+1), gripY=bottom-(bottom-top)*0.15;
  let sum=0,count=0;
  for(let y=Math.floor(gripY);y<=bottom;y++)for(let x=left;x<=right;x++)if(opaque(image,x,y)){sum+=x;count++;}
  const gripX=sum/Math.max(1,count), data=Buffer.alloc(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const sx=Math.round(gripX+(x-32)/scale),sy=Math.round(gripY+(y-54)/scale);
    if(!opaque(image,sx,sy))continue;
    const from=(sy*image.width+sx)*4,to=(y*64+x)*4;
    data[to]=image.data[from];data[to+1]=image.data[from+1];data[to+2]=image.data[from+2];data[to+3]=255;
  }
  await savePair(name,data,64,64);
  manifest.sources[name]={gripX,gripY,scale,pivot:[32,54]};
}
const armor = await pixels('armor-source.png');
const armorPixels = Buffer.alloc(192 * 64 * 4);
for(let col=0;col<3;col++) {
  const start=Math.floor(col*armor.width/3),end=Math.floor((col+1)*armor.width/3);
  let left=end,top=armor.height,right=start,bottom=0;
  for(let y=0;y<armor.height;y++)for(let x=start;x<end;x++)if(opaque(armor,x,y)){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  const scale=12/(bottom-top+1),cx=(left+right)/2;
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const sx=Math.round(cx+(x-32)/scale),sy=Math.round(top+(y-31)/scale);
    if(sx<start||sx>=end||!opaque(armor,sx,sy))continue;
    const from=(sy*armor.width+sx)*4,to=(y*192+col*64+x)*4;
    armorPixels[to]=armor.data[from];armorPixels[to+1]=armor.data[from+1];armorPixels[to+2]=armor.data[from+2];armorPixels[to+3]=255;
  }
}
await savePair('armor',armorPixels,192,64);
await writeFile(resolve(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Built two unarmed bodies and detachable axe/sword layers.');
