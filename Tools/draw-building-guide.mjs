import fs from 'node:fs';import {createRequire} from 'node:module';
const req=createRequire('D:/New world/TowerDefenseWeb/package.json'),sharp=req('sharp');
const out='D:/New world/fixcel 2.5 Unity/Docs/ArtReview';fs.mkdirSync(out,{recursive:true});
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280"><rect width="1280" height="1280" fill="#ffffff"/><g fill="none" stroke="#222" stroke-width="5"><path d="M640 1100 L280 920 L280 430 L640 610 L1120 370 L1120 860 Z"/><path d="M640 1100 V610 M280 920 L760 680 L1120 860 M760 680 V190 L280 430 M760 190 L1120 370"/></g><g fill="none" stroke="#0088ff" stroke-width="8"><path d="M280 920 L640 1100 L1120 860"/></g><g fill="#ff0055"><circle cx="280" cy="920" r="12"/><circle cx="640" cy="1100" r="12"/><circle cx="1120" cy="860" r="12"/></g></svg>';
await sharp(Buffer.from(svg)).png().toFile(out+'/building-grid-guide.png');
fs.copyFileSync('C:/Users/Admin/.codex/generated_images/01a2119d-ece4-74e1-b2a7-588d128c3ecb/exec-aa10bb06-869c-432c-85e4-bf3a88128fe7.png',out+'/weapon-shop-draft-01.png');
fs.writeFileSync(out+'/weapon-shop-draft-01.txt','REJECTED: generated via built-in imagegen. Foundation directions remain shallower than the required 2:1 ground axes. Not loaded by the game. Original art and web source unchanged.\n',{encoding:'utf8'});
