export interface ForestFrameSample {triangles?:number;ms:number;cpu:number;render:number;calls:number;geometries:number;textures:number}
export type CaptureState='idle'|'warming'|'recording'|'complete';
/** Real rendered frame intervals only. Simulation ticks and Node timings cannot stand in for FPS. */
export class ForestPerformanceCapture {
 state:CaptureState='idle';label='';metadata:Record<string,unknown>={};
 private warmMs=0;private recordedMs=0;private samples:ForestFrameSample[]=[];private skipNext=true;
 start(label:string,metadata:Record<string,unknown>={}){this.label=label;this.metadata=structuredClone(metadata);this.warmMs=this.recordedMs=0;this.samples=[];this.skipNext=true;this.state='warming';}
 cancel(){this.state='idle';this.label='';this.metadata={};this.warmMs=this.recordedMs=0;this.samples=[];this.skipNext=true;}
 suspend(){this.skipNext=true;}
 frame(sample:ForestFrameSample){
  if(this.state==='idle'||this.state==='complete'||!Object.values(sample).every(Number.isFinite)||sample.ms<=0)return;
  if(this.skipNext){this.skipNext=false;return;}
  if(this.state==='warming'){this.warmMs+=sample.ms;if(this.warmMs>=30000)this.state='recording';return;}
  this.recordedMs+=sample.ms;this.samples.push({...sample});if(this.recordedMs>=60000||this.samples.length>=30000)this.state='complete';
 }
 get status(){return this.state==='idle'?'Chưa bắt đầu đo':this.state==='warming'?`Làm nóng ${Math.min(30,Math.floor(this.warmMs/1000))}/30 giây`:this.state==='recording'?`Đang đo ${Math.min(60,Math.floor(this.recordedMs/1000))}/60 giây`:'Đã ghi phép đo · Tải báo cáo lỗi để lưu JSON';}
 snapshot(){
  const sorted=this.samples.map(s=>s.ms).sort((a,b)=>a-b),count=sorted.length;
  const mean=(values:number[])=>values.reduce((sum,n)=>sum+n,0)/values.length;
  const percentile=(fraction:number)=>sorted[Math.min(count-1,Math.ceil(count*fraction)-1)];
  return {version:1,state:this.state,label:this.label,metadata:structuredClone(this.metadata),warmupMs:this.warmMs,recordedMs:this.recordedMs,samples:count,
   sufficient:this.state==='complete'&&this.recordedMs>=60000,
   metrics:count?{meanFps:1000*count/this.recordedMs,medianFps:1000/percentile(.5),onePercentLowFps:1000/mean(sorted.slice(-Math.max(1,Math.ceil(count*.01)))),p95FrameMs:percentile(.95),p99FrameMs:percentile(.99),maxFrameMs:sorted[count-1],cpuMeanMs:mean(this.samples.map(s=>s.cpu)),renderMeanMs:mean(this.samples.map(s=>s.render)),maxTriangles:this.samples.some(s=>s.triangles!==undefined)?Math.max(...this.samples.map(s=>s.triangles??0)):null,maxDrawCalls:Math.max(...this.samples.map(s=>s.calls)),maxGeometries:Math.max(...this.samples.map(s=>s.geometries)),maxTextures:Math.max(...this.samples.map(s=>s.textures))}:null,
   method:'30 seconds active warmup, then at least 60 seconds of real active rendered frame intervals. Pause/background excluded. First frame after a break discarded. 1% low = inverse mean of slowest 1% frame times. No baseline comparison or pass inferred.',
   frameSamples:this.samples.map(s=>({...s}))};
 }
}
export const forestPerformance=new ForestPerformanceCapture();
