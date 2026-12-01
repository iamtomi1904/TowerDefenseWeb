import {worldSites} from './world-sites.ts';
import {HANDCRAFTED_SITES} from './handcrafted-sites.ts';
import {TerrainField} from './terrain.ts';
import {WORLD_PRESETS} from './presets.ts';
import {caveSites} from './cave-sites.ts';
import {LandmarkField} from './landmarks.ts';
import {BIOME_NAMES,type BiomeId} from './biome.ts';
const canvas=document.querySelector('canvas')!,ctx=canvas.getContext('2d')!,status=document.querySelector('output')!,seedInput=document.querySelector('input')!;
const palette:Record<BiomeId,string>={temperate:'#78b953',taiga:'#becdbb',dry:'#d3bd75',wetland:'#557d58',highland:'#998c7b',coast:'#b3c3a2'};
let rendering=false;
function unreachableLabel(targets?:{id:string;reached:boolean}[]){const missing=targets?.filter(t=>!t.reached)??[];return missing.length?' · Chưa đến bằng đường bộ: '+missing.map(t=>(HANDCRAFTED_SITES.find(s=>s.id===t.id)?.name??t.id)+(t.id==='lm:l08'?' (đảo giữa hồ, cần bơi)':'')).join(', '):'';}
async function render(){
 if(rendering)return;rendering=true;const button=document.querySelector('button')!;button.disabled=true;
 const seed=Number(seedInput.value)|0,field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2,chapterOne:true},seed),landmarks=new LandmarkField(field),step=16,size=188,span=size*step,start=performance.now(),counts:Partial<Record<BiomeId,number>>={};let water=0;
 ctx.fillStyle='#1b2925';ctx.fillRect(0,0,canvas.width,canvas.height);const heights=new Float32Array(size*size);
 for(let z=0;z<size;z++){for(let x=0;x<size;x++){const wx=(x-size/2)*step,wz=(z-size/2)*step,h=field.heightAt(wx,wz),b=field.biomeAt(wx,wz).id;heights[z*size+x]=h;counts[b]=(counts[b]??0)+1;if(h<field.preset.waterLevel)water++;ctx.fillStyle=h<field.preset.waterLevel?(h<field.preset.waterLevel-1?'#347e8a':'#71aaa9'):palette[b];ctx.fillRect(x*4,z*4,4,4);}if(z%12===0){status.textContent='Đang dựng '+Math.round(z/size*100)+'%…';await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));}}
 const sites=new Map<string,{x:number;z:number;kind:string}>();
 for(let x=-1500;x<=1500;x+=256)for(let z=-1500;z<=1500;z+=256){for(const t of field.towns.around(x,z))if(field.townEligible(t))sites.set(t.id,{...t,kind:'town'});for(const c of caveSites(seed,x,z,field))sites.set('cave:'+c.x+':'+c.z,{...c,kind:'cave'});for(const l of landmarks.around(x,z))sites.set(l.id,l);for(const s of worldSites(seed,x,z,field))sites.set(s.id,s);}
 for(const s of HANDCRAFTED_SITES)sites.set(s.id,{x:s.x,z:s.z,kind:'landmark'});
 for(const s of sites.values()){const x=(s.x+span/2)/step*4,z=(s.z+span/2)/step*4;if(x<0||z<0||x>752||z>752)continue;ctx.fillStyle=s.kind==='town'?'#ffd27d':s.kind==='cave'?'#673c85':s.kind==='waystone'?'#d5ffef':'#bfdcec';ctx.fillRect(x-2,z-2,s.kind==='town'?7:4,s.kind==='town'?7:4);}
 ctx.font='bold 11px system-ui';ctx.textAlign='left';for(const s of HANDCRAFTED_SITES){const x=(s.x+span/2)/step*4,z=(s.z+span/2)/step*4;ctx.strokeStyle=s.waterBias!==undefined?'#78d6ec':'#c8ffe8';ctx.beginPath();ctx.arc(x,z,Math.max(2,s.areaRadius/step*4),0,Math.PI*2);ctx.stroke();ctx.fillStyle='#142b25';ctx.fillRect(x+4,z-12,38,14);ctx.fillStyle='#e7ffee';ctx.fillText(s.code,x+6,z-1);}
 let table=document.getElementById('authored-sites');if(!table){table=document.createElement('section');table.id='authored-sites';canvas.after(table);}table.replaceChildren();const title=document.createElement('h2');title.textContent='21 địa danh chính · 26 điểm đặt theo spec v4';table.append(title);const list=document.createElement('table');const head=document.createElement('tr');for(const text of ['Mã','Địa danh','Tọa độ','Cao độ','Biome']){const th=document.createElement('th');th.textContent=text;head.append(th);}list.append(head);for(const s of HANDCRAFTED_SITES){const tr=document.createElement('tr');for(const text of [s.code,s.name,s.x+', '+s.z,field.heightAt(s.x,s.z).toFixed(2),BIOME_NAMES[field.biomeAt(s.x,s.z).id]]){const td=document.createElement('td');td.textContent=text;tr.append(td);}list.append(tr);}table.append(list);
 const summary='Seed '+seed+' · '+Math.round(performance.now()-start)+' ms · Nước '+(water/heights.length*100).toFixed(1)+'% · '+Object.entries(counts).map(([k,n])=>BIOME_NAMES[k as BiomeId]+': '+(n!/heights.length*100).toFixed(1)+'%').join(' · ');
 status.textContent=summary+' · Đang kiểm tra đường tới các địa điểm…';
 const worker=new Worker(new URL('./navigation-worker.ts',import.meta.url),{type:'module'});worker.onmessage=e=>{const r=e.data;status.textContent=summary+(r.error?' · Không kiểm tra được đường: '+r.error:' · Đi bộ/nhảy bậc thấp tới '+r.reached+'/'+r.total+' địa điểm ('+(r.reached/Math.max(1,r.total)*100).toFixed(1)+'%) · BFS bước 4, kiểm tra địa hình mỗi 2 bước; loại nước sâu hơn 1m.')+unreachableLabel(r.targets);for(const t of r.targets??[])if(!t.reached){const x=(t.x+span/2)/step*4,z=(t.z+span/2)/step*4;ctx.strokeStyle='#ff5140';ctx.strokeRect(x-5,z-5,10,10);}worker.terminate();button.disabled=false;rendering=false;};worker.onerror=()=>{worker.terminate();status.textContent=summary+' · Không tải được kiểm tra đường.';button.disabled=false;rendering=false;};worker.postMessage({seed,preset:field.preset,targets:[...sites].map(([id,s])=>({...s,id})),radius:1500});
}
document.querySelector('button')!.onclick=()=>void render();void render();
