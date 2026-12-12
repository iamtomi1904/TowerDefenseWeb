import fs from 'node:fs/promises';
import sharp from 'sharp';
const root='docs/art-map-upgrade',data=JSON.parse(await fs.readFile(root+'/native-building-redraw-prompts.json','utf8'));
const backup=root+'/sources/before-native-redraw';await fs.mkdir(backup,{recursive:true});
// Validate the complete set before replacing any registered source atlas.
for(const item of data.items){
 const r=await sharp(item.source).ensureAlpha().raw().toBuffer({resolveWithObject:true});let opaqueEdge=0;
 for(let y=0;y<r.info.height;y++)for(const x of [0,1,r.info.width-2,r.info.width-1])if(r.data[(y*r.info.width+x)*4+3]>=128)opaqueEdge++;
 if(opaqueEdge>8)throw Error(item.id+': background or artwork touches side boundary ('+opaqueEdge+')');
 if(r.info.width<512||r.info.height<512)throw Error(item.id+': source resolution too low');
}
for(const item of data.items){
 const destination=root+'/sources/'+item.id+'-atlas.png',previous=backup+'/'+item.id+'-atlas.png';
 try{await fs.copyFile(destination,previous,fs.constants.COPYFILE_EXCL);}catch(error){if(error.code!=='EEXIST')throw error;}
 await fs.copyFile(item.source,destination);
}
const path=root+'/building-ground-contacts.json',contacts=JSON.parse(await fs.readFile(path,'utf8'));
contacts.frameOrders??={};
for(const item of data.items){
 contacts.frameOrders[item.id]=[0,1,3,2];
 const entry=contacts.assets[item.id];if(!entry)continue;
 entry.logicalToSource=[0,1,3,2];entry.provenance='New native dimetric atlas; approximate front-corner registration, not facade deformation';
 for(const view of entry.views){view.corner=[.5,.94];view.mode='two-face';}
}
contacts.invariants=[
 'Building illustrations remain flat and retain their native proportions; never fold roofs or walls.',
 'Corner positions are approximate painted ground anchors and require scene review; they do not certify every wall endpoint.',
 'Moon goddess art and masks are excluded from this redraw.'
];
await fs.writeFile(path,JSON.stringify(contacts,null,2)+'\n');
console.log('Installed '+data.items.length+' newly painted atlases; previous sources preserved.');
