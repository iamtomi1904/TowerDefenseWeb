import sharp from 'sharp';
import {buildingSignPixels,BUILDING_SIGN_LABELS} from '../src/openworld/building-sign-design.ts';
const keys=Object.keys(BUILDING_SIGN_LABELS);
const rects=keys.map((key,i)=>{const x=(i%6)*128+32,y=Math.floor(i/6)*170+12;return `<g transform="translate(${x},${y})">${buildingSignPixels(key).map(p=>`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${p.color}"/>`).join('')}</g><text x="${x+32}" y="${y+94}" text-anchor="middle" fill="#edd9a5" font-size="12">${BUILDING_SIGN_LABELS[key]}</text>`}).join('');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="768" height="340"><rect width="100%" height="100%" fill="#173a30"/>${rects}</svg>`)).png().toFile('docs/art-map-upgrade/building-signs-preview.png');
