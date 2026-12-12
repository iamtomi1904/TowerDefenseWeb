import fs from 'node:fs/promises';
import path from 'node:path';
import {root,load} from './web-export-runtime.mjs';
const {chapterRingAt}=await load('difficulty');
const doors=[[16,-8],[176,18],[176,38],[270,300],[420,-380]];
const caves=doors.map(([x,z])=>({x,z,...chapterRingAt(x,z)}));
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/cave-difficulty.json'),JSON.stringify({caves}));
console.log(caves);
