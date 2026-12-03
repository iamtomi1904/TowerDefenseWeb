import sharp from 'sharp';
import fs from 'node:fs/promises';

// Keep the authored leaf atlas and replace only its bark cell (index 9).
// TubeGeometry's U axis runs along the branch, so bark fibres run horizontally.
const tile=256;
const base=await sharp('public/openworld-art/origin-life/world/broadleaf-canopy.png')
  .resize(tile*3,tile*4,{kernel:'nearest'}).png().toBuffer();
const bark=await sharp('docs/art-map-upgrade/sources/mother-silver-bark-v1.png')
  .rotate(90).resize(tile,tile,{kernel:'nearest'}).removeAlpha().png().toBuffer();
await fs.mkdir('public/openworld-art/materials',{recursive:true});
await sharp(base).composite([{input:bark,left:0,top:tile*3}])
  .png().toFile('public/openworld-art/materials/mother-tree-atlas-v1.png');
