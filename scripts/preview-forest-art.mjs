import sharp from 'sharp';
import {readFile,mkdir,access} from 'node:fs/promises';
const {entries}=JSON.parse(await readFile('public/forest-catalog.json','utf8'));
const extra=JSON.parse(await readFile('assets/openworld/v6/extra-prompts.json','utf8')).prompts;entries.push(...extra.map(e=>({...e,kind:'auxiliary',image:'/openworld-art/v6/'+e.id+'.png'})));
await mkdir('assets/openworld/v6/qa',{recursive:true});
const escape=text=>text.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
for(const kind of ['nature','terrain','animal','animal_material','raw','processed','tool','armor','house','furniture','auxiliary']){
  const requested=process.argv.slice(2).find(arg=>!arg.startsWith('--'));if(requested&&requested!==kind)continue;
  let items=entries.filter(e=>e.kind===kind);if(process.argv.includes('--existing-only')){const existing=await Promise.all(items.map(async e=>({e,ok:await access('public'+e.image).then(()=>true,()=>false)})));items=existing.filter(x=>x.ok).map(x=>x.e);}
  if(!items.length)continue;
  const cols=kind==='house'?3:kind==='armor'?4:5;
  const cell=kind==='house'?300:170,rowHeight=cell+28,width=cols*cell,height=Math.ceil(items.length/cols)*rowHeight;
  const layers=[];
  for(let i=0;i<items.length;i++){
    const left=i%cols*cell,top=Math.floor(i/cols)*rowHeight;
    const pixels=await sharp('public'+items[i].image).resize(cell-12,cell-12,{fit:'contain',background:{r:0,g:0,b:0,alpha:0},kernel:'nearest'}).png().toBuffer();
    layers.push({input:pixels,left:left+6,top:top+4});
    const label=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+cell+'" height="28"><text x="'+cell/2+'" y="18" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" fill="#e3d4ab">'+escape(items[i].name)+'</text></svg>');
    layers.push({input:label,left,top:top+cell});
  }
  const out='assets/openworld/v6/qa/'+kind+'.png';
  await sharp({create:{width,height,channels:4,background:'#102b24'}}).composite(layers).png().toFile(out);
  console.log(out+' · '+items.length+' individual images');
}
