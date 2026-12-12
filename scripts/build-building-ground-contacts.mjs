import fs from 'node:fs/promises';
const input=JSON.parse(await fs.readFile('docs/art-map-upgrade/building-ground-contacts.json','utf8')),output={};
for(const [id,entry]of Object.entries(input.assets)){
 if(entry.views.length!==4)throw Error('Expected four ground-contact views: '+id);
 output[id]=entry.views.map(v=>{for(const p of [v.left,v.corner,v.right])if(p.length!==2||p.some(n=>!Number.isFinite(n)||n<0||n>1))throw Error('Invalid ground contact: '+id);if(!(v.left[0]<v.corner[0]&&v.corner[0]<v.right[0]))throw Error('Unordered ground contacts: '+id);return {mode:v.mode,left:v.left,corner:v.corner,right:v.right};});
}
await fs.writeFile('src/openworld/building-ground-data.ts','// Generated from preserved visual ground-contact calibration; not alpha-foot pivots.\nexport interface BuildingGroundView{mode:"two-face"|"front-on";left:[number,number];corner:[number,number];right:[number,number]}\nexport const BUILDING_GROUND_CONTACTS:Record<string,BuildingGroundView[]>='+JSON.stringify(output)+';\n');
const orders={...Object.fromEntries(Object.entries(input.assets).filter(([,e])=>e.logicalToSource).map(([id,e])=>[id,e.logicalToSource])),...input.frameOrders};
await fs.appendFile('src/openworld/building-ground-data.ts','export const BUILDING_GROUND_FRAME_ORDER:Record<string,number[]>='+JSON.stringify(orders)+';\n');
console.log('Prepared ground-contact calibration for '+Object.keys(output).length+' building families, four views each.');
