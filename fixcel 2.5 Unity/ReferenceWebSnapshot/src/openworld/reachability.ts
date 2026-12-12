export interface ReachTarget{id:string;x:number;z:number;kind:string}
interface Field{roadHeightAt(x:number,z:number):number;preset:{waterLevel:number}}
/** Flood fill on a 4-unit graph; check the intervening 2-unit terrain cells too. */
export function reachableTargets(field:Field,targets:readonly ReachTarget[],radius=1500){
 const step=4,half=Math.ceil(radius/step),width=half*2+1,total=width*width,heights=new Float32Array(total);heights.fill(NaN);const seen=new Uint8Array(total),queue=new Uint32Array(total),start=half*width+half;
 const sample=(i:number)=>{let h=heights[i];if(Number.isNaN(h)){h=field.roadHeightAt((i%width-half)*step+1,(Math.floor(i/width)-half)*step+1);heights[i]=h;}return h;};
 queue[0]=start;seen[start]=1;let count=1;
 for(let head=0;head<count;head++){const k=queue[head],gx=k%width,gz=Math.floor(k/width),h=sample(k);for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=gx+dx,z=gz+dz,i=z*width+x;if(x<0||z<0||x>=width||z>=width||seen[i]||(x-half)**2+(z-half)**2>half*half)continue;const end=sample(i);if(!Number.isFinite(end)||end<field.preset.waterLevel-1||Math.abs(end-h)>1.72)continue;const middle=field.roadHeightAt((gx-half)*step+1+dx*2,(gz-half)*step+1+dz*2);if(middle<field.preset.waterLevel-1||Math.abs(middle-h)>.86||Math.abs(end-middle)>.86)continue;seen[i]=1;queue[count++]=i;}}
 const results=targets.filter(t=>Math.hypot(t.x,t.z)<=radius-8).map(t=>{const gx=Math.round((t.x-1)/step)+half,gz=Math.round((t.z-1)/step)+half;let reached=false;for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){const a=gx+x,b=gz+z;if(a>=0&&b>=0&&a<width&&b<width&&seen[b*width+a])reached=true;}return {...t,reached};});
 return {step,edgeSample:2,radius,visited:count,targets:results,total:results.length,reached:results.filter(t=>t.reached).length};
}
