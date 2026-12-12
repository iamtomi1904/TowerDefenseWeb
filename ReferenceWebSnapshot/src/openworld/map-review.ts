import {HANDCRAFTED_SITES,handcraftedSite} from './handcrafted-sites.ts';
import {forestPerformance} from './forest-performance.ts';

export type ReviewView='center'|'north'|'east'|'south'|'west';
export interface MapReviewPose{site:string;view:ReviewView;hour:number;day:2|8;zoom:'default'|'far'}
export function mapReviewEnabled(query:URLSearchParams){return query.get('preview')==='1'&&query.get('debug')==='1'&&query.get('review')==='map';}
export function mapReviewPose(query:URLSearchParams):MapReviewPose{
 const site=HANDCRAFTED_SITES.some(s=>s.code===query.get('site'))?query.get('site')!:'L05',view=query.get('view'),hour=Number(query.get('hour')??12);
 return {site,view:['north','east','south','west'].includes(view??'')?view as ReviewView:'center',hour:Number.isFinite(hour)?Math.max(0,Math.min(23.99,hour)):12,day:query.get('moon')==='full'?8:2,zoom:query.get('zoom')==='far'?'far':'default'};
}
export function mapReviewPoint(pose:MapReviewPose){const site=handcraftedSite(pose.site),r=site.heroRadius??site.areaRadius,[dx,dz]=({center:[0,5],north:[0,-r],east:[r,0],south:[0,r],west:[-r,0]})[pose.view];return {x:site.x+dx,z:site.z+dz};}
interface ReviewContext{
 canvas:HTMLCanvasElement;apply(pose:MapReviewPose):void;pinClock(pose:MapReviewPose):void;ready():boolean;metadata():Record<string,unknown>;
}
/** Explicit, non-saving visual review. No inventory/quest fixtures or admin mode are enabled. */
export class MapVisualReview{
 private context:ReviewContext;
 private root=document.createElement('details');private output=document.createElement('output');private pose:MapReviewPose;private pendingImage=false;private pendingMeasure=false;private settle=0;private active=false;private shaderErrors:unknown[]=[];private captureId=0;private archived=new Set<number>();private captures:ReturnType<typeof forestPerformance.snapshot>[]=[];
 private site=document.createElement('select');private view=document.createElement('select');private hour=document.createElement('select');private moon=document.createElement('select');private zoom=document.createElement('select');
 constructor(query:URLSearchParams,context:ReviewContext){
  this.context=context;
  if(!mapReviewEnabled(query))throw Error('Map review requires an isolated preview');this.pose=mapReviewPose(query);
  this.root.id='map-visual-review';this.root.open=true;this.root.style.cssText='position:fixed;z-index:40;left:12px;top:90px;width:min(300px,calc(100vw - 24px));max-height:70vh;overflow:auto;padding:10px;background:#152a24ee;color:#f4efd9;border:2px solid #839c6f;font:13px system-ui';this.root.addEventListener('keydown',event=>event.stopPropagation());
  const title=document.createElement('summary');title.textContent='Nghiệm thu bản đồ · phiên riêng';this.root.append(title);
  const note=document.createElement('p');note.textContent='Không ghi vào ba ô lưu. Chọn cảnh để xem; ảnh xuất chỉ gồm cảnh game.';this.root.append(note);
  const select=(input:HTMLSelectElement,label:string,values:readonly (readonly [string,string])[],value:string)=>{const row=document.createElement('label');row.style.display='block';row.textContent=label+' ';input.setAttribute('aria-label',label);for(const [id,text]of values){const option=document.createElement('option');option.value=id;option.textContent=text;input.append(option);}input.value=value;row.append(input);this.root.append(row);};
  select(this.site,'Địa danh',HANDCRAFTED_SITES.map(s=>[s.code,s.code+' · '+s.name]),this.pose.site);
  select(this.view,'Điểm nhìn',[['center','Lõi'],['north','Rìa Bắc'],['east','Rìa Đông'],['south','Rìa Nam'],['west','Rìa Tây']],this.pose.view);
  select(this.hour,'Giờ',[...new Set([0,5.5,12,21,23,this.pose.hour])].sort((a,b)=>a-b).map(h=>[String(h),String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0')]),String(this.pose.hour));
  select(this.moon,'Trăng',[['2','Không trăng'],['8','Trăng tròn']],String(this.pose.day));
  select(this.zoom,'Tầm nhìn',[['default','Zoom mặc định'],['far','Thu xa tối đa']],this.pose.zoom);
  const button=(text:string,action:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='margin:6px 4px 0 0;padding:5px 7px;background:#304c3e;color:#f4efd9;border:1px solid #9fb89b';b.onclick=action;this.root.append(b);};
  button('Xem cảnh',()=>this.apply());button('Ảnh PNG',()=>{if(!this.active)this.apply();this.pendingImage=true;this.settle=10;this.output.textContent='Chờ cảnh tải xong để chụp…';});
  button('Đo 30s + 60s',()=>{this.apply();this.pendingMeasure=true;this.root.open=false;});
  button('Xuất báo cáo',()=>this.download(new Blob([JSON.stringify({review:this.metadata(),shaderErrors:this.shaderErrors,captures:this.captures,current:forestPerformance.snapshot(),acceptance:'Raw evidence only; no visual or N9 pass inferred.'},null,2)],{type:'application/json'}),'json'));
  button('Mở bản đồ M',()=>document.getElementById('map-toggle')?.click());
  this.output.style.cssText='display:block;margin-top:8px;white-space:pre-wrap';this.root.append(this.output);document.body.append(this.root);
  this.apply();
 }
 private read():MapReviewPose{return {site:this.site.value,view:this.view.value as ReviewView,hour:Number(this.hour.value),day:Number(this.moon.value) as 2|8,zoom:this.zoom.value as MapReviewPose['zoom']};}
 private apply(){this.pose=this.read();this.pendingImage=this.pendingMeasure=false;forestPerformance.cancel();this.context.apply(this.pose);this.context.pinClock(this.pose);this.active=true;this.output.textContent='Đang tải '+this.pose.site+'…';}
 private metadata(){return {requested:{...this.pose},...this.context.metadata()};}
 private download(blob:Blob,extension:string,pose=this.pose){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=pose.site+'-'+pose.view+'-'+pose.hour.toString().replace('.','-')+'h-'+pose.zoom+'.'+extension;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 beforeFrame(){if(this.active)this.context.pinClock(this.pose);}
 afterRender(){
  if(forestPerformance.state==='complete'){const id=Number(forestPerformance.metadata.mapReviewCaptureId);if(id&&!this.archived.has(id)){this.archived.add(id);this.captures.push(forestPerformance.snapshot());}}
  const title=this.root.querySelector('summary')!,text=forestPerformance.state==='warming'||forestPerformance.state==='recording'?forestPerformance.status:forestPerformance.state==='complete'?'Đã đo xong · mở để xuất báo cáo':'Nghiệm thu bản đồ · phiên riêng';if(title.textContent!==text)title.textContent=text;
  if(!this.active||!this.context.ready())return;
  if(this.pendingMeasure){this.pendingMeasure=false;forestPerformance.start(this.pose.site+' · '+this.pose.hour+':00 · '+this.pose.zoom,{...this.metadata(),mapReviewCaptureId:++this.captureId});}
  if(this.pendingImage){if(this.settle-->0)return;this.pendingImage=false;const pose={...this.pose};this.context.canvas.toBlob(blob=>{if(blob){this.download(blob,'png',pose);this.output.textContent='Đã xuất ảnh '+pose.site+' · '+this.context.canvas.width+'×'+this.context.canvas.height+' pixel.';}else this.output.textContent='Không lấy được ảnh từ khung hình.';});}
  else if(this.output.textContent?.startsWith('Đang tải'))this.output.textContent=this.pose.site+' sẵn sàng · '+this.context.canvas.width+'×'+this.context.canvas.height+' pixel.';
 }
 shaderError(error:unknown){if(this.shaderErrors.length<12)this.shaderErrors.push(error);this.output.textContent='Có lỗi shader. Xuất báo cáo để xem chi tiết.';}
 dispose(){this.root.remove();}
}
