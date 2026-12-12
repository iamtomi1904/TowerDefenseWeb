import fs from 'node:fs/promises';
const file='docs/art-map-upgrade/building-ground-contacts.json',c=JSON.parse(await fs.readFile(file,'utf8'));
const pixelPoints=[[[28,239],[197,298],[293,237]],[[27,239],[123,299],[292,239]],[[28,239],[192,300],[292,237]],[[29,237],[127,299],[292,237]]];
c.assets.village_council={views:pixelPoints.map((p,rotation)=>({rotation,mode:'two-face',left:p[0].map(v=>v/320),corner:p[1].map(v=>v/320),right:p[2].map(v=>v/320)})),confidence:'visually-calibrated-baked-320px',notes:'Recalibrated 04/12/2026 after isometric atlas replacement exec-43529d86-7f56-4d8e-bd5c-197177df507f. Points follow main brick-plinth wall edges, ignoring door steps, pots and loose props. q0 door on left/front face; q1 door on right/front face; q2/q3 rear. Reviewed all four baked 320px views and alpha bottom profiles; runtime overlay still required.'};
await fs.writeFile(file,JSON.stringify(c,null,2)+'\n');
console.log(JSON.stringify(c.assets.village_council,null,2));
