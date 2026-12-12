import fs from 'node:fs';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';
const terrain=await load('terrain');const output=path.join(root,'Assets/StreamingAssets/Fixcel25D/terrain-textures');fs.mkdirSync(output,{recursive:true});
for(const [name,create] of [['grass',()=>terrain.createIsoGrassTopTexture(true)],['cliff',()=>terrain.createIsoCliffTexture(true)],['stone',()=>terrain.createStoneTopTexture()]]){
 const texture=create(),canvas=texture.image;fs.writeFileSync(path.join(output,name+'.png'),canvas.toBuffer('image/png'));fs.writeFileSync(path.join(output,name+'.bytes'),canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data);console.log('ORIGINAL_GROUND_TEXTURE',name,canvas.width,canvas.height);
}
