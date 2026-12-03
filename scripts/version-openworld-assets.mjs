import fs from 'node:fs/promises';
import {writeGenerated} from './write-generated.mjs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve('public'),pages=['adventure.html','openworld.html','openworld-responsive.html','openworld-scenes.html','mapdev.html','adventure-encyclopedia.html'];
const catalog=await fs.readFile(path.join(root,'forest-catalog.json')),catalogHash=createHash('sha256').update(catalog).digest('hex').slice(0,12),catalogScript=path.join(root,'forest-catalog.js');
await writeGenerated(catalogScript,(await fs.readFile(catalogScript,'utf8')).replace(/\/forest-catalog\.json\?v=[^'"]+/g,'/forest-catalog.json?v='+catalogHash));
for(const page of pages){const file=path.join(root,page);let html;try{html=await fs.readFile(file,'utf8');}catch{continue;}const matches=[...html.matchAll(/(?:href|src)=(['"])(\/[^'"?]+\.(?:css|js))(?:\?[^'"]*)?\1/g)];for(const match of matches){const target=path.resolve(root,'.'+match[2]);if(!target.startsWith(root+path.sep))continue;let bytes;try{bytes=await fs.readFile(target);}catch{continue;}const hash=createHash('sha256').update(bytes).digest('hex').slice(0,12);html=html.replace(match[0],match[0].slice(0,match[0].indexOf('=')+1)+match[1]+match[2]+'?v='+hash+match[1]);}await writeGenerated(file,html);}
console.log('Versioned openworld entry scripts and styles by SHA-256 content.');
