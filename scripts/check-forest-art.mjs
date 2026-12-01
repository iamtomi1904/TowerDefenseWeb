import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const {entries} = JSON.parse(await readFile('public/forest-catalog.json','utf8'));
const extra=JSON.parse(await readFile('assets/openworld/v6/extra-prompts.json','utf8')).prompts;
entries.push(...extra.map(item=>({id:item.id,image:'/openworld-art/v6/'+item.id+'.png'})));
const hashes=new Map(),missing=[],invalid=[],report=[];
for(const item of entries){
  const path='public'+item.image;
  try{
    const file=await readFile(path),hash=createHash('sha256').update(file).digest('hex');
    if(hashes.has(hash))invalid.push(`${item.id}: same bitmap as ${hashes.get(hash)}`);
    hashes.set(hash,item.id);
    const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    if(info.width!==320||info.height!==320)invalid.push(`${item.id}: wrong size`);
    let clear=0,solid=0;for(let i=3;i<data.length;i+=4){if(data[i]===0)clear++;if(data[i]>200)solid++;}
    if(clear<info.width*info.height*0.08||solid<100)invalid.push(`${item.id}: invalid alpha/content`);
    report.push({id:item.id,path,sha256:hash,width:info.width,height:info.height,transparentFraction:clear/(info.width*info.height)});
  }catch(error){missing.push(item.id);}
}
const needsBackgroundCleanup=JSON.parse(await readFile('assets/openworld/v6/pending-image-tasks.json','utf8')).tasks.filter(task=>task.operation==='edit').map(task=>task.id);
await writeFile('assets/openworld/v6/art-audit.json',JSON.stringify({mode:'built-in image_gen',expected:entries.length,complete:report.length,missing,invalid,needsBackgroundCleanup,files:report},null,2)+'\n');
console.log(JSON.stringify({expected:entries.length,complete:report.length,missing,invalid,needsBackgroundCleanup},null,2));
if(missing.length||invalid.length||needsBackgroundCleanup.length)process.exitCode=1;
